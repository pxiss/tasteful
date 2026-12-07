# Convergence: what the model does by default, with or without taste instructions

Read before phase 4 (directions) and again in review. These are not the old AI tics (purple gradients, emoji);
those are covered in anti-patterns.md. These are the *new* defaults the model falls into when asked to be
tasteful. They were measured on the 2026-11 test runs: the same prompt run with and without this skill produced
the same page, and across 8 runs with the skill almost everything converged on one look.

If your direction matches more than two items below, it isn't a direction; it's the default. Change it.

## The look

| Default (seen in the runs) | Evidence | What the bar does instead |
|---|---|---|
| **Warm beige / cream paper background** (#f6f0e6, #fff9f0, #eae6db…) | 7 of 8 skill runs and most baselines | Bar bases: pure or cool white (Pentagram, Locomotive, Parse #fcfcfc, Lusion #f4f4fc), near-black (Linear, Raycast, basement, Mercury, DNA), or the brand's own colour as ground (Volkhe's wine). Only Aesop is cream, because the product is literally amber glass on paper. |
| **Editorial serif display + small grotesk body** (Instrument Serif, Newsreader, Fraunces, Gambetta with Instrument Sans, Switzer, Geist) | Instrument family in 5 of 8 skill runs | 7 of 11 bar sites use a **sans** display (Linear, Raycast, Mercury, Lusion, basement, Pentagram, Volkhe). Serif display only where it's the identity (DNA's Darius, Locomotive, Parse's pixel serif). |
| **Monospaced headlines** for anything "developer" (Martian Mono, Space Mono, JetBrains Mono as display) | the skill's own landing used Martian Mono; the user called it "muito ruim" | Banned. A proportional display face with character (fonts.md); mono only for code. |
| **Saturated accent at full volume** (ultramarine #2148ee, apricot, sun yellow) | three palettes shown to the user on 2026-11-21, all rejected as AI-saturated | Accent C ≤ 0.15, used for a few marks only |
| **Grey or off-white secondary text** | every run | One text colour; hierarchy by size and weight |
| **One muted accent** (petrol green, cobalt, oxide) on beige | every run | Accent chosen from the brand and allowed to be loud when it's the identity (Raycast red field, Linear lime, Lusion ultramarine). |
| **Small grey text everywhere** (12–14px paragraphs, captions, notes) next to a huge headline | sizes 12/14 in use on both landings | Body 16–20px; few words, bigger. |
| **Fashion = editorial serif on black or cream, grayscale photos** (Peso do Ar, ODRIM, VÃO: a didone or high-contrast serif set huge, often italic; ivory or near-black ground; black-and-white editorial photos) | the fashion launch, 1 run without the skill and 2 with it, 2026-11: the owner could not tell them apart | Fashion bar sites differ by brand, not by genre: colour grounds, sans or grotesk display, product photographed in colour, an interaction that is the collection's idea. Treat "fashion" as a reason to leave the serif, not to reach for it. |
| **Separator lines** (hairline under the header, above KPI rows, between sections, between list items and table rows) | 13 of 14 runs had them | Vetoed by the user. Space, surface steps and scale. Lines that connect (timeline threads) are fine. |

## The structure

| Default | What to do |
|---|---|
| Hero = headline left + rounded product card with shadow on the right | One dominant visual at scale (landing.md §2) |
| Sections = problem → 3 steps → simulator → feature list → pricing cards → FAQ accordion → CTA band → footer | Each section a different form chosen by the belief it earns (landing.md §3) |
| Every section "title left, paragraph right" | Vary the form: full-bleed visual, huge statement, live demo, gallery, object, sentence |
| Two-tone heading on every title | Once per page |
| No imagery at all, only cards and bar charts | A visual world through the page (landing.md §4) |
| Login / sign-up as a split screen: big title or image left, fields right | One column at screen scale, a fill-in sentence, the product behind the form, or a brand-colour ground (app-system.md) |
| Small grey links and notes parked in the screen's corners | Real actions at text size, in the flow |
| A "simulator" or calculator by reflex | Only when the calculation *is* the product's proof |

## The content

| Default | What to do |
|---|---|
| The first product concept the model thinks of (both runs invented the same "fixed salary on day 5" app, same price, same FAQ questions) | Write the obvious concept down and discard it; pick among three non-obvious angles (landing.md §1) |
| Generic dictionary names (Prumo, Folga, Trama) | Coined, specific names (standard.md rule 13) |
| Copy built on the same rhythm: claim, then grey qualifier | Vary; let some sections be just an image and a line |

## How to use this file

- In phase 4, write each direction's base colour, display face and hero form, and check them against the
  tables. At least one of the 2–3 directions must use a dark or brand-colour ground, and at most one may use a
  serif display.
- In phase 6, add a line to the review: "Convergence: N defaults present" and fix them like anti-patterns.
- `vibe-lint` warns on the measurable ones: `warm-paper-default`, `tasteful-default-font`, `separator-lines`,
  `tiny-text`.
