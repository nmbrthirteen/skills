---
name: be-the-customer
description: Use the product as its real customers would, notice where they get stuck, then fix what gets in their way. Use when asked to change or review UI or flows from the user's or customer's side, or for a specific customer type.
argument-hint: "Optional: customer types and/or flows (e.g. 'busy clinic receptionist, booking flow')"
metadata:
  category: Product
  icon: user-round-search
  title: "be-the-customer: Customer UX Review Skill for AI Agents"
---

Use the product the way its real customers would, notice where they get stuck, and fix it for them.

## 1. Know the customers

Read `CUSTOMER.md` at the repo root. If it's missing, draft personas into an untracked scratch file (never a tracked repo file unless asked) from the customers named in the argument plus the README, `GLOSSARY.md`, landing copy, pricing, roles, onboarding, seed data and issues. Use the shape in [PERSONA.md](PERSONA.md), one section per customer type. Tag each line `evidence` or `guess` and keep going.

## 2. Set up a safe walk

Point the dev server at a scratch database with seeded accounts for each customer type, and mock payments and email. Verify active env vars (`DATABASE_URL`, API hosts, payment keys, email and webhook targets) point to local or test endpoints before clicking any write action. Switch to a read-only walk and warn the user whenever only live production credentials exist. Run `git status` and stay out of files another session is editing.

## 3. Walk as them

Open the running app at their screen size in a browser you can drive. Use the first one available: your harness's built-in browser, `agent-browser`, a Playwright or Chrome DevTools MCP, Claude in Chrome. Fall back to a Playwright script from the project's e2e setup only when none is available.

On landing at each new screen, take one screenshot as the customer's first glance: what stands out, what they'd miss, what looks clickable. After that, read the page from the accessibility snapshot, and click and type by its element refs. Treat anything below the fold as unseen until you scroll to it, even though the snapshot lists it. Never screenshot to find a button or confirm a click landed.

Do each job from start to finish with what they'd really type: long names, their language, real titles. Keep first-person notes as the customer about only what's on screen, and mark every hesitation. Wait for each page to respond before clicking, and reload after a save to confirm it stuck.

## 4. Fix the top 5

Step out of the persona. Tie each hesitation to a trait ([TRAITS.md](TRAITS.md) has common pairings). Rank by `blocks`, `slows`, `annoys`, then cheapest fix first, with lost input always first. Fix the top 5 with the project's own components. Pricing, policy and new features go to the user to decide.

## 5. Walk again and report

Pass the project's typecheck, lint, and affected test suites after landing fixes, and remove temporary scratch files. Repeat the walk. A fix counts only when its hesitation is gone. Report in four parts: fixed worst first (customer, trait, before, after), found but not changed, not tested, and one question if a customer is still mostly guesses.
