// generic: node shot.mjs page.html out.jpg
import { createRequire } from 'module'; const pw = createRequire('/opt/node22/lib/node_modules/')('playwright'); import http from 'http'; import fs from 'fs'; import path from 'path';
const [,,page,out]=process.argv; const root=path.resolve(path.dirname(new URL(import.meta.url).pathname),'web');
const srv=http.createServer((q,s)=>{const p=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(!fs.existsSync(p)){s.writeHead(404);return s.end();}s.writeHead(200,{'Content-Type':p.endsWith('.js')?'text/javascript':p.endsWith('.html')?'text/html':'application/octet-stream'});fs.createReadStream(p).pipe(s);}).listen(0);await new Promise(r=>srv.on('listening',r));
const b=await pw.chromium.launch();const pg=await b.newPage();pg.on('console',m=>console.log(m.text()));pg.on('pageerror',e=>console.log('ERR',e.message));await pg.goto(`http://localhost:${srv.address().port}/${page}`);await pg.waitForFunction(()=>window.ready,null,{timeout:30000});
const d=await pg.evaluate(()=>document.getElementById('c').toDataURL('image/jpeg',.9));fs.writeFileSync(out,Buffer.from(d.split(',')[1],'base64'));await b.close();srv.close();
