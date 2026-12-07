// Color math shared by extract-tokens, palette and vibe-lint.
// sRGB <-> OKLab/OKLCH (Björn Ottosson) and WCAG 2.x contrast.

export function parseColor(str) {
  if (!str) return null;
  str = String(str).trim().toLowerCase();
  if (str === 'transparent') return { r: 0, g: 0, b: 0, a: 0 };
  let m = str.match(/^#([0-9a-f]{3,8})$/);
  if (m) {
    let h = m[1];
    if (h.length === 3 || h.length === 4) h = [...h].map((c) => c + c).join('');
    const n = parseInt(h.slice(0, 6), 16);
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255, a: h.length === 8 ? parseInt(h.slice(6), 16) / 255 : 1 };
  }
  m = str.match(/^rgba?\(([^)]+)\)$/);
  if (m) {
    const p = m[1].split(/[\s,/]+/).filter(Boolean).map((x) => (x.endsWith('%') ? (parseFloat(x) * 2.55) : parseFloat(x)));
    return { r: p[0], g: p[1], b: p[2], a: p[3] === undefined ? 1 : m[1].includes('%') && p[3] > 1 ? p[3] / 255 : p[3] };
  }
  m = str.match(/^oklch\(([^)]+)\)$/);
  if (m) {
    const p = m[1].split(/[\s/]+/).filter(Boolean);
    const L = p[0].endsWith('%') ? parseFloat(p[0]) / 100 : parseFloat(p[0]);
    const { r, g, b } = oklchToRgb({ l: L, c: parseFloat(p[1]), h: parseFloat(p[2]) || 0 });
    return { r, g, b, a: p[3] ? (p[3].endsWith('%') ? parseFloat(p[3]) / 100 : parseFloat(p[3])) : 1 };
  }
  return null;
}

export const toHex = ({ r, g, b }) =>
  '#' + [r, g, b].map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');

const lin = (c) => {
  c /= 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};
const unlin = (c) => 255 * (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);

export function rgbToOklab({ r, g, b }) {
  const R = lin(r), G = lin(g), B = lin(b);
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B);
  const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B);
  const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
  return {
    L: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    a: 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    b: 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  };
}

export function rgbToOklch(rgb) {
  const { L, a, b } = rgbToOklab(rgb);
  const c = Math.hypot(a, b);
  let h = (Math.atan2(b, a) * 180) / Math.PI;
  if (h < 0) h += 360;
  return { l: L, c, h: c < 0.002 ? 0 : h };
}

function oklabToLinear({ L, a, b }) {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

const inGamut = (lrgb) => lrgb.every((v) => v >= -1e-4 && v <= 1 + 1e-4);

// OKLCH -> sRGB, reducing chroma until the color fits the sRGB gamut (keeps L and h stable).
export function oklchToRgb({ l, c, h }, { clip = true } = {}) {
  const toLab = (C) => ({ L: l, a: C * Math.cos((h * Math.PI) / 180), b: C * Math.sin((h * Math.PI) / 180) });
  let C = c;
  let lrgb = oklabToLinear(toLab(C));
  if (clip && !inGamut(lrgb)) {
    let lo = 0, hi = c;
    for (let i = 0; i < 24; i++) {
      const mid = (lo + hi) / 2;
      if (inGamut(oklabToLinear(toLab(mid)))) lo = mid;
      else hi = mid;
    }
    C = lo;
    lrgb = oklabToLinear(toLab(C));
  }
  const [r, g, b] = lrgb.map((v) => unlin(Math.max(0, Math.min(1, v))));
  return { r, g, b, clippedChroma: C };
}

export const fmtOklch = ({ l, c, h }) => `oklch(${(l * 100).toFixed(1)}% ${c.toFixed(3)} ${h.toFixed(1)})`;

export function luminance({ r, g, b }) {
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

export function contrast(a, b) {
  const la = luminance(a), lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

// Composite a translucent color over an opaque background.
export function over(fg, bg) {
  const a = fg.a ?? 1;
  return { r: fg.r * a + bg.r * (1 - a), g: fg.g * a + bg.g * (1 - a), b: fg.b * a + bg.b * (1 - a), a: 1 };
}

export function hueName(h, c) {
  if (c < 0.03) return 'neutral';
  const names = [[20, 'pink-red'], [45, 'red-orange'], [70, 'orange'], [100, 'yellow'], [130, 'lime'], [165, 'green'],
    [200, 'teal'], [235, 'cyan-blue'], [270, 'blue'], [300, 'violet'], [335, 'purple-magenta'], [360, 'pink-red']];
  return names.find(([max]) => h < max)[1];
}
