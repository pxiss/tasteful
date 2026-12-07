# The standard (the bar)

Read this before designing anything new, and again before the final review. It is the distilled result of
(a) twelve reference sites the user named as the standard of excellence, scanned and measured
(library/references.yaml, `tier: bar`), and (b) a real landing the user art-directed over twenty rounds
of critique until it was good (the seed project). Every rule below was
either measured on the bar sites or learned from a rejection.

The bar is **"elite studio"**, not "nice SaaS". The user's own words for the failure mode: *"it looks like a
generic SaaS site made by AI. Fifteen minutes scrolling a vibe-coder's GitHub and I find thirty like it."*
Anything that reads as template (centred hero with two buttons and a mockup, three feature cards with icons,
small label above every heading) is rejected on sight, however clean it is.

## Contents
1. What every bar site has in common (measured)
2. What makes each one unique
3. Rules learned from rejections
4. How to work with the person (process rules)
5. The side-by-side test

---

## 1. What every bar site has in common (measured)

Numbers come from `extract-tokens.mjs` and the pixel palette on 2026-11-19 captures.

| Trait | Measured range on the bar | Rule for the skill |
|---|---|---|
| **Colour on screen** | Chromatic pixels = 0.2% (Parse) to 10% (Lusion); median ≈ 2%. Volkhe is the one exception because its neutral *is* a dark wine. | Neutral ≥ ~90% of the screen. One accent hue, or none and let the content (work, product, photos) bring colour. |
| **Accent count** | 0 (Pentagram, Locomotive) or 1 (Linear lime inside UI, Raycast red, Mercury indigo, basement orange, Lusion ultramarine, DNA crimson, Parse green). | Exactly one accent, used for a small set of roles (primary action, selection, focus, the one highlight). A second hue needs a written reason. |
| **Ground** | Pure/cool white (Pentagram, Locomotive, Parse, Lusion), near-black (Linear, Raycast, basement, Mercury, DNA) or brand colour (Volkhe). Warm cream only at Aesop. | Pick the ground from the brand; warm beige is the model's reflex, not the bar (convergence.md). |
| **Neutrals** | Never pure grey on dark: #08090a, #07080a, #171721, #1c2424, #240014. Text greys are opaque steps (Linear: #f7f8f8 / #d0d6e0 / #8a8f98 / #62666d). | Tint neutrals slightly toward the brand hue (OKLCH C 0.003–0.02). Text colours opaque, 3–4 steps. |
| **Width** | Content spans 86–98% of a 1440 viewport; gutters 12–80px (Pentagram 12, basement 16, Locomotive 40, Linear 46, Parse 46, Raycast 65, Volkhe 80). Only Mercury and Aesop centre a narrower column. | Use the full width on content pages: gutter `clamp(16px, 3–4vw, 64px)`. A narrow centred column is a choice for reading pages, not a default. **Single-task screens** (login, a checkout step, a confirmation) are the exception: centre the task, scale its controls to the screen, and fill the rest with real brand content or calm emptiness, never a small form stranded in a corner of a wide canvas. |
| **Type families** | 1 (Pentagram Plain, Lusion Aeonik, basement Geist) or 2 (display + text, or text + mono). | One or two families. A third only for mono data/code. |
| **Display scale** | Display/body ratio 3.3× (DNA, Pentagram) to 8× (Parse, Raycast). Hero sizes 52–144px. | Display at least 3× body; push to 5–8× for statements. Few sizes: Pentagram uses five in total. |
| **Display setting** | Tracking −0.02 to −0.045em; leading 0.89 (basement) to 1.15. | Negative tracking and tight leading on large type, set by size (see typography.md). |
| **Easing** | Custom out-curves everywhere: (.22,1,.36,1) Volkhe/Parse, (.32,.72,0,1) Linear, (.35,0,0,1) Lusion, (.215,.61,.355,1) Locomotive, (.39,.575,.565,1) DNA. Aesop is the weakest here (CSS `ease`). | One house curve plus at most one more. Never bare `ease`. |
| **Borders** | Boxed containers are rare; separation by space, surface lightness, full-width rules (Locomotive, Pentagram) or 1px white at 5–8% (Linear). | No boxes and **no separator lines**, not even between list items (§3 rule 14). Separate by space, surface steps and type. Lines that connect (timelines, graphs) are fine. |
| **Imagery** | All first-party: real product UI (Linear, Mercury, Raycast), own work (Pentagram, basement, Locomotive, Lusion), own art-directed photography (Aesop, Volkhe, Mercury), own 3D (Lusion, basement, DNA). Zero stock that looks like stock. | Show the real thing. If the real thing doesn't exist yet, build it in HTML at full fidelity or art-direct photography to one grade. |
| **Signature move** | Every site has one you can say in a sentence (table below). | Every deliverable names its signature move before building, and the review checks it. |
| **Restraint around the showpiece** | basement's 3D office is followed by plain black pages; Mercury's photograph by quiet clay renders; Lusion's 3D by a calm white page. | One showpiece per page (or one per section on conceptual sites); everything around it is quiet so the showpiece reads as intent. **The showpiece has scale**: in the first viewport it takes most of the frame (Lusion's stage, basement's scene, Mercury's photograph), never a thumbnail beside the title. |

## 2. What makes each one unique

| Site | The one thing | Transferable principle |
|---|---|---|
| Linear | The real app at full fidelity, live, as the page; two-tone headings | Product rebuilt in HTML instead of mockups; type contrast instead of subtitles |
| Lusion | Hero pieces pulled by gravity, scattered by the cursor; a scroll-drawn beam | One fixed canvas; one accent shared by 3D, 2D and UI; scroll always moves something |
| DNA Capital | One particle ribbon that morphs through the whole page | One persistent object with HDR bloom, chromatic aberration and grain can carry a quiet site |
| Volkhe | Services as photographed symbolic objects; "wrong" version struck out | Make abstractions physical; show the before and after in copy |
| Parse | Pixel-serif display + mono body, 1-bit dithered art | One typographic bet obeyed by the whole system |
| Raycast | CSS keycaps that press out shortcuts; red glass field | Controls that feel physical through stacked shadows |
| Mercury | Camera push from a landscape photo into the live product | One photograph that becomes the product |
| Pentagram | "We design [X] for [Y]" sentence filter | Neutral chrome, the work is the colour; navigation as a sentence |
| Locomotive | Pictograms and images set inline in giant condensed serif | Typography as the entire visual system; lists as posters |
| basement | The studio rebuilt as an explorable 3D scene | When the brand is a place, build the place; keep the rest plain |
| Aesop | A shop that reads like a bookshop | One photographic grade everywhere; quiet square UI; literary content |
| Kanastra | (pending capture) | |

Each direction you propose should be able to fill this table: one row, one sentence each.

## 3. Rules learned from rejections (from the seed project's process)

1. **Elite, not template.** If the layout could be any SaaS, it fails, even when every pixel is clean.
2. **Effects with a narrative job.** A conceptual site uses real techniques (WebGL, physics, post-processing)
   and every effect explains something. "Particles as the only effect" was called monotonous.
3. **One effect per section, none repeated** on expressive sites: a 3D hero, a scroll-drawn line, a kinetic
   manifesto, a pinned horizontal gallery, an interactive product window, pricing cards with cursor light,
   a particle closing. On sober sites the same rule becomes: one memorable moment, everything else precise.
4. **Scroll always moves something.** Entrance-once reveals (IntersectionObserver fade-ups) are not enough;
   motion is tied to scroll position (scrub), and there is never a moment of "I scrolled and nothing changed".
   Pinned steps must always land on a complete state, never stop between two states.
5. **Fluid at 120 Hz.** Stepping, juddering or "slideshow-like" animation is a bug, not a nitpick. Measure it.
6. **Nothing pops in or out.** Every element enters from somewhere and leaves to somewhere.
7. **Nothing flickers.** No shimmering shadows or reflections while things move, no bright halo around
   moving objects. These are judged in motion, frame by frame, not on a still screenshot.
8. **Use the width.** Gutter ≤ 56–64px on desktop; no narrow centred column with huge margins. (On single-task screens, use the space on purpose instead: see §1.)
9. **Zero AI tics** in UI and copy: no labels with a coloured square, no mono microcopy joined by "·", no
   rule above every card, no filler text, no em dash in copy, no release vocabulary, no group that should be
   uniform but uses three colours and three fonts (anti-patterns.md has the full list).
10. **Real proof, not mockups.** Flat HTML/CSS mockups were called "bland" three times; a text-only panel too.
    Show the real product, real outputs, real work.
11. **Personality over correctness.** When there is a draft with character and a safe one, show the one with
    character (and say what it risks). The user preferred a logo concept with expression that a checker had
    discarded for reading poorly at 16px.
12. **Quality measured against the reference, side by side.** "It looks good" is not the bar; "it holds up
    next to the reference print at the same size" is.
13. **Names with character.** Invented brand or product names must not be common dictionary words that sound generic (the user vetoed "Orvalho" and "Prumo"). Prefer coined, specific names; check them against `memory/taste-log.md`.
14. **No separator lines.** Any line whose job is to divide is vetoed: between sections, under the header, above
    or below a row of KPIs or cards, between groups or footer columns, `<hr>`, **and between the items of a list or
    the rows of a table** (the user, pointing at the blog's post list: "o problema são as linhas separando cada
    artigo, isso aí que ficou feio"). Separate with space, a surface step, scale or weight. **Lines that connect are
    fine**: the vertical thread on the left of the blog's list, linking the origin to each post like a git graph, was
    approved. A line may exist when it carries meaning (a timeline, a graph, a connector, a chart mark), never as a
    divider. Exceptions to the veto: the user asks for it, or a reference they attached has it.
15. **No "title + smaller grey subtitle" stacks.** A heading stands alone. Context goes in the heading itself
    (one two-tone heading per page at most) or in body text at body size and body colour. The pattern of an h2
    followed by a smaller, lighter line under every block was called "característico de IA não treinada".
16. **Six font sizes per page, at most**, counting chart labels. The user spotted seven sizes "sem nem ler a página
    inteira". Display, heading, body, and one small size for metadata cover almost everything.
17. **Generous spacing, even in dense products.** Crowded blocks with lines between them read as AI. Between
    distinct blocks ≥ 64px on desktop (≥ 40px mobile); inside a group ≥ 16px; table rows ≥ 48px tall. When it
    doesn't fit, show less, not smaller.
18. **No tiny grey notes.** Footnotes, annotations, captions and "dados de demonstração" lines in 12–13px grey are
    vetoed. Text is ≥ 14px everywhere (legal footer excepted), and anything meant to be read uses the primary or
    the one secondary text colour. If a note matters, it's a sentence in the body; if not, it goes.
19. **No monospaced type outside code.** Martian Mono as display was called "muito ruim" and banned with every
    face like it (fonts.md lists them). Headlines, leads, buttons and body use proportional faces; mono only for
    code, commands and tabular data.
20. **Fonts only from Figma's list (Google Fonts), and never Cabinet Grotesk or its kind.** The user rejected
    Martian Mono and then Cabinet Grotesk on the skill's own landing. Show 3–4 font options rendered on the real
    hero and let the user pick before committing; don't choose a third time blind.
21. **Paragraphs in the primary ink, at lead size.** A second text colour is not banned, but its only safe use is
    the quieter half of one display sentence at the same size (the Ilvo dashboard). Paragraphs under or beside a
    title are primary ink at 22–30px on marketing pages. A smaller paragraph in a slate or grey tone next to a
    title was rejected twice ("texto muito pequeno pra ler em uma cor fraca… em nenhum lugar o anexei uma
    referência que faz isso"), even at 7:1. Washed-out grey, off-white, or three tones are always wrong. The
    accent may colour a link underline or a full stop, never a paragraph.
22. **Contained scale.** No giant headline next to tiny text ("um texto muito grande, um texto muito pequeno").
    Display ≤ about 5× body, 4–5 sizes on the page, body 18–20px. On marketing pages nothing under 16px; 14px
    only in dense data interfaces.
23. **Desaturated accents.** The saturated ultramarine, apricot and sun-yellow the user saw were called "super
    saturados que toda a inteligência artificial coloca". Accent chroma OKLCH ≤ 0.15; neutrals and ink carry
    the page.
24. **No odd palettes.** Petrol + sun yellow was banned ("essas cores diferentes que ninguém usa"). Palettes come
    from the bar references' families (near-white, near-black, navy, deep wine, one calm accent), not novelty.
25. **No technical labels in the interface.** Rule ids, lint jargon, code-like tags ("icon-in-circle") mean nothing
    to a visitor ("que que é isso?"). Explain in plain words at body size, or show without labelling.
26. **One alignment axis.** Everything starts on the same left edge of a 12-column grid; no blocks floating to the
    right, no right-aligned stacks of labels and buttons ("não tem consistência no alinhamento").
27. **Match the references visually, judged from screenshots, not from code.** "Design é puramente visual": open
    each reference's `sheet*.png` / `desktop-fold.png` and put your screenshot beside it. Their markup can differ
    from yours; what must match is what the eye sees. Patterns the bar shares that a model's page usually misses:
    - **The width is used by the visual, not by splitting text.** The width goes to media, product, objects and
      type set large. **Never split text into two columns side by side** (a title or quote on the left, a
      paragraph on the right; a struck phrase left and its fix far right): the user rejected it three times as
      "100% IA, nenhuma referência contém". An earlier version of this rule recommended it (reading Linear's head
      wrongly); that was the skill teaching a tic. Text stacks on one axis; the visual takes the width.
    - **Every section has something to look at at scale**: the product, a real output, a photograph, a sentence
      set large. Text-only sections in a stack read as a document, not a site.
    - **Sizes stay in a few steps, and neighbours are close in size.** A giant list next to small paragraphs is
      wrong even with five sizes total.
    - **Content as the hero.** The approved Ilvo dashboard wrote its answer as a 64px sentence whose words were
      the filters; the landing's bar section now states its numbers as one sentence. When the content can be the
      headline, let it.
28. **A visual product gets a visual landing, without being asked.** The skill's own landing was built three
    times as an institutional page before the user said "é um site artístico… para divulgar uma skill completamente
    visual". Classify first (`first-look.md` §1). And never answer "animated" with 3D particles forming a shape: it
    is the cliché every Claude site gets. Borrow moves from the references instead (`first-look.md` §2).
29. **The page glides.** Smooth scroll (Lenis), slow scrubs, reveals around 1–1.4s. Native stiff scroll on a
    landing reads as "um site qualquer"; every bar site takes its time.
30. **The material must prove the claim on its own.** The v6 landing said "every AI ships the same page" over a
    wall of visibly different pages, and showed "before" pages that looked good. A stranger must pick the better
    side without a caption; if they can't, don't stage a before/after: show the good work, big, alone.
31. **No chapter formula.** Heading, short paragraph, boxed visual, repeated per section, is a slide deck however
    well spaced (user, on v6: "o resto" was rejected; only the hero and the footer survived). Each chapter gets
    its own form, and the forms the user liked (a continuous camera move, type at full width) set the language.
32. **No empty screens.** Section padding plus pinned spacers left whole viewports of flat ground on v6. Between
    chapters, one breath (≈ 120–160px desktop), never a full screen of nothing (`scroll-walk.mjs` flags it).
33. **Text big enough to read from the chair.** On a desktop marketing page running text is ≥ 18px, and ≥ 20px
    when display type shares the screen. Valhora (finance landing, 2026-11) put 15–17px paragraphs beside a
    446px number and the owner vetoed it as tiny text, though it passed the old "≥ 14px" rule. Labels 16px.
    (`layout-audit.mjs --min 16` fails it.)
34. **Every block sits on an axis another block uses.** Valhora floated paragraphs at arbitrary x positions
    (539px, 628px), set chart labels down a staircase and spaced list lines at random; the owner read it as
    "espalhado, sem ordem, sem alinhamento, sem congruência". Choose 2–3 column lines per page and put every
    text block on one of them; offsets are a grid decision, never a per-section gesture. (`layout-audit` warns
    `lone-axis`.) The approved bar, Ilvo, has zero lone axes.
35. **Two runs of one request must not look alike, and neither may look like the baseline.** Fashion launch, 2026-11:
    the run without the skill (Peso do Ar) and both runs with it (ODRIM, VÃO) all came out as an editorial serif
    on black or cream with grayscale photos; the owner could not tell which one had the skill. A direction that a
    plain run also reaches is not a direction (convergence.md, fashion row).
36. **Self-scores don't count; the Ilvo test does.** Valhora scored itself 4.0 on every criterion and the owner
    called it weak and "cara de Claude". Before delivering, put the fold next to the Ilvo dashboard
    (`tasteful-workspace/iteration-3/dashboard-fashion-sales`, the one output the owner called phenomenal) and
    the backbone reference. If it doesn't hold up next to both, it isn't done, whatever the rubric says.
37. **A proof page labels every output with how it was made.** The skill's landing put two with-skill runs side by
    side under "the same request, run again"; the owner read them as without vs. with and saw no difference.
    On a proof page each piece says "without the skill" or "with the skill", and a piece only goes up if a
    stranger would see the skill's effect.

## 4. How to work with the person (process rules)

Most lost rounds came from misunderstanding the request, not from bad execution.

- **Requests come as metaphors.** "Like Tetris" meant the falling, not a playable game. "Like 2048" meant
  the rule (same + same becomes bigger) and the orderly grid, not a physics pile. "Like a book" meant the
  sideways page-turn gesture. Before building, translate the metaphor into concrete behaviour (what moves,
  from where, how it stops, what the cursor does, what gravity does, which gesture drives it) and confirm.
  Cited sites and games are references for mechanics or visuals, never literal requests.
- **Echo the plan as a numbered list** for any large or multi-part request (often dictated by voice, with
  transcription errors), wait for corrections, then build.
- **Don't touch what wasn't asked.** Copy, order and names the person didn't mention stay as they are.
- **Show something crude early,** polish late. People change their minds when they see the first version;
  spend on shadows, camera and framing only after the direction holds.
- **Their judgment is a premise.** When they say one output is better, that's settled; evaluation checks
  whether the implementation reached the target, it doesn't reopen the choice.
- **Look at recordings for real.** When the person sends a screen recording of a defect, extract frames and
  look at full resolution, with zoom. Describe the defect precisely (where, what shape, when) before proposing
  a fix.
- **Honest critique before implementing.** When they propose an effect ("does this make sense or will it look
  bad? be brutally honest"), compare it with alternatives and pick a side. A well-argued "no" with a
  counter-proposal is welcome.

## 5. The side-by-side test

Before calling anything done, put the build next to the closest bar reference at the same viewport
(1440×900 and 390×844), using the capture in `library/captures/<id>/desktop-fold.png` and
`frames/`. Build one contact sheet with both (`scripts/contact-sheet.mjs`) and ask:

- Does mine use the width as well as theirs?
- Is my type as decisive (size contrast, tracking, leading)?
- Is my colour as restrained (pixel palette: neutral share, one accent)? Run
  `extract-tokens.mjs` on the build and compare the screen palette line.
- Is my signature move as clear in one sentence?
- Is there anything on my screen that theirs would never have (badge, eyebrow, boxed card, filler text)?

If the honest answer to any of these is "theirs is better", the work isn't done.
