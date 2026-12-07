# Real-time 3D and post-processing

For conceptual and creative directions. Everything here was learned building the seed project
against lusion.co, including the defects the user rejected. Read creative-artistic.md first for when to use 3D.

## 1. Architecture

- **One fixed canvas** (`position: fixed; inset: 0; pointer-events: none`) for the whole page, rendered by
  Three.js (or R3F). Each 3D object anchors to a DOM element (`data-3d="hero"`) and follows its rect every frame:
  the DOM keeps layout, accessibility and scroll; the canvas just draws.
- **One frame loop** shared with smooth scroll and DOM animation (GSAP ticker + Lenis, motion.md §2).
- Antialias off on the context, fixed pixel ratio with an adaptive floor: start at `min(devicePixelRatio, 2)`,
  drop to 1.5 → 1.25 when frames miss vsync, raise back when there's headroom.
- Lazy-load the 3D bundle after the first paint; show a designed poster frame until it's ready. Fallback to the
  poster on `prefers-reduced-motion`, `navigator.connection.saveData`, or when WebGL2 is missing.

## 2. Materials (the "studio" look)

- **Three-channel matcap instead of scene lights** (Lusion): R = diffuse, G = broad sheen (almost zero),
  B = sharp reflection (almost black with small highlights). Roughness picks between G and B per material.
  Generate the matcap in code so it matches the palette.
- Output with a filmic curve on linear colour: `filmic(pow(color, 2.2))`. Filmic lifts the darks: backgrounds
  inside the scene need very low values to match the CSS background. `THREE.Color("#hex")` is converted to
  linear; convert consistently or the scene won't match the page.
- Variety of finishes in one scene (matte, gloss, in-between) reads as expensive; one finish reads as plastic.
- Filter matcap highlights by pixel footprint (mip level from curvature), not `fwidth`, or sharp highlights on
  curves dash and shimmer.

## 3. Geometry

- Exact rounded bevels, no gaps, no folded triangles. Extruded type: generous bevel segments, check the
  counters (holes) of letters. The user called broken geometry "picotado" (choppy) and rejected it.
- Text that grows on screen: render at the final size and scale down, never the other way.

## 4. Occlusion and shadows (the flicker bug)

- Compute contact occlusion and shadows against **all pieces within the effect's reach**, never a "k nearest"
  list: when the list changes members between frames, shading pops and the scene flickers whenever anything
  moves. That was the cause of the user's biggest disappointment in the process.
- Shadow maps for the main light where pieces overlap; blue-noise dithering to hide low sample counts.

## 5. Post-processing

Order matters: an effect that reads neighbouring pixels must read the previous pass's output, not the raw
scene. Typical chain: scene → (depth of field) → (motion blur) → bloom → cursor-trail distortion / "water" →
chromatic aberration (radial, stronger at the edges) → vignette → grain + dither.
- Motion blur and depth of field mixing a blurred image with the raw scene decide object vs background per
  pixel at the edge and produce a **bright halo / dotted aura** around moving objects. Fix: two passes, and
  resolve each edge pixel by the nearest depth among its neighbours so the whole edge belongs to the object.
- Bloom from HDR values (emissive > 1), not from thresholding the whole image (DNA Capital's particles).
- Reuse one lens/post pipeline for every 3D object on the page so they look like the same camera.
- Camera: wide FOV (≈ 87–90°) gave the closing scene a more physical camera feel in the seed project; typical product
  scenes sit at 30–45°.

## 6. Interaction with physics

- Gravity centre that wanders slowly + cursor repulsion + per-piece spring/damping (Lusion hero). Never fully at
  rest: "even when I'm not interacting they should rotate a little; the gravity centre shouldn't be still".
- Cursor velocity buffer (rendered to a small texture) drives distortion trails; it keeps the gesture's speed.
- Fewer, bigger pieces read better than many tiny ones (18 names on desktop, 10 on mobile in the seed project).
- Everything enters from somewhere and leaves to somewhere, with the same post as the rest of the scene.

## 7. Performance

- Budget: LCP < 2.5s (poster image is the LCP, the canvas comes after), 60fps on an average laptop, aim 120Hz
  on capable displays. the seed project's hero cost ≈ 13ms/frame at DPR 2 measured headless without vsync.
- The GPU is the bottleneck: instancing; keep per-instance state in a texture and upload only what changed;
  depth pre-pass to kill overdraw; compress models (glTF + Draco/Meshopt, KTX2 textures).
- Pause rendering when the canvas is off-screen or the tab is hidden.

## 8. Verifying

Motion defects only appear in motion. Test with the cursor moving, frame by frame, full resolution, with a
fixed seed and a virtual clock if possible. When the user sends a screen recording, extract frames and inspect
them zoomed before answering. A still screenshot with zero changed pixels proves nothing.
Reimplement techniques; never copy a reference's shaders, models or textures.
