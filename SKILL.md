---
name: tasteful
description: Studio-grade frontend design that doesn't look AI-made. Use this skill for ANY request that produces or changes something people will see in a browser or app UI, even when the word "design" never appears. That includes landing pages, websites, dashboards, BI panels, internal systems, admin panels, blogs, portfolios, e-commerce, login screens, forms, components, and "make this look better / prettier / more premium / less generic", "refaz essa tela", "faz uma landing", "monta o dashboard", "deixa isso bonito", "cria o front do sistema", UI, layout, page, screen, hero, pricing section, redesign, restyle, dark mode, animations on a page. It covers intake, references, direction, tokens, implementation, screenshot-based QA and an anti-vibe-coding review loop. Do NOT use it for backend-only work, scripts, data pipelines, or logic changes with no visual impact.
---

# Tasteful

The goal is frontend work at the level of an elite studio, never "nice SaaS". The bar is concrete: the
twelve sites in `library/references.yaml` marked `tier: bar` (Linear, Lusion, DNA Capital, Volkhe, Parse,
Raycast, Mercury, Kanastra, Pentagram, Locomotive, basement, Aesop). If what you ship would look weak next
to them at the same viewport, it isn't done. **Read `references/standard.md` before designing anything new**:
it holds what those sites share (measured) and the rules learned from a real art-directed project.

**Right the first time.** The user should never have to point out defects one by one, attach screen recordings
or say "look at the references". That loop is exactly what this skill replaces. Before anything reaches the
user: classify the surface honestly (a visual or creative product gets a creative landing, unasked), write the
borrow table from the references' screenshots, and audit your own screenshots against every defect already
named. All three are in **`references/first-look.md`**: read it on every new page. In Deep mode its §4 gates
are files that must exist before you show anything (references reviewed frame by frame, ten new references
researched, borrow table, rendered directions, audit, rubric, independent review), and its §6 failure
catalogue is what an unguided agent ships: check every item by eye.

**The element test, every time.** Before adding any element, effect or change, however small, put it beside the
references and ask: *would this be on a site a real designer made, or is it a tic that every lazy AI-built site
has?* If it appears on most pages made by Claude, ChatGPT, Gemini or Codex (the defaults you see everywhere), it
doesn't go in. The point of this skill is to diverge from that and land where a designer who takes their time,
has ideas and avoids the obvious would land. Name the reference that justifies the element; if none does, cut it.

Write everything the user sees in the user's language. `$SKILL` below means this skill's base directory.

## Setup (once per machine)

The scripts need Node ≥ 20, Google Chrome, and `playwright-core` (≈ 8 MB, it downloads no browser):

```bash
cd "$SKILL" && npm install
```

Scripts print a clear message and exit 2 when a dependency is missing. Set `TASTEFUL_CHROME` if Chrome is
somewhere unusual. Photo search reads `UNSPLASH_ACCESS_KEY`, `PEXELS_API_KEY`, `PIXABAY_API_KEY` from the
environment (ask the user for one if none is set; without keys it falls back to Openverse).

## Choose the mode (say which, in one line)

- **Deep** (default for anything new: a page, a screen, a site, a dashboard): phases 1 → 7.
- **Quick** (a targeted adjustment to an existing screen): read the existing code and `memory/taste-log.md`,
  then phase 5 → phase 6 → phase 7. Never skip phase 6.
  Keep the screen's identity: its brand colour, logo, copy and fields stay unless they are the problem. Remove the
  tics (a purple gradient is a tic; the brand's violet as a flat accent is not). Say what you changed and why.

## Phase 1 — Intake

Follow `references/intake.md`: at most 2 rounds of at most 4 multiple-choice questions (environment's
question tool), options + a recommended one. Cover: surface and context of use, the 5-second job, real
content, references (and *what* they like in each), anti-references, the five vibe axes, constraints.
Read the repo and `memory/taste-log.md` first, so you never ask what's already known.

When the request is a metaphor or cites a site or game ("like Tetris", "like Lusion's hero"), translate it
into concrete behaviour (what moves, from where, how it stops, what the cursor does, which gesture drives it)
and confirm before building. Misread metaphors cost the user five rounds once (standard.md §4).

If the user says "you decide" (or there's no one to ask), stop asking, decide, and open the delivery with
the reading you made in 2–3 lines.

## Phase 2 — Reference bank

Filter `library/references.yaml` by surface, tags and vibe distance; pick 3–6 and say in one line each why it's
in. Use `library/captures/<id>/analysis.md`, `tokens.md`, `desktop-fold.png` and `sheet*.png`; recapture
(`scripts/capture.mjs <url> --id <id>`) if `captured_at` is older than 90 days, or if the images are missing:
the public repo ships only the written analyses and tokens, never screenshots of other people's sites.

Declare which reference is the **backbone** (grid, type, density) and which ones only lend one layer
(palette, motion). Mixing several references equally produces mush.

Then **look at the screenshots and write the borrow table** (`first-look.md` §2): one row per section of your
page, the move the eye sees on a reference and how it transfers, at least four references. Design is visual:
judge references by their frames, never by their markup.

## Phase 3 — External research

**Every Deep project researches ten new references** (`first-look.md` §5): recognised sites only (Awwwards,
FWA, CSSDA, Godly, Siteinspire, design press), captured, looked at frame by frame, judged, and the keepers
added to the library.

Search for new references with the same 15 axes (`references/analysis-parameters.md`). Good sources:
Awwwards, Godly, Siteinspire, Land-book, Mobbin (apps), product changelogs with good design, studio sites;
Dribbble only for detail. For a specific block (pricing, FAQ, footer, nav, feature table, form, logo strip)
look at shadcnblocks.com as a structural starting point, then rebuild it with the project's tokens; never
paste a block with its default styles. Prefer the uncommon: unusual navigation, editorial type, broken
grids with intent, memorable micro-interactions, authored data visuals.

For each new reference: `node $SKILL/scripts/capture.mjs <url> --id <id>`, make a sheet
(`scripts/contact-sheet.mjs <capture>/frames --out <capture>/sheet.png --per 9`), look at it, write the
analysis. The script respects robots.txt and stops at login walls or paywalls (exit 3 or 4): don't work around
either; ask for screenshots instead. Ask before adding anything to the bank (`references/add-reference.md`;
the user can also say "tasteful add <url>").

## Phase 4 — Direction

**Leave the defaults first.** Read `references/convergence.md`. Write down the obvious concept the model would
produce for this brief and discard it; choose among three non-obvious angles. Directions must differ in ground
colour, display face and hero form: at least one uses a dark or brand-colour ground, at most one uses a serif
display, and none is "warm beige + editorial serif + small grotesk" unless the brand demands it.

Build **2 or 3 distinct directions**, each with: name, one-sentence concept, palette by role (`scripts/palette.mjs`),
type pair (`references/fonts.md`), scale, shape/depth treatment, motion principle, and **one signature move**
(the thing someone remembers after closing the tab, in one sentence).

Show them visually, not just described: copy `assets/direction-board.html` into the project, fill its
`DIRECTIONS` data with real copy from this product, screenshot it, and show the image. Check
`memory/directions-history.md` and don't repeat a recent accent hue (±25°), type pair or signature move.
The user picks or mixes; record the choice.

**Adaptation rule:** take principles, proportions and mechanics, never assets. No copied logos, illustrations,
photos, copy, shaders, or pixel-for-pixel layouts. "Bring reference X's type rhythm to our content" is fine;
"clone X's hero" is not.

## Phase 5 — Implementation

Order:
1. **Tokens first**: colours by role (`palette.mjs --css`, validated), type scale with fluid `clamp()`,
   tracking/leading by size (`references/typography.md`), spacing scale with rhythm, radii, elevation, border
   roles, durations and easings (`references/motion.md` §1). CSS variables or the stack's theme.
2. **Layout and hierarchy** with the real content. Use the width on content pages (gutter ≤ 64px desktop);
   on single-task screens (login, a form step) centre the task and scale its controls instead of stranding
   a small form in a wide canvas. The signature move gets scale: it owns its frame, never a thumbnail.
3. **Components and every state**: hover, focus-visible, active, disabled, loading, empty, error, long content,
   pt-BR strings (20–30% longer than English).
4. **Motion last**, with purpose: entrance, feedback, continuity; scroll-driven where it tells something;
   `prefers-reduced-motion` handled.
5. **Responsive for real**: recompose for mobile (order, crop, scale), don't just stack.

**After every change, however small**, verify before moving on:

```bash
node $SKILL/scripts/layout-audit.mjs <url|path> --widths 360,390,1440 --scale <your px scale> --min 16   # --min 14 for dense data UIs
node $SKILL/scripts/screenshot-matrix.mjs <url|path> --quick --out <project>/qa/shots
```
and look at the images (`references/layout-qa.md` says what to look for that scripts can't see).

Load only what the task needs: `references/by-surface/<surface>.md` and `references/convergence.md` always; `dataviz.md` for any chart or
dashboard (and the `dataviz` skill if it exists); `imagery.md` when the surface takes photos;
`creative-artistic.md` + `webgl.md` for experimental directions; `copy.md` whenever you write text;
`accessibility.md` in review.

## Phase 6 — Anti-vibe-coding review (loop)

Each iteration:
1. `node $SKILL/scripts/screenshot-matrix.mjs <target> --reduced --scroll-states --out <project>/qa/vN` (360, 390, 768, 1024, 1280,
   1440, 1920, 2560 + phone landscape; light and dark when they exist; hover and keyboard-focus states; and
   frames through the scroll, since full-page shots only show the start state of scroll-driven effects).
2. **Look at the images**, not just the code. Make a sheet with `contact-sheet.mjs` if there are many. Run the
   `first-look.md` §3 audit on them; every "yes" is a problem for this iteration.
3. `node $SKILL/scripts/vibe-lint.mjs <src dir> --url <target>` and `layout-audit.mjs` at all widths.
   **Then walk the scroll on a laptop screen**: `node $SKILL/scripts/scroll-walk.mjs <target> --size 1440x760 --out <project>/qa/vN/walk`
   (and `--size 390x844`). It scrolls with the wheel in steps of a third of the screen and checks the frames
   mid-transition: text crossing text, a layer cross-fading over another (double exposure), text cut by a pinned
   stage, screens of empty ground. Then it lets each frame settle (where the page rests if the person stops
   scrolling there) and flags every image or text block cut by a container, by the side of the screen, by
   `object-fit: cover`, or taller than the screen below the header. Intentional crops count: a camera zoom that
   cuts a page, a film strip resting half off-screen, a page squeezed into a short stage are all defects to the
   user. A laptop browser shows about 1440–1512 × 740–800; a 1440×900 shot at rest hides all of these. Zero
   errors before anyone sees the page. Also look at images that contain text: a screenshot of a board with cut
   text inside it reads as a cut, and no script sees that. If the user can, ask for a screen recording
   of their own scroll and read it frame by frame (`first-look.md` §9).
4. Count convergence defaults present (convergence.md) and fix them. Score with `references/review-rubric.md`, one line of evidence per criterion; run the side-by-side test
   against the backbone reference (standard.md §5).
5. List the problems, fix, repeat. Exit when the mean is ≥ 4 with no criterion below 3, or after 3 iterations
   (then deliver and say what's pending).
6. For large deliveries (full landing, app, multi-screen), the final score comes from a subagent that hasn't
   seen the process: give it only the screenshot sheets, the chosen direction, the rubric, standard.md and the
   backbone reference's captures.

## Phase 7 — Delivery and learning

Deliver: the reading (if "you decide"), the direction (one paragraph), the tokens, final screenshots (desktop
and mobile at least), the rubric score, and what was left out. Mention any font substitution for licensing
and any placeholder content written by you.

Then update memory, in the skill folder:
- `memory/taste-log.md`: what the user approved and what they corrected, with the project and date.
  Corrections are worth more than approvals: write the rule they imply.
- `memory/directions-history.md`: the direction used (accent hue, neutral temperature, type pair, signature move).

## Rules for every design, in every mode

These are short on purpose; each has a reference file with the detail.

- **Real photos** where the surface takes images: licensed, high resolution, one art direction across the set,
  intentional crops, AVIF/WebP + srcset, width/height set, credits in `assets/CREDITS.md`
  (`scripts/find-photos.mjs`, `references/imagery.md`). Don't force photos into dense dashboards.
- **Real proof, not mockups**: the real product UI rebuilt in HTML at full fidelity, real outputs, real work.
- **Invented names** (brands, products, people) are coined and specific, never generic dictionary words
  (the user vetoed "Orvalho" and "Prumo"). Mark all invented content as placeholder in the delivery.
- **Fonts**: only families in Figma's built-in list (Google Fonts); Cabinet Grotesk and its kind are banned; no monospaced faces outside code (Martian Mono, Space Mono, JetBrains/IBM Plex/Geist Mono and the like are banned for headlines, buttons and text; fonts.md). Established families only (`references/fonts.md`); AI-default faces (Inter, Roboto, Open Sans,
  Poppins, Montserrat, system font) only with a written reason. Max 2 families (3 with a mono). Only the
  weights used, `font-display: swap`, preload the main face, metric-matched fallback. If a reference's font is
  proprietary, use the closest licensable one and say so.
- **Colour**: palette by role in OKLCH, neutrals tinted, one accent (a second only with a role), states tuned to
  the palette, every text pair AA (`palette.mjs`). Neutral ≈ 90%+ of the screen, as on every bar site. Vary
  palettes between projects.
- **Ink paragraphs, contained scale, calm accent, one axis** (standard.md 21–26): paragraphs in the primary ink at
  lead size (22–30px on marketing pages), never a smaller grey or slate paragraph beside a title; a second tone
  only for the quieter half of one display sentence; display ≤ ~5× body with
  4–5 sizes and nothing under 16px on marketing pages, accent chroma ≤ 0.15, palettes from the references
  (petrol + yellow banned), no technical labels for visitors, everything on one left edge.
- **Look, don't read** (standard.md 27): judge every reference and every build from screenshots side by side. The
  bar gives the width to visuals (never to text split into two columns: title or quote left, paragraph right is
  banned), gives every section something to look at at scale, and lets the content be the headline when it can. Code that "follows the rules" but looks like a
  narrow document has failed.
- **Type discipline:** at most 6 font sizes per page (chart labels included); every text ≥ 14px (legal footer
  excepted), and on desktop marketing pages running text ≥ 18px (20px beside display type) and labels ≥ 16px;
  every text block on a column line another block uses (no lone axes, standard.md 33–34); no heading + smaller grey subtitle stacks; no tiny grey footnotes or annotations; text colours limited
  to primary + one secondary.
- **Spacing:** ≥ 64px between distinct blocks on desktop (≥ 40px mobile), ≥ 16px inside groups, table rows ≥ 48px.
  When it doesn't fit, show less, not smaller.
- **No separator lines** (under the header, between sections, above/below KPI or card rows, between groups or
  footer columns, between list items or table rows, `<hr>`): vetoed by the user, unless they ask for it or an
  attached reference has it. Lines that **connect** and carry meaning are fine (a vertical timeline thread linking
  items, a graph, a connector, chart marks).
- **No emoji in the interface. No borders on containers by default** (space, surface contrast or type separate
  areas; borders only with a function, as a token role). **No eyebrow above every section** (one at most, when it
  carries real information). **No decorative small text**: every piece of text has a job.
- **Motion** coherent with the direction (sober = little and precise; expressive = choreographed): GSAP
  (ScrollTrigger, SplitText, Flip; all free), Motion for React components, Lenis for smooth scroll in the same
  ticker. Transform and opacity only, 150–600ms for UI, custom curves, varied rhythm, nothing pops in or out,
  nothing flickers, reduced-motion version that's still designed. **Never cross-fade two layers that carry text
  or images**: mid-scroll it is a double exposure. Swap by wipe, slide, cover or cut. **Marketing and creative pages glide**: Lenis
  on by default (lerp 0.07–0.1), scrub ≥ 1, reveals 1–1.4s with long-settle curves; the page never hurries.
  The user rejected native, stiff scroll ("duro, engessado") on every landing; all bar sites have smooth scroll.
  Don't combine Lenis with ScrollTrigger snap (they fight).
- **Creative mode** (art, fashion, launches, studios, and any product that is itself visual or about design):
  SVG paths drawn by scroll, images inside type, camera push-ins, real-time 3D, code-built illustration, shaders,
  each move borrowed from a reference (`first-look.md` §2). Never 3D particles swarming into a shape or word as
  the default "animated" idea: the user called it the cliché every Claude site gets. Keep
  everything within a performance budget (LCP < 2.5s, 3D lazy, 60fps on an average laptop) with static fallbacks and
  legible content on top (`by-surface/creative-artistic.md`, `webgl.md`).
- **Data**: product-grade BI (`references/dataviz.md`): chart by question, the one number first, filters,
  compare-to, drill-down, states, realistic data.
- **Finish**: fluid type with `clamp()`, measure 45–75ch, minimum sizes (body 16, secondary 14, labels 12),
  Lighthouse ≥ 90 for performance and accessibility, favicon + title + meta + OG image, `::selection`, focus ring,
  scrollbar and cursor styled to the brand, specific microcopy in buttons, empty states and errors (`references/copy.md`).
- **Working with the person**: echo large requests as a numbered list before building; don't change what wasn't
  asked; show a crude version early and polish later; give honest critique before implementing an idea; treat their
  judgment of which output is better as settled (standard.md §4).

## Scripts

| Script | What it does |
|---|---|
| `capture.mjs <url> --id <id>` | Screenshots (fold, intro, hover sweep, wheel-scrolled frames, full page, mobile) + tokens of a reference |
| `extract-tokens.mjs <url\|path>` | Fonts, scale, colours (styles + pixels), spacing, radii, shadows, motion, page map, voice |
| `screenshot-matrix.mjs <url\|path>` | Build across 9 sizes × themes + hover/focus states + reduced motion; contact sheet HTML |
| `layout-audit.mjs <url\|path>` | Overflow, clipping, orphans, wrapped buttons, min sizes, off-scale, misalignment, distortion, touch targets, measure |
| `vibe-lint.mjs <src> [--url]` | Static + rendered detection of AI-autopilot patterns (`references/anti-patterns.md`) |
| `palette.mjs` | OKLCH role palette + WCAG contrast validation, or `--check tokens.css` |
| `find-photos.mjs "<query>"` / `--pick` | Licensed photo search, curation sheet, full-res download, credits |
| `contact-sheet.mjs <dir\|imgs> --out x.png` | Tile screenshots into one image for review |
| `scroll-walk.mjs <url\|path> [--size 1440x760]` | Wheel-scrolls a laptop viewport in small steps; catches text overlap, cross-fade ghosts, empty screens mid-transition, and at rest any image or text cut by a container, the screen edge, object-fit or a too-short screen |

All accept local paths (served over http) or URLs. Headless screenshots can't prove motion quality: rAF and
transitions are throttled; judge motion in a real browser or from a screen recording.
