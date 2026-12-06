// usage: node stills.mjs <outdir> [scale] [which: mid|all3]  -> renders the middle frame of every shot (or a,mid,b)
import { chromium } from 'playwright'; import http from 'http'; import fs from 'fs'; import path from 'path';
const [,, outdir, scale = '0.3', which = 'mid', only = ''] = process.argv;
fs.mkdirSync(outdir, { recursive: true });
const root = path.resolve('web');
const srv = http.createServer((q, s) => { const p = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(p)) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type': p.endsWith('.js') ? 'text/javascript' : p.endsWith('.ttf') ? 'font/ttf' : 'text/html' }); fs.createReadStream(p).pipe(s); }).listen(0);
await new Promise(r => srv.on('listening', r));
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
pg.on('console', m => console.log('PAGE', m.text())); pg.on('pageerror', e => console.log('ERR', e.message));
await pg.goto(`http://localhost:${srv.address().port}/index.html?s=${scale}`);
await pg.waitForFunction(() => window.ready || window.err, null, { timeout: 180000 });
if (await pg.evaluate(() => window.err)) { console.log('page error', await pg.evaluate(() => window.err)); process.exit(1); }
const shots = await pg.evaluate(() => window.SHOTS.map(s => ({ id: s.id, a: s.a, b: s.b })));
const t0 = Date.now(); let n = 0;
for (const [i, s] of shots.entries()) {
  if (only && !only.split(',').includes(String(i + 1))) continue;
  const fr = which === 'all3' ? [s.a + 2, Math.round((s.a + s.b) / 2), s.b - 2] : [Math.round((s.a + s.b) / 2)];
  for (const f of fr) {
    const d = await pg.evaluate(([f]) => { try { window.renderFrame(f); } catch (e) { return 'ERR' + e.message + e.stack; } return document.getElementById('c').toDataURL('image/jpeg', 0.9); }, [f]);
    if (d.startsWith('ERR')) { console.log('shot', i + 1, s.id, f, d.slice(0, 400)); continue; }
    fs.writeFileSync(path.join(outdir, `s${String(i + 1).padStart(3, '0')}_${s.id}_${f}.jpg`), Buffer.from(d.split(',')[1], 'base64')); n++;
  }
}
console.log(`done ${n} stills, ${((Date.now() - t0) / n / 1000).toFixed(2)} s/frame`);
await b.close(); srv.close();
