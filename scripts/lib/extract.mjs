// Token extraction from a rendered page: collected in the browser, summarised in Node.
import { parseColor, toHex, rgbToOklch, fmtOklch, hueName } from './color.mjs';

// Patch getContext before any page script runs, so we know which canvases are WebGL.
export const INIT_SCRIPT = `(() => {
  window.__tasteful = { ctx: [] };
  const orig = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (type, ...rest) {
    try { window.__tasteful.ctx.push({ type, w: this.width, h: this.height }); } catch (e) {}
    return orig.call(this, type, ...rest);
  };
})();`;

// Runs inside the page. Returns raw, already-normalised measurements.
export function collectInPage() {
  const vw = innerWidth, vh = innerHeight;
  const docH = document.documentElement.scrollHeight;
  const cv = document.createElement('canvas');
  cv.width = cv.height = 1;
  const cx = cv.getContext('2d', { willReadFrequently: true });
  const norm = new Map();
  const color = (c) => {
    if (!c || c === 'transparent' || c === 'rgba(0, 0, 0, 0)') return null;
    if (norm.has(c)) return norm.get(c);
    cx.clearRect(0, 0, 1, 1);
    cx.fillStyle = '#000';
    cx.fillStyle = c;
    cx.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = cx.getImageData(0, 0, 1, 1).data;
    const out = a === 0 ? null : { r, g, b, a: +(a / 255).toFixed(2) };
    norm.set(c, out);
    return out;
  };
  const visible = (el, r, s) =>
    r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity > 0.02;
  const firstFamily = (f) => f.split(',')[0].replace(/["']/g, '').trim();

  const text = [], bgs = [], radii = {}, shadows = {}, borders = [], transitions = [], animations = [];
  const gaps = {}, maxWidths = {}, grids = [], images = [], icons = [];
  let gradientBgs = 0, backdrop = 0, tabular = 0, uppercaseSmall = 0;
  const all = document.querySelectorAll('body *');
  for (const el of all) {
    const tag = el.tagName.toLowerCase();
    if (['script', 'style', 'noscript', 'template', 'head', 'meta', 'link'].includes(tag)) continue;
    const s = getComputedStyle(el);
    if (s.display === 'none') continue;
    const r = el.getBoundingClientRect();
    if (!visible(el, r, s)) continue;
    const absTop = r.top + scrollY;

    // Direct text
    let chars = 0;
    for (const n of el.childNodes) if (n.nodeType === 3) chars += n.textContent.trim().length;
    if (chars > 0) {
      const size = parseFloat(s.fontSize);
      const lh = s.lineHeight === 'normal' ? null : parseFloat(s.lineHeight);
      const ls = s.letterSpacing === 'normal' ? 0 : parseFloat(s.letterSpacing);
      text.push({
        tag, chars, family: firstFamily(s.fontFamily), size, weight: +s.fontWeight || 400,
        lh: lh ? +(lh / size).toFixed(3) : null, lsEm: +(ls / size).toFixed(4), upper: s.textTransform === 'uppercase',
        italic: s.fontStyle === 'italic', color: color(s.color), x: Math.round(r.left), w: Math.round(r.width),
        top: Math.round(absTop), opsz: s.fontVariationSettings !== 'normal' ? s.fontVariationSettings : null,
        stretch: s.fontStretch !== '100%' ? s.fontStretch : null, align: s.textAlign,
      });
      if (s.fontVariantNumeric.includes('tabular')) tabular++;
      if (s.textTransform === 'uppercase' && size <= 14) uppercaseSmall++;
    }
    const bg = color(s.backgroundColor);
    if (bg) {
      const vis = Math.max(0, Math.min(r.right, vw) - Math.max(r.left, 0)) * r.height;
      if (vis > 0) bgs.push({ c: bg, area: vis, tag, top: Math.round(absTop), h: Math.round(r.height) });
    }
    if (s.backgroundImage.includes('gradient')) gradientBgs++;
    if (s.backdropFilter && s.backdropFilter !== 'none') backdrop++;
    if (s.borderRadius !== '0px' && (bg || s.borderStyle !== 'none' || tag === 'img' || tag === 'video' || tag === 'button'))
      radii[s.borderRadius] = (radii[s.borderRadius] || 0) + 1;
    if (s.boxShadow !== 'none') shadows[s.boxShadow] = (shadows[s.boxShadow] || 0) + 1;
    const bw = ['Top', 'Right', 'Bottom', 'Left'].map((k) => (s[`border${k}Style`] !== 'none' ? parseFloat(s[`border${k}Width`]) : 0));
    if (bw.some((x) => x > 0)) {
      const sides = bw.filter((x) => x > 0).length;
      borders.push({ tag, sides, width: Math.max(...bw), color: color(s.borderTopColor || s.borderBottomColor), w: Math.round(r.width), h: Math.round(r.height) });
    }
    if (s.transitionDuration && s.transitionDuration !== '0s')
      transitions.push({ prop: s.transitionProperty, dur: s.transitionDuration, ease: s.transitionTimingFunction });
    if (s.animationName && s.animationName !== 'none')
      animations.push({ name: s.animationName, dur: s.animationDuration, ease: s.animationTimingFunction });
    if ((s.display.includes('flex') || s.display.includes('grid')) && s.gap && s.gap !== 'normal' && s.gap !== '0px')
      gaps[s.gap] = (gaps[s.gap] || 0) + 1;
    if (s.maxWidth !== 'none' && r.width > 480) maxWidths[s.maxWidth] = (maxWidths[s.maxWidth] || 0) + 1;
    if (s.display.includes('grid') && r.width > 400)
      grids.push({ cols: s.gridTemplateColumns.split(' ').filter((x) => /px|fr/.test(x)).length, tpl: s.gridTemplateColumns.slice(0, 120), w: Math.round(r.width) });
    if (tag === 'img' || tag === 'video' || (tag === 'picture')) {
      const nat = el.naturalWidth ? el.naturalWidth / el.naturalHeight : null;
      images.push({ tag, w: Math.round(r.width), h: Math.round(r.height), fit: s.objectFit, pos: s.objectPosition, filter: s.filter !== 'none' ? s.filter : null, radius: s.borderRadius, nat: nat && +nat.toFixed(3), src: (el.currentSrc || el.src || '').slice(0, 160) });
    }
    if (tag === 'svg' && r.width <= 40 && r.height <= 40) {
      const stroke = el.getAttribute('stroke-width') || el.querySelector('[stroke-width]')?.getAttribute('stroke-width');
      icons.push({ w: Math.round(r.width), h: Math.round(r.height), stroke: stroke || null, fill: el.getAttribute('fill') });
    }
  }

  // Page map: tall top-level blocks in order.
  const sections = [];
  const roots = document.querySelectorAll('body > *, main > *, body > div > *, body > div > div > main > *, [data-section], section');
  const seen = new Set();
  for (const el of roots) {
    if (seen.has(el)) continue;
    const r = el.getBoundingClientRect();
    if (r.height < 240 || r.width < vw * 0.6 || r.height > docH * 0.9) continue;
    if ([...seen].some((p) => p.contains(el) && p.getBoundingClientRect().height < r.height * 1.15)) continue;
    seen.add(el);
    const s = getComputedStyle(el);
    const h = el.querySelector('h1,h2,h3');
    sections.push({
      tag: el.tagName.toLowerCase(), top: Math.round(r.top + scrollY), h: Math.round(r.height),
      padT: s.paddingTop, padB: s.paddingBottom, bg: color(s.backgroundColor), heading: h ? h.innerText.trim().slice(0, 90) : null,
      position: s.position,
    });
  }
  sections.sort((a, b) => a.top - b.top);

  // Fonts
  const loadedFonts = [];
  try {
    for (const f of document.fonts) if (f.status === 'loaded') loadedFonts.push(`${f.family.replace(/["']/g, '')} ${f.weight} ${f.style}`);
  } catch {}
  const fontFiles = performance.getEntriesByType('resource').map((e) => e.name).filter((n) => /\.(woff2?|ttf|otf)(\?|$)/i.test(n) || /fonts\.(googleapis|gstatic)|use\.typekit|fonts\.bunny|api\.fontshare/.test(n));

  // CSS custom properties on :root
  const vars = {};
  const rs = getComputedStyle(document.documentElement);
  for (let i = 0; i < rs.length; i++) {
    const p = rs[i];
    if (p.startsWith('--')) vars[p] = rs.getPropertyValue(p).trim().slice(0, 120);
  }
  const keyframes = new Set();
  const easingsInCss = {};
  for (const sheet of document.styleSheets) {
    let rules;
    try { rules = sheet.cssRules; } catch { continue; }
    const walk = (list) => {
      for (const rule of list) {
        if (rule.type === 7) keyframes.add(rule.name);
        if (rule.cssRules) walk(rule.cssRules);
        if (rule.style) {
          for (const v of [rule.style.transitionTimingFunction, rule.style.animationTimingFunction, rule.style.transition])
            if (v) for (const m of v.matchAll(/cubic-bezier\([^)]+\)|linear\([^)]{0,40}/g)) easingsInCss[m[0]] = (easingsInCss[m[0]] || 0) + 1;
          if (rule.selectorText === ':root' || rule.selectorText === 'html')
            for (let i = 0; i < rule.style.length; i++) {
              const p = rule.style[i];
              if (p.startsWith('--') && !vars[p]) vars[p] = rule.style.getPropertyValue(p).trim().slice(0, 120);
            }
        }
      }
    };
    walk(rules);
  }

  // Selection colour, cursor
  let selection = null;
  try {
    const p = document.querySelector('p') || document.body;
    const ss = getComputedStyle(p, '::selection');
    selection = { bg: color(ss.backgroundColor), fg: color(ss.color) };
  } catch {}

  const tech = {
    gsap: !!window.gsap, scrollTrigger: !!(window.ScrollTrigger || window.gsap?.plugins?.scrollTrigger),
    lenis: !!(window.lenis || window.Lenis || document.documentElement.classList.contains('lenis')),
    locomotive: !!document.querySelector('[data-scroll-container]') || document.documentElement.classList.contains('has-scroll-smooth'),
    three: !!window.THREE || !!window.__THREE__, next: !!window.__NEXT_DATA__ || !!document.querySelector('script[src*="/_next/"]'),
    framer: !!document.querySelector('[data-framer-name], [data-framer-component-type]'),
    webflow: !!document.documentElement.getAttribute('data-wf-page'), nuxt: !!window.__NUXT__,
    shopify: !!window.Shopify, wordpress: !!document.querySelector('link[href*="wp-content"]'),
    canvases: document.querySelectorAll('canvas').length, videos: document.querySelectorAll('video').length,
    svgs: document.querySelectorAll('svg').length, lottie: !!document.querySelector('lottie-player, dotlottie-player') || !!window.lottie,
    spline: !!document.querySelector('spline-viewer'), rive: !!window.rive,
    contexts: (window.__tasteful?.ctx || []).map((c) => c.type),
  };

  const meta = {
    title: document.title, lang: document.documentElement.lang,
    description: document.querySelector('meta[name=description]')?.content || null,
    ogImage: document.querySelector('meta[property="og:image"]')?.content || null,
    themeColor: document.querySelector('meta[name=theme-color]')?.content || null,
    favicon: document.querySelector('link[rel~=icon]')?.href || null,
  };
  const voice = {
    h1: [...document.querySelectorAll('h1')].map((e) => e.innerText.trim()).filter(Boolean).slice(0, 3),
    h2: [...document.querySelectorAll('h2')].map((e) => e.innerText.trim().replace(/\s+/g, ' ')).filter(Boolean).slice(0, 14),
    buttons: [...document.querySelectorAll('button, a[class*=button], a[class*=btn], [role=button]')]
      .map((e) => e.innerText.trim().replace(/\s+/g, ' ')).filter((t) => t && t.length < 40).slice(0, 14),
    nav: [...document.querySelectorAll('header a, nav a')].map((e) => e.innerText.trim()).filter((t) => t && t.length < 30).slice(0, 14),
  };
  return {
    vw, vh, docH, text, bgs, radii, shadows, borders, transitions, animations, gaps, maxWidths, grids, images, icons,
    sections, loadedFonts: [...new Set(loadedFonts)], fontFiles: [...new Set(fontFiles)].slice(0, 30), vars,
    keyframes: [...keyframes].slice(0, 40), easingsInCss, selection, cursor: getComputedStyle(document.body).cursor,
    gradientBgs, backdrop, tabular, uppercaseSmall, tech, meta, voice,
  };
}

// ---- Node-side summary ------------------------------------------------------
const top = (obj, n = 8) => Object.entries(obj).sort((a, b) => b[1] - a[1]).slice(0, n);
const r1 = (x) => Math.round(x * 2) / 2;

export function summarize(raw) {
  const out = { viewport: `${raw.vw}x${raw.vh}`, pageHeight: raw.docH, meta: raw.meta, tech: raw.tech };

  // Typography
  const fam = {};
  for (const t of raw.text) {
    const f = (fam[t.family] ||= { chars: 0, sizes: {}, weights: {}, headingChars: 0, bodyChars: 0, italicChars: 0, upperChars: 0 });
    f.chars += t.chars;
    f.sizes[r1(t.size)] = (f.sizes[r1(t.size)] || 0) + t.chars;
    f.weights[t.weight] = (f.weights[t.weight] || 0) + t.chars;
    if (t.size >= 28 || /^h[1-3]$/.test(t.tag)) f.headingChars += t.chars;
    else if (t.size >= 14 && t.size <= 22) f.bodyChars += t.chars;
    if (t.italic) f.italicChars += t.chars;
    if (t.upper) f.upperChars += t.chars;
  }
  const totalChars = raw.text.reduce((s, t) => s + t.chars, 0) || 1;
  out.fonts = Object.entries(fam)
    .sort((a, b) => b[1].chars - a[1].chars)
    .slice(0, 6)
    .map(([family, f]) => ({
      family, share: +(f.chars / totalChars).toFixed(3),
      role: /mono|code/i.test(family) ? 'mono' : f.headingChars > f.bodyChars ? 'display/headings' : 'text/ui',
      weights: top(f.weights, 5).map(([w]) => +w), sizes: top(f.sizes, 8).map(([s]) => +s).sort((a, b) => a - b),
      italicShare: +(f.italicChars / f.chars).toFixed(2), uppercaseShare: +(f.upperChars / f.chars).toFixed(2),
    }));
  out.loadedFonts = raw.loadedFonts.slice(0, 20);
  out.fontFiles = raw.fontFiles.map((u) => u.split('/').pop().split('?')[0]).slice(0, 20);

  // Type scale: sizes used by at least ~0.4% of characters or by any heading.
  const sizeChars = {};
  for (const t of raw.text) sizeChars[r1(t.size)] = (sizeChars[r1(t.size)] || 0) + t.chars;
  const scale = Object.entries(sizeChars)
    .filter(([s, c]) => c / totalChars > 0.004 || +s >= 28)
    .map(([s]) => +s)
    .sort((a, b) => a - b);
  const ratios = [];
  for (let i = 1; i < scale.length; i++) if (scale[i] / scale[i - 1] > 1.06) ratios.push(scale[i] / scale[i - 1]);
  const body = Object.entries(sizeChars).sort((a, b) => b[1] - a[1])[0];
  const display = raw.text.filter((t) => t.size >= 28);
  const lhFor = (pred) => {
    const xs = raw.text.filter(pred).filter((t) => t.lh).map((t) => t.lh);
    return xs.length ? +(xs.sort((a, b) => a - b)[Math.floor(xs.length / 2)]).toFixed(2) : null;
  };
  const lsFor = (pred) => {
    const xs = raw.text.filter(pred).map((t) => t.lsEm);
    return xs.length ? +(xs.sort((a, b) => a - b)[Math.floor(xs.length / 2)]).toFixed(3) : null;
  };
  out.typeScale = {
    sizes: scale, distinctSizes: Object.keys(sizeChars).length, bodySize: body ? +body[0] : null,
    largest: Math.max(...raw.text.map((t) => t.size), 0),
    medianStepRatio: ratios.length ? +ratios.sort((a, b) => a - b)[Math.floor(ratios.length / 2)].toFixed(3) : null,
    displayToBody: body && display.length ? +(Math.max(...display.map((t) => t.size)) / +body[0]).toFixed(1) : null,
    lineHeight: { display: lhFor((t) => t.size >= 28), body: lhFor((t) => t.size >= 14 && t.size <= 22) },
    trackingEm: { display: lsFor((t) => t.size >= 28), body: lsFor((t) => t.size >= 14 && t.size <= 22), smallCaps: lsFor((t) => t.upper && t.size <= 14) },
    displayWeights: top(Object.fromEntries(display.map((t) => [t.weight, 0])), 4).map(([w]) => +w),
    uppercaseSmallLabels: raw.uppercaseSmall, tabularNumElements: raw.tabular,
    textAlignCentredShare: +(raw.text.filter((t) => t.align === 'center').reduce((s, t) => s + t.chars, 0) / totalChars).toFixed(2),
  };
  const lineLens = raw.text.filter((t) => t.chars > 180 && t.size >= 14 && t.size <= 22).map((t) => Math.round(t.w / (t.size * 0.5)));
  out.typeScale.estimatedMeasureChars = lineLens.length ? lineLens.sort((a, b) => a - b)[Math.floor(lineLens.length / 2)] : null;

  // Colour
  const bgArea = {};
  for (const b of raw.bgs) {
    if (b.c.a < 0.5) continue;
    const hex = toHex(b.c);
    bgArea[hex] = (bgArea[hex] || 0) + b.area;
  }
  const totalBg = Object.values(bgArea).reduce((a, b) => a + b, 0) || 1;
  const textC = {};
  for (const t of raw.text) if (t.color) {
    const hex = toHex(t.color) + (t.color.a < 1 ? `@${t.color.a}` : '');
    textC[hex] = (textC[hex] || 0) + t.chars;
  }
  const describe = (hex) => {
    const o = rgbToOklch(parseColor(hex.split('@')[0]));
    return { hex, oklch: fmtOklch(o), hue: hueName(o.h, o.c), L: +o.l.toFixed(2), C: +o.c.toFixed(3) };
  };
  out.color = {
    backgroundsByArea: top(bgArea, 8).map(([hex, a]) => ({ ...describe(hex), share: +(a / totalBg).toFixed(3) })),
    textByChars: top(textC, 8).map(([hex, c]) => ({ ...describe(hex), share: +(c / totalChars).toFixed(3) })),
  };
  const chromatic = [...out.color.backgroundsByArea, ...out.color.textByChars].filter((c) => c.C > 0.06);
  const accents = {};
  for (const c of chromatic) accents[c.hue] = (accents[c.hue] || []).concat(c.hex);
  out.color.accentHues = Object.fromEntries(Object.entries(accents).map(([k, v]) => [k, [...new Set(v)]]));
  out.color.neutralShareOfBg = +out.color.backgroundsByArea.filter((c) => c.C <= 0.03).reduce((s, c) => s + c.share, 0).toFixed(2);
  const pageBg = out.color.backgroundsByArea[0];
  out.color.mode = pageBg ? (pageBg.L < 0.4 ? 'dark' : 'light') : 'unknown';
  out.color.selection = raw.selection && raw.selection.bg ? toHex(raw.selection.bg) : null;
  out.color.gradientBackgrounds = raw.gradientBgs;

  // Shape & depth
  out.shape = {
    radii: top(raw.radii, 8).map(([r, n]) => `${r} ×${n}`),
    borders: {
      total: raw.borders.length,
      fullBoxBorders: raw.borders.filter((b) => b.sides === 4 && b.w > 120 && b.h > 60 && !['input', 'textarea', 'select', 'button'].includes(b.tag)).length,
      hairlines: raw.borders.filter((b) => b.sides === 1 && b.width <= 1).length,
      colors: top(Object.fromEntries(raw.borders.filter((b) => b.color).map((b) => [toHex(b.color) + (b.color.a < 1 ? `@${b.color.a}` : ''), 0])), 4).map(([c]) => c),
    },
  };
  out.depth = { shadows: top(raw.shadows, 6).map(([s, n]) => `${s.slice(0, 140)} ×${n}`), backdropFilters: raw.backdrop };

  // Motion
  const dur = {}, ease = {}, props = {};
  for (const t of raw.transitions) {
    for (const d of t.dur.split(',')) dur[d.trim()] = (dur[d.trim()] || 0) + 1;
    for (const e of t.ease.split(/,(?![^(]*\))/)) ease[e.trim()] = (ease[e.trim()] || 0) + 1;
    for (const p of t.prop.split(',')) props[p.trim()] = (props[p.trim()] || 0) + 1;
  }
  const adur = {};
  for (const a of raw.animations) adur[`${a.name} ${a.dur} ${a.ease}`] = (adur[`${a.name} ${a.dur} ${a.ease}`] || 0) + 1;
  out.motion = {
    transitionDurations: top(dur, 6).map(([d, n]) => `${d} ×${n}`), transitionEasings: top(ease, 6).map(([e, n]) => `${e} ×${n}`),
    transitionProperties: top(props, 8).map(([p, n]) => `${p} ×${n}`), animations: top(adur, 8).map(([a, n]) => `${a} ×${n}`),
    cssEasings: top(raw.easingsInCss, 8).map(([e, n]) => `${e} ×${n}`), keyframes: raw.keyframes.slice(0, 20),
  };

  // Layout & spacing
  const xs = raw.text.filter((t) => t.chars > 3).map((t) => t.x).filter((x) => x >= 0);
  const rights = raw.text.filter((t) => t.chars > 3).map((t) => t.x + t.w).filter((x) => x <= raw.vw);
  out.layout = {
    gutterLeft: xs.length ? Math.min(...xs) : null,
    contentRight: rights.length ? Math.max(...rights) : null,
    contentWidthShare: xs.length && rights.length ? +((Math.max(...rights) - Math.min(...xs)) / raw.vw).toFixed(2) : null,
    maxWidths: top(raw.maxWidths, 6).map(([w, n]) => `${w} ×${n}`),
    grids: [...new Set(raw.grids.map((g) => `${g.cols} cols`))].slice(0, 6),
    sectionCount: raw.sections.length,
  };
  const pads = raw.sections.map((s) => `${s.padT}/${s.padB}`);
  out.spacing = {
    sectionPadding: top(pads.reduce((o, p) => ((o[p] = (o[p] || 0) + 1), o), {}), 6).map(([p, n]) => `${p} ×${n}`),
    gaps: top(raw.gaps, 8).map(([g, n]) => `${g} ×${n}`),
  };
  out.pageMap = raw.sections.slice(0, 30).map((s) => ({
    top: s.top, h: s.h, bg: s.bg ? toHex(s.bg) : null, heading: s.heading, sticky: s.position === 'sticky' || s.position === 'fixed' ? s.position : undefined,
  }));
  out.imagery = {
    count: raw.images.length,
    fits: top(raw.images.reduce((o, i) => ((o[i.fit] = (o[i.fit] || 0) + 1), o), {}), 4).map(([f, n]) => `${f} ×${n}`),
    filters: [...new Set(raw.images.map((i) => i.filter).filter(Boolean))].slice(0, 5),
    radii: [...new Set(raw.images.map((i) => i.radius))].slice(0, 5),
    aspectRatios: [...new Set(raw.images.filter((i) => i.w > 120).map((i) => +(i.w / i.h).toFixed(2)))].slice(0, 10),
  };
  out.iconography = {
    smallSvgs: raw.icons.length, sizes: [...new Set(raw.icons.map((i) => `${i.w}x${i.h}`))].slice(0, 8),
    strokeWidths: [...new Set(raw.icons.map((i) => i.stroke).filter(Boolean))].slice(0, 5),
  };
  out.cssVars = Object.fromEntries(Object.entries(raw.vars).slice(0, 80));
  out.voice = raw.voice;
  out.cursor = raw.cursor;
  return out;
}

export function toMarkdown(s, { id, url } = {}) {
  const L = [];
  L.push(`# Tokens: ${id || ''}`, '', `URL: ${url || ''}  `, `Viewport ${s.viewport}, page height ${s.pageHeight}px, ${s.color.mode} mode.`, '');
  L.push('## Typography (axis 2)');
  for (const f of s.fonts) L.push(`- **${f.family}** (${f.role}, ${Math.round(f.share * 100)}% of text): weights ${f.weights.join('/')}, sizes ${f.sizes.join(', ')}${f.italicShare > 0.05 ? `, italic ${Math.round(f.italicShare * 100)}%` : ''}${f.uppercaseShare > 0.05 ? `, uppercase ${Math.round(f.uppercaseShare * 100)}%` : ''}`);
  const t = s.typeScale;
  L.push(`- Scale: ${t.sizes.join(' / ')} px (${t.distinctSizes} distinct). Body ${t.bodySize}px, largest ${t.largest}px, display/body ${t.displayToBody}×, median step ${t.medianStepRatio}.`);
  L.push(`- Line-height: display ${t.lineHeight.display}, body ${t.lineHeight.body}. Tracking (em): display ${t.trackingEm.display}, body ${t.trackingEm.body}, small caps ${t.trackingEm.smallCaps}.`);
  L.push(`- Measure ≈ ${t.estimatedMeasureChars ?? 'n/a'} chars. Centred text share ${t.textAlignCentredShare}. Small uppercase labels: ${t.uppercaseSmallLabels}. tabular-nums elements: ${t.tabularNumElements}.`);
  if (s.fontFiles.length) L.push(`- Font files: ${s.fontFiles.join(', ')}`);
  L.push('', '## Colour (axis 3)');
  L.push(`- Backgrounds by area: ${s.color.backgroundsByArea.map((c) => `${c.hex} ${Math.round(c.share * 100)}% (${c.hue}, L${c.L} C${c.C})`).join(' · ')}`);
  L.push(`- Text by characters: ${s.color.textByChars.map((c) => `${c.hex} ${Math.round(c.share * 100)}%`).join(' · ')}`);
  L.push(`- Accent hues: ${Object.entries(s.color.accentHues).map(([h, v]) => `${h} ${v.join(' ')}`).join(' · ') || 'none above C 0.06'}. Neutral share of backgrounds ${s.color.neutralShareOfBg}. Selection ${s.color.selection}. Gradient backgrounds: ${s.color.gradientBackgrounds}.`);
  L.push('', '## Spacing & layout (axes 1, 4)');
  L.push(`- Gutter ${s.layout.gutterLeft}px, content spans ${Math.round((s.layout.contentWidthShare || 0) * 100)}% of the viewport. Max-widths: ${s.layout.maxWidths.join(', ') || 'none'}. Grids: ${s.layout.grids.join(', ') || 'none'}.`);
  L.push(`- Section padding (top/bottom): ${s.spacing.sectionPadding.join(', ')}. Gaps: ${s.spacing.gaps.join(', ')}.`);
  L.push('', '## Shape & depth (axes 5, 6)');
  L.push(`- Radii: ${s.shape.radii.join(', ') || 'none'}`);
  L.push(`- Borders: ${s.shape.borders.total} total, ${s.shape.borders.fullBoxBorders} boxed containers, ${s.shape.borders.hairlines} single-side hairlines; colours ${s.shape.borders.colors.join(', ')}`);
  L.push(`- Shadows: ${s.depth.shadows.join(' | ') || 'none'}. Backdrop filters: ${s.depth.backdropFilters}.`);
  L.push('', '## Motion (axis 9)');
  L.push(`- Durations: ${s.motion.transitionDurations.join(', ') || 'none'}`);
  L.push(`- Easings: ${s.motion.transitionEasings.join(', ') || 'none'}; in CSS: ${s.motion.cssEasings.join(', ') || 'none'}`);
  L.push(`- Transitioned properties: ${s.motion.transitionProperties.join(', ') || 'none'}`);
  L.push(`- Animations: ${s.motion.animations.join(', ') || 'none'}`);
  L.push('', '## Imagery & icons (axes 7, 8)');
  L.push(`- ${s.imagery.count} images/videos; fits ${s.imagery.fits.join(', ')}; aspect ratios ${s.imagery.aspectRatios.join(', ')}; filters ${s.imagery.filters.join(', ') || 'none'}.`);
  L.push(`- ${s.iconography.smallSvgs} small SVGs; sizes ${s.iconography.sizes.join(', ')}; stroke ${s.iconography.strokeWidths.join(', ') || 'n/a'}.`);
  L.push('', '## Tech');
  L.push(`- ${Object.entries(s.tech).filter(([, v]) => v && (!Array.isArray(v) || v.length)).map(([k, v]) => (v === true ? k : `${k}: ${Array.isArray(v) ? [...new Set(v)].join('/') : v}`)).join(', ')}`);
  L.push('', '## Page map');
  for (const p of s.pageMap) L.push(`- y${p.top} h${p.h} ${p.bg || ''} ${p.sticky || ''} ${p.heading ? `“${p.heading}”` : ''}`);
  L.push('', '## Voice (axis 13)');
  L.push(`- H1: ${s.voice.h1.map((x) => `“${x.replace(/\n/g, ' ')}”`).join(' ')}`);
  L.push(`- H2: ${s.voice.h2.map((x) => `“${x}”`).join(' ')}`);
  L.push(`- Buttons: ${s.voice.buttons.map((x) => `“${x}”`).join(' ')}`);
  L.push(`- Nav: ${s.voice.nav.join(' · ')}`);
  return L.join('\n');
}

// ---- Pixel palette ----------------------------------------------------------
// Computed styles miss WebGL, video and photography. This reads the actual screenshots:
// quantises pixels to 5 bits per channel, merges near neighbours and returns the colours
// that cover the screen, with their share. Run on the scroll frames of a capture.
export async function screenPalette(page, files, { top = 10 } = {}) {
  const { readFileSync } = await import('node:fs');
  const datas = files.map((f) => `data:image/${f.endsWith('.png') ? 'png' : 'jpeg'};base64,${readFileSync(f).toString('base64')}`);
  const counts = await page.evaluate(async (datas) => {
    const acc = {};
    for (const src of datas) {
      const img = new Image();
      img.src = src;
      await img.decode();
      const w = 288, h = Math.round((img.height / img.width) * 288);
      const c = new OffscreenCanvas(w, h);
      const x = c.getContext('2d');
      x.drawImage(img, 0, 0, w, h);
      const d = x.getImageData(0, 0, w, h).data;
      for (let i = 0; i < d.length; i += 4) {
        const k = ((d[i] >> 3) << 10) | ((d[i + 1] >> 3) << 5) | (d[i + 2] >> 3);
        acc[k] = (acc[k] || 0) + 1;
      }
    }
    return acc;
  }, datas);
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  const entries = Object.entries(counts).map(([k, n]) => {
    k = +k;
    return { rgb: { r: ((k >> 10) & 31) * 8 + 4, g: ((k >> 5) & 31) * 8 + 4, b: (k & 31) * 8 + 4 }, n };
  }).sort((a, b) => b.n - a.n);
  // merge perceptually close colours (OKLab distance < 0.045)
  const { rgbToOklab } = await import('./color.mjs');
  const clusters = [];
  for (const e of entries.slice(0, 1500)) {
    const lab = rgbToOklab(e.rgb);
    const c = clusters.find((c) => Math.hypot(c.lab.L - lab.L, c.lab.a - lab.a, c.lab.b - lab.b) < 0.045);
    if (c) c.n += e.n;
    else clusters.push({ lab, rgb: e.rgb, n: e.n });
  }
  clusters.sort((a, b) => b.n - a.n);
  const main = clusters.slice(0, top).map((c) => {
    const o = rgbToOklch(c.rgb);
    return { hex: toHex(c.rgb), share: +(c.n / total).toFixed(3), hue: hueName(o.h, o.c), oklch: fmtOklch(o) };
  });
  // accents: chromatic clusters even if small
  const accents = clusters.filter((c) => rgbToOklch(c.rgb).c > 0.08 && c.n / total > 0.002).slice(0, 5).map((c) => {
    const o = rgbToOklch(c.rgb);
    return { hex: toHex(c.rgb), share: +(c.n / total).toFixed(3), hue: hueName(o.h, o.c) };
  });
  const chromaShare = clusters.filter((c) => rgbToOklch(c.rgb).c > 0.06).reduce((s, c) => s + c.n, 0) / total;
  return { main, accents, chromaticShare: +chromaShare.toFixed(3) };
}

export function paletteMarkdown(p) {
  return [
    '', '## Screen palette (from pixels, includes WebGL/photo/video)',
    `- Coverage: ${p.main.map((c) => `${c.hex} ${Math.round(c.share * 1000) / 10}% (${c.hue})`).join(' · ')}`,
    `- Chromatic accents: ${p.accents.map((c) => `${c.hex} ${Math.round(c.share * 1000) / 10}% (${c.hue})`).join(' · ') || 'none'}`,
    `- Share of screen with chroma > 0.06: ${Math.round(p.chromaticShare * 100)}% (neutral:colour ≈ ${Math.round((1 - p.chromaticShare) * 100)}:${Math.round(p.chromaticShare * 100)})`,
  ].join('\n');
}
