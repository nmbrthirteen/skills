#!/usr/bin/env node
import { spawnSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, dirname, join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

import { renderReport, SECTION_KINDS } from './render.mjs'

const CHROME_PATHS = [
  process.env.CHROME_PATH,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
  '/usr/bin/google-chrome',
  '/usr/bin/google-chrome-stable',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
  '/usr/bin/microsoft-edge',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
]

const URL_RE = /\b(?:https?|ftp|file|postgres(?:ql)?|redis|mongodb(?:\+srv)?|amqp|ssh):\/\/\S+/i
const IPV4_RE = /\b(?:(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\.){3}(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\b/
const PRIVATE_IPV4_RE = /\b(?:10\.|127\.|169\.254\.|192\.168\.|172\.(?:1[6-9]|2\d|3[01])\.)(?:\d{1,3}\.){1,2}\d{1,3}\b/
const ENV_VAR_RE = /\b[A-Z][A-Z0-9]*(?:_[A-Z0-9]+)+\b/
const DASH_RE = /[—–]/
const CSS_COLOR_RE = /^(?:#[0-9a-fA-F]{3,8}|(?:rgb|hsl|oklch)a?\([0-9.,%\s/]+\))$/
const SAFE_FONT_RE = /^[A-Za-z0-9 _.-]+$/

function fail(message) {
  console.error(message)
  process.exit(1)
}

const args = process.argv.slice(2)
const keepHtml = args.includes('--html')
const checkOnly = args.includes('--check')
const [input, output] = args.filter((arg) => arg !== '--html' && arg !== '--check')
if (!input) fail('Usage: node scripts/build.mjs <report.json> [output.pdf] [--html] [--check]')

const source = resolve(input)
let report
try {
  report = JSON.parse(readFileSync(source, 'utf8'))
} catch (error) {
  fail(`Could not read ${input}: ${error.message}`)
}

function checkText(text, where, found, { allowFourPartVersion = false } = {}) {
  if (typeof text !== 'string') return
  if (URL_RE.test(text)) found.push(`${where}: URLs are forbidden in the PDF ("${text}")`)
  const ipRe = allowFourPartVersion ? PRIVATE_IPV4_RE : IPV4_RE
  if (ipRe.test(text)) found.push(`${where}: IP addresses are forbidden in the PDF ("${text}")`)
  if (ENV_VAR_RE.test(text)) found.push(`${where}: env var or constant names are forbidden in the PDF ("${text}")`)
  if (DASH_RE.test(text)) found.push(`${where}: em and en dashes are forbidden ("${text}")`)
}

export function problems(value) {
  const found = []
  const strings = (list) => Array.isArray(list) && list.every((item) => typeof item === 'string')
  const pairs = (list) => Array.isArray(list) && list.every((item) => typeof item?.label === 'string' && typeof item?.value === 'string')
  if (typeof value?.title !== 'string' || !value.title) {
    found.push('title must be a non-empty string')
  } else {
    checkText(value.title, 'title', found)
  }
  if (!Array.isArray(value?.sections) || value.sections.length === 0) found.push('sections must be a non-empty array')

  let knownLimits = null
  for (const [index, entry] of (value?.sections ?? []).entries()) {
    const at = `sections[${index}]${entry?.title ? ` "${entry.title}"` : ''}`
    const isStack = typeof entry?.title === 'string' && entry.title.trim().toLowerCase() === 'stack'
    if (typeof entry?.title !== 'string') {
      found.push(`${at}: title must be a string`)
    } else {
      checkText(entry.title, `${at}.title`, found)
      if (entry.title.trim().toLowerCase() === 'known limits') knownLimits = entry
    }
    if (!SECTION_KINDS.includes(entry?.kind)) found.push(`${at}: kind must be one of ${SECTION_KINDS.join(', ')}`)
    if (entry?.kind === 'table') {
      if (!strings(entry.columns)) {
        found.push(`${at}: columns must be strings`)
      } else {
        entry.columns.forEach((col, c) => checkText(col, `${at}.columns[${c}]`, found))
      }
      if (!Array.isArray(entry.rows) || !entry.rows.every((row) => strings(row) && row.length === entry.columns?.length)) {
        found.push(`${at}: every row must be strings, one per column`)
      } else {
        entry.rows.forEach((row, r) =>
          row.forEach((cell, c) => checkText(cell, `${at}.rows[${r}][${c}]`, found, { allowFourPartVersion: isStack })),
        )
      }
    }
    if (entry?.kind === 'facts') {
      if (!pairs(entry.items)) {
        found.push(`${at}: items must be { label, value } strings`)
      } else {
        entry.items.forEach((item, i) => {
          checkText(item.label, `${at}.items[${i}].label`, found)
          checkText(item.value, `${at}.items[${i}].value`, found, { allowFourPartVersion: isStack })
        })
      }
    }
    if (entry?.kind === 'steps') {
      if (!strings(entry.steps)) {
        found.push(`${at}: steps must be strings`)
      } else {
        entry.steps.forEach((step, i) => checkText(step, `${at}.steps[${i}]`, found))
      }
    }
    if (entry?.kind === 'list') {
      if (!strings(entry.items)) {
        found.push(`${at}: items must be strings`)
      } else {
        entry.items.forEach((item, i) => checkText(item, `${at}.items[${i}]`, found))
      }
    }
    if (entry?.kind === 'flow') {
      const nodes = Array.isArray(entry.columns) ? entry.columns.flat() : null
      if (!nodes?.every((item) => typeof item === 'string' || typeof item?.label === 'string')) {
        found.push(`${at}: columns must hold node labels or { label, tone } objects`)
      } else {
        nodes.forEach((item, i) => checkText(typeof item === 'string' ? item : item.label, `${at}.nodes[${i}]`, found))
      }
    }
  }

  if (!knownLimits) {
    found.push('sections must include a "Known limits" list section')
  } else if (knownLimits.kind !== 'list' || !Array.isArray(knownLimits.items) || knownLimits.items.length < 2 || knownLimits.items.length > 6) {
    found.push('"Known limits" must be a list section with 2 to 6 items')
  }

  if (value?.theme?.ink !== undefined && (typeof value.theme.ink !== 'string' || !CSS_COLOR_RE.test(value.theme.ink))) {
    found.push('theme.ink must be a valid hex or rgb/hsl/oklch CSS color')
  }
  if (value?.theme?.fontFamily !== undefined && (typeof value.theme.fontFamily !== 'string' || !SAFE_FONT_RE.test(value.theme.fontFamily))) {
    found.push('theme.fontFamily contains invalid characters')
  }
  for (const font of value?.theme?.fonts ?? []) {
    if (typeof font?.family !== 'string' || typeof font?.file !== 'string') {
      found.push('theme.fonts entries need family and file')
    } else if (!SAFE_FONT_RE.test(font.family)) {
      found.push(`theme.fonts family "${font.family}" contains invalid characters`)
    }
  }
  return found
}

const found = problems(report)
if (found.length) fail(`${input} is not a valid report:\n- ${found.join('\n- ')}`)
if (checkOnly) {
  console.log(`${source}: valid`)
  process.exit(0)
}

if (report.theme?.fonts) {
  report.theme.fonts = report.theme.fonts.map((font) => {
    const file = resolve(dirname(source), font.file)
    if (!existsSync(file)) fail(`Font file not found: ${file}`)
    return { ...font, file }
  })
}

const target = resolve(output ?? `${basename(source).replace(/\.[^.]+$/, '')}.pdf`)
const html = renderReport(report)
if (keepHtml) writeFileSync(target.replace(/\.pdf$/i, '') + '.html', html)

const chrome = CHROME_PATHS.find((path) => path && existsSync(path))
if (!chrome) fail('Chrome, Chromium or Edge was not found. Set CHROME_PATH to the browser binary.')

const workdir = mkdtempSync(join(tmpdir(), 'website-security-report-'))
const page = join(workdir, 'report.html')
writeFileSync(page, html)
rmSync(target, { force: true })

const run = spawnSync(
  chrome,
  ['--headless', '--disable-gpu', '--no-pdf-header-footer', '--no-first-run', `--user-data-dir=${join(workdir, 'profile')}`, `--print-to-pdf=${target}`, pathToFileURL(page).href],
  { encoding: 'utf8', timeout: 60_000 },
)
rmSync(workdir, { recursive: true, force: true })

if (!existsSync(target)) fail(`The browser could not print the PDF.\n${run.stderr ?? ''}`)

const pages = (readFileSync(target, 'latin1').match(/\/Type\s*\/Page(?![s\w])/g) ?? []).length
console.log(`${target}\n${pages} page${pages === 1 ? '' : 's'}`)
