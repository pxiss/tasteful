#!/usr/bin/env node
// vibe-lint.mjs — detect "made by AI on autopilot" patterns in generated frontend code.
//
//   node scripts/vibe-lint.mjs <file|dir> [more paths] [--url <url|path>] [--out dir] [--json]
//
// Static pass over .html .css .scss .js .jsx .ts .tsx .vue .svelte .astro .mdx (skips node_modules,
// dist, build, .next). Optional rendered pass (--url) checks what actually reaches the screen:
// emoji in visible text, eyebrows above headings, boxed containers, separator lines, font families
// in use, tiny text.
//
// Escape hatch for a deliberate choice: put `tasteful-allow: <rule-id> <reason>` in a comment in the
// same file. Allowed rules are listed in the report as justified instead of failing.
// Exit code 1 when any error-level rule fires.
import { readFileSync, readdirSync, statSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, extname, relative } from 'node:path';
import { parseArgs } from './lib/browser.mjs';
import { parseColor, rgbToOklch } from './lib/color.mjs';

const args = parseArgs();
if (!args._.length && !args.url) {
  console.error('usage: node scripts/vibe-lint.mjs <file|dir>... [--url url|path] [--out dir] [--json]');
  process.exit(1);
}
const EXT = new Set(['.html', '.htm', '.css', '.scss', '.js', '.mjs', '.jsx', '.ts', '.tsx', '.vue', '.svelte', '.astro', '.mdx']);
const SKIP = /(^|\/)(node_modules|dist|build|\.next|\.nuxt|out|coverage|\.git|vendor)(\/|$)/;
const files = [];
const walk = (p) => {
  const st = statSync(p);
  if (st.isDirectory()) {
    if (SKIP.test(p)) return;
    for (const f of readdirSync(p)) walk(join(p, f));
  } else if (EXT.has(extname(p)) && !/\.min\.(js|css)$/.test(p) && st.size < 1.5e6) files.push(p);
};
for (const p of args._) walk(p);

const findings = [];
const add = (rule, level, file, line, msg) => findings.push({ rule, level, file, line, msg });
const lineOf = (src, idx) => src.slice(0, idx).split('\n').length;
const stripComments = (src, ext) =>
  ['.css', '.scss'].includes(ext) ? src.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' ')) : src;

// Visible-text extraction (rough): text between tags in markup, string literals inside JSX children.
const textOf = (src, ext) => {
  if (['.css', '.scss'].includes(ext)) return '';
  return src
    .replace(/<script[\s\S]*?<\/script>/gi, (m) => (ext === '.html' ? m.replace(/[^\n]/g, ' ') : m))
    .replace(/<style[\s\S]*?<\/style>/gi, (m) => m.replace(/[^\n]/g, ' '))
    .replace(/\/\/[^\n]*|\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '))
    .replace(/<[^>]+>/g, (m) => m.replace(/[^\n]/g, ' '));
};

const AI_FONTS = /\b(Inter|Roboto|Open Sans|Poppins|Montserrat|Lato|Nunito|Arial|Helvetica Neue|system-ui|-apple-system|Segoe UI)\b/;
const SLOP_COPY = [
  [/\blorem ipsum\b/i, 'error', 'placeholder Latin'],
  [/\b(John|Jane) Doe\b|\bAcme( Inc| Corp)?\b/, 'error', 'placeholder person/company'],
  [/\b\d+[kK]\+ (users|customers|teams|developers|clientes|usuários)\b/, 'warn', 'round vanity number (use a real, specific figure or nothing)'],
  [/\b(trusted by|loved by) (thousands|teams|the best)\b/i, 'warn', '"trusted by" claim without proof'],
  [/\b(Get started|Learn more)\b[\s\S]{0,400}\b(Get started|Learn more)\b/, 'warn', 'generic "Get started / Learn more" button pair'],
  [/\b(Build|Ship|Work) (faster|smarter|better) with AI\b|\bSupercharge\b|\bUnlock (the|your)\b|\bEmpower\b|\bseamless(ly)?\b|\brevolutioni[sz]e\b|\bnext[- ]level\b|\bgame[- ]chang/i, 'warn', 'release-speak copy'],
  [/\b(inovador|disruptiv|revolucion|potencializ|alavanc|empoder|destrav|jornada|ecossistema|solução completa|de ponta a ponta|leve .{0,20}próximo nível|mais do que .{1,30}, é)\w*/i, 'warn', 'release-speak copy (pt-BR)'],
  [/\b(Comece agora|Saiba mais)\b[\s\S]{0,400}\b(Comece agora|Saiba mais)\b/, 'warn', 'generic "Comece agora / Saiba mais" pair'],
  [/\b(AI-powered|Powered by AI|✨ ?New|Now with AI)\b/i, 'warn', 'AI badge copy'],
];

for (const file of files) {
  const raw = readFileSync(file, 'utf8');
  const ext = extname(file);
  const src = stripComments(raw, ext);
  const allowed = new Set([...raw.matchAll(/tasteful-allow:\s*([a-z0-9-]+)/g)].map((m) => m[1]));
  const rel = relative(process.cwd(), file);
  const hit = (rule, level, re, msg, { text = false, max = 3 } = {}) => {
    const hay = text ? textOf(src, ext) : src;
    let n = 0;
    for (const m of hay.matchAll(new RegExp(re.source, re.flags.includes('g') ? re.flags : re.flags + 'g'))) {
      if (allowed.has(rule)) {
        add(rule, 'justified', rel, lineOf(hay, m.index), msg);
        return;
      }
      add(rule, level, rel, lineOf(hay, m.index), `${msg}: \`${m[0].slice(0, 70).replace(/\s+/g, ' ')}\``);
      if (++n >= max) return;
    }
  };

  // ---- colour & surface
  hit('purple-gradient', 'error', /\bfrom-(purple|violet|indigo|fuchsia|pink)-\d{2,3}\b[^"'`]*\b(via|to)-(blue|indigo|purple|pink|violet|cyan|fuchsia)-\d{2,3}/, 'purple→blue/pink gradient as identity');
  for (const m of src.matchAll(/(linear|radial|conic)-gradient\(([^;{}]{0,300})\)/g)) {
    const stops = [...m[2].matchAll(/#[0-9a-f]{3,8}\b|rgba?\([^)]+\)|oklch\([^)]+\)|hsla?\([^)]+\)/gi)].map((x) => parseColor(x[0])).filter(Boolean);
    const hues = stops.map((c) => rgbToOklch(c)).filter((o) => o.c > 0.09).map((o) => o.h);
    if (hues.filter((h) => h >= 255 && h <= 345).length >= 2 && !allowed.has('purple-gradient'))
      add('purple-gradient', 'error', rel, lineOf(src, m.index), 'gradient with two saturated violet/blue/pink stops');
  }
  hit('gradient-text', 'error', /\bbg-clip-text\b|background-clip:\s*text|-webkit-background-clip:\s*text|text-fill-color:\s*transparent/, 'gradient text');
  const blurCount = (src.match(/\bbackdrop-blur(-\w+)?\b|backdrop-filter:\s*blur/g) || []).length;
  if (blurCount > 3) add('glass-everywhere', allowed.has('glass-everywhere') ? 'justified' : 'warn', rel, 1, `backdrop blur used ${blurCount}× (glassmorphism needs a reason: something real behind it)`);
  hit('neon-glow', 'warn', /shadow-\[0_0_\d{2,}px[^\]]*\]|box-shadow:\s*0\s+0\s+\d{2,}px\s+(?:\d+px\s+)?(#|rgba?\()(?!0,\s*0,\s*0)|drop-shadow-\[0_0_|\bshadow-(purple|violet|indigo|fuchsia|pink|cyan|blue)-\d{3}\/\d+/, 'coloured glow');
  hit('blur-blobs', 'warn', /\bblur-(2xl|3xl)\b[^"'`]*\brounded-full\b|\brounded-full\b[^"'`]*\bblur-(2xl|3xl)\b|filter:\s*blur\((4\d|[5-9]\d|\d{3})px\)/, 'blurred blob/aurora background');
  hit('dot-grid', 'warn', /radial-gradient\([^)]*(1|1\.5|2)px[^)]*transparent[^)]*\)[^;]*;\s*background-size:\s*\d{1,2}px|bg-\[radial-gradient\(|bg-grid|bg-dot/, 'dot/grid background pattern by default');

  // ---- typography
  for (const m of src.matchAll(/font-family:\s*([^;}{]+)/g)) {
    const first = m[1].split(',')[0].replace(/["']/g, '').trim();
    if (AI_FONTS.test(first) && !/var\(/.test(first)) {
      if (allowed.has('ai-default-font')) add('ai-default-font', 'justified', rel, lineOf(src, m.index), first);
      else add('ai-default-font', 'warn', rel, lineOf(src, m.index), `primary font "${first}" is an AI default: justify it in the direction (tasteful-allow: ai-default-font <why>) or pick from fonts.md`);
    }
  }
  hit('ai-default-font', 'warn', /fonts\.googleapis\.com\/css2?\?family=(Inter|Roboto|Open\+Sans|Poppins|Montserrat|Lato|Nunito)\b|next\/font\/google['"][^\n]*\b(Inter|Roboto|Poppins|Montserrat)\b|\bimport\s*\{\s*(Inter|Roboto|Poppins|Montserrat)\s*\}/, 'AI-default font loaded');
  hit('banned-font', 'error', /Cabinet Grotesk|cabinet-grotesk|Clash Display|clash-display|Clash Grotesk|Bricolage[ +]Grotesque|family=Archivo:wdth|api\.fontshare\.com/i, 'banned or non-Figma font (Google Fonts only; Cabinet Grotesk, Bricolage Grotesque, wide Archivo and Fontshare faces are out)');
  hit('tiny-text', 'error', /\btext-\[(\d|1[0-3])(\.\d+)?px\]|\btext-xs\b|font-size:\s*(\d|1[0-3])(\.\d+)?px|font-size:\s*0\.(?:[0-7]\d*|8(?:[0-6]\d*)?)rem\b/, 'text below 14px (tiny notes and labels are vetoed)');

  // ---- components & finishing
  hit('transition-all', 'error', /\btransition-all\b|transition:\s*all\b|transition-property:\s*all\b/, 'transition on all properties (animate transform/opacity/colour explicitly)');
  hit('generic-ease', 'warn', /transition(-timing-function)?:[^;]*(?<![-\w])(ease|ease-in-out|ease-in)(?![-\w])|(?<![-\w])ease-in-out(?=["'\s`])/, 'generic CSS easing (use a token curve)', { max: 2 });
  hit('emoji', 'error', /[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}](?<![©®™])/u, 'emoji in interface text', { text: true });
  hit('sparkles', 'warn', /\bSparkles\b|\bWand2?\b|\bMagic(Wand)?\b(?=[\s,}])/, 'sparkle/magic icon');
  hit('default-shadcn', 'warn', /\brounded-(xl|2xl)\b[^"'`\n]*\bshadow-(lg|xl|2xl)\b|\bshadow-(lg|xl|2xl)\b[^"'`\n]*\brounded-(xl|2xl)\b/, 'untouched rounded-xl + shadow-lg card default', { max: 2 });
  const boxBorders = [...src.matchAll(/class(Name)?=["'`{][^"'`]*\bborder\b(?!-[blrtxy]\b|-(none|0)\b)[^"'`]*["'`}]/g)].filter((m) => !/\b(input|table|td|th|select|textarea|field)\b/i.test(m[0]));
  if (boxBorders.length >= 3 && !allowed.has('boxed-containers')) add('boxed-containers', 'warn', rel, lineOf(src, boxBorders[0].index), `${boxBorders.length} elements with a full border class: separate areas with space, surface contrast or type instead`);
  const cssBorders = [...src.matchAll(/([.#][\w-]*(card|container|panel|box|section|tile|wrapper|feature)[\w-]*)[^{]*\{[^}]*\bborder:\s*(?!none|0\b)/gi)];
  if (cssBorders.length >= 2 && !allowed.has('boxed-containers')) add('boxed-containers', 'warn', rel, lineOf(src, cssBorders[0].index), `${cssBorders.length} container selectors with borders (${cssBorders.slice(0, 3).map((m) => m[1]).join(', ')})`);
  const eyebrows = [...src.matchAll(/\buppercase\b[^"'`\n]*\btracking-(wide|wider|widest|\[0\.\d+em\])\b[^"'`\n]*\btext-(xs|sm)\b|\btext-(xs|sm)\b[^"'`\n]*\buppercase\b[^"'`\n]*\btracking-|text-transform:\s*uppercase;[^}]*letter-spacing:\s*0?\.\d+em[^}]*font-size:\s*(1[0-3]px|0\.[6-8]\d*rem)/g)];
  if (eyebrows.length >= 2 && !allowed.has('eyebrows')) add('eyebrows', 'error', rel, lineOf(src, eyebrows[0].index), `${eyebrows.length} small-uppercase-tracked labels (eyebrows): keep at most one, where it carries real information`);

  // ---- separator lines (vetoed by the user in every design, unless requested or in an attached reference)
  {
    const sepHits = [];
    for (const m of src.matchAll(/<hr\b/gi)) sepHits.push([m.index, '<hr>']);
    for (const m of src.matchAll(/class(Name)?=["'`{][^"'`]*\b(border-[tby](?:-\d+)?|divide-[xy](?:-\d+)?)\b[^"'`]*["'`}]/g))
      if (!/\b(input|select|textarea)\b/i.test(m[0])) sepHits.push([m.index, m[2]]);
    for (const m of src.matchAll(/([^{}@;]+)\{([^{}]*)\}/g)) {
      const sel = m[1].trim(), body = m[2];
      const b = body.match(/border-(top|bottom|block-start|block-end|block)\s*:\s*(?!none|0\b|0px)[^;]+|border-(top|bottom)-width\s*:\s*(?!0)[\d.]+px/);
      // A line can also be drawn as a hard 1–2px shadow, or as a 1–2px tall pseudo-element with a background.
      const sh = body.match(/box-shadow\s*:\s*(?!inset)[^;]*?(?:^|[\s:,])(?:0\s+-?[12]px|-?[12]px\s+0)\s+0(?:px)?(?:\s+0(?:px)?)?\s+(?:var\(|#|rgb|oklch|hsl|[a-z])/);
      const bar = /::?(before|after)/.test(sel) && /(^|[;\s])(height|block-size)\s*:\s*(1|1\.5|2)px/.test(body) && /background/.test(body);
      const hit = b || sh || (bar ? [`${sel.match(/::?(before|after)/)[0]} 1–2px bar`] : null);
      if (!hit) continue;
      if (/\b(input|select|textarea|field|search|btn|button)\b|::placeholder|(^|[\s>+~,])a(\b|:|\[)|caret|arrow|tooltip/i.test(sel)) continue;
      if (b && /::?(before|after)/.test(sel)) continue;
      sepHits.push([m.index, `${sel.slice(0, 40)} { ${hit[0].slice(0, 40)} }`]);
    }
    if (sepHits.length) {
      if (allowed.has('separator-lines')) add('separator-lines', 'justified', rel, lineOf(src, sepHits[0][0]), `${sepHits.length} separator lines (allowed by the user)`);
      // With --url the rendered pass is authoritative (it can tell list rules from band lines); static hits become info.
      else for (const [idx, what] of sepHits.slice(0, 4)) add('separator-lines', args.url ? 'info' : 'error', rel, lineOf(src, idx), `possible separator line: \`${what}\` (divider lines are vetoed, list items included; connecting lines like timelines are fine)`);
    }
  }

  hit('mono-dot-microcopy', 'warn', /[\p{L}\d)]\s[·•]\s[\p{L}\d(]/u, 'microcopy chained with "·" (write a sentence, or put the facts where they matter)', { text: true, max: 2 });
  hit('icon-in-circle', 'warn', /\b(w|h|size)-1[0-4]\b[^"'`\n]*\brounded-(full|xl|lg)\b[^"'`\n]*\bbg-\w+-(50|100|500\/10)\b|\bbg-\w+-(50|100|500\/10)\b[^"'`\n]*\brounded-(full|xl|lg)\b[^"'`\n]*\bitems-center\b[^"'`\n]*\bjustify-center\b/, 'icon inside a tinted circle/square (the feature-card tell)', { max: 2 });
  const lucide = (src.match(/from ['"]lucide-react['"]/g) || []).length ? (src.match(/import\s*\{([^}]+)\}\s*from ['"]lucide-react['"]/)?.[1].split(',').length || 0) : 0;
  if (lucide >= 8) add('generic-icons', 'warn', rel, 1, `${lucide} Lucide icons imported in one file: icons only where they help recognition, consider custom or none`);
  hit('badge-pills', 'warn', />\s*(New|Beta|Novo|AI|Hot|Popular|Most popular|Mais popular)\s*</, 'decorative badge', { max: 2 });
  hit('placeholder-image', 'error', /picsum\.photos|placehold\.co|placeholder\.com|via\.placeholder|dummyimage\.com|placekitten|source\.unsplash\.com\/random|images\.unsplash\.com\/photo-[\w-]+\?(?![^"']*ixlib)/, 'placeholder or hot-linked random image');
  hit('outline-none', 'warn', /\boutline-none\b|outline:\s*(none|0)\b/, 'focus outline removed (ensure a :focus-visible replacement)', { max: 1 });
  for (const [re, level, msg] of SLOP_COPY) hit('slop-copy', level, re, msg, { text: true, max: 2 });
  hit('em-dash', 'warn', /\s—\s|\w—\w/, 'em dash in interface copy (rewrite with comma, colon or full stop)', { text: true, max: 3 });
  hit('three-feature-grid', 'info', /\b(md|lg):grid-cols-3\b/, '3-column grid (fine if the content has three real items; not as the feature-card reflex)', { max: 1 });
  hit('fade-up-everything', 'warn', /(data-aos=["']fade-up["'][\s\S]*){4}|(whileInView[\s\S]{0,200}y:\s*\d+[\s\S]*){4}/, 'same fade-up reveal on many elements');
}

// Cross-file checks
const all = files.map((f) => readFileSync(f, 'utf8')).join('\n');
const usesMotion = /@keyframes|animation:|transition:|gsap|framer-motion|motion\/react|whileInView|requestAnimationFrame/.test(all);
if (files.length && usesMotion && !/prefers-reduced-motion|useReducedMotion|reducedMotion|motion-reduce:/.test(all))
  add('no-reduced-motion', 'error', '(project)', 0, 'animations or transitions without any prefers-reduced-motion handling');
if (files.length && /<(button|a|input)\b/i.test(all) && !/:focus-visible|focus-visible:/.test(all))
  add('no-focus-visible', 'error', '(project)', 0, 'interactive elements but no :focus-visible styles anywhere');
const families = new Set([...all.matchAll(/font-family:\s*([^;}{]+)/g)].map((m) => m[1].split(',')[0].replace(/["']/g, '').trim()).filter((f) => !/inherit|var\(|fallback/i.test(f)));
if (families.size > 3) add('too-many-fonts', 'warn', '(project)', 0, `${families.size} font families (${[...families].join(', ')}): max 2, or 3 with a mono for data/code`);
const sectionPads = [...all.matchAll(/<section[^>]*class(Name)?=["'`][^"'`]*\b(py-\d+|p-\d+)\b/g)].map((m) => m[2]);
if (sectionPads.length >= 4 && new Set(sectionPads).size === 1) add('same-section-padding', 'warn', '(project)', 0, `every section uses ${sectionPads[0]}: vary rhythm by content weight`);
const pads = [...all.matchAll(/section[^{]*\{[^}]*padding(-block)?:\s*([^;]+);/g)].map((m) => m[2].trim());
if (pads.length >= 4 && new Set(pads).size === 1) add('same-section-padding', 'warn', '(project)', 0, `every section rule pads ${pads[0]}`);

// ---- rendered pass
if (args.url) {
  const { launch, resolveTarget, settle, scrollThrough } = await import('./lib/browser.mjs');
  const { url, close } = await resolveTarget(args.url);
  const browser = await launch();
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  try { await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 }); } catch {}
  await settle(page, 800);
  await scrollThrough(page, { pause: 80 });
  const r = await page.evaluate(() => {
    for (const d of document.querySelectorAll('[data-tasteful-demo]')) d.remove(); // deliberate demonstrations of anti-patterns
    const vis = (e) => { const b = e.getBoundingClientRect(); const s = getComputedStyle(e); return b.width > 0 && b.height > 0 && s.visibility !== 'hidden' && +s.opacity > 0.05; };
    const text = document.body.innerText;
    const emoji = [...text.matchAll(/[\p{Extended_Pictographic}]/gu)].map((m) => m[0]).filter((c) => !'©®™'.includes(c));
    const heads = [...document.querySelectorAll('h1,h2,h3')].filter(vis);
    let eyebrows = 0;
    const eyebrowTexts = [];
    for (const h of heads) {
      let prev = h.previousElementSibling;
      if (!prev && h.parentElement) prev = h.parentElement.previousElementSibling;
      if (!prev || !vis(prev)) continue;
      const s = getComputedStyle(prev);
      const small = parseFloat(s.fontSize) <= 15 && prev.innerText.trim().length < 40 && prev.innerText.trim().length > 1;
      const tracked = s.textTransform === 'uppercase' || parseFloat(s.letterSpacing) / parseFloat(s.fontSize) > 0.04 || /mono/i.test(s.fontFamily);
      if (small && tracked) { eyebrows++; eyebrowTexts.push(prev.innerText.trim()); }
    }
    let boxed = 0;
    for (const e of document.querySelectorAll('div, section, article, li, aside')) {
      if (!vis(e)) continue;
      const s = getComputedStyle(e);
      const b = e.getBoundingClientRect();
      if (b.width > 140 && b.height > 80 && ['Top', 'Right', 'Bottom', 'Left'].every((k) => s[`border${k}Style`] !== 'none' && parseFloat(s[`border${k}Width`]) > 0)) boxed++;
    }
    const fams = {};
    for (const e of document.querySelectorAll('body *')) {
      if (![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
      const f = getComputedStyle(e).fontFamily.split(',')[0].replace(/["']/g, '').trim();
      fams[f] = (fams[f] || 0) + 1;
    }
    // Separator lines: <hr>, a single top/bottom border, a hard 1–2px shadow or a 1–2px tall bar. Vertical lines
    // (timeline threads that connect items) are not dividers and are not checked.
    const seps = [];
    for (const e of document.querySelectorAll('body *')) {
      if (['INPUT', 'SELECT', 'TEXTAREA', 'A', 'BUTTON', 'svg', 'path', 'line', 'CANVAS', 'IMG', 'VIDEO'].includes(e.tagName)) continue;
      if (!vis(e)) continue;
      const s = getComputedStyle(e);
      if (s.display.startsWith('inline')) continue;
      const b = e.getBoundingClientRect();
      if (b.width < 120) continue;
      const side = (k) => s[`border${k}Style`] !== 'none' && parseFloat(s[`border${k}Width`]) > 0;
      const t = side('Top'), bt = side('Bottom'), l = side('Left'), rr = side('Right');
      const oneSide = (t || bt) && !(l && rr);
      const thinFill = b.height <= 2 && s.backgroundColor !== 'rgba(0, 0, 0, 0)' && !e.children.length;
      // hard outer shadow offset 1–2px on one axis, no blur: a drawn line
      const hardShadow = s.boxShadow !== 'none' && s.boxShadow.split(/,(?![^(]*\))/).some((part) => {
        if (/inset/.test(part)) return false;
        const n = (part.replace(/rgba?\([^)]*\)|oklch\([^)]*\)|color\([^)]*\)/g, '').match(/-?[\d.]+px/g) || []).map(parseFloat);
        if (n.length < 3) return false;
        const [x, y, blur] = n;
        return blur === 0 && ((x === 0 && Math.abs(y) >= 0.5 && Math.abs(y) <= 2) || (y === 0 && Math.abs(x) >= 0.5 && Math.abs(x) <= 2));
      });
      let pseudo = null;
      for (const ps of ['::before', '::after']) {
        const q = getComputedStyle(e, ps);
        if (q.content === 'none' || q.display === 'none') continue;
        const h = parseFloat(q.height), w = parseFloat(q.width) || b.width;
        if (h > 0 && h <= 2 && w >= 120 && q.backgroundColor !== 'rgba(0, 0, 0, 0)') pseudo = ps;
      }
      if (e.closest('figure, svg, [role=img], [class*=chart], [class*=graph], [class*=spark]')) continue; // chart marks, not separators
      if (e.tagName === 'HR' || oneSide || thinFill || hardShadow || pseudo)
        seps.push(`${e.tagName.toLowerCase()}${typeof e.className === 'string' && e.className.trim() ? '.' + e.className.trim().split(/\s+/)[0] : ''} (${Math.round(b.width)}px, ${e.tagName === 'HR' ? 'hr' : thinFill ? 'thin bar' : hardShadow ? '1px shadow line' : pseudo ? pseudo + ' line' : t ? 'border-top' : 'border-bottom'})`);
    }
    // Heading followed by a smaller, lighter subtitle line.
    // Text split into two columns: two text-only siblings set side by side (quote left, paragraph right).
    const splits = [];
    const textOnly = (e) => e instanceof HTMLElement && vis(e) && (e.innerText || "").trim().length >= 40 && !e.querySelector('img, picture, video, svg, canvas, input, button, table') && !e.closest('nav, header, footer, form, table, [data-tasteful-demo]');
    for (const parent of document.querySelectorAll('body *')) {
      if (parent.closest('[data-tasteful-scroller]')) continue; // panels of a horizontal track, not text columns
      const kids = [...parent.children].filter(textOnly);
      for (let i = 0; i < kids.length; i++) for (let j = i + 1; j < kids.length; j++) {
        const a = kids[i].getBoundingClientRect(), b = kids[j].getBoundingClientRect();
        const side = a.right <= b.left + 2 || b.right <= a.left + 2;
        const vOverlap = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
        if (side && vOverlap > Math.min(a.height, b.height) * 0.5 && Math.abs(a.left - b.left) > 200)
          splits.push(`“${kids[i].innerText.trim().slice(0, 28)}” | “${kids[j].innerText.trim().slice(0, 28)}”`);
      }
    }
    const subs = [];
    const lum = (c) => { const m = c.match(/[\d.]+/g); if (!m) return 0; const [r, g, b] = m.map(Number); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
    for (const h of document.querySelectorAll('h1, h2, h3, h4')) {
      if (!vis(h)) continue;
      let n = h.nextElementSibling;
      if (!n && h.parentElement) n = h.parentElement.nextElementSibling;
      if (!n || !vis(n) || !n.innerText.trim() || n.innerText.trim().length > 220 || n.querySelector('h1,h2,h3,h4,button,input')) continue;
      const hs = getComputedStyle(h), ns = getComputedStyle(n);
      // The vetoed form is a short or small grey line stacked right under the heading. A real paragraph at body
      // size, or text set beside the heading (Linear's title-left, text-right head), is not a subtitle.
      const hr = h.getBoundingClientRect(), nr = n.getBoundingClientRect();
      if (nr.left >= hr.right - 4 || nr.top < hr.bottom - 4) continue;
      const len = n.innerText.trim().length, nfs = parseFloat(ns.fontSize);
      if (nfs >= 16 && len >= 110) continue;
      const smaller = nfs < parseFloat(hs.fontSize) * 0.8;
      const lighter = ns.color !== hs.color && Math.abs(lum(ns.color) - lum(hs.color)) > 25;
      if (smaller && lighter) subs.push(`“${h.innerText.trim().slice(0, 30)}” + “${n.innerText.trim().slice(0, 40)}”`);
    }
    // Ground colour and display face, for the convergence defaults.
    const bgOf = (el) => { let n = el; while (n) { const c = getComputedStyle(n).backgroundColor; if (c && c !== 'rgba(0, 0, 0, 0)') return c; n = n.parentElement; } return 'rgb(255, 255, 255)'; };
    const mainEl = document.querySelector('main') || document.body;
    const ground = bgOf(mainEl);
    const h = document.querySelector('h1') || document.querySelector('h2');
    const display = h ? getComputedStyle(h).fontFamily.split(',')[0].replace(/["']/g, '').trim() : null;
    // Monospaced faces outside code (banned by the user): headings, leads, buttons, body.
    const monoRe = /mono|courier|code|consol|menlo|monaco|monospace/i;
    const monoText = [...document.querySelectorAll('h1, h2, h3, p, li, button, a, label, blockquote, q, dt, dd')]
      .filter((e) => vis(e) && !e.closest('pre, code, kbd, samp, table') && e.innerText.trim().length > 2 && monoRe.test(getComputedStyle(e).fontFamily.split(',')[0]))
      .map((e) => `${e.tagName.toLowerCase()} “${e.innerText.trim().slice(0, 30)}” (${getComputedStyle(e).fontFamily.split(',')[0].replace(/["']/g, '')})`);
    // Text colours on readable text (outside code and demo areas), weighted by characters.
    const textCols = {}, paras = [];
    for (const e of document.querySelectorAll('body *')) {
      if (!vis(e) || e.closest('pre, code, svg, [data-tasteful-demo], picture, figure .shot, .wipe')) continue;
      const own = [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent.trim()).join('');
      if (own.length < 12) continue;
      // Compare only text sitting on the page ground: inverse bands (light text on a dark band) are a different context.
      let bgEl = e, bgc = 'rgba(0, 0, 0, 0)';
      while (bgEl && (bgc = getComputedStyle(bgEl).backgroundColor) === 'rgba(0, 0, 0, 0)') bgEl = bgEl.parentElement;
      if (bgEl && bgEl !== document.body && bgEl !== document.documentElement && bgc !== getComputedStyle(document.body).backgroundColor) continue;
      const c = getComputedStyle(e).color;
      if (/rgba\([^)]*,\s*0\)$/.test(c) || +getComputedStyle(e).opacity === 0) continue; // invisible text (e.g. not yet typed)
      textCols[c] = (textCols[c] || 0) + own.length;
      if (own.length >= 60) paras.push({ c, fs: parseFloat(getComputedStyle(e).fontSize), t: own.slice(0, 40) });
    }
    // Accent candidates: backgrounds of buttons/links and the most chromatic fills.
    const fills = [...document.querySelectorAll('a, button, .btn, [class*=accent], [class*=stop]')].filter(vis).map((e) => [getComputedStyle(e).backgroundColor, getComputedStyle(e).color]).flat();
    return { splits: [...new Set(splits)], emoji: [...new Set(emoji)].slice(0, 12), eyebrows, eyebrowTexts: eyebrowTexts.slice(0, 6), boxed, fams, seps, subs, ground, display, monoText, textCols, paras, fills };
  });
  if (r.emoji.length) add('emoji', 'error', '(rendered)', 0, `emoji on screen: ${r.emoji.join(' ')}`);
  if (r.splits.length && !/tasteful-allow:\s*split-text/.test(all))
    add('split-text', 'error', '(rendered)', 0, `${r.splits.length} text blocks split into two columns side by side: ${r.splits.slice(0, 12).join(' · ')}. Stack text on one axis; give the width to the visual`);
  if (r.eyebrows >= 2) add('eyebrows', 'error', '(rendered)', 0, `${r.eyebrows} eyebrow labels above headings: ${r.eyebrowTexts.map((t) => `“${t}”`).join(', ')}`);
  if (r.seps.length && !/tasteful-allow:\s*separator-lines/.test(all))
    add('separator-lines', 'error', '(rendered)', 0, `${r.seps.length} separator lines on screen: ${r.seps.slice(0, 5).join(', ')} (divider lines are vetoed, list items and table rows included)`);
  if (r.monoText.length && !/tasteful-allow:\s*mono-display/.test(all))
    add('mono-display', 'error', '(rendered)', 0, `monospaced face outside code on ${r.monoText.length} elements: ${r.monoText.slice(0, 4).join(', ')} (banned; mono only for code, fonts.md)`);
  {
    const cols = Object.entries(r.textCols).sort((a, b) => b[1] - a[1]);
    const total = cols.reduce((s, [, n]) => s + n, 0) || 1;
    const big = cols.filter(([, n]) => n / total > 0.05);
    // A second text tone is fine when it reads (the bar sites all use one: Linear, Mercury). What gets flagged is a
    // washed-out tone (under 4.5:1 on the ground) or a spread of three or more tones.
    const rgb = (c) => (c.match(/[\d.]+/g) || [0, 0, 0]).slice(0, 3).map(Number);
    const L = (c) => { const v = rgb(c).map((x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
    const cr = (a, b) => { const [x, y] = [L(a), L(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
    const weak = big.filter(([c]) => cr(c, r.ground) < 4.5);
    // Paragraphs (≥ 60 characters, below display size) in a tone other than the main ink: rejected twice by the
    // user even at 7:1. A second tone is only for the quieter half of one display sentence.
    // The main ink is the strongest tone carrying real text (the faded one can even be the most used).
    const ink = big.map(([c]) => c).sort((a, b) => cr(b, r.ground) - cr(a, r.ground))[0];
    const faded = r.paras.filter((x) => x.c !== ink && x.fs < 34 && cr(x.c, r.ground) < cr(ink, r.ground) - 1.5);
    if (faded.length && !/tasteful-allow:\s*faded-paragraph/.test(all))
      add('faded-paragraph', 'error', '(rendered)', 0, `${faded.length} paragraphs in a fainter tone than the main ink: ${faded.slice(0, 3).map((x) => `“${x.t}” (${x.c}, ${x.fs}px)`).join(' · ')}. Paragraphs use the primary ink at lead size`);
    if ((weak.length || big.length > 2) && !/tasteful-allow:\s*grey-text/.test(all))
      add('grey-text', 'warn', '(rendered)', 0, weak.length
        ? `washed-out text tone: ${weak.map(([c]) => `${c} at ${cr(c, r.ground).toFixed(1)}:1`).join(', ')} on the ground. A second tone must still read (≥ 4.5:1, aim for 7:1)`
        : `${big.length} text tones carry readable text (${big.map(([c, n]) => `${c} ${Math.round((n / total) * 100)}%`).join(', ')}): keep primary + one secondary`);
    const sat = [...new Set(r.fills)].map((c) => [c, parseColor(c)]).filter(([, rgb]) => rgb && rgb.a > 0.5).map(([c, rgb]) => [c, rgbToOklch(rgb)]).filter(([, o]) => o.c > 0.15);
    if (sat.length && !/tasteful-allow:\s*saturated-accent/.test(all))
      add('saturated-accent', 'warn', '(rendered)', 0, `saturated accent ${sat.slice(0, 3).map(([c, o]) => `${c} (C ${o.c.toFixed(2)})`).join(', ')}: keep accent chroma ≤ 0.15 (color.md)`);
  }
  if (r.subs.length >= 2 && !/tasteful-allow:\s*subtitle-stack/.test(all))
    add('subtitle-stack', 'error', '(rendered)', 0, `${r.subs.length} headings followed by a smaller grey subtitle: ${r.subs.slice(0, 3).join(' · ')}`);
  {
    const g = parseColor(r.ground);
    const o = g ? rgbToOklch(g) : null;
    if (o && o.l > 0.9 && o.c >= 0.006 && o.c <= 0.06 && o.h >= 45 && o.h <= 110 && !/tasteful-allow:\s*warm-paper-default/.test(all))
      add('warm-paper-default', 'warn', '(rendered)', 0, `warm beige/cream ground ${r.ground}: the model's "tasteful" reflex, not the bar (convergence.md). Choose the ground from the brand, or justify with tasteful-allow: warm-paper-default <reason>`);
    if (r.display && /^(Instrument Serif|Newsreader|Fraunces|Gambetta|Playfair Display|DM Serif Display|Cormorant( Garamond)?)$/i.test(r.display) && !/tasteful-allow:\s*tasteful-default-font/.test(all))
      add('tasteful-default-font', 'warn', '(rendered)', 0, `display face ${r.display} is a convergence default (convergence.md); 7 of 11 bar sites use a sans display. Justify with tasteful-allow: tasteful-default-font <reason>`);
  }
  if (r.boxed >= 4) add('boxed-containers', 'warn', '(rendered)', 0, `${r.boxed} large containers with a full border on screen`);
  const famList = Object.entries(r.fams).sort((a, b) => b[1] - a[1]).map(([f]) => f);
  if (famList.length && AI_FONTS.test(famList[0])) add('ai-default-font', 'warn', '(rendered)', 0, `dominant rendered font is ${famList[0]}`);
  if (famList.length > 3) add('too-many-fonts', 'warn', '(rendered)', 0, `rendered families: ${famList.join(', ')}`);
  await browser.close();
  await close();
}

// ---- report
const order = { error: 0, warn: 1, info: 2, justified: 3 };
findings.sort((a, b) => order[a.level] - order[b.level] || a.rule.localeCompare(b.rule));
const counts = Object.fromEntries(['error', 'warn', 'info', 'justified'].map((l) => [l, findings.filter((f) => f.level === l).length]));
const md = [
  `# vibe-lint`, '', `${files.length} files scanned${args.url ? ` + rendered ${args.url}` : ''}. **${counts.error} errors, ${counts.warn} warnings**, ${counts.info} info, ${counts.justified} justified.`, '',
  ...findings.map((f) => `- [${f.level}] \`${f.rule}\` ${f.file}${f.line ? `:${f.line}` : ''} — ${f.msg}`),
  '', 'Each rule is explained, with the fix, in references/anti-patterns.md.',
].join('\n');
if (args.out) {
  mkdirSync(args.out, { recursive: true });
  writeFileSync(join(args.out, 'vibe-lint.md'), md);
  writeFileSync(join(args.out, 'vibe-lint.json'), JSON.stringify({ counts, findings }, null, 2));
}
console.log(args.json ? JSON.stringify({ counts, findings }, null, 2) : md);
process.exit(counts.error ? 1 : 0);
