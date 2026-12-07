#!/usr/bin/env node
// capture.mjs — screenshots + computed-style tokens of a reference URL.
//
//   node scripts/capture.mjs <url> [--id <id>] [--out <dir>] [--frames 14] [--no-mobile]
//
// Writes to library/captures/<id>/:
//   desktop-fold.png       1440x900 first view after load (+ intro frames intro-1..3.jpg)
//   frames/d-NN.jpg        one viewport per scroll step, driven by the mouse wheel so smooth-scroll
//                          libraries (Lenis, Locomotive) and scroll-triggered effects behave as for a person
//   hover-*.jpg            hero frames while the cursor moves (reveals cursor-reactive heroes)
//   desktop-full.jpg       whole page (capped at 16000px)
//   mobile-fold.png, mobile-full.jpg   390x844 @2x
//   tokens.json / tokens.md            extracted tokens (see extract-tokens.mjs)
//   capture.json           url, date, robots note
//
// Respects robots.txt and stops at login walls and paywalls. Never bypasses either.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { launch, robotsAllowed, detectWall, settle, scrollThrough, parseArgs, slugFromUrl, SKILL_DIR, UA, resolveTarget } from './lib/browser.mjs';
import { INIT_SCRIPT, collectInPage, summarize, toMarkdown, screenPalette, paletteMarkdown } from './lib/extract.mjs';
import { readdirSync } from 'node:fs';

const args = parseArgs();
const target = args._[0];
if (!target) {
  console.error('usage: node scripts/capture.mjs <url|path> [--id id] [--out dir] [--frames 14] [--no-mobile]');
  process.exit(1);
}
const { url, close } = await resolveTarget(target);
const id = args.id || slugFromUrl(url);
const out = args.out || join(SKILL_DIR, 'library', 'captures', id);
mkdirSync(join(out, 'frames'), { recursive: true });
const maxFrames = +(args.frames || 14);

const robots = await robotsAllowed(url);
if (!robots.allowed) {
  console.error(`tasteful: skipped ${url}: ${robots.note}. Use screenshots the user provides instead.`);
  process.exit(3);
}

const browser = await launch();
const log = (...a) => console.log(`[capture ${id}]`, ...a);

async function open(viewport, extra = {}) {
  const ctx = await browser.newContext({ viewport, userAgent: UA, deviceScaleFactor: extra.dpr || 1, isMobile: !!extra.mobile, hasTouch: !!extra.mobile, locale: 'en-US' });
  await ctx.addInitScript(INIT_SCRIPT);
  const page = await ctx.newPage();
  try {
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 });
  } catch (e) {
    log('navigation warning:', e.message.split('\n')[0]);
  }
  await settle(page, 1500);
  return { ctx, page };
}

const meta = { url, id, captured_at: new Date().toISOString().slice(0, 10), robots: robots.note || 'allowed' };

// ---------- desktop ----------
const { ctx, page } = await open({ width: 1440, height: 900 });
// Heavy WebGL sites can stall a screenshot under software GL: retry once with a longer wait, then move on
// instead of losing the whole capture.
const snap = async (pg, opts) => {
  for (const t of [45000, 90000]) {
    try { return await pg.screenshot({ ...opts, timeout: t }); } catch (e) { console.error(`[capture] screenshot ${opts.path} failed (${t}ms): ${e.message.split('\n')[0]}`); }
  }
  return null;
};
const wall = await detectWall(page);
if (wall) {
  console.error(`tasteful: stopped at ${url}: ${wall}. Not bypassing it.`);
  await browser.close();
  await close();
  process.exit(4);
}
await dismissConsent(page);
await snap(page, { path: join(out, 'intro-1.jpg'), type: 'jpeg', quality: 78 });
await page.waitForTimeout(900);
await snap(page, { path: join(out, 'intro-2.jpg'), type: 'jpeg', quality: 78 });
await page.waitForTimeout(1600);
await snap(page, { path: join(out, 'desktop-fold.png') });

// Cursor sweep over the hero: catches cursor-reactive effects.
for (const [i, [x, y]] of [[360, 450], [720, 420], [1100, 500]].entries()) {
  await page.mouse.move(x, y, { steps: 18 });
  await page.waitForTimeout(350);
  await snap(page, { path: join(out, `hover-${i + 1}.jpg`), type: 'jpeg', quality: 72 });
}

// Wheel-driven scroll frames.
await page.mouse.move(720, 450);
let last = -1, frame = 0, still = 0, lastShot = null;
const docH = await page.evaluate(() => document.documentElement.scrollHeight);
// Virtual-scroll sites (scrollY never moves) still get a sensible step.
const stepPx = Math.max(700, Math.round((docH > 1200 ? docH : 9000) / maxFrames));
while (frame < maxFrames) {
  const shot = await snap(page, { path: join(out, 'frames', `d-${String(frame).padStart(2, '0')}.jpg`), type: 'jpeg', quality: 72 });
  frame++;
  await page.mouse.wheel(0, stepPx);
  await page.waitForTimeout(1100);
  const y = await page.evaluate(() => {
    const sc = document.querySelector('[data-scroll-container]');
    const t = sc ? new DOMMatrix(getComputedStyle(sc).transform).m42 : 0;
    return Math.round(scrollY - t);
  });
  // Stop only when neither the scroll position nor the pixels change (virtual scroll moves pixels, not scrollY).
  const samePixels = lastShot && shot && Buffer.compare(shot, lastShot) === 0;
  if (y === last && (samePixels || y > 0)) {
    if (++still >= 2) break;
  } else still = 0;
  last = y;
  lastShot = shot;
}
log(`${frame} scroll frames`);

// Tokens: reveal everything first, then measure from the top.
await scrollThrough(page);
await page.evaluate(() => scrollTo(0, 0));
await page.waitForTimeout(800);
const raw = await page.evaluate(collectInPage);
const summary = summarize(raw);
const frameFiles = readdirSync(join(out, 'frames')).filter((f) => f.endsWith('.jpg')).map((f) => join(out, 'frames', f));
summary.color.screenPalette = await screenPalette(page, frameFiles);
writeFileSync(join(out, 'tokens.json'), JSON.stringify(summary, null, 2));
writeFileSync(join(out, 'tokens.md'), toMarkdown(summary, { id, url }) + paletteMarkdown(summary.color.screenPalette));

try {
  await snap(page, { path: join(out, 'desktop-full.jpg'), fullPage: true, type: 'jpeg', quality: 60, clip: undefined });
} catch (e) {
  log('full-page screenshot failed:', e.message.split('\n')[0]);
}
await ctx.close();

// ---------- mobile ----------
if (!args['no-mobile']) {
  const m = await open({ width: 390, height: 844 }, { dpr: 2, mobile: true });
  await dismissConsent(m.page);
  await m.page.waitForTimeout(1500);
  await snap(m.page, { path: join(out, 'mobile-fold.png') });
  await scrollThrough(m.page);
  await m.page.evaluate(() => scrollTo(0, 0));
  await m.page.waitForTimeout(600);
  try {
    await snap(m.page, { path: join(out, 'mobile-full.jpg'), fullPage: true, type: 'jpeg', quality: 55 });
  } catch (e) {
    log('mobile full-page failed:', e.message.split('\n')[0]);
  }
  await m.ctx.close();
}

writeFileSync(join(out, 'capture.json'), JSON.stringify(meta, null, 2));
await browser.close();
await close();
log(`done → ${out}`);

// Click an obvious cookie/consent "accept" button so it doesn't cover every frame.
async function dismissConsent(p) {
  try {
    const clicked = await p.evaluate(() => {
      const re = /^(accept( all)?|aceitar( todos)?|allow all|agree|i agree|ok|got it|entendi|concordo|accept cookies|aceitar cookies)$/i;
      const el = [...document.querySelectorAll('button, a, [role=button]')].find((b) => re.test(b.innerText.trim()));
      if (el) { el.click(); return true; }
      return false;
    });
    if (clicked) await p.waitForTimeout(700);
  } catch {}
}
