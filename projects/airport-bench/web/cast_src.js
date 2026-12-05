// ---------- "Stuck at the Airport" cast additions (NEW for this video), same locked look: thick FC ink, soft shade, painted detail ----------
// Bundled after characters/rick.js + rick_ext.js by tools/build_toon.py, so rick.js helpers (P, ell, line, qc, sup, clip, softShade,
// inkRing, fillLine, mulc, FC, LINE, HATS, OUTFIT, PROPS, rick) are in scope. Helpers here are prefixed ab_ to avoid name clashes.

// hats: called at the head centre (FIT defaults to [0,1] for new hats). Keep every brim above y = -72 so the brows always show.
HATS.peakcap = (g, cx, cy, o) => { const c = o.hatCol ?? "#22305c"; g.save(); g.translate(cx, cy); g.rotate(-3 * D2R);
  const crown = [[-84, -74], [-104, -150], ...qc([-104, -150], [0, -168], [104, -150]), [84, -74]];
  softShade(g, crown, 0, -120, 105, c, mulc(c, 0.62)); clip(g, crown, () => { g.fillStyle = "#151a2c"; g.fillRect(-120, -100, 240, 28); g.fillStyle = "#e5c158"; g.fillRect(-120, -101, 240, 4); });
  inkRing(g, crown, 9, 0.3, Math.PI * 0.5, FC);
  P(g, [[0, -138], [16, -124], [10, -106], [-10, -106], [-16, -124]]); fillLine(g, "#e5c158", 3.5, FC); ell(g, 0, -122, 5, 5, "#c0392b", 2);
  const vis = [...qc([-72, -78], [0, -86], [72, -78]), ...qc([72, -78], [0, -60], [-72, -78])]; softShade(g, vis, 0, -72, 70, "#1b1e29", "#0b0c12"); inkRing(g, vis, 7, 0.3, Math.PI * 0.5, FC);
  line(g, qc([-40, -76], [0, -82], [40, -76]), 3, "#5a6080"); g.restore(); };
HATS.toque = (g, cx, cy, o) => { g.save(); g.translate(cx, cy);
  const puff = [[-78, -96], ...qc([-78, -96], [-140, -150], [-96, -206]), ...qc([-96, -206], [-70, -262], [-20, -236]), ...qc([-20, -236], [16, -282], [54, -238]), ...qc([54, -238], [118, -246], [104, -186]), ...qc([104, -186], [140, -140], [78, -96])];
  softShade(g, puff, 0, -170, 130, "#fbfaf6", "#cfcac0"); inkRing(g, puff, 9, 0.3, Math.PI * 0.5, FC);
  for (const dx of [-40, 0, 40]) line(g, qc([dx * 1.2, -104], [dx * 1.5, -150], [dx * 1.1, -196]), 3, "#d7d2c8");
  const band = [[-82, -74], [-80, -106], [80, -106], [82, -74]]; softShade(g, band, 0, -90, 80, "#f4f2ec", "#d4cfc4"); inkRing(g, band, 8, 0.3, Math.PI * 0.5, FC); g.restore(); };
HATS.beret = (g, cx, cy, o) => { const c = o.hatCol ?? "#7a1f2b"; g.save(); g.translate(cx + 6, cy); g.rotate(-11 * D2R);
  const b = sup(0, -100, 108, 34, 2, 2.4); softShade(g, b, -10, -110, 100, c, mulc(c, 0.6)); inkRing(g, b, 9, 0.3, Math.PI * 0.5, FC);
  line(g, qc([-80, -88], [0, -76], [86, -90]), 4, mulc(c, 0.7)); line(g, [[4, -134], [10, -150]], 7, FC); g.restore(); };
HATS.pillbox = (g, cx, cy, o) => { const c = o.hatCol ?? "#c0392b"; g.save(); g.translate(cx + 30, cy); g.rotate(12 * D2R);
  const s = [[-56, -84], [-52, -128], ...qc([-52, -128], [0, -138], [52, -128]), [56, -84], ...qc([56, -84], [0, -74], [-56, -84])];
  softShade(g, s, 0, -110, 60, c, mulc(c, 0.65)); clip(g, s, () => { g.fillStyle = "#e5c158"; g.fillRect(-70, -96, 140, 7); }); inkRing(g, s, 8, 0.3, Math.PI * 0.5, FC);
  ell(g, 0, -112, 8, 6, "#e5c158", 2.5); g.restore(); };
HATS.pressFedora = (g, cx, cy, o) => { g.save(); g.translate(cx, cy - 30); g.scale(0.9, 1); HATS.fedora(g, 0, 0, o); g.restore();
  g.save(); g.translate(cx + 34, cy - 104); g.rotate(-14 * D2R); P(g, [[-22, -15], [22, -15], [22, 15], [-22, 15]]); fillLine(g, "#fbf6e8", 3, FC);
  g.fillStyle = FC; g.font = "bold 13px sans-serif"; g.textAlign = "center"; g.fillText("PRESS", 0, 5); g.restore(); };
HATS.earmuffs = (g, cx, cy, o) => { line(g, qc([cx - 100, cy - 6], [cx, cy - 158], [cx + 100, cy - 6]), 13, FC); line(g, qc([cx - 100, cy - 6], [cx, cy - 158], [cx + 100, cy - 6]), 7, "#3b3f52");
  for (const s of [-1, 1]) ell(g, cx + s * 104, cy - 4, 22, 34, "#f08a24", 5); };
HATS.nursecap = (g, cx, cy, o) => { g.save(); g.translate(cx, cy); const s = [[-60, -78], [-50, -112], [50, -112], [60, -78], ...qc([60, -78], [0, -84], [-60, -78])];
  softShade(g, s, 0, -96, 60, "#ffffff", "#d9dde2"); inkRing(g, s, 7, 0.3, Math.PI * 0.5, FC);
  g.fillStyle = "#d8343c"; g.fillRect(-6, -108, 12, 26); g.fillRect(-13, -101, 26, 12); g.restore(); };
HATS.pomhat = (g, cx, cy, o) => { HATS.beanie(g, cx, cy - 26, o); };
HATS.sunhat = (g, cx, cy, o) => { const c = o.hatCol ?? "#f3d36b"; const br = sup(cx, cy - 76, 150, 24, 2, 2); softShade(g, br, cx, cy - 76, 150, c, mulc(c, 0.75)); P(g, br); fillLine(g, null);
  const cr = [[cx - 72, cy - 80], ...qc([cx - 72, cy - 80], [cx - 76, cy - 150], [cx, cy - 150]), ...qc([cx, cy - 150], [cx + 76, cy - 150], [cx + 72, cy - 80])];
  softShade(g, cr, cx, cy - 110, 80, c, mulc(c, 0.75)); clip(g, cr, () => { g.fillStyle = o.band ?? "#e0567a"; g.fillRect(cx - 90, cy - 104, 180, 20); }); P(g, cr); fillLine(g, null); };

// outfits painted on the pill body. b = {cx, x0, x1, y0, y1, w, h}
OUTFIT.heroBlazer = (g, b, o) => { OUTFIT.suit(g, b, { ...o, top: o.top ?? "#2b84a8", shirt: "#f6f3ee", tie: o.tie ?? "#c8323a" });
  P(g, [[b.cx - 52, b.y0 + 54], [b.cx - 30, b.y0 + 50], [b.cx - 28, b.y0 + 62], [b.cx - 50, b.y0 + 66]]); fillLine(g, "#f2c14e", 2.5, FC);
  for (const s of [-1, 1]) { P(g, [[b.cx + s * 24, b.y0 + 150], [b.cx + s * 58, b.y0 + 150], [b.cx + s * 58, b.y0 + 162], [b.cx + s * 24, b.y0 + 162]]); fillLine(g, mulc(o.top ?? "#2b84a8", 0.82), 2.5, FC); }
  if (o.faded) { g.fillStyle = "rgba(255,250,235,0.16)"; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40); for (const [x, y] of [[-30, 120], [24, 176], [-40, 196]]) { P(g, [[b.cx + x - 9, b.y0 + y - 7], [b.cx + x + 9, b.y0 + y - 8], [b.cx + x + 10, b.y0 + y + 8], [b.cx + x - 8, b.y0 + y + 9]]); fillLine(g, "#8a6a4a", 2, FC); } } };
OUTFIT.border = (g, b, o) => { OUTFIT.suit(g, b, { ...o, top: "#24305a", shirt: "#a9c8ea", tie: "#141a33" });
  for (const s of [-1, 1]) { P(g, [[b.cx + s * 36, b.y0 - 4], [b.cx + s * 72, b.y0 + 4], [b.cx + s * 70, b.y0 + 18], [b.cx + s * 36, b.y0 + 10]]); fillLine(g, "#a9c8ea", 2.5, FC); }
  P(g, [[b.cx + 26, b.y0 + 44], [b.cx + 50, b.y0 + 44], [b.cx + 50, b.y0 + 66], [b.cx + 38, b.y0 + 76], [b.cx + 26, b.y0 + 66]]); fillLine(g, "#e5c158", 2.5, FC);
  g.fillStyle = "#151a2c"; g.fillRect(b.x0 - 20, b.y0 + 168, b.w + 40, 18); line(g, [[b.x0 - 20, b.y0 + 168], [b.x1 + 20, b.y0 + 168]], 2.5); line(g, [[b.x0 - 20, b.y0 + 186], [b.x1 + 20, b.y0 + 186]], 2.5);
  P(g, [[b.cx - 12, b.y0 + 170], [b.cx + 12, b.y0 + 170], [b.cx + 12, b.y0 + 184], [b.cx - 12, b.y0 + 184]]); fillLine(g, "#c9ced6", 2.5, FC);
  for (const s of [-1, 1]) { g.fillStyle = "#1f3f8a"; g.fillRect(b.cx + s * 50 - 5, b.y0 + 90, 4, 12); g.fillStyle = "#f4f2ee"; g.fillRect(b.cx + s * 50 - 1, b.y0 + 90, 4, 12); g.fillStyle = "#c8323a"; g.fillRect(b.cx + s * 50 + 3, b.y0 + 90, 4, 12); } };
OUTFIT.pharmacist = (g, b, o) => { OUTFIT.lab(g, b, { ...o, shirt: o.shirt ?? "#7fc9a4" });
  P(g, [[b.cx - 52, b.y0 + 50], [b.cx - 26, b.y0 + 50], [b.cx - 26, b.y0 + 76], [b.cx - 52, b.y0 + 76]]); fillLine(g, "#ffffff", 2, FC);
  g.fillStyle = "#1fa35a"; g.fillRect(b.cx - 43, b.y0 + 53, 8, 20); g.fillRect(b.cx - 49, b.y0 + 59, 20, 8); };
OUTFIT.cook = (g, b, o) => { g.fillStyle = "#fbfaf6"; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40);
  P(g, [[b.cx - 34, b.y0 - 6], [b.cx + 34, b.y0 - 6], [b.cx + 20, b.y0 + 26], [b.cx - 20, b.y0 + 26]]); fillLine(g, "#d8343c", 3, FC);
  line(g, [[b.cx + 4, b.y0 + 26], [b.cx + 4, b.y0 + 120]], 2.5, "#c9c4ba"); for (const s of [-1, 1]) for (const k of [40, 70, 100]) ell(g, b.cx + 4 + s * 22, b.y0 + k, 4.5, 4.5, "#c9c4ba", 2);
  P(g, [[b.cx - 60, b.y0 + 124], [b.cx + 60, b.y0 + 124], [b.cx + 70, b.y1 + 20], [b.cx - 70, b.y1 + 20]]); g.save(); g.clip(); g.fillStyle = "#ffffff"; g.fillRect(b.x0 - 20, b.y0 + 120, b.w + 40, 140);
  for (let i = -6; i <= 6; i++) { g.fillStyle = "#3b6fb5"; g.fillRect(b.cx + i * 16, b.y0 + 120, 7, 140); } g.restore(); P(g, [[b.cx - 60, b.y0 + 124], [b.cx + 60, b.y0 + 124], [b.cx + 70, b.y1 + 20], [b.cx - 70, b.y1 + 20]]); fillLine(g, null, 3, FC); };
OUTFIT.stripes = (g, b, o) => { g.fillStyle = "#f4f2ee"; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40); for (let y = b.y0 - 10; y < b.y1 - 40; y += 30) { g.fillStyle = "#24222a"; g.fillRect(b.x0 - 20, y, b.w + 40, 15); }
  g.fillStyle = "#2f3140"; g.fillRect(b.x0 - 20, b.y1 - 46, b.w + 40, 80); line(g, [[b.x0 - 20, b.y1 - 46], [b.x1 + 20, b.y1 - 46]], 3); };
OUTFIT.paramedic = (g, b, o) => { const c = "#2f7d4f"; g.fillStyle = c; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40);
  for (const y of [b.y0 + 110, b.y0 + 150]) { g.fillStyle = "#f3e04a"; g.fillRect(b.x0 - 20, y, b.w + 40, 12); g.fillStyle = "#e8eef0"; g.fillRect(b.x0 - 20, y + 4, b.w + 40, 4); line(g, [[b.x0 - 20, y], [b.x1 + 20, y]], 2); line(g, [[b.x0 - 20, y + 12], [b.x1 + 20, y + 12]], 2); }
  line(g, [[b.cx, b.y0 - 10], [b.cx, b.y0 + 104]], 3, mulc(c, 0.7)); P(g, [[b.cx + 18, b.y0 + 40], [b.cx + 50, b.y0 + 40], [b.cx + 50, b.y0 + 72], [b.cx + 18, b.y0 + 72]]); fillLine(g, "#ffffff", 2.5, FC);
  g.fillStyle = "#d8343c"; g.fillRect(b.cx + 30, b.y0 + 44, 8, 24); g.fillRect(b.cx + 22, b.y0 + 52, 24, 8); };
OUTFIT.scrubs = (g, b, o) => { const c = o.top ?? "#7cb8de"; g.fillStyle = c; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40); P(g, [[b.cx - 30, b.y0 - 8], [b.cx + 30, b.y0 - 8], [b.cx, b.y0 + 40]]); fillLine(g, mulc(c, 0.8), 3, FC);
  P(g, [[b.cx + 16, b.y0 + 70], [b.cx + 50, b.y0 + 70], [b.cx + 50, b.y0 + 104], [b.cx + 16, b.y0 + 104]]); fillLine(g, mulc(c, 0.9), 2.5, FC); line(g, [[b.cx + 26, b.y0 + 62], [b.cx + 26, b.y0 + 84]], 4, "#2e3d63"); };
OUTFIT.turtleneck = (g, b, o) => { const c = o.top ?? "#2a2730"; g.fillStyle = c; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40); P(g, sup(b.cx, b.y0 + 6, 46, 18, 2, 2)); fillLine(g, mulc(c, 1.25), 3, FC);
  for (let i = 0; i < 4; i++) line(g, [[b.cx - 30, b.y0 + 2 + i * 6], [b.cx + 30, b.y0 + 2 + i * 6]], 1.6, mulc(c, 1.5));
  if (o.scarf) { P(g, [[b.cx - 46, b.y0 + 4], [b.cx + 46, b.y0 + 4], [b.cx + 40, b.y0 + 26], [b.cx - 40, b.y0 + 26]]); fillLine(g, o.scarf, 3, FC); P(g, [[b.cx + 10, b.y0 + 20], [b.cx + 34, b.y0 + 20], [b.cx + 38, b.y0 + 110], [b.cx + 16, b.y0 + 104]]); fillLine(g, o.scarf, 3, FC); } };
OUTFIT.hawaii = (g, b, o) => { const c = o.top ?? "#f08a24"; g.fillStyle = c; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40);
  const r = (k) => (Math.sin(k * 91.7) * 43758.5) % 1; for (let i = 0; i < 16; i++) { const x = b.x0 + Math.abs(r(i)) * b.w, y = b.y0 + Math.abs(r(i + 40)) * (b.h - 50); for (let k = 0; k < 5; k++) ell(g, x + 9 * Math.cos(k * 1.256), y + 9 * Math.sin(k * 1.256), 6, 6, o.print ?? "#fbe7a6", 0); ell(g, x, y, 4, 4, "#d8343c", 0); }
  for (const s of [-1, 1]) { P(g, [[b.cx, b.y0 + 6], [b.cx + s * 36, b.y0 - 6], [b.cx + s * 26, b.y0 + 28]]); fillLine(g, mulc(c, 1.1), 2.5, FC); }
  g.fillStyle = o.pants ?? "#e9dcc0"; g.fillRect(b.x0 - 20, b.y1 - 46, b.w + 40, 80); line(g, [[b.x0 - 20, b.y1 - 46], [b.x1 + 20, b.y1 - 46]], 3); };
OUTFIT.airline = (g, b, o) => { OUTFIT.suit(g, b, { ...o, top: o.top ?? "#c0392b", shirt: "#ffffff" });
  P(g, [[b.cx - 30, b.y0 + 2], [b.cx + 30, b.y0 + 2], [b.cx + 10, b.y0 + 30], [b.cx + 26, b.y0 + 58], [b.cx + 4, b.y0 + 46], [b.cx - 14, b.y0 + 58], [b.cx - 6, b.y0 + 30]]); fillLine(g, o.scarf ?? "#f2c14e", 3, FC);
  P(g, [[b.cx + 24, b.y0 + 70], [b.cx + 56, b.y0 + 66], [b.cx + 40, b.y0 + 78]]); fillLine(g, "#e5c158", 2, FC); };
OUTFIT.hivisY = (g, b, o) => { g.fillStyle = o.top ?? "#30364a"; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40); for (const s of [-1, 1]) { P(g, [[b.cx + s * 12, b.y0 - 20], [b.cx + s * 90, b.y0 - 20], [b.cx + s * 90, b.y1 + 20], [b.cx + s * 10, b.y1 + 20]]); fillLine(g, "#d8ef3a", 3, FC); }
  for (const y of [b.y0 + 96, b.y0 + 140]) { g.fillStyle = "#eef3f5"; g.fillRect(b.x0 - 20, y, b.w + 40, 12); line(g, [[b.x0 - 20, y], [b.x1 + 20, y]], 2); line(g, [[b.x0 - 20, y + 12], [b.x1 + 20, y + 12]], 2); } };
OUTFIT.postman = (g, b, o) => { OUTFIT.school(g, b, { ...o, top: "#3d63b0", pants: "#24305a" }); line(g, [[b.cx - 56, b.y0 + 2], [b.cx + 50, b.y0 + 150]], 12, FC); line(g, [[b.cx - 56, b.y0 + 2], [b.cx + 50, b.y0 + 150]], 7, "#8a5a32");
  P(g, [[b.cx + 30, b.y0 + 40], [b.cx + 56, b.y0 + 40], [b.cx + 56, b.y0 + 58], [b.cx + 30, b.y0 + 58]]); fillLine(g, "#f2c14e", 2.5, FC); };
OUTFIT.cardigan = (g, b, o) => { const c = o.top ?? "#9b5fa8"; g.fillStyle = c; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40); P(g, [[b.cx - 18, b.y0 - 10], [b.cx + 18, b.y0 - 10], [b.cx + 6, b.y1 + 20], [b.cx - 6, b.y1 + 20]]); fillLine(g, o.shirt ?? "#f6efe0", 3, FC);
  for (const k of [40, 80, 120, 160]) ell(g, b.cx - 12, b.y0 + k, 4.5, 4.5, "#f2c14e", 2); for (let i = 0; i < 8; i++) line(g, [[b.x0, b.y0 + 30 + i * 22], [b.cx - 20, b.y0 + 30 + i * 22]], 1.6, mulc(c, 0.8)); };
OUTFIT.coat = (g, b, o) => { const c = o.top ?? "#8a3b3b"; OUTFIT.suit(g, b, { ...o, top: c, shirt: o.shirt ?? "#e8dcc8" }); g.fillStyle = mulc(c, 0.8); g.fillRect(b.x0 - 20, b.y0 + 140, b.w + 40, 10); line(g, [[b.x0 - 20, b.y0 + 140], [b.x1 + 20, b.y0 + 140]], 2.5); line(g, [[b.x0 - 20, b.y0 + 150], [b.x1 + 20, b.y0 + 150]], 2.5); };

// props in hand (drawn under the hand dot; hand point = (x, y))
PROPS.mic = (g, x, y) => { line(g, [[x, y + 6], [x + 6, y - 40]], 12, FC); line(g, [[x, y + 6], [x + 6, y - 40]], 7, "#2e3036"); P(g, [[x - 12, y - 30], [x + 22, y - 32], [x + 22, y - 12], [x - 12, y - 10]]); fillLine(g, "#d8343c", 3, FC);
  g.fillStyle = "#fff"; g.font = "bold 12px sans-serif"; g.fillText("TV", x - 4, y - 16); ell(g, x + 7, y - 52, 15, 15, "#9aa3ad", 3.5); for (let i = -1; i <= 1; i++) line(g, [[x - 4, y - 52 + i * 6], [x + 18, y - 52 + i * 6]], 1.4, "#6b737c"); };
PROPS.camera = (g, x, y) => { P(g, [[x - 34, y - 30], [x + 30, y - 30], [x + 30, y + 10], [x - 34, y + 10]]); fillLine(g, "#2e3036", 3.5, FC); P(g, [[x - 26, y - 42], [x - 6, y - 42], [x - 6, y - 30], [x - 26, y - 30]]); fillLine(g, "#cfd5dc", 3, FC);
  ell(g, x, y - 10, 15, 15, "#4b5260", 3.5); ell(g, x, y - 10, 8, 8, "#8fd0f5", 2.5); ell(g, x + 20, y - 22, 4, 4, "#f2c14e", 0); };
PROPS.megaphone = (g, x, y) => { P(g, [[x - 4, y - 14], [x + 54, y - 40], [x + 62, y + 14], [x + 2, y + 6]]); fillLine(g, "#f2f0ea", 3.5, FC); ell(g, x + 58, y - 13, 8, 27, "#d8343c", 3.5); line(g, [[x + 4, y], [x + 6, y + 22]], 8, FC); };
PROPS.ticket = (g, x, y) => { g.save(); g.translate(x + 6, y - 18); g.rotate(-0.25); P(g, [[-30, -16], [30, -16], [30, 16], [-30, 16]]); fillLine(g, "#ffffff", 3, FC); g.fillStyle = "#3d63b0"; g.fillRect(-28, -14, 56, 9);
  line(g, [[10, -6], [10, 14]], 1.5, "#8a8a9a"); for (let i = 0; i < 3; i++) line(g, [[-24, 2 + i * 5], [4, 2 + i * 5]], 1.6, "#8a8a9a"); for (let i = 0; i < 5; i++) line(g, [[14 + i * 3, 2], [14 + i * 3, 12]], 1.4, FC); g.restore(); };
PROPS.diary = (g, x, y) => { g.save(); g.translate(x + 2, y - 10); g.rotate(-0.15); P(g, [[-34, -22], [0, -18], [34, -22], [34, 22], [0, 26], [-34, 22]]); fillLine(g, "#f8f1dc", 3, FC); line(g, [[0, -18], [0, 26]], 2.5, "#7a4a2a");
  for (let i = 0; i < 4; i++) { line(g, [[-28, -10 + i * 8], [-6, -8 + i * 8]], 1.4, "#3d63b0"); line(g, [[6, -8 + i * 8], [28, -10 + i * 8]], 1.4, "#3d63b0"); } g.restore(); };
PROPS.pen = (g, x, y) => { line(g, [[x - 6, y + 10], [x + 14, y - 24]], 8, FC); line(g, [[x - 6, y + 10], [x + 14, y - 24]], 4, "#3d63b0"); };
PROPS.newspaper = (g, x, y) => { g.save(); g.translate(x, y - 6); g.rotate(-0.1); P(g, [[-30, -40], [30, -40], [30, 40], [-30, 40]]); fillLine(g, "#f4efe2", 3, FC); g.fillStyle = FC; g.fillRect(-24, -34, 48, 9);
  for (let i = 0; i < 7; i++) line(g, [[-24, -16 + i * 7], [i % 3 === 2 ? 4 : 24, -16 + i * 7]], 1.6, "#8a8a9a"); P(g, [[4, -18], [24, -18], [24, 2], [4, 2]]); fillLine(g, "#b9c2cf", 1.5, FC); g.restore(); };
PROPS.handcuffs = (g, x, y) => { ell(g, x - 10, y + 16, 12, 12, null, 5); ell(g, x + 14, y + 22, 12, 12, null, 5); g.strokeStyle = "#c9ced6"; g.lineWidth = 2; g.beginPath(); g.ellipse(x - 10, y + 16, 12, 12, 0, 0, 7); g.stroke(); g.beginPath(); g.ellipse(x + 14, y + 22, 12, 12, 0, 0, 7); g.stroke(); line(g, [[x - 2, y + 6], [x + 6, y + 10]], 3, "#9aa3ad"); };
PROPS.batons = (g, x, y) => { line(g, [[x, y + 8], [x + 8, y - 70]], 16, FC); line(g, [[x, y + 8], [x + 8, y - 70]], 10, "#f08a24"); line(g, [[x + 4, y - 30], [x + 8, y - 70]], 6, "#ffd28a"); };
PROPS.moneybag = (g, x, y) => { const s = [[x - 6, y - 10], ...qc([x - 6, y - 10], [x - 46, y + 10], [x - 34, y + 50]), ...qc([x - 34, y + 50], [x + 4, y + 66], [x + 42, y + 50]), ...qc([x + 42, y + 50], [x + 52, y + 10], [x + 8, y - 10])];
  softShade(g, s, x, y + 30, 50, "#d9b878", "#a8844a"); inkRing(g, s, 6, 0.3, Math.PI * 0.5, FC); g.fillStyle = "#2f7d4f"; g.font = "bold 38px sans-serif"; g.textAlign = "center"; g.fillText("$", x + 3, y + 46); g.textAlign = "left"; line(g, [[x - 10, y - 6], [x + 12, y - 6]], 6, "#7a4a2a"); };
PROPS.cane = (g, x, y) => { line(g, [[x, y], [x + 4, y + 230]], 11, FC); line(g, [[x, y], [x + 4, y + 230]], 6, "#8a5a32"); line(g, qc([x, y], [x - 4, y - 26], [x - 26, y - 18]), 11, FC); line(g, qc([x, y], [x - 4, y - 26], [x - 26, y - 18]), 6, "#8a5a32"); };
PROPS.mop = (g, x, y) => { line(g, [[x, y - 120], [x + 6, y + 190]], 9, FC); line(g, [[x, y - 120], [x + 6, y + 190]], 5, "#c9a26a"); for (let i = -4; i <= 4; i++) line(g, [[x + 6, y + 186], [x + 6 + i * 7, y + 226]], 5, "#e8e0cc"); };
PROPS.flowers = (g, x, y) => { for (let i = 0; i < 3; i++) line(g, [[x, y + 10], [x - 14 + i * 14, y - 36]], 4, "#3f8f3f"); for (let i = 0; i < 3; i++) ell(g, x - 14 + i * 14, y - 42, 10, 10, ["#e0567a", "#f2c14e", "#9b5fa8"][i], 3); };

// ---- extra overlays the locked renderer has no option for (long beard gag, thief mask, thermometer, cobweb, sweat) ----
const ab_geo = (o, pose) => { const kid = !!o.kid, BH = kid ? 170 : 225, LL = kid ? 175 : 255; const bodyBot = pose === "sit" ? 0 : -LL, bodyTop = bodyBot - BH; return { hcy: bodyTop - 62, bodyTop, bodyBot }; };
export const castDraw = (g, o, opts = {}) => {
  rick(g, o, opts);
  const { hcy } = ab_geo(o, opts.pose), q = opts.squash || 0;
  g.save(); if (q) g.scale(1 + q, 1 - q);
  if (opts.headTilt) { g.translate(0, hcy + 90); g.rotate(opts.headTilt * D2R); g.translate(0, -(hcy + 90)); }
  if (o.longBeard) { const L = o.longBeard, c = o.beard ?? "#f2efe8", top = hcy + 96;
    const bp = [[-62, top], ...qc([-62, top], [-96, top + 120 * L], [-40, top + 230 * L]), ...qc([-40, top + 230 * L], [-14, top + 250 * L], [0, top + 300 * L]), ...qc([0, top + 300 * L], [16, top + 250 * L], [44, top + 230 * L]), ...qc([44, top + 230 * L], [98, top + 120 * L], [62, top])];
    softShade(g, bp, 0, top + 120 * L, 110, c, mulc(c, 0.8)); inkRing(g, bp, 8, 0.3, Math.PI * 0.5, FC);
    for (const dx of [-34, -12, 12, 34]) line(g, qc([dx, top + 30], [dx * 1.2, top + 140 * L], [dx * 0.6, top + 240 * L]), 3, mulc(c, 0.76)); }
  if (o.mask) { const y = hcy - 10; g.beginPath(); g.moveTo(-104, y - 20); g.quadraticCurveTo(0, y - 34, 104, y - 20); g.lineTo(104, y + 12); g.quadraticCurveTo(0, y + 2, -104, y + 12); g.closePath();
    for (const s of [-1, 1]) { g.moveTo(s * 32 + 20, y); g.ellipse(s * 32, y, 20, 15, 0, 0, Math.PI * 2); }
    g.fillStyle = "#1c1a22"; g.fill("evenodd"); for (const s of [-1, 1]) line(g, [[s * 104, y - 4], [s * 124, y + 8]], 7, "#1c1a22"); }
  if (o.thermo) { line(g, [[22, hcy + 40], [70, hcy + 58]], 9, FC); line(g, [[22, hcy + 40], [70, hcy + 58]], 4.5, "#f4f6f8"); ell(g, 72, hcy + 59, 6, 6, "#d8343c", 2.5); }
  if (o.web) { g.save(); g.globalAlpha = 0.85; for (let i = 0; i < 6; i++) { const a = -Math.PI * (0.1 + 0.8 * i / 5); line(g, [[44, hcy - 92], [44 + Math.cos(a) * 70, hcy - 92 + Math.sin(a) * 70]], 1.8, "#f4f4f4"); }
    for (let k = 1; k <= 3; k++) { const pts = []; for (let i = 0; i < 6; i++) { const a = -Math.PI * (0.1 + 0.8 * i / 5); pts.push([44 + Math.cos(a) * 22 * k, hcy - 92 + Math.sin(a) * 22 * k]); } line(g, pts, 1.6, "#f4f4f4"); } g.restore(); }
  if (o.sweat2) { for (const [x, y] of [[-70, hcy - 50], [76, hcy - 34]]) { P(g, [[x, y - 14], [x - 8, y + 2], [x, y + 9], [x + 8, y + 2]]); fillLine(g, "#8fd0f5", 3, FC); } }
  g.restore();
};

// ---------- the cast (for the design sheet; story.js builds the same objects) ----------
export const HERO = (age = 0) => {
  const hair = ["#2a1f1a", "#2a1f1a", "#7d7670", "#e9e5dd"][age];
  const o = { outfit: "heroBlazer", top: age >= 3 ? "#3f8aa6" : "#2b84a8", faded: age >= 3, hair, hairStyle: "hair", shoes: "#5a3524" };
  if (age >= 1) o.moustache = hair;
  if (age >= 3) { o.beard = "#f2efe8"; o.moustache = "#f2efe8"; }
  return o;
};
export const CAST = {
  hero0: { o: HERO(0), opts: { expr: "smile", propR: "briefcase", R: "hold" }, label: "you, 1988" },
  hero1: { o: HERO(1), opts: { expr: "smugsmile", pose: "stand", R: "hold", propR: "diary" }, label: "you, routine" },
  hero2: { o: HERO(2), opts: { expr: "grin", R: "wave" }, label: "you, famous" },
  hero3: { o: HERO(3), opts: { expr: "smile", R: "hold", propR: "cane" }, label: "you, 2022" },
  heroGag: { o: { ...HERO(0), beard: "#f2efe8", longBeard: 1.0, web: true }, opts: { expr: "bored" }, label: "18 years gag" },
  chief: { o: { outfit: "border", hat: "peakcap", moustache: "#8a8580", shoes: "#1a1a22" }, opts: { expr: "stern", L: "hip", R: "point" }, label: "chief officer" },
  rookie: { o: { outfit: "border", hat: "peakcap", glasses: "round", shoes: "#1a1a22" }, opts: { expr: "nervous", R: "holdUp", propR: "handcuffs" }, label: "rookie officer" },
  pharma: { o: { outfit: "pharmacist", hairStyle: "bun", hair: "#8a3b24", glasses: "round", shoes: "#3b3f52" }, opts: { expr: "smile", R: "hold", propR: "newspaper" }, label: "pharmacist" },
  cook: { o: { outfit: "cook", hat: "toque", moustache: "#2a1f1a", shoes: "#24222a" }, opts: { expr: "beam", R: "thumb" }, label: "food counter guy" },
  reporter: { o: { outfit: "trench", top: "#b08a5a", hat: "pressFedora", hatCol: "#4a4552", tie: "#7c2630", shoes: "#3b2a22" }, opts: { expr: "grin", R: "point", propR: "mic" }, label: "journalist" },
  photog: { o: { outfit: "hivisY", top: "#5f7d3a", hat: "cap", hatCol: "#3b5b9a", shoes: "#3b2a22" }, opts: { expr: "think", R: "hold", propR: "camera" }, label: "photographer" },
  producer: { o: { outfit: "suit", top: "#6b3c8f", shirt: "#f2c14e", glasses: "aviator", hairStyle: "bald", hair: "#2a1f1a", shoes: "#1a1a22" }, opts: { expr: "smirk", R: "hold", propR: "moneybag" }, label: "producer" },
  director: { o: { outfit: "turtleneck", scarf: "#d8343c", hat: "beret", goatee: "#2a1f1a", shoes: "#1a1a22" }, opts: { expr: "grin", R: "holdUp", propR: "megaphone" }, label: "director" },
  actor: { o: { outfit: "heroBlazer", top: "#e5b83a", hair: "#3a2a22", hairStyle: "hair", moustache: "#3a2a22", shoes: "#5a3524" }, opts: { expr: "beam", R: "wave" }, label: "movie actor" },
  thief: { o: { outfit: "stripes", hat: "beanie", hatCol: "#2a2730", mask: true, shoes: "#1a1a22" }, opts: { expr: "smirk", L: "hold", propL: "envelope" }, label: "thief" },
  medic: { o: { outfit: "paramedic", hat: "cap", hatCol: "#2f7d4f", shoes: "#1a1a22" }, opts: { expr: "stern", L: "hip" }, label: "paramedic" },
  nurse: { o: { outfit: "scrubs", hat: "nursecap", hairStyle: "pigtails", hair: "#c9a050", shoes: "#f4f6f8" }, opts: { expr: "smile", R: "hold", propR: "clipboard" }, label: "nurse" },
  postman: { o: { outfit: "postman", hat: "cap", hatCol: "#3d63b0", moustache: "#5a3b2a", shoes: "#1a1a22" }, opts: { expr: "grin", R: "wave" }, label: "postman" },
  marshal: { o: { outfit: "hivisY", top: "#30364a", hat: "earmuffs", hairStyle: "spiky", hair: "#c98a3a", shoes: "#1a1a22" }, opts: { expr: "grin", L: "up", R: "up", propL: "batons", propR: "batons" }, label: "ground marshal" },
  agent: { o: { outfit: "airline", top: "#1f7a7a", scarf: "#f2c14e", hat: "pillbox", hatCol: "#1f7a7a", hairStyle: "bun", hair: "#2b211c", shoes: "#1a1a22" }, opts: { expr: "smugsmile", R: "wave" }, label: "check-in agent" },
  cleaner: { o: { outfit: "overalls", top: "#8a96a8", pants: "#4f5d73", hat: "cap", hatCol: "#f2c14e", shoes: "#1a1a22" }, opts: { expr: "bored", R: "hold", propR: "mop" }, label: "cleaner" },
  tourist: { o: { outfit: "hawaii", top: "#f08a24", hat: "sunhat", hatCol: "#f3d36b", glasses: "aviator", shoes: "#c0392b" }, opts: { expr: "beam", R: "hold", propR: "camera" }, label: "traveller" },
  granny: { o: { outfit: "cardigan", top: "#9b5fa8", hairStyle: "curly", hair: "#e9e5dd", glasses: "round", shoes: "#5a3524" }, opts: { expr: "smile", R: "hold", propR: "ticket" }, label: "traveller" },
  kid: { o: { kid: true, outfit: "school", top: "#f2c14e", pants: "#3b5b9a", hat: "pomhat", hatCol: "#d8343c", backpack: "#3f8f6f", shoes: "#d8343c" }, opts: { expr: "grin", R: "point" }, label: "traveller kid" },
};
