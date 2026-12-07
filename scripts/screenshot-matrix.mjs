#!/usr/bin/env node
// screenshot-matrix.mjs — render a build (URL or local path) across breakpoints, themes and states.
//
//   node scripts/screenshot-matrix.mjs <url|path> [--out ./tasteful-shots] [--widths 360,390,...]
//        [--themes light,dark|auto] [--theme-attr data-theme] [--no-full] [--no-states] [--reduced] [--scroll-states]
//        [--quick]   (only 390, 1440 and the landscape phone: use between small edits)
//
// Default widths: 360, 390, 768, 1024, 1280, 1440, 1920, 2560 + phone landscape 844x390.
// For every width: fold.png (first viewport) and full.jpg (whole page after a scroll-through so
// lazy images and reveals have fired). States (at 1440): hover of the first primary controls and
// keyboard focus of the first tab stops, plus a report of controls whose focus is invisible.
// --reduced adds a 1440 pass with prefers-reduced-motion: reduce.
// --scroll-states adds viewport frames at 0/20/40/60/80/100% of the page (wheel-driven, at 1440 and 390),
// because full-page shots only show the initial state of scroll-driven effects (pins, scrubs, drawn lines).
// Writes index.html (contact sheet) and report.json in --out. Look at the images, not only the report.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { launch, settle, scrollThrough, parseArgs, resolveTarget } from './lib/browser.mjs';

const args = parseArgs();
if (!args._[0]) {
  console.error('usage: node scripts/screenshot-matrix.mjs <url|path> [--out dir] [--widths a,b] [--themes light,dark|auto] [--quick] [--reduced]');
  process.exit(1);
}
const { url, close } = await resolveTarget(args._[0]);
const out = resolve(args.out || 'tasteful-shots');
mkdirSync(join(out, 'states'), { recursive: true });

const HEIGHTS = { 360: 740, 390: 844, 768: 1024, 1024: 768, 1280: 800, 1440: 900, 1920: 1080, 2560: 1440 };
let sizes = args.quick
  ? [[390, 844], [1440, 900], [844, 390]]
  : (args.widths ? String(args.widths).split(',').map(Number) : [360, 390, 768, 1024, 1280, 1440, 1920, 2560])
      .map((w) => [w, HEIGHTS[w] || Math.round(w * 0.625)])
      .concat(args.widths ? [] : [[844, 390]]);

const browser = await launch();
const report = { url, shots: [], states: [], focusInvisible: [], consoleErrors: [] };

async function newPage(w, h, theme, reduced) {
  const mobile = w < 900; // phones, small tablets and the landscape phone get touch + mobile viewport
  const ctx = await browser.newContext({
    viewport: { width: w, height: h }, deviceScaleFactor: w <= 900 ? 2 : 1, isMobile: mobile, hasTouch: mobile,
    colorScheme: theme === 'dark' ? 'dark' : 'light', reducedMotion: reduced ? 'reduce' : 'no-preference',
  });
  const page = await ctx.newPage();
  page.on('console', (m) => m.type() === 'error' && report.consoleErrors.length < 30 && report.consoleErrors.push(m.text().slice(0, 200)));
  page.on('pageerror', (e) => report.consoleErrors.length < 30 && report.consoleErrors.push(String(e).slice(0, 200)));
  try {
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 });
  } catch (e) {
    console.error('navigation warning:', e.message.split('\n')[0]);
  }
  if (theme && args['theme-attr']) {
    await page.evaluate(([attr, t]) => document.documentElement.setAttribute(attr, t), [args['theme-attr'], theme]);
  }
  await settle(page, 900);
  return { ctx, page };
}

// Decide themes: explicit list, or "auto" = dark too if the page reacts to prefers-color-scheme.
let themes = String(args.themes || 'auto').split(',');
if (themes[0] === 'auto') {
  const { ctx, page } = await newPage(1440, 900, 'light');
  const hasDark = await page.evaluate(() => {
    for (const s of document.styleSheets) {
      let rules;
      try { rules = s.cssRules; } catch { continue; }
      for (const r of rules) if (r.media && /prefers-color-scheme:\s*dark/.test(r.media.mediaText)) return true;
    }
    return false;
  });
  await ctx.close();
  themes = hasDark || args['theme-attr'] ? ['light', 'dark'] : ['light'];
}

for (const theme of themes) {
  for (const [w, h] of sizes) {
    const tag = `w${w}x${h}-${theme}`;
    const { ctx, page } = await newPage(w, h, theme);
    await page.screenshot({ path: join(out, `${tag}-fold.png`) });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    let full = null;
    if (!args['no-full']) {
      await scrollThrough(page, { pause: 120 });
      await page.evaluate(() => scrollTo(0, 0));
      await page.waitForTimeout(500);
      full = `${tag}-full.jpg`;
      try {
        await page.screenshot({ path: join(out, full), fullPage: true, type: 'jpeg', quality: 70, timeout: 60000 });
      } catch (e) {
        full = null;
        console.error(`${tag}: full-page failed: ${e.message.split('\n')[0]}`);
      }
    }
    report.shots.push({ width: w, height: h, theme, fold: `${tag}-fold.png`, full, horizontalOverflowPx: overflow });
    if (overflow > 1) console.warn(`! ${tag}: horizontal overflow ${overflow}px`);
    await ctx.close();
  }
}

// ---- interaction states at 1440 ----
if (!args['no-states']) {
  const { ctx, page } = await newPage(1440, 900, themes[0]);
  const targets = await page.evaluate(() => {
    const els = [...document.querySelectorAll('button, a[href], input, select, textarea, summary, [role=button], [tabindex="0"]')];
    const vis = els.filter((e) => {
      const r = e.getBoundingClientRect();
      const s = getComputedStyle(e);
      return r.width > 8 && r.height > 8 && r.top < innerHeight * 3 && s.visibility !== 'hidden' && +s.opacity > 0.1;
    });
    // Prefer things styled as controls (own background or border) over plain text links.
    const score = (e) => {
      const s = getComputedStyle(e);
      return (s.backgroundColor !== 'rgba(0, 0, 0, 0)' ? 2 : 0) + (s.borderStyle !== 'none' ? 1 : 0) + (e.tagName === 'BUTTON' ? 1 : 0);
    };
    return vis.sort((a, b) => score(b) - score(a)).slice(0, 6).map((e, i) => {
      e.setAttribute('data-tasteful-state', String(i));
      return i;
    });
  });
  const clipOf = async (sel) => {
    const box = await page.locator(sel).first().boundingBox();
    if (!box) return null;
    const pad = 28;
    return { x: Math.max(0, box.x - pad), y: Math.max(0, box.y - pad), width: Math.min(1440, box.width + pad * 2), height: box.height + pad * 2 };
  };
  for (const i of targets) {
    const sel = `[data-tasteful-state="${i}"]`;
    try {
      await page.locator(sel).first().scrollIntoViewIfNeeded({ timeout: 3000 });
      const clip = await clipOf(sel);
      if (!clip) continue;
      await page.mouse.move(0, 0);
      await page.waitForTimeout(250);
      await page.screenshot({ path: join(out, 'states', `rest-${i}.png`), clip });
      await page.locator(sel).first().hover({ timeout: 3000 });
      await page.waitForTimeout(450);
      await page.screenshot({ path: join(out, 'states', `hover-${i}.png`), clip: (await clipOf(sel)) || clip });
      report.states.push({ i, rest: `states/rest-${i}.png`, hover: `states/hover-${i}.png` });
    } catch {}
  }
  // Keyboard focus: real Tab presses so :focus-visible applies.
  await page.mouse.move(0, 0);
  await page.evaluate(() => { document.activeElement?.blur(); scrollTo(0, 0); });
  for (let n = 0; n < 6; n++) {
    await page.keyboard.press('Tab');
    await page.waitForTimeout(220);
    const info = await page.evaluate(() => {
      const a = document.activeElement;
      if (!a || a === document.body) return null;
      const s = getComputedStyle(a);
      const ring = (s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0) || s.boxShadow !== 'none';
      a.setAttribute('data-tasteful-focus', '1');
      const r = a.getBoundingClientRect();
      return { label: (a.innerText || a.getAttribute('aria-label') || a.tagName).trim().slice(0, 40), ring, w: r.width, h: r.height };
    });
    if (!info) continue;
    const clip = await clipOf('[data-tasteful-focus="1"]');
    if (clip) await page.screenshot({ path: join(out, 'states', `focus-${n}.png`), clip });
    if (!info.ring) report.focusInvisible.push(info.label);
    report.states.push({ focus: `states/focus-${n}.png`, label: info.label, ringDetected: info.ring });
    await page.evaluate(() => document.querySelector('[data-tasteful-focus]')?.removeAttribute('data-tasteful-focus'));
  }
  await ctx.close();
}

if (args['scroll-states']) {
  mkdirSync(join(out, 'scroll'), { recursive: true });
  report.scrollStates = [];
  for (const [w, h] of [[1440, 900], [390, 844]]) {
    const { ctx, page } = await newPage(w, h, themes[0]);
    await page.mouse.move(w / 2, h / 2);
    const docH = await page.evaluate(() => document.documentElement.scrollHeight);
    const total = Math.max(docH - h, h * 6); // virtual-scroll pages report a short document
    let done = 0;
    for (const f of [0, 0.2, 0.4, 0.6, 0.8, 1]) {
      const target = Math.round(total * f);
      while (done < target) { const d = Math.min(400, target - done); await page.mouse.wheel(0, d); done += d; await page.waitForTimeout(50); }
      await page.waitForTimeout(1000);
      const file = `scroll/w${w}-${String(Math.round(f * 100)).padStart(3, '0')}.png`;
      await page.screenshot({ path: join(out, file) });
      report.scrollStates.push(file);
    }
    await ctx.close();
  }
}

if (args.reduced) {
  const { ctx, page } = await newPage(1440, 900, themes[0], true);
  await page.screenshot({ path: join(out, 'reduced-motion-fold.png') });
  await scrollThrough(page, { pause: 100 });
  await page.evaluate(() => scrollTo(0, 0));
  try {
    await page.screenshot({ path: join(out, 'reduced-motion-full.jpg'), fullPage: true, type: 'jpeg', quality: 65 });
  } catch {}
  report.reducedMotion = ['reduced-motion-fold.png', 'reduced-motion-full.jpg'];
  await ctx.close();
}

writeFileSync(join(out, 'report.json'), JSON.stringify(report, null, 2));
const cell = (src, label) => `<figure><a href="${src}"><img src="${src}" loading="lazy"></a><figcaption>${label}</figcaption></figure>`;
writeFileSync(
  join(out, 'index.html'),
  `<!doctype html><meta charset=utf-8><title>tasteful matrix</title><style>
body{font:14px/1.4 ui-sans-serif,system-ui;background:#111;color:#ddd;margin:24px}h2{font-weight:500;margin:32px 0 12px}
.row{display:flex;gap:16px;overflow-x:auto;align-items:flex-start}figure{margin:0;flex:none}img{display:block;max-height:520px;border:1px solid #333}
figcaption{color:#888;margin-top:6px}.states img{max-height:160px}</style>
<h1 style="font-weight:500">${url}</h1>
${themes.map((t) => `<h2>${t}: first view</h2><div class=row>${report.shots.filter((s) => s.theme === t).map((s) => cell(s.fold, `${s.width}×${s.height}${s.horizontalOverflowPx > 1 ? ` · overflow ${s.horizontalOverflowPx}px` : ''}`)).join('')}</div>
<h2>${t}: full page</h2><div class=row>${report.shots.filter((s) => s.theme === t && s.full).map((s) => cell(s.full, `${s.width}`)).join('')}</div>`).join('')}
<h2>States</h2><div class="row states">${report.states.map((s) => (s.hover ? cell(s.rest, 'rest') + cell(s.hover, 'hover') : cell(s.focus, `focus: ${s.label}${s.ringDetected ? '' : ' (NO RING)'}`))).join('')}</div>
${report.scrollStates ? `<h2>Scroll states</h2><div class=row>${report.scrollStates.map((s) => cell(s, s.replace('scroll/', ''))).join('')}</div>` : ''}
${report.reducedMotion ? `<h2>Reduced motion</h2><div class=row>${report.reducedMotion.map((s) => cell(s, s)).join('')}</div>` : ''}`,
);
await browser.close();
await close();
console.log(`matrix → ${out}/index.html (${report.shots.length} sizes × themes, ${report.states.length} state shots)`);
if (report.focusInvisible.length) console.warn(`! focus not visible on: ${report.focusInvisible.join(' | ')}`);
if (report.consoleErrors.length) console.warn(`! ${report.consoleErrors.length} console errors (see report.json)`);
