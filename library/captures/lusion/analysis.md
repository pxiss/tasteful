# Lusion — lusion.co (captured 2026-11-19)

Main reference of the seed project, a real art-directed landing. The
reference for real-time 3D as storytelling on a light, almost clinical page.

1. **Layout & grid** — Lavender-white page (#f4f4fc), hero is a **framed WebGL stage** with 28px-ish radius
   that stops short of the screen edges, solid dark wall (#14141c) behind the objects. Tiny "+" crop marks on a
   5-column guide grid frame every media block. Statement "Bold Ideas, Brought to Life" ≈108–144px, short
   paragraph and pill button right. Featured work as a 2-column grid of rounded tiles.
2. **Typography** — **Aeonik** (CoType) only, 400/500. Display 108–144px with tight leading; UI labels
   uppercase 12–13px ("SCROLL TO EXPLORE", "LET'S TALK •"). One family, huge contrast of size.
3. **Colour** — Lavender white 38%, ink dark 20%, black 12%, and one **electric ultramarine (#0414b4 →
   #4050f0)** that ties the 3D objects, the 2D beam and the tiles together. Chromatic share ≈ 10%, all of it
   one hue. Reel thumbnails bring their own colour.
4. **Spacing & rhythm** — Big statements alone on screen, then dense work grids.
5. **Shape** — Rounded media frames (~16–28px), pills for buttons, crop-mark "+" ornaments.
6. **Depth** — Studio-lit 3D (matcap-style materials: matte white, glossy black, ultramarine plastic),
   occlusion between pieces, depth of field. Post: bloom, cursor-trail distortion, vignette, dither.
7. **Imagery** — Their own real-time 3D, reels and case-study stills.
8. **Iconography** — Dots and "+" marks only.
9. **Motion** — Curves `cubic-bezier(.35,0,0,1)` and `(.4,0,.1,1)` (sharp start, long settle), 300–600ms.
   A **2D ultramarine beam** draws itself with scroll from the hero down through the statement, wrapping a
   tile: the thread that connects sections. Hero pieces gather toward a gravity centre and scatter from the
   cursor with physics.
10. **Micro-interactions** — "PLAY ● REEL" type that splits around a play button and follows the cursor;
    hover on tiles plays motion; menu pills with dots.
11. **Navigation & UX** — Logo left, three small pills right (sound toggle, LET'S TALK, MENU).
12. **Data** — none.
13. **Voice** — Confident and brief: "We create 3D visual storytelling and interactive web experiences that
    help brands stand out."
14. **Signature move** — The physics hero (cursor scatters, gravity gathers) + the scroll-drawn beam.
15. **Transferable** — One fixed canvas for the whole page with objects anchored to DOM elements; one
    accent hue shared by 3D, 2D and UI; framed stage that ends before the screen edge; scroll that always
    moves something.
