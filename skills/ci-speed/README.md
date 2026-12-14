# CI speed

ci-speed makes your GitHub Actions faster and cheaper.

As devs, we tweak workflow files by guessing which step is slow.

Slow CI costs twice: the minutes you wait and the minutes you pay for.

It measures your last 5 green runs first, then fixes the longest step, and reports time and cost separately.

## Install

```bash
npx skills@latest add nmbrthirteen/skills --skill ci-speed
```

Run `/ci-speed`, or let it trigger when speeding up CI and cutting runner cost.

MIT license.
