// ---------- "The Train That Ran For One Passenger": new cast pieces, same locked look (thick FC ink, soft shade, painted detail) ----------
// Everything here is appended into toon.js after rick.js + rick_ext.js, so OUTFIT/HATS/PROPS/helpers are in scope.

// sailor school uniform (navy, white-striped collar, red bow, pleated skirt)
OUTFIT.sailor = (g, b, o) => {
  const c = o.top ?? "#26335c", sk = o.skirt ?? mulc(c, 0.92);
  g.fillStyle = c; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40);
  // big square collar
  P(g, [[b.x0 - 20, b.y0 - 20], [b.x1 + 20, b.y0 - 20], [b.x1 + 20, b.y0 + 34], [b.cx + 6, b.y0 + 84], [b.cx - 6, b.y0 + 84], [b.x0 - 20, b.y0 + 34]]); fillLine(g, mulc(c, 0.86), 3);
  for (const k of [10, 20]) line(g, [[b.x0 - 20, b.y0 + 34 - k], [b.cx - 6, b.y0 + 84 - k * 1.2], [b.cx + 6, b.y0 + 84 - k * 1.2], [b.x1 + 20, b.y0 + 34 - k]], 3, "#f4f1ea");
  // bow
  const bc = o.bow ?? "#d8323a";
  for (const s of [-1, 1]) { P(g, [[b.cx, b.y0 + 84], [b.cx + s * 34, b.y0 + 70], [b.cx + s * 30, b.y0 + 102]]); fillLine(g, bc, 3); }
  P(g, [[b.cx - 6, b.y0 + 90], [b.cx - 16, b.y0 + 132], [b.cx - 2, b.y0 + 124]]); fillLine(g, bc, 3);
  P(g, [[b.cx + 6, b.y0 + 90], [b.cx + 18, b.y0 + 128], [b.cx + 2, b.y0 + 122]]); fillLine(g, bc, 3);
  ell(g, b.cx, b.y0 + 86, 9, 9, mulc(bc, 0.85), 3);
  // pleated skirt
  g.fillStyle = sk; g.fillRect(b.x0 - 20, b.y1 - 64, b.w + 40, 90); line(g, [[b.x0 - 20, b.y1 - 64], [b.x1 + 20, b.y1 - 64]], 3);
  for (let i = -3; i <= 3; i++) line(g, [[b.cx + i * 20, b.y1 - 60], [b.cx + i * 26, b.y1 + 10]], 2.2, mulc(sk, 0.7));
  if (o.scarf) { // red knit scarf
    const sc = o.scarf; P(g, sup(b.cx, b.y0 + 6, b.w / 2 + 14, 24, 2, 2)); fillLine(g, sc, 3);
    for (let i = -4; i <= 4; i++) line(g, [[b.cx + i * 14, b.y0 - 10], [b.cx + i * 14, b.y0 + 24]], 1.8, mulc(sc, 0.78));
    P(g, [[b.cx + 18, b.y0 + 20], [b.cx + 46, b.y0 + 20], [b.cx + 50, b.y0 + 112], [b.cx + 22, b.y0 + 110]]); fillLine(g, sc, 3);
    for (const y of [96, 104]) line(g, [[b.cx + 24, b.y0 + y], [b.cx + 49, b.y0 + y]], 2, mulc(sc, 0.7));
  }
};
// boys' gakuran (black high collar, gold buttons)
OUTFIT.gakuran = (g, b, o) => {
  const c = o.top ?? "#1f2230"; g.fillStyle = c; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40);
  P(g, sup(b.cx, b.y0 + 2, 40, 16, 2, 2)); fillLine(g, mulc(c, 1.4), 3);
  line(g, [[b.cx, b.y0 + 16], [b.cx, b.y1]], 3, mulc(c, 0.6));
  for (const k of [40, 80, 120, 160]) ell(g, b.cx + 10, b.y0 + k, 6, 6, "#e5c158", 2.5);
  for (const s of [-1, 1]) line(g, [[b.cx + s * 30, b.y0 + 70], [b.cx + s * 54, b.y0 + 70]], 3, mulc(c, 1.5));
};
// puffy quilted winter parka with fur trim
OUTFIT.parka = (g, b, o) => {
  const c = o.top ?? "#3f7a5a"; g.fillStyle = c; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40);
  for (let k = 0; k < 6; k++) { const y = b.y0 + 30 + k * 34; line(g, qc([b.x0 - 20, y], [b.cx, y + 10], [b.x1 + 20, y]), 3, mulc(c, 0.7)); line(g, qc([b.x0 - 20, y - 5], [b.cx, y + 5], [b.x1 + 20, y - 5]), 2, mulc(c, 1.25)); }
  line(g, [[b.cx, b.y0], [b.cx, b.y1 + 10]], 4, mulc(c, 0.6)); for (const k of [50, 100, 150]) ell(g, b.cx + 1, b.y0 + k, 5, 7, "#d9d4c8", 2);
  const fur = o.fur ?? "#efe6d2"; for (let i = 0; i < 9; i++) ell(g, b.cx - 64 + i * 16, b.y0 + 2 + (i % 2) * 4, 13, 11, fur, 2.5);
  for (const s of [-1, 1]) { P(g, [[b.cx + s * 22, b.y1 - 80], [b.cx + s * 52, b.y1 - 80], [b.cx + s * 52, b.y1 - 46], [b.cx + s * 22, b.y1 - 46]]); fillLine(g, mulc(c, 0.85), 2.5); }
  g.fillStyle = o.pants ?? "#3a3546"; g.fillRect(b.x0 - 20, b.y1 - 16, b.w + 40, 40);
};
// rail driver's uniform: navy double-breasted, gold buttons, armband
OUTFIT.railcoat = (g, b, o) => {
  OUTFIT.suit(g, b, { ...o, top: o.top ?? "#24305a", shirt: "#f6f3ee", tie: "#7a1f2a", trim: "#e5c158" });
  for (const s of [-1, 1]) for (const k of [118, 148, 178]) ell(g, b.cx + s * 24, b.y0 + k, 5, 5, "#e5c158", 2.5);
  P(g, [[b.x1 - 4, b.y0 + 40], [b.x1 + 20, b.y0 + 40], [b.x1 + 20, b.y0 + 62], [b.x1 - 4, b.y0 + 62]]); fillLine(g, "#d8323a", 2.5);
  P(g, [[b.cx - 52, b.y0 + 40], [b.cx - 30, b.y0 + 40], [b.cx - 30, b.y0 + 56], [b.cx - 52, b.y0 + 56]]); fillLine(g, "#e5c158", 2);
};
// teacher's knit cardigan
OUTFIT.cardigan = (g, b, o) => {
  const c = o.top ?? "#c46b4c"; g.fillStyle = c; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40);
  P(g, [[b.cx - 24, b.y0 - 10], [b.cx + 24, b.y0 - 10], [b.cx, b.y0 + 90]]); fillLine(g, "#f6f1e6", 3);
  for (const s of [-1, 1]) line(g, [[b.cx + s * 26, b.y0 - 8], [b.cx + s * 6, b.y1 + 10]], 4, mulc(c, 0.75));
  for (const k of [110, 140, 170]) ell(g, b.cx + 10, b.y0 + k, 5, 5, "#f2e2b8", 2);
  for (let i = -5; i <= 5; i++) line(g, [[b.cx + i * 12, b.y1 - 18], [b.cx + i * 12, b.y1 + 10]], 1.8, mulc(c, 0.8));
};

// ---------- hats & hair ----------
// station cap: navy peaked cap, red band, gold winged-wheel badge
HATS.stationcap = (g, cx, cy, o) => { const c = o.hatCol ?? "#24305a"; g.save(); g.translate(cx, cy - 12); g.rotate(-4 * D2R);
  const top = [[-86, -62], [-100, -132], ...qc([-100, -132], [0, -152], [100, -132]), [86, -62]]; softShade(g, top, 0, -110, 100, c, mulc(c, 0.65));
  clip(g, top, () => { g.fillStyle = "#c0303a"; g.fillRect(-110, -92, 220, 26); line(g, [[-110, -92], [110, -92]], 2.5); line(g, [[-110, -66], [110, -66]], 2.5); }); inkRing(g, top, 9, 0.3, Math.PI * 0.5, FC);
  ell(g, 0, -114, 12, 12, "#e5c158", 3.5); for (const s of [-1, 1]) { P(g, [[s * 10, -118], [s * 46, -128], [s * 40, -110], [s * 10, -108]]); fillLine(g, "#e5c158", 2.5); }
  const vis = [...qc([-72, -64], [0, -74], [72, -64]), ...qc([72, -64], [0, -38], [-72, -64])]; softShade(g, vis, 0, -58, 70, "#141826", "#0b0d16"); inkRing(g, vis, 8, 0.3, Math.PI * 0.5, FC); g.restore(); };
// fur ushanka with ear flaps
HATS.ushanka = (g, cx, cy, o) => { const c = o.hatCol ?? "#6b4a33", fur = o.furCol ?? "#e9dcc4";
  for (const s of [-1, 1]) { const fl = [[cx + s * 84, cy - 70], [cx + s * 112, cy - 60], [cx + s * 116, cy + 20], [cx + s * 96, cy + 34], [cx + s * 80, cy - 20]]; softShade(g, fl, cx + s * 100, cy, 50, fur, mulc(fur, 0.8)); P(g, fl); fillLine(g, null); }
  const d = [[cx - 96, cy - 64], ...qc([cx - 96, cy - 64], [cx - 104, cy - 160], [cx, cy - 158]), ...qc([cx, cy - 158], [cx + 104, cy - 160], [cx + 96, cy - 64])]; softShade(g, d, cx, cy - 110, 100, c, mulc(c, 0.7)); P(g, d); fillLine(g, null);
  const band = sup(cx, cy - 70, 112, 26, 2, 2); softShade(g, band, cx, cy - 70, 110, fur, mulc(fur, 0.78)); clip(g, band, () => { for (let i = -9; i <= 9; i++) line(g, [[cx + i * 12, cy - 94], [cx + i * 12 + 4, cy - 46]], 1.8, mulc(fur, 0.75)); }); P(g, band); fillLine(g, null); };
// knotted headscarf
HATS.kerchief = (g, cx, cy, o) => { const c = o.hatCol ?? "#7a4f9a";
  const d = [[cx - 104, cy - 20], ...qc([cx - 104, cy - 20], [cx - 112, cy - 150], [cx, cy - 146]), ...qc([cx, cy - 146], [cx + 112, cy - 150], [cx + 104, cy - 20]), ...qc([cx + 104, cy - 20], [cx + 70, cy - 70], [cx, cy - 72]), ...qc([cx, cy - 72], [cx - 70, cy - 70], [cx - 104, cy - 20])];
  softShade(g, d, cx, cy - 90, 110, c, mulc(c, 0.7)); clip(g, d, () => { for (let i = -5; i <= 5; i++) for (let j = 0; j < 4; j++) ell(g, cx + i * 22 + (j % 2) * 11, cy - 140 + j * 22, 4, 4, mulc(c, 1.5), 0); }); P(g, d); fillLine(g, null);
  P(g, [[cx + 96, cy - 30], [cx + 132, cy - 6], [cx + 118, cy + 18], [cx + 100, cy - 8]]); fillLine(g, c, 4); P(g, [[cx + 96, cy - 30], [cx + 140, cy - 34], [cx + 136, cy - 8]]); fillLine(g, mulc(c, 0.85), 4); };
// knit pom-pom hat
HATS.pompom = (g, cx, cy, o) => { const c = o.hatCol ?? "#e0414a", c2 = o.hatCol2 ?? "#f4f1ea";
  const d = [[cx - 101, cy - 50], ...qc([cx - 101, cy - 50], [cx - 104, cy - 160], [cx, cy - 156]), ...qc([cx, cy - 156], [cx + 104, cy - 160], [cx + 101, cy - 50])]; softShade(g, d, cx, cy - 100, 100, c, mulc(c, 0.7));
  clip(g, d, () => { g.fillStyle = c2; for (const y of [-128, -104]) g.fillRect(cx - 110, cy + y, 220, 10); for (let i = -6; i <= 6; i++) line(g, [[cx + i * 16, cy - 56], [cx + i * 13, cy - 160]], 2, mulc(c, 0.8)); }); P(g, d); fillLine(g, null);
  P(g, sup(cx, cy - 56, 108, 22, 2.2, 2.2)); fillLine(g, mulc(c, 0.86)); for (let i = -6; i <= 6; i++) line(g, [[cx + i * 16, cy - 74], [cx + i * 16, cy - 38]], 2, mulc(c, 0.65));
  ell(g, cx, cy - 166, 26, 24, c2); for (let i = 0; i < 6; i++) line(g, [[cx - 12 + i * 5, cy - 182], [cx - 14 + i * 5, cy - 152]], 1.6, "#cfc8bb"); };
// bob haircut with straight bangs (brows stay visible below the fringe)
HATS.bob = (g, cx, cy, o) => { const c = o.hair ?? "#2a1f1c";
  const pts = [[cx - 104, cy + 40], ...qc([cx - 104, cy + 40], [cx - 118, cy - 128], [cx, cy - 122]), ...qc([cx, cy - 122], [cx + 118, cy - 128], [cx + 104, cy + 40]), [cx + 84, cy + 40], [cx + 90, cy - 50], [cx + 70, cy - 76], [cx - 70, cy - 76], [cx - 90, cy - 50], [cx - 84, cy + 40]];
  softShade(g, pts, cx, cy - 70, 110, c, mulc(c, 0.7)); P(g, pts); fillLine(g, null);
  for (const dx of [-40, 0, 40]) line(g, [[cx + dx, cy - 112], [cx + dx * 1.1, cy - 80]], 3, mulc(c, 1.8));
  line(g, qc([cx - 50, cy - 108], [cx, cy - 116], [cx + 50, cy - 108]), 4, mulc(c, 2.2)); };
HAIR_BEHIND.bob = (g, cx, cy, o) => { const c = o.hair ?? "#2a1f1c", pts = sup(cx, cy - 6, 118, 104, 2.4, 3.2); softShade(g, pts, cx, cy, 120, c, mulc(c, 0.7)); P(g, pts); fillLine(g, null); };
// side-swept short hair (boys)
HATS.sweep = (g, cx, cy, o) => { const c = o.hair ?? "#2a1f1c";
  const pts = [...qc([cx - 100, cy - 20], [cx - 110, cy - 124], [cx, cy - 120]), ...qc([cx, cy - 120], [cx + 112, cy - 124], [cx + 100, cy - 26]), ...qc([cx + 100, cy - 26], [cx + 40, cy - 64], [cx - 60, cy - 80]), ...qc([cx - 60, cy - 80], [cx - 84, cy - 50], [cx - 100, cy - 20])];
  softShade(g, pts, cx, cy - 70, 100, c, mulc(c, 0.7)); P(g, pts); fillLine(g, null); line(g, qc([cx - 40, cy - 104], [cx + 20, cy - 110], [cx + 70, cy - 88]), 4, mulc(c, 1.8)); };

// ---------- props ----------
PROPS.diploma = (g, x, y) => { g.save(); g.translate(x, y); g.rotate(-0.5); P(g, [[-8, -70], [8, -70], [8, 50], [-8, 50]]); fillLine(g, "#f6efdc", 4); ell(g, 0, -70, 8, 4, "#e4d8bb", 3); P(g, [[-10, -8], [10, -8], [10, 8], [-10, 8]]); fillLine(g, "#c0303a", 3); P(g, [[0, 6], [-12, 34], [-2, 30]]); fillLine(g, "#c0303a", 2.5); g.restore(); };
PROPS.shovel = (g, x, y) => { line(g, [[x, y + 130], [x, y - 110]], 10); line(g, [[x, y + 130], [x, y - 110]], 5.5, "#a8743f"); P(g, [[x - 26, y + 130], [x + 26, y + 130], [x + 22, y + 190], [x, y + 204], [x - 22, y + 190]]); fillLine(g, "#8da2b4", 4); P(g, [[x - 14, y - 110], [x + 14, y - 110], [x + 14, y - 126], [x - 14, y - 126]]); fillLine(g, "#5a3524", 3); };
PROPS.hammer = (g, x, y) => { line(g, [[x, y + 16], [x + 4, y - 64]], 11); line(g, [[x, y + 16], [x + 4, y - 64]], 6, "#b07a45"); P(g, [[x - 22, y - 78], [x + 30, y - 78], [x + 30, y - 58], [x - 22, y - 58]]); fillLine(g, "#7f8a96", 3.5); };
PROPS.calculator = (g, x, y) => { P(g, [[x - 22, y - 34], [x + 22, y - 34], [x + 22, y + 30], [x - 22, y + 30]]); fillLine(g, "#3b3f52", 3.5); P(g, [[x - 15, y - 26], [x + 15, y - 26], [x + 15, y - 12], [x - 15, y - 12]]); fillLine(g, "#bfe3a8", 2); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) ell(g, x - 10 + i * 10, y - 2 + j * 10, 3.2, 3, "#e9e4da", 0); };
PROPS.stamp = (g, x, y) => { ell(g, x, y - 34, 13, 12, "#8a3b2a", 3.5); line(g, [[x, y - 24], [x, y]], 9); line(g, [[x, y - 24], [x, y]], 5, "#c7a06a"); P(g, [[x - 20, y], [x + 20, y], [x + 20, y + 14], [x - 20, y + 14]]); fillLine(g, "#d8323a", 3.5); };
PROPS.umbrella = (g, x, y) => { line(g, [[x, y + 10], [x, y - 210]], 6); const top = [[x - 130, y - 190], ...qc([x - 130, y - 190], [x, y - 330], [x + 130, y - 190])]; const sc = [...top, ...qc([x + 130, y - 190], [x + 98, y - 208], [x + 66, y - 190]), ...qc([x + 66, y - 190], [x + 33, y - 208], [x, y - 190]), ...qc([x, y - 190], [x - 33, y - 208], [x - 66, y - 190]), ...qc([x - 66, y - 190], [x - 98, y - 208], [x - 130, y - 190])]; P(g, sc); fillLine(g, "#f2c230", 5); for (const dx of [-66, 0, 66]) line(g, qc([x + dx * 0.2, y - 300], [x + dx * 0.8, y - 270], [x + dx, y - 192]), 3, "#c79a1c"); line(g, qc([x, y + 10], [x + 4, y + 26], [x + 16, y + 20]), 6); };
PROPS.book2 = (g, x, y) => { P(g, [[x - 34, y - 26], [x + 34, y - 26], [x + 34, y + 22], [x - 34, y + 22]]); fillLine(g, "#3f7ec4", 3.5); P(g, [[x - 28, y - 20], [x + 28, y - 20], [x + 28, y + 16], [x - 28, y + 16]]); fillLine(g, "#fbf6e8", 2); for (let i = 0; i < 4; i++) line(g, [[x - 22, y - 12 + i * 8], [x + 20, y - 12 + i * 8]], 2, "#8a8a9a"); line(g, [[x, y - 20], [x, y + 16]], 2.5); };
PROPS.photo = (g, x, y) => { P(g, [[x - 30, y - 38], [x + 30, y - 38], [x + 30, y + 30], [x - 30, y + 30]]); fillLine(g, "#fbf6e8", 3.5); P(g, [[x - 22, y - 30], [x + 22, y - 30], [x + 22, y + 14], [x - 22, y + 14]]); fillLine(g, "#9cc8e8", 2); ell(g, x, y - 12, 9, 9, "#fff", 2.5); P(g, [[x - 8, y - 2], [x + 8, y - 2], [x + 10, y + 14], [x - 10, y + 14]]); fillLine(g, "#26335c", 2); };

// ---------- the cast (outfits) ----------
const CAST_DEFS = {
  hero:     { outfit: "sailor", top: "#26335c", bow: "#d8323a", hairStyle: "bob", hair: "#2a1f1c", shoes: "#4a2e22", scarf: "#d8323a" },
  heroHat:  { outfit: "sailor", top: "#26335c", bow: "#d8323a", hat: "pompom", hairStyle: "bob", hair: "#2a1f1c", hatCol: "#e0414a", shoes: "#4a2e22", scarf: "#d8323a" },
  driver:   { outfit: "railcoat", hat: "stationcap", moustache: "#f2f0ea", hair: "#d9d4cc", shoes: "#1c1a20" },
  mom:      { outfit: "apron", top: "#d98a3d", pants: "#5a3f6b", hairStyle: "bun", hair: "#3a2a22" },
  grandpa:  { outfit: "parka", top: "#3f7a5a", hat: "ushanka", hatCol: "#6b4a33", beard: "#f2f0ea", moustache: "#f2f0ea" },
  grandma:  { outfit: "parka", top: "#7a4f9a", fur: "#f3e3c8", hat: "kerchief", hatCol: "#d8a13a", pants: "#4a3b5a" },
  boss:     { outfit: "suit", top: "#5b6270", tie: "#c0303a", hairStyle: "bald", hair: "#cfcac2", glasses: "round", moustache: "#2e211d" },
  counter:  { outfit: "suit", top: "#7a5638", tie: "#2f6db5", hat: "sweep", hair: "#3a2a22", glasses: "round" },
  aide:     { outfit: "suit", top: "#2b3a66", tie: "#e2b33a", hat: "hair", hair: "#1e1714" },
  workerA:  { outfit: "parka", top: "#e8762c", fur: "#f4ecd8", hat: "beanie", hatCol: "#2f6db5", pants: "#2e3442" },
  workerB:  { outfit: "parka", top: "#d8b23a", fur: "#f4ecd8", hat: "beanie", hatCol: "#c0303a", pants: "#2e3442", moustache: "#3a2a22" },
  classA:   { outfit: "sailor", top: "#26335c", bow: "#2f9a6a", hairStyle: "pigtails", hair: "#5a3b2a", shoes: "#4a2e22" },
  classB:   { outfit: "gakuran", hat: "sweep", hair: "#1e1714", shoes: "#1c1a20" },
  classC:   { outfit: "sailor", top: "#26335c", bow: "#e2b33a", hairStyle: "long", hair: "#6b4226", shoes: "#4a2e22" },
  teacher:  { outfit: "cardigan", top: "#c46b4c", hairStyle: "bun", hair: "#2b211c", glasses: "round", pants: "#4a5a6b" },
};
export const castOf = (k) => CAST_DEFS[k];

export const CAST = CAST_DEFS;
