// usage: node render.mjs <outdir> <frames: "a-b" or "1,2,3" or "a-b:step"> [scale] [quality]
import { chromium } from 'playwright'; import http from 'http'; import fs from 'fs'; import path from 'path';
const [,, outdir, spec, scale = '1', qual = '0.95'] = process.argv;
fs.mkdirSync(outdir, { recursive: true });
let frames = [];
for (const part0 of spec.split(',')) { const [part, st = '1'] = part0.split(':'); if (part.includes('-')) { const [a, b] = part.split('-').map(Number); for (let f = a; f <= b; f += +st) frames.push(f); } else frames.push(+part); }
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), 'web');
const MIME = { '.js': 'text/javascript', '.html': 'text/html', '.ttf': 'font/ttf', '.png': 'image/png', '.jpg': 'image/jpeg' };
const srv = http.createServer((q, s) => { const p = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(p)) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(s); }).listen(0);
await new Promise(r => srv.on('listening', r));
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const W = Math.round(1080 * +scale), H = Math.round(1920 * +scale);
const pg = await b.newPage({ viewport: { width: W, height: H } });
let errs = 0; pg.on('console', m => { if (!/GPU stall|swiftshader/i.test(m.text())) console.log('PAGE', m.text()); }); pg.on('pageerror', e => { errs++; console.log('ERR', e.message); });
await pg.goto(`http://localhost:${srv.address().port}/index.html?s=${scale}`);
await pg.waitForFunction(() => window.ready || window.err, null, { timeout: 240000 });
if (await pg.evaluate(() => window.err)) { console.log('page error'); process.exit(1); }
const t0 = Date.now();
for (const f of frames) {
  const out = path.join(outdir, `f${String(f).padStart(4, '0')}.jpg`);
  if (process.env.RESUME && fs.existsSync(out)) continue;
  const d = await pg.evaluate(([f, q]) => { window.renderFrame(f); return document.getElementById('c').toDataURL('image/jpeg', q); }, [f, +qual]).catch((e) => { console.log('ERR frame', f, e.message); return null; });
  if (d) fs.writeFileSync(out, Buffer.from(d.split(',')[1], 'base64'));
}
console.log(`done ${frames.length} frames, ${((Date.now() - t0) / Math.max(1, frames.length) / 1000).toFixed(2)} s/frame`);
await b.close(); srv.close();
