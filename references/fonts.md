# Fonts: curated catalogue

Only families that serious brands and publications actually use. Licences change: check the source
link before shipping and say which licence applies in the delivery. Where a reference uses a proprietary
face, pick the closest licensable alternative and say so.

**AI-default faces** (Inter, Roboto, Open Sans, Poppins, Montserrat, Lato, Nunito, system-ui as the brand
face): only with a written reason in the direction (e.g. "Inter because it's the product UI font"), marked
in code with `/* tasteful-allow: ai-default-font <reason> */`. Also overused in AI "creative" output and
best avoided unless the direction demands them: Space Grotesk, Space Mono, Syne, Clash Display, Playfair
Display, DM Serif Display as a hero face.

**Source: only fonts in Figma's built-in list (the Google Fonts catalogue).** The user wants every font to be
available in Figma. Fontshare, Pangram Pangram and foundry faces (Satoshi, General Sans, Switzer, Cabinet Grotesk,
Gambetta, Söhne, Aeonik…) are out unless the user brings them. Check a family on fonts.google.com before using it.

**Also banned by the user: Archivo (wide/expanded) and Bricolage Grotesque** (2026-11-21, after seeing them on
the hero). Approved for the skill's landing: **Funnel Display + Funnel Sans** (Google Fonts).

**Banned by the user: Cabinet Grotesk** ("também é horrível") and, by extension, the heavy, tight, quirky
"startup grotesk" display style it stands for (Cabinet Grotesk, Clash Display, Clash Grotesk, Satoshi Black,
General Sans Bold as display). Don't propose them again.

**Banned by the user: monospaced faces as display or text.** Martian Mono was rejected outright ("essa é muito
ruim") on the skill's own landing. The ban covers every monospaced or mono-derived face set as a headline, a
lead, a button or running text: Martian Mono, Space Mono, JetBrains Mono, IBM Plex Mono, Geist Mono, DM Mono,
Roboto Mono, Fira Code/Mono, Source Code Pro, Courier/Courier Prime, Major Mono Display, Syne Mono, Azeret Mono,
Red Hat Mono, Commit Mono, Berkeley Mono, and pixel/bitmap faces used for text. Mono is allowed only for actual
code, commands and data tables. (Parse uses a mono body; that part of the reference is not borrowed.)
`vibe-lint` fails on `mono-display`.

**Tasteful-AI defaults** (convergence.md): Instrument Serif, Instrument Sans, Newsreader, Fraunces, Gambetta,
Switzer as a beige-and-serif pair. They are good faces, but the model now picks them by reflex (the Instrument
family appeared in 5 of 8 test runs). Use them only when the direction's reason is written down, and never make
"editorial serif display + small grotesk" the default: 7 of the 11 bar sites use a sans display.

## Contents
1. Interface / text sans · 2. Editorial serif · 3. Mono · 4. Contained display · 5. Pairings that work ·
6. What the bar sites use and the licensable stand-in · 7. Loading and fallback recipe

Licence keys: **OFL** = SIL Open Font License (free, commercial ok, self-host ok) · **Fontshare** = ITF Free
Font License (free for commercial use, self-host ok, from fontshare.com) · **Paid** = desktop/web licence
from the foundry · **PP free-personal** = Pangram Pangram, free to try, commercial web use needs a licence.

## 1. Interface / text sans

| Family | Character | Use for | Licence / source |
|---|---|---|---|
| **Geist** | Swiss, precise, neutral-cool | Product UI, dev tools, dashboards (basement uses it at display sizes, 600, −0.04em) | OFL · vercel.com/font, Google Fonts, npm `geist` |
| **Instrument Sans** | Grotesque with width axis, slightly warm | Landings, editorial UI | OFL · Google Fonts |
| ~~General Sans~~ | not in Figma's list | — | Fontshare (out) |
| ~~Satoshi~~ | not in Figma's list | — | Fontshare (out) |
| ~~Switzer~~ | not in Figma's list | — | Fontshare (out) |
| **IBM Plex Sans** | Engineered, humanist details | B2B, data, docs; big family incl. Condensed | OFL · Google Fonts |
| ~~Bricolage Grotesque~~ | **banned by the user (2026-11-21)** | — | — |
| **Schibsted Grotesk** | Editorial grotesk, newsy | Media, editorial UI | OFL · Google Fonts |
| **Hanken Grotesk** | Neutral, wide weight range | Apps where Inter would be the reflex | OFL · Google Fonts |
| **Fustat** | Geometric, open | Brand landings (Volkhe) | OFL · Google Fonts |
| **Funnel Sans / Funnel Display** | Contemporary with quirks at display; **approved by the user** | Product marketing, brand sites | OFL · Google Fonts |
| Söhne, Untitled Sans | The "quietly expensive" grotesks | When the client can buy | Paid · klim.co.nz |
| Suisse Int'l, Aeonik, Graphik, Plain, ABC Diatype, GT America, Neue Haas Grotesk | Used by Aesop, Lusion, DNA, Pentagram… | When the client can buy | Paid · swisstypefaces.com, cotypefoundry.com, commercialtype.com, optimo.ch, abcdinamo.com, grillitype.com |
| Neue Montreal, PP Mori | Pangram favourites | Trials only without a licence | PP free-personal · pangrampangram.com |

## 2. Editorial serif

| Family | Character | Use for | Licence |
|---|---|---|---|
| **Newsreader** | News text serif with optical sizes | Blogs, long reading, headings with opsz | OFL · Google Fonts |
| **Source Serif 4** | Transitional, opsz 8–60 | Long reading, docs | OFL · Google Fonts |
| **Fraunces** | "Old-style soft" with SOFT/WONK axes | Warm brands, food, culture; display only at high opsz | OFL · Google Fonts |
| **Instrument Serif** | Condensed display serif, one weight + italic | Display headlines only (≥ 32px) | OFL · Google Fonts |
| **Literata** | Book serif, calm | E-readers, long-form | OFL · Google Fonts |
| **EB Garamond** | Classical Garamond | Literary, heritage | OFL · Google Fonts |
| **Cormorant Garamond** | High-contrast display Garamond | Voice lines ≥ 40px only (Volkhe); too thin for text | OFL · Google Fonts |
| **Gambetta / Erode / Sentient / Zodiak** | Contemporary serifs, different temperatures | Brand display + text | Fontshare |
| Tiempos (Headline/Text/Fine), Domaine, Canela, GT Sectra, Freight | Mercury uses Tiempos; luxury/editorial standard | When the client can buy | Paid · klim.co.nz, commercialtype.com, grillitype.com |

Lesson from the user: "the ugly font kills the brand", and the problem was the *cut*, not the family
(a Bodoni text cut at display size: heavy, low contrast). Use display cuts / high optical size for big type.

## 3. Mono

| Family | Character | Use for | Licence |
|---|---|---|---|
| **JetBrains Mono** | Tall x-height, coding | Code, data, technical body (Parse) | OFL |
| **Geist Mono** | Pairs with Geist | Metadata, tags, code | OFL |
| **IBM Plex Mono** | Pairs with Plex | Data tables, docs | OFL |
| **Commit Mono** | Neutral, very readable | Code blocks | OFL · commitmono.com |
| **Martian Mono** | Wide, with width axis | Display-ish technical labels | OFL |
| Berkeley Mono | Linear's metadata face | When the client can buy | Paid · usgraphics.com |

## 4. Contained display (character without being a gimmick)

| Family | Use | Licence |
|---|---|---|
| ~~Bricolage Grotesque~~ | banned by the user | — |
| **Instrument Serif** | Elegant condensed headlines | OFL |
| **Fraunces** (opsz 144, SOFT 50) | Warm, literary display | OFL |
| ~~Cabinet Grotesk~~ | **banned by the user** | — |
| **Big Shoulders Display** | Condensed industrial, posters | OFL |
| **Unbounded** | Wide, round, for tech/culture with care | OFL |
| PP Mondwest / PP Neue Bit (Parse) | Pixel serif + bitmap: one strong bet | PP free-personal; buy for commercial use |
| PP Locomotive New (Locomotive) | Custom; stand-in: Instrument Serif or Big Shoulders | — |

## 5. Pairings that work

| Direction | Display | Text | Mono |
|---|---|---|---|
| Quiet precision (Linear-like) | Geist 600, −0.03em | Geist 400 | Geist Mono |
| Editorial calm (Aesop/Mercury-like) | Newsreader or Fraunces (high opsz) | Instrument Sans or Switzer | — |
| Institutional night (DNA-like) | Gambetta or Newsreader Light | Switzer Light/Regular | — |
| Brand with personality (the seed project) | Bricolage Grotesque (wdth 86, opsz 96) | Geist | — |
| Technical manual (Parse-like) | Funnel Display | Funnel Sans | JetBrains Mono for code only |
| Poster typography (Locomotive-like) | Instrument Serif or Big Shoulders at 100px+ | Instrument Sans | — |
| Product warm (fintech for people) | General Sans 600 | General Sans 400 | IBM Plex Mono for numbers |
| Long reading blog | Newsreader (headings, opsz) | Source Serif 4 or Newsreader text | JetBrains Mono for code |

## 6. Bar sites: what they use → licensable stand-in

| Site | Faces | Stand-in when unlicensed |
|---|---|---|
| Linear | Inter Variable (custom weights 510/590) + Berkeley Mono | Geist + Geist Mono |
| Lusion | Aeonik | General Sans or Satoshi |
| DNA Capital | BW Darius Light + Graphik | Gambetta Light / Newsreader + Switzer |
| Volkhe | Fustat + Cormorant Garamond | (both OFL) |
| Parse | PP Mondwest + JetBrains Mono + PP Neue Bit | Instrument Serif + JetBrains Mono (or buy PP) |
| Raycast | Inter + Geist Mono | Geist + Geist Mono |
| Mercury | Arcadia (custom) + Tiempos | Switzer + Newsreader |
| Pentagram | Plain | Switzer or Geist |
| Locomotive | PP Locomotive New + Helvetica Now Display | Instrument Serif + Instrument Sans |
| basement | Geist + Geist Mono | (OFL) |
| Aesop | Suisse Int'l + Zapf Humanist | Switzer + Fraunces (opsz high, SOFT 100) or EB Garamond |

To identify fonts on any site: `extract-tokens.mjs` lists `document.fonts` and the font files downloaded
(file names usually carry the family and cut). Then look the family up at the foundry for licence terms.

## 7. Loading and fallback recipe

```css
@font-face {
  font-family: "Geist";
  src: url("/fonts/Geist-Variable.woff2") format("woff2-variations");
  font-weight: 100 900;
  font-display: swap;
  unicode-range: U+0000-00FF, U+0100-017F, U+2000-206F, U+20AC, U+2122; /* latin + latin-ext + punctuation */
}
/* Metric-matched fallback so the swap doesn't shift layout. Tune the numbers per face. */
@font-face {
  font-family: "Geist Fallback";
  src: local("Arial");
  size-adjust: 104%;
  ascent-override: 92%;
  descent-override: 22%;
  line-gap-override: 0%;
}
:root { --font-sans: "Geist", "Geist Fallback", ui-sans-serif, system-ui, sans-serif; }
```

```html
<link rel="preload" href="/fonts/Geist-Variable.woff2" as="font" type="font/woff2" crossorigin>
```

Next.js: `next/font/local` (or `next/font/google` for OFL faces) computes the fallback metrics automatically;
pass `variable: "--font-sans"` and only the weights/axes you use. Fontshare faces: download the WOFF2 from
fontshare.com and self-host. If you use their CSS API, request **one family per URL**: a single URL with two
`f[]=` families has returned the wrong faces.
