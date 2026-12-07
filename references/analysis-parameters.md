# Analysis parameters (the 15 axes)

Every reference, from the bank or the web, is analysed on the same fifteen axes, with one concrete
observation per axis: real values where they exist (px, hex, ms, curve), named fonts, specific elements.
"Nice typography" is not an observation; "Aeonik 144px, −0.03em, one family in 5 sizes" is.

## How to fill it

1. Run `node scripts/capture.mjs <url> --id <id>` (screenshots, scroll frames, hover sweep, mobile, tokens).
2. Open `tokens.md`: axes 2, 3, 4, 5, 6 and 9 are mostly filled from it (computed styles + pixel palette).
3. Look at `desktop-fold.png`, `sheet*.png` (make them with `contact-sheet.mjs` from `frames/`),
   `hover-*.jpg` and `mobile-fold.png`. Fill the rest by eye.
4. Write `captures/<id>/analysis.md` with the template below. Keep it to one page.

Caveats of the extractor: computed-style colours miss WebGL, video and photos (use the "Screen palette"
section, which reads pixels); "body size" can be skewed by product UI text; a whole-page wrapper can
appear in the page map. Correct by eye.

## Template

```markdown
# <Name> — <url> (captured YYYY-MM-DD)

<One or two sentences: what this site is the reference *for*.>

1. **Layout & grid** — columns, max width, gutter, content share of the viewport, asymmetry, negative space,
   how sections connect.
2. **Typography** — families and role of each, scale (sizes and ratio), weights, tracking, line-height,
   measure, number treatment (tabular, superscripts), special settings (two-tone headings, italics).
3. **Colour** — palette by role with hex, share of screen (neutral : accent, from the pixel palette),
   contrast, how the accent is rationed, dark mode.
4. **Spacing & rhythm** — base unit, section padding, variation between sections, density.
5. **Shape** — radii, borders, rules, corners.
6. **Depth** — shadows (copy the actual stacks when they are the craft), layers, blur, texture, grain.
7. **Imagery** — photography, illustration, 3D, video; art direction and treatment (grade, crop, frame).
8. **Iconography** — style, size, stroke, custom or library.
9. **Motion** — durations, curves, what moves and why, scroll behaviour (scrub, pin), page transitions.
10. **Micro-interactions** — hover, cursor, feedback, states.
11. **Navigation & UX** — nav pattern, wayfinding, CTAs, forms.
12. **Data** (if any) — chart types, density, tables, how the important number is highlighted.
13. **Voice** — tone, length, how words and visuals support each other (quote 2–3 real lines).
14. **Signature move** — the one thing that makes the site recognisable, in one sentence.
15. **Transferable** — the abstract principle that works in another context (this is what we take).

<Optional: weak spots / what not to import, and defects seen in the capture.>
```

## What is automated

`extract-tokens.mjs` (also run by `capture.mjs`) produces, from computed styles of the rendered page:
- **2 Typography:** families by share of text and role, weights, sizes, scale with median step ratio,
  display/body ratio, line-height and tracking by size band, measure estimate, uppercase labels count,
  tabular-nums count, font files actually downloaded (names often reveal the foundry cut).
- **3 Colour:** backgrounds by area, text colours by character count (with OKLCH and hue name), accent hues,
  selection colour, gradient count; plus the **pixel palette** from screenshots (coverage, accents,
  chromatic share).
- **4 Spacing:** section paddings, flex/grid gaps, gutter, content width share, max-widths, grid columns.
- **5 Shape:** radii frequency, borders (boxed containers vs single-side hairlines), border colours.
- **6 Depth:** box-shadow stacks by frequency, backdrop-filter count.
- **9 Motion:** transition durations, easings, transitioned properties (flags `all`), CSS animations and
  keyframes, curves declared in stylesheets.
- Extras: tech detected (GSAP, ScrollTrigger, Lenis, Three/WebGL contexts, Next, Framer, Webflow…),
  page map (sections with heading and background), voice samples (h1, h2, buttons, nav), meta tags.
