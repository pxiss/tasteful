# Anti-patterns catalogue

Each entry: **recognise** (on screen / in code) · **why it reads as AI autopilot** · **fix**. The `lint:` tag is
the `vibe-lint.mjs` rule id when the pattern is machine-detectable; the rest are checked by eye in the review.

The root cause of almost all of these is the same: the most probable choice, taken without a decision. The
fix is never "add more"; it's to make the decision the default skipped.

## Contents
Colour & surface · Typography · Layout · Components & finishing · Motion · Content & copy · Dashboards ·
3D & effects

---

## Colour & surface

**Purple→blue/pink gradient as identity** · `lint: purple-gradient`
- Recognise: violet-to-blue hero background, buttons, logo glow; `from-purple-500 to-blue-500`.
- Why: it's the median of every AI landing since 2023; it signals "no brand".
- Fix: build the palette from the brand's own hue in OKLCH (color.md). If a gradient is truly needed, keep
  it within one hue family and a narrow lightness band, as light in a scene (Raycast's red slats), not as
  paint on a box.

**Gradient text** · `lint: gradient-text`
- Recognise: `bg-clip-text text-transparent` headings.
- Why: decoration substituting for typographic hierarchy.
- Fix: two tones of the same colour at the same size (Linear: white + grey), or one word in the accent.

**Glassmorphism everywhere** · `lint: glass-everywhere`
- Recognise: blurred translucent cards over a blank or gradient background.
- Why: blur only means something when there's real content behind it.
- Fix: use blur only on a nav or panel that floats over real imagery/content (Mercury nav over the photo).
  Otherwise use a solid surface one step lighter.

**Neon dark mode, glow on everything** · `lint: neon-glow`
- Recognise: coloured `box-shadow: 0 0 40px` around cards, buttons, text.
- Why: glow is the cheapest way to say "tech".
- Fix: elevation by surface lightness and soft black shadows; the only light is real light in a scene
  (bloom on HDR particles, DNA Capital).

**Default background patterns (dot grid, aurora, blurred blobs)** · `lint: dot-grid`, `blur-blobs`
- Why: filler that makes an empty hero feel "designed".
- Fix: let the hero carry a real object (product, photo, 3D, typography). An empty, solid ground with
  confident type beats a decorative one.

**Grey on grey, low contrast** · checked by `palette.mjs --check` and the rubric
- Fix: opaque text steps validated at WCAG AA (4.5:1 body, 3:1 large and UI).

**Accent on everything**
- Recognise: links, icons, borders, badges and headings all in the brand colour; nothing stands out.
- Fix: ration the accent to 3–5 roles (primary action, selection, focus, the one highlight, live state).
  Measured on the bar sites: chromatic pixels ≈ 2% of the screen.

## Typography

**Inter (or system font) everywhere, flat scale, timid weights** · `lint: ai-default-font`
- Recognise: one sans in 400/600, heading only 1.5–2× body.
- Why: unmade decisions.
- Fix: choose from fonts.md by role; display ≥ 3× body (bar median ≈ 5×), negative tracking on display,
  and weight contrast that's visible (e.g. 300 vs 600, or one family with optical sizes). Inter is fine when
  it's the product's own UI font and that's written down (Linear, Raycast).

**Generic centred headline** ("Build faster with AI") + subtitle + two buttons ("Get started" / "Learn more")
· `lint: slop-copy`
- Fix: a specific claim in the product's words, set left or asymmetric, one primary action. Second path as a
  text link with a reason ("See the five brands made here").

**Long measure in blogs** · `layout-audit: measure`
- Fix: 60–75 characters for long reading (`max-width: 66ch` on the text column, not on the page).

**Too many sizes** · `layout-audit: off-scale`
- Fix: a modular scale of 6–9 steps in tokens; everything snaps to it.

## Layout

**The autopilot sequence**: centred hero → 3 feature cards with icons in tinted circles → testimonials →
3-column pricing → CTA band → footer · `lint: three-feature-grid`, `icon-in-circle`
- Why: it's the template; the user called it "thirty identical sites on a vibe-coder's GitHub".
- Fix: start from the 5-second job and the signature move. Sections exist only if they carry a distinct idea;
  each one gets its own form (a live demo, a pinned gallery, a manifesto, a comparison). Vary their width,
  density and rhythm.

**Bento grid as default**
- Fix: use a bento only when items have genuinely different weights and the grid shows that hierarchy.

**Cards inside cards inside cards**
- Fix: one container level; group by space and type.

**Every section the same padding and width** · `lint: same-section-padding`
- Fix: rhythm by content weight: tight for lists, huge pauses (160–224px) before statements, full-bleed
  for showpieces.

**"Trusted by" strip with fake logos**
- Fix: real logos with permission, or a concrete proof (a number with its source, one named quote), or nothing.

**Narrow centred column with huge margins**
- Fix: gutters `clamp(16px, 3–4vw, 64px)`; content 90%+ of the viewport (standard.md §1).

## Components & finishing

**shadcn/Tailwind defaults untouched** (`rounded-xl shadow-lg` everywhere, grey `border`) · `lint: default-shadcn`
- Fix: tokens first (radii, elevation, border role) and restyle primitives to them.

**Generic Lucide icons for everything, or emoji as icons** · `lint: generic-icons`, `emoji`
- Fix: icons only where they speed recognition (nav, actions, status). Feature explanations get a live mini
  visual in HTML (a tiny working version of the feature), not an icon.

**Badges and pills everywhere** ("New", "✨ AI-powered", "Most popular") · `lint: badge-pills`
- Fix: at most one, when it's real information the user acts on.

**Buttons without states, focus ring removed** · `lint: outline-none`, `no-focus-visible`
- Fix: every interactive element has hover, `:focus-visible` (2px ring in the accent with offset), active,
  disabled and loading.

**Emoji anywhere in the interface** · `lint: emoji`
- Fix: remove. Unless the product is literally about emoji.

**Border on every container or card** · `lint: boxed-containers`
- Fix: separate with space, surface contrast or type. Borders only on form controls (inputs, selects), declared
  as a token role (`--border-input`).

**Eyebrow above every section title** (small uppercase tracked label) · `lint: eyebrows`
- Why: the user's most-cited tic. It adds a second voice that says nothing.
- Fix: none by default. At most one on the page, where it carries real information (a date, a chapter number
  in an editorial piece).

**Coloured square / dot next to a label** ("■ Pricing")
- Fix: remove; the label stands on its own or goes.

**Mono microcopy joined by "·"** ("R$159 · one-time payment · 1 revision") · `lint: mono-dot-microcopy`
- Fix: write a sentence, or move the facts where they matter (the price card).

**Separator lines** (hairline under the header, above a KPI row, `<hr>` between sections, rules between card
groups or footer columns, and lines between list items or table rows) · `lint: separator-lines`
- Why: vetoed by the user ("essa 'fita' separando os elementos é muito feia"; on the blog's list: "o problema são
  as linhas separando cada artigo"). A divider line substitutes for spacing and hierarchy, and it's everywhere in
  AI output.
- Fix: more space, a surface step, a size or weight change. Lists and tables: row height, rhythm and a hover tint.
- Not the same thing: lines that connect and mean something (a vertical timeline thread linking the items, as in
  the blog's git-graph list, which was approved; graphs, connectors, chart marks).
- Allowed when the user asks for it or a reference they attached uses it (mark the code with
  `tasteful-allow: separator-lines <reason>`).

**Split-screen login** (big title or image on the left, fields on the right) and corner microtext
- Why: the user's words: "característico de IA e ruim, feio".
- Fix: by-surface/app-system.md, "Single-task screens": one axis, screen-scale controls, links in the flow.

**Technical labels shown to visitors** (rule ids, lint names, code-like tags such as "icon-in-circle")
- Why: the user: "textos pequenos que não significam nada… que que é isso?".
- Fix: plain words at body size, or no label.

**Washed-out text tone, or three or more tones** (pale grey, off-white on bone) · `lint: grey-text`
- Why: the user rejected "um texto em cinza, um tom meio off-white"; a legible second tone is fine (Linear, Mercury).
- Fix: primary + one secondary at ≥ 4.5:1 (aim 7:1), used at the same size as its neighbour, never as a small caption.

**Heading + smaller grey subtitle on every block** · `lint: subtitle-stack`
- Why: the user's words: "subtítulos e textos h2 em fonte menor e cor mais neutra que o título", a trait of untrained AI.
- Fix: the heading alone; context in body text at body size, or folded into the heading.
- The lint skips paragraphs ≥ 16px over ~110 characters stacked under the heading.

**Text split into two columns** (title or quote left, paragraph right; struck phrase left, fix far right) · `lint: split-text`
- Why: the user rejected it three times: "esse paralelo com subtítulo à esquerda e texto à direita também é 100% IA e
  nenhuma referência contém".
- Fix: text stacks on one left axis; the width goes to the visual (media, product, object, type set large).

**Too many font sizes** · `layout-audit: off-scale`
- Recognise: 7+ sizes on one page (the user counts them by eye).
- Fix: ≤ 6 sizes from the token scale, chart labels included.

**Crowded blocks** (cards, charts and tables packed edge to edge, small gaps, lines doing the separating)
- Fix: ≥ 64px between blocks, ≥ 16px inside, rows ≥ 48px; show fewer things per screen.

**Decorative small text** (captions under CTAs, notes under mockups, filler labels)
- Fix: every piece of text has a function; if it doesn't, delete it. Footnotes, chart annotations and "demo data"
  notes in tiny grey are vetoed; text is ≥ 14px. Legal footer notes are the only small text allowed.

**Uniform group with mixed fonts/colours** (three pricing cards with three colours and three typefaces)
- Fix: a group that should read as one uses one font and one colour; differentiate by content and a single
  highlight state.

**Grey placeholder boxes or generic AI illustrations where a photo belongs** · `lint: placeholder-image`
- Fix: real, licensed photography curated to one grade (imagery.md, `find-photos.mjs`), or the real product.

**Flat HTML/CSS mockups** ("bland", the user said three times)
- Fix: build the actual product UI at full fidelity with real data, or a real output (the seed project's
  showed real generated brands in their real fonts). Add light, contact shadow and grain when a mockup sits
  in a scene.

## Motion

**Fade-up on scroll for every element, same duration** · `lint: fade-up-everything`
- Fix: motion tied to scroll position where it tells something (scrub), entrance only for the few elements
  that need it, staggered by meaning; varied durations by distance and size.

**`transition: all 0.3s ease`** · `lint: transition-all`, `generic-ease`
- Fix: name the properties (transform, opacity, colour), use the house curve token.

**Sparkles and "magic" effects** · `lint: sparkles`
- Fix: remove; if the feature is AI, show what it does.

**Stepping / juddering / slideshow motion** (judged in motion)
- Fix: one rAF loop for smooth scroll + 3D + DOM (Lenis inside the same ticker), transform/opacity only,
  measure frame time.

**Elements that pop in or vanish; scroll that stops between two states**
- Fix: enter from somewhere, exit to somewhere; snap pinned sequences to complete states.

## Content & copy

**Lorem ipsum, invented testimonials, round fake numbers ("10k+ users")** · `lint: slop-copy`
- Fix: real content; if writing plausible content, make it specific (names of real-sounding roles, uneven
  numbers, concrete outcomes) and mark it as placeholder content in the delivery.

**Generic copy that fits any product** · `lint: slop-copy` (vocabulary), rest by eye
- Fix: copy.md. The test: could this line appear on a competitor's site unchanged? Then rewrite.

**Em dashes in interface copy** · `lint: em-dash`
- Fix: comma, colon, parentheses or full stop.

## Dashboards

**Four identical KPI cards on top + a line chart + a table, no hierarchy**
- Fix: the one number that matters first and biggest, with comparison to the previous period and the reason it
  moved; secondary metrics smaller; charts chosen by question (dataviz.md).

**Library default palette, unnecessary legends, heavy grid**
- Fix: categorical palette derived from tokens, direct labels, light or no grid, `tabular-nums`, highlight only
  the series that matters.

## 3D & effects (from the seed project's process)

- **Particles as the only effect** → variety, one technique per section, each with a narrative job.
- **Flicker of shadows/reflections in motion** → compute occlusion against all pieces within reach, never a
  changing "k nearest" list; test with the cursor moving, frame by frame.
- **Bright halo / dotted aura around moving objects** → post-effects that read neighbours must read the
  previous pass's output; resolve object edges by the nearest depth.
- **Literal globe / planet / black core** → metaphors of data platforms are SaaS clichés; fill the frame instead.
- **Objects that appear/disappear without a physical transition** → animate in from and out to somewhere,
  with the same post-processing as the rest.
- **Broken geometry** (gaps, notches, folded triangles, sub-pixel sharp reflections that dash) → exact rounded
  bevels, filtered matcaps.
- **Device frames drawn around the hero** (CSS laptop/phone), black intro screens, dividers in the hero → the
  section is the screen.

**Paragraph in a fainter tone beside or under a title** · `lint: faded-paragraph`
- Why: rejected twice on the skill's own landing, even at 7:1 ("em nenhum lugar o anexei uma referência que faz isso").
- Fix: paragraphs in the primary ink at lead size (22–30px on marketing pages).

**3D particles swarming into a shape or word as "the animation"**
- Why: the user has seen it on every Claude-built animated site: "fica sempre ruim, sem graça, igual".
- Fix: borrow a move from a reference (first-look.md §2): a line drawn by scroll, an image inside type, a camera
  push-in, a struck-and-rewritten line, a number in a ring.

**Native, stiff scroll on a landing**
- Why: every bar site glides; the user called the plain scroll "duro, engessado".
- Fix: Lenis (lerp 0.07–0.1) in GSAP's ticker, scrub ≥ 1, reveals 1–1.4s; no snap with Lenis.
