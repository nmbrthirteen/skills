---
name: write-copy
description: Tight prose and copywriting rules for landing pages, product UI copy, emails, blog posts, READMEs, announcements, commits, and release notes. Use when drafting, editing, or reviewing user-facing copy or long-form prose.
metadata:
  category: Design
  icon: type
  title: "write-copy: Copywriting Skill for AI Agents"
---

# Write copy

## Punctuation and sentences

- Never use an em dash or an en dash; use periods, commas, colons, or plain hyphens for ranges ("5-10 minutes").
- Write one idea per sentence in 20 words or fewer, using active voice with the subject first.
- Cut filler: "in order to", "very", "essentially", "basically", "it is important to note".
- Never hedge: "This breaks on empty input" beats "this may potentially break".
- Use sentence case on headings, buttons, tabs, badges, and labels; preserve real acronyms (API, SDK, CSV).

## Word choice

- Prefer concrete numbers and mechanisms over adjectives ("Cold start under 40ms" beats "blazing fast").
- Ban hype words: seamless, effortless, 10x, supercharge, game-changing, unleash, revolutionary, next-level.
- Reuse the exact same noun for the same concept across every screen and paragraph.
- Match the channel: commits, operator UI, emails, and landing pages draft differently. Ask when the channel is unclear.

## Channel patterns

### Landing pages and marketing

1. **Headline:** State the concrete outcome or product mechanism ("Cron jobs you can actually see").
2. **Subhead (optional):** Keep to two lines maximum, adding one fact the headline omitted.
3. **One primary CTA:** Pair the verb with what the user gets ("Mail me issue 15", "Start free").
4. **Kickers:** Cut eyebrow labels above H1 and H2 by default; fold real facts into the headline.
5. **Page flow:** Give each section one job in order: audience and problem, solution, mechanism, proof, final CTA.

### Product and operator UI

- Buttons and links name the outcome ("Save changes", "Import a CSV"); keep loading labels short and width-stable ("Saving…").
- Empty states state what will appear here and offer the single action that populates it.
- Errors state what failed and the exact next step ("Save failed. Check the API token and retry.").
- Destructive confirmations name the target object ("Delete job billing-sync?").
- Dense tables use short operator strings ("Failed: retry") in the product's own vocabulary.

## Banned patterns

1. **Antithesis and negative parallelism:** "X, not Y", "No X, no Y, just Z", "It isn't about X. It's about Y."
2. **Staccato pairs:** Short fragments stacked for rhythm ("Fast. Simple. Done.").
3. **Isocolon metaphor-pairs:** Two parallel clauses carrying matched metaphors on each side.
4. **Backward references:** "As mentioned above", "as we saw earlier", "that said".
5. **Padded rule-of-three lists:** Three-item lists padded with a filler third item when only two items are real.
6. **Register bleed:** Adopting the literary or stylized voice of surrounding source files inside direct replies.
7. **Trailing rationale clauses:** Tacking ", since..." or ", because..." rationales onto a finished sentence. Start a new sentence instead.
8. **Section subtitles:** One-line taglines beneath a heading that restate or dress up the heading.

## Pre-handoff pass

Re-read the full draft against every rule here and fix every violation before handoff. When the user flags a new slop pattern, fix it in the draft and offer to add it to the banned list.
