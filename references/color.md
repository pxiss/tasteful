# Colour

## 1. What the bar does (measured)

Chromatic pixels are ~2% of the screen (range 0.2–10%). Neutrals are tinted toward the brand hue, text
greys are opaque steps, and there's one accent (or none, when the content brings the colour). See
standard.md §1. Build every palette to that profile unless the direction explicitly asks for a colour
field (Raycast's red hero, Pentagram's project colours), and even then the *chrome* stays neutral.

**Calm accents, legible text tones.** Accent chroma ≤ 0.15 in OKLCH (the user called saturated ultramarine,
apricot and yellow "super saturados que toda IA coloca"). Paragraphs use the primary ink. A second tone is only for
the quieter half of one display sentence, at the same size. A smaller slate or grey paragraph beside a title was
rejected even at 7:1, and pale grey or off-white is always wrong. Banned: petrol + sun yellow and any "unusual" combination not grounded in the references.

**Ground colour is a decision, not a default.** The model's current reflex for "tasteful" is warm beige/cream
paper (7 of 8 test runs). The bar uses pure or cool white, near-black, or the brand's colour as ground; cream only
when the product is literally paper-and-amber (Aesop). Choose the ground from the brand and the context of use,
and write why.

## 2. Roles, not swatches

Define colours by role, then by value. Minimum set:

```
--bg            page background (60–80% of screen)
--surface-1     raised area, one step from bg
--surface-2     second step (menus, popovers)
--border-input  inputs, tables
--text-1        primary text
--text-2        secondary text (two-tone headings, leads)
--text-3        tertiary / metadata (still AA on bg for its size)
--accent        primary action, selection, focus, the one highlight
--accent-ink    text/icon on accent
--accent-hover
--focus-ring    usually = accent
--success --warning --danger --info   (+ -bg variants for tinted backgrounds)
```

Proportion target: ~60–80 bg / 15–30 surfaces & text / 2–10 accent. Every extra colour needs a role and a
reason written next to its token.

## 3. Build it in OKLCH

OKLCH keeps lightness perceptually even across hues, so a ramp stays even and contrast is predictable.

- **Neutrals**: pick the brand hue `h`; chroma 0.003–0.02 (cooler or warmer by moving `h`: ~250 cool,
  ~70–90 warm paper, ~350 wine). Lightness steps for dark mode e.g. bg 0.14–0.17, surface 0.19 / 0.23,
  text 0.97 / 0.80 / 0.64. Light mode: bg 0.98–0.995, surface 0.96 / 0.93, text 0.20 / 0.42 / 0.55.
- **Accent**: the brand hue at high chroma (0.15–0.25), lightness chosen for its job: a fill behind dark ink
  (L 0.85–0.92, e.g. lime) or a fill behind white text (L 0.50–0.60).
- **States**: fixed semantic hues (success ≈ 150, warning ≈ 80, danger ≈ 25, info ≈ 245) but **chroma and
  lightness matched to the accent** so they look like the same family, not Tailwind defaults.
- **Varying between projects**: check `memory/directions-history.md`; don't reuse the last two accents'
  hue within ±25°, nor the same neutral temperature twice in a row.

`scripts/palette.mjs` does this and validates every text/background pair:

```bash
node scripts/palette.mjs --hue 118 --accent-chroma 0.21 --accent-l 0.9 --temp neutral --mode dark
node scripts/palette.mjs --accent "#DEF101" --mode both --css > tokens.colors.css
node scripts/palette.mjs --check src/styles/tokens.css     # contrast report for an existing token file
```

## 4. Contrast

WCAG 2.x AA: 4.5:1 for text < 24px (or < 18.66px bold), 3:1 for large text, icons and UI boundaries
(input borders, focus rings). `palette.mjs` reports every pair; fix by moving L, not by adding a shadow.
Translucent text over 3D/video lets the scene show through the letters (a real bug in the seed project): keep text
colours opaque.

## 5. Dark mode for real

Not an inversion:
- Elevation = lighter surface, not a bigger shadow.
- Lower the accent's chroma or lightness a little if it vibrates on black; keep the hue.
- Text not pure white (#F3F2EC paper, #f7f8f8): pure white on near-black blooms.
- Images and illustrations may need a darker grade; logos need a light variant.
- Shadows on dark: black at 25–50% with large blur; add a 1px inner top highlight (rgba(255,255,255,.05–.08))
  for edges (Linear, Raycast).
- Respect `prefers-color-scheme` and offer a toggle when the product is used for long sessions.

## 6. Data colours

Categorical palette derived from the accent hue rotated in OKLCH at equal L and C (e.g. 6 hues 60° apart,
L 0.68, C 0.14), with the accent reserved for the highlighted series and greys for the rest. Sequential:
one hue, L from 0.95 to 0.35. Diverging: two hues meeting at a neutral. Validate with the dataviz skill's
validator when it's available.

## 7. Texture and light (optional, by direction)

- Grain: an SVG `feTurbulence` noise at 3–6% opacity over large flat areas (the seed project dark sections; DNA).
- Vignette and chromatic aberration belong to WebGL post (webgl.md), not CSS filters on everything.
- Gradients: within one hue family and a narrow L band, used as light, not as paint.
