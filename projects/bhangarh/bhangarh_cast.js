// ---------------- "The Fort The Sun Locks" — NEW cast for this video (locked Ricks look: thick FC ink, soft shade, painted detail) ----------------
// Appended after characters/rick.js + rick_ext.js by tools/build_toon.py, so it can use their helpers (P, fillLine, ell, line, qc, sup, clip,
// softShade, inkRing, mulc, FC, LINE, D2R, HATS, OUTFIT, PROPS, HAIR_BEHIND, face, rick).

// ---------- hats ----------
HATS.pagri = (g, cx, cy, o) => { // Rajasthani turban; bottom edge kept above the brows
  const c = o.hatCol ?? "#e8822a", c2 = o.hatCol2 ?? "#d23b3b";
  const pts = [...qc([cx - 106, cy - 48], [cx, cy - 114], [cx + 106, cy - 48]), ...qc([cx + 106, cy - 48], [cx + 136, cy - 156], [cx + 8, cy - 172]), ...qc([cx + 8, cy - 172], [cx - 134, cy - 166], [cx - 106, cy - 48])];
  softShade(g, pts, cx, cy - 112, 120, c, mulc(c, 0.72));
  clip(g, pts, () => {
    for (let i = 0; i < 7; i++) { const y0 = cy - 80 - i * 15; line(g, qc([cx - 150, y0 + 34 - i * 3], [cx - 10, y0 - 22], [cx + 150, y0 - 30 + i * 3]), 8, i % 2 ? c2 : mulc(c, 0.82)); }
    if (o.dots !== false) for (let i = 0; i < 46; i++) { const a = i * 2.39, r = 20 + (i * 37) % 110; ell(g, cx + Math.cos(a) * r, cy - 118 + Math.sin(a) * r * 0.42, 2.6, 2.6, "#fff6e0", 0); }
  });
  inkRing(g, pts, 10, 0.3, Math.PI * 0.5, FC);
  // tail cloth falling behind the right ear
  if (o.tail !== false) { const t = [[cx + 96, cy - 70], [cx + 128, cy - 64], [cx + 124, cy + 10], [cx + 104, cy + 4]]; P(g, t); fillLine(g, c2, 5); }
  if (o.jewel) { // sarpech: jewel brooch + plume
    if (o.plume) { const pl = [...qc([cx + 6, cy - 132], [cx + 30, cy - 200], [cx + 70, cy - 236]), ...qc([cx + 70, cy - 236], [cx + 40, cy - 190], [cx + 22, cy - 130])]; P(g, pl); fillLine(g, o.plume, 4); line(g, qc([cx + 12, cy - 134], [cx + 34, cy - 190], [cx + 64, cy - 228]), 2.5, mulc(o.plume, 0.6)); }
    P(g, [[cx, cy - 150], [cx + 18, cy - 122], [cx, cy - 98], [cx - 18, cy - 122]]); fillLine(g, "#e5c158", 4); ell(g, cx, cy - 122, 8, 9, o.jewel, 2.5);
    for (const s of [-1, 1]) ell(g, cx + s * 26, cy - 112, 5, 5, "#fff", 2);
  }
};
HATS.beret = (g, cx, cy, o) => {
  const c = o.hatCol ?? "#7a2430"; g.save(); g.translate(cx, cy); g.rotate(-8 * D2R);
  const top = [...qc([-104, -74], [-118, -150], [20, -150]), ...qc([20, -150], [140, -146], [110, -78]), ...qc([110, -78], [0, -94], [-104, -74])];
  softShade(g, top, 0, -120, 110, c, mulc(c, 0.65)); inkRing(g, top, 10, 0.3, Math.PI * 0.5, FC);
  const band = [...qc([-100, -86], [0, -104], [104, -88]), ...qc([104, -88], [104, -74], [104, -72]), ...qc([104, -72], [0, -88], [-100, -70])];
  P(g, band); fillLine(g, "#2b1f1c", 4);
  P(g, [[-50, -118], [-30, -126], [-24, -104], [-40, -96], [-56, -104]]); fillLine(g, "#e5c158", 3.5); ell(g, -40, -111, 5, 5, "#c0392b", 1.5);
  g.restore();
};
HATS.topi = (g, cx, cy, o) => { const c = o.hatCol ?? "#f4f1e8";
  const pts = [[cx - 84, cy - 74], [cx - 76, cy - 128], ...qc([cx - 76, cy - 128], [cx, cy - 142], [cx + 80, cy - 122]), [cx + 86, cy - 72], ...qc([cx + 86, cy - 72], [cx, cy - 92], [cx - 84, cy - 74])];
  softShade(g, pts, cx, cy - 110, 100, c, mulc(c, 0.8)); P(g, pts); fillLine(g, null, 7); line(g, qc([cx - 70, cy - 118], [cx, cy - 104], [cx + 76, cy - 112]), 3, mulc(c, 0.7)); };
HATS.headcloth = (g, cx, cy, o) => { const c = o.hatCol ?? "#e9e2cf";
  const pts = [...qc([cx - 104, cy - 58], [cx, cy - 104], [cx + 104, cy - 58]), ...qc([cx + 104, cy - 58], [cx + 104, cy - 112], [cx, cy - 124]), ...qc([cx, cy - 124], [cx - 104, cy - 112], [cx - 104, cy - 58])];
  softShade(g, pts, cx, cy - 96, 100, c, mulc(c, 0.75)); clip(g, pts, () => { for (let i = 0; i < 4; i++) line(g, qc([cx - 120, cy - 70 - i * 14], [cx, cy - 104 - i * 10], [cx + 120, cy - 76 - i * 12]), 3, mulc(c, 0.7)); });
  inkRing(g, pts, 9, 0.3, Math.PI * 0.5, FC); ell(g, cx + 98, cy - 84, 16, 13, mulc(c, 0.9), 4); P(g, [[cx + 104, cy - 78], [cx + 130, cy - 50], [cx + 112, cy - 46]]); fillLine(g, mulc(c, 0.9), 4); };
HATS.rajhelm = (g, cx, cy, o) => { const c = "#8d939b";
  const d = [[cx - 106, cy - 52], ...qc([cx - 106, cy - 52], [cx - 112, cy - 160], [cx, cy - 160]), ...qc([cx, cy - 160], [cx + 112, cy - 160], [cx + 106, cy - 52]), ...qc([cx + 106, cy - 52], [cx, cy - 76], [cx - 106, cy - 52])];
  softShade(g, d, cx, cy - 110, 110, c, mulc(c, 0.62)); clip(g, d, () => { g.fillStyle = "#c79a3e"; g.fillRect(cx - 120, cy - 80, 240, 14); line(g, [[cx - 30, cy - 150], [cx - 24, cy - 96]], 7, "#c4cad1"); });
  inkRing(g, d, 10, 0.3, Math.PI * 0.5, FC); P(g, [[cx - 8, cy - 156], [cx, cy - 214], [cx + 8, cy - 156]]); fillLine(g, "#c79a3e", 4); ell(g, cx, cy - 158, 14, 8, "#c79a3e", 3.5); };
HATS.tiara = (g, cx, cy, o) => {
  HATS.hair(g, cx, cy - 10, o);
  line(g, qc([cx - 70, cy - 98], [cx, cy - 136], [cx + 70, cy - 98]), 9, FC); line(g, qc([cx - 70, cy - 98], [cx, cy - 136], [cx + 70, cy - 98]), 5, "#e8c24e");
  for (let i = -2; i <= 2; i++) { const x = cx + i * 28, y = cy - 117 - (2 - Math.abs(i)) * 8; P(g, [[x - 8, y + 4], [x, y - 16 - (i ? 0 : 10)], [x + 8, y + 4]]); fillLine(g, "#e8c24e", 3); }
  ell(g, cx, cy - 128, 7, 7, "#e84a6a", 2.5);
  line(g, [[cx, cy - 104], [cx, cy - 82]], 3, "#c99a2e"); P(g, [[cx, cy - 84], [cx + 8, cy - 74], [cx, cy - 62], [cx - 8, cy - 74]]); fillLine(g, "#d43a5a", 3);
  for (const s of [-1, 1]) { ell(g, cx + s * 104, cy + 26, 7, 7, "#e8c24e", 2.5); ell(g, cx + s * 104, cy + 42, 6, 9, "#d43a5a", 2.5); }
};
HAIR_BEHIND.sidelong = (g, cx, cy, o) => { const c = o.hair ?? "#1e1714";
  for (const s of [-1, 1]) { const pts = [[cx + s * 40, cy - 92], ...qc([cx + s * 120, cy - 70], [cx + s * 126, cy + 40], [cx + s * 112, cy + 168]), [cx + s * 78, cy + 150], ...qc([cx + s * 82, cy + 60], [cx + s * 96, cy - 10], [cx + s * 40, cy - 40])];
    softShade(g, pts, cx + s * 90, cy + 30, 120, c, mulc(c, 0.7)); P(g, pts); fillLine(g, null, 8); line(g, qc([cx + s * 104, cy - 20], [cx + s * 112, cy + 60], [cx + s * 100, cy + 140]), 3, mulc(c, 1.8)); }
};
HAIR_BEHIND.hood = (g, cx, cy, o) => { const c = o.hoodCol ?? "#3d2453";
  const pts = [[cx - 132, cy + 90], ...qc([cx - 132, cy + 90], [cx - 150, cy - 120], [cx - 40, cy - 168]), ...qc([cx - 40, cy - 168], [cx + 30, cy - 250], [cx + 96, cy - 232]), ...qc([cx + 96, cy - 232], [cx + 50, cy - 200], [cx + 70, cy - 150]), ...qc([cx + 70, cy - 150], [cx + 150, cy - 100], [cx + 132, cy + 90])];
  softShade(g, pts, cx, cy - 60, 150, c, mulc(c, 0.6)); inkRing(g, pts, 11, 0.3, Math.PI * 0.5, FC);
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) ell(g, cx + s * (112 - i * 3), cy - 40 + i * 30, 16, 12, o.hair ?? "#bfc3c9", 3);
};
HATS.hoodrim = (g, cx, cy, o) => { const c = o.hoodCol ?? "#3d2453";
  const pts = [...qc([cx - 118, cy + 10], [cx - 126, cy - 156], [cx, cy - 158]), ...qc([cx, cy - 158], [cx + 126, cy - 156], [cx + 118, cy + 10]), [cx + 100, cy + 10], ...qc([cx + 100, cy + 10], [cx + 100, cy - 124], [cx, cy - 120]), ...qc([cx, cy - 120], [cx - 100, cy - 124], [cx - 100, cy + 10])];
  softShade(g, pts, cx, cy - 80, 140, mulc(c, 1.15), mulc(c, 0.7)); P(g, pts); fillLine(g, null, 7);
  line(g, qc([cx - 108, cy - 20], [cx - 112, cy - 140], [cx, cy - 140]), 3, "#8a63b0"); line(g, qc([cx, cy - 140], [cx + 112, cy - 140], [cx + 108, cy - 20]), 3, "#8a63b0"); };
HATS.sadhu = (g, cx, cy, o) => { // bald crown + tilak + side tufts
  for (const s of [-1, 1]) ell(g, cx + s * 96, cy - 6, 18, 28, o.hair ?? "#f2f0ea", 3.5);
  for (let i = 0; i < 3; i++) line(g, qc([cx - 34, cy - 72 - i * 9], [cx, cy - 76 - i * 9], [cx + 34, cy - 72 - i * 9]), 4.5, "#e58a2a");
  ell(g, cx, cy - 66, 5, 5, "#d1342e", 0);
};
HATS.bucket = (g, cx, cy, o) => { const c = o.hatCol ?? "#e4c04a";
  const cr = [[cx - 80, cy - 74], ...qc([cx - 80, cy - 74], [cx - 86, cy - 150], [cx, cy - 150]), ...qc([cx, cy - 150], [cx + 86, cy - 150], [cx + 80, cy - 74])];
  softShade(g, cr, cx, cy - 110, 90, c, mulc(c, 0.75)); P(g, cr); fillLine(g, null, 7);
  g.fillStyle = mulc(c, 0.7); g.fillRect(cx - 82, cy - 96, 164, 14);
  const br = [...qc([cx - 124, cy - 62], [cx, cy - 94], [cx + 124, cy - 62]), ...qc([cx + 124, cy - 62], [cx + 120, cy - 52], [cx + 116, cy - 50]), ...qc([cx + 116, cy - 50], [cx, cy - 78], [cx - 116, cy - 50])];
  softShade(g, br, cx, cy - 66, 120, mulc(c, 1.05), mulc(c, 0.7)); P(g, br); fillLine(g, null, 6);
  g.setLineDash([6, 5]); line(g, qc([cx - 70, cy - 128], [cx, cy - 140], [cx + 70, cy - 128]), 2.2, mulc(c, 0.6)); g.setLineDash([]); };
HATS.crown = (g, cx, cy, o) => {
  const pts = [[cx - 72, cy - 78], [cx - 80, cy - 150], [cx - 48, cy - 118], [cx - 24, cy - 162], [cx, cy - 124], [cx + 24, cy - 162], [cx + 48, cy - 118], [cx + 80, cy - 150], [cx + 72, cy - 78], ...qc([cx + 72, cy - 78], [cx, cy - 92], [cx - 72, cy - 78])];
  softShade(g, pts, cx, cy - 120, 90, "#f0c84a", "#b8862a"); inkRing(g, pts, 9, 0.3, Math.PI * 0.5, FC);
  for (const [x, y, c] of [[-48, -100, "#3a7bd5"], [0, -104, "#d43a5a"], [48, -100, "#3aa76d"]]) ell(g, cx + x, cy + y, 8, 9, c, 3);
  for (const x of [-80, -24, 24, 80]) ell(g, cx + x, cy - (Math.abs(x) > 50 ? 152 : 164), 6, 6, "#fff3c4", 2.5);
};

// ---------- outfits ----------
OUTFIT.kurta = (g, b, o) => { const c = o.top ?? "#f2ede2"; g.fillStyle = c; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40);
  line(g, [[b.cx, b.y0 - 4], [b.cx, b.y0 + 96]], 3, mulc(c, 0.7)); for (const k of [24, 50, 76]) ell(g, b.cx + 7, b.y0 + k, 4, 4, o.btn ?? "#c9a54a", 2);
  P(g, sup(b.cx, b.y0 - 2, 30, 12, 2, 2)); fillLine(g, o.collar ?? mulc(c, 0.86), 3);
  if (o.vest) { for (const s of [-1, 1]) { P(g, [[b.cx + s * 14, b.y0 - 20], [b.cx + s * 90, b.y0 - 20], [b.cx + s * 90, b.y1 - 30], [b.cx + s * 18, b.y1 - 40]]); fillLine(g, o.vest, 3); }
    g.setLineDash([5, 5]); for (const s of [-1, 1]) line(g, [[b.cx + s * 22, b.y0], [b.cx + s * 24, b.y1 - 44]], 2, "#e5c158"); g.setLineDash([]); }
  if (o.dhoti) { g.fillStyle = o.dhoti; g.fillRect(b.x0 - 20, b.y1 - 56, b.w + 40, 90); line(g, [[b.x0 - 20, b.y1 - 56], [b.x1 + 20, b.y1 - 56]], 3); for (const dx of [-20, 6, 30]) line(g, qc([b.cx + dx, b.y1 - 52], [b.cx + dx - 6, b.y1 - 24], [b.cx + dx + 4, b.y1 + 4]), 2.2, mulc(o.dhoti, 0.75)); }
  if (o.stole) { P(g, [[b.x0 - 20, b.y0 + 10], [b.x0 + 20, b.y0 - 20], [b.x1 + 20, b.y1 - 30], [b.x1 + 20, b.y1 + 10]]); fillLine(g, o.stole, 3); }
};
OUTFIT.robe = (g, b, o) => { const c = o.top ?? "#ef8a2b"; g.fillStyle = c; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40);
  P(g, [[b.x0 - 20, b.y0 + 30], [b.x0 + 30, b.y0 - 20], [b.x1 + 20, b.y1 - 20], [b.x1 + 20, b.y1 + 20], [b.cx + 10, b.y1 + 20]]); fillLine(g, mulc(c, 0.84), 3);
  for (let i = 0; i < 4; i++) line(g, qc([b.x0 + 10 + i * 20, b.y0 + 20 + i * 18], [b.cx, b.y0 + 70 + i * 26], [b.x1 + 10, b.y0 + 120 + i * 30]), 2.2, mulc(c, 0.7));
  if (o.beads !== false) for (let i = 0; i <= 12; i++) { const a = Math.PI * (0.15 + 0.7 * i / 12); ell(g, b.cx + Math.cos(a) * 48, b.y0 - 6 + Math.sin(a) * 62, 6, 6, "#6b3a1f", 2); }
};
OUTFIT.royal = (g, b, o) => { const c = o.top ?? "#6d2d8c", tr = "#e5c158"; g.fillStyle = c; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40);
  for (let i = 0; i < 26; i++) { const x = b.x0 + (i * 37) % (b.w), y = b.y0 + 40 + ((i * 53) % (b.h - 40)); ell(g, x, y, 3, 3, mulc(c, 1.4), 0); }
  line(g, [[b.cx, b.y0 - 10], [b.cx, b.y1 + 10]], 9, tr); line(g, [[b.cx, b.y0 - 10], [b.cx, b.y1 + 10]], 2.5, FC);
  g.fillStyle = o.sash ?? "#d23b3b"; g.fillRect(b.x0 - 20, b.y0 + 128, b.w + 40, 22); line(g, [[b.x0 - 20, b.y0 + 128], [b.x1 + 20, b.y0 + 128]], 2.5); line(g, [[b.x0 - 20, b.y0 + 150], [b.x1 + 20, b.y0 + 150]], 2.5);
  for (let k = 0; k < 3; k++) line(g, qc([b.cx - 40 + k * 4, b.y0 + 6], [b.cx, b.y0 + 56 + k * 16], [b.cx + 40 - k * 4, b.y0 + 6]), 5, k === 1 ? "#d9f0ff" : "#f6efe0");
  ell(g, b.cx, b.y0 + 70, 10, 12, "#3aa76d", 3);
};
OUTFIT.lehenga = (g, b, o) => { const c = o.top ?? "#e0427a", sk = o.skirt ?? "#c42d5f";
  g.fillStyle = c; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40);
  g.fillStyle = sk; g.fillRect(b.x0 - 20, b.y0 + 96, b.w + 40, b.h); line(g, [[b.x0 - 20, b.y0 + 96], [b.x1 + 20, b.y0 + 96]], 3);
  for (let i = -3; i <= 3; i++) line(g, [[b.cx + i * 16, b.y0 + 100], [b.cx + i * 26, b.y1 + 10]], 2.2, mulc(sk, 0.72));
  g.fillStyle = "#e8c24e"; g.fillRect(b.x0 - 20, b.y1 - 30, b.w + 40, 12); for (let i = 0; i < 9; i++) ell(g, b.x0 + 6 + i * 16, b.y1 - 24, 3, 3, "#fff3c4", 0);
  P(g, [[b.x0 - 20, b.y0 + 10], [b.x0 + 14, b.y0 - 20], [b.x1 + 20, b.y1 - 60], [b.x1 + 20, b.y1 - 20]]); fillLine(g, o.dupatta ?? "rgba(255,214,90,0.85)", 3);
  for (let i = 0; i < 7; i++) ell(g, b.cx - 30 + i * 14, b.y0 + 4 + Math.abs(i - 3) * -3 + 12, 4, 4, "#e8c24e", 1.5);
};
OUTFIT.sari = (g, b, o) => { const c = o.top ?? "#2f9e8f"; g.fillStyle = c; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40);
  P(g, [[b.x1 + 20, b.y0 - 20], [b.x1 - 30, b.y0 - 20], [b.x0 - 20, b.y1 - 70], [b.x0 - 20, b.y1 - 20]]); fillLine(g, o.pallu ?? "#f2b733", 3);
  g.setLineDash([6, 6]); line(g, [[b.x1 - 24, b.y0 - 14], [b.x0 - 14, b.y1 - 64]], 2.5, "#c0392b"); g.setLineDash([]);
  g.fillStyle = o.pallu ?? "#f2b733"; g.fillRect(b.x0 - 20, b.y1 - 24, b.w + 40, 14); };
OUTFIT.khaki = (g, b, o) => { const c = o.top ?? "#b59a62"; g.fillStyle = c; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40);
  for (const s of [-1, 1]) { P(g, [[b.cx, b.y0 + 4], [b.cx + s * 32, b.y0 - 8], [b.cx + s * 22, b.y0 + 24]]); fillLine(g, mulc(c, 0.9), 2.5);
    P(g, [[b.cx + s * 22, b.y0 + 44], [b.cx + s * 50, b.y0 + 44], [b.cx + s * 50, b.y0 + 74], [b.cx + s * 22, b.y0 + 74]]); fillLine(g, mulc(c, 0.92), 2.5); line(g, [[b.cx + s * 22, b.y0 + 52], [b.cx + s * 50, b.y0 + 52]], 2, mulc(c, 0.7));
    P(g, [[b.cx + s * 48, b.y0 - 6], [b.cx + s * 78, b.y0 + 2], [b.cx + s * 76, b.y0 + 14], [b.cx + s * 48, b.y0 + 8]]); fillLine(g, mulc(c, 0.8), 2.5); }
  line(g, [[b.cx, b.y0 + 8], [b.cx, b.y1]], 2.5, mulc(c, 0.7)); for (const k of [34, 70, 106]) ell(g, b.cx + 5, b.y0 + k, 4, 4, "#5a4a2a", 0);
  g.fillStyle = "#4a3624"; g.fillRect(b.x0 - 20, b.y0 + 140, b.w + 40, 16); P(g, [[b.cx - 12, b.y0 + 138], [b.cx + 12, b.y0 + 138], [b.cx + 12, b.y0 + 158], [b.cx - 12, b.y0 + 158]]); fillLine(g, "#d8b64a", 2.5);
  if (o.whistle) { line(g, qc([b.cx - 30, b.y0 - 6], [b.cx - 26, b.y0 + 40], [b.cx - 34, b.y0 + 76]), 3, "#c0392b"); P(g, [[b.cx - 44, b.y0 + 74], [b.cx - 20, b.y0 + 72], [b.cx - 20, b.y0 + 86], [b.cx - 44, b.y0 + 88]]); fillLine(g, "#d9dde2", 2.5); }
  if (o.badge) { P(g, [[b.cx + 26, b.y0 + 28], [b.cx + 52, b.y0 + 28], [b.cx + 52, b.y0 + 38], [b.cx + 26, b.y0 + 38]]); fillLine(g, "#f4f1ea", 2); }
  g.fillStyle = o.pants ?? "#8a7448"; g.fillRect(b.x0 - 20, b.y1 - 30, b.w + 40, 60); line(g, [[b.x0 - 20, b.y1 - 30], [b.x1 + 20, b.y1 - 30]], 2.5);
};
OUTFIT.safari = (g, b, o) => { OUTFIT.khaki(g, b, { ...o, top: o.top ?? "#a9c8e6", pants: o.pants ?? "#4a5468" });
  line(g, [[b.cx + 30, b.y0 + 40], [b.cx + 32, b.y0 + 62]], 4, "#3d6fb5"); line(g, [[b.cx + 40, b.y0 + 40], [b.cx + 41, b.y0 + 62]], 4, "#c0392b");
  line(g, qc([b.cx - 26, b.y0 - 6], [b.cx, b.y0 + 40], [b.cx + 26, b.y0 - 6]), 2.5, "#c0392b"); P(g, [[b.cx - 12, b.y0 + 44], [b.cx + 12, b.y0 + 44], [b.cx + 12, b.y0 + 72], [b.cx - 12, b.y0 + 72]]); fillLine(g, "#fff", 2.5); ell(g, b.cx, b.y0 + 54, 5, 5, "#3d6fb5", 0); };
OUTFIT.dhotiVest = (g, b, o) => { g.fillStyle = o.top ?? "#f1ece0"; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40);
  line(g, qc([b.cx - 30, b.y0 - 6], [b.cx, b.y0 + 30], [b.cx + 30, b.y0 - 6]), 3);
  g.fillStyle = o.dhoti ?? "#e8dcc0"; g.fillRect(b.x0 - 20, b.y1 - 76, b.w + 40, 110); line(g, [[b.x0 - 20, b.y1 - 76], [b.x1 + 20, b.y1 - 76]], 3);
  for (const dx of [-26, 0, 24]) line(g, qc([b.cx + dx, b.y1 - 70], [b.cx + dx - 8, b.y1 - 36], [b.cx + dx + 6, b.y1 + 4]), 2.2, mulc(o.dhoti ?? "#e8dcc0", 0.72));
  if (o.sash) { g.fillStyle = o.sash; g.fillRect(b.x0 - 20, b.y1 - 84, b.w + 40, 12); } };
OUTFIT.wizard = (g, b, o) => { const c = o.top ?? "#3d2453"; g.fillStyle = c; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40);
  for (let i = 0; i < 9; i++) { const x = b.x0 + 14 + (i * 41) % (b.w - 20), y = b.y0 + 30 + (i * 67) % (b.h - 50); if (i % 3) { P(g, [[x, y - 9], [x + 3, y - 3], [x + 9, y], [x + 3, y + 3], [x, y + 9], [x - 3, y + 3], [x - 9, y], [x - 3, y - 3]]); fillLine(g, "#e5c158", 1.5); } else { ell(g, x, y, 8, 8, "#d8d1f0", 1.5); ell(g, x + 4, y - 3, 7, 7, c, 0); } }
  line(g, qc([b.x0 - 10, b.y0 + 132], [b.cx, b.y0 + 146], [b.x1 + 10, b.y0 + 132]), 7, "#9a7a3a"); line(g, [[b.cx + 14, b.y0 + 142], [b.cx + 20, b.y0 + 190]], 5, "#9a7a3a");
  ell(g, b.cx, b.y0 + 40, 12, 12, "#7ee08a", 3); };

// ---------- props held in the hand ----------
PROPS.whistle = (g, x, y) => { P(g, [[x - 4, y - 10], [x + 26, y - 14], [x + 28, y - 2], [x - 2, y + 4]]); fillLine(g, "#d9dde2", 3.5); ell(g, x + 4, y - 4, 7, 7, "#d9dde2", 3); };
PROPS.lathi = (g, x, y) => { line(g, [[x - 6, y + 160], [x + 8, y - 150]], 12); line(g, [[x - 6, y + 160], [x + 8, y - 150]], 7, "#c9a24e"); for (let k = 0; k < 6; k++) line(g, [[x - 6 + k * 2.3 - 5, y + 120 - k * 48], [x - 6 + k * 2.3 + 6, y + 120 - k * 48]], 2.5, "#7a5a26"); };
PROPS.stamp = (g, x, y) => { ell(g, x, y - 34, 13, 11, "#8a4f2a", 3.5); line(g, [[x, y - 26], [x, y + 2]], 10); line(g, [[x, y - 26], [x, y + 2]], 6, "#8a4f2a"); P(g, [[x - 22, y + 2], [x + 22, y + 2], [x + 22, y + 14], [x - 22, y + 14]]); fillLine(g, "#c0392b", 3.5); };
PROPS.oil = (g, x, y) => { const f = [[x - 8, y - 40], [x + 8, y - 40], [x + 8, y - 24], [x + 22, y - 10], [x + 22, y + 22], [x - 22, y + 22], [x - 22, y - 10], [x - 8, y - 24]]; P(g, f); fillLine(g, "rgba(230,245,255,0.9)", 0); clip(g, f, () => { g.fillStyle = "#f07ab0"; g.fillRect(x - 26, y - 8, 52, 34); g.fillStyle = "rgba(255,255,255,0.5)"; g.fillRect(x - 16, y - 6, 6, 24); }); P(g, f); fillLine(g, null, 3.5); P(g, [[x - 9, y - 52], [x + 9, y - 52], [x + 9, y - 40], [x - 9, y - 40]]); fillLine(g, "#8a4f2a", 3); };
PROPS.scrollOpen = (g, x, y) => { P(g, [[x - 40, y - 46], [x + 40, y - 46], [x + 40, y + 40], [x - 40, y + 40]]); fillLine(g, "#f2e2b8", 3.5); for (let i = 0; i < 5; i++) line(g, [[x - 28, y - 30 + i * 14], [x + 26 - (i % 2) * 10, y - 30 + i * 14]], 2.5, "#8a6a4a"); ell(g, x + 18, y + 26, 9, 9, "#c0392b", 2.5); for (const s of [-1, 1]) ell(g, x, y + s * 46, 46, 7, "#d9c08a", 3); };
PROPS.selfie = (g, x, y) => { line(g, [[x, y], [x + 46, y - 150]], 9); line(g, [[x, y], [x + 46, y - 150]], 5, "#5a5e66"); P(g, sup(x + 50, y - 172, 16, 26, 4, 4)); fillLine(g, "#22232b", 3); P(g, sup(x + 50, y - 172, 12, 21, 4, 4)); fillLine(g, "#7cc4ff", 0); ell(g, x + 50, y - 186, 3, 3, "#e84a4a", 0); };
PROPS.ticket = (g, x, y) => { P(g, [[x - 26, y - 16], [x + 26, y - 16], [x + 26, y + 16], [x - 26, y + 16]]); fillLine(g, "#f6e7a8", 3); g.setLineDash([4, 4]); line(g, [[x + 10, y - 14], [x + 10, y + 14]], 2, "#8a6a4a"); g.setLineDash([]); line(g, [[x - 18, y - 4], [x + 4, y - 4]], 2.5, "#c0392b"); line(g, [[x - 18, y + 6], [x, y + 6]], 2.5, "#8a6a4a"); };
PROPS.bigkey = (g, x, y) => { ell(g, x, y - 46, 30, 30, "#f2c14e", 6); ell(g, x, y - 46, 12, 12, "#fff8d8", 4); line(g, [[x, y - 16], [x, y + 120]], 16); line(g, [[x, y - 16], [x, y + 120]], 10, "#f2c14e"); for (const k of [96, 118]) { P(g, [[x, y + k - 8], [x + 34, y + k - 8], [x + 34, y + k + 8], [x, y + k + 8]]); fillLine(g, "#f2c14e", 4); } };
PROPS.staff = (g, x, y) => { line(g, [[x - 4, y + 170], [x + 6, y - 150]], 13); for (let k = 0; k < 9; k++) line(g, [[x - 4 + k * 1.1 - 6, y + 150 - k * 34], [x - 4 + k * 1.1 + 6, y + 134 - k * 34]], 6, "#5a3a24"); ell(g, x + 7, y - 168, 22, 22, "#7ee08a", 5); ell(g, x + 1, y - 174, 7, 7, "#e8ffe8", 0); };
PROPS.torch = (g, x, y) => { line(g, [[x, y + 40], [x + 6, y - 60]], 11); line(g, [[x, y + 40], [x + 6, y - 60]], 6, "#7a4a2a"); P(g, [[x - 10, y - 60], [x + 6, y - 110], [x + 20, y - 60]]); fillLine(g, "#ff9a2a", 3.5); P(g, [[x - 2, y - 62], [x + 6, y - 92], [x + 12, y - 62]]); fillLine(g, "#ffe36a", 0); };
PROPS.spear = (g, x, y) => { line(g, [[x, y + 170], [x + 4, y - 170]], 9); line(g, [[x, y + 170], [x + 4, y - 170]], 5, "#8a5a32"); P(g, [[x - 10, y - 166], [x + 4, y - 214], [x + 18, y - 166], [x + 4, y - 174]]); fillLine(g, "#c4cad1", 3.5); };
PROPS.hammer = (g, x, y) => { line(g, [[x, y + 30], [x + 4, y - 50]], 10); line(g, [[x, y + 30], [x + 4, y - 50]], 6, "#a8743f"); P(g, [[x - 20, y - 70], [x + 26, y - 70], [x + 26, y - 48], [x - 20, y - 48]]); fillLine(g, "#8d939b", 3.5); };
PROPS.ruler = (g, x, y) => { P(g, [[x - 6, y - 90], [x + 8, y - 90], [x + 8, y + 70], [x - 6, y + 70]]); fillLine(g, "#f2c14e", 3); for (let k = 0; k < 10; k++) line(g, [[x - 6, y - 80 + k * 15], [x + (k % 2 ? 0 : 3), y - 80 + k * 15]], 2, FC); };
PROPS.bundle = (g, x, y) => { ell(g, x, y + 20, 34, 28, "#c0392b", 4); for (let i = 0; i < 6; i++) ell(g, x - 20 + (i % 3) * 20, y + 10 + Math.floor(i / 3) * 18, 3, 3, "#f2e2b8", 0); P(g, [[x - 6, y - 10], [x + 6, y - 10], [x + 14, y - 26], [x - 14, y - 26]]); fillLine(g, "#c0392b", 3); };
PROPS.fan = (g, x, y) => { line(g, [[x, y + 20], [x + 4, y - 30]], 6, "#7a4a2a"); for (let i = -3; i <= 3; i++) { const a = -Math.PI / 2 + i * 0.22; P(g, [[x + 4, y - 30], [x + 4 + Math.cos(a - 0.1) * 70, y - 30 + Math.sin(a - 0.1) * 70], [x + 4 + Math.cos(a + 0.1) * 70, y - 30 + Math.sin(a + 0.1) * 70]]); fillLine(g, i % 2 ? "#2f9e8f" : "#3a7bd5", 2.5); } ell(g, x + 4, y - 94, 9, 9, "#e5c158", 2.5); };
PROPS.banana = (g, x, y) => { P(g, [...qc([x - 22, y - 30], [x - 30, y + 6], [x + 6, y + 18]), ...qc([x + 6, y + 18], [x - 14, y + 2], [x - 12, y - 30])]); fillLine(g, "#f6d54a", 3.5); };
PROPS.lamp = (g, x, y) => { P(g, [...qc([x - 22, y], [x, y + 18], [x + 22, y])]); fillLine(g, "#c0742e", 3.5); P(g, [[x - 4, y - 2], [x, y - 22], [x + 4, y - 2]]); fillLine(g, "#ffd84a", 2); };
PROPS.camera = (g, x, y) => { P(g, [[x - 26, y - 18], [x + 26, y - 18], [x + 26, y + 18], [x - 26, y + 18]]); fillLine(g, "#2b2f3d", 3.5); ell(g, x, y, 11, 11, "#7cc4ff", 3); ell(g, x + 18, y - 12, 3, 3, "#e84a4a", 0); };

// ---------- special characters ----------
// Seated cross-legged (sadhu): rick in pose sit, hanging legs clipped, folded legs drawn over the lap.
const lotus = (g, o, opts = {}) => {
  g.save(); g.beginPath(); g.rect(-500, -2000, 1000, 2008); g.clip(); rickBody(g, o, { ...opts, pose: "sit" }); g.restore();
  const c = o.legs ?? o.top ?? "#ef8a2b"; const lp = sup(0, 16, 104, 30, 2.2, 2.2);
  softShade(g, lp, 0, 16, 100, c, mulc(c, 0.72)); inkRing(g, lp, 9, 0.3, Math.PI * 0.5, FC);
  line(g, qc([-80, 18], [0, 4], [80, 18]), 3, mulc(c, 0.7));
  for (const s of [-1, 1]) { ell(g, s * 40, 14, 22, 11, "#f2e6d8", 4, s * 0.25); }
};
// Rhesus monkey in the same ink look. opts: pose sit|stand, expr, look, arm: hang|scratch|eat|point|up, tail (phase), blink, headTilt
const monkey = (g, o = {}, opts = {}) => {
  const fur = o.fur ?? "#9b7350", furD = mulc(fur, 0.72), mask = o.mask ?? "#f2c4b0", { expr = "neutral", look = 0, arm = "hang", tail = 0, blink = 0, headTilt = 0 } = opts;
  const sit = opts.pose !== "stand";
  // tail
  const tp = []; for (let i = 0; i <= 12; i++) { const t = i / 12; tp.push([60 + t * 120, -40 - t * 60 - Math.sin(t * 3 + tail) * 34 * t]); }
  for (let i = 0; i < tp.length - 1; i++) line(g, [tp[i], tp[i + 1]], 26 - i * 1.1, FC);
  for (let i = 0; i < tp.length - 1; i++) line(g, [tp[i], tp[i + 1]], 17 - i * 1.0, furD);
  // legs
  if (sit) { for (const s of [-1, 1]) { const lp = sup(s * 44, -26, 36, 30, 2.2, 2.2); softShade(g, lp, s * 44, -26, 36, fur, furD); inkRing(g, lp, 8, 0.3, Math.PI * 0.5, FC); ell(g, s * 52, -2, 18, 9, "#3a2a22", 0); } }
  else { for (const s of [-1, 1]) { limbStroke(g, qc([s * 22, -110], [s * 30, -60], [s * 24, -6]), 22, 20, FC); limbStroke(g, qc([s * 22, -110], [s * 30, -60], [s * 24, -6]), 13, 12, fur); ell(g, s * 32, -4, 18, 9, "#3a2a22", 0); } }
  const by = sit ? -92 : -160, bp = sup(0, by, 58, 70, 2.2, 2.5).map(([x, y]) => [x * (1 + 0.15 * (y - by) / 70), y]);
  // arms
  const sh = (s) => [s * 44, by - 40];
  const A = { hang: (s) => [sh(s), [s * 70, by + 4], [s * 58, by + 56]], scratch: (s) => [sh(s), [s * 96, by - 70], [s * 56, by - 150]], eat: (s) => [sh(s), [s * 70, by + 10], [s * 18, by - 66]], point: (s) => [sh(s), [s * 90, by - 40], [s * 150, by - 54]], up: (s) => [sh(s), [s * 80, by - 100], [s * 80, by - 180]] };
  const drawArm = (s, k) => { const [a, m, h] = (A[k] ?? A.hang)(s); limbStroke(g, qc(a, m, h, 10), 22, 20, FC); limbStroke(g, qc(a, m, h, 10), 13, 12, fur); ell(g, h[0], h[1], 12, 12, "#3a2a22", 0); if (k === "eat") PROPS.banana(g, h[0] + 8, h[1] - 10); };
  softShade(g, bp, 0, by, 60, fur, furD); clip(g, bp, () => { const bl = sup(0, by + 16, 34, 44, 2.2, 2.2); P(g, bl); g.fillStyle = mulc(fur, 1.25); g.fill(); }); inkRing(g, bp, 10, 0.35, Math.PI * 0.5, FC);
  drawArm(-1, opts.armL ?? "hang"); drawArm(1, arm);
  // head
  const hy = by - 120; g.save(); if (headTilt) { g.translate(0, hy + 70); g.rotate(headTilt * D2R); g.translate(0, -(hy + 70)); }
  for (const s of [-1, 1]) { ell(g, s * 78, hy + 4, 24, 26, fur, 7); ell(g, s * 78, hy + 6, 12, 14, mask, 0); }
  const hp = sup(0, hy, 82, 74, 2.05, 2.25, 72); softShade(g, hp, 0, hy, 80, fur, furD); inkRing(g, hp, 11, 0.35, Math.PI * 0.5, FC);
  const mk = [...qc([-58, hy - 20], [-60, hy + 66], [0, hy + 66]), ...qc([0, hy + 66], [60, hy + 66], [58, hy - 20]), ...qc([58, hy - 20], [32, hy - 50], [0, hy - 24]), ...qc([0, hy - 24], [-32, hy - 50], [-58, hy - 20])];
  softShade(g, mk, 0, hy + 10, 60, mask, mulc(mask, 0.85)); P(g, mk); fillLine(g, null, 5);
  g.save(); g.translate(0, hy + 10); g.scale(0.78, 0.78); face(g, 0, 0, expr, look, { blink }); g.restore();
  g.restore();
};
// Cow (zebu) side view, facing left. opts: walk (0..1), headBob, tail
const cow = (g, o = {}, opts = {}) => { const c = o.col ?? "#f3efe6", sp = o.spot ?? "#6b4a36", w = opts.walk ?? 0;
  const legs = [[-110, 0], [-70, 0.5], [80, 0.25], [120, 0.75]];
  for (const [x, ph] of legs) { const k = Math.sin((w + ph) * 6.283) * 14; limbStroke(g, [[x, -190], [x + k * 0.5, -100], [x + k, -8]], 26, 22, FC); limbStroke(g, [[x, -190], [x + k * 0.5, -100], [x + k, -8]], 15, 13, c); ell(g, x + k, -6, 16, 9, "#3a2a22", 0); }
  const tl = qc([170, -250], [210, -200], [196 + Math.sin(opts.tail ?? 0) * 12, -120]); line(g, tl, 12, FC); line(g, tl, 6, c); ell(g, tl[tl.length - 1][0], tl[tl.length - 1][1] + 8, 9, 14, "#3a2a22", 0);
  const bp = sup(10, -250, 175, 82, 2.4, 2.4); softShade(g, bp, 10, -250, 170, c, mulc(c, 0.82)); clip(g, bp, () => { ell(g, 60, -270, 50, 34, sp, 0); ell(g, -60, -220, 30, 22, sp, 0); }); inkRing(g, bp, 11, 0.3, Math.PI * 0.5, FC);
  const hump = [...qc([-120, -318], [-110, -380], [-60, -330])]; P(g, [...hump, [-70, -310]]); fillLine(g, c, 8);
  const hb = opts.headBob ?? 0; g.save(); g.translate(0, hb);
  for (const s of [-1, 1]) { P(g, [...qc([-186 + s * 18, -366], [-200 + s * 40, -420], [-170 + s * 50, -440])]); line(g, [...qc([-186 + s * 18, -366], [-200 + s * 40, -420], [-170 + s * 50, -440])], 16, FC); line(g, [...qc([-186 + s * 18, -366], [-200 + s * 40, -420], [-170 + s * 50, -440])], 9, "#d9c9a8"); }
  const hp = sup(-196, -330, 62, 56, 2.2, 2.4); softShade(g, hp, -196, -330, 60, c, mulc(c, 0.85)); inkRing(g, hp, 10, 0.35, Math.PI * 0.5, FC);
  ell(g, -238, -312, 30, 24, "#e8b8a8", 5); for (const s of [-1, 1]) ell(g, -244 + s * 10, -310, 4, 4, FC, 0);
  ell(g, -196, -350, 7, 10, FC, 0); line(g, qc([-212, -372], [-196, -380], [-180, -372]), 6, FC); ell(g, -140, -360, 22, 12, c, 6, 0.4);
  g.restore();
};
// The Sun as a gatekeeper (the "as if the sun itself is locking the door" analogy). opts: expr, look, blink, arm: hang|key|wave, glow (0..1)
const sunGuard = (g, o = {}, opts = {}) => { const { expr = "smirk", look = 0, blink = 0, arm = "key", spin = 0 } = opts; const cy = -300;
  for (let i = 0; i < 14; i++) { const a = spin + i / 14 * Math.PI * 2, r0 = 170, r1 = i % 2 ? 240 : 270; P(g, [[Math.cos(a - 0.13) * r0, cy + Math.sin(a - 0.13) * r0], [Math.cos(a) * r1, cy + Math.sin(a) * r1], [Math.cos(a + 0.13) * r0, cy + Math.sin(a + 0.13) * r0]]); fillLine(g, i % 2 ? "#ffb43a" : "#ffd23a", 7); }
  // arms
  limbStroke(g, qc([-160, cy + 40], [-230, cy + 120], [-200, cy + 200]), 16, 14); ell(g, -200, cy + 200, 14, 14, FC, 0);
  if (arm === "key") { limbStroke(g, qc([160, cy + 40], [250, cy + 80], [230, cy + 150]), 16, 14); PROPS.bigkey(g, 236, cy + 186); ell(g, 230, cy + 150, 14, 14, FC, 0); }
  else { limbStroke(g, qc([160, cy + 30], [250, cy - 40], [260, cy - 150]), 16, 14); ell(g, 260, cy - 150, 14, 14, FC, 0); }
  const hp = sup(0, cy, 175, 170, 2.05, 2.1, 90); softShade(g, hp, 0, cy, 170, "#ffe066", "#ffb02e"); inkRing(g, hp, 16, 0.35, Math.PI * 0.5, FC);
  g.save(); g.translate(0, cy + 10); g.scale(1.75, 1.75); face(g, 0, 0, expr, look, { blink }); g.restore();
  g.save(); g.translate(0, cy - 40); g.scale(1.6, 1.6); HATS.beret(g, 0, 0, { hatCol: "#26304d" }); g.restore();
};
// Ghostly soul / generic drawer dispatch so story.js can call T.drawWho(g, who, opts)
export const lotusSit = lotus;
export const monkeyDraw = monkey;
export const cowDraw = cow;
export const sunDraw = sunGuard;

// ---------- this video's people (outfit objects for rick()) ----------
export const PEOPLE = {
  you:      { outfit: "hoodie", top: "#2f8f86", print: "#f2b733", backpack: "#e86f2a", hat: "bucket", hatCol: "#f0c443", pants: "#3b3f52" },
  driver:   { outfit: "khaki", top: "#9a8a5a", pants: "#6e5f3c", hairStyle: "hair", hair: "#2b211c", moustache: "#2b211c" },
  guide:    { outfit: "kurta", top: "#f4f1e8", vest: "#7a2f3a", hat: "pagri", hatCol: "#f08a24", hatCol2: "#d42f3f", moustache: "#f2f0ea", pants: "#e9e2cf" },
  guard:    { outfit: "khaki", whistle: true, badge: true, hat: "beret", hatCol: "#7a2430", moustache: "#2b211c" },
  officer:  { outfit: "safari", hairStyle: "hair", hair: "#3a3a3a", glasses: "round" },
  hermit:   { outfit: "robe", top: "#ef8a2b", hat: "sadhu", hair: "#f2f0ea", beard: "#f4f2ee" },
  king:     { outfit: "royal", top: "#6d2d8c", sash: "#d23b3b", hat: "pagri", hatCol: "#f6f0e0", hatCol2: "#e5c158", jewel: "#d43a5a", plume: "#f4f2ee", beard: "#2b211c", moustache: "#2b211c", dots: false },
  queen:    { outfit: "sari", top: "#c42d5f", pallu: "#e8c24e", hat: "tiara", hairStyle: "sidelong", hair: "#1e1714" },
  prince:   { kid: true, outfit: "royal", top: "#2f6fb5", sash: "#e5c158", hat: "pagri", hatCol: "#f2b733", hatCol2: "#d42f3f", jewel: "#3aa76d" },
  ruler:    { outfit: "royal", top: "#2f8a5a", sash: "#f2b733", hat: "pagri", hatCol: "#f2b733", hatCol2: "#d42f3f", jewel: "#3a7bd5", plume: "#e84a6a", moustache: "#1e1714" },
  princess: { outfit: "lehenga", top: "#e0427a", skirt: "#c42d5f", hat: "tiara", hairStyle: "sidelong", hair: "#1e1714" },
  maid:     { outfit: "sari", top: "#3a8f4a", pallu: "#f2b733", hairStyle: "bun", hair: "#2b211c" },
  magician: { outfit: "wizard", top: "#3d2453", hairStyle: "hood", hat: "hoodrim", hoodCol: "#2e1d40", hair: "#bfc3c9", goatee: "#1e1714" },
  seller:   { outfit: "kurta", top: "#f2b733", vest: "#2f6fb5", hat: "topi", moustache: "#2b211c" },
  suitor1:  { outfit: "royal", top: "#c0392b", sash: "#2f6fb5", hat: "crown", beard: "#6b4226" },
  suitor2:  { outfit: "royal", top: "#2f6fb5", sash: "#f2b733", hat: "pagri", hatCol: "#3aa76d", hatCol2: "#e5c158", jewel: "#e84a6a", moustache: "#2b211c" },
  suitor3:  { outfit: "royal", top: "#e08a2a", sash: "#6d2d8c", hat: "pagri", hatCol: "#e84a6a", hatCol2: "#f6f0e0", jewel: "#3a7bd5", plume: "#3aa76d", goatee: "#2b211c" },
  builder1: { outfit: "dhotiVest", hat: "headcloth", hatCol: "#e9e2cf", moustache: "#2b211c" },
  builder2: { outfit: "dhotiVest", top: "#e8a05a", hat: "headcloth", hatCol: "#d23b3b", sash: "#2f6fb5" },
  soldier:  { outfit: "royal", top: "#8a2f2a", sash: "#2b2f3d", hat: "rajhelm", moustache: "#2b211c" },
  villagerA:{ outfit: "kurta", top: "#e9e2cf", dhoti: "#f4f1e8", hat: "pagri", hatCol: "#e84a6a", hatCol2: "#f2b733", tail: false },
  villagerB:{ outfit: "sari", top: "#e86f2a", pallu: "#7a2f3a", hairStyle: "bun", hair: "#2b211c" },
  villagerC:{ outfit: "dhotiVest", top: "#7fb6d9", hat: "headcloth", hatCol: "#f2b733" },
  roofer:   { outfit: "vest", top: "#5c6b7a", hat: "hardhat" },
  vlogger:  { outfit: "hoodie", top: "#e84a6a", print: "#fff", hairStyle: "spiky", hair: "#2b211c", glasses: "aviator" },
  dad:      { outfit: "tee", top: "#3a7bd5", pants: "#3b3f52", hat: "cap", hatCol: "#d9433a", moustache: "#2b211c" },
  mom:      { outfit: "sari", top: "#8a4fbf", pallu: "#f2b733", hairStyle: "bun", hair: "#1e1714" },
  kid:      { kid: true, outfit: "school", top: "#f2b733", pants: "#3b5b9a", hairStyle: "hair", hair: "#2b211c" },
  grandma:  { outfit: "sari", top: "#f4f1e8", pallu: "#3a8f4a", hairStyle: "bun", hair: "#d9d5ce", glasses: "round" },
  tourist2: { outfit: "tee", top: "#f2f2f2", pants: "#c0392b", hat: "straw", glasses: "aviator" },
};

export const CAST = PEOPLE;
