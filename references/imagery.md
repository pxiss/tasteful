# Imagery

Bar sites use only first-party imagery: real product, own work, own art-directed photography, own 3D.
When the product has no imagery of its own yet, licensed real photography curated to one art direction
is the next best thing. Grey boxes, generic AI illustration and stock that looks like stock are out.

Where photos don't belong (dense dashboards, internal systems), don't force them.

## 1. Decide what the image must say

Before searching, write one line per image slot: *what it shows, why it's there, which mood*. "Hero: hands
packing an order on a wooden table, morning light, warm, shallow depth of field: says 'small business, real
work'." Volkhe's trick is worth knowing: turn abstract services into a photographed symbolic object
(magnifier = reading the audience, envelope = word of mouth, wax seal = belonging).

## 2. Find

```bash
node scripts/find-photos.mjs "hands packing order wooden table" --count 16 --orientation landscape
# open assets/photos/_candidates/contact.html (or make a sheet), choose, then:
node scripts/find-photos.mjs --pick unsplash-abc123,pexels-456 --dest assets/photos
```
Keys: `UNSPLASH_ACCESS_KEY`, `PEXELS_API_KEY`, `PIXABAY_API_KEY` (ask the user if none are set; without them
the script uses Openverse, whose quality varies). Search in English with concrete nouns + light + setting;
add a colour or orientation filter to keep the set coherent.

## 3. Curate (all images must look like one shoot)

Check across the whole set, side by side on one contact sheet:
- **Light** (direction, hardness), **temperature** (warm/cool), **saturation** and **contrast** match.
- **Framing** language is consistent (all close details, or all wide environments, or a deliberate rhythm).
- **Grain/sharpness** match; no mix of phone snapshot and studio render.
- Colours sit inside the palette (the accent may appear in the image; competing saturated hues shouldn't).
- Reject: embedded text, third-party logos, watermarks, staged stock poses (thumbs up, handshake at laptop,
  pointing at screens), public figures, anything taken from a reference site, AI-looking images.

If one image breaks the set, replace it; don't "fix" it with a filter on the whole page.

## 4. Treat

- **Crop with intent**: choose the focal point and set `object-position` (e.g. `object-position: 35% 40%`),
  don't rely on a centred `object-cover`. Recompose for mobile with `<picture>` and a different crop when the
  subject would be lost.
- **One grade** if needed (a subtle LUT in an editor before export) rather than CSS filters at runtime.
- **Formats**: AVIF with WebP fallback, widths 640/960/1280/1920/2560, quality ~60 (AVIF) / ~75 (WebP).
  With sharp: `sharp(in).resize(1920).avif({ quality: 60 }).toFile(out)`; with `squoosh-cli` or `next/image`
  when the stack has it.
- **Markup**:
```html
<picture>
  <source type="image/avif" srcset="/img/hero-1280.avif 1280w, /img/hero-1920.avif 1920w, /img/hero-2560.avif 2560w" sizes="100vw">
  <source type="image/webp" srcset="/img/hero-1280.webp 1280w, /img/hero-1920.webp 1920w, /img/hero-2560.webp 2560w" sizes="100vw">
  <img src="/img/hero-1920.jpg" width="1920" height="1080" alt="Hands packing an order on a wooden table"
       style="object-position: 40% 45%" fetchpriority="high" decoding="async">
</picture>
```
  Above the fold: `fetchpriority="high"`, no lazy. Below: `loading="lazy" decoding="async"`. Always width and
  height (prevents layout shift).
- **Alt text** says what the image shows in context; decorative images get `alt=""`.

## 5. Credit and licence

`--pick` appends to `assets/photos/CREDITS.md` (file, author, source, licence). CC BY images need visible
attribution on the page (a credits line in the footer or a credits page). Unsplash/Pexels/Pixabay licences
don't require attribution but crediting is good practice and the record protects the client.

## 6. Beyond photos

- **Real product UI rebuilt in HTML** (Linear, Mercury, Raycast) beats screenshots: crisp at any DPR, animatable,
  real data. Add a contact shadow and a little grain when it sits in a scene.
- **3D / renders** (Mercury's clay objects, Lusion): see webgl.md and creative-artistic.md.
- **Illustration in code** (SVG built from the brand's geometry, dithered 1-bit art like Parse): only when it's
  authored for this brand, never clip art.
- `grep -rE "picsum|placehold|unsplash.it|via.placeholder"` before delivery; vibe-lint fails on them.
