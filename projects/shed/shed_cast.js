// ---------- "The Shed" cast: new outfits, hats, props and overlays, same locked look (thick FC ink, soft shade) ----------
OUTFIT.waistcoat = (g, b, o) => {
  // white shirt, burgundy waistcoat with gold buttons and a black bow tie (the host / the journalist)
  g.fillStyle = "#f6f3ee"; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40);
  const c = o.top ?? "#8a2c3c";
  for (const s of [-1, 1]) { P(g, [[b.cx + s * 8, b.y0 + 20], [b.cx + s * 90, b.y0 - 10], [b.cx + s * 90, b.y1 + 20], [b.cx + s * 4, b.y1 + 20], [b.cx + s * 4, b.y0 + 120]]); fillLine(g, c, 3); }
  for (const k of [70, 104, 138, 172]) ell(g, b.cx - 10, b.y0 + k, 5, 5, "#e5c158", 2.5);
  for (const s of [-1, 1]) { P(g, [[b.cx + s * 30, b.y0 + 98], [b.cx + s * 58, b.y0 + 96], [b.cx + s * 58, b.y0 + 104], [b.cx + s * 30, b.y0 + 106]]); fillLine(g, mulc(c, 0.75), 2); }
  for (const s of [-1, 1]) { P(g, [[b.cx, b.y0 + 12], [b.cx + s * 24, b.y0 + 2], [b.cx + s * 24, b.y0 + 26]]); fillLine(g, o.bow ?? "#1c1a22", 3); }
  ell(g, b.cx, b.y0 + 13, 6, 6, o.bow ?? "#1c1a22", 2.5);
  g.fillStyle = o.pants ?? "#2b2733"; g.fillRect(b.x0 - 20, b.y1 - 34, b.w + 40, 60); line(g, [[b.x0 - 20, b.y1 - 34], [b.x1 + 20, b.y1 - 34]], 3);
};
OUTFIT.cardigan = (g, b, o) => {
  const c = o.top ?? "#c98a3a"; g.fillStyle = o.shirt ?? "#e9e4d6"; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40);
  for (const s of [-1, 1]) { P(g, [[b.cx + s * 10, b.y0 - 20], [b.cx + s * 90, b.y0 - 20], [b.cx + s * 90, b.y1 + 20], [b.cx + s * 12, b.y1 + 20]]); fillLine(g, c, 3); for (let i = 0; i < 6; i++) line(g, [[b.cx + s * (22 + i * 11), b.y0], [b.cx + s * (22 + i * 11), b.y1]], 1.5, mulc(c, 0.82)); }
  for (const k of [60, 100, 140]) ell(g, b.cx + 16, b.y0 + k, 5, 5, "#5a3a22", 2);
  P(g, [[b.cx + 34, b.y0 + 120], [b.cx + 70, b.y0 + 120], [b.cx + 70, b.y0 + 152], [b.cx + 34, b.y0 + 152]]); fillLine(g, mulc(c, 0.9), 2.5);
  g.fillStyle = o.pants ?? "#3d4a63"; g.fillRect(b.x0 - 20, b.y1 - 36, b.w + 40, 60); line(g, [[b.x0 - 20, b.y1 - 36], [b.x1 + 20, b.y1 - 36]], 3);
};
OUTFIT.puffer = (g, b, o) => {
  const c = o.top ?? "#e8b23a"; g.fillStyle = c; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40);
  for (let k = 0; k < 5; k++) { const y = b.y0 + 34 + k * 40; line(g, qc([b.x0 - 20, y], [b.cx, y + 8], [b.x1 + 20, y]), 3, mulc(c, 0.7)); line(g, qc([b.x0 - 20, y - 14], [b.cx, y - 6], [b.x1 + 20, y - 14]), 2, mulc(c, 1.15)); }
  line(g, [[b.cx, b.y0 - 10], [b.cx, b.y1 + 10]], 4, mulc(c, 0.6)); P(g, sup(b.cx, b.y0 + 2, 50, 18, 2, 2)); fillLine(g, mulc(c, 0.85), 3);
};
HATS.headphones = (g, cx, cy, o) => {
  const c = o.phonesCol ?? "#2a2e3a";
  line(g, qc([cx - 104, cy - 10], [cx, cy - 190], [cx + 104, cy - 10]), 16, FC); line(g, qc([cx - 104, cy - 10], [cx, cy - 190], [cx + 104, cy - 10]), 9, c);
  for (const s of [-1, 1]) { P(g, sup(cx + s * 104, cy + 6, 26, 44, 2.4, 2.4)); fillLine(g, c, 6); P(g, sup(cx + s * 112, cy + 6, 10, 30, 2.4, 2.4)); fillLine(g, o.cupCol ?? "#e8436a", 3); }
};
HATS.beaniephones = (g, cx, cy, o) => { HATS.beanie(g, cx, cy - 26, o); HATS.headphones(g, cx, cy, o); };
HATS.slick = (g, cx, cy, o) => {
  const c = o.hair ?? "#22181a";
  const pts = [...qc([cx - 100, cy - 6], [cx - 114, cy - 118], [cx - 6, cy - 122]), ...qc([cx - 6, cy - 122], [cx + 112, cy - 124], [cx + 100, cy - 16]), ...qc([cx + 100, cy - 16], [cx + 86, cy - 70], [cx + 30, cy - 76]), ...qc([cx + 30, cy - 76], [cx - 40, cy - 86], [cx - 86, cy - 60]), ...qc([cx - 86, cy - 60], [cx - 96, cy - 34], [cx - 100, cy - 6])];
  softShade(g, pts, cx, cy - 80, 100, c, mulc(c, 0.7)); P(g, pts); fillLine(g, null);
  for (const d of [-40, 0, 40]) line(g, qc([cx - 70 + d * 0.3, cy - 100], [cx + d, cy - 118], [cx + 70 + d * 0.3, cy - 92]), 3, mulc(c, 1.9));
};
// props held in a hand (drawn at the hand position)
PROPS.laptop = (g, x, y) => { P(g, [[x - 54, y - 6], [x + 40, y - 6], [x + 58, y + 18], [x - 36, y + 18]]); fillLine(g, "#c9ced6", 4, FC); P(g, [[x - 50, y - 70], [x + 36, y - 70], [x + 40, y - 6], [x - 54, y - 6]]); fillLine(g, "#5a6170", 4, FC); P(g, [[x - 42, y - 62], [x + 30, y - 62], [x + 33, y - 14], [x - 46, y - 14]]); fillLine(g, "#9ee0ff", 0); for (let i = 0; i < 4; i++) line(g, [[x - 36, y - 52 + i * 10], [x + 18 - (i % 2) * 18, y - 52 + i * 10]], 3, "#3d6fb5"); ell(g, x - 10, y - 38, 0, 0, null, 0); };
PROPS.fork = (g, x, y) => { line(g, [[x, y + 30], [x + 4, y - 40]], 7, FC); line(g, [[x, y + 30], [x + 4, y - 40]], 3.5, "#d9dde3"); for (const d of [-9, 0, 9]) line(g, [[x + 4 + d, y - 40], [x + 4 + d, y - 62]], 4, FC); line(g, [[x - 6, y - 40], [x + 14, y - 40]], 5, FC); };
PROPS.foamcan = (g, x, y) => { P(g, sup(x, y - 20, 20, 48, 3, 3)); fillLine(g, "#2f7fd0", 4, FC); g.fillStyle = "#ffffff"; g.fillRect(x - 18, y - 30, 36, 14); P(g, [[x - 8, y - 70], [x + 8, y - 70], [x + 8, y - 84], [x + 22, y - 88], [x + 22, y - 80], [x - 8, y - 78]]); fillLine(g, "#e9ecef", 3, FC); };
PROPS.flipphone = (g, x, y) => { P(g, sup(x, y - 18, 14, 30, 4, 4)); fillLine(g, "#3a3f4a", 4, FC); P(g, sup(x, y - 26, 9, 12, 4, 4)); fillLine(g, "#a8f0a0", 0); line(g, [[x + 10, y - 46], [x + 14, y - 66]], 4, FC); };
PROPS.review = (g, x, y) => { P(g, [[x - 34, y - 50], [x + 34, y - 54], [x + 36, y + 30], [x - 32, y + 32]]); fillLine(g, "#ffffff", 4, FC); for (let i = 0; i < 5; i++) { const sx = x - 26 + i * 13, sy = y - 34; P(g, Array.from({ length: 10 }, (_, k) => { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 2.6 : 6.5; return [sx + Math.cos(a) * r, sy + Math.sin(a) * r]; })); fillLine(g, "#f2c14e", 1.2, FC); } for (let i = 0; i < 3; i++) line(g, [[x - 22, y - 12 + i * 12], [x + 22, y - 12 + i * 12]], 2.5, "#8a8a9a"); };
PROPS.cloth = (g, x, y) => { P(g, [[x - 10, y - 8], [x + 70, y - 2], [x + 74, y + 14], [x - 8, y + 10]]); fillLine(g, "#2a2236", 3.5, FC); line(g, [[x + 70, y + 6], [x + 92, y + 34]], 6, FC); };
PROPS.tray = (g, x, y) => { P(g, sup(x + 10, y - 6, 62, 9, 2, 2)); fillLine(g, "#c9ced6", 4, FC); };
PROPS.wineglass = (g, x, y) => { P(g, [[x - 12, y - 46], [x + 12, y - 46], [x + 8, y - 24], [x, y - 18], [x - 8, y - 24]]); fillLine(g, "rgba(220,240,255,0.7)", 3, FC); clip(g, [[x - 12, y - 40], [x + 12, y - 40], [x + 8, y - 24], [x, y - 18], [x - 8, y - 24]], () => { g.fillStyle = "#a8233a"; g.fillRect(x - 14, y - 38, 28, 22); }); line(g, [[x, y - 18], [x, y + 4]], 3.5, FC); line(g, [[x - 9, y + 5], [x + 9, y + 5]], 3.5, FC); };

// head-locked overlays (drawn right after rick() with the same transform). Head centre: stand -542, sit -287 (adult).
export const headY = (pose = "stand", kid = false) => (pose === "sit" ? -287 : kid ? -(175 + 170) - 62 : -542);
export const blindfold = (g, pose = "stand", tilt = 0) => {
  const hy = headY(pose); g.save(); g.translate(0, hy + 90); g.rotate(tilt * D2R); g.translate(0, -(hy + 90));
  const band = [[-108, hy - 44], ...qc([-108, hy - 44], [0, hy - 54], [108, hy - 44]), [110, hy + 6], ...qc([110, hy + 6], [0, hy - 4], [-110, hy + 6])];
  P(g, band); fillLine(g, "#2a2236", 6, FC); line(g, qc([-96, hy - 30], [0, hy - 38], [96, hy - 30]), 3, "#4a3d5e");
  P(g, [[104, hy - 30], [150, hy - 6], [140, hy + 4], [104, hy - 12]]); fillLine(g, "#2a2236", 5, FC);
  P(g, [[104, hy - 22], [146, hy + 30], [134, hy + 36], [100, hy - 10]]); fillLine(g, "#2a2236", 5, FC);
  g.restore();
};
// a cat card (same ink): sits on fences / sofas. pose: 0 sit, tail swish phase t, blink
export const cat = (g, o = {}) => {
  const c = o.col ?? "#e08a3a", t = o.t ?? 0, ex = o.expr ?? "dot";
  const tail = []; for (let i = 0; i <= 12; i++) { const k = i / 12; tail.push([60 + k * 70, -20 - k * 90 + Math.sin(t * 6.283 + k * 3) * 22 * k]); }
  limbStroke(g, tail, 22, 14, FC); limbStroke(g, tail, 13, 7, c);
  const body = sup(0, -70, 70, 72, 2.4, 2.6); softShade(g, body, 0, -70, 70, c, mulc(c, 0.75)); inkRing(g, body, 10, 0.35, Math.PI * 0.5, FC);
  for (const s of [-1, 1]) ell(g, s * 30, -4, 20, 10, mulc(c, 0.9), 6);
  const hy = -170; for (const s of [-1, 1]) { P(g, [[s * 22, hy - 40], [s * 58, hy - 82], [s * 66, hy - 22]]); fillLine(g, c, 8); P(g, [[s * 34, hy - 42], [s * 54, hy - 64], [s * 56, hy - 34]]); fillLine(g, "#f2a6b0", 0); }
  const head = sup(0, hy, 70, 56, 2.2, 2.3); softShade(g, head, 0, hy, 70, c, mulc(c, 0.78)); inkRing(g, head, 10, 0.35, Math.PI * 0.5, FC);
  for (const s of [-1, 1]) { if (o.blink || ex === "dash") line(g, [[s * 24 - 9, hy - 6], [s * 24 + 9, hy - 6]], 6, FC); else if (ex === "ring") { ell(g, s * 24, hy - 6, 13, 13, "#fff", 5); ell(g, s * 24, hy - 6, 4, 4, FC, 0); } else ell(g, s * 24 + (o.look ?? 0) * 5, hy - 6, 6.5, 10, FC, 0); }
  ell(g, 0, hy + 12, 7, 5, "#d8566a", 3); line(g, qc([-14, hy + 24], [-7, hy + 30], [0, hy + 20]), 4, FC); line(g, qc([0, hy + 20], [7, hy + 30], [14, hy + 24]), 4, FC);
  for (const s of [-1, 1]) for (const d of [-6, 6]) line(g, [[s * 36, hy + 14 + d], [s * 78, hy + 8 + d * 1.6]], 2.5, FC);
};

export const CAST = {
  you:    { name: "You (the diner)", o: { outfit: "hoodie", top: "#2e9c8c", print: "#f2c14e", hair: "#5a3726", hairStyle: "hair", shoes: "#c0392b" }, opts: { expr: "grin", R: "holdUp", propR: "phone" } },
  host:   { name: "The host / journalist", o: { outfit: "waistcoat", top: "#8a2c3c", hairStyle: "slick", hair: "#22181a", moustache: "#22181a" }, opts: { expr: "smirk", L: "hip", R: "thumb" } },
  dj:     { name: "The DJ", o: { outfit: "tee", top: "#f08a24", pants: "#3b3f52", hat: "beaniephones", hatCol: "#7b4bb5", glasses: "aviator" }, opts: { expr: "beam", L: "up", R: "hold" } },
  friendA:{ name: "Friend 1 (fake reviewer)", o: { outfit: "dress", top: "#4f9a4a", hairStyle: "bun", hair: "#2b211c", glasses: "round" }, opts: { expr: "smugsmile", R: "hold", propR: "laptop" } },
  friendB:{ name: "Friend 2 (fake reviewer)", o: { outfit: "tee", top: "#d2453a", pants: "#2f3a55", hairStyle: "curly", hair: "#1e1714" }, opts: { expr: "laugh", R: "holdUp", propR: "review" } },
  critic: { name: "Food critic", o: { outfit: "suit", top: "#3b3550", tie: "#e5c158", hat: "tophat", moustache: "#9a958c" }, opts: { expr: "smugsmile", R: "holdUp", propR: "review" } },
  bouncer:{ name: "Bouncer", o: { outfit: "suit", top: "#1d1f26", tie: "#1d1f26", hairStyle: "bald", hair: "#f2f0ea", glasses: "aviator" }, opts: { expr: "stern", L: "cross", R: "cross" } },
  dinerA: { name: "Diner (pink dress)", o: { outfit: "dress", top: "#d96aa0", hairStyle: "pigtails", hair: "#8a4a22" }, opts: { expr: "smile", R: "holdUp", propR: "wineglass" } },
  dinerB: { name: "Diner (flat cap)", o: { outfit: "trench", top: "#7c8f4a", hat: "flatcap", hatCol: "#5a4a3a", beard: "#6b4a32" }, opts: { expr: "grin", R: "thumb" } },
  q1:     { name: "Queue: businesswoman", o: { outfit: "suit", top: "#4a6fa5", tie: "#f2c14e", hairStyle: "bun", hair: "#c48a3a" }, opts: { expr: "nervous", R: "holdUp", propR: "phone" } },
  q2:     { name: "Queue: kid", o: { kid: true, outfit: "puffer", top: "#e8b23a", hat: "cap", hatCol: "#3d6fb5" }, opts: { expr: "shock", L: "up" } },
  q3:     { name: "Queue: grandpa", o: { outfit: "cardigan", top: "#6b7f9a", hairStyle: "bald", hair: "#f2f0ea", beard: "#ece8e0" }, opts: { expr: "bored", R: "hold", propR: "coffee" } },
  q4:     { name: "Queue: bowler", o: { outfit: "suit", top: "#5d4a7a", tie: "#c0392b", hat: "bowler" }, opts: { expr: "angry", L: "hip" } },
  cat:    { name: "Garden cat", cat: true },
};
