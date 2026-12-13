# Skills

Agent skills for Claude Code, Codex, Cursor and other coding agents. By [Nika Siradze](https://nikusha.com).

## Install

```bash
npx skills@latest add nmbrthirteen/skills
```

Add `--skill <name>` to install one. Or, in Claude Code, install it as a plugin:

```
/plugin marketplace add nmbrthirteen/skills
/plugin install nika@nmbrthirteen
```

Plugin skills are namespaced, so you call them as `/nika:craft-ui`, `/nika:be-the-customer`, and so on.

## Skills

- [be-the-customer](./skills/be-the-customer): uses your app as your real customers would, then fixes where they get stuck
- [ci-speed](./skills/ci-speed): measures GitHub Actions runs and cuts wall-clock duration and billed runner minutes
- [craft-ui](./skills/craft-ui): design and polish for web interfaces
- [design-systems](./skills/design-systems): enforces strict component props, semantic tokens, and CI lint gates
- [seo-kickstart](./skills/seo-kickstart): fixes crawl blockers, then titles, structure, internal links, and AI search visibility
- [website-security-report](./skills/website-security-report): turns a site's code into a security overview PDF
- [write-copy](./skills/write-copy): drafts tight UI copy, landing pages, emails, and docs without AI tells

Also: [perf-doctor](https://github.com/nmbrthirteen/perf-doctor) finds the file and line behind slow pages.

MIT license.
