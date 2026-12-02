// prints mid-beat frames (one still per composition) for the contact sheet
import { SEQS } from './web/story.js';
const out = [];
for (const S of SEQS) S.beats.forEach((b, i) => { const t0 = Math.max(b.t, S.a / 30), t1 = Math.min(S.beats[i + 1] ? S.beats[i + 1].t : S.b / 30, S.b / 30); const m = Math.round(((t0 + (b.mv ?? 0.45)) + t1) / 2 * 30); if (m >= S.a && m < S.b) out.push(m); });
console.log([...new Set(out)].sort((a, b) => a - b).join(','));
