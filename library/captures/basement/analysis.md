# basement.studio — basement.studio (captured 2026-11-19)

The reference for a studio site as a place: the hero is their actual office rebuilt in real-time 3D,
explorable, full of easter eggs, and the rest of the page is brutally simple.

1. **Layout & grid** — Hero = full-viewport WebGL scene (the studio's basement: stairs, arcade cabinet,
   basketball hoop, CRT wall, neon logo, dog, a person on the steps). Then strict 12-column black pages with
   16px gutter, content 98% of width. Logo wall as a 6×5 grid of cells with hairlines. Project list: big
   image left, title right-aligned, description in a narrow column.
2. **Typography** — **Geist** 600 everywhere, display 76–87px with **line-height 0.89 and tracking −0.04em**
   (very tight, poster-like); body 20px with line-height 1.0 in leads. Geist Mono uppercase for tags.
   Superscript counts in nav ("Showcase ⁽²⁶⁾", "Blog ⁽²⁹⁾", "Online ⁽⁵⁾").
3. **Colour** — Pure #000 (70% of screen) and #c4c4c4 / #e6e6e6 text; one accent #ff4d00 (orange) used
   for the online dot, selection and the HUMAN toggle. Project imagery brings the colour (pink MrBeast).
4. **Spacing & rhythm** — Tight 4 / 8 / 12px gaps; sections with almost no padding, separated by scale
   changes; giant "BSMNT.26" wordmark spanning the full width in the footer.
5. **Shape** — No radius except the pill toggle. Hairlines at 30% white.
6. **Depth** — All depth is in the 3D scene: baked lighting, emissive neon, dithered/halftone screens,
   sunlight patches on the floor.
7. **Imagery** — Their own 3D world + project key visuals. No stock.
8. **Iconography** — Almost none; text and numbers do the work.
9. **Motion** — Camera moves through the scene; 60ms linear text scramble on hover (28 elements), mask
   reveals; 300ms standard UI.
10. **Micro-interactions** — **HUMAN / MACHINE toggle** at the bottom centre (switches the site to a
    machine-readable mode for AI agents); "Online (5)" presence indicator; scene objects are clickable.
11. **Navigation & UX** — Centred nav with counts; Contact Us right.
12. **Data** — Counts as metadata everywhere.
13. **Voice** — Irreverent and confident: "A digital studio & branding powerhouse making cool shit that performs."
14. **Signature move** — The explorable 3D office as the homepage, plus the HUMAN/MACHINE switch.
15. **Transferable** — When the brand is a place or a culture, build the place; keep everything around the
    showpiece plain so it reads as intentional; tight display leading (0.89) and negative tracking for poster
    headlines; counts as superscripts give life to navigation.

Defect seen: on 390px the floating toggle sits on top of the hero headline. Floating UI must reserve space
or move on small screens.
