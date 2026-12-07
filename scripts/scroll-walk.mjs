#!/usr/bin/env node
// scroll-walk.mjs — walk the page the way a person scrolls it, on a real laptop viewport, and catch what static
// screenshots miss: states in the middle of a transition.
//
//   node scripts/scroll-walk.mjs <url|path> [--size 1440x760] [--step 0.3] [--settle 250] [--rest 1500] [--out qa/walk] [--lang pt]
//
// Why: the skill's own landing passed every check at 1440×900 with the page at rest, and failed on the user's
// laptop (1470×770 inside Chrome): a pinned quote cut under a paragraph, two layers cross-fading into a double
// exposure, whole screens of empty ground. A browser on a 13–15" laptop shows about 1440–1512 × 740–800.
//
// It scrolls with the wheel (so Lenis and ScrollTrigger run as they do for a person), in steps of --step × the
// viewport height, waits only --settle ms (mid-transition on purpose), then checks the DOM and takes a frame:
//   text-overlap  two visible text blocks whose boxes cross (error): a pinned layer sliding under another, a
//                 caption on top of a page, a heading cut by the next block
//   ghost         a text or image layer at partial opacity (0.08–0.92) on top of other visible content (error
//                 when both carry text or images): the double exposure of a cross-fade. Swap with a wipe, a
//                 slide, a cover or a cut instead
//   cut           text clipped by an overflow-hidden container in two frames running (error): a quote too tall
//                 for its pinned stage on a short screen
// Then it waits --rest ms (default 1500) so smooth scroll, scrubs and pins settle where they would if the person
// stopped scrolling here, and checks the resting frame for crops. No exemption for intentional crops: the owner
// rejected camera zooms that cut a page's text, film strips resting half off-screen and stages shorter than the
// page they hold, all of which earlier versions of this script let through.
//   crop          an image or text cut at rest by a clipping container, by the left or right edge of the screen,
//                 or by object-fit: cover changing its proportions (error)
//   hole          a cell in a grid of images that is empty at rest (error): a slot that the animation fills
//                 later shows as a gap until the person scrolls
//   too-tall      an image or text block taller than the screen below the fixed header, so it can never be seen
//                 whole (error)
//   Only a wall of decorative thumbnails may opt out, with data-tasteful-texture on the wall; every opt-out is
//   listed as a warning so it stays visible.
//   empty         ≥ 85% of the frame is one flat colour with no text or image (warn): dead space between chapters
// Frames go to <out>/frames, contact sheets to <out>/sheet-N.png. Exit 1 when any error exists.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { launch, parseArgs, resolveTarget, settle } from './lib/browser.mjs';

const args = parseArgs();
if (!args._[0]) {
  console.error('usage: node scripts/scroll-walk.mjs <url|path> [--size 1440x760] [--step 0.3] [--settle 250] [--rest 1500] [--out dir] [--lang xx]');
  process.exit(1);
}
const [W, H] = String(args.size || '1440x760').split('x').map(Number);
const step = +(args.step || 0.3), wait = +(args.settle || 250), rest = +(args.rest ?? 1500), out = args.out || 'qa/walk';
mkdirSync(join(out, 'frames'), { recursive: true });
const { url, close } = await resolveTarget(args._[0]);
const browser = await launch();
const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: W <= 900 ? 2 : 1, isMobile: W < 900, hasTouch: W < 900 });
if (args.lang) await ctx.addInitScript((l) => { try { localStorage.setItem('tasteful-lang', l); } catch {} }, String(args.lang));
const page = await ctx.newPage();
const pageErrors = [];
page.on('pageerror', (e) => pageErrors.push(e.message));
try { await page.goto(url, { waitUntil: 'networkidle', timeout: 45000 }); } catch {}
await settle(page, 1200);
await page.mouse.move(W / 2, H / 2);

function check() {
  const vw = innerWidth, vh = innerHeight;
  const vis = (e) => {
    const r = e.getBoundingClientRect();
    if (r.width < 4 || r.height < 4 || r.bottom <= 0 || r.top >= vh || r.right <= 0 || r.left >= vw) return null;
    let op = 1, fixed = false;
    let cl = { left: -1e9, top: -1e9, right: 1e9, bottom: 1e9 };
    for (let n = e; n && n.nodeType === 1; n = n.parentElement) {
      const s = getComputedStyle(n);
      if (s.visibility === 'hidden' || s.display === 'none') return null;
      if (s.position === 'fixed') fixed = true;
      op *= +s.opacity;
      if (s.clipPath && s.clipPath !== 'none' && /inset\(/.test(s.clipPath)) {
        // a clip that hides the element entirely counts as invisible
        const m = s.clipPath.match(/inset\(([^)]*)\)/)[1].split(/\s+/).map(parseFloat);
        if (m.some((v) => v >= 99.5)) return null;
      }
      if (n !== e && n !== document.body && n !== document.documentElement && (/hidden|clip/.test(s.overflowY) || /hidden|clip/.test(s.overflowX))) {
        const pr = n.getBoundingClientRect();
        cl = { left: Math.max(cl.left, pr.left), top: Math.max(cl.top, pr.top), right: Math.min(cl.right, pr.right), bottom: Math.min(cl.bottom, pr.bottom) };
      }
    }
    // entirely outside its clipping ancestors: hidden by a mask, not on screen
    if (Math.min(r.bottom, cl.bottom) - Math.max(r.top, cl.top) <= 1 || Math.min(r.right, cl.right) - Math.max(r.left, cl.left) <= 1) return null;
    const cut = Math.max(0, cl.top - r.top) + Math.max(0, r.bottom - cl.bottom);
    return op > 0.04 ? { r, op, fixed, cut } : null;
  };
  const leafText = [...document.querySelectorAll('h1,h2,h3,h4,p,li,blockquote,figcaption,pre,q,label,button,a')]
    .filter((e) => e.innerText && e.innerText.trim().length > 1 && !e.querySelector('h1,h2,h3,h4,p,li,blockquote,pre'));
  const media = [...document.querySelectorAll('img,video,canvas,svg')].filter((e) => !e.closest('button,a') || e.getBoundingClientRect().width > 120);
  const items = [];
  for (const e of leafText) { const v = vis(e); if (v) items.push({ e, kind: 'text', ...v }); }
  for (const e of media) { const v = vis(e); if (v && v.r.width > 60 && v.r.height > 40) items.push({ e, kind: 'media', ...v }); }
  const name = (e) => (e.innerText || e.getAttribute('alt') || e.getAttribute('src') || e.tagName).trim().replace(/\s+/g, ' ').slice(0, 50);
  const inter = (a, b) => { const x = Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)); const y = Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)); return x * y; };
  const found = [];
  // is the lower of two overlapping elements covered by something opaque in between, at the overlap's centre?
  const opaque = (n) => { const s = getComputedStyle(n); const m = s.backgroundColor.match(/[\d.]+/g); return (m && (m.length < 4 || +m[3] > 0.95) && s.backgroundColor !== 'transparent') || n.tagName === 'IMG' || n.tagName === 'VIDEO'; };
  // is a drawn above b at their overlap's centre?
  const above = (a, b) => {
    const x = (Math.max(a.r.left, b.r.left) + Math.min(a.r.right, b.r.right)) / 2, y = (Math.max(a.r.top, b.r.top) + Math.min(a.r.bottom, b.r.bottom)) / 2;
    const hit = document.elementsFromPoint(x, y);
    const ia = hit.findIndex((h) => a.e === h || a.e.contains(h)), ib = hit.findIndex((h) => b.e === h || b.e.contains(h));
    return ia >= 0 && (ib < 0 || ia < ib);
  };
  const occluded = (a, b) => {
    const x = (Math.max(a.r.left, b.r.left) + Math.min(a.r.right, b.r.right)) / 2, y = (Math.max(a.r.top, b.r.top) + Math.min(a.r.bottom, b.r.bottom)) / 2;
    const hit = document.elementsFromPoint(x, y);
    const ia = hit.findIndex((h) => a.e === h || a.e.contains(h)), ib = hit.findIndex((h) => b.e === h || b.e.contains(h));
    if (ia < 0 || ib < 0) return true;
    const [top, low, lowEl] = ia < ib ? [ia, ib, b.e] : [ib, ia, a.e];
    for (let k = top + 1; k < low; k++) if (!hit[k].contains(lowEl) && opaque(hit[k])) return true;
    return false;
  };
  const texts = items.filter((i) => i.kind === 'text' && i.op > 0.5);
  // text over text: tighten each box to its glyph lines so leading does not count
  for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length; j++) {
    const a = texts[i], b = texts[j];
    if (a.e.contains(b.e) || b.e.contains(a.e) || a.fixed !== b.fixed) continue;
    const ov = inter(a.r, b.r);
    if (ov > 0.12 * Math.min(a.r.width * a.r.height, b.r.width * b.r.height) && !occluded(a, b)) found.push({ type: 'text-overlap', level: 'error', msg: `"${name(a.e)}" crosses "${name(b.e)}"` });
  }
  // ghosts: partial opacity over other content
  for (const g of items) {
    if (g.op <= 0.08 || g.op >= 0.92) continue;
    const under = items.find((o) => o !== g && o.fixed === g.fixed && !g.e.contains(o.e) && !o.e.contains(g.e) && o.op > 0.08 && inter(g.r, o.r) > 0.15 * g.r.width * g.r.height && above(g, o) && !occluded(g, o));
    if (under) found.push({ type: 'ghost', level: 'error', msg: `"${name(g.e)}" at ${Math.round(g.op * 100)}% opacity over "${name(under.e)}"` });
  }
  // text cut by a clipping ancestor (reported when it persists across two frames, so reveal masks pass)
  const cuts = texts.filter((t) => t.cut > 6).map((t) => ({ key: name(t.e), msg: `"${name(t.e)}" cut by ${Math.round(t.cut)}px by a clipping container` }));
  return { found, cuts, hasContent: items.some((i) => i.op > 0.5) };
}


// the resting frame: every image and text block whole
function restCheck() {
  const vw = document.documentElement.clientWidth, vh = innerHeight;
  // height taken by fixed headers at the top
  let head = 0;
  for (const e of document.querySelectorAll('body *')) {
    const s = getComputedStyle(e);
    if (s.position !== 'fixed' || s.visibility === 'hidden' || s.display === 'none' || +s.opacity < 0.05) continue;
    const r = e.getBoundingClientRect();
    if (r.top <= 1 && r.height < vh * 0.3 && r.width > vw * 0.5) head = Math.max(head, r.bottom);
  }
  const out = [];
  const name = (e) => (e.innerText || e.getAttribute('alt') || e.getAttribute('src') || e.tagName).trim().replace(/\s+/g, ' ').slice(0, 60);
  const els = [...document.querySelectorAll('img,video,canvas,h1,h2,h3,h4,p,li,blockquote,figcaption,pre,button')]
    .filter((e) => e.tagName === 'IMG' || e.tagName === 'VIDEO' || e.tagName === 'CANVAS' || (e.innerText && e.innerText.trim().length > 1 && !e.querySelector('h1,h2,h3,h4,p,li,blockquote,pre')));
  for (const e of els) {
    if (e.closest('.sr-only,[aria-hidden="true"] .sr-only')) continue;
    const r = e.getBoundingClientRect();
    if (r.width < 24 || r.height < 16) continue;
    if (r.bottom <= head + 1 || r.top >= vh - 1 || r.right <= 1 || r.left >= vw - 1) continue; // off screen
    let op = 1, hidden = false, cl = { left: -1e9, top: -1e9, right: 1e9, bottom: 1e9 };
    for (let n = e; n && n.nodeType === 1; n = n.parentElement) {
      const s = getComputedStyle(n);
      if (s.visibility === 'hidden' || s.display === 'none') { hidden = true; break; }
      op *= +s.opacity;
      if (s.clipPath && /inset\(/.test(s.clipPath)) { const m = s.clipPath.match(/inset\(([^)]*)\)/)[1].split(/\s+/).map(parseFloat); if (m.some((v) => v >= 99.5)) { hidden = true; break; } }
      if (n !== e && n !== document.body && n !== document.documentElement && (/hidden|clip|auto|scroll/.test(s.overflowY) || /hidden|clip|auto|scroll/.test(s.overflowX))) {
        const pr = n.getBoundingClientRect();
        cl = { left: Math.max(cl.left, pr.left), top: Math.max(cl.top, pr.top), right: Math.min(cl.right, pr.right), bottom: Math.min(cl.bottom, pr.bottom) };
      }
    }
    if (hidden || op < 0.3) continue;
    // a line waiting in a mask, entirely outside it, is not on screen
    if (Math.min(r.bottom, cl.bottom) - Math.max(r.top, cl.top) <= 1 || Math.min(r.right, cl.right) - Math.max(r.left, cl.left) <= 1) continue;
    const texture = !!e.closest('[data-tasteful-texture]');
    const media = /IMG|VIDEO|CANVAS/.test(e.tagName);
    const tol = media ? Math.max(4, 0.015 * Math.min(r.width, r.height)) : 2;
    const why = [];
    // what sits behind the fixed header is just scrolling past it, not a crop
    const cx = Math.max(0, cl.left - r.left) + Math.max(0, r.right - cl.right), cy = Math.max(0, cl.top - Math.max(r.top, head)) + Math.max(0, r.bottom - cl.bottom);
    if (cx > tol || cy > tol) why.push(`cut by a clipping container (${Math.round(cx)}px across, ${Math.round(cy)}px down)`);
    const ex = Math.max(0, -r.left) + Math.max(0, r.right - vw);
    if (ex > tol && !(cx > tol)) why.push(`runs ${Math.round(ex)}px off the side of the screen`);
    if (r.height > vh - head + tol) why.push(`${Math.round(r.height)}px tall, the screen shows ${Math.round(vh - head)}px below the header`);
    if (e.tagName === 'IMG' && e.naturalWidth && /cover/.test(getComputedStyle(e).objectFit)) {
      const a = e.naturalWidth / e.naturalHeight, b = r.width / r.height, lost = 1 - Math.min(a, b) / Math.max(a, b);
      if (lost > 0.03) why.push(`object-fit: cover hides ${Math.round(lost * 100)}% of the picture`);
    }
    if (why.length) out.push({ type: why.some((w) => w.includes('tall,')) ? 'too-tall' : 'crop', level: texture ? 'warn' : 'error', msg: `${media ? 'image' : 'text'} "${name(e)}" ${why.join('; ')}${texture ? ' (data-tasteful-texture)' : ''}` });
  }
  // holes: a cell in a grid of images that shows nothing (a slot an animation fills later, a lazy image never loaded)
  const isMedia = (n) => n.matches('img,picture,video,canvas,svg') || n.querySelector('img,video,canvas') || getComputedStyle(n).backgroundImage !== 'none';
  for (const g of document.querySelectorAll('body *')) {
    let gop = 1, ghid = false;
    for (let n = g; n && n.nodeType === 1; n = n.parentElement) { const cs = getComputedStyle(n); gop *= +cs.opacity; if (cs.visibility === 'hidden' || cs.display === 'none') ghid = true; }
    if (ghid || gop < 0.3) continue; // the whole grid is faded out on purpose
    const kids = [...g.children].filter((k) => { const r = k.getBoundingClientRect(); return r.width > 40 && r.height > 40 && !/absolute|fixed/.test(getComputedStyle(k).position); });
    if (kids.length < 3) continue;
    const media = kids.filter(isMedia);
    if (media.length < 0.6 * kids.length) continue;
    const areas = media.map((k) => { const r = k.getBoundingClientRect(); return r.width * r.height; }).sort((a, b) => a - b);
    const med = areas[Math.floor(areas.length / 2)];
    for (const k of kids) {
      const r = k.getBoundingClientRect();
      if (r.bottom <= head || r.top >= vh || r.right <= 0 || r.left >= vw || r.width * r.height < 0.5 * med) continue;
      const img = k.matches('img') ? k : k.querySelector('img');
      const loaded = img ? img.complete && img.naturalWidth > 0 : false;
      const shows = (isMedia(k) && (!img || loaded)) || (k.innerText || '').trim().length > 0 || !/rgba\(0, 0, 0, 0\)|transparent/.test(getComputedStyle(k).backgroundColor);
      const op = +getComputedStyle(k).opacity * (k.firstElementChild ? +getComputedStyle(k.firstElementChild).opacity : 1);
      // covered by another picture (a layer that took the cell's place) is not a hole
      const cx = Math.min(vw - 1, Math.max(0, (r.left + r.right) / 2)), cy = Math.min(vh - 1, Math.max(head + 1, (r.top + r.bottom) / 2));
      const top = document.elementFromPoint(cx, cy);
      const covered = top && !k.contains(top) && (top.matches('img,video,canvas,picture') || top.querySelector?.('img'));
      if ((!shows || op < 0.3) && !covered) out.push({ type: 'hole', level: 'error', msg: `an empty cell in a grid of images: <${k.tagName.toLowerCase()} class="${k.className}"> shows nothing at rest` });
    }
  }
  return out;
}

async function flatShare(buf) {
  // share of the frame taken by its most common colour, sampled on a coarse grid
  const p2 = await ctx.newPage();
  const share = await p2.evaluate(async (b64) => {
    const img = new Image(); img.src = `data:image/png;base64,${b64}`; await img.decode();
    const c = document.createElement('canvas'); c.width = 96; c.height = 60; const x = c.getContext('2d');
    x.drawImage(img, 0, 0, 96, 60); const d = x.getImageData(0, 0, 96, 60).data; const m = new Map();
    for (let i = 0; i < d.length; i += 4) { const k = `${d[i] >> 3},${d[i + 1] >> 3},${d[i + 2] >> 3}`; m.set(k, (m.get(k) || 0) + 1); }
    return Math.max(...m.values()) / (96 * 60);
  }, buf.toString('base64'));
  await p2.close();
  return share;
}

const report = { url, size: `${W}x${H}`, step, frames: [], findings: [] };
let y = 0, i = 0, stuck = 0, prevCuts = new Set();
const total = () => page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
while (true) {
  await page.waitForTimeout(wait);
  const { found, cuts } = await page.evaluate(check);
  for (const c of cuts) if (prevCuts.has(c.key)) found.push({ type: 'cut', level: 'error', msg: c.msg });
  prevCuts = new Set(cuts.map((c) => c.key));
  const file = `frames/${String(i).padStart(3, '0')}.png`;
  const buf = await page.screenshot({ path: join(out, file) });
  const flat = await flatShare(buf);
  if (flat >= 0.85) found.push({ type: 'empty', level: 'warn', msg: `${Math.round(flat * 100)}% of the frame is one flat colour` });
  const seen = new Set();
  for (const f of found) { const k = f.type + f.msg; if (seen.has(k)) continue; seen.add(k); report.findings.push({ frame: file, scrollY: Math.round(y), ...f }); }
  report.frames.push(file);
  if (rest > 0) {
    await page.waitForTimeout(rest);
    const rf = `frames/${String(i).padStart(3, '0')}-rest.png`;
    await page.screenshot({ path: join(out, rf) });
    const seenR = new Set();
    for (const f of await page.evaluate(restCheck)) { const k = f.type + f.msg; if (seenR.has(k)) continue; seenR.add(k); report.findings.push({ frame: rf, scrollY: Math.round(y), ...f }); }
  }
  i++;
  const T = await total();
  if (y >= T - 2) break;
  const d = Math.round(H * step);
  for (let s = 0; s < d; s += 120) await page.mouse.wheel(0, Math.min(120, d - s));
  const ny = await page.evaluate(() => scrollY);
  stuck = ny <= y + 1 ? stuck + 1 : 0;
  y = ny;
  if (stuck > 6 || i > 400) break;
}
await browser.close();
await close();

const sheetScript = join(dirname(fileURLToPath(import.meta.url)), 'contact-sheet.mjs');
try { execFileSync(process.execPath, [sheetScript, join(out, 'frames'), '--out', join(out, 'sheet.png'), '--per', '12', '--labels'], { stdio: 'ignore' }); } catch {}
writeFileSync(join(out, 'walk.json'), JSON.stringify(report, null, 2));
const errs = report.findings.filter((f) => f.level === 'error');
const lines = [`# scroll-walk ${W}x${H}, ${report.frames.length} frames, step ${step} vh, settle ${wait}ms`];
for (const f of report.findings) lines.push(`${f.level.padEnd(5)} ${f.type.padEnd(12)} ${f.frame} (y ${f.scrollY}): ${f.msg}`);
if (pageErrors.length) lines.push(...pageErrors.map((e) => `error page-error  ${e}`));
lines.push(`${errs.length + pageErrors.length} errors, ${report.findings.length - errs.length} warnings. Frames: ${join(out, 'frames')}; sheets: ${join(out, 'sheet*.png')}`);
console.log(lines.join('\n'));
process.exit(errs.length + pageErrors.length ? 1 : 0);
