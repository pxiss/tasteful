# Dashboards

**Main job:** answer "how are we doing and why" for one role, in under 10 seconds, every day, without
fatigue. Read dataviz.md for charts, BI structure, states and demo data.

## Typical mistakes
- Four identical KPI cards + a line chart + a table, no hierarchy.
- Boxes around every widget; the page becomes a grid of grey rectangles.
- Library default colours, legends, gridlines and tooltips.
- Numbers not aligned (proportional digits, left-aligned columns, mixed decimals).
- Filters that reset on reload; no compare-to period.
- Empty, loading and error states missing or generic.

## Uncommon patterns worth testing
- A headline sentence that states the answer ("Revenue is up 12% vs October, driven by winter coats in the
  South"), with the chart below as evidence.
- The main KPI as a big number with an inline sparkline and the delta set in words.
- Small multiples instead of one tangled multi-series chart.
- Table rows with inline bars (bar-in-cell) for quick comparison.
- Side panel drill-down that keeps the overview visible.
- Calm density: fewer modules per screen, ≥ 64px between them, table rows ≥ 48px, no heading + grey subtitle
  stacks, ≤ 6 font sizes including chart labels, nothing under 14px.

## Lessons from the user's review (logistics BI test)
Rejected traits: smaller grey subtitle under every block heading; 7+ font sizes; crowded modules with lines
between them; tiny grey footnotes and chart notes. See standard.md rules 15–18.

## What the approved dashboard did (Ilvo, clothing-store sales, 2026-11-21)
The user called it "excelente… parece feito por um designer de verdade que caprichou muito", the level expected
of this skill. Repeat the process, not the look:
1. **A reading of the business before any pixel**: who opens it, when, and the one question ("how are we doing
   this month, and why?"). Coined brand, three named stores plus online, today's date as the default period.
2. **The answer is the hero**: one sentence at 64px ("In November, all stores sold R$ 1.40m, 15% above
   October, driven by online") whose underlined words are the filters. That single move replaced the KPI card
   row, the filter bar and the page subtitle. The quieter half of the sentence is a legible second tone at the
   same size.
3. **The proof directly under it at full width**: the daily chart against the comparison period, events
   annotated on the drawing, labels at the line ends instead of a legend box.
4. **Then a few modules, each a different form**: three smaller numbers, stores as sorted bars (the driver in
   the accent), categories as a table with in-cell bars, a size × category grid, best sellers with stock cover.
   Click anything to filter the page.
5. **Discipline**: one family, five sizes, nothing under 14px, no boxes, borders or separator lines, the accent
   in five named roles only (≈ 2% of pixels), neutral ramp for the heatmap with the accent only where action is
   needed.
6. **Realistic data**: seeded, with store trends, retail seasonality, weekday patterns, noise and incidents.
7. **Every state**: skeleton, refetch dimming, empty (a store not open yet), error with last good data, drawer,
   toasts, keyboard on the chart, light and dark.
8. **Three review iterations and a side-by-side with Linear** before delivery.

## Checklist
- [ ] The one number first, biggest, with delta and comparison period.
- [ ] Every chart answers a stated question; chart type chosen by question.
- [ ] Global filters sticky, persisted in the URL, active filters visible as chips.
- [ ] Drill-down from charts/rows; breadcrumb back.
- [ ] `tabular-nums`, right-aligned numbers, locale formatting, consistent decimals.
- [ ] Skeletons in the chart's shape; empty and error states with actions.
- [ ] Realistic demo data (seasonality, noise, events), never perfect curves.
- [ ] Works at 1280 and 1440 without horizontal scroll; tables scroll inside their container on mobile.
- [ ] Dark and light themes both designed.
