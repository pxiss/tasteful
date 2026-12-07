#!/usr/bin/env node
// palette.mjs — role-based palette in OKLCH with WCAG contrast validation.
//
//   node scripts/palette.mjs --accent "#DEF101" [--mode dark|light|both] [--temp neutral|warm|cool|<hue>]
//   node scripts/palette.mjs --hue 118 --accent-chroma 0.21 --accent-l 0.9 [--neutral-chroma 0.01]
//   node scripts/palette.mjs ... --css          # print only CSS custom properties
//   node scripts/palette.mjs ... --json
//   node scripts/palette.mjs --check tokens.css # contrast report for an existing token file
//
// Neutrals are tinted toward the brand hue (or the --temp hue), the accent keeps its hue and the
// semantic states (success/warning/danger/info) use fixed hues with chroma and lightness matched to
// the accent. Every text/background pair is checked against WCAG AA; failures are reported and the
// script exits 1.
import { readFileSync } from 'node:fs';
import { parseArgs } from './lib/browser.mjs';
import { parseColor, rgbToOklch, oklchToRgb, toHex, fmtOklch, contrast, over } from './lib/color.mjs';

const args = parseArgs();

if (args.check) {
  const css = readFileSync(args.check, 'utf8');
  const vars = {};
  for (const m of css.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) vars[m[1]] = m[2].trim();
  const resolve = (v, depth = 0) => {
    const m = v && v.match(/^var\((--[\w-]+)\)$/);
    return m && depth < 5 ? resolve(vars[m[1]], depth + 1) : v;
  };
  const colors = Object.fromEntries(Object.entries(vars).map(([k, v]) => [k, parseColor(resolve(v))]).filter(([, c]) => c));
  const isText = (k) => /(text|fg|ink|foreground|muted|label|heading)/i.test(k) && !/(bg|background|surface)/i.test(k);
  const isBg = (k) => /(bg|background|surface|canvas|paper|card|panel|base)/i.test(k);
  const texts = Object.keys(colors).filter(isText), bgs = Object.keys(colors).filter(isBg);
  let fails = 0;
  console.log(`# contrast check: ${args.check}\n\n${texts.length} text tokens × ${bgs.length} background tokens\n`);
  for (const b of bgs)
    for (const t of texts) {
      const bg = colors[b].a < 1 ? over(colors[b], { r: 255, g: 255, b: 255 }) : colors[b];
      const ratio = contrast(over(colors[t], bg), bg);
      const ok = ratio >= 4.5 ? 'AA' : ratio >= 3 ? 'AA-large' : 'FAIL';
      if (ok === 'FAIL') fails++;
      console.log(`${ok.padEnd(8)} ${ratio.toFixed(2).padStart(5)}  ${t} on ${b}`);
    }
  console.log(fails ? `\n${fails} failing pairs (fine only if that pair is never used for text).` : '\nAll pairs pass at least AA-large.');
  process.exit(fails ? 1 : 0);
}

// ---- generate ----
let accentHue, accentC, accentL;
if (args.accent) {
  const parsed = parseColor(String(args.accent));
  if (!parsed) {
    console.error(`palette: can't read the accent colour "${args.accent}". Use #hex, rgb(), or oklch(L C H).`);
    process.exit(1);
  }
  const o = rgbToOklch(parsed);
  accentHue = o.h; accentC = o.c; accentL = o.l;
} else if (args.hue !== undefined) {
  accentHue = +args.hue; accentC = +(args['accent-chroma'] || 0.18); accentL = +(args['accent-l'] || 0.62);
} else {
  console.error('usage: node scripts/palette.mjs --accent <color> | --hue <0-360> [--accent-chroma .18 --accent-l .62] [--mode dark|light|both] [--temp neutral|warm|cool|<hue>] [--css|--json]\n       node scripts/palette.mjs --check <tokens.css>');
  process.exit(1);
}
const temps = { warm: 75, cool: 255, neutral: accentHue };
const nHue = args.temp === undefined ? accentHue : temps[args.temp] ?? +args.temp;
const nC = +(args['neutral-chroma'] || (args.temp === 'neutral' || args.temp === undefined ? 0.008 : 0.014));
const modes = args.mode === 'both' ? ['dark', 'light'] : [args.mode || 'dark'];

const mk = (l, c, h) => {
  const rgb = oklchToRgb({ l, c, h });
  return { hex: toHex(rgb), oklch: fmtOklch({ l, c: rgb.clippedChroma, h }), rgb };
};
// nudge L until contrast target is met against bg
const fit = (l, c, h, bg, target, dir) => {
  let x = l;
  for (let i = 0; i < 80; i++) {
    const col = mk(x, c, h);
    if (contrast(col.rgb, bg.rgb) >= target) return col;
    x = Math.max(0, Math.min(1, x + dir * 0.01));
  }
  return mk(x, c, h);
};

function build(mode) {
  const dark = mode === 'dark';
  const P = {};
  P.bg = mk(dark ? 0.155 : 0.985, nC, nHue);
  P['surface-1'] = mk(dark ? 0.195 : 0.958, nC * 1.1, nHue);
  P['surface-2'] = mk(dark ? 0.235 : 0.93, nC * 1.2, nHue);
  P.rule = mk(dark ? 0.3 : 0.88, nC, nHue);
  P['border-input'] = fit(dark ? 0.42 : 0.72, nC, nHue, P.bg, 3, dark ? 1 : -1);
  P['text-1'] = mk(dark ? 0.965 : 0.2, nC * 0.6, nHue);
  P['text-2'] = fit(dark ? 0.78 : 0.42, nC, nHue, P['surface-1'], 4.5, dark ? 1 : -1);
  P['text-3'] = fit(dark ? 0.64 : 0.55, nC, nHue, P['surface-1'], 4.5, dark ? 1 : -1);
  // accent: keep hue; slightly calmer chroma on dark if very saturated
  const aC = dark && accentC > 0.2 ? accentC * 0.95 : accentC;
  P.accent = mk(accentL, aC, accentHue);
  const inkDark = mk(0.18, nC, nHue), inkLight = mk(0.985, nC * 0.5, nHue);
  P['accent-ink'] = contrast(inkDark.rgb, P.accent.rgb) >= contrast(inkLight.rgb, P.accent.rgb) ? inkDark : inkLight;
  P['accent-hover'] = mk(accentL > 0.6 ? accentL - 0.05 : accentL + 0.05, aC, accentHue);
  // accent used as text on bg (links): ensure AA
  P['accent-text'] = fit(accentL, aC, accentHue, P.bg, 4.5, dark ? 1 : -1);
  // focus ring needs 3:1 against the page: the accent when it passes, else its darker/lighter text variant
  P['focus-ring'] = contrast(P.accent.rgb, P.bg.rgb) >= 3 ? P.accent : P['accent-text'];
  const sC = Math.min(Math.max(accentC * 0.85, 0.1), 0.19);
  const states = { success: 150, warning: 78, danger: 27, info: 245 };
  for (const [name, h] of Object.entries(states)) {
    P[name] = fit(dark ? 0.72 : 0.52, sC, h, P.bg, 4.5, dark ? 1 : -1);
    P[`${name}-bg`] = mk(dark ? 0.25 : 0.95, sC * 0.35, h);
  }
  return P;
}

const pairs = [
  ['text-1', 'bg', 4.5], ['text-1', 'surface-1', 4.5], ['text-1', 'surface-2', 4.5],
  ['text-2', 'bg', 4.5], ['text-2', 'surface-1', 4.5], ['text-3', 'bg', 4.5], ['text-3', 'surface-1', 4.5],
  ['accent-ink', 'accent', 4.5], ['accent-text', 'bg', 4.5], ['border-input', 'bg', 3], ['focus-ring', 'bg', 3],
  ['success', 'bg', 4.5], ['warning', 'bg', 4.5], ['danger', 'bg', 4.5], ['info', 'bg', 4.5],
  ['success', 'success-bg', 4.5], ['danger', 'danger-bg', 4.5],
];
const result = {};
let fails = 0;
for (const mode of modes) {
  const P = build(mode);
  const checks = pairs.map(([fg, bg, target]) => {
    const r = contrast(P[fg].rgb, P[bg].rgb);
    if (r < target) fails++;
    return { fg, bg, ratio: +r.toFixed(2), target, pass: r >= target };
  });
  result[mode] = { tokens: Object.fromEntries(Object.entries(P).map(([k, v]) => [k, { hex: v.hex, oklch: v.oklch }])), checks };
}

if (args.json) console.log(JSON.stringify(result, null, 2));
else {
  const css = modes.map((mode) => {
    const sel = modes.length > 1 ? (mode === 'dark' ? ':root[data-theme="dark"], .dark' : ':root') : ':root';
    return `${sel} {\n${Object.entries(result[mode].tokens).map(([k, v]) => `  --${k}: ${v.oklch}; /* ${v.hex} */`).join('\n')}\n}`;
  }).join('\n\n');
  if (args.css) console.log(css);
  else {
    console.log(`# palette — accent ${fmtOklch({ l: accentL, c: accentC, h: accentHue })}, neutral hue ${nHue.toFixed(0)} C ${nC}\n`);
    console.log(css);
    for (const mode of modes) {
      console.log(`\n## contrast (${mode})`);
      for (const c of result[mode].checks) console.log(`${c.pass ? 'ok  ' : 'FAIL'} ${String(c.ratio).padStart(5)} ≥ ${c.target}  ${c.fg} on ${c.bg}`);
    }
    console.log('\nProportion target: bg 60–80% · surfaces & text 15–30% · accent 2–10% of the screen.');
  }
}
process.exit(fails ? 1 : 0);
