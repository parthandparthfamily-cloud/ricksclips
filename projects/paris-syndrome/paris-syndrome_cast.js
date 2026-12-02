// ---------- "Paris Syndrome" cast: new outfits / hats / props, same LOCKED rick.js look ----------
// (concatenated into web/toon.js by tools/build_toon.py; uses rick.js helpers P, fillLine, ell, line, qc, sup, clip, softShade, inkRing, mulc, FC, LINE)

// ---- hats & hair (drawn relative to the head centre; brows must stay visible: keep brims above cy-72) ----
HATS.bucket = (g, cx, cy, o) => { const c = o.hatCol ?? "#3fa7a0"; g.save(); g.translate(cx, cy - 6); g.rotate(-4 * D2R);
  const cr = [[-78, -74], ...qc([-78, -74], [-84, -150], [0, -150]), ...qc([0, -150], [84, -150], [78, -74])];
  softShade(g, cr, 0, -110, 90, c, mulc(c, 0.68)); clip(g, cr, () => { g.fillStyle = o.band ?? "#f4d35e"; g.fillRect(-100, -98, 200, 18); for (let i = -4; i <= 4; i++) line(g, [[i * 20, -150], [i * 22, -100]], 1.6, mulc(c, 0.8)); });
  inkRing(g, cr, 9, 0.3, Math.PI * 0.5, FC);
  const br = [...qc([-122, -62], [0, -96], [122, -62]), ...qc([122, -62], [128, -50], [110, -46]), ...qc([110, -46], [0, -66], [-110, -46]), ...qc([-110, -46], [-128, -50], [-122, -62])];
  softShade(g, br, 0, -60, 120, mulc(c, 1.08), mulc(c, 0.7)); g.setLineDash([6, 5]); line(g, qc([-100, -58], [0, -82], [100, -58]), 2.2, mulc(c, 1.4)); g.setLineDash([]); inkRing(g, br, 8, 0.3, Math.PI * 0.5, FC); g.restore(); };
HATS.beret = (g, cx, cy, o) => { const c = o.hatCol ?? "#c0392b"; g.save(); g.translate(cx + 6, cy - 4); g.rotate(-12 * D2R);
  const b = [...qc([-96, -70], [-112, -150], [10, -146]), ...qc([10, -146], [118, -140], [100, -76]), ...qc([100, -76], [0, -84], [-96, -70])];
  softShade(g, b, -10, -116, 100, c, mulc(c, 0.66)); clip(g, b, () => line(g, qc([-80, -110], [0, -132], [80, -112]), 3, mulc(c, 1.25)));
  inkRing(g, b, 9, 0.3, Math.PI * 0.5, FC); line(g, [[8, -146], [14, -166]], 7, FC); g.restore(); };
HATS.nursecap = (g, cx, cy, o) => { HATS.hair(g, cx, cy, { hair: o.hair ?? "#5a3a26" }); g.save(); g.translate(cx, cy);
  const c = [[-58, -96], [-48, -140], [48, -140], [58, -96], [0, -104]]; softShade(g, c, 0, -118, 60, "#ffffff", "#d9dde4"); inkRing(g, c, 8, 0.3, Math.PI * 0.5, FC);
  P(g, [[-8, -134], [8, -134], [8, -126], [16, -126], [16, -112], [8, -112], [8, -104], [-8, -104], [-8, -112], [-16, -112], [-16, -126], [-8, -126]]); fillLine(g, "#d63a3a", 2.5); g.restore(); };
HATS.slick = (g, cx, cy, o) => { const c = o.hair ?? "#1d1a1f"; const pts = [...qc([cx - 101, cy - 12], [cx - 110, cy - 118], [cx - 4, cy - 116]), ...qc([cx - 4, cy - 116], [cx + 106, cy - 116], [cx + 101, cy - 18]), ...qc([cx + 101, cy - 18], [cx + 88, cy - 74], [cx + 40, cy - 82]), ...qc([cx + 40, cy - 82], [cx - 30, cy - 86], [cx - 50, cy - 104]), ...qc([cx - 50, cy - 104], [cx - 86, cy - 64], [cx - 101, cy - 12])];
  softShade(g, pts, cx, cy - 80, 100, c, mulc(c, 0.6)); P(g, pts); fillLine(g, null); line(g, qc([cx - 44, cy - 106], [cx + 10, cy - 112], [cx + 70, cy - 98]), 4, mulc(c, 2.4)); line(g, qc([cx - 50, cy - 104], [cx - 40, cy - 112], [cx - 30, cy - 116]), 4, FC); };
HATS.bob = (g, cx, cy, o) => { const c = o.hair ?? "#2b1c18"; const pts = [...qc([cx - 108, cy + 40], [cx - 124, cy - 128], [cx, cy - 124]), ...qc([cx, cy - 124], [cx + 124, cy - 128], [cx + 108, cy + 40]), [cx + 84, cy + 40], ...qc([cx + 84, cy + 40], [cx + 96, cy - 40], [cx + 60, cy - 74]), ...qc([cx + 60, cy - 74], [cx - 20, cy - 60], [cx - 70, cy - 80]), ...qc([cx - 70, cy - 80], [cx - 96, cy - 30], [cx - 84, cy + 40])];
  softShade(g, pts, cx, cy - 60, 120, c, mulc(c, 0.62)); P(g, pts); fillLine(g, null); line(g, qc([cx - 40, cy - 106], [cx + 20, cy - 114], [cx + 70, cy - 96]), 4, mulc(c, 2)); };
HATS.stripebeanie = (g, cx, cy, o) => { const c = o.hatCol ?? "#2b2f3d"; const d = [[cx - 101, cy - 56], ...qc([cx - 101, cy - 56], [cx - 104, cy - 160], [cx, cy - 156]), ...qc([cx, cy - 156], [cx + 104, cy - 160], [cx + 101, cy - 56])];
  softShade(g, d, cx, cy - 100, 100, c, mulc(c, 0.7)); clip(g, d, () => { for (const y of [-130, -100]) { g.fillStyle = "#c0392b"; g.fillRect(cx - 120, cy + y, 240, 14); } }); P(g, d); fillLine(g, null);
  P(g, sup(cx, cy - 60, 106, 18, 2.2, 2.2)); fillLine(g, mulc(c, 0.86)); };
HATS.grey = (g, cx, cy, o) => { HATS.bald(g, cx, cy, { hair: o.hair ?? "#e9e6df" }); };

// ---- outfits (painted on the pill body) ----
OUTFIT.tourist = (g, b, o) => { const c = o.top ?? "#f08a3c"; g.fillStyle = c; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40);
  const r = (k) => { const x = Math.sin(k * 12.9898) * 43758.5453; return x - Math.floor(x); };
  for (let i = 0; i < 16; i++) { const fx = b.x0 + r(i + 1) * b.w, fy = b.y0 + 10 + r(i + 7) * (b.h - 60), fc = ["#fff3c4", "#ff5f7e", "#5fd0c8"][i % 3];
    for (let k = 0; k < 5; k++) { const a = k * 1.2566 + i; ell(g, fx + Math.cos(a) * 8, fy + Math.sin(a) * 8, 6, 6, fc, 0); } ell(g, fx, fy, 4, 4, "#ffd23f", 0); }
  for (const s of [-1, 1]) { P(g, [[b.cx, b.y0 + 4], [b.cx + s * 36, b.y0 - 8], [b.cx + s * 26, b.y0 + 26]]); fillLine(g, mulc(c, 0.9), 3); }
  for (const k of [44, 80, 116]) ell(g, b.cx + 3, b.y0 + k, 4.5, 4.5, "#fff", 2);
  g.fillStyle = o.pants ?? "#c9a46a"; g.fillRect(b.x0 - 20, b.y1 - 46, b.w + 40, 80); line(g, [[b.x0 - 20, b.y1 - 46], [b.x1 + 20, b.y1 - 46]], 3);
  if (o.cam !== false) { line(g, [[b.cx - 44, b.y0 - 4], [b.cx - 6, b.y0 + 82], [b.cx + 40, b.y0 - 4]], 4, FC); P(g, [[b.cx - 28, b.y0 + 76], [b.cx + 22, b.y0 + 76], [b.cx + 22, b.y0 + 108], [b.cx - 28, b.y0 + 108]]); fillLine(g, "#3a3f4b", 3.5); ell(g, b.cx - 3, b.y0 + 92, 11, 11, "#9fd4ff", 3.5); ell(g, b.cx - 3, b.y0 + 92, 4, 4, FC, 0); ell(g, b.cx + 14, b.y0 + 80, 3, 3, "#ff5f5f", 0); }
  if (o.bag) { line(g, [[b.cx + 46, b.y0 - 6], [b.cx - 40, b.y0 + 150]], 7, FC); line(g, [[b.cx + 46, b.y0 - 6], [b.cx - 40, b.y0 + 150]], 3.5, o.bag); } };
OUTFIT.waiter = (g, b, o) => { g.fillStyle = "#fbfaf6"; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40);
  for (const s of [-1, 1]) { P(g, [[b.cx + s * 14, b.y0 - 20], [b.cx + s * 90, b.y0 - 20], [b.cx + s * 90, b.y0 + 130], [b.cx + s * 8, b.y0 + 120]]); fillLine(g, "#24202a", 3); }
  for (const k of [40, 70, 100]) ell(g, b.cx - 14, b.y0 + k, 4, 4, "#c9a646", 2);
  for (const s of [-1, 1]) { P(g, [[b.cx, b.y0 + 6], [b.cx + s * 22, b.y0 - 6], [b.cx + s * 22, b.y0 + 18]]); fillLine(g, "#1a1720", 2.5); } ell(g, b.cx, b.y0 + 6, 6, 6, "#1a1720", 2);
  P(g, [[b.x0 - 20, b.y0 + 124], [b.x1 + 20, b.y0 + 124], [b.x1 + 20, b.y1 + 20], [b.x0 - 20, b.y1 + 20]]); fillLine(g, "#ffffff", 3); line(g, [[b.x0 - 20, b.y0 + 130], [b.x1 + 20, b.y0 + 130]], 5, "#d8d2c4");
  P(g, [[b.cx + 20, b.y0 + 150], [b.cx + 50, b.y0 + 150], [b.cx + 50, b.y0 + 176], [b.cx + 20, b.y0 + 176]]); fillLine(g, "#f1ede4", 2); };
OUTFIT.breton = (g, b, o) => { g.fillStyle = "#f7f4ec"; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40); for (let y = b.y0 + 14; y < b.y1; y += 22) { g.fillStyle = o.stripe ?? "#203a7a"; g.fillRect(b.x0 - 20, y, b.w + 40, 9); }
  P(g, sup(b.cx, b.y0 + 2, 48, 16, 2, 2)); fillLine(g, o.scarf ?? "#d6413a", 3); P(g, [[b.cx + 10, b.y0 + 8], [b.cx + 30, b.y0 + 70], [b.cx + 12, b.y0 + 74], [b.cx + 2, b.y0 + 12]]); fillLine(g, o.scarf ?? "#d6413a", 3);
  if (o.skirt) { g.fillStyle = o.skirt; g.fillRect(b.x0 - 20, b.y1 - 70, b.w + 40, 90); line(g, [[b.x0 - 20, b.y1 - 70], [b.x1 + 20, b.y1 - 70]], 3); for (let i = -2; i <= 2; i++) line(g, [[b.cx + i * 22, b.y1 - 64], [b.cx + i * 30, b.y1 + 10]], 2.2, mulc(o.skirt, 0.7)); } };
OUTFIT.chic = (g, b, o) => { const c = o.top ?? "#c79a5b"; g.fillStyle = "#1e1c22"; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40);
  for (const s of [-1, 1]) { P(g, [[b.cx + s * 26, b.y0 - 20], [b.cx + s * 90, b.y0 - 20], [b.cx + s * 90, b.y1 + 20], [b.cx + s * 4, b.y1 + 20], [b.cx + s * 12, b.y0 + 60]]); fillLine(g, c, 3); P(g, [[b.cx + s * 26, b.y0 - 8], [b.cx + s * 60, b.y0 + 4], [b.cx + s * 16, b.y0 + 62]]); fillLine(g, mulc(c, 1.12), 3); }
  g.fillStyle = mulc(c, 0.8); g.fillRect(b.x0 - 20, b.y0 + 120, b.w + 40, 14); line(g, [[b.x0 - 20, b.y0 + 120], [b.x1 + 20, b.y0 + 120]], 2.5); line(g, [[b.x0 - 20, b.y0 + 134], [b.x1 + 20, b.y0 + 134]], 2.5);
  P(g, sup(b.cx, b.y0 + 2, 34, 14, 2, 2)); fillLine(g, "#1e1c22", 3); if (o.pearls) for (let i = -3; i <= 3; i++) ell(g, b.cx + i * 9, b.y0 + 22 + Math.abs(i) * -2 + 6, 4, 4, "#fffaf0", 1.5); };
OUTFIT.gown = (g, b, o) => { const c = o.top ?? "#a9d6ea"; g.fillStyle = c; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40);
  for (let i = 0; i < 26; i++) { const x = b.x0 + ((i * 37) % b.w), y = b.y0 + 12 + ((i * 53) % (b.h - 20)); ell(g, x, y, 3.5, 3.5, mulc(c, 0.75), 0); }
  line(g, qc([b.cx - 30, b.y0 - 4], [b.cx, b.y0 + 16], [b.cx + 30, b.y0 - 4]), 3); for (const s of [-1, 1]) line(g, [[b.cx + s * 50, b.y0 + 40], [b.cx + s * 62, b.y1]], 2.2, mulc(c, 0.7));
  if (o.bracelet) { P(g, [[b.cx - 26, b.y0 + 90], [b.cx + 26, b.y0 + 90], [b.cx + 26, b.y0 + 112], [b.cx - 26, b.y0 + 112]]); fillLine(g, "#ffffff", 2.5); g.fillStyle = "#c0392b"; g.font = "bold 16px sans-serif"; g.fillText("PARIS", b.cx - 22, b.y0 + 107); } };
OUTFIT.nurse = (g, b, o) => { g.fillStyle = "#ffffff"; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40); line(g, qc([b.cx - 30, b.y0 - 4], [b.cx, b.y0 + 30], [b.cx + 30, b.y0 - 4]), 3);
  g.fillStyle = "#e7f3f6"; g.fillRect(b.x0 - 20, b.y0 + 110, b.w + 40, 12); line(g, [[b.x0 - 20, b.y0 + 110], [b.x1 + 20, b.y0 + 110]], 2.5); line(g, [[b.x0 - 20, b.y0 + 122], [b.x1 + 20, b.y0 + 122]], 2.5);
  P(g, [[b.cx + 22, b.y0 + 44], [b.cx + 48, b.y0 + 44], [b.cx + 48, b.y0 + 70], [b.cx + 22, b.y0 + 70]]); fillLine(g, "#f6f6f6", 2.5); line(g, [[b.cx + 35, b.y0 + 48], [b.cx + 35, b.y0 + 66]], 4, "#d63a3a"); line(g, [[b.cx + 26, b.y0 + 57], [b.cx + 44, b.y0 + 57]], 4, "#d63a3a"); };
OUTFIT.mime = (g, b, o) => { g.fillStyle = "#ffffff"; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40); for (let y = b.y0 + 8; y < b.y1; y += 24) { g.fillStyle = "#1c1b22"; g.fillRect(b.x0 - 20, y, b.w + 40, 11); }
  for (const s of [-1, 1]) { line(g, [[b.cx + s * 36, b.y0 - 10], [b.cx + s * 40, b.y1]], 12, FC); line(g, [[b.cx + s * 36, b.y0 - 10], [b.cx + s * 40, b.y1]], 7, "#d6413a"); }
  g.fillStyle = "#1c1b22"; g.fillRect(b.x0 - 20, b.y1 - 40, b.w + 40, 60); line(g, [[b.x0 - 20, b.y1 - 40], [b.x1 + 20, b.y1 - 40]], 3); };
OUTFIT.docsuit = (g, b, o) => { OUTFIT.lab(g, b, { ...o, shirt: "#e9e2f6" }); P(g, [[b.cx - 52, b.y0 + 96], [b.cx - 20, b.y0 + 96], [b.cx - 20, b.y0 + 114], [b.cx - 52, b.y0 + 114]]); fillLine(g, "#ffffff", 2.5); g.fillStyle = "#1d4f91"; g.font = "bold 13px sans-serif"; g.fillText("DR.", b.cx - 47, b.y0 + 110); if (o.tie) { P(g, [[b.cx - 6, b.y0 + 8], [b.cx + 6, b.y0 + 8], [b.cx + 10, b.y0 + 64], [b.cx, b.y0 + 76], [b.cx - 10, b.y0 + 64]]); fillLine(g, o.tie, 3); } };

// ---- props held in the hand (h = hand position) ----
PROPS.camera = (g, x, y) => { P(g, [[x - 30, y - 30], [x + 30, y - 30], [x + 30, y + 10], [x - 30, y + 10]]); fillLine(g, "#3a3f4b", 3.5); P(g, [[x - 20, y - 40], [x - 2, y - 40], [x - 2, y - 30], [x - 20, y - 30]]); fillLine(g, "#3a3f4b", 3); ell(g, x + 2, y - 10, 14, 14, "#9fd4ff", 3.5); ell(g, x + 2, y - 10, 5, 5, FC, 0); ell(g, x + 22, y - 24, 4, 4, "#fff3b0", 2); };
PROPS.map = (g, x, y) => { P(g, [[x - 50, y - 40], [x - 16, y - 34], [x + 16, y - 40], [x + 50, y - 34], [x + 50, y + 30], [x + 16, y + 24], [x - 16, y + 30], [x - 50, y + 24]]); fillLine(g, "#f3e6c0", 3.5); line(g, [[x - 16, y - 34], [x - 16, y + 30]], 2, "#b9a57a"); line(g, [[x + 16, y - 40], [x + 16, y + 24]], 2, "#b9a57a"); line(g, qc([x - 44, y + 10], [x, y - 30], [x + 44, y + 6]), 3, "#d6413a"); line(g, [[x - 30, y - 20], [x + 30, y + 14]], 2.5, "#5c8fc9"); ell(g, x + 30, y - 18, 5, 5, "#d6413a", 2); };
PROPS.accordion = (g, x, y) => { for (const s of [-1, 1]) { P(g, [[x + s * 30, y - 44], [x + s * 60, y - 44], [x + s * 60, y + 40], [x + s * 30, y + 40]]); fillLine(g, "#c0392b", 3.5); for (let k = 0; k < 4; k++) ell(g, x + s * 45, y - 30 + k * 20, 5, 5, "#fff", 2); }
  P(g, [[x - 30, y - 40], [x + 30, y - 40], [x + 30, y + 36], [x - 30, y + 36]]); fillLine(g, "#f2e2b8", 3); for (let i = -2; i <= 2; i++) line(g, [[x + i * 12, y - 38], [x + i * 12, y + 34]], 3, "#7a4a2a"); };
PROPS.suitcase = (g, x, y) => { P(g, [[x - 44, y + 6], [x + 44, y + 6], [x + 44, y + 78], [x - 44, y + 78]]); fillLine(g, "#e0a33a", 3.5); line(g, qc([x - 14, y + 6], [x, y - 14], [x + 14, y + 6]), 5); for (const s of [-1, 1]) line(g, [[x + s * 28, y + 8], [x + s * 28, y + 76]], 4, "#9b6a1f"); ell(g, x - 18, y + 40, 12, 9, "#5fd0c8", 2.5); P(g, [[x + 2, y + 30], [x + 22, y + 30], [x + 22, y + 52], [x + 2, y + 52]]); fillLine(g, "#ff5f7e", 2.5); };
PROPS.croissant = (g, x, y) => { const pts = [...qc([x - 34, y + 6], [x, y - 34], [x + 34, y + 6]), ...qc([x + 34, y + 6], [x, y - 10], [x - 34, y + 6])]; P(g, pts); fillLine(g, "#e8a948", 3.5); for (const dx of [-14, 0, 14]) line(g, qc([x + dx - 4, y - 18], [x + dx, y - 10], [x + dx + 2, y - 2]), 2.5, "#a8692a"); };
PROPS.menu = (g, x, y) => { P(g, [[x - 34, y - 56], [x + 34, y - 56], [x + 34, y + 30], [x - 34, y + 30]]); fillLine(g, "#7a2230", 3.5); P(g, [[x - 26, y - 48], [x + 26, y - 48], [x + 26, y + 22], [x - 26, y + 22]]); fillLine(g, "#fbf3dc", 2); g.fillStyle = "#7a2230"; g.font = "bold 14px serif"; g.fillText("MENU", x - 20, y - 30); for (let i = 0; i < 4; i++) line(g, [[x - 18, y - 16 + i * 10], [x + 18, y - 16 + i * 10]], 2, "#8a8a9a"); };
PROPS.cup = (g, x, y) => { P(g, [[x - 16, y - 16], [x + 16, y - 16], [x + 12, y + 10], [x - 12, y + 10]]); fillLine(g, "#ffffff", 3); ell(g, x + 20, y - 4, 7, 8, null, 3.5); ell(g, x, y + 12, 24, 5, "#ffffff", 3); ell(g, x, y - 15, 13, 3, "#6b3d22", 0); };
PROPS.baguette = (g, x, y) => { line(g, [[x - 10, y + 60], [x + 18, y - 90]], 26, FC); line(g, [[x - 10, y + 60], [x + 18, y - 90]], 18, "#e1a85a"); for (let k = 0; k < 4; k++) line(g, [[x - 4 + k * 6, y + 30 - k * 36], [x + 8 + k * 6, y + 20 - k * 36]], 3, "#a8692a"); };
PROPS.chalk = (g, x, y) => { line(g, [[x, y], [x + 8, y - 22]], 9, FC); line(g, [[x, y], [x + 8, y - 22]], 5, "#ffffff"); };
PROPS.rx = (g, x, y) => { P(g, [[x - 36, y - 50], [x + 36, y - 50], [x + 36, y + 30], [x - 36, y + 30]]); fillLine(g, "#ffffff", 3.5); g.fillStyle = "#1d4f91"; g.font = "bold 26px serif"; g.fillText("Rx", x - 28, y - 22); for (let i = 0; i < 3; i++) line(g, [[x - 26, y - 6 + i * 11], [x + 26, y - 6 + i * 11]], 2, "#8a8a9a"); };
PROPS.eiffel = (g, x, y) => { P(g, [[x - 24, y + 30], [x - 4, y - 60], [x + 4, y - 60], [x + 24, y + 30], [x + 12, y + 30], [x, y + 4], [x - 12, y + 30]]); fillLine(g, "#9a7a4a", 3.5); line(g, [[x - 16, y - 4], [x + 16, y - 4]], 3); line(g, [[x - 10, y - 30], [x + 10, y - 30]], 3); };
PROPS.wallet = (g, x, y) => { P(g, [[x - 26, y - 16], [x + 26, y - 16], [x + 26, y + 18], [x - 26, y + 18]]); fillLine(g, "#7a4a2a", 3.5); line(g, [[x - 26, y - 2], [x + 26, y - 2]], 2.5); P(g, [[x - 18, y - 24], [x + 10, y - 24], [x + 10, y - 16], [x - 18, y - 16]]); fillLine(g, "#8fbf6a", 2.5); };
PROPS.ticket = (g, x, y) => { P(g, [[x - 34, y - 20], [x + 34, y - 20], [x + 34, y + 20], [x - 34, y + 20]]); fillLine(g, "#ffffff", 3.5); g.fillStyle = "#1d4f91"; g.fillRect(x - 34, y - 20, 18, 40); line(g, [[x - 6, y - 8], [x + 26, y - 8]], 2.5, "#8a8a9a"); line(g, [[x - 6, y + 4], [x + 20, y + 4]], 2.5, "#8a8a9a"); };

// the whole cast: each entry = outfit object for rick(). New for this video; never reuse.
export const CAST = {
  hero:   { outfit: "tourist", top: "#f08a3c", pants: "#c9a46a", hat: "bucket", hatCol: "#3fa7a0", band: "#f4d35e", shoes: "#e8e2d6" },
  waiter: { outfit: "waiter", hairStyle: "slick", hair: "#1d1a1f", moustache: "#1d1a1f" },
  amelie: { outfit: "breton", hat: "beret", hatCol: "#c0392b", hairStyle: "bob", hair: "#2b1c18", skirt: "#24305e", shoes: "#c0392b" },
  gaston: { outfit: "chic", top: "#c79a5b", glasses: "aviator", hairStyle: "slick", hair: "#6b4a32", shoes: "#3a2418" },
  model:  { outfit: "chic", top: "#ff7eb0", pearls: true, glasses: "aviator", hairStyle: "bob", hair: "#f1cf6a", shoes: "#ff5f7e" },
  thief:  { outfit: "hoodie", top: "#3b3f52", hat: "stripebeanie", hatCol: "#2b2f3d" },
  mime:   { outfit: "mime", hat: "beret", hatCol: "#1c1b22" },
  accord: { outfit: "breton", stripe: "#7a2230", scarf: "#2f7a5a", hat: "flatcap", hatCol: "#4b5a6b", beard: "#d9d4ca", hairStyle: "bald" },
  doctor: { outfit: "docsuit", tie: "#2f6db5", hairStyle: "slick", hair: "#16141a", glasses: "round" },
  nurse:  { outfit: "nurse", hat: "nursecap", hair: "#5a3a26" },
  pat1:   { outfit: "gown", top: "#a9d6ea", hat: "beret", hatCol: "#c0392b", bracelet: true },
  pat2:   { outfit: "gown", top: "#b9e3c6", hairStyle: "curly", hair: "#2a1d17", bracelet: true },
  pat3:   { outfit: "gown", top: "#f1d3a6", hat: "bucket", hatCol: "#8e6bd6", band: "#ff5f7e" },
  tour2:  { outfit: "tourist", top: "#5fb7e6", pants: "#5a6b8a", hat: "cap", hatCol: "#f4d35e", cam: true, shoes: "#ffffff" },
  tour3:  { outfit: "tourist", top: "#9bd16a", pants: "#c9a46a", hairStyle: "pigtails", hair: "#7a4a2a", cam: false, bag: "#ff5f7e" },
  local1: { outfit: "suit", top: "#36445e", tie: "#c0392b", hat: "bowler", hatCol: "#2a2428" },
  local2: { outfit: "dress", top: "#2f7a5a", hairStyle: "bun", hair: "#3a2a22" },
};
