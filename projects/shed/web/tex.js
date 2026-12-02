// Painted canvas textures + sign painter for "The Shed". Deterministic.
import * as THREE from './lib/three.module.js';
import { rng } from './paint.js';
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const hsl = (h, s, l, a = 1) => `hsla(${h},${s}%,${l}%,${a})`;
export const tx = (c, rx = 1, ry = 1) => { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };

export function bricks(seed = 1, hue = 12, sat = 48, lig = 48, mortar = '#d9cbb8') {
  const [c, g] = cv(512, 512), r = rng(seed), bw = 64, bh = 24;
  g.fillStyle = mortar; g.fillRect(0, 0, 512, 512);
  for (let row = 0; row < 512 / bh; row++) for (let col = -1; col <= 512 / bw; col++) {
    const x = col * bw + (row % 2) * bw / 2, y = row * bh, L = lig - 8 + r() * 16, H = hue + r() * 10 - 5;
    g.fillStyle = hsl(H, sat, L); g.fillRect(x + 2, y + 2, bw - 4, bh - 4);
    g.fillStyle = hsl(H, sat, L + 8, .55); g.fillRect(x + 4, y + 3, bw - 10, 3);
    g.fillStyle = hsl(H, sat, L - 12, .5); g.fillRect(x + 3, y + bh - 6, bw - 6, 3);
    if (r() < 0.15) { g.fillStyle = hsl(H, sat - 10, L - 18, .6); g.beginPath(); g.ellipse(x + r() * bw, y + bh / 2, 4, 2, 0, 0, 7); g.fill(); }
  }
  return c;
}
export function boards(seed = 2, base = '#a8784a', w = 64, vertical = true) {
  const [c, g] = cv(512, 512), r = rng(seed);
  for (let i = 0; i < 512 / w; i++) {
    const k = 0.86 + r() * 0.24; g.fillStyle = shadeHex(base, k); g.fillRect(i * w, 0, w, 512);
    for (let j = 0; j < 9; j++) { g.strokeStyle = shadeHex(base, k * 0.8, .5); g.lineWidth = 1 + r() * 2; g.beginPath(); const x = i * w + 4 + r() * (w - 8); g.moveTo(x, 0); g.bezierCurveTo(x + 5, 170, x - 5, 340, x + r() * 6 - 3, 512); g.stroke(); }
    g.fillStyle = 'rgba(40,24,14,.85)'; g.fillRect(i * w, 0, 4, 512);
    for (const y of [40, 470]) { g.fillStyle = '#3a3026'; g.beginPath(); g.arc(i * w + w / 2, y, 3, 0, 7); g.fill(); }
  }
  if (!vertical) { const [c2, g2] = cv(512, 512); g2.translate(256, 256); g2.rotate(Math.PI / 2); g2.drawImage(c, -256, -256); return c2; }
  return c;
}
export function clapboard(seed = 3, base = '#7fae8a') {
  const [c, g] = cv(512, 512), r = rng(seed), h = 40;
  for (let i = 0; i < 512 / h; i++) {
    const k = 0.92 + r() * 0.14; const gr = g.createLinearGradient(0, i * h, 0, i * h + h); gr.addColorStop(0, shadeHex(base, k * 1.08)); gr.addColorStop(1, shadeHex(base, k * 0.82));
    g.fillStyle = gr; g.fillRect(0, i * h, 512, h); g.fillStyle = 'rgba(30,30,24,.75)'; g.fillRect(0, i * h + h - 4, 512, 4);
    for (let j = 0; j < 5; j++) { g.fillStyle = shadeHex(base, 0.75, .35); g.fillRect(r() * 512, i * h + 6 + r() * 26, 40 + r() * 80, 2); }
  }
  return c;
}
export function felt(seed = 4) {
  const [c, g] = cv(256, 256), r = rng(seed); g.fillStyle = '#3d3a44'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2600; i++) { g.fillStyle = hsl(250, 8, 20 + r() * 30, .6); g.fillRect(r() * 256, r() * 256, 2, 2); }
  for (let y = 0; y < 256; y += 64) { g.fillStyle = 'rgba(20,18,26,.8)'; g.fillRect(0, y, 256, 4); }
  return c;
}
export function paving(seed = 5, base = '#c9bfae') {
  const [c, g] = cv(512, 512), r = rng(seed), s = 128;
  g.fillStyle = '#7b7266'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    g.fillStyle = shadeHex(base, 0.88 + r() * 0.2); g.fillRect(i * s + 3, j * s + 3, s - 6, s - 6);
    for (let k = 0; k < 40; k++) { g.fillStyle = shadeHex(base, 0.75 + r() * 0.4, .5); g.fillRect(i * s + 6 + r() * (s - 12), j * s + 6 + r() * (s - 12), 3, 3); }
    if (r() < 0.4) { g.fillStyle = 'rgba(90,130,60,.8)'; for (let k = 0; k < 14; k++) g.fillRect(i * s + r() * s, j * s - 2 + r() * 4, 3, 4); }
  }
  return c;
}
export function cobbles(seed = 6, base = '#8d8a96') {
  const [c, g] = cv(512, 512), r = rng(seed); g.fillStyle = '#3e3c46'; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 32) for (let x = (y / 32 % 2) * 20 - 20; x < 512; x += 40) { g.fillStyle = shadeHex(base, 0.8 + r() * 0.35); g.beginPath(); g.roundRect(x + 3, y + 3, 34, 26, 9); g.fill(); g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(x + 8, y + 6, 20, 3); }
  return c;
}
export function tarmac(seed = 7) {
  const [c, g] = cv(512, 512), r = rng(seed); g.fillStyle = '#55576a'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 5000; i++) { g.fillStyle = hsl(235, 8, 25 + r() * 30, .6); g.fillRect(r() * 512, r() * 512, 2, 2); }
  for (let i = 0; i < 6; i++) { g.strokeStyle = 'rgba(30,30,40,.6)'; g.lineWidth = 2; g.beginPath(); let x = r() * 512, y = r() * 512; g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += r() * 40 - 20; y += r() * 40 - 20; g.lineTo(x, y); } g.stroke(); }
  return c;
}
export function wallpaper(seed = 8, a = '#3f9c96', b = '#4aa8a1', motif = '#f2d27a') {
  const [c, g] = cv(256, 256); g.fillStyle = a; g.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 64) { g.fillStyle = b; g.fillRect(x, 0, 32, 256); }
  for (let y = 16; y < 256; y += 64) for (let x = 48; x < 256; x += 64) { g.fillStyle = motif; g.beginPath(); for (let k = 0; k < 4; k++) { const an = k * Math.PI / 2; g.ellipse(x + Math.cos(an) * 6, y + Math.sin(an) * 6, 6, 3, an, 0, 7); } g.fill(); }
  return c;
}
export function floor(seed = 9, base = '#b98252') {
  const [c, g] = cv(512, 512), r = rng(seed), h = 42;
  for (let row = 0; row < 512 / h + 1; row++) { let x = -r() * 200; while (x < 512) { const w = 140 + r() * 160, k = 0.85 + r() * 0.25; g.fillStyle = shadeHex(base, k); g.fillRect(x, row * h, w, h); for (let j = 0; j < 4; j++) { g.strokeStyle = shadeHex(base, k * 0.8, .45); g.lineWidth = 1.5; g.beginPath(); const y = row * h + 6 + r() * (h - 12); g.moveTo(x, y); g.bezierCurveTo(x + w / 3, y + 3, x + 2 * w / 3, y - 3, x + w, y); g.stroke(); } g.fillStyle = 'rgba(40,22,10,.8)'; g.fillRect(x, row * h, 3, h); x += w; } g.fillStyle = 'rgba(40,22,10,.8)'; g.fillRect(0, row * h, 512, 3); }
  return c;
}
export function rug(seed = 10) {
  const [c, g] = cv(512, 512); g.fillStyle = '#b8443c'; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = '#f2d27a'; g.lineWidth = 14; g.strokeRect(30, 30, 452, 452); g.strokeStyle = '#2f4f7a'; g.lineWidth = 10; g.strokeRect(60, 60, 392, 392);
  for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) { g.fillStyle = (i + j) % 2 ? '#2f4f7a' : '#f2d27a'; g.save(); g.translate(110 + i * 73, 110 + j * 73); g.rotate(Math.PI / 4); g.fillRect(-14, -14, 28, 28); g.restore(); }
  return c;
}
export function tiles(seed = 11, a = '#e8e2d6', b = '#4a8fb8') {
  const [c, g] = cv(256, 256); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = (i + j) % 2 ? a : b; g.fillRect(i * 32, j * 32, 32, 32); } g.strokeStyle = 'rgba(40,40,50,.5)'; g.lineWidth = 2; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32, 256); g.moveTo(0, i * 32); g.lineTo(256, i * 32); g.stroke(); }
  return c;
}
export function shadeHex(hex, k, a = 1) { const n = parseInt(hex.slice(1), 16); const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.max(0, Math.min(255, Math.round(v * k)))); return `rgba(${c[0]},${c[1]},${c[2]},${a})`; }

/** sign canvas: auto-fit text lines. opts {bg, fg, border, font, w, h, lines:[...], sub} */
export function sign({ w = 512, h = 256, bg = '#f6efdc', fg = '#2e211d', border = '#2e211d', lines = ['SIGN'], font = 'Lilita', pad = 26, stroke = null, bw = 14, round = 22, deco = null }) {
  const [c, g] = cv(w, h);
  g.fillStyle = border; g.beginPath(); g.roundRect(0, 0, w, h, round); g.fill();
  g.fillStyle = bg; g.beginPath(); g.roundRect(bw, bw, w - 2 * bw, h - 2 * bw, Math.max(4, round - bw / 2)); g.fill();
  if (deco) deco(g, w, h);
  const n = lines.length, lh = (h - 2 * pad) / n;
  lines.forEach((ln, i) => {
    const text = typeof ln === 'string' ? ln : ln.t, col = typeof ln === 'string' ? fg : (ln.c ?? fg), scale = typeof ln === 'string' ? 1 : (ln.s ?? 1);
    let fs = lh * 0.86 * scale; g.font = `${fs}px ${font}`; let tw = g.measureText(text).width; const maxw = w - 2 * pad - 8; if (tw > maxw) { fs *= maxw / tw; g.font = `${fs}px ${font}`; }
    g.textAlign = 'center'; g.textBaseline = 'middle'; const y = pad + lh * (i + 0.5) + fs * 0.06;
    if (stroke) { g.lineWidth = fs * 0.14; g.strokeStyle = stroke; g.lineJoin = 'round'; g.strokeText(text, w / 2, y); }
    g.fillStyle = col; g.fillText(text, w / 2, y);
  });
  return c;
}
export const starPath = (g, x, y, r0, r1, n = 5, rot = -Math.PI / 2) => { g.beginPath(); for (let k = 0; k < n * 2; k++) { const a = rot + k * Math.PI / n, r = k % 2 ? r1 : r0; k ? g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r) : g.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.closePath(); };
export function stars(g, x, y, size, n = 5, fill = '#f2c14e') { for (let i = 0; i < n; i++) { starPath(g, x + i * size * 1.15, y, size / 2, size / 4.6); g.fillStyle = fill; g.fill(); g.lineWidth = size * 0.08; g.strokeStyle = '#2e211d'; g.stroke(); } }

/** painted gourmet dish (for the art frames) */
export function dishPainting(seed = 1, bg = '#2d2a3a') {
  const [c, g] = cv(384, 384), r = rng(seed); g.fillStyle = bg; g.fillRect(0, 0, 384, 384);
  g.fillStyle = '#f6f3ee'; g.beginPath(); g.ellipse(192, 210, 160, 110, 0, 0, 7); g.fill(); g.strokeStyle = '#2e211d'; g.lineWidth = 6; g.stroke();
  g.fillStyle = '#e9e3d8'; g.beginPath(); g.ellipse(192, 210, 110, 70, 0, 0, 7); g.fill();
  const cols = ['#c0392b', '#e8a23a', '#7aa64c', '#8a4a22', '#f2c14e', '#d96aa0'];
  g.strokeStyle = cols[seed % cols.length]; g.lineWidth = 10; g.beginPath(); g.moveTo(110, 240); g.bezierCurveTo(160, 170, 220, 260, 280, 190); g.stroke();
  for (let i = 0; i < 6; i++) { g.fillStyle = cols[(i + seed) % cols.length]; g.beginPath(); g.ellipse(150 + r() * 90, 190 + r() * 40, 14 + r() * 14, 12 + r() * 10, r() * 3, 0, 7); g.fill(); g.strokeStyle = '#2e211d'; g.lineWidth = 3; g.stroke(); }
  for (let i = 0; i < 10; i++) { g.fillStyle = '#5f9a3a'; g.beginPath(); g.ellipse(170 + r() * 50, 170 + r() * 30, 7, 3, r() * 3, 0, 7); g.fill(); }
  return c;
}
