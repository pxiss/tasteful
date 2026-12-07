#!/usr/bin/env node
// layout-audit.mjs — measure alignment, overflow, type sizes and proportions in the rendered DOM.
//
//   node scripts/layout-audit.mjs <url|path> [--widths 360,390,768,1024,1440,1920] [--scale 12,14,16,20,24,32,48]
//        [--base 4] [--out report-dir] [--json]
//
// Reports, per width:
//   overflow         horizontal page overflow and the elements that cause it
//   clipped          text cut by overflow:hidden (ellipsis noted separately)
//   orphan           heading whose last line is a single word
//   wrapped-control  button/link-button whose label breaks onto two lines
//   min-size         text below the minimum: anything < 14px (error), running text < 16px (warn)
//                    (legal/footer notes exempt; mark others with data-tasteful-allow="small")
//   off-scale        font sizes not in --scale, and more than 6 distinct sizes (error)
//   crowded          blocks with headings stacked < 48px apart (desktop)
//   misaligned       sibling blocks whose left edges / first-line tops differ by 1–8px
//   distorted        <img>/<video> stretched (object-fit: fill with a different ratio)
//   icon-sizes       icons of the same group rendered at different sizes
//   card-heights     sibling cards in one row with slightly different heights (2px–12%)
//   spacing          padding/margin/gap values off the --base grid (default 4px)
//   touch            interactive targets smaller than 44×44 at widths ≤ 480 (inline text links noted, not failed)
//   measure          running text over 80 or under 35 characters per line (desktop)
//   lone-axis        a text block whose left edge aligns with nothing else on the page (desktop, warn)
//   (with --min 16, running text under 18px on a desktop width is an error)
// Exit code 1 when any error-level finding exists.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { launch, settle, scrollThrough, parseArgs, resolveTarget } from './lib/browser.mjs';

const args = parseArgs();
if (!args._[0]) {
  console.error('usage: node scripts/layout-audit.mjs <url|path> [--widths a,b] [--scale a,b] [--base 4] [--out dir] [--json]');
  process.exit(1);
}
const { url, close } = await resolveTarget(args._[0]);
const widths = String(args.widths || '360,390,768,1024,1440,1920').split(',').map(Number);
const scale = args.scale ? String(args.scale).split(',').map(Number) : null;
const base = +(args.base || 4);
const minPx = +(args.min || 14); // marketing pages: --min 16
const browser = await launch();
const results = [];

function audit({ scale, base, minPx }) {
  const vw = innerWidth;
  const out = [];
  const add = (type, level, msg, el) => {
    let where = '';
    if (el) {
      const r = el.getBoundingClientRect();
      const id = el.id ? `#${el.id}` : '';
      const cls = typeof el.className === 'string' && el.className.trim() ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.') : '';
      const txt = (el.innerText || el.getAttribute?.('alt') || '').trim().replace(/\s+/g, ' ').slice(0, 40);
      where = `${el.tagName.toLowerCase()}${id}${cls.slice(0, 50)} @(${Math.round(r.left)},${Math.round(r.top + scrollY)})${txt ? ` “${txt}”` : ''}`;
    }
    out.push({ type, level, msg, where });
  };
  const vis = (el) => {
    const s = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity > 0.05;
  };
  const els = [...document.querySelectorAll('body *')].filter((e) => !['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEMPLATE', 'BR'].includes(e.tagName));
  const visible = els.filter(vis);
  const ownText = (e) => [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').trim();
  const lineRects = (el) => {
    // Lines of *text* only: icons and other element boxes inside a button must not count as lines.
    const rects = [];
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.textContent.trim() ? 1 : 2) });
    while (walker.nextNode()) {
      const range = document.createRange();
      range.selectNodeContents(walker.currentNode);
      rects.push(...[...range.getClientRects()].filter((r) => r.width > 1));
    }
    const tops = [];
    for (const r of rects) if (!tops.some((t) => Math.abs(t - r.top) < r.height * 0.5)) tops.push(r.top);
    return tops.length;
  };
  // Visually-hidden (sr-only) and off-screen honeypots are intentional: skip them.
  const hiddenOnPurpose = (el) => {
    if (el.closest('[data-tasteful-demo]')) return true; // a deliberate demonstration of anti-patterns
    // Panels of a horizontal scroller live off-screen until the scroll brings them in: not a clip.
    if (el.closest('[data-tasteful-scroller]') && (el.getBoundingClientRect().right > vw || el.getBoundingClientRect().left < 0)) return true;
    const r = el.getBoundingClientRect();
    if (r.right <= 0 || r.left >= vw || r.width <= 2 || r.height <= 2) return true;
    if (r.bottom + scrollY <= 0) return true; // parked above the page until focused (skip links)
    for (let n = el; n && n !== document.body; n = n.parentElement) {
      const cs = getComputedStyle(n);
      if (/sr-only|visually-hidden|screen-reader/.test(typeof n.className === 'string' ? n.className : '')) return true;
      if (cs.clip && cs.clip.startsWith('rect(0') ) return true;
      if (cs.clipPath && /inset\(50%/.test(cs.clipPath)) return true;
      if (n.getAttribute && (n.getAttribute('aria-hidden') === 'true' && n.tabIndex < 0 && cs.position === 'absolute')) return true;
    }
    return false;
  };
  const isLegal = (el) => !!el.closest('footer, small, [data-tasteful-allow~="small"], sup, sub') || /©|cookie|privacy|termos|privacidade/i.test(el.innerText || '');

  // overflow
  const over = document.documentElement.scrollWidth - vw;
  if (over > 1) {
    add('overflow', 'error', `page scrolls sideways by ${over}px`);
    let n = 0;
    for (const e of visible) {
      const r = e.getBoundingClientRect();
      if (r.right > vw + 1 && r.width < vw * 3 && n < 6) {
        let clipped = false;
        for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) {
          const ox = getComputedStyle(p).overflowX;
          if (ox !== 'visible') { clipped = true; break; }
        }
        if (!clipped) { add('overflow', 'error', `extends ${Math.round(r.right - vw)}px past the viewport`, e); n++; }
      }
    }
  }

  const sizes = {};
  for (const e of visible) {
    if (hiddenOnPurpose(e)) continue;
    const s = getComputedStyle(e);
    const t = ownText(e);
    const r = e.getBoundingClientRect();
    if (t) {
      const fs = parseFloat(s.fontSize);
      sizes[fs] = (sizes[fs] || 0) + 1;
      // min size
      if (fs < minPx && !isLegal(e) && !e.closest('pre, code')) add('min-size', 'error', `${fs}px text (minimum ${minPx}px here; tiny notes are vetoed)`, e);
      else if (e.tagName === 'P' && t.length > 60 && fs < 16 && !isLegal(e)) add('min-size', 'warn', `${fs}px running text (body minimum 16px)`, e);
      // marketing pages (--min 16) on a desktop screen: running text under 18px reads as fine print (the owner's
      // veto on Valhora: 15–17px paragraphs beside a 446px number)
      if (minPx >= 16 && vw >= 1200 && /^(P|LI|FIGCAPTION|BLOCKQUOTE)$/.test(e.tagName) && t.length > 60 && fs < 18 && !isLegal(e)) add('min-size', 'error', `${fs}px running text on a desktop page (minimum 18px; 20px+ beside display type)`, e);
      // clipped by an ancestor: text that runs past the edge of a container with overflow hidden/clip
      // (the page itself doesn't scroll sideways, so the overflow check alone misses it)
      for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) {
        const as = getComputedStyle(a);
        if (['hidden', 'clip'].includes(as.overflowX)) {
          const ar = a.getBoundingClientRect();
          if (r.right > ar.right + 1 || r.left < ar.left - 1) add('clipped', 'error', `text runs ${Math.round(Math.max(r.right - ar.right, ar.left - r.left))}px past a container that hides overflow (an unbreakable word or a fixed width?)`, e);
          break;
        }
      }
      // clipped
      if (['hidden', 'clip'].includes(s.overflowX) || ['hidden', 'clip'].includes(s.overflowY)) {
        if (e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 2) {
          add('clipped', s.textOverflow === 'ellipsis' ? 'info' : 'error', s.textOverflow === 'ellipsis' ? 'text truncated with ellipsis (check that the full text is reachable)' : 'text cut by overflow', e);
        }
      }
    }
    // orphan in headings
    if (/^H[1-3]$/.test(e.tagName) && (e.innerText || '').trim().split(/\s+/).length >= 4) {
      const range = document.createRange();
      const words = [];
      const walker = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const n = walker.currentNode;
        const re = /\S+/g;
        let m;
        while ((m = re.exec(n.textContent))) {
          range.setStart(n, m.index);
          range.setEnd(n, m.index + m[0].length);
          const rr = range.getBoundingClientRect();
          if (rr.width) words.push({ top: rr.top, h: rr.height });
        }
      }
      if (words.length >= 4) {
        const lastTop = words[words.length - 1].top;
        const onLast = words.filter((w) => Math.abs(w.top - lastTop) < w.h * 0.4).length;
        const lines = new Set(words.map((w) => Math.round(w.top / (w.h * 0.5)))).size;
        if (onLast === 1 && lines > 1) add('orphan', 'warn', 'heading ends with a single word on its own line (rebalance: text-wrap: balance, or edit)', e);
      }
    }
    // wrapped controls
    const isControl = e.tagName === 'BUTTON' || e.getAttribute('role') === 'button' || (e.tagName === 'A' && (s.backgroundColor !== 'rgba(0, 0, 0, 0)' || s.borderStyle !== 'none') && parseFloat(s.paddingLeft) >= 8);
    if (isControl && (e.innerText || '').trim().length > 3 && lineRects(e) > 1) add('wrapped-control', 'error', 'control label wraps onto two lines', e);
    else if (e.matches('nav a, header a, [role=navigation] a, [role=menubar] a') && (e.innerText || '').trim().includes(' ') && lineRects(e) > 1)
      add('wrapped-control', 'error', 'navigation item wraps onto two lines (shorten the label, add nowrap, or switch to a menu at this width)', e);
    // distortion
    if ((e.tagName === 'IMG' && e.naturalWidth) || (e.tagName === 'VIDEO' && e.videoWidth)) {
      const nat = e.tagName === 'IMG' ? e.naturalWidth / e.naturalHeight : e.videoWidth / e.videoHeight;
      const ren = r.width / r.height;
      if (s.objectFit === 'fill' && Math.abs(ren - nat) / nat > 0.03) add('distorted', 'error', `stretched: natural ratio ${nat.toFixed(2)}, rendered ${ren.toFixed(2)} (use object-fit: cover + object-position, or fix the box ratio)`, e);
      if (e.tagName === 'IMG' && e.naturalWidth < r.width * devicePixelRatio * 0.75) add('low-res', 'warn', `image is ${e.naturalWidth}px wide but shown at ${Math.round(r.width * devicePixelRatio)} device px`, e);
    }
    // touch targets
    if (vw <= 480) {
      const interactive = e.matches('a[href], button, input:not([type=hidden]), select, textarea, summary, [role=button], [role=link]');
      if (interactive && (Math.round(r.width) < 44 || Math.round(r.height) < 44)) {
        const inline = e.tagName === 'A' && s.display === 'inline' && e.parentElement && ownText(e.parentElement).length > 20;
        add('touch', inline ? 'info' : 'error', `${Math.round(r.width)}×${Math.round(r.height)} target${inline ? ' (inline link in text: exempt, but check spacing)' : ' (minimum 44×44: grow the hit area with padding or ::after)'}`, e);
      }
    }
    // measure
    if (vw >= 1024 && e.tagName === 'P' && t.length > 220) {
      const lh = parseFloat(s.lineHeight) || parseFloat(s.fontSize) * 1.4;
      const lines = Math.max(1, Math.round(r.height / lh));
      const cpl = Math.round(t.length / lines);
      if (lines > 2 && (cpl > 80 || cpl < 35)) add('measure', 'warn', `≈${cpl} characters per line (aim for 45–75)`, e);
    }
    // spacing grid
    for (const prop of ['paddingTop', 'paddingBottom', 'paddingLeft', 'paddingRight', 'marginTop', 'marginBottom', 'rowGap', 'columnGap']) {
      const v = parseFloat(s[prop]);
      if (v > 2 && Math.abs(v / base - Math.round(v / base)) > 0.13 && !/clamp|calc/.test(e.style[prop] || '')) {
        (window.__off ||= {})[`${prop.replace(/Top|Bottom|Left|Right/, '')} ${+v.toFixed(1)}px`] = ((window.__off || {})[`${prop.replace(/Top|Bottom|Left|Right/, '')} ${+v.toFixed(1)}px`] || 0) + 1;
      }
    }
  }
  const off = Object.entries(window.__off || {}).sort((a, b) => b[1] - a[1]).slice(0, 8);
  if (off.length) add('spacing', 'info', `values off the ${base}px grid (fine if they come from fluid clamp(); otherwise snap them): ${off.map(([k, n]) => `${k} ×${n}`).join(', ')}`);
  window.__off = {};

  // type scale
  const distinct = Object.keys(sizes).map(Number).sort((a, b) => a - b);
  if (scale) {
    const offScale = distinct.filter((x) => !scale.some((s) => Math.abs(s - x) <= 0.5));
    if (offScale.length) add('off-scale', 'warn', `font sizes outside the token scale: ${offScale.join(', ')}px (scale ${scale.join(', ')})`);
  }
  if (distinct.length > 6) add('off-scale', 'error', `${distinct.length} distinct font sizes (${distinct.join(', ')}): at most 6 per page, chart labels included`);

  // sibling alignment, card heights, icon groups
  const parents = new Set(visible.map((e) => e.parentElement).filter(Boolean));
  for (const p of parents) {
    const kids = [...p.children].filter(vis);
    if (kids.length < 2) continue;
    const ps = getComputedStyle(p);
    const rects = kids.map((k) => ({ k, r: k.getBoundingClientRect(), s: getComputedStyle(k) }));
    // stacked siblings (column): compare left edges of text blocks
    const stacked = rects.filter((x) => x.r.width < vw * 0.98 && !x.s.display.startsWith('inline') && x.s.position !== 'absolute' && x.s.position !== 'fixed' && x.s.textAlign !== 'center' && (x.k.innerText || '').trim());
    for (let i = 0; i < stacked.length; i++)
      for (let j = i + 1; j < stacked.length; j++) {
        const a = stacked[i], b = stacked[j];
        const vertical = b.r.top >= a.r.bottom - 2 || a.r.top >= b.r.bottom - 2;
        const la = a.r.left + parseFloat(a.s.paddingLeft), lb = b.r.left + parseFloat(b.s.paddingLeft);
        const d = Math.abs(la - lb);
        if (vertical && d >= 1 && d <= 8 && Math.abs(a.r.width - b.r.width) < vw * 0.9) {
          add('misaligned', 'warn', `left edges differ by ${d.toFixed(1)}px from sibling ${b.k.tagName.toLowerCase()}`, a.k);
          break;
        }
      }
    // row siblings: first-line tops and card heights
    const row = rects.filter((x) => x.s.position !== 'absolute');
    const sameRow = row.filter((x) => Math.abs(x.r.top - row[0].r.top) < 3);
    if (sameRow.length >= 2 && (ps.display.includes('flex') || ps.display.includes('grid'))) {
      const card = (x) => x.s.backgroundColor !== 'rgba(0, 0, 0, 0)' || x.s.borderStyle !== 'none' || x.s.boxShadow !== 'none';
      const cards = sameRow.filter(card);
      if (cards.length >= 2) {
        const hs = cards.map((x) => x.r.height);
        const mx = Math.max(...hs), mn = Math.min(...hs);
        if (mx - mn >= 2 && (mx - mn) / mx <= 0.12) add('card-heights', 'warn', `sibling cards ${hs.map(Math.round).join('/')}px tall: equalise (align-items: stretch) or make the difference deliberate`, p);
      }
      const widths = sameRow.map((x) => x.r.width);
      const similar = Math.max(...widths) / Math.min(...widths) < 1.25;
      if (similar) {
        const firstTops = sameRow.map((x) => {
          const w = document.createTreeWalker(x.k, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.textContent.trim() ? 1 : 2) });
          const n = w.nextNode();
          if (!n) return null;
          const range = document.createRange();
          range.selectNodeContents(n);
          const rr = range.getClientRects()[0];
          return rr ? rr.top : null;
        }).filter((x) => x !== null);
        if (firstTops.length >= 2) {
          const d = Math.max(...firstTops) - Math.min(...firstTops);
          if (d >= 1 && d <= 6) add('misaligned', 'warn', `first text lines of row siblings differ by ${d.toFixed(1)}px (baselines should match)`, p);
        }
      }
    }
  }
  // crowding: sibling blocks that each hold a heading, stacked closer than 48px (desktop only)
  if (vw >= 1024) {
    const blocks = [...document.querySelectorAll('h2, h3')].filter(vis).map((h) => {
      let b = h;
      while (b.parentElement && b.parentElement !== document.body && b.parentElement.querySelectorAll('h2, h3').length === 1) b = b.parentElement;
      return b;
    });
    const seen = new Set();
    for (const b of blocks) {
      if (seen.has(b)) continue;
      seen.add(b);
      const r = b.getBoundingClientRect();
      // Measure content, not boxes: sections often touch while their padding keeps the content far apart.
      const contentBottom = Math.max(r.top, ...[...b.querySelectorAll('*')].filter((x) => vis(x) && ownText(x)).map((x) => x.getBoundingClientRect().bottom));
      for (const o of blocks) {
        if (o === b || seen.has(o)) continue;
        const q = o.getBoundingClientRect();
        const overlapX = Math.min(r.right, q.right) - Math.max(r.left, q.left) > 40;
        const firstText = [...o.querySelectorAll('*')].find((x) => vis(x) && ownText(x));
        const gap = (firstText ? firstText.getBoundingClientRect().top : q.top) - contentBottom;
        if (overlapX && gap >= 0 && gap < 48) { add('crowded', 'warn', `blocks only ${Math.round(gap)}px apart (≥ 64px between distinct blocks on desktop)`, o); break; }
      }
    }
  }

  // lone axes (desktop): a text block whose left edge lines up with nothing else on the page floats on its own;
  // the owner read pages built this way as "scattered, no order, no alignment"
  if (vw >= 1024) {
    const blocks = visible.filter((e) => /^(H1|H2|H3|H4|P|LI|FIGCAPTION|BLOCKQUOTE|BUTTON|FORM|TABLE)$/.test(e.tagName) && !e.closest('nav,header,footer,[data-tasteful-demo],[aria-hidden="true"]') && !isLegal(e))
      .filter((e) => { const r = e.getBoundingClientRect(); return r.width > 40 && r.height > 10 && (e.innerText || '').trim().length > 1; });
    const lefts = blocks.map((e) => e.getBoundingClientRect().left), rights = blocks.map((e) => e.getBoundingClientRect().right);
    blocks.forEach((e, i) => {
      const r = e.getBoundingClientRect(), s = getComputedStyle(e);
      if (s.textAlign === 'center' || Math.abs((r.left + r.right) / 2 - vw / 2) < 6) return;
      if (blocks.some((o, j) => j !== i && !o.contains(e) && !e.contains(o) && (Math.abs(lefts[j] - r.left) < 4 || Math.abs(rights[j] - r.right) < 4))) return;
      // items of a row (cards, columns) share a top with a sibling instead of a left edge
      const p = e.parentElement;
      if (p && [...p.children].some((c) => c !== e && Math.abs(c.getBoundingClientRect().top - r.top) < 4)) return;
      add('lone-axis', 'warn', `left edge at ${Math.round(r.left)}px lines up with no other block on the page`, e);
    });
  }

  // icon groups: small svg/img icons sharing a list/nav/grid ancestor
  const icons = visible.filter((e) => (e.tagName === 'svg' || (e.tagName === 'IMG' && e.getBoundingClientRect().width <= 48)) && e.getBoundingClientRect().width <= 48 && e.getBoundingClientRect().height <= 48);
  const groups = new Map();
  for (const ic of icons) {
    const g = ic.closest('ul, ol, nav, [role=list], [class*=grid], [class*=list], [class*=features], footer') || ic.parentElement?.parentElement;
    if (!g) continue;
    if (!groups.has(g)) groups.set(g, []);
    groups.get(g).push(ic.getBoundingClientRect());
  }
  for (const [g, rs] of groups) {
    if (rs.length < 3) continue;
    const ws = rs.map((r) => Math.round(r.width));
    const spread = Math.max(...ws) - Math.min(...ws);
    if (spread > 2 && spread < 24) add('icon-sizes', 'warn', `icons in one group render at ${[...new Set(ws)].join('/')}px wide`, g);
  }
  return { distinctSizes: distinct, findings: out };
}

for (const w of widths) {
  const ctx = await browser.newContext({ viewport: { width: w, height: w <= 480 ? 844 : 900 }, deviceScaleFactor: w <= 900 ? 2 : 1, isMobile: w < 900, hasTouch: w < 900 });
  const page = await ctx.newPage();
  try {
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 });
  } catch {}
  await settle(page, 800);
  await scrollThrough(page, { pause: 90 });
  await page.evaluate(() => scrollTo(0, 0));
  await page.waitForTimeout(300);
  const r = await page.evaluate(audit, { scale, base, minPx });
  // de-duplicate identical messages (same type+msg) but keep a count
  const seen = new Map();
  for (const f of r.findings) {
    const k = f.type + f.msg;
    if (seen.has(k)) seen.get(k).count++;
    else seen.set(k, { ...f, count: 1 });
  }
  results.push({ width: w, distinctSizes: r.distinctSizes, findings: [...seen.values()] });
  await ctx.close();
}
await browser.close();
await close();

const lines = [`# layout-audit: ${url}`, ''];
let errors = 0;
for (const r of results) {
  const e = r.findings.filter((f) => f.level === 'error').length;
  const wn = r.findings.filter((f) => f.level === 'warn').length;
  errors += e;
  lines.push(`## ${r.width}px — ${e} errors, ${wn} warnings`, `font sizes in use: ${r.distinctSizes.join(', ')}`);
  const order = { error: 0, warn: 1, info: 2 };
  for (const f of r.findings.sort((a, b) => order[a.level] - order[b.level]).slice(0, 40))
    lines.push(`- [${f.level}] **${f.type}** ${f.msg}${f.count > 1 ? ` (×${f.count})` : ''}${f.where ? ` — ${f.where}` : ''}`);
  lines.push('');
}
lines.push(errors ? `**${errors} errors.** Fix them, re-run, and look at the screenshots for optical alignment too.` : 'No errors. Still check optical alignment and visual weight in the screenshots.');
const md = lines.join('\n');
if (args.out) {
  mkdirSync(args.out, { recursive: true });
  writeFileSync(join(args.out, 'layout-audit.md'), md);
  writeFileSync(join(args.out, 'layout-audit.json'), JSON.stringify(results, null, 2));
}
console.log(args.json ? JSON.stringify(results, null, 2) : md);
process.exit(errors ? 1 : 0);
