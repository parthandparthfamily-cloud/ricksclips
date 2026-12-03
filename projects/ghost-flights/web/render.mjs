// Cloud renderer: node render.mjs <outdir> <spec "a-b" | "1,5,9"> [--s 0.5] [--workers 3] [--q 0.95] [--renderer lavapipe]
import { createRequire } from 'module'; import http from 'http'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const { chromium } = createRequire(import.meta.url)('playwright');
const args = process.argv.slice(2); const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const outdir = args[0], spec = args[1]; const SC = opt('s', '1'), NW = +opt('workers', '1'), QUAL = +opt('q', '0.95'), STEP = +opt('step', '1');
fs.mkdirSync(outdir, { recursive: true });
let frames = []; for (const part of spec.split(',')) { if (part.includes('-')) { const [a, b] = part.split('-').map(Number); for (let f = a; f <= b; f += STEP) frames.push(f); } else frames.push(+part); }
const name = (f) => path.join(outdir, `f${String(f).padStart(4, '0')}.jpg`);
if (process.env.RESUME) frames = frames.filter((f) => !fs.existsSync(name(f)));
const root = path.dirname(fileURLToPath(import.meta.url));
const MIME = { '.js': 'text/javascript', '.html': 'text/html', '.ttf': 'font/ttf', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json' };
const srv = http.createServer((q, s) => { const p = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(s); }).listen(0);
await new Promise((r) => srv.on('listening', r));
const chunks = Array.from({ length: NW }, (_, k) => frames.slice(Math.floor(k * frames.length / NW), Math.floor((k + 1) * frames.length / NW)));
const t0 = Date.now(); let done = 0;
await Promise.all(chunks.map(async (fr, k) => {
  if (!fr.length) return;
  const b = await chromium.launch({ args: ['--ignore-gpu-blocklist', '--disable-gpu-watchdog'] });
  const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  pg.on('console', (m) => { const t = m.text(); if (!t.includes('GPU stall')) console.log(`[w${k}]`, t); }); pg.on('pageerror', (e) => console.log(`[w${k}] ERR`, e.message));
  await pg.goto(`http://localhost:${srv.address().port}/index.html?s=${SC}${opt('extra', '')}`);
  await pg.waitForFunction(() => window.ready || window.err, null, { timeout: 300000 });
  const err = await pg.evaluate(() => window.err); if (err) { console.log('page error', err); process.exit(1); }
  for (const f of fr) {
    const d = await pg.evaluate(([f, q]) => { window.renderFrame(f); return document.getElementById('c').toDataURL('image/jpeg', q); }, [f, QUAL]);
    fs.writeFileSync(name(f), Buffer.from(d.split(',')[1], 'base64')); done++;
    if (done % 50 === 0) console.log(`${done}/${frames.length}  ${((Date.now() - t0) / done / 1000).toFixed(2)} s/frame overall`);
  }
  await b.close();
}));
console.log(`done ${frames.length} frames, ${((Date.now() - t0) / Math.max(1, frames.length) / 1000).toFixed(2)} s/frame overall`);
srv.close();
