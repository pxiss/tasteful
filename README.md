# tasteful

A Claude Code skill for frontend work at elite-studio level: intake, a reference bank, distinct directions,
tokens first, screenshot-based QA after every change and an anti-vibe-coding review loop.

## Install

```bash
git clone https://github.com/OWNER/tasteful ~/.claude/skills/tasteful
cd ~/.claude/skills/tasteful && npm install   # playwright-core only (~8 MB); uses your installed Chrome
```

Needs Node ≥ 20 and Google Chrome. The reference library ships its written analyses and measured tokens but
no screenshots (they belong to the sites); the skill recaptures a reference the first time it needs the images.

It triggers on any visual frontend request (landing, dashboard, "make this prettier", UI, layout, page...).
Say "Quick" or ask for a small tweak to skip straight to implementation + review.

## Adding references

Say **"tasteful add <url>"** (or "add this site to the references"). The skill:
1. captures it (`scripts/capture.mjs <url> --id <id>`: fold, intro frames, cursor sweep, wheel-scrolled
   frames, full page, mobile, tokens with a pixel palette), respecting robots.txt and stopping at logins;
2. writes `library/captures/<id>/analysis.md` on the 15 axes of `references/analysis-parameters.md`;
3. drafts the YAML entry and asks you to confirm before appending it to `library/references.yaml`.

Manually: run the capture, write the analysis, append the entry (format in `references/add-reference.md`).
Use `tier: bar` for the standard of excellence, `good` for solid references, `detail` to borrow one element.
Sites that block robots (e.g. kanastra.com.br) need screenshots from you: drop them in
`library/captures/<id>/user-*.png`.

## How the taste memory works

Two files in `memory/`, read at the start of every project and written at the end:
- `taste-log.md`: what you approved and what you corrected, per project. Corrections are written as the
  general rule they imply ("three plan cards in three fonts" → "a uniform group uses one font and one colour").
  They override generic defaults. It starts seeded with the lessons from a real art-directed landing (the seed project).
- `directions-history.md`: accent hue, neutral temperature, type pair and signature move of each shipped
  direction, so the next project doesn't repeat the last three.

Edit both by hand whenever you like; they're plain Markdown.

## What's inside

```
SKILL.md                 the flow (Deep / Quick, phases 1–7) and the rules for every design
references/standard.md   the bar: what the 12 reference sites share (measured) + lessons from rejections
references/…             intake, analysis axes, anti-patterns, rubric, type, fonts, colour, imagery,
                         motion, webgl, dataviz, copy, layout QA, accessibility, by-surface guides
library/                 references.yaml + per-site captures (analysis and tokens; screenshots are made locally)
assets/direction-board.html   renders 2–3 directions side by side for choosing
scripts/                 capture, extract-tokens, screenshot-matrix, layout-audit, vibe-lint,
                         scroll-walk, palette, find-photos, contact-sheet
evals/                   six test cases (claude plugin eval format)
```

Photo search uses `UNSPLASH_ACCESS_KEY`, `PEXELS_API_KEY` or `PIXABAY_API_KEY` from the environment and falls
back to Openverse (CC-licensed, lower quality) when none is set.

## License

MIT, see [LICENSE](LICENSE).
