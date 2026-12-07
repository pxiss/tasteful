# First look: get it right before the user sees it

The user's standing complaint: every landing an agent builds needs hours of "this is wrong, copy that, delete
this", with screenshots and screen recordings, because the agent never studies the references visually, never
extracts the right elements, and ships something that "looks like an AI made it in a hurry". This skill exists
to remove that loop. Nothing reaches the user until the three steps below are done.

## 1. Classify the surface honestly

Ask: **is the product itself visual, creative or about design?** (a design tool, a design skill, a studio, an
agency, fashion, art, a launch, a portfolio, a game). If yes, the landing is **creative mode**, whether or not
the user says "be creative": a visual product sold by an institutional page is a contradiction. The user had
to say it outright ("é um site artístico… para divulgar uma skill completamente visual"); he should not have to.

Creative mode means: a choreographed first screen, scroll-driven storytelling, a visual move in every section,
smooth slow scroll, and imagery or drawn graphics, never a stack of text blocks.

## 2. Extract a borrow table from the references, by eye

Open each chosen reference's `sheet*.png`, `desktop-fold.png`, `frames/` and the motion line of its
`analysis.md`. Look at them, don't read their code. Write this table before building, one row per section of
your page, using **at least four different references**:

| Our section | Reference | The move (what the eye sees) | How it transfers to our content |
|---|---|---|---|

Moves the bar offers (all used on the skill's own landing, v5):
- Locomotive: an image set inside a line of display type, the word and the picture as one sentence.
- Mercury: the camera pushes into an image until it becomes the next scene (one continuous shot).
- Lusion: one drawn line, revealed by scroll, that stitches the sections together and wraps the content.
- Volkhe: the wrong version struck through and the right one written after it; headings that blur in word by
  word; a typewriter caret.
- DNA Capital: one number per chapter inside a thin ring that fills as it arrives.
- basement: letters that scramble on hover and settle; one showpiece, everything around it plain.
- Linear: the product itself at full width, behaving live (typing, updating).
- Pentagram: a sentence with slots as the navigation or filter.
- Raycast: tall pauses between chapters (≈ 224px), centred statements alternating with wide product windows.
- Parse: the comparison animated, not described (a form filled by hand vs one call).
- Aesop: photography graded to one light, catalogue calm.

**Banned as the answer to "make it animated":** 3D particles that swarm into a shape, a word or a sphere. Every
Claude Code site the user asked to animate got it, "sempre fica ruim, sem graça, igual". It is the motion
equivalent of the purple gradient. Use it only when a reference the user attached does exactly that.

## 3. Audit your own screenshots against every defect the user has already named

Run this on the desktop and mobile screenshots (`screenshot-matrix.mjs --scroll-states`) before showing
anything. Each line is a defect he has pointed at by hand. Each "yes" blocks delivery.

Type and colour
- [ ] Any paragraph small or in a faded tone under or beside a title? (No bar site does it. Paragraphs are
      primary ink at lead size, 22–30px on marketing pages.)
- [ ] Anything under 16px on a marketing page, or a giant element beside small text?
- [ ] Grey or off-white text you have to squint at; more than one secondary tone?
- [ ] A saturated accent (OKLCH C > 0.15), an odd palette, beige + serif by reflex?
- [ ] A banned or AI-default font, a mono face outside code?
- [ ] Labels, eyebrows, technical tags ("icon-in-circle") a visitor can't read?

Layout
- [ ] A narrow column with half the width empty? A list split into a struck phrase far left and a faded phrase
      far right?
- [ ] A section that is only text, with nothing to look at at scale?
- [ ] Separator lines between blocks, rows or list items? Borders on containers by default?
- [ ] Two sections with the same form? Mixed alignments?
- [ ] Three icon cards, mockup beside the headline, generic centred hero with two buttons?

Motion and feel
- [ ] Native, stiff scroll on a marketing or creative page? (Every bar site glides: Lenis, lerp 0.07–0.1.)
- [ ] Reveals faster than ~1s, or nothing moving with the scroll at all?
- [ ] Animations that change the page height after load (typed text that re-wraps, late images) and break
      scroll-linked drawings?
- [ ] 3D particles forming a shape as the "creative" idea?
- [ ] Is every section's move traceable to a row of the borrow table?

Side by side
- [ ] Put your 1440 fold and two mid-page frames next to the backbone reference's sheet. Would a designer
      mistake them for the same tier? If you hesitate, it's no.

## 3b. The element test (during the build, not only at the end)

For every element, effect or change: compare it with the references and with sites real designers made, and ask
"would this be on a real studio site, or is it something 90% of pages made by Claude, ChatGPT, Gemini or Codex
have?" If it is the default everyone ships, leave it out and find what a designer who takes their time would do.
Write the justifying reference next to each section in `design/borrow.md`; an element with no reference is cut.

## 4. Gates: files that must exist before the user sees anything (Deep mode)

The skill's own landing failed six rounds because the agent built reactively, one complaint at a time, and
skipped the process. Each gate below is a file in the project's `design/` folder. No file, no showing.

1. `design/references-reviewed.md`: every bank reference relevant to the surface opened **frame by frame**
   (`sheet*.png`, `frames/`, `intro-*`, `hover-*`, `mobile-fold`), with one line per reference on what the eye
   sees in its first screen, its scroll story, its section forms, its motion and its pacing.
2. `design/research.md`: **ten new references** found on the web for this brief (§5), each captured, looked at
   and judged against the bar; kept or dropped with a reason. Kept ones go into the library.
3. `design/borrow.md`: the borrow table (§2), one row per section, at least four references.
4. `design/directions.png`: two or three rendered directions and the one chosen, with why.
5. `qa/vN/first-look.md`: the §3 audit filled on the latest screenshots, every line answered.
6. `qa/vN/rubric.md`: the rubric scored with evidence, and the side-by-side image against the backbone.
7. For full landings and sites: an independent review by a subagent that saw only the screenshots, the
   direction and the rubric. Below a mean of 4, iterate before delivery.
8. `qa/vN/walk/walk.json` with zero errors: `scroll-walk.mjs` at 1440×760 and 390×844 (§9). Give the reviewer
   the walk sheets too: they show the page mid-transition, the way a person sees it.

## 5. Finding ten new references (every Deep project)

The bank is a floor, not the whole world. For each project search for ten more, and take only sites people in
the field recognise:
- Where: Awwwards (Site of the Day / Developer Award / Site of the Year), The FWA, CSS Design Awards, Godly,
  Siteinspire, Land-book, Mobbin for apps, studio and product sites discussed in design press or on X/Bluesky
  by designers, changelogs of products famous for craft.
- Filter: relevant to the surface or the concept (a design tool, a launch, a dev product…), launched or
  redesigned in the last ~3 years, works without login, and survives the 15-axis analysis. A random
  "nice" site is not a reference.
- Process: `capture.mjs <url> --id <id>`, `contact-sheet.mjs` on its frames, **look at the sheet**, write
  `analysis.md`, then decide. Add the keepers to `library/references.yaml` (tier `extended`) so the next
  project starts richer.

## 6. Failure catalogue: what an unguided agent ships (seen on the skill's own landing, v1 to v5)

Every item here reached the user and cost a round. Check each one by eye.

Building
- Reacting to the last complaint instead of re-running the process; fixing one thing breaks two others.
- A layout anchored to the bottom of a pinned frame: the longer translation (pt-BR) grows upward under the
  fixed nav and cuts the headline. Anchor text blocks from the top, test every language at every width.
- A secondary link the visitor can't use (an anchor that jumps inside a pinned section), styled with the
  underline the user vetoed. A second action needs a real destination and a designed style, or nothing.

Scroll storytelling
- A pinned sequence of binary state changes: long stretches of scroll where nothing moves feel "stuck", then
  elements vanish at once. Every scroll pixel must move something; transitions overlap; nothing pops.
- A story that only removes: the payoff of "taking apart the AI page" was an empty grey box. Show what is built
  in its place; end on the strongest image, not on absence.
- The "bad" demo more colourful and alive than the page around it.
- Several things animating at once without hierarchy (four lines half-typed, four carets blinking).
- A decorative line that wanders through gutters without wrapping or pointing at anything: it reads as a
  rendering bug. A drawn line must connect, frame or underline content.

Content and form
- The best proof (real outputs) shown as small thumbnails with 18px captions; it should be the page's visual
  world, at scale.
- The same form twice (rings in two sections); a ring at 2% that reads as a loading spinner.
- Long runs of text-only sections on one flat ground; no chaptering (the bar alternates light and dark bands,
  uses imagery in nearly every section).
- Crowding in the second half: sections that drift closer as the page gets longer. Keep the pauses tall to the
  end (Raycast ≈ 224px).
- Half the width empty on desktop, again and again.
- A small install box with tiny code as the closing moment.

Tics the user named and that kept coming back
- Paragraphs smaller and fainter than the title; tiny grey notes; underlined links as decoration; separator
  lines; eyebrows; mono faces; saturated accents; odd palettes; beige + serif; 3D particles forming a shape;
  stiff native scroll; institutional look for a visual product.

## 7. The skill disobeying itself (seen in its own eval outputs)

The user reviewed pages the skill produced as its showcase and found the banned tics in them: Trama (sales
dashboard) full of underlines, messy text and lines; Lívia Arantes (dev blog) with tiny paragraphs; Prumo
(finance landing) weak; Malha (logistics BI) with meaningless lines, many text sizes and the faded colour he
hates. An agent can read every rule here and still ship the opposite. Rules on paper are not enforcement.

What that means for every agent using this skill:
- **Treat the rules as a checklist you run on pixels, not as background reading.** After each build step, open
  the screenshot and go through §3 and §6 line by line. Writing "no separator lines" in a delivery note while
  the screenshot shows lines is the failure.
- **Lint and audit errors block delivery**, and warnings about tone, lines, underlines and sizes are read and
  answered one by one, not skipped.
- **Underlines are not decoration.** Only a real inline link inside running text, or an interactive word whose
  underline signals that it can be clicked (a filter inside a sentence), may be underlined. Never a section
  label, a nav item, a secondary CTA, or a heading.
- **Never showcase an output that breaks the rules.** Before using a past output as proof or as an example,
  audit it like new work.

## 8. What blind reviews caught that the self-audit missed (skill landing v6, reviews 1–2)

The agent's own audit passed every line; an independent reviewer looking only at the frames scored 2.8 and 2.9.
Always run the blind review (gate 7) before showing the user, and check these by eye:
- **Crossfading two images reads as a double exposure**, not a camera move. Swap with a wipe or a cut, at full size.
- **A desaturated "before" makes the comparison look rigged.** Show both sides in their true colours.
- **A screenshot on a coloured mat with a drop shadow is the Dribbble shot template.** Show work full-bleed at 1:1.
- **Feature cards stay feature cards when laid sideways** in a horizontal track. Process steps are shown as real
  artefacts that replace each other on one stage, not as five boxes with a heading and two lines.
- **Five sections opened the same way** (heading, paragraph, framed visual) make a README, however well spaced.
- **Labels placed on the image cover the very thing they critique.** Put them beside it, with leader lines routed
  around content, never through it.
- **The payoff shrinking into a frame with a caption** undercuts the shot. Land full-bleed.
- **Progress bars with tracks are the generic KPI widget**; a two-colour number ("39/39" with the "/39" in accent)
  is a tic. One large sentence carries a result better.
- **A wall of thumbnails** reads as a Dribbble grid. Make the work big enough to be read as work.
- **A footer wordmark that stops at 70% of the width** looks unfinished. Fit it to the full width.

## 9. What the user's screen recording caught (skill landing v6, after four blind reviews)

The user recorded his own scroll on a laptop (Chrome, viewport ≈ 1470×770) and said only the hero and the footer
worked. Every check had passed, because every check ran at 1440×900 with the page at rest. In the recording:
- **A pinned quote cut in half** under the step paragraph: the stage was sized for 900px of height.
- **Double exposures on every swap of the pinned "How" stage** and under the hero caption: cross-fades, frozen
  half-way wherever the scroll stopped.
- **Whole screens of empty ground** between chapters (224px padding + pin spacers).
- **The argument contradicted by its own material**: a wall of 22 visibly different pages under "every AI ships the
  same page", and "before" pages that looked fine, so the comparisons proved nothing.
- **Every middle chapter in one formula** (heading, paragraph, boxed image), with motion limited to
  pin + fade + wipe: a slide deck.
- **Palette swatch cards** as "process": an AI cliché the element test should have cut.
What worked, and became the language for the rebuild: **one continuous camera move with real material** (the
hero) and **type at full width** (the footer mark).

Rules taken:
1. Run `scripts/scroll-walk.mjs` at 1440×760 and 390×844 on every iteration; zero errors before showing.
2. When the user can record the screen, ask, and read it frame by frame (macOS without ffmpeg: AVFoundation via
   a tiny Swift script, `AVAssetImageGenerator` every 0.5s, then `contact-sheet.mjs`).
3. Before/after only when a stranger picks the after without a caption (standard.md rule 30).
4. No chapter formula, no cross-fades, no empty screens (standard.md 31–32, motion.md §1).
5. The self-audit is not evidence. The recording, the walk and the blind review are.

**Count before you claim (v7).** The hero said "22 pages Claude made"; the wall was 22 screens of six pages. Any number
on the page is checked against the material before shipping, and a critique of a page earns its place only with a
count across the whole baseline ("a serif headline with an italic second half: 3 of 6 pages"), never as a list of
faults on one decent page. The blind reviews scored v7 3.0 → 3.4 before this was fixed.
