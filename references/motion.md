# Motion

Motion is where AI output looks most generic (fade-up on everything) and where the user's bar is
highest ("scroll always moves something", "120 Hz", "nothing pops, nothing flickers").

## Contents
1. Principles and tokens · 2. Stack and setup · 3. Recipes (when to use / when not) ·
4. Reduced motion · 5. Measuring smoothness

---

## 1. Principles and tokens

- Animate `transform` and `opacity` (and `filter`, `clip-path`, colour sparingly). Never `width`, `height`,
  `top`, `left`, `margin` for animation.
- One house curve, maybe a second. Long-settle out-curves are what the bar uses:

```css
:root {
  --ease-out: cubic-bezier(0.22, 1, 0.36, 1);      /* house curve: Volkhe, the seed project, Parse */
  --ease-in-out: cubic-bezier(0.65, 0, 0.35, 1);   /* for things that travel and arrive */
  --ease-snap: cubic-bezier(0.32, 0.72, 0, 1);     /* Linear: UI panels */
  --dur-1: 120ms;   /* hover colour, press */
  --dur-2: 200ms;   /* small UI: toggles, menus */
  --dur-3: 360ms;   /* panels, cards, tabs */
  --dur-4: 600ms;   /* section reveals */
  --dur-5: 1000ms;  /* hero choreography, word masks (1.05s in the seed project) */
}
```
- UI motion 120–600ms; storytelling can be longer, or tied to scroll (no duration at all).
- Vary rhythm: size and distance set duration; stagger by meaning (title, then lead, then action), not by DOM order.
- Physical over timed when there's interaction: springs, inertia, gravity. A CSS transition throws away the
  gesture's velocity; a spring keeps it.
- Sober direction = few, precise movements. Expressive = choreography, one technique per section.
- **No cross-fades between stacked layers with content.** On a pinned stage, swapping art by fading one out
  while the next fades in leaves both half-visible for as long as the user's scroll sits there: a double
  exposure (skill landing v6, caught only on the user's screen recording). Replace with: a wipe (`clip-path`),
  the next layer sliding over and covering the previous, a horizontal track that moves continuously, or a cut.
  Opacity alone is fine for a single element appearing over empty ground.
- **Masked line swaps** (a band where one line slides out and the next slides in): offset hidden lines by a fixed
  `em` larger than the mask, not by `translateY(110%)` of the line itself, or a two-line mask on phones shows
  the hidden lines. Strike text with `text-decoration: line-through` (one line per wrapped line), never a
  positioned `::after` bar, which lands between lines on phones and reads as an underline.
- **GSAP and CSS variables**: `gsap.set` the start value of a scrubbed `--var` before building the timeline;
  without it, a refresh can leave the variable at its end state.
- **Pinned stages must fit a short screen.** Size pinned content to `100svh` minus the nav on a 740px-tall
  viewport, or it gets cut by its own `overflow: hidden`. Check with `scroll-walk.mjs --size 1440x760`.
- **Show material whole; point with light, not with a lens.** To direct the eye to a detail of a page, dim the rest
  (a spotlight box with a large `box-shadow`) instead of zooming into it; a zoom cuts the page's text at the frame
  edge. Size showcased screenshots so the whole image fits the screen below the nav (a size container:
  `width: min(100cqw, 160cqh)`), and use the phone capture on phones instead of a shrunken desktop one.
- **Nothing that carries text slides in on the scrub.** A caption tied to scroll progress stops half in when the
  person stops scrolling. Scrub the camera; trigger text (captions, band lines) with a class when its moment
  passes and let a CSS transition finish it.
- **No horizontal film strips for showcased pages** on laptop screens: at any stop some page rests half
  off-screen. Stack the pieces vertically, each sized to fit.

## 2. Stack and setup

- **GSAP 3.13+** (all plugins free since 2025: ScrollTrigger, SplitText, Flip, CustomEase, Observer, Draggable, MorphSVG…): `npm i gsap`.
- **Lenis** for smooth scroll when the page is scroll-driven: `npm i lenis`.
- **Motion** (ex Framer Motion) for React component transitions: `npm i motion`, `import { motion } from "motion/react"`.
- No library for small things: CSS transitions + a scroll-progress variable (recipe 3.1).

Run Lenis inside GSAP's ticker so scroll, ScrollTrigger and any WebGL share one frame (two loops put the 3D
one frame behind the DOM and the scroll-drawn line judders, a real bug in the seed project):

```js
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { Flip } from "gsap/Flip";
import { CustomEase } from "gsap/CustomEase";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger, SplitText, Flip, CustomEase);
CustomEase.create("house", "0.22,1,0.36,1");

const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const lenis = reduce ? null : new Lenis({ autoRaf: false, lerp: 0.1 });
if (lenis) {
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));   // also call your WebGL render here
  gsap.ticker.lagSmoothing(0);
}
```

## 3. Recipes

### 3.1 Scroll-progress variable (no library)
**Use:** any scrubbed effect described in CSS (titles that paint as you read, parallax columns, curtains).
**Don't:** for hundreds of elements; batch them.
```js
const els = [...document.querySelectorAll("[data-progress]")];
function tick() {
  const vh = innerHeight;
  for (const el of els) {
    const r = el.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)));  // 0 entering → 1 leaving
    el.style.setProperty("--p", p.toFixed(4));
  }
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
```
```css
/* Words light up as you read (Volkhe, the seed project): split the heading into word spans with --i = index / count */
.paint .w { color: color-mix(in oklch, var(--text-1) calc(clamp(0, (var(--p) * 1.6 - var(--i)) * 8, 1) * 100%), var(--text-3)); }
.col-slow { transform: translate3d(0, calc((0.5 - var(--p)) * 80px), 0); }
```
(Lights words by colour, not with `background-clip: text`, which vibe-lint flags as gradient text. One heading per page at most.)

### 3.2 Line or word reveal from a mask
**Use:** hero and section titles, once. **Don't:** body paragraphs, or every title the same way.
```js
SplitText.create(".reveal", {
  type: "lines,words", mask: "lines", autoSplit: true,
  onSplit: (self) => gsap.from(self.lines, {
    yPercent: 108, duration: 1.05, ease: "house", stagger: 0.06,
    scrollTrigger: { trigger: self.elements[0], start: "top 85%", once: true },
  }),
});
```
Keep the space between words outside the masked span when hand-splitting, or words stick together.

### 3.3 Contained parallax
**Use:** imagery inside a frame (image moves 6–12% inside its mask). **Don't:** text, or whole sections floating.
```js
gsap.utils.toArray(".frame img").forEach((img) =>
  gsap.fromTo(img, { yPercent: -8 }, { yPercent: 8, ease: "none",
    scrollTrigger: { trigger: img.parentElement, scrub: true } }));
```
`.frame { overflow: hidden } .frame img { height: 116%; object-fit: cover }`.

### 3.4 Pinned narrative (steps, manifesto)
**Use:** 3–5 steps that must be read in order; a kinetic manifesto. **Don't:** more than two pinned sections
per page; never let it rest between states.
```js
const steps = gsap.utils.toArray(".step");
const tl = gsap.timeline({ scrollTrigger: {
  trigger: ".steps", start: "top top", end: `+=${steps.length * 90}%`, pin: true, scrub: 0.6,
  snap: { snapTo: 1 / (steps.length - 1), duration: { min: 0.2, max: 0.6 }, ease: "power2.inOut" },
}});
steps.forEach((s, i) => { if (i) tl.from(s, { autoAlpha: 0, yPercent: 30 }, i).to(steps[i - 1], { autoAlpha: 0.15 }, i); });
```
The `snap` is what guarantees each step lands complete. CSS alternative: a 280–320svh section with a
`position: sticky` child driven by `--p`.

### 3.5 Layout transition with Flip
**Use:** filter/sort grids, list ↔ grid toggles, card expanding into a detail. **Don't:** for simple fades.
```js
const state = Flip.getState(".grid .item");
grid.classList.toggle("is-list");            // or reorder / filter the DOM
Flip.from(state, { duration: 0.6, ease: "power3.inOut", stagger: 0.02, absolute: true,
  onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.96 }, { opacity: 1, scale: 1, duration: 0.4 }),
  onLeave: (els) => gsap.to(els, { opacity: 0, scale: 0.96, duration: 0.3 }) });
```
React: Motion's `layout` / `layoutId` props do the same.

### 3.6 Counters
**Use:** a hero number, KPIs on first view. **Don't:** every number on a dashboard (it delays reading).
```js
function count(el, to, { dur = 1.2, fmt = new Intl.NumberFormat(document.documentElement.lang || "pt-BR") } = {}) {
  const o = { v: 0 };
  gsap.to(o, { v: to, duration: dur, ease: "power2.out", onUpdate: () => (el.textContent = fmt.format(Math.round(o.v))),
    scrollTrigger: { trigger: el, start: "top 90%", once: true } });
}
```
Set `font-variant-numeric: tabular-nums` so digits don't jitter; reserve the final width.

### 3.7 Magnetic hover
**Use:** one or two primary actions on expressive pages. **Don't:** nav links, forms, dense UI.
```js
document.querySelectorAll("[data-magnetic]").forEach((el) => {
  const x = gsap.quickTo(el, "x", { duration: 0.5, ease: "power3" }), y = gsap.quickTo(el, "y", { duration: 0.5, ease: "power3" });
  el.addEventListener("pointermove", (e) => { const r = el.getBoundingClientRect();
    x((e.clientX - r.left - r.width / 2) * 0.25); y((e.clientY - r.top - r.height / 2) * 0.25); });
  el.addEventListener("pointerleave", () => { x(0); y(0); });
});
```

### 3.8 Proximity type (letters swell near the cursor)
**Use:** display titles on expressive sites (the user liked it so much it went on every title of the seed project).
**Don't:** body text, or with a non-variable font.
```js
function proximity(h, { radius = 160, from = 560, to = 820 } = {}) {
  const text = h.textContent; h.setAttribute("aria-label", text);
  h.innerHTML = [...text].map((c) => (c === " " ? " " : `<span aria-hidden="true" class="pl">${c}</span>`)).join("");
  const letters = [...h.querySelectorAll(".pl")].map((el) => ({ el, cur: 0 }));
  let mx = -9999, my = -9999;
  addEventListener("pointermove", (e) => { mx = e.clientX; my = e.clientY; }, { passive: true });
  gsap.ticker.add(() => {
    for (const l of letters) {
      const r = l.el.getBoundingClientRect();
      const d = Math.hypot(mx - (r.left + r.width / 2), my - (r.top + r.height / 2));
      const target = Math.max(0, 1 - d / radius);
      l.cur += (target - l.cur) * (target > l.cur ? 0.35 : 0.06);   // fast in, slow out: the letter breathes
      l.el.style.fontVariationSettings = `"wght" ${from + (to - from) * l.cur}`;
    }
  });
}
```
Measure: layout reads per frame are fine for ~60 letters; cache rects on resize/scroll for more.

### 3.9 Scroll-drawn line (the Lusion beam / seed project's ribbon)
**Use:** one continuous 2D stroke that threads sections. **Don't:** multicolour, corners, or 3D.
```js
const path = document.querySelector("#ribbon path");
const len = path.getTotalLength();
gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
gsap.to(path, { strokeDashoffset: 0, ease: "none", scrollTrigger: { trigger: "main", start: "top top", end: "bottom bottom", scrub: 0.5 } });
```
Build the path from straight runs joined by circular arcs tangent to them (smooth loops); a sine envelope makes
cusps. `stroke-linecap: round`. One colour (accent), optionally fading to the text colour.

### 3.10 Page transitions
**Use:** multi-page sites where continuity matters. **Don't:** add a black curtain "loading screen" (vetoed).
```css
@view-transition { navigation: auto; }            /* same-origin MPA, Chrome/Edge/Safari 18+ */
::view-transition-old(root) { animation: 240ms var(--ease-in-out) both fade-out; }
::view-transition-new(root) { animation: 420ms var(--ease-out) both fade-in; }
.hero-img { view-transition-name: hero; }          /* shared element morphs between pages */
```
SPA: `document.startViewTransition(() => updateDOM())`. In Next.js, check the installed version's docs for
React's `<ViewTransition>` (it has shipped behind `experimental.viewTransition`); otherwise use Motion's
`AnimatePresence` around the route.

### 3.11 Springs in React (Motion)
```jsx
<motion.div layout transition={{ type: "spring", stiffness: 380, damping: 32, mass: 0.9 }} />
<motion.button whileTap={{ scale: 0.97 }} whileHover={{ y: -1 }} transition={{ duration: 0.12 }} />
```

## 4. Reduced motion

Every recipe needs a static version that still looks designed, not a broken half-state:
```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important; scroll-behavior: auto !important; }
}
```
```js
gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => { /* all scroll choreography here */ });
```
Pinned sections become normal stacked sections, counters show the final number, WebGL renders one still
frame (or a poster image), Lenis is off. Check with `screenshot-matrix.mjs --reduced`.

## 5. Measuring smoothness

"Looks smooth on my machine" isn't a measurement. In Chrome DevTools Performance, record a scroll and check
long frames; or in the page:
```js
let last = performance.now(), worst = 0, n = 0, sum = 0;
(function f(t) { const d = t - last; last = t; worst = Math.max(worst, d); sum += d; n++; requestAnimationFrame(f); })(last);
setTimeout(() => console.log({ avg: (sum / n).toFixed(2), worst: worst.toFixed(1) }), 5000);
```
Target on a 120 Hz display: average ≈ 8.3 ms, no frame over ~16 ms during scroll. Defects of motion (flicker,
halos, stepping) only show in motion: record the screen and look frame by frame at full resolution.
Headless screenshots can't prove smoothness (rAF and transitions are throttled there).
