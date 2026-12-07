# Linear — linear.app (captured 2026-11-19)

The reference for product-led density on dark. It looks expensive because almost nothing is decorated:
the product UI itself is the hero, rebuilt in HTML with full fidelity.

1. **Layout & grid** — Content spans ~96% of a 1440 viewport (gutter 46px, container 1436px). Hero text
   left-aligned at the top third, the app window bleeding under the fold. Feature chapters use a 2-column
   split: title left (2 lines, ~32px), paragraph right, then a full-width live UI below. Lots of black
   between chapters (section padding 128px).
2. **Typography** — Inter Variable (custom weights 510 / 590, not 500 / 600) + Berkeley Mono for metadata.
   Hero 64–72px, tracking −0.022em, line-height 1.0. **Two-tone heading**: "A new species of product tool."
   in white, the rest of the paragraph in grey at the same size; that replaces the subtitle. Body only 13–15px
   inside the UI, 16px for running copy. `tabular-nums` on 48 elements.
3. **Colour** — Near-black #08090a (84% of the screen), surfaces #0f1011 / #161718, text #f7f8f8 → #d0d6e0 →
   #8a8f98 → #62666d (four steps of grey, all opaque). Accent appears only inside the product (status
   colours, one lime testimonial card #e4f222). Chromatic share of screen ≈ 1.4%.
4. **Spacing & rhythm** — 4px base (gaps 4/6/8/12). Long dark pauses between dense UI blocks: density
   inside, air outside.
5. **Shape** — Radii 8–12px on windows, pills (9999px) for buttons. Borders are 1px white at 8% or inset
   shadows (`0 0 0 1px rgba(255,255,255,.05) inset`), never grey boxes.
6. **Depth** — Elevation by surface lightness + soft 32px black shadows; one subtle top-light gradient on
   panels. No glow.
7. **Imagery** — None as photos. Isometric line-art illustrations (3 small wireframe objects) as the only
   art; everything else is real UI.
8. **Iconography** — Their own 13–16px icons at 1.5 stroke, matching the app.
9. **Motion** — Durations 100 / 160ms for UI, 400–700ms for reveals; curves `cubic-bezier(.25,.46,.45,.94)`
   and `(.32,.72,0,1)`. Animated "dot-in" grid diagrams (`dotIn` 0.42s) and a typing agent chat in the hero.
10. **Micro-interactions** — Hover is a colour change only (color transitions ×258). Live app behaviours
    (agent "Thinking…", issue updates) play by themselves.
11. **Navigation & UX** — Plain top bar, 6 links + Log in + pill "Sign up". Final CTA is two pills, centred,
    under a two-line statement.
12. **Data** — Product charts (cycle time scatter) drawn as the product draws them: thin, no chart junk.
13. **Voice** — Short declaratives: "The product development system for teams and agents", "Built for the
    future. Available today." Chapter names are verbs of the workflow (Intake, Plan, Build, Ship).
14. **Signature move** — The real app, at full fidelity and in motion, as the page. Plus the two-tone heading.
15. **Transferable** — Show the actual product rebuilt in HTML instead of mockups; use type contrast
    (same size, two greys) instead of a subtitle; let density live inside the object and space live around it.

Weak spots worth not copying: 13px body inside long product paragraphs; Inter is justified here only
because it is the product's own UI font.
