// Ghost Flights cast additions — same locked look (thick FC ink, soft shade, painted detail). New outfits/hats/props for this video only.

// ---------- hats (drawn at the head centre; FIT default = no offset, so each hat places itself) ----------
const capShape = (g, c, band, o) => {
  const top = [[-92, -40], [-118, -112], ...qc([-118, -112], [0, -142], [118, -112]), [92, -40]];
  softShade(g, top, 0, -90, 110, c, mulc(c, 0.68)); P(g, top); fillLine(g, null, 6, FC);
  P(g, [[-94, -64], [94, -64], [92, -40], [-92, -40]]); fillLine(g, band, 5, FC);
  line(g, [[-90, -58], [90, -58]], 3.5, o.braid ?? "#e5c158");
  P(g, [...qc([-82, -42], [0, -54], [82, -42]), ...qc([82, -42], [0, -12], [-82, -42])]); fillLine(g, "#14182a", 5, FC);
  if (o.eggs) for (let i = -3; i <= 3; i++) { if (!i) continue; ell(g, i * 20, -34 + Math.abs(i) * 2, 9, 4.5, "#e5c158", 2, i * 0.25); }
  ell(g, 0, -92, 11, 11, o.badge ?? "#e5c158", 3.5, 0);
  for (const s of [-1, 1]) { P(g, [[s * 8, -96], [s * 44, -106], [s * 37, -88], [s * 8, -86]]); fillLine(g, o.badge ?? "#e5c158", 2.5, FC); }
};
const shades = (g) => { for (const s of [-1, 1]) { P(g, [[s * 8, -26], [s * 60, -28], [s * 56, 2], [s * 34, 10], [s * 12, -2]]); fillLine(g, "#1d2230", 4, FC); line(g, [[s * 20, -20], [s * 34, -18]], 3, "#6d7790"); } line(g, [[-8, -24], [8, -24]], 4, FC); };
const mask = (g, c = "#a9d8f0") => { P(g, [[-62, 14], [62, 14], [56, 64], [0, 76], [-56, 64]]); fillLine(g, c, 4.5, FC); for (const y of [32, 48]) line(g, [[-48, y], [48, y]], 2.2, mulc(c, 0.75)); for (const s of [-1, 1]) line(g, [[s * 62, 18], [s * 96, 4]], 3, "#dfe9ef"); };
const sideTufts = (g, c) => { for (const s of [-1, 1]) { const pts = [[s * 92, -46], ...qc([s * 92, -46], [s * 112, -10], [s * 96, 22]), ...qc([s * 96, 22], [s * 84, -10], [s * 86, -44])]; P(g, pts); fillLine(g, c, 4, FC); } };
const extras = (g, o) => { if (o.shades) shades(g); if (o.mask) mask(g, o.mask === true ? undefined : o.mask); if (o.headset) { line(g, qc([-100, -10], [0, -150], [100, -10]), 9, FC); line(g, qc([-100, -10], [0, -150], [100, -10]), 4.5, "#4a4f5c"); for (const s of [-1, 1]) ell(g, s * 100, -4, 16, 24, "#2d3140", 4); line(g, qc([-100, 14], [-82, 54], [-40, 50]), 4, FC); ell(g, -36, 50, 7, 6, "#2d3140", 2.5); } if (o.muffs) { line(g, qc([-102, -14], [0, -150], [102, -14]), 8, FC); for (const s of [-1, 1]) ell(g, s * 100, -4, 22, 28, o.muffs, 4.5); } if (o.tears) for (const s of [-1, 1]) { P(g, [[s * 40, 4], [s * 50, 34], [s * 40, 44], [s * 30, 34]]); fillLine(g, "#8fd0f5", 3, FC); } };
HATS.pilotcap = (g, cx, cy, o) => { g.save(); g.translate(cx, cy - 16); g.scale(0.86, 1); if (o.sideHair) sideTufts(g, o.sideHair); capShape(g, o.capCol ?? "#1f3a66", o.bandCol ?? "#14182a", o); g.restore(); g.save(); g.translate(cx, cy); extras(g, o); g.restore(); };
HATS.pillbox = (g, cx, cy, o) => { HATS.hair(g, cx, cy, o); g.save(); g.translate(cx + 30, cy - 92); g.rotate(-14 * D2R); const pb = [[-46, 0], [-42, -38], ...qc([-42, -38], [0, -48], [42, -38]), [46, 0], ...qc([46, 0], [0, 10], [-46, 0])]; softShade(g, pb, 0, -20, 50, o.hatCol ?? "#c8323a", mulc(o.hatCol ?? "#c8323a", 0.7)); P(g, pb); fillLine(g, null, 5, FC); line(g, qc([-44, -8], [0, 0], [44, -8]), 3, "#e5c158"); g.restore(); g.save(); g.translate(cx, cy); extras(g, o); g.restore(); };
HATS.hairx = (g, cx, cy, o) => { HATS.hair(g, cx, cy, o); g.save(); g.translate(cx, cy); extras(g, o); g.restore(); };
HATS.curlyx = (g, cx, cy, o) => { HATS.curly(g, cx, cy, o); g.save(); g.translate(cx, cy); extras(g, o); g.restore(); };
HATS.baldx = (g, cx, cy, o) => { HATS.bald(g, cx, cy, o); g.save(); g.translate(cx, cy); extras(g, o); g.restore(); };
HATS.beaniex = (g, cx, cy, o) => { g.save(); g.translate(cx, cy - 26); g.scale(0.84, 1); HATS.beanie(g, 0, 0, o); g.restore(); g.save(); g.translate(cx, cy); extras(g, o); g.restore(); };
HATS.capx = (g, cx, cy, o) => { g.save(); g.translate(cx, cy - 14); HATS.cap(g, 0, 0, o); g.restore(); g.save(); g.translate(cx, cy); extras(g, o); g.restore(); };
HATS.bowlerx = (g, cx, cy, o) => { HATS.bowler(g, cx, cy, o); g.save(); g.translate(cx, cy); extras(g, o); g.restore(); };
HATS.fedorax = (g, cx, cy, o) => { g.save(); g.translate(cx, cy - 30); g.scale(0.9, 1); HATS.fedora(g, 0, 0, o); g.restore(); if (o.pressCard) { g.save(); g.translate(cx + 40, cy - 92); g.rotate(-0.25); P(g, [[-22, -14], [22, -14], [22, 14], [-22, 14]]); fillLine(g, "#fff8e0", 3, FC); g.fillStyle = FC; g.font = "bold 13px sans-serif"; g.textAlign = "center"; g.fillText("PRESS", 0, 5); g.restore(); } g.save(); g.translate(cx, cy); extras(g, o); g.restore(); };
HATS.hardhatx = (g, cx, cy, o) => { g.save(); g.translate(cx, cy - 28); g.scale(0.84, 1); HATS.hardhat(g, 0, 0, o); g.restore(); g.save(); g.translate(cx, cy); extras(g, o); g.restore(); };
HATS.babyhair = (g, cx, cy, o) => { line(g, qc([cx - 6, cy - 96], [cx + 10, cy - 124], [cx + 22, cy - 100]), 6, FC); g.save(); g.translate(cx, cy); extras(g, o); g.restore(); };
HATS.spikyx = (g, cx, cy, o) => { g.save(); g.translate(cx, cy - 6); HATS.spiky(g, 0, 0, o); g.restore(); g.save(); g.translate(cx, cy); extras(g, o); g.restore(); };

// ---------- outfits ----------
const stripes = (g, x, y, n, col = "#e5c158") => { for (let i = 0; i < n; i++) line(g, [[x - 14, y + i * 9], [x + 14, y + i * 9]], 4, col); };
OUTFIT.fo = (g, b, o) => { OUTFIT.suit(g, b, { ...o, top: o.top ?? "#1f3a66", tie: o.tie ?? "#14182a", shirt: "#f6f3ee", trim: "#e5c158" });
  for (const s of [-1, 1]) { P(g, [[b.cx + s * 40, b.y0 - 2], [b.cx + s * 74, b.y0 + 4], [b.cx + s * 72, b.y0 + 18], [b.cx + s * 40, b.y0 + 14]]); fillLine(g, "#14182a", 2.5); stripes(g, b.cx + s * 57, b.y0 + 2, o.bars ?? 3); }
  // wings badge + name tag
  P(g, [[b.cx - 50, b.y0 + 44], [b.cx - 22, b.y0 + 44], [b.cx - 18, b.y0 + 50], [b.cx - 54, b.y0 + 50]]); fillLine(g, "#e5c158", 2);
  if (o.tag) { P(g, [[b.cx + 18, b.y0 + 52], [b.cx + 54, b.y0 + 52], [b.cx + 54, b.y0 + 66], [b.cx + 18, b.y0 + 66]]); fillLine(g, "#f6f3ee", 2); }
};
OUTFIT.fadress = (g, b, o) => { const c = o.top ?? "#c8323a"; g.fillStyle = c; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40);
  for (let i = -2; i <= 2; i++) line(g, [[b.cx + i * 24, b.y0 + 130], [b.cx + i * 32, b.y1 + 10]], 2.2, mulc(c, 0.72));
  g.fillStyle = mulc(c, 0.7); g.fillRect(b.x0 - 20, b.y0 + 108, b.w + 40, 12); line(g, [[b.x0 - 20, b.y0 + 108], [b.x1 + 20, b.y0 + 108]], 2.5); line(g, [[b.x0 - 20, b.y0 + 120], [b.x1 + 20, b.y0 + 120]], 2.5);
  for (const k of [52, 82]) ell(g, b.cx, b.y0 + k, 5, 5, "#e5c158", 2.5);
  const sc = o.scarf ?? "#2f6fd6"; P(g, [[b.cx - 40, b.y0 - 4], [b.cx + 40, b.y0 - 4], [b.cx + 26, b.y0 + 18], [b.cx - 26, b.y0 + 18]]); fillLine(g, sc, 3);
  P(g, [[b.cx + 6, b.y0 + 12], [b.cx + 34, b.y0 + 48], [b.cx + 16, b.y0 + 56], [b.cx - 2, b.y0 + 18]]); fillLine(g, mulc(sc, 1.15), 3);
  for (let i = 0; i < 3; i++) ell(g, b.cx - 20 + i * 18, b.y0 + 6, 3, 3, "#ffffff", 0);
  P(g, [[b.cx - 52, b.y0 + 40], [b.cx - 22, b.y0 + 40], [b.cx - 22, b.y0 + 50], [b.cx - 52, b.y0 + 50]]); fillLine(g, "#e5c158", 2);
};
OUTFIT.favest = (g, b, o) => { g.fillStyle = "#f6f3ee"; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40);
  const c = o.top ?? "#c8323a"; for (const s of [-1, 1]) { P(g, [[b.cx + s * 10, b.y0 + 20], [b.cx + s * 90, b.y0 - 20], [b.cx + s * 90, b.y1 - 40], [b.cx + s * 6, b.y1 - 40]]); fillLine(g, c, 3); }
  for (const k of [70, 100, 130]) ell(g, b.cx + 14, b.y0 + k, 4.5, 4.5, "#e5c158", 2);
  P(g, [[b.cx - 7, b.y0 + 4], [b.cx + 7, b.y0 + 4], [b.cx + 10, b.y0 + 60], [b.cx, b.y0 + 74], [b.cx - 10, b.y0 + 60]]); fillLine(g, o.tie ?? "#1f3a66", 3);
  g.fillStyle = o.pants ?? "#1f2433"; g.fillRect(b.x0 - 20, b.y1 - 40, b.w + 40, 70); line(g, [[b.x0 - 20, b.y1 - 40], [b.x1 + 20, b.y1 - 40]], 3);
};
OUTFIT.hivis = (g, b, o) => { OUTFIT.vest(g, b, { ...o, top: o.top ?? "#2f3a56" }); P(g, [[b.cx - 30, b.y0 + 160], [b.cx + 30, b.y0 + 160], [b.cx + 30, b.y0 + 186], [b.cx - 30, b.y0 + 186]]); fillLine(g, "#ffd23f", 2); };
OUTFIT.suitx = (g, b, o) => { OUTFIT.suit(g, b, o); if (o.pin) ell(g, b.cx - 40, b.y0 + 30, 8, 8, o.pin, 2.5); if (o.stars) { for (let i = 0; i < 5; i++) ell(g, b.cx, b.y0 + 20 + i * 13, 2.6, 2.6, "#ffd23f", 0); } if (o.hanky) { P(g, [[b.cx - 52, b.y0 + 36], [b.cx - 40, b.y0 + 26], [b.cx - 30, b.y0 + 36]]); fillLine(g, o.hanky, 2.5); } };
OUTFIT.tux = (g, b, o) => { OUTFIT.suit(g, b, { ...o, top: "#1e1c24", shirt: "#ffffff" }); P(g, [[b.cx - 24, b.y0 + 6], [b.cx, b.y0 + 16], [b.cx + 24, b.y0 + 6], [b.cx + 24, b.y0 + 26], [b.cx, b.y0 + 16], [b.cx - 24, b.y0 + 26]]); fillLine(g, o.bow ?? "#c0392b", 3); };
OUTFIT.hoodiex = (g, b, o) => { OUTFIT.hoodie(g, b, o); if (o.badge) { ell(g, b.cx, b.y0 + 96, 22, 22, o.badge, 3); g.fillStyle = "#fff"; g.font = "bold 16px sans-serif"; g.textAlign = "center"; g.fillText(o.badgeText ?? "", b.cx, b.y0 + 102); } };
OUTFIT.onesie = (g, b, o) => { const c = o.top ?? "#f5b3c8"; g.fillStyle = c; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40); for (let i = 0; i < 6; i++) ell(g, b.cx - 30 + (i % 3) * 30, b.y0 + 40 + Math.floor(i / 3) * 50, 7, 7, "#ffffff", 0); P(g, sup(b.cx, b.y0 + 2, 34, 12, 2, 2)); fillLine(g, "#ffffff", 3); };

// ---------- held props (drawn at the hand) ----------
PROPS.cards = (g, x, y) => { for (let i = -2; i <= 2; i++) { g.save(); g.translate(x, y); g.rotate(i * 0.22); P(g, [[-14, -48], [14, -48], [14, -6], [-14, -6]]); fillLine(g, "#ffffff", 3.5, FC); ell(g, 0, -34, 4.5, 4.5, i % 2 ? "#d2302c" : FC, 0); g.restore(); } };
PROPS.mic = (g, x, y) => { P(g, sup(x + 6, y - 22, 12, 30, 3, 3)); fillLine(g, "#2d3140", 3.5, FC); ell(g, x + 6, y - 48, 9, 7, "#555b6a", 2.5); const p = []; for (let i = 0; i <= 16; i++) p.push([x + 4 - i * 2.4 + 7 * Math.sin(i * 1.4), y + 6 + i * 7]); line(g, p, 3, "#2d3140"); };
PROPS.calc = (g, x, y) => { P(g, [[x - 26, y - 44], [x + 26, y - 44], [x + 26, y + 18], [x - 26, y + 18]]); fillLine(g, "#3b3f4c", 3.5, FC); P(g, [[x - 19, y - 38], [x + 19, y - 38], [x + 19, y - 20], [x - 19, y - 20]]); fillLine(g, "#bfe6a8", 2); for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) ell(g, x - 13 + c * 13, y - 8 + r * 9, 4, 3, "#e8e2d4", 1.5); };
PROPS.wand = (g, x, y) => { line(g, [[x, y], [x + 8, y - 70]], 13, FC); line(g, [[x, y], [x + 8, y - 70]], 8, "#ff8a1f"); line(g, [[x + 2, y - 20], [x + 7, y - 64]], 3, "#ffd9a0"); };
PROPS.broom = (g, x, y) => { line(g, [[x - 30, y + 120], [x + 24, y - 110]], 9, FC); line(g, [[x - 30, y + 120], [x + 24, y - 110]], 5, "#a8743f"); P(g, [[x - 52, y + 118], [x - 10, y + 128], [x - 24, y + 176], [x - 72, y + 160]]); fillLine(g, "#d9b24e", 3.5, FC); };
PROPS.rake = (g, x, y) => { line(g, [[x, y], [x + 150, y + 120]], 8, FC); line(g, [[x, y], [x + 150, y + 120]], 4, "#a8743f"); line(g, [[x + 132, y + 136], [x + 170, y + 100]], 8, FC); };
PROPS.gavel = (g, x, y) => { line(g, [[x, y], [x + 8, y - 46]], 9, FC); line(g, [[x, y], [x + 8, y - 46]], 5, "#8a5a32"); P(g, [[x - 18, y - 64], [x + 34, y - 58], [x + 32, y - 40], [x - 20, y - 46]]); fillLine(g, "#7a4a2a", 3.5, FC); };
PROPS.paddle = (g, x, y) => { line(g, [[x, y], [x, y - 40]], 9, FC); line(g, [[x, y], [x, y - 40]], 5, "#a8743f"); ell(g, x, y - 70, 28, 32, "#ffffff", 4); g.fillStyle = FC; g.font = "bold 24px sans-serif"; g.textAlign = "center"; g.fillText(PROPS._pn = ((PROPS._pn || 6) * 7 + 3) % 90 + 10, x, y - 61); };
PROPS.camera = (g, x, y) => { P(g, [[x - 30, y - 34], [x + 30, y - 34], [x + 30, y + 6], [x - 30, y + 6]]); fillLine(g, "#2d3140", 3.5, FC); ell(g, x, y - 14, 13, 13, "#6c7a96", 3); ell(g, x, y - 14, 6, 6, "#9fd4ff", 0); P(g, [[x - 10, y - 50], [x + 14, y - 50], [x + 14, y - 34], [x - 10, y - 34]]); fillLine(g, "#d8dde6", 3, FC); };
PROPS.notebook = (g, x, y) => { P(g, [[x - 20, y - 34], [x + 20, y - 34], [x + 20, y + 16], [x - 20, y + 16]]); fillLine(g, "#fbf6e8", 3, FC); for (let i = 0; i < 4; i++) line(g, [[x - 12, y - 22 + i * 10], [x + 12, y - 22 + i * 10]], 2, "#8a8a9a"); line(g, [[x - 22, y - 30], [x + 22, y - 30]], 5, FC); };
PROPS.buckle = (g, x, y) => { line(g, [[x - 50, y + 10], [x, y]], 10, "#3a3f4a"); P(g, [[x - 4, y - 12], [x + 22, y - 12], [x + 22, y + 12], [x - 4, y + 12]]); fillLine(g, "#c9ced6", 3, FC); };
PROPS.net = (g, x, y) => { line(g, [[x, y], [x + 40, y - 120]], 8, FC); line(g, [[x, y], [x + 40, y - 120]], 4, "#a8743f"); ell(g, x + 52, y - 156, 34, 40, "rgba(255,255,255,0.35)", 4.5); for (let i = -2; i <= 2; i++) line(g, [[x + 52 + i * 12, y - 194], [x + 52 + i * 12, y - 118]], 1.5, "#ffffff"); };
PROPS.stamp = (g, x, y) => { ell(g, x, y - 46, 14, 14, "#8a5a32", 3.5); line(g, [[x, y - 34], [x, y - 10]], 9, FC); line(g, [[x, y - 34], [x, y - 10]], 5, "#8a5a32"); P(g, [[x - 26, y - 10], [x + 26, y - 10], [x + 26, y + 6], [x - 26, y + 6]]); fillLine(g, "#c0392b", 3.5, FC); };
PROPS.drink = (g, x, y) => { P(g, [[x - 14, y - 36], [x + 14, y - 36], [x + 9, y + 4], [x - 9, y + 4]]); fillLine(g, "#ff9a4a", 3, FC); line(g, [[x + 4, y - 36], [x + 18, y - 64]], 3, FC); P(g, [[x + 2, y - 62], [x + 36, y - 74], [x + 20, y - 56]]); fillLine(g, "#ff4fa0", 2.5, FC); ell(g, x - 10, y - 40, 7, 7, "#e8253a", 2); };
PROPS.coffee2 = (g, x, y) => { PROPS.coffee(g, x, y); };
PROPS.rattle = (g, x, y) => { line(g, [[x, y], [x + 6, y - 30]], 6, FC); ell(g, x + 8, y - 44, 16, 16, "#ffd23f", 3.5); };
PROPS.suitcase = (g, x, y) => { line(g, [[x, y], [x, y + 40]], 6, FC); P(g, [[x - 34, y + 40], [x + 34, y + 40], [x + 34, y + 140], [x - 34, y + 140]]); fillLine(g, "#d9733a", 3.5, FC); line(g, [[x - 34, y + 90], [x + 34, y + 90]], 3, FC); ell(g, x - 22, y + 146, 7, 7, FC, 0); ell(g, x + 22, y + 146, 7, 7, FC, 0); };
PROPS.key = (g, x, y) => { ell(g, x, y - 14, 12, 12, "#f2c14e", 3.5); line(g, [[x, y - 2], [x, y + 30]], 7, "#f2c14e"); line(g, [[x, y + 20], [x + 10, y + 20]], 5, "#f2c14e"); };

export const CAST = {};
