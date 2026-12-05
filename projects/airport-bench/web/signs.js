// In-world sign textures (Lilita One, auto-fit text, simple painted icons). Used on real 3D boards (box faces), never as flat stickers.
export const makeSigns = (THREE, P) => {
  const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
  const ICON = {
    arrowR: (g, x, y, s, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x - s * 0.45, y - s * 0.14); g.lineTo(x + s * 0.05, y - s * 0.14); g.lineTo(x + s * 0.05, y - s * 0.38); g.lineTo(x + s * 0.48, y); g.lineTo(x + s * 0.05, y + s * 0.38); g.lineTo(x + s * 0.05, y + s * 0.14); g.lineTo(x - s * 0.45, y + s * 0.14); g.closePath(); g.fill(); },
    arrowL: (g, x, y, s, c) => { g.save(); g.translate(x, y); g.scale(-1, 1); ICON.arrowR(g, 0, 0, s, c); g.restore(); },
    arrowD: (g, x, y, s, c) => { g.save(); g.translate(x, y); g.rotate(Math.PI / 2); ICON.arrowR(g, 0, 0, s, c); g.restore(); },
    arrowDL: (g, x, y, s, c) => { g.save(); g.translate(x, y); g.rotate(Math.PI * 0.75); ICON.arrowR(g, 0, 0, s, c); g.restore(); },
    arrowU: (g, x, y, s, c) => { g.save(); g.translate(x, y); g.rotate(-Math.PI / 2); ICON.arrowR(g, 0, 0, s, c); g.restore(); },
    plane: (g, x, y, s, c) => { g.save(); g.translate(x, y); g.rotate(-0.6); g.fillStyle = c; g.beginPath();
      g.ellipse(0, 0, s * 0.46, s * 0.07, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(-s * 0.05, 0); g.lineTo(-s * 0.2, -s * 0.42); g.lineTo(-s * 0.08, -s * 0.42); g.lineTo(s * 0.14, 0); g.lineTo(-s * 0.08, s * 0.42); g.lineTo(-s * 0.2, s * 0.42); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(-s * 0.36, 0); g.lineTo(-s * 0.46, -s * 0.18); g.lineTo(-s * 0.38, -s * 0.18); g.lineTo(-s * 0.26, 0); g.lineTo(-s * 0.38, s * 0.18); g.lineTo(-s * 0.46, s * 0.18); g.closePath(); g.fill(); g.restore(); },
    cross: (g, x, y, s, c) => { g.fillStyle = c; const a = s * 0.16, b = s * 0.42; g.fillRect(x - a, y - b, 2 * a, 2 * b); g.fillRect(x - b, y - a, 2 * b, 2 * a); },
    cup: (g, x, y, s, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x - s * 0.3, y - s * 0.2); g.lineTo(x + s * 0.24, y - s * 0.2); g.lineTo(x + s * 0.18, y + s * 0.3); g.lineTo(x - s * 0.24, y + s * 0.3); g.closePath(); g.fill();
      g.lineWidth = s * 0.08; g.strokeStyle = c; g.beginPath(); g.arc(x + s * 0.27, y + s * 0.02, s * 0.12, -1.4, 1.4); g.stroke();
      for (const dx of [-0.12, 0.04]) { g.beginPath(); g.moveTo(x + s * dx, y - s * 0.28); g.bezierCurveTo(x + s * (dx - 0.08), y - s * 0.36, x + s * (dx + 0.08), y - s * 0.42, x + s * dx, y - s * 0.5); g.stroke(); } },
    x: (g, x, y, s, c) => { g.strokeStyle = c; g.lineWidth = s * 0.2; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - s * 0.32, y - s * 0.32); g.lineTo(x + s * 0.32, y + s * 0.32); g.moveTo(x + s * 0.32, y - s * 0.32); g.lineTo(x - s * 0.32, y + s * 0.32); g.stroke(); },
    exit: (g, x, y, s, c) => { g.fillStyle = c; g.beginPath(); g.arc(x + s * 0.06, y - s * 0.36, s * 0.1, 0, 7); g.fill(); g.strokeStyle = c; g.lineWidth = s * 0.1; g.lineCap = 'round';
      g.beginPath(); g.moveTo(x + s * 0.02, y - s * 0.2); g.lineTo(x - s * 0.06, y + s * 0.08); g.lineTo(x + s * 0.16, y + s * 0.4); g.moveTo(x - s * 0.06, y + s * 0.08); g.lineTo(x - s * 0.26, y + s * 0.4);
      g.moveTo(x + s * 0.02, y - s * 0.16); g.lineTo(x + s * 0.24, y - s * 0.02); g.moveTo(x + s * 0.0, y - s * 0.14); g.lineTo(x - s * 0.24, y - s * 0.04); g.stroke(); },
    wc: (g, x, y, s, c) => { g.fillStyle = c; for (const [dx, dress] of [[-0.2, false], [0.2, true]]) { g.beginPath(); g.arc(x + s * dx, y - s * 0.3, s * 0.08, 0, 7); g.fill();
      if (dress) { g.beginPath(); g.moveTo(x + s * dx, y - s * 0.2); g.lineTo(x + s * (dx + 0.14), y + s * 0.18); g.lineTo(x + s * (dx - 0.14), y + s * 0.18); g.closePath(); g.fill(); g.fillRect(x + s * (dx - 0.07), y + s * 0.18, s * 0.05, s * 0.2); g.fillRect(x + s * (dx + 0.02), y + s * 0.18, s * 0.05, s * 0.2); }
      else { g.fillRect(x + s * (dx - 0.09), y - s * 0.2, s * 0.18, s * 0.26); g.fillRect(x + s * (dx - 0.08), y + s * 0.06, s * 0.06, s * 0.32); g.fillRect(x + s * (dx + 0.02), y + s * 0.06, s * 0.06, s * 0.32); } }
      g.fillRect(x - s * 0.015, y - s * 0.42, s * 0.03, s * 0.84); },
    suitcase: (g, x, y, s, c) => { g.fillStyle = c; rr(g, x - s * 0.32, y - s * 0.16, s * 0.64, s * 0.5, s * 0.06); g.fill(); g.lineWidth = s * 0.07; g.strokeStyle = c; rr(g, x - s * 0.12, y - s * 0.32, s * 0.24, s * 0.2, s * 0.05); g.stroke(); },
    passport: (g, x, y, s, c) => { g.fillStyle = c; rr(g, x - s * 0.26, y - s * 0.36, s * 0.52, s * 0.72, s * 0.05); g.fill(); g.strokeStyle = '#ffffff55'; g.lineWidth = s * 0.05; g.beginPath(); g.arc(x, y - s * 0.04, s * 0.14, 0, 7); g.stroke(); },
  };
  const fitFont = (g, str, maxW, maxH, font) => { let s = maxH; g.font = `${s}px "${font}"`; const m = g.measureText(str).width; if (m > maxW) { s *= maxW / m; g.font = `${s}px "${font}"`; } return s; };
  /** o: { w, h, bg, fg, text, lines:[{t, s, c}], border, radius, icon, iconSide, iconCol, font, pad, stripe, stripeCol } */
  const canvas = (o) => {
    const w = o.w || 1024, h = o.h || 256, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
    const font = o.font || 'Lilita One', pad = (o.pad ?? 0.08) * h, R = o.radius ?? h * 0.1;
    g.fillStyle = o.bg || '#20242e'; rr(g, 0, 0, w, h, R); g.fill();
    if (o.grad) { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,0.16)'); gr.addColorStop(0.5, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.18)'); g.fillStyle = gr; rr(g, 0, 0, w, h, R); g.fill(); }
    if (o.stripe) { g.fillStyle = o.stripeCol || '#ffd23f'; g.fillRect(0, h - h * 0.1, w, h * 0.1); }
    if (o.border) { g.lineWidth = h * 0.045; g.strokeStyle = o.border; rr(g, g.lineWidth / 2 + 4, g.lineWidth / 2 + 4, w - g.lineWidth - 8, h - g.lineWidth - 8, Math.max(2, R - 6)); g.stroke(); }
    let x0 = pad, x1 = w - pad;
    if (o.icon) { const s = h - pad * 2, ix = o.iconSide === 'right' ? w - pad - s / 2 : pad + s / 2;
      if (o.iconBg) { g.fillStyle = o.iconBg; rr(g, ix - s / 2, pad, s, s, s * 0.14); g.fill(); }
      ICON[o.icon](g, ix, h / 2, s * (o.iconBg ? 0.82 : 1), o.iconCol || o.fg || '#fff');
      if (o.iconSide === 'right') x1 -= s + pad * 0.6; else x0 += s + pad * 0.6; }
    const lines = o.lines || [{ t: o.text || '', s: 1, c: o.fg }];
    const tot = lines.reduce((a, l) => a + (l.s ?? 1), 0), avail = h - pad * 2;
    let y = pad; g.textBaseline = 'middle';
    for (const l of lines) {
      const lh = avail * (l.s ?? 1) / tot, size = fitFont(g, l.t, x1 - x0, lh * 0.86, l.font || font);
      g.fillStyle = l.c || o.fg || '#fff'; g.textAlign = o.align || 'center';
      const tx = (o.align === 'left') ? x0 : (o.align === 'right') ? x1 : (x0 + x1) / 2;
      if (o.shadow) { g.fillStyle = o.shadow; g.fillText(l.t, tx + size * 0.04, y + lh / 2 + size * 0.05); g.fillStyle = l.c || o.fg || '#fff'; }
      g.fillText(l.t, tx, y + lh / 2 + size * 0.04); y += lh;
    }
    return c;
  };
  const tex = (o) => { const t = new THREE.CanvasTexture(canvas(o)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  return { canvas, tex, ICON, fitFont, rr };
};
