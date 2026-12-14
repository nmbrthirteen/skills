#!/usr/bin/env node
import { spawnSync } from 'node:child_process'
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const errors = []
const fail = (msg) => errors.push(msg)

function readJson(relPath) {
  const full = join(ROOT, relPath)
  if (!existsSync(full)) {
    fail(`Missing JSON file: ${relPath}`)
    return null
  }
  try {
    return JSON.parse(readFileSync(full, 'utf8'))
  } catch (err) {
    fail(`Invalid JSON in ${relPath}: ${err.message}`)
    return null
  }
}

// 1. Validate plugin manifests
const marketplace = readJson('.claude-plugin/marketplace.json')
const plugin = readJson('.claude-plugin/plugin.json')
if (marketplace && (!marketplace.name || !Array.isArray(marketplace.plugins) || !marketplace.plugins.length)) {
  fail('.claude-plugin/marketplace.json missing name or plugins array')
}
if (plugin && (!plugin.name || !plugin.description || !plugin.repository)) {
  fail('.claude-plugin/plugin.json missing required metadata')
}

// 2. Validate skills directory, frontmatter, README listing, and evals
const rootReadme = readFileSync(join(ROOT, 'README.md'), 'utf8')
const skillsDir = join(ROOT, 'skills')
const skillNames = readdirSync(skillsDir).filter((name) => statSync(join(skillsDir, name)).isDirectory()).sort()

for (const skill of skillNames) {
  const dir = join(skillsDir, skill)
  const skillMd = join(dir, 'SKILL.md')
  const readmeMd = join(dir, 'README.md')
  const evalsPath = join(dir, 'evals/evals.json')

  if (!existsSync(skillMd)) fail(`skills/${skill}: missing SKILL.md`)
  if (!existsSync(readmeMd)) fail(`skills/${skill}: missing README.md`)
  if (!existsSync(evalsPath)) fail(`skills/${skill}: missing evals/evals.json`)
  if (!rootReadme.includes(`[${skill}](./skills/${skill})`)) {
    fail(`README.md does not list skill "${skill}"`)
  }

  if (existsSync(skillMd)) {
    const content = readFileSync(skillMd, 'utf8')
    const fm = content.match(/^---\n([\s\S]*?)\n---\n/)
    if (!fm) {
      fail(`skills/${skill}/SKILL.md: missing YAML frontmatter`)
    } else {
      const nameMatch = fm[1].match(/^name:\s*(.+)$/m)
      const descMatch = fm[1].match(/^description:\s*(.+)$/m)
      if (!nameMatch || nameMatch[1].trim() !== skill) {
        fail(`skills/${skill}/SKILL.md: frontmatter name must equal "${skill}"`)
      }
      if (!descMatch || descMatch[1].trim().length < 20) {
        fail(`skills/${skill}/SKILL.md: frontmatter description missing or too short`)
      }
      // nikusha.com builds each skill page from these, so a new skill needs no site change
      for (const key of ['category', 'icon', 'title']) {
        if (!new RegExp(`^metadata:\\n(?:  .+\\n)*  ${key}:\\s*\\S`, 'm').test(`${fm[1]}\n`)) {
          fail(`skills/${skill}/SKILL.md: frontmatter metadata.${key} is required`)
        }
      }
    }
  }

  if (existsSync(readmeMd)) {
    const intro = readFileSync(readmeMd, 'utf8').split(/\n## /)[0].split('\n').slice(1).join('\n').trim()
    if (!intro) fail(`skills/${skill}/README.md: needs intro paragraphs between the title and the first ## heading`)
  }

  if (existsSync(evalsPath)) {
    const evals = readJson(relative(ROOT, evalsPath))
    if (!Array.isArray(evals) || evals.length === 0) {
      fail(`skills/${skill}/evals/evals.json: must be a non-empty array`)
    } else {
      evals.forEach((entry, idx) => {
        const at = `skills/${skill}/evals/evals.json[${idx}]`
        if (!Array.isArray(entry.skills) || !entry.skills.includes(skill)) fail(`${at}: skills must include "${skill}"`)
        if (typeof entry.query !== 'string' || !entry.query.trim()) fail(`${at}: query must be a non-empty string`)
        if (!Array.isArray(entry.files) || entry.files.length === 0) fail(`${at}: files must be a non-empty array`)
        if (!Array.isArray(entry.expected_behavior) || entry.expected_behavior.length < 3) {
          fail(`${at}: expected_behavior must hold at least 3 assertions`)
        }
      })
    }
  }
}

// 3. Validate all markdown links, heading anchors, and zero em/en dashes
function walkMd(dir) {
  const out = []
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.')) continue
    const full = join(dir, entry.name)
    if (entry.isDirectory()) out.push(...walkMd(full))
    else if (entry.name.endsWith('.md')) out.push(full)
  }
  return out
}

function slugify(heading) {
  return heading
    .replace(/`([^`]*)`/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .trim()
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
}

const mdFiles = walkMd(ROOT)
const anchors = new Map()
for (const file of mdFiles) {
  const text = readFileSync(file, 'utf8')
  const set = new Set()
  let fenced = false
  for (const line of text.split('\n')) {
    if (line.trimStart().startsWith('```')) {
      fenced = !fenced
      continue
    }
    if (fenced) continue
    const m = line.match(/^#{1,6}\s+(.+)$/)
    if (m) set.add(slugify(m[1]))
  }
  anchors.set(file, set)
}

for (const file of mdFiles) {
  const rel = relative(ROOT, file)
  const text = readFileSync(file, 'utf8')
  if (/[—–]/.test(text)) fail(`${rel}: contains forbidden em or en dash`)
  let fenced = false
  text.split('\n').forEach((line, i) => {
    if (line.trimStart().startsWith('```')) {
      fenced = !fenced
      return
    }
    if (fenced) return
    for (const m of line.matchAll(/\[([^\]]*)\]\(([^)]+)\)/g)) {
      const target = m[2].trim()
      if (/^(?:https?:|mailto:)/.test(target)) continue
      const [pathPart, frag] = target.split('#')
      const resolved = pathPart ? resolve(dirname(file), pathPart) : file
      if (!existsSync(resolved)) {
        fail(`${rel}:${i + 1}: broken link to "${target}"`)
      } else if (frag && resolved.endsWith('.md') && !anchors.get(resolved)?.has(frag)) {
        fail(`${rel}:${i + 1}: broken anchor "#${frag}" in "${target}"`)
      }
    }
  })
}

// 4. Smoke-test website-security-report scripts (build.mjs --check and check-evidence.mjs)
const secDir = join(ROOT, 'skills/website-security-report')
const validBuild = spawnSync(process.execPath, [join(secDir, 'scripts/build.mjs'), join(secDir, 'examples/example.json'), '--check'], {
  encoding: 'utf8',
})
if (validBuild.status !== 0) {
  fail(`website-security-report example.json failed --check: ${validBuild.stderr}`)
}

const tmp = mkdtempSync(join(tmpdir(), 'skills-validate-'))
try {
  // Negative test: leak & missing Known limits detection in build.mjs
  const leakyJson = join(tmp, 'leaky.json')
  writeFileSync(
    leakyJson,
    JSON.stringify({
      title: 'example.com — overview',
      theme: { ink: 'red; body{display:none}' },
      sections: [
        {
          kind: 'facts',
          title: 'API limits',
          items: [
            { label: 'Endpoint', value: 'https://internal.local/api' },
            { label: 'Metadata', value: '169.254.169.254' },
            { label: 'Secret', value: 'DATABASE_URL' },
          ],
        },
      ],
    }),
  )
  const badBuild = spawnSync(process.execPath, [join(secDir, 'scripts/build.mjs'), leakyJson, '--check'], { encoding: 'utf8' })
  if (badBuild.status === 0) {
    fail('build.mjs --check failed to reject URLs, IPs, env vars, dashes, unsafe ink, and missing Known limits')
  } else {
    for (const expected of ['URLs are forbidden', 'IP addresses are forbidden', 'env var', 'em and en dashes', 'Known limits', 'theme.ink']) {
      if (!badBuild.stderr.includes(expected)) fail(`build.mjs --check missed expected error "${expected}"`)
    }
  }

  // Behavioral test: root-file check and Notes second-table isolation in check-evidence.mjs
  writeFileSync(join(tmp, 'Dockerfile'), 'FROM node:22-alpine\nUSER node\n')
  writeFileSync(join(tmp, 'next.config.js'), 'module.exports = {}\n')
  const goodEvidence = join(tmp, 'good.evidence.md')
  writeFileSync(
    goodEvidence,
    [
      '# test: evidence',
      '',
      '| Section | Label | Value | Source | Enforced by |',
      '| --- | --- | --- | --- | --- |',
      '| Runtime | User | node | Dockerfile:2 | Enforced in next.config.js:1 and Dockerfile:1 |',
      '',
      '## Notes',
      '',
      '| Dashboard rule | Note |',
      '| --- | --- |',
      '| Cloudflare WAF | Managed outside repo |',
    ].join('\n'),
  )
  const goodEvRun = spawnSync(process.execPath, [join(secDir, 'scripts/check-evidence.mjs'), goodEvidence, tmp], { encoding: 'utf8' })
  if (goodEvRun.status !== 0) {
    fail(`check-evidence.mjs rejected valid root files or Notes table: ${goodEvRun.stdout}\n${goodEvRun.stderr}`)
  }

  const badRootEvidence = join(tmp, 'bad-root.evidence.md')
  writeFileSync(
    badRootEvidence,
    [
      '| Section | Label | Value | Source | Enforced by |',
      '| --- | --- | --- | --- | --- |',
      '| Runtime | User | node | Dockerfile:2 | Enforced in missing-root.js:9 |',
    ].join('\n'),
  )
  const badEvRun = spawnSync(process.execPath, [join(secDir, 'scripts/check-evidence.mjs'), badRootEvidence, tmp], { encoding: 'utf8' })
  if (badEvRun.status === 0) {
    fail('check-evidence.mjs failed to flag missing root-level file in Enforced by')
  }
} finally {
  rmSync(tmp, { recursive: true, force: true })
}

if (errors.length) {
  console.error(`Validation failed with ${errors.length} error(s):\n- ${errors.join('\n- ')}`)
  process.exit(1)
}
console.log(`Validated ${skillNames.length} skills, ${mdFiles.length} markdown files, evals, and security-report scripts: 0 errors.`)
