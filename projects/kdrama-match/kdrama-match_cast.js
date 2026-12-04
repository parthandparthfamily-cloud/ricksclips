// ---------------- kdrama-match cast: new outfits / hair / props in the LOCKED rick.js look ----------------
// Same ink (FC), soft shade + inkRing outlines, painted clothes. Brows always visible (fringes stay above y = -74).

// ---------- hair (front pieces; drawn at head centre 0,0) ----------
const hairShape = (g, pts, c, w = 9) => { softShade(g, pts, 0, -60, 110, c, mulc(c, 0.68)); inkRing(g, pts, w, 0.3, Math.PI * 0.5, FC); };
// heroine: long hair with straight bangs + side locks (+ HAIR_BEHIND.long via hairStyle 'long')
HATS.bangs = (g, cx, cy, o) => {
  const c = o.hair ?? "#6b4226";
  const pts = [[-112, 128], ...qc([-112, 128], [-136, 10], [-112, -70], 8), ...qc([-112, -70], [-86, -124], [0, -122], 10), ...qc([0, -122], [86, -124], [112, -70], 10), ...qc([112, -70], [136, 10], [112, 128], 8),
    ...qc([112, 128], [96, 136], [78, 120], 4), ...qc([78, 120], [92, 40], [86, -10], 6), ...qc([86, -10], [86, -50], [74, -70], 4),
    [58, -78], [44, -72], [30, -80], [14, -74], [0, -81], [-14, -74], [-30, -80], [-44, -72], [-58, -78], [-74, -70],
    ...qc([-74, -70], [-86, -50], [-86, -10], 4), ...qc([-86, -10], [-92, 40], [-78, 120], 6), ...qc([-78, 120], [-96, 136], [-112, 128], 4)];
  hairShape(g, pts, c);
  line(g, qc([-50, -102], [0, -112], [46, -100]), 4, mulc(c, 1.45));
  for (const x of [-36, -6, 24]) line(g, [[x, -108], [x + 4, -84]], 2.6, mulc(c, 0.72));
  for (const s of [-1, 1]) { line(g, qc([s * 104, -30], [s * 114, 40], [s * 100, 110]), 3, mulc(c, 0.72)); line(g, qc([s * 96, -50], [s * 104, 20], [s * 92, 100]), 2.4, mulc(c, 1.35)); }
  ell(g, 72, -94, 15, 11, o.clip ?? "#ff6f9a", 4, -0.5); ell(g, 72, -94, 5, 4, "#ffd1e0", 0);
  if (o.mask) { // sleep mask pushed up on the head
    const m = sup(0, -104, 78, 20, 2.2, 2.2); softShade(g, m, 0, -104, 80, "#b89be8", "#8c6cc4"); inkRing(g, m, 7, 0.3, Math.PI * 0.5, FC);
    for (const s of [-1, 1]) { line(g, qc([s * 44 - 14, -104], [s * 44, -96], [s * 44 + 14, -104]), 4, FC); for (const k of [-1, 0, 1]) line(g, [[s * 44 + k * 9, -98], [s * 44 + k * 11, -92]], 2.5, FC); }
  }
};
// K-drama TV hero: big swoopy volume, fringe swept to one side
HATS.kpop = (g, cx, cy, o) => {
  const c = o.hair ?? "#2c2228";
  const pts = [[-102, 6], ...qc([-102, 6], [-128, -150], [10, -146], 12), ...qc([10, -146], [130, -140], [104, -10], 12),
    ...qc([104, -10], [96, -58], [70, -76], 6), ...qc([70, -76], [20, -84], [-30, -112], 8), ...qc([-30, -112], [-50, -86], [-80, -76], 6), ...qc([-80, -76], [-96, -40], [-90, 6], 6)];
  hairShape(g, pts, c, 10);
  line(g, qc([-60, -126], [10, -140], [70, -116]), 5, mulc(c, 1.9)); line(g, qc([-20, -118], [30, -112], [78, -84]), 3, mulc(c, 1.6));
};
// Jun-ho: neat "comma" hair, soft side part
HATS.comma = (g, cx, cy, o) => {
  const c = o.hair ?? "#231c1e";
  const pts = [[-100, -4], ...qc([-100, -4], [-112, -124], [0, -122], 12), ...qc([0, -122], [112, -124], [100, -4], 12),
    ...qc([100, -4], [92, -60], [62, -76], 6), ...qc([62, -76], [10, -84], [-28, -78], 6), ...qc([-28, -78], [-40, -96], [-58, -76], 4), ...qc([-58, -76], [-92, -52], [-100, -4], 6)];
  hairShape(g, pts, c);
  line(g, qc([-40, -112], [10, -118], [60, -104]), 4, mulc(c, 2.2)); line(g, qc([-30, -80], [-36, -92], [-50, -94]), 3, mulc(c, 0.6));
};
// Tae-yang (the real match): soft curly perm
HATS.perm = (g, cx, cy, o) => {
  const c = o.hair ?? "#4a2f24";
  const base = [[-100, -10], ...qc([-100, -10], [-110, -120], [0, -118], 12), ...qc([0, -118], [110, -120], [100, -10], 12), [70, -74], [-70, -74]];
  hairShape(g, base, c);
  for (let i = 0; i < 11; i++) { const a = (200 + i * 14) * D2R; ell(g, Math.cos(a) * 92, -24 + Math.sin(a) * 86, 22, 20, i % 2 ? c : mulc(c, 1.18), 4); }
  for (let i = 0; i < 5; i++) ell(g, -52 + i * 26, -82 - (i % 2) * 6, 17, 14, i % 2 ? mulc(c, 1.12) : c, 4);
};
// friend: messy top knot
HATS.topknot = (g, cx, cy, o) => {
  const c = o.hair ?? "#a0522d";
  ell(g, 6, -132, 40, 32, mulc(c, 1.05), 6); line(g, qc([-14, -136], [6, -150], [28, -132]), 3, mulc(c, 0.7));
  const pts = [[-100, 0], ...qc([-100, 0], [-110, -116], [0, -112], 12), ...qc([0, -112], [110, -116], [100, 0], 12), ...qc([100, 0], [90, -64], [50, -78], 6), ...qc([50, -78], [0, -76], [-50, -78], 6), ...qc([-50, -78], [-90, -64], [-100, 0], 6)];
  hairShape(g, pts, c); ell(g, 6, -112, 18, 8, "#ffd23f", 4);
};
// ajumma vendor: short curly perm under a sun visor
HATS.visor = (g, cx, cy, o) => {
  HATS.curly(g, 0, 0, { hair: o.hair ?? "#2a1d1a" });
  const v = [...qc([-98, -60], [0, -84], [98, -60]), ...qc([98, -60], [20, -26], [-98, -60])]; softShade(g, v, 0, -50, 90, o.hatCol ?? "#ff5c8a", mulc(o.hatCol ?? "#ff5c8a", 0.7)); inkRing(g, v, 8, 0.3, Math.PI * 0.5, FC);
  const band = sup(0, -68, 100, 12, 2, 2); softShade(g, band, 0, -68, 100, mulc(o.hatCol ?? "#ff5c8a", 1.1), mulc(o.hatCol ?? "#ff5c8a", 0.8)); inkRing(g, band, 6, 0.3, Math.PI * 0.5, FC);
};
// headset for the young matchmaker (drawn over hair)
HATS.headset = (g, cx, cy, o) => {
  HATS[o.under ?? 'comma'](g, 0, 0, o);
  line(g, qc([-104, -30], [0, -150], [104, -30]), 12, FC); line(g, qc([-104, -30], [0, -150], [104, -30]), 6, "#4a5568");
  for (const s of [-1, 1]) ell(g, s * 104, -16, 16, 26, "#2d3748", 6);
  line(g, qc([-104, 0], [-90, 60], [-40, 66]), 5, FC); ell(g, -36, 66, 8, 6, "#2d3748", 4);
};

// ---------- outfits ----------
OUTFIT.pajama = (g, b, o) => {
  const c = o.top ?? "#f9b4c9"; g.fillStyle = c; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40);
  const r = (i) => ((i * 7919) % 97) / 97;
  for (let i = 0; i < 16; i++) { const x = b.x0 + 10 + r(i) * (b.w - 20), y = b.y0 + 30 + r(i + 40) * (b.h - 40); heart(g, x, y, 7, o.dots ?? "#e0507a"); }
  for (const s of [-1, 1]) { P(g, [[b.cx, b.y0 + 4], [b.cx + s * 44, b.y0 - 8], [b.cx + s * 34, b.y0 + 30]]); fillLine(g, "#ffffff", 3.5); line(g, [[b.cx + s * 6, b.y0 + 8], [b.cx + s * 38, b.y0 + 26]], 2.5, o.dots ?? "#e0507a"); }
  line(g, [[b.cx, b.y0 + 10], [b.cx, b.y1 + 10]], 3, mulc(c, 0.72));
  for (const k of [44, 84, 124, 164]) ell(g, b.cx + 6, b.y0 + k, 5, 5, "#ffffff", 2.5);
  P(g, [[b.cx - 50, b.y0 + 64], [b.cx - 20, b.y0 + 64], [b.cx - 20, b.y0 + 92], [b.cx - 50, b.y0 + 92]]); fillLine(g, mulc(c, 0.92), 3); line(g, [[b.cx - 50, b.y0 + 70], [b.cx - 20, b.y0 + 70]], 2.5, "#ffffff");
};
const heart = (g, x, y, s, col, lw = 2.2) => { g.beginPath(); g.moveTo(x, y + s * 0.9); g.bezierCurveTo(x - s * 1.6, y - s * 0.2, x - s * 0.7, y - s * 1.3, x, y - s * 0.45); g.bezierCurveTo(x + s * 0.7, y - s * 1.3, x + s * 1.6, y - s * 0.2, x, y + s * 0.9); fillLine(g, col, lw, FC); };
OUTFIT.knit = (g, b, o) => {
  const c = o.top ?? "#efe1c4"; g.fillStyle = c; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40);
  for (const dx of [-36, 0, 36]) { for (let k = 0; k < 9; k++) { const y = b.y0 + 34 + k * 20; line(g, qc([b.cx + dx - 9, y], [b.cx + dx, y + 10], [b.cx + dx + 9, y]), 3, mulc(c, 0.78)); } line(g, [[b.cx + dx - 14, b.y0 + 30], [b.cx + dx - 14, b.y1]], 2, mulc(c, 0.85)); line(g, [[b.cx + dx + 14, b.y0 + 30], [b.cx + dx + 14, b.y1]], 2, mulc(c, 0.85)); }
  P(g, sup(b.cx, b.y0 + 2, 48, 18, 2, 2)); fillLine(g, mulc(c, 0.9), 3.5); for (let i = -4; i <= 4; i++) line(g, [[b.cx + i * 10, b.y0 - 10], [b.cx + i * 10, b.y0 + 12]], 2, mulc(c, 0.7));
  g.fillStyle = mulc(c, 0.9); g.fillRect(b.x0 - 20, b.y1 - 30, b.w + 40, 40); for (let i = -8; i <= 8; i++) line(g, [[b.cx + i * 10, b.y1 - 30], [b.cx + i * 10, b.y1]], 2, mulc(c, 0.7)); line(g, [[b.x0 - 20, b.y1 - 30], [b.x1 + 20, b.y1 - 30]], 3);
  if (o.collar) for (const s of [-1, 1]) { P(g, [[b.cx, b.y0 + 2], [b.cx + s * 30, b.y0 - 10], [b.cx + s * 22, b.y0 + 18]]); fillLine(g, o.collar, 3); }
};
OUTFIT.coat = (g, b, o) => {
  const c = o.top ?? "#c9965a"; g.fillStyle = c; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40);
  P(g, [[b.cx - 24, b.y0 - 12], [b.cx + 24, b.y0 - 12], [b.cx + 18, b.y0 + 90], [b.cx - 18, b.y0 + 90]]); fillLine(g, o.shirt ?? "#2b2a33", 3);
  for (let k = 0; k < 4; k++) line(g, [[b.cx - 22, b.y0 - 4 + k * 8], [b.cx + 22, b.y0 - 4 + k * 8]], 2, mulc(o.shirt ?? "#2b2a33", 1.6));
  for (const s of [-1, 1]) { P(g, [[b.cx + s * 24, b.y0 - 12], [b.cx + s * 66, b.y0 + 2], [b.cx + s * 40, b.y0 + 50], [b.cx + s * 18, b.y0 + 104]]); fillLine(g, mulc(c, 1.12), 3.5); }
  if (o.scarf) { P(g, [[b.cx - 40, b.y0 - 14], [b.cx + 40, b.y0 - 14], [b.cx + 34, b.y0 + 12], [b.cx - 34, b.y0 + 12]]); fillLine(g, o.scarf, 3.5); P(g, [[b.cx + 14, b.y0 + 4], [b.cx + 36, b.y0 + 4], [b.cx + 40, b.y0 + 96], [b.cx + 18, b.y0 + 96]]); fillLine(g, mulc(o.scarf, 0.92), 3.5); for (const yy of [30, 60, 86]) line(g, [[b.cx + 18, b.y0 + yy], [b.cx + 38, b.y0 + yy]], 2.5, mulc(o.scarf, 0.7)); }
  g.fillStyle = mulc(c, 0.8); g.fillRect(b.x0 - 20, b.y0 + 132, b.w + 40, 16); line(g, [[b.x0 - 20, b.y0 + 132], [b.x1 + 20, b.y0 + 132]], 2.5); line(g, [[b.x0 - 20, b.y0 + 148], [b.x1 + 20, b.y0 + 148]], 2.5);
  for (const s of [-1, 1]) for (const k of [116, 176]) ell(g, b.cx + s * 22, b.y0 + k, 5, 5, mulc(c, 0.55), 2);
};
OUTFIT.varsity = (g, b, o) => {
  const c = o.top ?? "#2a4b8d"; g.fillStyle = c; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40);
  P(g, sup(b.cx, b.y0 + 2, 46, 16, 2, 2)); fillLine(g, "#f2efe6", 3.5); line(g, [[b.cx - 40, b.y0 + 4], [b.cx + 40, b.y0 + 4]], 3, c);
  line(g, [[b.cx, b.y0 + 14], [b.cx, b.y1]], 3.5, mulc(c, 0.6)); for (const k of [40, 80, 120, 160]) ell(g, b.cx + 8, b.y0 + k, 5, 5, "#f2efe6", 2.5);
  g.fillStyle = "#f2efe6"; g.fillRect(b.x0 - 20, b.y1 - 26, b.w + 40, 10); g.fillRect(b.x0 - 20, b.y1 - 12, b.w + 40, 6); line(g, [[b.x0 - 20, b.y1 - 26], [b.x1 + 20, b.y1 - 26]], 2.5);
  g.font = "bold 44px 'Lilita One', sans-serif"; g.fillStyle = o.letterCol ?? "#ffcf3f"; g.strokeStyle = FC; g.lineWidth = 5; g.font = "bold 36px 'Lilita One', sans-serif"; g.strokeText(o.letter ?? "S", b.cx + 14, b.y0 + 76); g.fillText(o.letter ?? "S", b.cx + 14, b.y0 + 76);
};
OUTFIT.hanbokBlazer = (g, b, o) => { // modern jeogori-style jacket: crossed collar + otgoreum ribbon
  const c = o.top ?? "#2f8f83"; g.fillStyle = c; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40);
  P(g, [[b.cx - 40, b.y0 - 12], [b.cx + 52, b.y0 + 84], [b.cx + 34, b.y0 + 96], [b.cx - 56, b.y0 + 2]]); fillLine(g, "#f6f1e6", 3.5);
  P(g, [[b.cx + 40, b.y0 - 12], [b.cx - 20, b.y0 + 48], [b.cx - 36, b.y0 + 38], [b.cx + 26, b.y0 - 16]]); fillLine(g, "#f6f1e6", 3);
  P(g, [[b.cx + 10, b.y0 + 60], [b.cx + 24, b.y0 + 52], [b.cx + 44, b.y0 + 150], [b.cx + 28, b.y0 + 154]]); fillLine(g, o.ribbon ?? "#e0335a", 3);
  P(g, [[b.cx + 14, b.y0 + 60], [b.cx + 2, b.y0 + 60], [b.cx - 8, b.y0 + 136], [b.cx + 6, b.y0 + 138]]); fillLine(g, mulc(o.ribbon ?? "#e0335a", 0.85), 3);
  ell(g, b.cx + 12, b.y0 + 60, 13, 10, o.ribbon ?? "#e0335a", 3);
  g.fillStyle = o.skirt ?? "#f2a1b8"; g.fillRect(b.x0 - 20, b.y1 - 52, b.w + 40, 80); line(g, [[b.x0 - 20, b.y1 - 52], [b.x1 + 20, b.y1 - 52]], 3); for (let i = -3; i <= 3; i++) line(g, [[b.cx + i * 20, b.y1 - 48], [b.cx + i * 26, b.y1 + 10]], 2, mulc(o.skirt ?? "#f2a1b8", 0.75));
  // name badge
  P(g, [[b.cx - 56, b.y0 + 108], [b.cx - 16, b.y0 + 108], [b.cx - 16, b.y0 + 128], [b.cx - 56, b.y0 + 128]]); fillLine(g, "#ffffff", 2.5); line(g, [[b.cx - 50, b.y0 + 118], [b.cx - 22, b.y0 + 118]], 3, o.ribbon ?? "#e0335a");
};
OUTFIT.cardigan = (g, b, o) => {
  const sh = o.shirt ?? "#f6f3ee"; g.fillStyle = sh; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40);
  for (let k = 0; k < 10; k++) line(g, [[b.cx - 30, b.y0 + 6 + k * 18], [b.cx + 30, b.y0 + 6 + k * 18]], 4, o.stripe ?? "#5b8bd6");
  const c = o.top ?? "#f2c14e"; for (const s of [-1, 1]) { P(g, [[b.cx + s * 22, b.y0 - 20], [b.cx + s * 90, b.y0 - 20], [b.cx + s * 90, b.y1 + 20], [b.cx + s * 26, b.y1 + 20], [b.cx + s * 10, b.y0 + 90]]); fillLine(g, c, 3.5); for (let k = 0; k < 6; k++) line(g, [[b.cx + s * 40, b.y0 + 10 + k * 30], [b.cx + s * 80, b.y0 + 14 + k * 30]], 1.8, mulc(c, 0.8)); }
  for (const k of [100, 140, 180]) ell(g, b.cx + 16, b.y0 + k, 5, 5, mulc(c, 0.6), 2);
  g.fillStyle = o.pants ?? "#3b3f52"; g.fillRect(b.x0 - 20, b.y1 - 40, b.w + 40, 70); line(g, [[b.x0 - 20, b.y1 - 40], [b.x1 + 20, b.y1 - 40]], 3);
};
OUTFIT.denim = (g, b, o) => {
  const hc = o.shirt ?? "#ff9f43"; g.fillStyle = hc; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40);
  P(g, sup(b.cx, b.y0 + 2, 40, 16, 2, 2)); fillLine(g, mulc(hc, 0.88), 3); for (const s of [-1, 1]) line(g, [[b.cx + s * 10, b.y0 + 14], [b.cx + s * 12, b.y0 + 56]], 3, "#fff");
  const c = o.top ?? "#4f78b0"; for (const s of [-1, 1]) { P(g, [[b.cx + s * 30, b.y0 - 20], [b.cx + s * 90, b.y0 - 20], [b.cx + s * 90, b.y1 + 20], [b.cx + s * 32, b.y1 + 20]]); fillLine(g, c, 3.5);
    P(g, [[b.cx + s * 40, b.y0 + 50], [b.cx + s * 70, b.y0 + 50], [b.cx + s * 70, b.y0 + 78], [b.cx + s * 40, b.y0 + 78]]); fillLine(g, mulc(c, 0.92), 2.5); g.setLineDash([5, 4]); line(g, [[b.cx + s * 36, b.y0 - 10], [b.cx + s * 36, b.y1 + 10]], 2, "#f2c14e"); g.setLineDash([]); }
  g.fillStyle = o.pants ?? "#2d2f3a"; g.fillRect(b.x0 - 20, b.y1 - 34, b.w + 40, 60); line(g, [[b.x0 - 20, b.y1 - 34], [b.x1 + 20, b.y1 - 34]], 3);
};
OUTFIT.rain = (g, b, o) => { // red raincoat for the TV drama heroine
  const c = o.top ?? "#d8434e"; g.fillStyle = c; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40);
  for (const s of [-1, 1]) { P(g, [[b.cx, b.y0 + 4], [b.cx + s * 48, b.y0 - 10], [b.cx + s * 34, b.y0 + 30]]); fillLine(g, mulc(c, 1.15), 3.5); }
  for (const k of [60, 100, 140]) for (const s of [-1, 1]) ell(g, b.cx + s * 18, b.y0 + k, 5, 5, mulc(c, 0.55), 2);
  g.fillStyle = mulc(c, 0.8); g.fillRect(b.x0 - 20, b.y0 + 116, b.w + 40, 12); line(g, [[b.x0 - 20, b.y0 + 116], [b.x1 + 20, b.y0 + 116]], 2.5);
};

// ---------- props ----------
PROPS.smartphone = (g, x, y) => { P(g, sup(x, y - 12, 17, 30, 4, 4)); fillLine(g, "#2a2533", 3.5); P(g, sup(x, y - 13, 13, 25, 4, 4)); fillLine(g, "#ffd3e2", 0); heart(g, x, y - 18, 7, "#ff4f7f", 1.8); line(g, [[x - 7, y - 2], [x + 7, y - 2]], 2.5, "#c06080"); };
PROPS.flowers = (g, x, y) => { P(g, [[x - 6, y + 10], [x + 6, y + 10], [x + 34, y - 60], [x - 34, y - 60]]); fillLine(g, "#f8e9c8", 3.5); for (const [dx, dy, c] of [[-18, -66, "#ff4f7f"], [0, -78, "#ff8fb0"], [18, -66, "#e8344e"], [-8, -60, "#ffd23f"], [10, -58, "#ff4f7f"]]) { ell(g, x + dx, y + dy, 13, 12, c, 3.5); ell(g, x + dx, y + dy, 4, 4, mulc(c, 0.6), 0); } for (const s of [-1, 1]) ell(g, x + s * 26, y - 50, 10, 5, "#5fae4a", 3, s * 0.6); };
PROPS.umbrella = (g, x, y) => { line(g, [[x, y + 30], [x + 4, y - 300]], 7); const can = [...qc([x - 150, y - 260], [x, y - 420], [x + 150, y - 260], 16), [x + 110, y - 268], [x + 75, y - 258], [x + 38, y - 268], [x, y - 258], [x - 38, y - 268], [x - 75, y - 258], [x - 110, y - 268]]; softShade(g, can, x, y - 300, 150, "#4fb3e8", "#2f7fb0"); inkRing(g, can, 8, 0.3, Math.PI * 0.5, FC); for (const dx of [-75, 0, 75]) line(g, qc([x, y - 380], [x + dx * 0.6, y - 330], [x + dx, y - 260]), 3, "#2a6a94"); line(g, qc([x, y + 30], [x - 2, y + 46], [x - 16, y + 40]), 6); };
PROPS.bags = (g, x, y) => { for (const [dx, c] of [[-14, "#ffcf3f"], [14, "#7ac74f"]]) { P(g, [[x + dx - 22, y + 6], [x + dx + 22, y + 6], [x + dx + 26, y + 66], [x + dx - 26, y + 66]]); fillLine(g, c, 3.5); line(g, qc([x + dx - 10, y + 8], [x + dx, y - 12], [x + dx + 10, y + 8]), 3.5); } ell(g, x + 6, y + 2, 10, 14, "#ff7a3d", 3); };
PROPS.popcorn = (g, x, y) => { P(g, [[x - 30, y - 34], [x + 30, y - 34], [x + 22, y + 30], [x - 22, y + 30]]); fillLine(g, "#ffffff", 3.5); for (const dx of [-18, 0, 18]) { g.fillStyle = "#e8344e"; g.fillRect(x + dx - 5, y - 32, 10, 60); } P(g, [[x - 30, y - 34], [x + 30, y - 34], [x + 22, y + 30], [x - 22, y + 30]]); fillLine(g, null, 3.5); for (let i = 0; i < 7; i++) ell(g, x - 24 + i * 8, y - 40 - (i % 2) * 8, 9, 8, "#fff6d8", 2.5); };
PROPS.key = (g, x, y) => { line(g, [[x, y], [x + 90, y - 70]], 16); line(g, [[x, y], [x + 90, y - 70]], 9, "#f2c14e"); ell(g, x - 6, y + 6, 22, 22, "#f2c14e", 5); ell(g, x - 6, y + 6, 8, 8, "#c99528", 3); for (const k of [0, 22]) { P(g, [[x + 70 - k, y - 54 + k * 0.78], [x + 84 - k, y - 36 + k * 0.78], [x + 92 - k, y - 44 + k * 0.78], [x + 78 - k, y - 62 + k * 0.78]]); fillLine(g, "#f2c14e", 3); } };
PROPS.polaroid = (g, x, y) => { P(g, [[x - 30, y - 50], [x + 30, y - 50], [x + 30, y + 22], [x - 30, y + 22]]); fillLine(g, "#ffffff", 3.5); P(g, [[x - 22, y - 42], [x + 22, y - 42], [x + 22, y + 2], [x - 22, y + 2]]); fillLine(g, "#ffd3e2", 2); ell(g, x, y - 24, 10, 10, "#fff", 2); ell(g, x, y - 4, 14, 8, "#f9b4c9", 2); };
PROPS.tissue = (g, x, y) => { P(g, [[x - 22, y - 26], [x + 20, y - 30], [x + 26, y + 18], [x - 18, y + 22]]); fillLine(g, "#ffffff", 3.5); line(g, qc([x - 10, y - 20], [x + 2, y - 6], [x - 6, y + 10]), 2, "#cfd8e3"); };
PROPS.remote = (g, x, y) => { P(g, sup(x, y - 20, 9, 30, 3, 3)); fillLine(g, "#333040", 3.5); ell(g, x, y - 36, 4, 4, "#ff4f4f", 0); for (const k of [-24, -14, -4]) ell(g, x, y + k, 3, 3, "#9aa3b5", 0); };
PROPS.laptop = (g, x, y) => { P(g, [[x - 50, y - 60], [x + 50, y - 60], [x + 50, y + 4], [x - 50, y + 4]]); fillLine(g, "#c9ced8", 4); heart(g, x, y - 30, 12, "#ff4f7f", 2.5); P(g, [[x - 60, y + 4], [x + 60, y + 4], [x + 66, y + 14], [x - 66, y + 14]]); fillLine(g, "#9aa1ad", 3.5); };

// ---------- the cast (all new for this video) ----------
export const KD = {
  // "you": K-drama fan, night look and day look
  haley:   { outfit: "pajama", top: "#f9b4c9", dots: "#e0507a", hat: "bangs", hair: "#6b4226", clip: "#ff6f9a", shoes: "#ff8fb0" },
  haleyMask: { outfit: "pajama", top: "#f9b4c9", dots: "#e0507a", hat: "bangs", hair: "#6b4226", clip: "#ff6f9a", shoes: "#ff8fb0", mask: true },
  haleyDay: { outfit: "cardigan", top: "#ffb347", shirt: "#ffffff", stripe: "#ff6f9a", pants: "#5b6fd6", hat: "bangs", hair: "#6b4226", clip: "#7fd1ff", shoes: "#e0507a" },
  // the sweet, polite guy who ghosts
  junho:   { outfit: "knit", top: "#e9dcc0", collar: "#8fc1e3", hat: "comma", hair: "#231c1e", glasses: "round", pants: "#3b3f52", shoes: "#2b2f3d" },
  // K-drama TV couple
  oppa:    { outfit: "coat", top: "#c9965a", shirt: "#2b2a33", scarf: "#c0392b", hat: "kpop", hair: "#2c2228" },
  tvGirl:  { outfit: "rain", top: "#e2b23a", hat: "bangs", hair: "#2c1d18", clip: "#ffffff" },
  // the real match at the end
  taeyang: { outfit: "denim", top: "#4f78b0", shirt: "#ff9f43", pants: "#2d2f3a", hat: "perm", hair: "#4a2f24" },
  // friend / roommate
  dani:    { outfit: "hoodie", top: "#7a5cd6", print: "#ffcf3f", hat: "topknot", hair: "#a0522d", shoes: "#ffffff" },
  // matchmakers
  madamSeo: { outfit: "hanbokBlazer", top: "#2f8f83", ribbon: "#e0335a", skirt: "#f2a1b8", hairStyle: "bun", hair: "#1e1714", shoes: "#e0335a" },
  minjae:  { outfit: "cardigan", top: "#7ac74f", shirt: "#ffffff", stripe: "#2f6fd6", pants: "#2d2f3a", hat: "headset", under: "comma", hair: "#2a2124" },
  // Seoul street: kind guys + locals
  guyUmb:  { outfit: "coat", top: "#3d4a63", shirt: "#f6f3ee", scarf: "#f2c14e", hat: "comma", hair: "#1d1a1c" },
  guyFlow: { outfit: "varsity", top: "#b8323e", letter: "S", hat: "kpop", hair: "#2a2124" },
  guyBags: { outfit: "knit", top: "#8fc1e3", hat: "perm", hair: "#1f1a1a", glasses: "round" },
  guyBow:  { outfit: "suit", top: "#2b2f3d", tie: "#e0335a", hat: "comma", hair: "#171315" },
  ajumma:  { outfit: "apron", top: "#ff8fb0", pants: "#6a3fa0", hat: "visor", hatCol: "#ff5c8a" },
  rider:   { outfit: "vest", top: "#3a4a5a", hat: "cap", hatCol: "#2f8f83" },
  girlA:   { outfit: "dress", top: "#6fc3a8", hat: "bangs", hair: "#2c1d18", clip: "#ffcf3f" },
};
