# Data visualisation, dashboards and BI

If the `dataviz` skill is available in the environment, load it too and follow its colour formula and
validator; this file adds the product-level structure and the anti-autopilot rules.

## 1. Chart by question

| Question | Chart | Avoid |
|---|---|---|
| Compare categories | Horizontal bars (sorted), dot plot | 3D bars, unsorted bars |
| Trend over time | Line (≤ 5 series), area for one cumulative series | Pie over time, stacked lines |
| Part of a whole | Stacked bar (100%), treemap for many parts; pie/donut only for 2–3 parts | Pie with 8 slices |
| Distribution | Histogram, box/violin, strip plot | Averages without spread |
| Correlation | Scatter (with trend line if honest) | Dual-axis lines |
| Geography | Choropleth with a sequential scale, symbol map for counts | Choropleth of raw counts |
| Flow / funnel | Funnel bars with conversion %, Sankey for multi-step | Funnel as trapezoid art |
| Single value now | Big number + delta + sparkline | Gauge dial |
| Schedule / capacity | Gantt / heat calendar | — |

## 2. Libraries

| Need | Library |
|---|---|
| React, standard charts, good defaults to restyle | **Recharts** |
| React, authored charts, full control | **visx** (D3 primitives as components) |
| Heavy BI: many points, zoom, brush, big datasets, maps | **Apache ECharts** (canvas/WebGL, `echarts-for-react`) |
| One-of-a-kind visual | **D3** |
| Quick exploration | **Observable Plot** |
| Tables (sort, filter, group, virtualise) | **TanStack Table** + TanStack Virtual |

Restyle every library to the tokens: fonts, colours, grid, tooltip. Library defaults are an anti-pattern.

## 3. Aesthetics

- Categorical palette derived from tokens (color.md §6); highlight one series in the accent, others in greys.
- Axis and tick labels ≥ 14px in the secondary text colour; annotations on the chart ≥ 14px in the text colour,
  never tiny grey notes.
- Grid: none by default; if values must be read off the chart, faint horizontal gridlines in a surface tone (data aid, not a separator). Axes: no box, tick labels in `--text-3` at 12–13px.
- **Direct labels** at line ends instead of a legend whenever ≤ 5 series.
- `font-variant-numeric: tabular-nums`; right-align numbers in tables; consistent decimals per column.
- Tables without row lines (separator lines are vetoed): row height ≥ 48px, alignment, rhythm and a hover tint.
- Format numbers for the locale (`Intl.NumberFormat("pt-BR", { notation: "compact" })` → "1,2 mil").
- Annotate the moment that matters ("Black Friday", "price change") on the chart itself.

## 4. BI structure

1. **The one number first**: the KPI that answers the page's question, biggest, with delta vs the previous
   period (and vs target), and a one-line reason when known ("+12% vs Oct, driven by winter coats").
2. **Context next**: 2–4 secondary metrics, visibly smaller. Not four identical cards.
3. **Breakdown**: the chart that explains the KPI (by channel, region, category), then the detailed table.
4. **Filters**: global (period with compare-to, segment) in a sticky bar; per-chart filters only where they
   change the question. Show active filters as removable chips; persist them in the URL.
5. **Drill-down**: click a bar/row → filtered view or side panel with the detail; breadcrumb to go back.
6. **Tooltips** that add information (value, share, delta, comparison period), not repeat the axis.
7. **Export**: CSV of the current view, PNG of a chart; "copy link to this view".

## 5. States

- Loading: skeleton in the shape of the chart (axis lines + faint bars), not a spinner on white.
- Empty: say why and what to do ("No orders in this period. Try last 30 days."), with the action.
- Error: what failed, retry, and keep the last good data visible when possible.
- Partial data: mark incomplete periods (dashed line for the current, incomplete day/week).

## 6. Realistic demo data

Never perfect curves or round numbers. Generate with trend + seasonality + noise + events:
```js
function series({ days = 180, base = 1200, trend = 0.0015, weekly = [0.78, 0.92, 0.97, 1, 1.06, 1.24, 1.1], noise = 0.08, events = {} }) {
  const out = [];
  const start = new Date(Date.now() - days * 864e5);
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);   // deterministic
  for (let i = 0; i < days; i++) {
    const d = new Date(start.getTime() + i * 864e5);
    const gauss = Math.sqrt(-2 * Math.log(rnd())) * Math.cos(2 * Math.PI * rnd());
    let v = base * (1 + trend * i) * weekly[d.getDay()] * (1 + noise * gauss);
    const key = d.toISOString().slice(0, 10);
    if (events[key]) v *= events[key];
    out.push({ date: key, value: Math.round(v) });
  }
  return out;
}
// series({ events: { "2026-11-27": 2.6, "2026-11-28": 1.9 } })   // Black Friday spike
```
Use domain-true categories (real product types, real Brazilian cities/regions, real carrier names when
public), uneven shares, and a couple of outliers.

## 7. Dashboard layout notes

- Not crowded: ≥ 64px between blocks, ≥ 16px inside, table rows ≥ 48px. Hierarchy comes from size and position, not
  from boxes or lines. When it doesn't fit, show fewer charts per screen (the user rejected a packed BI page).
- 12-column grid, 16–24px gaps; charts align to the same baseline and left edge (layout-audit checks).
- Sticky filter bar; content scrolls under it. Sidebar navigation collapses to icons with labels on hover.
- Dark and light both designed; charts re-derive colours per theme.
