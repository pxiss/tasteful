# Layout QA (after every change)

Run after every change, however small. Don't stack changes without checking: a 2px misalignment found
now costs a minute, found at the end it costs a review round.

```bash
node scripts/layout-audit.mjs <url|path> --widths 360,390,768,1024,1440,1920 --scale 14,17,22,28,38,50,66,88 --out qa/
node scripts/screenshot-matrix.mjs <url|path> --quick --out qa/shots     # 390, 1440 and phone landscape
```
Then **look at the screenshots** (open `qa/shots/index.html` or read the PNGs). The full matrix
(`screenshot-matrix.mjs` without `--quick`) runs in the phase-6 review.

## Reading the audit

| Finding | Typical cause | Fix |
|---|---|---|
| `overflow` | Fixed widths, long words/URLs, 100vw inside a scrolling page, negative margins | `min-width: 0` on flex/grid children, `overflow-wrap: anywhere` for URLs, use `100%` not `100vw` |
| `clipped` | Fixed heights with `overflow: hidden` | Let height follow content; clamp lines intentionally with `line-clamp` + full text reachable |
| `orphan` | Last word alone on a heading line | `text-wrap: balance`; or edit the copy; non-breaking space between the last two words |
| `wrapped-control` | Button label too long for its width at that breakpoint (pt-BR is ~20–30% longer than English) | `white-space: nowrap` + shorter label, or let the button go full width on mobile |
| `min-size` | Labels and captions below 12px, body below 16px | Raise to the scale; delete text that only decorates |
| `off-scale` | Ad-hoc sizes | Snap to tokens |
| `misaligned` | Siblings with different padding-left; icons without optical compensation | Shared container padding; align text, not boxes |
| `card-heights` | Cards with different content lengths in a row | `align-items: stretch` + internal flex column with the action at the bottom |
| `icon-sizes` | Icons from different sets or viewBoxes | One icon size token per context |
| `distorted` | `object-fit: fill` (default) on fixed boxes | `object-fit: cover` + `object-position` |
| `low-res` | Image narrower than its rendered device pixels | Bigger source or srcset |
| `touch` | Targets < 44×44 at ≤ 480px | Padding or an invisible `::after` hit area |
| `measure` | Text column too wide or too narrow | `max-width: 66ch` on the text, not the page |
| `spacing` (info) | Values off the 4px grid | Fine if from clamp(); otherwise snap |

## Looking at the screenshots (what scripts can't see)

- **Optical alignment**: round letters (O, C) and triangular icons (play) need to overshoot their box to look
  aligned; big display text has side bearings that make it look indented: pull it with a negative margin of
  ~0.04–0.06em so it aligns with body text below.
- **Optical centring**: icons in buttons, numerals in circles, play triangles (shift right ~8% of size).
- **Visual weight balance**: a heavy image on the left needs mass on the right (text block, white space with
  intent), or the page tips.
- **Rhythm**: the vertical gaps should tell the structure (bigger between ideas, smaller within).
- **Edges**: do left edges of headings, paragraphs, images and buttons share 2–3 lines down the page?
- **Mobile recomposition**: did the mobile layout get its own decisions (order, crop, scale), or is it the
  desktop stacked?
- **Floating UI** (toggles, chat buttons, cookie bars): do they cover content at 390px? (basement's toggle
  covers its headline on mobile; reserve space or move it.)
- **Nav at 390px**: does any item wrap? (Volkhe's "como medimos" wraps on mobile.)

## Markers the audit understands
- `data-tasteful-demo`: a deliberate demonstration (a fake AI page, a type specimen). Skipped by lint and audit.
- `data-tasteful-scroller`: a horizontal track whose panels sit off-screen until the scroll brings them in. layout-audit skips its off-screen panels; scroll-walk does not, because a panel resting half off-screen is a cut to the user. Prefer not to showcase pages in one.
- `data-tasteful-texture`: on a wall of decorative thumbnails (none of them the subject). scroll-walk reports its crops as warnings instead of errors. Never on a showcased page.
