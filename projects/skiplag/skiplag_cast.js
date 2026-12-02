// ---------- SKIPLAG cast: new outfits / hats / props in the locked Ricks look ----------
// Same ink (FC), same soft shading, painted-on clothes. Appended to toon.js by tools/build_toon.py.

// airline gate-agent pillbox hat (red, gold band, little wing badge)
HATS.pillbox = (g, cx, cy, o) => { const c = o.hatCol ?? "#d23a3a"; g.save(); g.translate(cx + 18, cy - 8); g.rotate(9 * D2R);
  const top = [[-58, -96], ...qc([-58, -96], [-60, -142], [0, -144]), ...qc([0, -144], [60, -142], [58, -96]), ...qc([58, -96], [0, -86], [-58, -96])];
  softShade(g, top, 0, -120, 70, c, mulc(c, 0.68)); clip(g, top, () => { g.fillStyle = "#e5c158"; g.fillRect(-70, -108, 140, 10); });
  inkRing(g, top, 8, 0.3, Math.PI * 0.5, FC);
  for (const s of [-1, 1]) { P(g, [[s * 4, -126], [s * 26, -132], [s * 22, -122], [s * 4, -118]]); fillLine(g, "#e5c158", 2.5); } ell(g, 0, -124, 7, 7, "#f6f1e6", 2.5); g.restore(); };
// judge's curly white wig
HATS.wig = (g, cx, cy, o) => { const c = "#f4f1ea"; for (let i = 0; i < 11; i++) { const a = (190 + i * 16) * D2R; ell(g, cx + Math.cos(a) * 96, cy - 26 + Math.sin(a) * 90, 26, 24, i % 2 ? c : "#e4ded2", 3.5); }
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) ell(g, cx + s * 106, cy + 6 + k * 34, 20, 18, k % 2 ? c : "#e4ded2", 3.5); };
// traveller beanie with pom (hero)
HATS.pombeanie = (g, cx, cy, o) => { HATS.beanie(g, cx, cy, o); };
// headset (rival / ops)
HATS.cap2 = (g, cx, cy, o) => HATS.cap(g, cx, cy, o);

// airline uniform blazer with scarf + wing pin (gate agent)
OUTFIT.airline = (g, b, o) => { const c = o.top ?? "#1f3a6b"; OUTFIT.suit(g, b, { ...o, top: c, shirt: "#f6f3ee" });
  P(g, [[b.cx - 26, b.y0 - 4], [b.cx + 26, b.y0 - 4], [b.cx + 6, b.y0 + 30], [b.cx + 22, b.y0 + 66], [b.cx + 4, b.y0 + 70], [b.cx - 4, b.y0 + 34]]); fillLine(g, o.scarf ?? "#d23a3a", 3);
  P(g, [[b.cx - 52, b.y0 + 40], [b.cx - 26, b.y0 + 36], [b.cx - 30, b.y0 + 46], [b.cx - 50, b.y0 + 48]]); fillLine(g, "#e5c158", 2.2);
  P(g, [[b.cx + 22, b.y0 + 92], [b.cx + 56, b.y0 + 92], [b.cx + 56, b.y0 + 108], [b.cx + 22, b.y0 + 108]]); fillLine(g, "#f6f1e6", 2.2);
  g.fillStyle = mulc(c, 0.7); g.fillRect(b.x0 - 20, b.y1 - 40, b.w + 40, 70); line(g, [[b.x0 - 20, b.y1 - 40], [b.x1 + 20, b.y1 - 40]], 3); };
// black judge robe with white jabot
OUTFIT.robe = (g, b, o) => { g.fillStyle = "#23202a"; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40);
  for (let i = -2; i <= 2; i++) line(g, [[b.cx + i * 26, b.y0 + 60], [b.cx + i * 34, b.y1 + 10]], 2.4, "#3a3644");
  P(g, [[b.cx - 18, b.y0 - 4], [b.cx + 18, b.y0 - 4], [b.cx + 12, b.y0 + 44], [b.cx, b.y0 + 52], [b.cx - 12, b.y0 + 44]]); fillLine(g, "#f6f3ee", 3);
  line(g, [[b.cx - 8, b.y0 + 14], [b.cx + 8, b.y0 + 14]], 2, "#cfc6b2"); line(g, [[b.cx - 8, b.y0 + 28], [b.cx + 8, b.y0 + 28]], 2, "#cfc6b2"); };
// loud Hawaiian shirt (tourist extra)
OUTFIT.hawaii = (g, b, o) => { OUTFIT.tee(g, b, { ...o, top: o.top ?? "#2fb3c4" }); const r = [[-40, 30], [30, 50], [-20, 100], [40, 120], [-46, 150], [10, 160], [50, 70]];
  for (const [dx, dy] of r) { for (let k = 0; k < 5; k++) { const a = k * 1.2566; ell(g, b.cx + dx + Math.cos(a) * 9, b.y0 + dy + Math.sin(a) * 9, 7, 7, o.flower ?? "#ff7a59", 1.6); } ell(g, b.cx + dx, b.y0 + dy, 4, 4, "#ffe066", 1.2); }
  for (const s of [-1, 1]) { P(g, [[b.cx, b.y0 + 4], [b.cx + s * 34, b.y0 - 6], [b.cx + s * 22, b.y0 + 26]]); fillLine(g, mulc(o.top ?? "#2fb3c4", 0.85), 2.5); } };
// cosy cardigan (granny extra)
OUTFIT.cardigan = (g, b, o) => { const c = o.top ?? "#b8608a"; g.fillStyle = c; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40);
  P(g, [[b.cx - 20, b.y0 - 10], [b.cx + 20, b.y0 - 10], [b.cx + 6, b.y1 + 20], [b.cx - 6, b.y1 + 20]]); fillLine(g, o.shirt ?? "#f2e6c8", 3);
  for (const k of [60, 100, 140, 180]) ell(g, b.cx - 26, b.y0 + k, 5, 5, "#f2e6c8", 2.2);
  for (let i = 0; i < 6; i++) line(g, [[b.x0 - 20, b.y0 + 40 + i * 30], [b.cx - 30, b.y0 + 40 + i * 30]], 1.6, mulc(c, 0.82)); };
// exec: pinstripe three-piece with gold watch chain
OUTFIT.pinstripe = (g, b, o) => { OUTFIT.suit(g, b, { ...o, top: o.top ?? "#3e2a55", tie: o.tie ?? "#e5b532" });
  g.save(); g.globalAlpha = 0.35; for (let i = -6; i <= 6; i++) line(g, [[b.cx + i * 16, b.y0 - 20], [b.cx + i * 16, b.y1 + 20]], 1.4, "#cbb8e0"); g.restore();
  line(g, qc([b.cx - 40, b.y0 + 150], [b.cx - 10, b.y0 + 170], [b.cx + 30, b.y0 + 150]), 3, "#e5c158"); ell(g, b.cx + 32, b.y0 + 150, 6, 6, "#e5c158", 2); };

// props held on the card (2D only because they are part of the character)
PROPS.controller = (g, x, y) => { P(g, sup(x, y, 40, 22, 2.4, 2.4)); fillLine(g, "#3b3f52", 4, FC); ell(g, x - 18, y - 2, 7, 7, "#2b2f3d", 2.5); line(g, [[x - 26, y - 2], [x - 10, y - 2]], 4, "#9aa3b5"); line(g, [[x - 18, y - 10], [x - 18, y + 6]], 4, "#9aa3b5");
  ell(g, x + 14, y - 6, 5, 5, "#e84a4a", 2); ell(g, x + 24, y + 2, 5, 5, "#4ac46a", 2); ell(g, x + 6, y + 4, 5, 5, "#4a8be8", 2); };
PROPS.ticket = (g, x, y) => { P(g, [[x - 34, y - 18], [x + 34, y - 22], [x + 36, y + 16], [x - 32, y + 20]]); fillLine(g, "#fbf6e8", 3.5, FC); g.fillStyle = "#2f9e8f"; g.fillRect(x - 30, y - 16, 16, 32); line(g, [[x - 6, y - 8], [x + 26, y - 10]], 3, "#8a8a9a"); line(g, [[x - 6, y + 2], [x + 20, y]], 3, "#8a8a9a"); };
PROPS.gavel = (g, x, y) => { line(g, [[x, y], [x + 8, y - 70]], 11, FC); line(g, [[x, y], [x + 8, y - 70]], 6, "#8a5a32"); P(g, [[x - 22, y - 92], [x + 38, y - 86], [x + 36, y - 62], [x - 24, y - 68]]); fillLine(g, "#7a4a2a", 4, FC); };
PROPS.stamp = (g, x, y) => { line(g, [[x, y + 6], [x, y - 40]], 13, FC); line(g, [[x, y + 6], [x, y - 40]], 8, "#7a4a2a"); ell(g, x, y - 46, 16, 12, "#7a4a2a", 4); P(g, [[x - 26, y + 6], [x + 26, y + 6], [x + 26, y + 22], [x - 26, y + 22]]); fillLine(g, "#d23a3a", 4, FC); };
PROPS.tablet = (g, x, y) => { P(g, [[x - 30, y - 38], [x + 30, y - 38], [x + 30, y + 38], [x - 30, y + 38]]); fillLine(g, "#2b2f3d", 4, FC); P(g, [[x - 24, y - 32], [x + 24, y - 32], [x + 24, y + 30], [x - 24, y + 30]]); fillLine(g, "#8fd0f5", 0); line(g, [[x - 16, y - 18], [x + 14, y - 18]], 3, "#fff"); line(g, [[x - 16, y - 6], [x + 8, y - 6]], 3, "#fff"); };
PROPS.phone2 = (g, x, y) => { P(g, sup(x, y, 14, 26, 4, 4)); fillLine(g, "#22232b", 3.5); P(g, sup(x, y - 1, 10, 20, 4, 4)); fillLine(g, "#ffd36b", 0); line(g, [[x - 5, y - 8], [x + 5, y - 8]], 2.5, "#c0392b"); };
PROPS.backpackH = (g, x, y) => { P(g, sup(x, y + 30, 34, 42, 3, 3)); fillLine(g, "#c8463a", 4, FC); P(g, sup(x, y + 46, 24, 16, 3, 3)); fillLine(g, "#a8352c", 3, FC); line(g, qc([x - 16, y - 10], [x, y - 30], [x + 16, y - 10]), 6); };

export const CAST = {
  hero:   { name: "Theo (hero)", o: { outfit: "hoodie", top: "#2f9e8f", pants: "#33384a", hat: "beanie", hatCol: "#e8742c", backpack: "#c8463a", shoes: "#7a3a22" }, opts: { expr: "grin", R: "thumb" } },
  agent:  { name: "Marla (gate agent)", o: { outfit: "airline", top: "#1f3a6b", scarf: "#d23a3a", hairStyle: "bun", hair: "#5a2e1e", hat: "pillbox" }, opts: { expr: "stern", L: "hip", R: "point" } },
  exec:   { name: "Mr. Pryce (airline exec)", o: { outfit: "pinstripe", top: "#3e2a55", tie: "#e5b532", hairStyle: "bald", hair: "#d9d2c4", moustache: "#5b4636" }, opts: { expr: "smirk", R: "holdUp", propR: "cash" } },
  judge:  { name: "Judge Bramble", o: { outfit: "robe", hat: "wig" }, opts: { expr: "stern", R: "holdUp", propR: "gavel" } },
  pilot:  { name: "Captain Ruiz", o: { outfit: "pilot", hat: "pilot", beard: "#8a8478" }, opts: { expr: "smile", R: "wave" } },
  biz:    { name: "Briefcase guy", o: { outfit: "suit", top: "#56606e", tie: "#3a9ad9", hat: "fedora", hatCol: "#4d4a55", band: "#2a6db5" }, opts: { expr: "bored", R: "hold", propR: "briefcase" } },
  tourist:{ name: "Tourist", o: { outfit: "hawaii", top: "#2fb3c4", hat: "straw", pants: "#e3c48a" }, opts: { expr: "beam", L: "wave" } },
  granny: { name: "Granny", o: { outfit: "cardigan", top: "#b8608a", hairStyle: "bun", hair: "#d8d4cc", glasses: "round" }, opts: { expr: "smile", R: "hold", propR: "book" } },
  teen:   { name: "Phone teen", o: { outfit: "tee", top: "#f2b733", pants: "#3b5b9a", hairStyle: "curly", hair: "#2a1d18" }, opts: { expr: "bored", R: "hold", propR: "phone2" } },
  mom:    { name: "Mom traveller", o: { outfit: "dress", top: "#6a8f3a", hairStyle: "pigtails", hair: "#7a3e22" }, opts: { expr: "smile", L: "hip" } },
};
CAST.crew = { name: "Ramp marshaller", o: { outfit: "vest", top: "#5c6b7a", hat: "cap", hatCol: "#f6d34a" }, opts: { expr: "grin", L: "up", R: "up" } };
CAST.biz2 = { name: "Commuter", o: { outfit: "trench", top: "#c09257", hat: "bowler", hatCol: "#2a2428" }, opts: { expr: "stern", R: "hold", propR: "coffee" } };
CAST.biz3 = { name: "Banker", o: { outfit: "suit", top: "#2b3a52", tie: "#d23a3a", hairStyle: "hair", hair: "#3a2a22", glasses: "round" }, opts: { expr: "smirk", R: "holdUp", propR: "cash" } };
