# Craft UI

craft-ui designs and polishes web interfaces with your agent.

As devs, we ship whatever the agent's defaults give us. That's why so many apps look the same.

Users notice. Generic UI reads as low effort before they try a single feature.

Design engineering for interfaces that feel finished: direction, references, build, motion, dark mode, responsive, unslop, and ship review. By [Nika Siradze](https://nikusha.com).

Working code is free. Craft UI is the judgment layer after it: concentric radius, motion that earns its time, contrast that holds, copy without generator tells, and paste-ready transitions once the motion decision is yes.

## Contents

[SKILL.md](./SKILL.md) is the entry point: the steps, the intent map, and the floor every build ships against. Topic files load on demand:

- [start-here.md](./start-here.md): anchor, references, plan, critique, brand kit, variants, structure
- [unslop.md](./unslop.md): the unslop pass and the named tells of generated UI
- [typography.md](./typography.md): scale, weights, tracking, families, wrapping
- [color.md](./color.md): contrast, palette, token roles, dark mode
- [surfaces.md](./surfaces.md): separation, spacing, radius, alignment, depth, hit areas, responsive
- [components.md](./components.md): buttons, forms, nav, overlays, data, empty states
- [pages.md](./pages.md): brand sections, imagery, tactile interaction, materials, preloader
- [copy.md](./copy.md): hero anatomy, labels, punctuation, product UI copy
- [motion.md](./motion.md): the animate-or-not decision, curves, durations, press, hover, performance
- [motion-techniques.md](./motion-techniques.md): stagger, springs, gestures, clip-path, icon swaps
- [transitions/](./transitions/catalog.md): sixteen paste-ready CSS recipes

## Install

```bash
npx skills@latest add nmbrthirteen/skills --skill craft-ui
```

Invoke as `/craft-ui`, or let it trigger on design and polish work.

## Update

```bash
npx skills update craft-ui
```

## Credits

Craft UI stands on work worth reading on its own:

- [Emil Kowalski](https://emilkowal.ski)'s design engineering writing and [animations.dev](https://animations.dev) shaped the motion principles and several surface and typography details.
- [Jakub Antalik](https://x.com/antalik)'s [transitions.dev](https://transitions.dev) set the bar for paste-ready transition recipes. The recipes in [transitions/](./transitions/) are original to this project.
- [Kev](https://x.com/koppkev)'s unslop checklist and reference-driven workflow shaped the unslop pass, the type defaults, and the references step.
- Matt Pocock's [writing-for-agents](https://github.com/mattpocock/skills/tree/main/skills/productivity/writing-for-agents) guide shaped the skill's structure: steps with completion criteria, positive targets, one source of truth per rule.
- Vercel's [Web Interface Guidelines](https://github.com/vercel-labs/web-interface-guidelines) informed the accessibility floor.

## License

MIT. See [LICENSE](../../LICENSE).
