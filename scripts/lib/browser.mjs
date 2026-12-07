// Shared browser helpers for the tasteful scripts.
// Uses playwright-core driving the Chrome that is already installed (no browser download).
import { createServer } from 'node:http';
import { existsSync, statSync, readFileSync } from 'node:fs';
import { resolve, extname, join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

export const SKILL_DIR = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');

const INSTALL_HINT = `
tasteful: playwright-core is missing.
Install it once inside the skill folder (about 8 MB, it downloads no browser):

  cd "${SKILL_DIR}" && npm install

The scripts drive the Google Chrome you already have. If Chrome lives somewhere unusual,
set TASTEFUL_CHROME=/path/to/chrome.`;

export async function loadPlaywright() {
  try {
    return await import('playwright-core');
  } catch {
    // Fall back to a copy installed next to the skill (when run from another cwd).
    try {
      return await import(join(SKILL_DIR, 'node_modules', 'playwright-core', 'index.mjs'));
    } catch {
      console.error(INSTALL_HINT);
      process.exit(2);
    }
  }
}

const CHROME_CANDIDATES = [
  process.env.TASTEFUL_CHROME,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/usr/bin/google-chrome',
  '/usr/bin/google-chrome-stable',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
].filter(Boolean);

export async function launch({ headless = true } = {}) {
  const { chromium } = await loadPlaywright();
  const executablePath = CHROME_CANDIDATES.find((p) => existsSync(p));
  // Software WebGL so canvases render in headless screenshots (otherwise WebGL scenes come out blank).
  const gl = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'];
  try {
    return await chromium.launch(
      executablePath
        ? { executablePath, headless, args: ['--hide-scrollbars', '--force-color-profile=srgb', ...gl] }
        : { channel: 'chrome', headless, args: ['--hide-scrollbars', '--force-color-profile=srgb', ...gl] },
    );
  } catch (err) {
    console.error(`tasteful: could not start Chrome (${err.message.split('\n')[0]}).
Install Google Chrome or point TASTEFUL_CHROME at a Chrome/Chromium binary.`);
    process.exit(2);
  }
}

export const UA =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 tasteful-reference-capture';

// ---- robots.txt -----------------------------------------------------------
// Minimal parser: honours the groups for "*" and for our token; longest match wins.
export async function robotsAllowed(url) {
  const u = new URL(url);
  if (u.protocol === 'file:' || ['localhost', '127.0.0.1'].includes(u.hostname)) return { allowed: true };
  let txt;
  try {
    const res = await fetch(`${u.origin}/robots.txt`, { headers: { 'user-agent': UA }, signal: AbortSignal.timeout(8000) });
    if (!res.ok) return { allowed: true, note: `robots.txt ${res.status}` };
    txt = await res.text();
  } catch {
    return { allowed: true, note: 'robots.txt unreachable' };
  }
  const groups = [];
  let cur = null;
  let lastWasAgent = false;
  for (const raw of txt.split(/\r?\n/)) {
    const line = raw.replace(/#.*/, '').trim();
    if (!line) continue;
    const m = line.match(/^([A-Za-z-]+)\s*:\s*(.*)$/);
    if (!m) continue;
    const key = m[1].toLowerCase();
    const val = m[2].trim();
    if (key === 'user-agent') {
      if (!lastWasAgent) groups.push((cur = { agents: [], rules: [] }));
      cur.agents.push(val.toLowerCase());
      lastWasAgent = true;
    } else {
      lastWasAgent = false;
      if (!cur) continue;
      if (key === 'allow' || key === 'disallow') cur.rules.push({ allow: key === 'allow', path: val });
    }
  }
  const mine = groups.filter((g) => g.agents.some((a) => a.includes('tasteful')));
  const applicable = mine.length ? mine : groups.filter((g) => g.agents.includes('*'));
  const path = u.pathname + u.search;
  let best = null;
  for (const g of applicable)
    for (const r of g.rules) {
      if (!r.path) continue;
      const re = new RegExp('^' + r.path.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\\\$$/, '$'));
      if (re.test(path) && (!best || r.path.length > best.path.length || (r.path.length === best.path.length && r.allow)))
        best = r;
    }
  return best && !best.allow ? { allowed: false, note: `robots.txt disallows ${best.path}` } : { allowed: true };
}

// ---- login / paywall detection -------------------------------------------
export async function detectWall(page) {
  return page.evaluate(() => {
    const visible = (el) => {
      const r = el.getBoundingClientRect();
      const s = getComputedStyle(el);
      return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none';
    };
    const pw = [...document.querySelectorAll('input[type=password]')].filter(visible);
    const text = document.body ? document.body.innerText.slice(0, 4000).toLowerCase() : '';
    const paywall = /(subscribe to (continue|read)|assine para (continuar|ler)|this content is for subscribers|conteúdo exclusivo para assinantes)/.test(text);
    const tiny = text.trim().length < 40;
    if (pw.length && tiny) return 'login form is the whole page';
    if (paywall) return 'paywall text detected';
    if (/\/(login|signin|sign-in|entrar|auth)\b/.test(location.pathname)) return 'redirected to a login route';
    return null;
  });
}

// ---- local targets --------------------------------------------------------
const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript',
  '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.webp': 'image/webp', '.avif': 'image/avif', '.gif': 'image/gif', '.woff2': 'font/woff2', '.woff': 'font/woff',
  '.ttf': 'font/ttf', '.otf': 'font/otf', '.glb': 'model/gltf-binary', '.gltf': 'model/gltf+json', '.mp4': 'video/mp4',
  '.webm': 'video/webm', '.ico': 'image/x-icon', '.txt': 'text/plain',
};

// Accepts a URL or a local path (file or folder). Local paths are served over http so that
// ES modules, fonts and fetch() behave like production.
export async function resolveTarget(target) {
  if (/^https?:\/\//.test(target)) return { url: target, close: async () => {} };
  if (target.startsWith('file://')) target = fileURLToPath(target);
  const abs = resolve(target);
  if (!existsSync(abs)) {
    console.error(`tasteful: target not found: ${target}`);
    process.exit(2);
  }
  const isDir = statSync(abs).isDirectory();
  const root = isDir ? abs : dirname(abs);
  const entry = isDir ? 'index.html' : abs.slice(root.length + 1);
  const server = createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (p.endsWith('/')) p += 'index.html';
    const file = join(root, p);
    if (!file.startsWith(root) || !existsSync(file) || statSync(file).isDirectory()) {
      res.writeHead(404).end('not found');
      return;
    }
    res.writeHead(200, { 'content-type': MIME[extname(file).toLowerCase()] || 'application/octet-stream' });
    res.end(readFileSync(file));
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const { port } = server.address();
  return { url: `http://127.0.0.1:${port}/${entry}`, close: () => new Promise((r) => server.close(r)) };
}

// Scroll the whole page in steps so lazy images load and scroll-triggered reveals fire.
export async function scrollThrough(page, { step = 0.8, pause = 160, max = 60 } = {}) {
  const vh = await page.evaluate(() => innerHeight);
  for (let i = 0; i < max; i++) {
    const done = await page.evaluate(([dy]) => {
      const before = scrollY;
      scrollBy(0, dy);
      return scrollY === before || scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
    }, [Math.round(vh * step)]);
    await page.waitForTimeout(pause);
    if (done) break;
  }
  await page.waitForTimeout(400);
}

export async function settle(page, ms = 1200) {
  try {
    await page.waitForLoadState('networkidle', { timeout: 15000 });
  } catch {}
  try {
    await page.evaluate(() => document.fonts && document.fonts.ready);
  } catch {}
  await page.waitForTimeout(ms);
}

// Tiny argv parser: positional args + --key value / --flag.
export function parseArgs(argv = process.argv.slice(2)) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const key = a.slice(2);
      const next = argv[i + 1];
      if (next === undefined || next.startsWith('--')) out[key] = true;
      else {
        out[key] = next;
        i++;
      }
    } else out._.push(a);
  }
  return out;
}

export function slugFromUrl(url) {
  const u = new URL(url);
  const host = u.hostname.replace(/^www\./, '').replace(/\.[a-z.]+$/, '');
  const path = u.pathname.replace(/\/+$/, '').replace(/^\//, '').replace(/[^a-z0-9]+/gi, '-');
  return (host + (path ? '-' + path : '')).toLowerCase().slice(0, 60);
}
