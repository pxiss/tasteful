# Creative and artistic sites (portfolios, launches, fashion, art, studios)

**Main job:** make people feel the brand's world and remember one moment. Experimentation is the point,
but content stays legible and the site stays fast. Engineering details are in webgl.md; motion recipes in
motion.md.

## When to raise experimentation
- The brand sells taste, culture or craft (fashion, art, studios, launches) and the audience expects to be
  surprised.
- The user picked expressive ≥ 4 and experimental ≥ 4, or cited Lusion, basement, Locomotive.
- There's real material to show (work, collection, a place). Effects without content become a demo reel of
  techniques.

Keep it lower for products people must use daily, regulated industries, or when there's no time to polish:
a half-finished WebGL scene is worse than a confident typographic page.

## The toolbox
- **Particles and fields**: canvas 2D for thousands of points, WebGL (Three.js Points/instancing, or tsParticles
  for simple cases) for tens of thousands with bloom. Give them a job (forming the logo, the product, a map).
- **3D**: Three.js / React Three Fiber, glTF compressed with Draco/Meshopt, KTX2 textures, matcap materials,
  cursor and scroll interaction with physics.
- **Illustration in code**: SVG authored from the brand's geometry, generative forms, kinetic typography,
  dithered 1-bit images (Parse), pictograms set inside type (Locomotive).
- **Shaders**: living gradients (as light, within one hue family), image distortion on hover, noise, grain,
  "water/oil" cursor trails (Lusion).
- **Places**: build the brand's world as an explorable scene when the brand *is* a place (basement's office).

## Rules
- One showpiece per section, each with a narrative role; none repeated (standard.md §3).
- Text always readable over effects: opaque text colours, scrims in the image's own tone, effects paused under
  long text.
- Budget: LCP < 2.5s (poster first), 3D loaded lazily, 60fps on an average laptop, aim for 120Hz.
- Static fallback for reduced motion, low-power devices and missing WebGL that is still beautiful (a designed
  still frame, not a grey box).
- Fashion collections: real photography is the hero. Curate it to one art direction (imagery.md); 3D and
  particles frame it, never replace it.

## Lessons from test runs
- The showpiece takes the frame: on desktop the signature visual fills most of the first viewport. A small
  WebGL tile beside a big title reads as a thumbnail, not a world.
- Dark → light transitions driven by scroll pass through mid-grey, where all text loses contrast: change the
  background and the text colour on separate timings so contrast never drops below AA.
- Sticky full-screen heroes need their own layout for a phone held sideways (844×390), or the title is cut.
- Headless screenshots throttle WebGL and rAF: judge motion in a real browser; capture scroll states
  (`screenshot-matrix.mjs --scroll-states`) to see mid and end states.

## Checklist
- [ ] The signature moment can be described in one sentence and is executed at reference quality.
- [ ] Every effect has a narrative job; variety without repetition.
- [ ] Nothing pops in/out; nothing flickers; no halos; tested in motion at full resolution.
- [ ] Content legible on top of every effect at 1440 and 390.
- [ ] Performance budget met (LCP, frame time measured).
- [ ] Reduced-motion and no-WebGL fallbacks designed.
- [ ] No copied assets, shaders or models from references.
