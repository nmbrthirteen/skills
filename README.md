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
- [craft-ui](./skills/craft-ui): design and polish for web interfaces
- [website-security-report](./skills/website-security-report): turns a site's code into a security overview PDF

Also: [perf-doctor](https://github.com/nmbrthirteen/perf-doctor) finds the file and line behind slow pages.

MIT license.
