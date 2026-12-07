# Raycast — raycast.com (captured 2026-11-19)

The reference for tactile, hardware-like UI on dark: keys, buttons and windows that feel physical, and
one bold colour field that is the brand.

1. **Layout & grid** — Floating rounded nav bar (inset 120px, radius 16px). Centred hero over a full-bleed
   abstract render. Below, sections alternate centred statements and wide app windows; a blueprint-grid
   section ("Build the perfect tools") with isometric objects in cells.
2. **Typography** — Inter (product font) 14–20px, display 56–64px, hero 112px with **a soft text shadow**
   lifting white type off the red field. Geist Mono for captions and tags. Two-tone lines ("Take shortcuts,
   not detours. / One interface, everything you need.").
3. **Colour** — #07080a black (84% of screen), surfaces #1f2025; the brand red #ff6363 appears in the logo,
   selection colour and in the hero/footer renders (diagonal red glass slats with grain). Extension cards
   take the colour of the app they represent (Linear indigo, Spotify green). Chromatic share ≈ 4%.
4. **Spacing & rhythm** — Section padding 224px (very tall pauses); 8 / 12 / 16 / 24 gaps.
5. **Shape** — 12px radius standard, 16px windows, circles for avatars/icons.
6. **Depth** — The craft is in **stacked shadows**: buttons and keycaps use 4–5 layered shadows
   (`0 1.5px .5px 2.5px rgba(0,0,0,.4), 0 0 .5px 1px #000, inset 0 2px 1px 1px rgba(0,0,0,.25), inset 0 1px 0 rgba(255,255,255,.2)`)
   to look like physical keys. 39 backdrop filters, all over real content (windows over renders).
7. **Imagery** — 3D renders: red glass slats (hero), isometric blue blueprint objects, a full keyboard of
   keycaps at the end. Real app screenshots rebuilt as HTML windows.
8. **Iconography** — macOS-grade app icons; custom 16px glyphs.
9. **Motion** — 200 / 300 / 400ms; extension carousel; keyboard keys depress in sequence spelling
   shortcuts; hero render subtly shifts.
10. **Micro-interactions** — Keycaps press on hover; category tabs (Productivity / Engineering / Design /
    Writing) swap the carousel.
11. **Navigation & UX** — One primary action everywhere: "Download" with the Apple glyph, light pill with
    physical shadow. Secondary links in mono ("Install via Homebrew | Download V1").
12. **Data** — none.
13. **Voice** — Short, confident, a little playful: "Your shortcut to everything.", "Don't repeat yourself.",
    "Take the short way."
14. **Signature move** — The keyboard: physical keycaps rendered in CSS shadows that press out the
    shortcuts, closing the page.
15. **Transferable** — Make controls feel like objects with layered shadows instead of flat fills; one
    saturated brand field (hero + footer) framing an otherwise neutral page; let integrations wear
    their own colours.
