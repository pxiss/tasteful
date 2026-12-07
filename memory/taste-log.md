# Taste log

What the user approved and corrected, by project. Corrections first: each one states the rule it implies.
Read this before intake; it overrides generic defaults when they conflict. Newest entries on top.

Format:
```
## YYYY-MM-DD — <project> (<surface>)
- Corrected: "<what they said>" → Rule: <the general rule>
- Approved: <what> (why it worked)
```

---

## 2026-12-03 — the decision-panel project (direções)
- Approved: direção C "Câmara" entre três (A símbolo-funil em vinho com Fustat, B laudo em papel cru com Inclusive Sans + Jost, C breu com Host Grotesk). O agente recomendou A; a escolha foi C ("a que mais gostamos"). Rule: quando a marca já tem um chão de cor (vinho), oferecer também a versão produto-primeiro em quase-preto; foi a preferida.

## 2026-11-21 — palette round (review by the user)
- Corrected: the three palette specimens "super saturados que toda IA coloca" → Rule: accent C ≤ 0.15.
- Corrected: "texto muito grande, texto muito pequeno, texto em cinza, tom meio off-white" → Rules: one text colour,
  display ≤ ~5× body, nothing under 16px on marketing pages.
- Corrected: "não tem consistência no alinhamento… tudo jogado por aí" → Rule: one left axis on a 12-col grid.
- Corrected: "icon in circle… que que é isso?" → Rule: no technical labels for visitors.
- Banned: petrol + sun-yellow palette ("cores diferentes que ninguém usa"). Approved: blueprint paper (combo 2),
  "menos pior"; the ultramarine night "não tão horrível".

## 2026-11-21 — the skill's own landing (review by the user)
- Corrected: "Escolha outra fonte, essa é muito ruim" (Martian Mono as display) → Rule: no monospaced face outside
  code; banned list in fonts.md; vibe-lint `mono-display`.
- Corrected: after a rendered specimen, picked Funnel Display + Funnel Sans and banned Archivo (wide) and
  Bricolage Grotesque; asked for a colour scheme "menos padrão de IA", inspired by all the bar references →
  Rule: white + ink + signal red is the dev-tool default; prefer a tinted or coloured ground from the references.
- Corrected: "essa fonte que você escolheu também é horrível, ela está banida" (Cabinet Grotesk) and "use apenas
  fontes disponíveis na lista do Figma" → Rule: Google Fonts only (Figma's list); Cabinet Grotesk banned; show
  rendered font options and let the user pick.
- Corrected: "tem bugs na página, revisa e aprimora o visual, dando identidade" → Rule: a landing needs a brand
  identity (wordmark, recurring device, colour moment), not only a clean system.

## 2026-11-20 — review of the login test
- Corrected: "imagem/texto grande à esquerda e campos de login à direita é característico de IA e ruim, feio" →
  Rule: no split-screen login; one axis, screen-scale controls, or a creative idea (fill-in sentence, product
  behind the form, brand ground).
- Corrected: "elementos muito desalinhados, inconsistência no tamanho dos elementos e fontes" → Rule: one shared
  edge or axis, 2–3 font sizes on a single-task screen.
- Corrected (again): "textinhos pequenos e em cor cinza jogados pela página" → Rule: no corner microtext; links in
  the flow at text size.

## 2026-11-20 — review of the test runs (landing and logistics BI)
- Corrected: freelancer-finance landing "ficou horrível, com e sem skill" → Rule: leave the model's defaults
  (references/convergence.md): obvious concept, beige + editorial serif, hero card on the right, the standard
  section sequence, no imagery. Hero visual ≥ 50% of the fold.
- Corrected: BI page "subtítulos e h2 em fonte menor e cor mais neutra" → Rule: no heading + grey subtitle stacks.
- Corrected: "uns 7 tamanhos de fonte diferentes" → Rule: ≤ 6 font sizes per page, chart labels included.
- Corrected: "tudo muito abarrotado, separadores em linha por toda parte" → Rule: ≥ 64px between blocks, rows ≥ 48px, no lines.
- Corrected: "notas de rodapé e anotações em textos minúsculos na cor cinza" → Rule: nothing under 14px; no tiny grey notes.

## 2026-11-20 — standing rule from the user
- Corrected: a hairline above the KPI row of the fashion dashboard eval ("essas linhas soltas como separadores") →
  Rule: band lines between blocks are vetoed (sections, header, KPI/card rows, groups, footers), unless the user
  asks for them or an attached reference has them.
- Clarified (with a screenshot of the blog list): the vertical thread on the left linking the origin to each post
  "ficou legal"; "o problema são as linhas separando cada artigo" → Rule: lines that connect and mean something
  are fine; every divider line is vetoed, including between list items and table rows.

## 2026-11-19 — seed from the first art-directed project (Oct–Nov 2026)
- Corrected: "generic SaaS site made by AI" → Rule: the bar is elite studio; template structures fail on sight.
- Corrected: "the scroll is too weak, no effect at all" → Rule: scroll-linked motion (scrub), never a dead scroll.
- Corrected: "particles as the only effect is monotonous" → Rule: one distinct technique per section.
- Corrected: "looks drawn by a slideshow, stiff, choppy" → Rule: fluid motion (120 Hz target), measured.
- Corrected: flicker of shadows when the cursor moves; white aura around moving words → Rule: no flicker, no halos; test in motion.
- Corrected: "use the display width better" → Rule: gutters ≤ 56–64px, content near the edges.
- Corrected: label with a coloured square, mono microcopy with "·", rules above cards, filler text → Rule: zero AI tics.
- Corrected: three plans in three colours and three fonts → Rule: a uniform group uses one font and one colour.
- Corrected: flat HTML mockups "sem sal" (bland), three times → Rule: real outputs or full-fidelity product UI, with light.
- Corrected: brand names "genéricos e sem graça tipo Orvalho, Prumo" → Rule: coined, specific names; never common PT dictionary words.
- Corrected: "I didn't ask for that" (title change) → Rule: don't change copy that wasn't requested.
- Corrected: "like Tetris" built as a playable game → Rule: translate metaphors into behaviour and confirm.
- Approved: proximity type (letters swell near the cursor) — liked enough to apply to every title.
- Approved: a logo concept with personality that a checker discarded → personality over correctness.
- Approved: "the light effects turned out really good" (closing scene with bloom, occlusion, edge aberration, dust).

## 2026-11-21 — Clarifications and an approval (skill landing round 4, Ilvo dashboard)
- **Correction:** "one text colour" was an over-reading. The user did not ban a second text colour; he banned
  washed-out grey/off-white and inconsistency. Rule now: primary + one secondary that reads (≥ 4.5:1, aim 7:1),
  used at the same size as its neighbour, as Linear and Mercury do. Lint flags only washed-out tones or 3+ tones.
- **Correction:** "design é puramente visual". Look at the references' screenshots and match what the eye sees;
  the code can differ. The skill's landing failed because sections were one narrow column with the right half
  empty and a giant names list beside small paragraphs. Fixed with Linear's split head (title 1–6, text 7–12),
  two-column lists, a horizontal thread and the numbers written as one sentence (standard.md rule 27).
- **Approved (strongly):** the Ilvo clothing-store sales dashboard (iteration-3 with skill). "Parece algo feito
  para uma pessoa de verdade, um dashboard criado por um designer de verdade que caprichou muito." What made it:
  the answer as a 64px sentence whose words are the filters, the proof chart at full width right under it, few
  modules each a different form, one family and five sizes, accent in named roles, realistic seeded data, every
  state, side-by-side with Linear. Recorded in by-surface/dashboard.md as the process to repeat.

## 2026-11-21 — The skill's own landing, rounds 5–6 (strong rejection, then v5)
- **Rejected:** small slate paragraphs under/beside titles even at 7:1 ("em nenhum lugar o anexei uma referência
  que faz isso"); a list with the struck phrase far left and a faded replacement far right; the whole page as an
  institutional site ("parece uma corretora de seguro de vida") for a product that is itself visual.
- **Rejected:** 3D particles forming a shape as the creative idea: "toda vez que eu peço pra que um site fique
  animado tem essas partículas… fica sempre ruim, sem graça, igual".
- **Rejected:** native, stiff scroll. Every bar site glides; motion must take its time.
- **The real request:** the skill must get it right the first time: study the references visually, extract the
  right moves, choose autonomously, and spare the user hours of pointing at defects. Encoded in
  references/first-look.md (classify, borrow table, self-audit) and SKILL.md.
- **Built (v5), not yet reviewed by the user:** thumbnail inside the headline (Locomotive) pushed into full
  screen (Mercury) and taken apart; a cobalt line drawn by scroll stitching sections into the footer's full stop
  (Lusion); struck lines rewritten with a caret (Volkhe); numbers in filling rings (DNA); nav scramble (basement);
  Lenis lerp 0.075, scrub 1.2, word-by-word blur reveals.

## 2026-11-21 — The skill's own outputs break its rules
- The user looked at the with-skill eval outputs used as showcase: Trama (underlines everywhere, messy text,
  lines), Lívia Arantes (tiny paragraphs), Prumo (weak), Malha (meaningless lines, many sizes, faded colour).
  "Você está desobedecendo, até a skill está se desobedecendo." Rules were read but not run on the pixels.
  Encoded in first-look.md §7: rules as a pixel checklist, blocking lint, underline only for clickable words,
  never showcase an output that fails the audit.

## 2026-11-21 — Split text columns banned (third rejection)
- The proof plates had the prompt quote on the left and the result paragraph on the right. "Também é 100% IA e
  nenhuma referência contém… já reclamei e você fez de novo." Root cause: standard.md rule 27 had been written to
  *recommend* a title-left/text-right head after misreading Linear. The skill was teaching the tic. Rule 27 now
  bans it, and vibe-lint has `split-text`.

## 2026-11-22 — Skill landing v6 "The wall": four blind reviews (2.8 → 2.9 → 3.0 → 3.1)
- Process followed end to end this time (12 bank references frame by frame, 11 new researched, borrow table,
  rendered directions, self-audit, lint/audit 0, four independent blind reviews). It still did not reach the
  exit bar of 4. What the reviewers kept finding is now first-look.md §8.
- Lesson: the self-audit passes what an independent eye fails. The biggest jumps came from blind-review findings
  (double exposure, rigged grey "before", mats and shadows, README-shaped sections), not from rules.
- Remaining gap named by the last review: the fold is not one dominant image; proofs share one form; "How" still
  reads as slides; the palette has no ownable note. Owner's verdict pending.

## 2026-11-22 · Skill landing v6, the owner's screen recording
- Owner recorded his own scroll (Chrome on a laptop, viewport ≈ 1470×770). Verdict: **only the hero and the footer
  worked**; everything in between to be redone.
- Liked: the continuous camera move into the wall and the wipe to the real dashboard; the wordmark at full width.
- Rejected, seen in the recording: a pinned quote cut on a short screen; cross-fade double exposures on the "How"
  stage and the hero caption; screens of empty ground; a wall of different-looking pages under "every AI ships the
  same page"; "before" pages that looked fine; every chapter in the heading + paragraph + boxed image formula;
  palette swatch cards.
- Rule: test on the laptop viewport and mid-transition (`scripts/scroll-walk.mjs`, new), never cross-fade
  content layers, before/after only when the after wins without a caption, no chapter formula, no empty screens
  (standard.md 30–32, first-look.md §9). The forms the user liked set the language of the rebuild.
- v7 iterations (same day): blind reviews 3.0 → 3.4. Fixes that moved the score: the payoff page landing whole
  (one wipe edge crossing page and stage together, no mat), the How chapter cut to five verbs + one real artefact
  full width, counts across the six baseline pages instead of striking one decent page, honest hero copy
  ("22 screens from six pages"). scroll-walk caught a strike bar that read as an underline on phones.

## 2026-11-22 · Skill landing v7: owner stopped the project
- Verdict: "está tudo errado. em todas as seções tem textos sendo cortados, telas sendo cortadas, tudo por conta do
  tamanho". He had pointed this out before; v7 repeated it.
- What the agent got wrong: it treated intentional crops as design (the camera zooming into a page and cutting its
  text at the frame edge, the film strip showing pages half off-screen, a 1440×900 page squeezed into a 760px-tall
  stage) and taught scroll-walk to ignore them. To the owner a cut text or a cut page is a defect, whatever the intent.
- Rule: on a laptop-height screen every text and every showcased page is shown whole. No zoom that cuts a page's
  text, no panels sliding half off-screen as a resting state, no stage shorter than the material it holds. If the
  material doesn't fit, show less material, not a crop of it. The tooling must flag intentional crops too.

## 2026-11-22 · Skill landing v8: the crops removed
- Owner asked whether the agent could now fix every cut he had pointed out. Fix order: tooling first. scroll-walk
  gained a resting-frame check with no exemption for intentional crops; run on v7 it flagged exactly what the owner
  saw (the hero dashboard resting 216px cut at the bottom, every crit zoom, the strip half off-screen).
- Rebuild: hero page lands whole (fit under the nav), then steps back for the caption; caption slides in by class,
  not scrub. Crit: page whole in a size container, a spotlight dims the rest instead of zooming; phone capture on
  phones. Work: horizontal strip replaced by four vertical desktop + phone pairs sized to fit the screen. How: the
  direction board removed (its own image had cut text inside). Install command wraps instead of scrolling.
- Walks at 1470×770, 1440×760, 1280×680, 390×844: 0 errors, only the hero wall (texture) warns. Awaiting owner review.

## 2026-11-22 · Skill landing v8 review: two product failures and a hero bug
- Hero bug, there since v6: the wall's slot was an empty div until the push began, a hole in the grid at rest.
  The agent never saw it in its own frames. scroll-walk now flags `hole` (an empty cell in a grid of images).
- Fashion launch: the run without the skill (Peso do Ar) and two runs with it (ODRIM, VÃO) look the same. The owner
  read ODRIM as the no-skill page. Rule: two runs must differ, neither may match the baseline (standard.md 35);
  fashion's default added to convergence.md; proof pages label how each piece was made (standard.md 37).
- Valhora (finance landing, with the skill): "cara de Claude", 15–17px text, elements scattered with no order or
  alignment, though it self-scored 4.0. Rules: running text ≥ 18px on desktop (standard.md 33, now an audit error),
  every block on a shared axis (34, audit `lone-axis`), self-scores don't count, the Ilvo test does (36).
- Approved: the rest of the v8 landing ("gostei do restante"). The only output the owner calls exceptional is Ilvo.
- Standing request: every review becomes a rule in the skill, so it improves with each use.

## 2026-11-23 · iteration-4 re-runs (netto, RUVO): owner's verdict
- Veto: the palette of both. Muted, washed-out tones with soft pastel contrast (netto's pale green paper + dusty red,
  RUVO's greige linen, cool grey paper and faded red) "ficam horríveis, é a cara da IA preguiçosa". Rule to write:
  low-chroma pastel grounds and dusty accents are a convergence default, as bad as warm beige; colour needs decisive
  contrast (deep or saturated grounds, a clear light/dark split), not a desaturated in-between.
- RUVO reads as "todo vazio" to the owner. Part of it is how it was opened: the page needs a local server (ES module +
  Web Worker); from file:// main.js never runs and the hero canvas stays blank. But it is also empty by design: the
  agent's own walk flagged empty frames and both blind reviews named empty areas. Rules to write: a delivery must
  work when opened straight from index.html (or ship a static fallback that shows the content), and big empty fields
  around small diagrams are not "breathing room".
- Served properly, RUVO "não ficou tão ruim". The owner liked the hero idea a lot (a real cloth falling onto invisible
  shoulders as you scroll); it only needs refinement in execution (material, light, scale). Keep the idea, refine it.
- Caution: the giant wordmark in the footer is on every site so far (skill landing, Valhora, netto, RUVO) and is
  becoming tiresome. Use it only when it is the page's idea, never as the default ending.

## 2026-12-04 · the decision-panel project (painel de decisão, versão B) · CORREÇÃO
- O dono reprovou a **inconsistência tipográfica e os elementos miúdos**: um card de índice com 4 tamanhos de fonte; uma linha de metadados amontoada com bolinhas ("·"); setas (↗ ↘) e tracinhos antes de texto; textos com larguras estranhas.
- **Regra:** escala única por página com papéis fixos (rótulo 15 · texto/valor 18 · título de seção 22 · número de destaque 40 · um herói 88) e auditar a contagem POR CARD, não só por página. Metadados viram pares rótulo/valor distribuídos na largura (componente `Fatos`), nunca uma linha com "·". Variação = número com sinal (−17, +4), sem setas. Legenda com quadradinho, não traço. Larguras de texto presas à grade.

## 2026-12-04 · the decision-panel project · CORREÇÃO (2ª)
- O dono vetou **texto pequeno em tom apagado** (15px em branco acinzentado/"marrom", parecendo opacidade baixa), usado no app inteiro como rótulo e informação secundária.
- **Regra:** nenhum texto em cinza/tinta reduzida. Só duas cores de texto: a tinta principal e o acento (rosé) para rótulos e a metade quieta de títulos. Nada abaixo de 18px fora de gráficos (eixos e legendas em 15px na tinta principal). Placeholder no acento, não em cinza. Hierarquia por cor do acento, tamanho e posição.
