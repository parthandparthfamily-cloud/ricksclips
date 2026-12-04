// ---------- "Reel Factory" cast (new for this video, same LOCKED rick.js look) ----------
// New pieces: beret, headphones-over-hair, raglan tee, cardigan, flannel, breton stripes, crew vest, notebook, stylus, pencil.

HATS.beret = (g, cx, cy, o) => { const c = o.hatCol ?? "#d23b3b";
  for (const sd of [-1, 1]) { const t = sup(cx + sd * 92, cy - 30, 26, 44, 2.2, 2.2); softShade(g, t, cx + sd * 92, cy - 30, 44, o.hair ?? "#4a2c1c", mulc(o.hair ?? "#4a2c1c", 0.7)); inkRing(g, t, 7, 0.3, Math.PI * 0.5, FC); }
  g.save(); g.translate(cx + 8, cy - 4); g.rotate(-9 * D2R);
  const top = [...qc([-112, -70], [-104, -150], [6, -152]), ...qc([6, -152], [118, -150], [114, -78]), ...qc([114, -78], [10, -58], [-112, -70])];
  softShade(g, top, 0, -110, 110, c, mulc(c, 0.68));
  clip(g, top, () => { line(g, qc([-80, -96], [0, -132], [84, -100]), 3, mulc(c, 1.25)); line(g, qc([-96, -80], [0, -70], [100, -84]), 9, mulc(c, 0.72)); });
  inkRing(g, top, 9, 0.3, Math.PI * 0.5, FC);
  line(g, [[6, -152], [12, -172]], 11, FC); line(g, [[6, -152], [12, -172]], 5, mulc(c, 0.8)); g.restore(); };
HATS.headphones = (g, cx, cy, o) => { HATS.hair(g, cx, cy, o); const c = o.hatCol ?? "#2f3a4a", a = o.cup ?? "#f08a24";
  line(g, qc([cx - 104, cy - 4], [cx - 2, cy - 176], [cx + 104, cy - 4]), 22, FC); line(g, qc([cx - 104, cy - 4], [cx - 2, cy - 176], [cx + 104, cy - 4]), 12, c);
  for (const s of [-1, 1]) { const cup = sup(cx + s * 106, cy + 6, 24, 40, 2.4, 2.4); softShade(g, cup, cx + s * 106, cy + 6, 40, a, mulc(a, 0.7)); inkRing(g, cup, 8, 0.3, Math.PI * 0.5, FC); ell(g, cx + s * 106, cy + 6, 9, 18, mulc(a, 0.75), 3); } };

OUTFIT.raglan = (g, b, o) => { const c = o.top ?? "#f4c430", sl = o.sleeve ?? "#2a9d8f"; g.fillStyle = c; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40);
  for (const s of [-1, 1]) { P(g, [[b.cx + s * 26, b.y0 - 20], [b.cx + s * 100, b.y0 - 20], [b.cx + s * 100, b.y0 + 80]]); fillLine(g, sl, 3); }
  P(g, sup(b.cx, b.y0 - 2, 34, 14, 2, 2)); fillLine(g, sl, 3);
  // star print + hem band + jeans
  const st = []; for (let k = 0; k < 10; k++) { const r = k % 2 ? 11 : 26, a = (k * 36 - 90) * D2R; st.push([b.cx + r * Math.cos(a), b.y0 + 92 + r * Math.sin(a)]); } P(g, st); fillLine(g, o.print ?? "#e8505b", 3);
  g.fillStyle = o.pants ?? "#3d5a99"; g.fillRect(b.x0 - 20, b.y1 - 42, b.w + 40, 80); line(g, [[b.x0 - 20, b.y1 - 42], [b.x1 + 20, b.y1 - 42]], 3);
  g.setLineDash([6, 5]); line(g, [[b.cx, b.y1 - 40], [b.cx, b.y1 + 10]], 2, "#f2c14e"); g.setLineDash([]); };
OUTFIT.cardigan = (g, b, o) => { const c = o.top ?? "#7b4fa3"; g.fillStyle = o.shirt ?? "#fbfaf6"; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40);
  for (const s of [-1, 1]) { P(g, [[b.cx + s * 18, b.y0 - 20], [b.cx + s * 100, b.y0 - 20], [b.cx + s * 100, b.y1 + 20], [b.cx + s * 24, b.y1 + 20], [b.cx + s * 14, b.y0 + 90]]); fillLine(g, c, 3);
    for (let i = 0; i < 5; i++) line(g, [[b.cx + s * 40, b.y0 + 40 + i * 30], [b.cx + s * 90, b.y0 + 40 + i * 30]], 1.6, mulc(c, 0.8)); }
  for (const k of [70, 110, 150]) ell(g, b.cx - 22, b.y0 + k, 5, 5, "#f2c14e", 2.5);
  P(g, [[b.cx + 34, b.y0 + 120], [b.cx + 62, b.y0 + 120], [b.cx + 62, b.y0 + 146], [b.cx + 34, b.y0 + 146]]); fillLine(g, mulc(c, 0.86), 2.5);
  g.fillStyle = o.pants ?? "#2e3550"; g.fillRect(b.x0 - 20, b.y1 - 40, b.w + 40, 80); line(g, [[b.x0 - 20, b.y1 - 40], [b.x1 + 20, b.y1 - 40]], 3); };
OUTFIT.flannel = (g, b, o) => { const c = o.top ?? "#c8432f"; g.fillStyle = c; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40);
  for (let x = b.x0 - 20; x < b.x1 + 20; x += 30) { g.fillStyle = "rgba(40,10,10,0.28)"; g.fillRect(x, b.y0 - 20, 12, b.h + 40); }
  for (let y = b.y0 - 20; y < b.y1 + 20; y += 30) { g.fillStyle = "rgba(40,10,10,0.22)"; g.fillRect(b.x0 - 20, y, b.w + 40, 12); }
  for (let x = b.x0 - 6; x < b.x1 + 20; x += 30) line(g, [[x, b.y0 - 20], [x, b.y1 + 20]], 1.4, "rgba(255,230,200,0.5)");
  for (const s of [-1, 1]) { P(g, [[b.cx, b.y0 + 8], [b.cx + s * 40, b.y0 - 10], [b.cx + s * 28, b.y0 + 30]]); fillLine(g, mulc(c, 0.82), 3); }
  line(g, [[b.cx, b.y0 + 8], [b.cx, b.y1 - 40]], 3); for (const k of [40, 80, 120]) ell(g, b.cx + 8, b.y0 + k, 4, 4, "#f4efe4", 2);
  P(g, [[b.cx - 56, b.y0 + 52], [b.cx - 26, b.y0 + 52], [b.cx - 26, b.y0 + 82], [b.cx - 56, b.y0 + 82]]); fillLine(g, mulc(c, 0.9), 2.5);
  g.fillStyle = o.pants ?? "#4b4033"; g.fillRect(b.x0 - 20, b.y1 - 40, b.w + 40, 80); line(g, [[b.x0 - 20, b.y1 - 40], [b.x1 + 20, b.y1 - 40]], 3); };
OUTFIT.breton = (g, b, o) => { g.fillStyle = "#fbf8f1"; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40);
  for (let y = b.y0 + 4; y < b.y1; y += 24) { g.fillStyle = o.stripe ?? "#23407a"; g.fillRect(b.x0 - 20, y, b.w + 40, 11); }
  P(g, [[b.cx - 36, b.y0 - 6], [b.cx + 36, b.y0 - 6], [b.cx + 6, b.y0 + 40], [b.cx - 2, b.y0 + 40]]); fillLine(g, o.scarf ?? "#e05a3a", 3);
  P(g, [[b.cx + 2, b.y0 + 30], [b.cx + 22, b.y0 + 72], [b.cx + 6, b.y0 + 70]]); fillLine(g, o.scarf ?? "#e05a3a", 3);
  // paint-smeared apron
  P(g, [[b.cx - 50, b.y0 + 96], [b.cx + 50, b.y0 + 96], [b.cx + 60, b.y1 + 20], [b.cx - 60, b.y1 + 20]]); fillLine(g, "#d9b98a", 3);
  for (const [dx, dy, col] of [[-24, 130, "#2a9d8f"], [18, 150, "#e8505b"], [-6, 180, "#f4c430"], [30, 120, "#7b4fa3"]]) ell(g, b.cx + dx, b.y0 + dy, 9, 7, col, 0);
  P(g, [[b.cx - 22, b.y0 + 110], [b.cx + 22, b.y0 + 110], [b.cx + 22, b.y0 + 136], [b.cx - 22, b.y0 + 136]]); fillLine(g, "#c4a275", 2.5);
  line(g, [[b.cx + 8, b.y0 + 104], [b.cx + 12, b.y0 + 134]], 4, "#3d3a3a"); };
OUTFIT.crew = (g, b, o) => { const tee = o.shirt ?? "#8fa1b3", v = o.top ?? "#5f7a3a"; g.fillStyle = tee; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40);
  for (const s of [-1, 1]) { P(g, [[b.cx + s * 16, b.y0 - 20], [b.cx + s * 100, b.y0 - 20], [b.cx + s * 100, b.y1 + 20], [b.cx + s * 18, b.y1 + 20]]); fillLine(g, v, 3);
    for (const [k, w] of [[60, 36], [120, 40]]) { P(g, [[b.cx + s * 26, b.y0 + k], [b.cx + s * (26 + w), b.y0 + k], [b.cx + s * (26 + w), b.y0 + k + 34], [b.cx + s * 26, b.y0 + k + 34]]); fillLine(g, mulc(v, 0.85), 2.5); line(g, [[b.cx + s * 26, b.y0 + k + 10], [b.cx + s * (26 + w), b.y0 + k + 10]], 2, mulc(v, 0.6)); } }
  line(g, [[b.cx - 14, b.y0 - 10], [b.cx, b.y0 + 64], [b.cx + 14, b.y0 - 10]], 4, "#e8505b");
  P(g, [[b.cx - 16, b.y0 + 62], [b.cx + 16, b.y0 + 62], [b.cx + 16, b.y0 + 100], [b.cx - 16, b.y0 + 100]]); fillLine(g, "#ffffff", 2.5);
  g.fillStyle = "#e8505b"; g.fillRect(b.cx - 13, b.y0 + 66, 26, 9); line(g, [[b.cx - 9, b.y0 + 86], [b.cx + 9, b.y0 + 86]], 2, "#8a8a9a");
  g.fillStyle = o.pants ?? "#3b3f52"; g.fillRect(b.x0 - 20, b.y1 - 40, b.w + 40, 80); line(g, [[b.x0 - 20, b.y1 - 40], [b.x1 + 20, b.y1 - 40]], 3); };

PROPS.notebook = (g, x, y) => { P(g, [[x - 30, y - 40], [x + 30, y - 40], [x + 30, y + 38], [x - 30, y + 38]]); fillLine(g, "#3a86c8", 3.5);
  P(g, [[x - 22, y - 32], [x + 24, y - 32], [x + 24, y + 30], [x - 22, y + 30]]); fillLine(g, "#fdfbf2", 2);
  for (let i = 0; i < 4; i++) line(g, [[x - 14, y - 18 + i * 12], [x + 16, y - 18 + i * 12]], 2, "#9fb7d6");
  for (let i = 0; i < 6; i++) ell(g, x - 30, y - 32 + i * 13, 4, 4, "#c8c8c8", 2); };
PROPS.stylus = (g, x, y) => { line(g, [[x - 4, y + 10], [x + 26, y - 50]], 11); line(g, [[x - 4, y + 10], [x + 26, y - 50]], 6, "#e8e8ee"); ell(g, x + 27, y - 52, 5, 5, "#2a9d8f", 2.5); };
PROPS.pencil = (g, x, y) => { line(g, [[x - 2, y + 8], [x + 24, y - 44]], 11); line(g, [[x - 2, y + 8], [x + 24, y - 44]], 6, "#f4c430"); ell(g, x + 25, y - 46, 4, 4, "#e88ca0", 2); };

// The roster for this video (outfit objects for rick()). Scale 1.1 in the world.
export const ROSTER = {
  tobi: { outfit: "raglan", top: "#f4c430", sleeve: "#2a9d8f", print: "#e8505b", pants: "#3d5a99", hair: "#8a5a32", backpack: "#ef7d32", shoes: "#2a2a35" },
  mika: { outfit: "cardigan", top: "#7b4fa3", shirt: "#fbfaf6", pants: "#2e3550", hairStyle: "bun", hair: "#2b211c", glasses: "round", shoes: "#c0392b" },
  ollie: { outfit: "flannel", top: "#c8432f", pants: "#4b4033", hairStyle: "curly", hair: "#3a2a22", shoes: "#3a2a22" },
  rosa: { outfit: "breton", stripe: "#23407a", scarf: "#e05a3a", hat: "beret", hatCol: "#d23b3b", hair: "#4a2c1c", shoes: "#2e211d" },
  pip: { outfit: "crew", top: "#5f7a3a", shirt: "#8fa1b3", pants: "#3b3f52", hat: "headphones", hatCol: "#2f3a4a", cup: "#f08a24", hair: "#d9a441", moustache: "#c98b2e", shoes: "#2e211d" },
};

export const CAST = ROSTER;
