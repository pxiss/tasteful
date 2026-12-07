# Intake (phase 1)

Goal: understand enough to propose distinct directions, in at most two rounds of at most four
multiple-choice questions each (use the environment's question tool, e.g. AskUserQuestion). Always give
options, put your recommendation first and mark it "(Recommended)". Ask in the user's language.

## Before asking anything

Read what you already have: the request, attached files or screenshots, the repo (existing brand, tokens,
Tailwind config, components, copy), `memory/taste-log.md` (what this user approved and rejected before).
Never ask what the code or the log already answers. If the repo has a brand, the brand is a constraint,
not a question.

If the request is a metaphor or cites a site/game ("like Tetris", "like Lusion's hero"), translate it into
behaviour and confirm *that* in round 1 (see standard.md §4).

## Round 1 — what, for whom, and the feel (up to 4 questions)

Pick the four with the most uncertainty; skip any you can infer.

1. **Surface and context** — e.g. "Landing for a product launch / Dashboard used daily at a desk /
   Internal system on laptops / Mobile-first, used on the street". This decides which `by-surface/` guide applies.
2. **The 5-second job** — "What must a first-time visitor be able to do or understand in 5 seconds?"
   Offer 3 concrete candidates written for this product (not generic: "see that invoices get paid in 2 days",
   not "understand the value proposition").
3. **References** — "Which of these is closest to what you admire?" Offer 3–4 entries from
   `library/references.yaml` that fit the surface, each with its one-line `learn_from`, plus "I'll send my own".
   When they send their own, ask *what* they like in each one (the type? the density? the motion? the
   feeling?), because "I like Linear" can mean ten different things.
4. **Vibe axes** — combine two axes per question to stay within the limit, e.g. "Sober & airy / Sober & dense /
   Expressive & airy / Expressive & dense". The five axes (1–5): sober ↔ expressive, airy ↔ dense,
   cold ↔ warm, classic ↔ experimental, still ↔ animated.

## Round 2 — content and constraints (only if still needed)

- **Real content** — "Do you have the real copy, data, product screenshots, photos?" Options: "Yes, here
  they are / Partially, write the rest / No, write plausible content". Lorem ipsum is never an option; if you
  write content it must be specific to the domain (real-sounding product names, plausible numbers that aren't
  round, believable people's roles).
- **Anti-references** — "What must this NOT look like?" Offer the common ones: "generic AI SaaS", "corporate
  bank", "crypto neon", "Dribbble shot", plus their own.
- **Constraints** — stack (React/Next/Tailwind/plain HTML), existing design system, dark mode, i18n,
  deadline, performance budget, accessibility requirements.
- **Ambition for motion and 3D** — "Quiet and precise / Scroll-driven storytelling / Conceptual with real 3D
  and physics". This sets the motion budget and whether `creative-artistic.md` and `webgl.md` apply.

## "You decide"

If the person says "you decide", "whatever you think", or gives no time for questions: stop asking. Make the
calls, and put the reading you made at the top of the delivery, in two or three lines, e.g.
*"Read as: landing for freelancers comparing tools on a laptop; 5-second job = see that the app separates
taxes automatically; references: Mercury (calm), Linear (product as hero); sober 2 / airy 2 / warm 4."*

## Output of intake

Write a short brief (keep it in the conversation, not in a file unless the project wants one):

```
Surface: …            Context of use: …
5-second job: …
References and what to take from each: …
Anti-references: …
Vibe: expressive _/5, dense _/5, warm _/5, experimental _/5, animated _/5
Content status: …     Constraints: …
Metaphors translated to behaviour (confirmed): …
```
