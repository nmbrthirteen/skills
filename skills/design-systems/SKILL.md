---
name: design-systems
description: Design-system architecture, strict prop typing, semantic token enforcement, CI lint gates, and component documentation. Use when creating, extending, or auditing a design system, shared UI primitive library, token layer, or design-system lint config.
metadata:
  category: Design
  icon: component
  title: "design-systems: Design System Skill for AI Agents"
---

# Design systems

Written guidance alone never keeps an agent on a design system. Enforce every boundary in types, lint rules, and CI.

## Component APIs

- Type variants, sizes, and tones with narrow string-literal unions; never use a bare `string`.
- Omit raw `style` overrides on primitives unless an escape hatch is explicitly required and documented.
- Export prop types alongside each primitive so callers compose strict variants cleanly.

```tsx
export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger'
export type ButtonSize = 'sm' | 'md'

export interface ButtonProps extends Omit<React.ComponentPropsWithoutRef<'button'>, 'style'> {
  variant?: ButtonVariant
  size?: ButtonSize
}
```

## Semantic tokens

- Name tokens by UI role (`text-muted`, `surface-raised`, `border-subtle`, `accent-fg`).
- Ban raw palette steps (`gray-500`, `blue-600`) inside product features and primitive components.
- Map raw palette ramps to semantic roles exclusively inside the central theme layer.

## Automated lint and CI gates

Add AST and import rules in product packages, and run them in CI so violations block merge:

```js
// eslint.config.mjs (product packages, excluding the primitive wrapper directory)
export default [
  {
    files: ['app/**/*.{ts,tsx}', 'src/**/*.{ts,tsx}', 'components/**/*.{ts,tsx}'],
    ignores: ['components/ui/**'],
    rules: {
      'no-restricted-imports': ['error', {
        patterns: [{
          group: ['@radix-ui/*', '@headlessui/*'],
          message: 'Import the wrapped design-system component from components/ui instead.',
        }],
      }],
      'no-restricted-syntax': ['error',
        {
          selector: 'Literal[value=/#[0-9a-fA-F]{3,8}\\b/]',
          message: 'Use a semantic design token instead of a raw hex color.',
        },
        {
          selector: 'Literal[value=/\\b(?:bg|text|border|rounded|p|px|py|m|gap)-\\[/]',
          message: 'Use a design-system scale token instead of an arbitrary Tailwind bracket value.',
        },
      ],
    },
  },
]
```

## Co-located documentation and verification

- Document each primitive next to its source: when to use it, when to pick another component, and prop behavior.
- Verify enforcement by introducing one deliberate raw-hex or unwrapped-import violation, confirming lint exits non-zero, and reverting the probe.
