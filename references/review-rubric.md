# Review rubric

Score every criterion 1–5 on each iteration, from the screenshots (not the code), the vibe-lint report and
the layout-audit report. Write one line of evidence per score. **Exit when the mean is ≥ 4 and no
criterion is below 3**, or after 3 iterations (then deliver and list what's pending).

A 5 means "holds up next to the closest bar reference at the same viewport" (standard.md §5). Don't
give 5s to your own work out of politeness; the user's bar is the twelve sites in references.yaml.

| # | Criterion | 1 | 3 | 5 |
|---|---|---|---|---|
| 1 | **Fidelity to the chosen direction** | Could be any direction; tokens ignored | Recognisably the direction, with drift in some sections | Every section obeys the direction's palette, type, shape and motion principle |
| 2 | **Hierarchy** | Can't tell what matters in 3 s | Main message clear, secondary levels muddled | The 5-second job is done in 3 s; each level is distinct by size, weight or colour |
| 3 | **Typography** (fails at 3 or below if > 6 sizes, any text < 14px, or heading + grey subtitle stacks) | Default font, flat scale, timid weights | Decent pairing, scale ok, some off-scale sizes or loose display setting | Decisive scale (display ≥ 3–5× body), tracking/leading set by size, measure 45–75ch, numbers handled |
| 4 | **Colour** | Clashing hues or accent everywhere; contrast failures | Coherent, but accent overused or neutrals untinted | Neutral ≥ ~90% of screen, one accent with 3–5 roles, all text pairs AA, states harmonised |
| 5 | **Spacing & rhythm** (fails at 3 or below if blocks sit < 64px apart on desktop or lines do the separating) | Same padding everywhere or cramped | Consistent scale, monotonous rhythm | Rhythm by content weight; full width used; pauses where statements need them |
| 6 | **Signature move** | None | Exists, but generic or rough | One clear sentence describes it, it's executed at reference quality and at scale (it owns its frame, not a thumbnail), and it serves the 5-second job |
| 7 | **States & details** | Hover/focus/empty/error missing | Main states present, some rough | All states, long text, pt-BR length, loading, empty, error; favicon/title/meta/OG; ::selection and focus styled |
| 8 | **Responsive** | Desktop squeezed onto mobile | Stacks cleanly, nothing breaks | Recomposed per breakpoint (mobile has its own layout ideas), no overflow at any of the 9 sizes |
| 9 | **Accessibility** | Fails contrast/keyboard | AA mostly, minor gaps | WCAG AA, visible focus, full keyboard path, targets ≥ 44px, reduced-motion version that's dignified |
| 10 | **No anti-patterns** | Several catalogue patterns on screen; vibe-lint errors | vibe-lint clean of errors, a few warnings, one tic visible | vibe-lint 0 errors, warnings justified, nothing from anti-patterns.md on screen |
| 11 | **Alignment & proportion** | layout-audit errors, visible misalignment | No errors, some warnings or optical issues | layout-audit clean; optical alignment checked (icons, numerals, punctuation); weights balanced |
| 12 | **Photo quality** (N/A if no photos) | Placeholders or stock-looking images | Real, decent, inconsistent grade/crop | One art direction across all photos, intentional crops with object-position, credits recorded |
| 13 | **Motion** | None, or fade-up everywhere, or janky | Purposeful but generic curves/durations | Coherent with direction, tied to scroll where it tells something, smooth (measured), nothing pops or flickers |
| 14 | **Palette coherence** | Colours fight | Coherent but bland or too close to a previous project | Built in OKLCH by roles, distinct from recent directions (directions-history.md), every colour has a role |

## Report format

```
Iteration N — mean X.X (min Y on <criterion>)
1 Direction 4 — <evidence>
…
vibe-lint: E errors, W warnings (top: …)
layout-audit: E errors at <widths> (top: …)
Fix list (ordered by impact):
1. …
```

## Blind final review (large deliveries)

For landings, full apps or multi-screen work, the final score comes from a subagent that hasn't seen the
process. Give it only: the contact sheet(s) of the final screenshot matrix, the chosen direction (one
paragraph + tokens), this rubric, standard.md, and the closest bar reference's fold and sheet. Ask it for the
report format above and for the three changes that would raise the lowest scores. Don't send it your own
scores or the conversation.

Self-scores are not evidence: Valhora scored itself 4.0 everywhere and the owner rejected it. The last gate is the
side-by-side with the Ilvo dashboard and the backbone reference (standard.md 36).
