# Typography

Typography is the cheapest way to look expensive and the fastest way to look generic. On the bar sites
it's the strongest signal: Pentagram uses one face in five sizes; Locomotive builds its entire identity
from one condensed serif.

## 1. Scale

Pick a ratio by how much drama the direction wants, then generate the steps from the body size.

| Direction | Ratio | Body | Example steps (px) |
|---|---|---|---|
| Dense product / dashboard | 1.125–1.2 | 14–16 | 12 · 14 · 16 · 18 · 22 · 28 · 36 |
| Editorial / sober landing | 1.25–1.333 | 17–18 | 14 · 17 · 22 · 28 · 38 · 50 · 66 · 88 |
| Expressive / conceptual | 1.414–1.618 | 17–18 | 14 · 17 · 24 · 36 · 56 · 88 · 124 · 176 |

Bar measurements: display/body ratio 3.3× to 8×; hero 52–144px. Keep the total number of sizes to 6–9
(layout-audit fails above 6, chart labels included: the user counts them). Skip steps freely; the scale is a set to choose from, not a staircase.

### Fluid steps with clamp()

For each step define a min (at 360px) and a max (at 1440px):

```
slope = (max - min) / (1440 - 360)
intercept = min - slope * 360
font-size: clamp(min px, intercept px + slope*100 vw, max px)
```

```css
:root {
  --step--1: clamp(0.875rem, 0.85rem + 0.11vw, 0.9375rem);   /* 14 → 15 */
  --step-0:  clamp(1rem, 0.96rem + 0.19vw, 1.125rem);         /* 16 → 18 (body) */
  --step-1:  clamp(1.25rem, 1.1rem + 0.56vw, 1.625rem);       /* 20 → 26 */
  --step-2:  clamp(1.625rem, 1.33rem + 1.3vw, 2.5rem);        /* 26 → 40 */
  --step-3:  clamp(2.25rem, 1.6rem + 2.8vw, 4.125rem);        /* 36 → 66 */
  --step-4:  clamp(2.75rem, 1.7rem + 4.6vw, 6.25rem);         /* 44 → 100 */
  --step-5:  clamp(3.25rem, 1.6rem + 7.2vw, 9rem);            /* 52 → 144 */
}
```

Pass the computed set to `layout-audit.mjs --scale` at 360 and 1440 to catch strays.

## 2. Setting by size (tracking and leading)

| Size | Tracking | Line-height | Notes |
|---|---|---|---|
| ≥ 96px | −0.035 to −0.045em | 0.88–0.98 | basement 0.89; the seed project 0.9–0.98. Check descender/ascender collisions in pt-BR (ç, ã, Á). Condensed widths (wdth < 90) need less negative tracking or letters touch. |
| 48–96px | −0.02 to −0.035em | 0.95–1.1 | Linear −0.022 / 1.0 |
| Monospaced or tall-x-height display | as above | **≥ 1.1** | Mono faces have long descenders and i-dots at full height: at 1.0 Martian Mono's "p" still touched the "h" below (blind review of the skill's own landing). Crop the headline at full resolution and check every line pair. |
| 24–48px | −0.01 to −0.02em | 1.1–1.25 | |
| 16–22px body | 0 to −0.005em | 1.45–1.6 | Long reading 1.55–1.7 |
| 12–14px UI | 0 to +0.01em | 1.3–1.45 | |
| Small caps / uppercase labels | +0.04 to +0.12em | — | Only where a label is truly needed (anti-patterns: eyebrows) |

Variable fonts: use the axes on purpose (the seed project display: Bricolage weight 560–600, width 86–88,
optical size 96). Set `font-optical-sizing: auto` when the font has `opsz`.

## 3. Measure and wrapping

- Running text 45–75 characters (66ch ideal for long reading; up to 52ch for leads beside a heading).
- Headings: `text-wrap: balance`; paragraphs: `text-wrap: pretty` (avoids orphans, which layout-audit flags).
- A non-breaking space against orphans glues words into one unbreakable chunk: at display sizes on a phone that chunk
  can be wider than the column ("IA\u00a0publica." was 378px in a 350px column on the skill's own landing). Size
  the mobile display so the longest glued chunk fits 320px, or rely on `text-wrap: balance` instead.
- Never justify on the web without hyphenation; `hyphens: auto` with `lang` set if you do.
- `hanging-punctuation: first last` (Safari) and optical outdent of opening quotes for big quotes.

## 4. Minimum sizes

Body ≥ 16px (17–18 preferred on landings); everything else ≥ 14px, including labels, captions, chart axes and
table metadata. Only legal footer notes go smaller. Tiny grey footnotes and annotations are vetoed (standard.md
rule 18). `layout-audit.mjs` enforces 14px.

## 5. Numbers

- Tables, KPIs, prices, timers: `font-variant-numeric: tabular-nums lining-nums;` and right-aligned columns.
- Editorial text: proportional oldstyle if the face has them (`oldstyle-nums`).
- Big numbers as heroes (DNA Capital): set them in the display face, with the unit smaller and raised or in
  the text face; superscript cents (Mercury: $5,144,707⁰⁷) via `font-variant-position: super` or a span.

## 6. Hierarchy devices that aren't size

**Not this:** a heading followed by a smaller, lighter subtitle on every block ("Transportadoras" / "Percentual no
prazo, o tracejado é a meta"). That stack is vetoed (standard.md rule 15): the heading stands alone, and context
lives in the body or the heading.


- **Two-tone heading** (Linear, Volkhe, the seed project): first sentence in `--text-primary`, the continuation in
  `--text-secondary`, same size and weight, same element. Replaces the subtitle paragraph.
  ```html
  <h2 class="t-display">A new species of product tool. <span class="tone-2">Purpose-built for modern teams.</span></h2>
  ```
- **Voice line in a second family** (Volkhe: Cormorant for the brand's thesis lines only).
- **One word in the accent or italic** (the seed project: serif italic in lime, used once per section at most).
- **Inline glyphs / images in text** (Locomotive): small pictograms or a thumbnail sitting on the baseline
  inside a display line. Size them to the cap height; give them `alt`/`aria-label`.

## 7. Details that denounce haste

- Real quotes and apostrophes (“ ” ‘ ’), real ellipsis (…), non-breaking space before units and between number
  and currency in pt-BR (`R$ 159`).
- `font-feature-settings` only for features the face has (`ss01`, `cv11`…); test them.
- Underlines: `text-underline-offset: 0.18em; text-decoration-thickness: 1px` or from-font.
- `::selection` in the accent with the accent-ink colour.
- No faux bold or faux italic: load the weights you use, nothing else.

## 8. Loading

Max two families (three with a mono). Self-host WOFF2, subset to the scripts you need (latin + latin-ext for
pt-BR), `font-display: swap`, preload only the display face used above the fold, and match fallback metrics
(fonts.md §4) so swap doesn't shift the layout.
