/** Staatennamen auf der Karte: Schriftzüge folgen der Ausdehnung zusammenhängender Gebiete. */
import type { World } from '../engine/world';
import { REGIONS } from '../engine/world';

export interface Label { text: string; tag: string; x: number; y: number; ang: number; size: number; gap: number; bend: number; w: number; color: string }
export interface LabelSource { prov: { o: string }[]; name(t: string): string; adj(t: string): string; cap(t: string): number }
const COLONIAL: Record<number, string> = { 27: 'Nordafrika', 28: 'Sudan', 29: 'Westafrika', 30: 'Zentralafrika', 31: 'Ostafrika', 32: 'Südafrika', 19: 'Hinterindien', 20: 'Ostindien', 26: 'Ozeanien', 36: 'Mittelamerika', 35: 'Nordamerika', 37: 'Guayana', 15: 'Arabien', 18: 'Indien', 12: 'Fernost', 11: 'Sibirien', 21: 'Südchina' };
const upper = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function buildLabels(W: World, src: LabelSource): Label[] {
  const n = W.P.length, seen = new Uint8Array(n), out: Label[] = []; const best = new Map<string, number>();
  const comps: { tag: string; l: number[]; km: number }[] = [];
  for (let i = 0; i < n; i++) { if (seen[i]) continue; const t = src.prov[i].o, l = [i]; seen[i] = 1; let km = 0; for (let h = 0; h < l.length; h++) { km += W.P[l[h]].km; for (const v of W.P[l[h]].adj) if (!seen[v] && src.prov[v].o === t && Math.abs(W.P[v].x - W.P[l[h]].x) < 20000) { seen[v] = 1; l.push(v); } } comps.push({ tag: t, l, km }); best.set(t, Math.max(best.get(t) ?? 0, km)); }
  for (const c of comps) {
    const main = c.l.includes(src.cap(c.tag)) || c.km === best.get(c.tag); if (!main && c.km < 160000) continue; let text = src.name(c.tag); if (!text) continue;
    if (!main) { const m = new Map<number, number>(); for (const i of c.l) m.set(W.P[i].region, (m.get(W.P[i].region) ?? 0) + W.P[i].km); const r = [...m].sort((a, b) => b[1] - a[1])[0][0]; const home = W.P[src.cap(c.tag)]?.region; if (r !== home && COLONIAL[r]) text = `${upper(src.adj(c.tag))}-${COLONIAL[r]}`; else if (c.km < 400000) continue; void REGIONS; }
    let sx = 0, sy = 0, sw = 0; const pts = c.l.map(i => { const p = W.P[i], u = 1.8 / Math.max(.25, Math.cos(p.lat * Math.PI / 180)), r = Math.sqrt(p.km) * u / 2, w = p.km * u * u; sx += p.x * w; sy += p.y * w; sw += w; return { x: p.x, y: p.y, r, w }; }); const mx = sx / sw, my = sy / sw;
    let xx = 0, xy = 0, yy = 0; for (const p of pts) { const dx = p.x - mx, dy = p.y - my; xx += p.w * (dx * dx + p.r * p.r / 3); yy += p.w * (dy * dy + p.r * p.r / 3); xy += p.w * dx * dy; } xx /= sw; yy /= sw; xy /= sw;
    let ang = .5 * Math.atan2(2 * xy, xx - yy); if (ang > Math.PI / 2) ang -= Math.PI; if (ang < -Math.PI / 2) ang += Math.PI; if (Math.abs(ang) > 1.15) ang = ang > 0 ? 1.15 : -1.15; const ca = Math.cos(ang), sa = Math.sin(ang);
    // Hauptachsen-Ausdehnung und Krümmung (quadratische Anpassung)
    let s2 = 0, t2 = 0, s4 = 0, s2t = 0; for (const p of pts) { const dx = p.x - mx, dy = p.y - my, u = dx * ca + dy * sa, v = -dx * sa + dy * ca; s2 += p.w * (u * u + p.r * p.r / 3); t2 += p.w * (v * v + p.r * p.r / 3); s4 += p.w * u ** 4; s2t += p.w * u * u * v; } s2 /= sw; t2 /= sw; s4 /= sw; s2t /= sw; const L = Math.sqrt(s2) * 3.0, H = Math.sqrt(t2) * 3.0; let bend = pts.length > 3 && s4 > 0 ? s2t / s4 : 0; bend = Math.max(-.9 / L, Math.min(.9 / L, bend)) * .6;
    const len = text.length; const size = Math.min(L * .86 / (len * .62), H * .5); if (size < 45) continue; const gap = Math.max(0, Math.min(size * 1.1, (L * .8 - len * size * .6) / Math.max(1, len - 1))); out.push({ text, tag: c.tag, x: mx, y: my, ang, size, gap, bend, w: len * size * .6 + gap * (len - 1), color: '#f8eed4' });
  }
  return out.sort((a, b) => b.size - a.size);
}
/** Zeichnet einen Schriftzug Buchstabe für Buchstabe entlang seiner Krümmung (Koordinaten bereits in Bildschirmpunkten) */
export function drawLabel(g: CanvasRenderingContext2D, l: Label, z: number, ox: number, oy: number, alpha: number, D: number) {
  const px = l.size * z; g.font = `${px < 15 ? 600 : 500} ${px.toFixed(1)}px "Alegreya SC", "Alegreya", serif`; const T = l.text, ws = [...T].map(c => g.measureText(c).width), gap = l.gap * z; let tot = ws.reduce((a, b) => a + b, 0) + gap * (T.length - 1); let u = -tot / 2; const ca = Math.cos(l.ang), sa = Math.sin(l.ang), b = l.bend / z;
  g.textBaseline = 'middle'; g.textAlign = 'center'; g.globalAlpha = alpha; const cx = l.x * z + ox, cy = l.y * z + oy; g.lineJoin = 'round';
  for (let i = 0; i < T.length; i++) { const m = u + ws[i] / 2, v = b * (m * m - tot * tot / 12), a = l.ang + Math.atan(2 * b * m); const x = cx + m * ca - v * sa, y = cy + m * sa + v * ca; g.setTransform(Math.cos(a) * D, Math.sin(a) * D, -Math.sin(a) * D, Math.cos(a) * D, x * D, y * D); g.strokeStyle = 'rgba(10,7,4,.5)'; g.lineWidth = px < 22 ? 2.6 : Math.min(5, px * .09); g.strokeText(T[i], 0, 0); g.fillStyle = l.color; g.fillText(T[i], 0, 0); u += ws[i] + gap; tot += 0; }
  g.globalAlpha = 1;
}
