# Volkhe — volkhe.com.br (captured 2026-11-19)

Built by the user. The reference for a positioning agency: dark wine and paper, still-life objects
that stand for each service, measurements shown as instruments.

1. **Layout & grid** — 12-column, gutter ~80px, content ~89% of width. Hero: statement bottom-left
   (title line in white + continuation in muted rose, same size), a large line-drawn triangle
   (stacked offset outlines) on the right. Sections alternate dark wine ↔ paper cream bands.
2. **Typography** — **Fustat** (geometric sans) for almost everything, 24–40px leads, 72–94px display;
   **Cormorant Garamond** 56px for the editorial statement ("A primeira agência destinada a traduzir o seu
   valor…", "Para que o nome da sua casa vire destino, e não canal."). Serif = voice of the brand, sans = facts.
   Continuation in a second tone instead of a subtitle (Linear pattern).
3. **Colour** — #240014 wine night (57% of screen), #f5f0e8 / #ece7e0 paper, text #c3b8be rose-grey and
   #756a70; accent is the wine itself; one green (+30%) used only for a positive metric. Neutrals all carry
   the wine hue (C 0.01–0.02).
4. **Spacing & rhythm** — Section padding 160px; cards 24px radius on paper sections; one idea per band.
5. **Shape** — 24px radius cards only for the "memorable brand must" trio and the metric instruments;
   everything else open. Hairline rules (single side) in lists.
6. **Depth** — Photographed objects with real shadows (wax seal, magnifier, envelope, price tag, fountain
   pen) on flat colour; soft 2px ring shadows on cards.
7. **Imagery** — Still-life product photography of symbolic objects, cut out, each tied to a service
   ("Leitura de quem compra" = magnifier, "Quem fala de você" = envelope). This is the strongest asset.
8. **Iconography** — Almost none; small line icons before card titles.
9. **Motion** — GSAP + ScrollTrigger + Lenis. Durations 0.9s for reveals, 0.3–0.4s UI, one curve
   `cubic-bezier(.22,1,.36,1)` everywhere; typewriter reveal of pillar titles with a blinking caret
   (`piscar` steps(1)); heading text that blurs in word by word; drawn line field in the hero.
10. **Micro-interactions** — Metric cards as mini instruments: a search field typing the brand name,
    a bar chart "sua margem vs margem concorrente", +30% arrow. Strike-through of the "wrong" version above
    each benefit ("~~Mostrar o produto~~ → Mostrar a quem o produto pertence").
11. **Navigation & UX** — Three lowercase links (pilares, como medimos, contato) + one arrow CTA. Contact form
    with underline fields on dark, short promise beside it.
12. **Data** — Measures shown as concrete gauges, not dashboards.
13. **Voice** — Strong PT-BR copy with a thesis per section ("Nada disso pede que você mude o que vende.
    Apenas como a sua marca é percebida."). Rhetorical questions that make the reader look at their own
    channels.
14. **Signature move** — Symbolic still-life objects as the visual vocabulary of services + the
    strike-through "from → to" rewrites.
15. **Transferable** — Turn abstract services into photographed objects; show the wrong version struck
    out above the right one; one curve, one serif voice line per section.

Defects seen in this capture (keep for the QA rules): at 390px the nav item "como medimos" wraps onto two
lines; small uppercase micro-labels in the form ("INSTAGRAM") border on the eyebrow tic the user vetoes elsewhere.
