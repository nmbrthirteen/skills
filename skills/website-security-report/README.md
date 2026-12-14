# Website security report

website-security-report turns your codebase into a security overview PDF.

As devs, we know our security setup lives somewhere in the code, but nobody has written it down.

When a security team asks what you enforce, guessing a number costs trust.

It finds every control that runs in production and ties each number to the line of code that enforces it.

![Sample report](./examples/preview.png)

## Install

```bash
npx skills@latest add nmbrthirteen/skills --skill website-security-report
```

Or copy the `website-security-report` folder into `~/.claude/skills/`.

Then ask for a security overview, or run `/website-security-report`. Needs
Node 18+ and Chrome.

MIT license.
