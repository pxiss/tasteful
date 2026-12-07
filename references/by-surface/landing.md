# Landing pages

**Main job:** make one specific person believe one specific thing in 5 seconds, then earn the scroll
with proof until they act.

Read `references/convergence.md` first: the freelancer-finance test produced the *same* page with and without
this skill (same product idea, same beige + serif look, same hero card, same section list). Landings are where
the model's defaults are strongest, so this guide is mostly about leaving them.

## 0. First look
Read `references/first-look.md` before anything: classify (a visual product → creative landing), write the borrow
table from the references' screenshots, and audit your screenshots against the user's named defects before
showing them. Landings get smooth scroll (Lenis) and slow reveals by default.

## 1. Concept before layout

1. Write the obvious concept the model would produce (for a freelancer finance app it was "fixed salary on day
   5, every Pix split into tax / reserve / salary, a 6-month simulator, R$ 24/month, FAQ"). That one is banned.
2. Write three other angles that are true to the product but not obvious: a metaphor, a character, a moment of
   the user's life, a provocation, a tool shown working. Pick the strongest; say why in one line.
3. Write the 5-second job and the signature move (one sentence each) for that angle.

## 2. The hero (measured on the bar)

- **One dominant visual at scale.** On every bar landing the hero visual is the biggest thing on screen:
  Mercury's photograph (100% of the fold), basement's 3D room (100%), Raycast's red field (~80%), Lusion's stage
  (~65%), DNA's particle ribbon (~50%, bleeding off the edge), Linear's product window (full content width,
  bleeding under the fold). Target ≥ 50% of the first viewport.
- **Not a floating card.** A rounded product card with a shadow sitting to the right of the headline is the
  "mockup beside the hero" the user vetoed, even when the card is real HTML. Show the product at full width,
  cropped by the viewport, inside a scene, or as the background of the type.
- **Headline set big and few words** (bar: 52–144px). The second sentence in grey at the same size is allowed once
  per page, not as a formula for every heading.
- **One action.** A second path is a text link with a reason, or nothing.

## 3. Sections: each one a different form

The banned sequence: problem paragraph → how it works in 3 steps → simulator → feature list → pricing cards →
FAQ accordion → closing CTA band → footer. Both test pages followed it exactly. Also banned as a repeated motif:
"title on the left, paragraph on the right" for every section.

Pick forms from what proves each belief, and never use the same form twice:

| Belief to earn | Forms that prove it (with a bar example) |
|---|---|
| "This is for me" | A scene of the user's world (Mercury's photograph), an object that stands for their problem (Volkhe) |
| "It actually works" | The product running live at scale (Linear), a side-by-side demo (Parse), a real output |
| "It's different" | A manifesto line set huge, a before/after rewrite (Volkhe), a provocation with proof |
| "It's worth it" | One concrete number with source, a calculator embedded in a sentence *only if* the math is the product |
| "It's safe" | Named people, real logos with permission, a plain-language guarantee next to the action |

FAQ and pricing are optional. When present they are designed, not defaulted: questions as large typographic
lines that open in place (no lines, no "+" icons in a column), prices inside a sentence or a single offer.

## 4. Imagery and world

A landing with zero imagery and only cards and bars reads as a template (both test pages had none). Every
landing needs a visual world: art-directed photography of the user's real situation (imagery.md), the product at
scale, symbolic objects (Volkhe), 3D or particles with a role (Lusion, DNA), or a strong typographic system
(Locomotive, Parse). Pick one as the backbone and use it in most sections.

## 5. Scale and type

- Secondary text is never microscopic beside a giant headline: body 17–20px on landings, captions ≥ 14px. Both test
  pages were full of 12–14px grey paragraphs. Fewer words, bigger.
- Few sizes (bar: Pentagram uses five). Let the scale jump: statement → body, nothing in between that whispers.

## 6. Checklist
- [ ] The concept is not the obvious one (step 1 written down).
- [ ] Hero visual ≥ 50% of the first viewport at 1440, not a floating card.
- [ ] No section repeats another's form; the banned sequence isn't there.
- [ ] A visual world (photos, product at scale, objects, 3D or type system) runs through the page.
- [ ] Base colour and fonts are not the convergence defaults (convergence.md) unless the brand demands them.
- [ ] No separator lines (not between blocks, not between list items); no FAQ with plus icons in a column; no pricing card grid by reflex.
- [ ] Body ≥ 17px; no paragraph under 14px.
- [ ] Proof is concrete; one primary action; full width used.
- [ ] Favicon, title, meta description, designed OG image (1200×630).
- [ ] Copy passes copy.md; no em dashes.
