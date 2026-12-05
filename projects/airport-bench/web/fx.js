// 3D props/FX pool. Story returns a list of { k: type, p: [x,y,z], r: [rx,ry,rz], s, t, c, tex, label, ... } every frame.
// Everything here is real geometry with the ink outline (only the soft glow halo skips the ink pass).
export function makeFX(ctx) {
  const { THREE, scene, toon, basic, add, box, signs, P } = ctx;
  const PI = Math.PI;
  const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
  const mats = new Map(); const tm = (c) => { if (!mats.has(c)) mats.set(c, toon({ color: c })); return mats.get(c); };
  const bm = (c) => { const k = 'b' + c; if (!mats.has(k)) mats.set(k, basic({ color: c })); return mats.get(k); };
  const cyl = (a, b, h, n = 12) => new THREE.CylinderGeometry(a, b, h, n);
  const sph = (r, a = 12, b = 8) => new THREE.SphereGeometry(r, a, b);
  const INK = '#241726';
  // ---------- paper textures ----------
  const texCache = new Map();
  const scribble = (g, x, y, w, col = '#2b3a6a', lw = 3, seed = 1) => { const r = P.rng(seed); g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y);
    for (let k = 0; k < w / 9; k++) g.quadraticCurveTo(x + k * 9 + 4, y - 9 - r() * 8, x + k * 9 + 9, y + (r() - 0.5) * 6); g.stroke(); };
  const lines = (g, x0, y0, x1, n, gap, col = '#9aa3ad', lw = 4) => { g.strokeStyle = col; g.lineWidth = lw; for (let i = 0; i < n; i++) { g.beginPath(); g.moveTo(x0, y0 + i * gap); g.lineTo(x1 - (i % 3 === 2 ? 60 : 0), y0 + i * gap); g.stroke(); } };
  const PAPER = {
    doc: (g, w, h) => { g.fillStyle = '#fbf7ec'; g.fillRect(0, 0, w, h); g.fillStyle = '#2f6fb8'; g.fillRect(0, 0, w, 60); g.fillStyle = '#fff'; g.font = '40px "Lilita One"'; g.textAlign = 'center'; g.fillText('DOCUMENTS', w / 2, 44); lines(g, 30, 110, w - 30, 9, 34); },
    news: (g, w, h) => { g.fillStyle = '#f4efe2'; g.fillRect(0, 0, w, h); g.fillStyle = INK; g.font = '46px "Lilita One"'; g.textAlign = 'center'; g.fillText('LE JOURNAL', w / 2, 52); g.fillRect(20, 64, w - 40, 5);
      g.font = '30px "Lilita One"'; g.fillText('L\'HOMME DU TERMINAL 1', w / 2, 104); g.fillStyle = '#b9c2cf'; g.fillRect(24, 122, w * 0.48, 130); lines(g, w * 0.55, 132, w - 24, 5, 26, '#8a8a9a', 5); lines(g, 24, 280, w - 24, 6, 26, '#8a8a9a', 5); },
    cal: (g, w, h, label = 'MAI', sub = '') => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.fillStyle = '#d23a33'; g.fillRect(0, 0, w, h * 0.26); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
      signs.fitFont(g, label, w * 0.86, h * 0.2, 'Lilita One'); g.fillText(label, w / 2, h * 0.13); g.fillStyle = INK; signs.fitFont(g, sub || '', w * 0.86, h * 0.42, 'Lilita One'); g.fillText(sub || '', w / 2, h * 0.6); },
    ticket: (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.fillStyle = '#2f6fb8'; g.fillRect(0, 0, w, h * 0.22); g.fillStyle = '#fff'; g.font = '34px "Lilita One"'; g.textAlign = 'left'; g.fillText('BOARDING PASS', 18, 40);
      g.fillStyle = INK; g.font = '42px "Lilita One"'; g.fillText('CDG → ???', 18, 112); lines(g, 18, 150, w * 0.6, 3, 24, '#8a8a9a', 4); for (let i = 0; i < 14; i++) g.fillRect(w * 0.7 + i * 7, 130, i % 3 ? 3 : 5, 70); },
    contract: (g, w, h) => { g.fillStyle = '#fdfaf0'; g.fillRect(0, 0, w, h); g.fillStyle = INK; g.font = '44px "Lilita One"'; g.textAlign = 'center'; g.fillText('CONTRAT · FILM', w / 2, 56); lines(g, 30, 100, w - 30, 8, 30);
      g.fillStyle = '#2f7d4f'; g.font = '64px "Lilita One"'; g.fillText('$$$', w / 2, h - 110); g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(40, h - 40); g.lineTo(w - 40, h - 40); g.stroke(); },
    papers: (g, w, h, gold = 0) => { g.fillStyle = gold ? '#fff3c4' : '#fbf7ec'; g.fillRect(0, 0, w, h); g.fillStyle = '#24305a'; g.fillRect(0, 0, w, 70); g.fillStyle = '#ffd23f'; g.font = '36px "Lilita One"'; g.textAlign = 'center'; g.fillText('PAPIERS OFFICIELS', w / 2, 48);
      for (let k = 0; k < 3; k++) { g.fillStyle = ['#2a4fa8', '#ffffff', '#d23a33'][k]; g.fillRect(w / 2 - 45 + k * 30, 88, 30, 44); } g.strokeStyle = INK; g.lineWidth = 2; g.strokeRect(w / 2 - 45, 88, 90, 44);
      lines(g, 30, 170, w - 30, 6, 32); g.strokeStyle = '#8a8a9a'; g.lineWidth = 3; g.beginPath(); g.moveTo(w * 0.45, h - 50); g.lineTo(w - 30, h - 50); g.stroke(); g.fillStyle = '#8a8a9a'; g.font = '22px "Lilita One"'; g.textAlign = 'left'; g.fillText('SIGNATURE', w * 0.45, h - 24); },
    name: (g, w, h) => { g.fillStyle = '#fbf7ec'; g.fillRect(0, 0, w, h); g.fillStyle = '#24305a'; g.fillRect(0, 0, w, 64); g.fillStyle = '#ffd23f'; g.font = '34px "Lilita One"'; g.textAlign = 'center'; g.fillText('PAPIERS OFFICIELS', w / 2, 44);
      g.textAlign = 'left'; g.fillStyle = INK; g.font = '30px "Lilita One"'; g.fillText('NOM · NAME:', 26, 140); scribble(g, 220, 132, 250, '#2b3a6a', 4, 3);
      g.fillText('NATIONALITÉ:', 26, 250); scribble(g, 226, 242, 240, '#2b3a6a', 4, 7); g.fillStyle = '#8a8a9a'; g.fillRect(26, 300, w - 52, 4); g.fillRect(26, 340, w * 0.6, 4);
      g.strokeStyle = '#d23a33'; g.lineWidth = 7; for (const y of [130, 240]) { g.beginPath(); g.ellipse(340, y, 150, 40, -0.04, 0, 7); g.stroke(); } },
    refused: (g, w, h) => { PAPER.papers(g, w, h); g.save(); g.translate(w / 2, h * 0.58); g.rotate(-0.28); g.strokeStyle = '#d23a33'; g.lineWidth = 10; g.strokeRect(-150, -52, 300, 104); g.fillStyle = '#d23a33'; g.font = '78px "Lilita One"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('REFUSÉ', 0, 6); g.restore(); },
    page: (g, w, h) => { g.fillStyle = '#fbf6e6'; g.fillRect(0, 0, w, h); g.fillStyle = INK; g.font = '34px "Lilita One"'; g.textAlign = 'center'; g.fillText('ARTICLE 404', w / 2, 50); lines(g, 26, 90, w - 26, 11, 30, '#7a7f8a', 4); },
    diary: (g, w, h) => { g.fillStyle = '#fdf6df'; g.fillRect(0, 0, w, h); g.strokeStyle = '#a9c4e8'; g.lineWidth = 2; for (let y = 40; y < h; y += 30) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
      g.strokeStyle = '#e08a8a'; g.beginPath(); g.moveTo(40, 0); g.lineTo(40, h); g.stroke(); for (let k = 0; k < 9; k++) scribble(g, 50, 36 + k * 30, w * (0.5 + ((k * 37) % 40) / 100), '#2b3a6a', 2.5, k + 2); },
    letter: (g, w, h) => { g.fillStyle = '#f6ead0'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c9b48a'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, 0); g.lineTo(w / 2, h * 0.55); g.lineTo(w, 0); g.stroke();
      g.fillStyle = '#d23a33'; g.fillRect(w - 70, 14, 50, 60); scribble(g, 40, h * 0.75, w * 0.5, '#2b3a6a', 3, 9); },
    official: (g, w, h) => { g.fillStyle = '#efe3c4'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c9b48a'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, 0); g.lineTo(w / 2, h * 0.55); g.lineTo(w, 0); g.stroke();
      g.fillStyle = '#24305a'; g.font = '44px "Lilita One"'; g.textAlign = 'center'; g.fillText('OFFICIEL', w / 2, h * 0.84); g.fillStyle = '#d23a33'; g.beginPath(); g.arc(w / 2, h * 0.55, 22, 0, 7); g.fill(); },
    clap: (g, w, h) => { g.fillStyle = '#1d1f26'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = '44px "Lilita One"'; g.textAlign = 'left'; g.fillText('THE BENCH', 24, 70); g.font = '34px "Lilita One"'; g.fillText('SCÈNE 1   TAKE 1', 24, 140);
      g.strokeStyle = '#fff'; g.lineWidth = 3; for (const y of [92, 162]) { g.beginPath(); g.moveTo(14, y); g.lineTo(w - 14, y); g.stroke(); } g.fillText('DIR: ?', 24, 210); },
    bag: (g, w, h) => { g.fillStyle = '#d9b878'; g.fillRect(0, 0, w, h); g.fillStyle = '#2f7d4f'; g.font = '180px "Lilita One"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('$', w / 2, h / 2 + 10); },
  };
  const paperTex = (kind, a = '', b = '') => { const key = kind + '|' + a + '|' + b; if (texCache.has(key)) return texCache.get(key);
    const [c, g] = cv(kind === 'clap' ? 512 : 384, kind === 'ticket' || kind === 'clap' ? 256 : kind === 'letter' || kind === 'official' ? 256 : 512);
    (PAPER[kind] || PAPER.doc)(g, c.width, c.height, a, b); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; texCache.set(key, t); return t; };
  const paperMat = new Map(); const pm = (kind, a, b) => { const key = kind + '|' + a + '|' + b; if (!paperMat.has(key)) paperMat.set(key, toon({ map: paperTex(kind, a, b) })); return paperMat.get(key); };
  const edge = tm('#f4f0e6');

  // ---------- factories ----------
  const F = {
    puff: () => { const g = new THREE.Group(); for (let k = 0; k < 6; k++) { const a = k / 6 * PI * 2; const m = add(new THREE.IcosahedronGeometry(1, 1), tm('#ffffff'), Math.cos(a) * 0.55, (k % 2) * 0.35, Math.sin(a) * 0.55, g, { cast: false }); m.scale.setScalar(0.55 + (k % 3) * 0.12); }
      add(new THREE.IcosahedronGeometry(0.8, 1), tm('#ffffff'), 0, 0.45, 0, g, { cast: false }); return g; },
    spark: () => { const g = new THREE.Group(); const m = bm('#fff3a6'); const a = add(new THREE.OctahedronGeometry(1, 0), m, 0, 0, 0, g, { cast: false }); a.scale.set(0.18, 1, 0.18); const b = add(new THREE.OctahedronGeometry(1, 0), m, 0, 0, 0, g, { cast: false }); b.scale.set(1, 0.18, 0.18); return g; },
    paper: () => { const g = new THREE.Group(); const m = add(box(0.21, 0.297, 0.004), [edge, edge, edge, edge, edge, edge], 0, 0, 0, g); g.userData.m = m; return g; },
    folder: () => { const g = new THREE.Group(); const m = add(box(0.26, 0.34, 0.03), [tm('#e2a13a'), tm('#e2a13a'), tm('#e2a13a'), tm('#e2a13a'), toon({ map: paperTex('doc') }), tm('#e2a13a')], 0, 0, 0, g); add(box(0.09, 0.03, 0.03), tm('#e2a13a'), -0.06, 0.18, 0, g); return g; },
    q: () => { const g = new THREE.Group(); const y = tm('#ffd23f'); const arc = add(new THREE.TorusGeometry(0.22, 0.075, 8, 18, PI * 1.45), y, 0, 0.32, 0, g); arc.rotation.z = -PI * 0.42;
      add(cyl(0.075, 0.075, 0.2, 10), y, 0.0, 0.02, 0, g); add(sph(0.085, 10, 8), y, 0, -0.24, 0, g); return g; },
    ex: () => { const g = new THREE.Group(); const y = tm('#ff5a4a'); add(cyl(0.09, 0.05, 0.5, 10), y, 0, 0.18, 0, g); add(sph(0.08, 10, 8), y, 0, -0.22, 0, g); return g; },
    x: () => { const g = new THREE.Group(); const r = bm('#ff3b30'); const a = add(box(0.16, 1, 0.12), r, 0, 0, 0, g); a.rotation.z = PI / 4; const b = add(box(0.16, 1, 0.12), r, 0, 0, 0, g); b.rotation.z = -PI / 4; return g; },
    stamp: () => { const g = new THREE.Group(); add(box(0.32, 0.08, 0.2), tm('#d23a33'), 0, 0.04, 0, g); add(box(0.34, 0.06, 0.22), tm('#5a3524'), 0, 0.11, 0, g); add(cyl(0.035, 0.045, 0.22, 10), tm('#5a3524'), 0, 0.25, 0, g); add(sph(0.08, 12, 8), tm('#d23a33'), 0, 0.39, 0, g); return g; },
    drop: () => { const g = new THREE.Group(); add(sph(0.05, 8, 6), tm('#7fc8ff'), 0, 0, 0, g, { cast: false }); return g; },
    cuffs: () => { const g = new THREE.Group(); const s = tm('#c9ced6'); add(new THREE.TorusGeometry(0.07, 0.016, 6, 16), s, -0.09, 0, 0, g); add(new THREE.TorusGeometry(0.07, 0.016, 6, 16), s, 0.09, 0, 0, g); add(cyl(0.008, 0.008, 0.06, 6), tm('#8a929c'), 0, 0, 0, g).rotation.z = PI / 2; return g; },
    news: () => { const g = new THREE.Group(); for (let k = 0; k < 5; k++) { const m = add(box(0.3, 0.012, 0.42), [edge, edge, pm('news'), edge, edge, edge], 0, k * 0.013, 0, g); m.rotation.y = (k * 0.37 % 0.2) - 0.1; } return g; },
    tray: () => { const g = new THREE.Group(); add(box(0.46, 0.025, 0.32), tm('#c8693c'), 0, 0, 0, g); add(cyl(0.05, 0.04, 0.09, 12), tm('#ffffff'), -0.1, 0.055, 0, g); add(cyl(0.045, 0.045, 0.01, 12), tm('#6a3a1a'), -0.1, 0.1, 0, g);
      add(new THREE.TorusGeometry(0.025, 0.008, 6, 10), tm('#ffffff'), -0.05, 0.06, 0, g); const cr = add(new THREE.TorusGeometry(0.06, 0.03, 8, 12, PI * 1.2), tm('#e8a24a'), 0.1, 0.04, 0, g); cr.rotation.x = -PI / 2; add(cyl(0.07, 0.07, 0.008, 14), tm('#ffffff'), 0.1, 0.016, 0, g); return g; },
    cup: () => { const g = new THREE.Group(); add(cyl(0.05, 0.04, 0.1, 12), tm('#ffffff'), 0, 0, 0, g); add(cyl(0.045, 0.045, 0.01, 12), tm('#6a3a1a'), 0, 0.045, 0, g); add(cyl(0.055, 0.055, 0.02, 12), tm('#d23a33'), 0, -0.02, 0, g); return g; },
    diary: () => { const g = new THREE.Group(); const L_ = new THREE.Group(), R_ = new THREE.Group(); g.add(L_); g.add(R_);
      add(box(0.16, 0.012, 0.22), [tm('#7a3f22'), tm('#7a3f22'), pm('diary'), tm('#7a3f22'), tm('#7a3f22'), tm('#7a3f22')], -0.08, 0, 0, L_); add(box(0.16, 0.012, 0.22), [tm('#7a3f22'), tm('#7a3f22'), pm('diary'), tm('#7a3f22'), tm('#7a3f22'), tm('#7a3f22')], 0.08, 0, 0, R_);
      add(box(0.008, 0.018, 0.22), tm('#5a2a12'), 0, 0, 0, g); g.userData.L = L_; g.userData.R = R_; return g; },
    pen: () => { const g = new THREE.Group(); add(cyl(0.008, 0.008, 0.15, 8), tm('#2f6fb8'), 0, 0.075, 0, g); add(new THREE.ConeGeometry(0.008, 0.025, 8), tm('#e5c158'), 0, -0.012, 0, g).rotation.x = PI; add(cyl(0.009, 0.009, 0.03, 8), tm('#ffffff'), 0, 0.16, 0, g); return g; },
    bag: () => { const g = new THREE.Group(); const m = add(sph(0.22, 16, 12), toon({ map: paperTex('bag'), color: '#ffffff' }), 0, 0.2, 0, g); m.scale.set(1, 0.95, 0.85); m.rotation.y = -PI / 2;
      add(cyl(0.06, 0.1, 0.12, 10), tm('#d9b878'), 0, 0.42, 0, g); add(new THREE.TorusGeometry(0.07, 0.018, 6, 12), tm('#7a4a2a'), 0, 0.4, 0, g).rotation.x = PI / 2; add(new THREE.ConeGeometry(0.09, 0.1, 8), tm('#d9b878'), 0, 0.52, 0, g).rotation.x = PI; return g; },
    env: () => { const g = new THREE.Group(); const m = add(box(0.3, 0.2, 0.012), [edge, edge, edge, edge, pm('official'), edge], 0, 0, 0, g); g.userData.m = m; return g; },
    glow: () => { const g = new THREE.Group(); const m = add(sph(1, 20, 12), basic({ color: '#fff2a8', transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.AdditiveBlending }), 0, 0, 0, g, { cast: false }); m.userData.ndSkip = true; g.userData.m = m; return g; },
    moth: () => { const g = new THREE.Group(); const b = tm('#b9a58a'); add(sph(0.025, 8, 6), b, 0, 0, 0, g).scale.set(1, 1, 2.2); const w1 = new THREE.Group(), w2 = new THREE.Group(); g.add(w1); g.add(w2);
      add(box(0.09, 0.004, 0.07), b, 0.05, 0, 0, w1); add(box(0.09, 0.004, 0.07), b, -0.05, 0, 0, w2); g.userData.w = [w1, w2]; return g; },
    bubble: () => { const g = new THREE.Group(); add(sph(0.05, 12, 8), toon({ color: '#d8f2ff', transparent: true, opacity: 0.55 }), 0, 0, 0, g, { cast: false }); add(sph(0.012, 6, 4), bm('#ffffff'), -0.02, 0.025, 0.03, g, { cast: false }); return g; },
    ring: () => { const g = new THREE.Group(); add(new THREE.TorusGeometry(1, 0.06, 6, 28), bm('#ffd23f'), 0, 0, 0, g, { cast: false }); return g; },
    book: () => { const g = new THREE.Group(); const cov = tm('#8a1f2b'); const L_ = new THREE.Group(), R_ = new THREE.Group(), P_ = new THREE.Group(); g.add(L_); g.add(R_); g.add(P_);
      add(box(0.62, 0.06, 0.86), [cov, cov, toon({ map: signs.tex({ lines: [{ t: 'RÈGLEMENT', s: 1, c: '#ffd23f' }, { t: 'RULES · 1 001 PAGES', s: 0.55, c: '#ffe2a8' }], bg: '#8a1f2b', w: 512, h: 700, border: '#ffd23f' }) }), cov, cov, cov], -0.31, 0, 0, L_);
      add(box(0.6, 0.1, 0.82), [edge, edge, pm('page'), edge, edge, edge], -0.3, -0.07, 0, L_);
      add(box(0.62, 0.06, 0.86), cov, 0.31, 0, 0, R_); add(box(0.6, 0.1, 0.82), [edge, edge, pm('page'), edge, edge, edge], 0.3, 0.07, 0, R_);
      add(box(0.58, 0.006, 0.8), [edge, edge, pm('page'), pm('page'), edge, edge], 0.29, 0, 0, P_); g.userData = { L: L_, R: R_, P: P_ }; return g; },
    clap: () => { const g = new THREE.Group(); add(box(0.5, 0.34, 0.03), [tm('#1d1f26'), tm('#1d1f26'), tm('#1d1f26'), tm('#1d1f26'), toon({ map: paperTex('clap') }), tm('#1d1f26')], 0, 0, 0, g);
      const top = new THREE.Group(); top.position.set(-0.25, 0.19, 0); g.add(top);
      for (let k = 0; k < 5; k++) add(box(0.1, 0.06, 0.035), k % 2 ? tm('#ffffff') : tm('#1d1f26'), 0.05 + k * 0.1, 0, 0, top); g.userData.top = top; return g; },
    flash: () => { const g = new THREE.Group(); add(sph(0.12, 12, 8), bm('#ffffff'), 0, 0, 0, g, { cast: false }); for (let k = 0; k < 8; k++) { const a = add(new THREE.OctahedronGeometry(1, 0), bm('#fff7c2'), 0, 0, 0, g, { cast: false }); a.scale.set(0.05, 0.32, 0.05); a.rotation.z = k * PI / 4; } return g; },
    polisher: () => { const g = new THREE.Group(); const d = add(cyl(0.38, 0.4, 0.14, 20), tm('#d23a33'), 0, 0.12, 0, g); add(cyl(0.22, 0.26, 0.28, 16), tm('#3a3f4a'), 0, 0.32, 0, g);
      const h = add(cyl(0.025, 0.025, 1.1, 8), tm('#b8bec6'), -0.25, 0.8, 0, g); h.rotation.z = 0.5; add(box(0.05, 0.05, 0.5), tm('#2b2f38'), -0.52, 1.28, 0, g); g.userData.d = d; return g; },
    suitcase: () => { const g = new THREE.Group(); const m = add(box(0.46, 0.66, 0.24), tm('#2f6fb8'), 0, 0.37, 0, g); add(box(0.16, 0.04, 0.04), tm('#2b2f38'), 0, 0.72, 0, g);
      for (const dx of [-0.17, 0.17]) add(cyl(0.035, 0.035, 0.04, 8), tm('#1a1c22'), dx, 0.035, -0.09, g).rotation.z = PI / 2; add(box(0.47, 0.04, 0.25), tm('#ffffff'), 0, 0.5, 0, g); g.userData.m = m; return g; },
    cart: () => { const g = new THREE.Group(); const st = tm('#b8bec6'); add(box(0.7, 0.05, 1.0), st, 0, 0.32, 0, g); add(box(0.7, 0.8, 0.04), st, 0, 0.75, -0.5, g); add(cyl(0.02, 0.02, 0.8, 6), st, 0, 1.15, -0.56, g).rotation.z = PI / 2;
      for (const [dx, dz] of [[-0.3, -0.4], [0.3, -0.4], [-0.3, 0.4], [0.3, 0.4]]) add(cyl(0.1, 0.1, 0.06, 10), tm('#1a1c22'), dx, 0.1, dz, g).rotation.z = PI / 2;
      const cols = ['#d23a33', '#ffd23f', '#2a9d8f']; for (let k = 0; k < 3; k++) add(box(0.55, 0.28, 0.75), tm(cols[k]), 0, 0.5 + k * 0.29, 0.02, g); return g; },
    sack: () => { const g = new THREE.Group(); const m = add(sph(0.38, 14, 10), tm('#c9a26a'), 0, 0.34, 0, g); m.scale.set(1, 0.95, 0.85); add(cyl(0.12, 0.2, 0.16, 10), tm('#c9a26a'), 0, 0.72, 0, g);
      for (let k = 0; k < 6; k++) { const e = add(box(0.2, 0.13, 0.01), [edge, edge, edge, edge, pm('letter'), edge], Math.cos(k) * 0.1, 0.8 + (k % 3) * 0.04, Math.sin(k) * 0.08, g); e.rotation.set(0.3 * Math.sin(k * 2), k, 0.4 * Math.cos(k)); }
      return g; },
    tvcam: () => { const g = new THREE.Group(); const b = tm('#2b2f38'); for (let k = 0; k < 3; k++) { const a = k / 3 * PI * 2; const l = add(cyl(0.02, 0.02, 1.5, 6), b, Math.cos(a) * 0.3, 0.7, Math.sin(a) * 0.3, g); l.rotation.set(Math.sin(a) * 0.22, 0, -Math.cos(a) * 0.22); }
      add(box(0.3, 0.32, 0.6), b, 0, 1.55, 0, g); add(cyl(0.1, 0.12, 0.3, 12), tm('#3a3f4a'), 0, 1.55, 0.42, g).rotation.x = PI / 2; add(box(0.16, 0.08, 0.2), tm('#d23a33'), 0, 1.75, -0.1, g);
      add(box(0.32, 0.18, 0.04), toon({ map: signs.tex({ text: 'TV 5', bg: '#ffffff', fg: '#d23a33', w: 256, h: 128 }) }), 0.16, 1.55, 0, g).rotation.y = PI / 2; return g; },
    stretcher: () => { const g = new THREE.Group(); const st = tm('#b8bec6'); add(box(2.0, 0.12, 0.62), tm('#2f9a5a'), 0, 0.85, 0, g); add(box(2.0, 0.04, 0.66), st, 0, 0.78, 0, g); add(box(0.5, 0.1, 0.5), tm('#ffffff'), -0.72, 0.94, 0, g);
      for (const dx of [-0.85, 0.85]) for (const dz of [-0.26, 0.26]) { add(cyl(0.025, 0.025, 0.7, 6), st, dx, 0.42, dz, g); add(cyl(0.07, 0.07, 0.05, 10), tm('#1a1c22'), dx, 0.07, dz, g).rotation.x = PI / 2; }
      add(box(1.4, 0.06, 0.64), tm('#e8eef0'), 0.3, 0.94, 0, g); return g; },
    rain: () => { const g = new THREE.Group(); add(box(0.012, 0.22, 0.012), bm('#cfe8ff'), 0, 0, 0, g, { cast: false }); return g; },
    blanket: () => { const g = new THREE.Group(); add(box(1.2, 0.2, 1.14), tm('#6aa0d8'), 0, 0, 0, g); return g; },
    horn: () => { const g = new THREE.Group(); add(new THREE.CylinderGeometry(0.24, 0.06, 0.4, 14, 1, true), tm('#e8e4dc'), 0, 0, 0, g).rotation.x = PI / 2; add(box(0.12, 0.12, 0.2), tm('#6b737d'), 0, 0, -0.26, g); return g; },
    pocket: () => { const g = new THREE.Group(); add(box(0.13, 0.15, 0.03), tm('#f6f3ee'), 0, -0.07, 0, g); return g; },
    mop: () => { const g = new THREE.Group(); add(cyl(0.02, 0.02, 1.35, 8), tm('#c98a3a'), 0, 0.65, 0, g); add(box(0.34, 0.05, 0.1), tm('#3b5b9a'), 0, -0.02, 0, g);
      for (let k = 0; k < 9; k++) { const m = add(box(0.03, 0.16, 0.03), tm('#e9e5dd'), -0.15 + k * 0.037, -0.1, (k % 2) * 0.03 - 0.015, g); m.rotation.z = (k - 4) * 0.06; } return g; },
    baton: () => { const g = new THREE.Group(); add(cyl(0.025, 0.03, 0.42, 10), tm('#ff7a1a'), 0, 0.21, 0, g); add(cyl(0.03, 0.03, 0.1, 10), tm('#2b2f38'), 0, -0.02, 0, g); return g; },
    megaphone: () => { const g = new THREE.Group(); add(new THREE.CylinderGeometry(0.16, 0.05, 0.38, 14, 1, true), tm('#f2f0ea'), 0, 0, 0, g).rotation.z = -PI / 2; add(cyl(0.05, 0.05, 0.08, 10), tm('#d23a33'), -0.22, 0, 0, g).rotation.z = PI / 2; add(box(0.04, 0.12, 0.04), tm('#2b2f38'), -0.12, -0.08, 0, g); return g; },
    cane: () => { const g = new THREE.Group(); add(cyl(0.018, 0.018, 0.85, 8), tm('#7a4a2a'), 0, -0.42, 0, g); add(new THREE.TorusGeometry(0.07, 0.018, 6, 12, PI), tm('#7a4a2a'), 0.07, 0.0, 0, g); return g; },
    pcam: () => { const g = new THREE.Group(); add(box(0.2, 0.13, 0.08), tm('#2b2f38'), 0, 0, 0, g); add(cyl(0.045, 0.05, 0.08, 12), tm('#6b737d'), 0, 0, 0.07, g).rotation.x = PI / 2; add(box(0.06, 0.03, 0.05), tm('#e9e5dd'), -0.06, 0.08, 0, g); return g; },
    thermo: () => { const g = new THREE.Group(); add(cyl(0.012, 0.012, 0.16, 8), tm('#f4f6f8'), 0, 0, 0, g); add(sph(0.018, 8, 6), tm('#d23a33'), 0, -0.08, 0, g); return g; },
    calpad: () => { const g = new THREE.Group(); const m = add(box(0.42, 0.52, 0.06), [edge, edge, edge, edge, edge, edge], 0, 0, 0, g); add(box(0.46, 0.08, 0.08), tm('#d23a33'), 0, 0.29, 0, g); g.userData.m = m; return g; },
    mic: () => { const g = new THREE.Group(); add(cyl(0.02, 0.02, 0.3, 8), tm('#2e3036'), 0, -0.15, 0, g); add(sph(0.05, 10, 8), tm('#9aa3ad'), 0, 0.03, 0, g); add(box(0.08, 0.06, 0.08), tm('#d23a33'), 0, -0.06, 0, g); return g; },
  };
  const pools = {}; const used = {};
  const get = (k) => { pools[k] = pools[k] || []; used[k] = used[k] || 0; let o = pools[k][used[k]]; if (!o) { o = F[k](); scene.add(o); pools[k].push(o); } used[k]++; o.visible = true; return o; };
  const update = (list, f) => {
    for (const k in used) used[k] = 0;
    for (const e of list) {
      if (!F[e.k]) continue; const o = get(e.k), s = e.s ?? 1, t = e.t ?? 0;
      o.position.set(...e.p); o.rotation.set(...(e.r || [0, 0, 0]), 'YXZ'); o.scale.setScalar(s);
      switch (e.k) {
        case 'puff': { const k = Math.pow(Math.sin(Math.min(1, Math.max(0, t)) * PI), 0.7); o.scale.setScalar(s * Math.max(0.01, k) * (0.6 + 0.6 * t)); o.position.y += t * (e.rise ?? 0.4) * s; o.children.forEach((c) => { c.material = tm(e.c || '#ffffff'); }); o.rotation.y = t * 1.5 + (e.seed || 0); break; }
        case 'spark': { const k = Math.sin(Math.min(1, Math.max(0, t)) * PI); o.scale.setScalar(s * Math.max(0.01, k)); o.rotation.z = t * 2; o.children.forEach((c) => { c.material = bm(e.c || '#fff3a6'); }); break; }
        case 'paper': { const kind = e.tex || 'doc'; o.userData.m.material = [edge, edge, edge, edge, pm(kind, e.a ?? '', e.b ?? ''), pm(e.back || kind, e.a ?? '', e.b ?? '')]; if (e.sc) o.scale.set(s * e.sc[0], s * e.sc[1], s); break; }
        case 'env': { o.userData.m.material = [edge, edge, edge, edge, pm(e.tex || 'official'), edge]; break; }
        case 'diary': { const op = e.open ?? 1; o.userData.L.rotation.z = (1 - op) * PI * 0.5; o.userData.R.rotation.z = -(1 - op) * PI * 0.5; break; }
        case 'book': { const op = e.open ?? 1; o.userData.L.rotation.z = (1 - op) * PI * 0.98; o.userData.P.rotation.z = (e.flip ?? 0) * PI; o.userData.P.visible = op > 0.5; break; }
        case 'clap': { o.userData.top.rotation.z = (e.open ?? 0) * 0.6; break; }
        case 'moth': { const a = Math.sin(t * 40) * 0.9; o.userData.w[0].rotation.z = a; o.userData.w[1].rotation.z = -a; break; }
        case 'ring': { o.scale.setScalar(s * (0.3 + t)); o.children[0].material = bm(e.c || '#ffd23f'); o.visible = t < 1; break; }
        case 'glow': { o.userData.m.material.opacity = e.a ?? 0.35; o.userData.m.material.color.set(e.c || '#fff2a8'); break; }
        case 'polisher': { o.userData.d.rotation.y = t * 30; break; }
        case 'suitcase': { o.userData.m.material = tm(e.c || '#2f6fb8'); break; }
        case 'drop': case 'bubble': case 'rain': { if (e.c) o.children[0].material = tm(e.c); break; }
        case 'flash': { const k = Math.max(0, 1 - t); o.scale.setScalar(s * k); o.visible = k > 0.02; break; }
        case 'calpad': { o.userData.m.material = [edge, edge, edge, edge, pm('cal', e.a ?? '', e.b ?? ''), edge]; break; }
        case 'stretcher': case 'blanket': case 'news': case 'tray': case 'cup': case 'pen': case 'bag': case 'cuffs': case 'stamp': case 'q': case 'ex': case 'x': case 'folder': case 'sack': case 'tvcam': case 'cart': case 'horn': case 'mic': case 'pocket': case 'mop': case 'baton': case 'megaphone': case 'cane': case 'pcam': case 'thermo': break;
      }
    }
    for (const k in pools) pools[k].forEach((o, i) => { if (i >= (used[k] || 0)) o.visible = false; });
  };
  return { update, paperTex };
}
