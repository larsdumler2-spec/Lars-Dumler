/** Aufbereitung der Kartengeometrie: gemeinsame Grenzbögen in drei Detailstufen, Provinz- und Seezonenumrisse. */
import type { World } from '../engine/world';

export interface Arc { pts: Float32Array[]; box: [number, number, number, number]; a: number; b: number; path: (Path2D | null)[] }
export interface Geo { w: number; h: number; arcs: Arc[]; box: [number, number, number, number][]; zbox: [number, number, number, number][]; rivers: { r: number; name: string; path: Path2D; box: number[] }[]; lakes: { path: Path2D; size: number }[] }
const TOL = [0, 5, 22];

/** Douglas-Peucker ohne Rekursion; Endpunkte bleiben erhalten, dadurch passen Nachbarprovinzen in jeder Stufe zusammen. */
function simplify(p: Float32Array, tol: number): Float32Array {
  const n = p.length / 2; if (n < 3 || !tol) return p; const keep = new Uint8Array(n); keep[0] = keep[n - 1] = 1; const st = [0, n - 1]; const t2 = tol * tol;
  const closed = p[0] === p[2 * n - 2] && p[1] === p[2 * n - 1];
  if (closed) { let m = 1, md = 0; for (let i = 1; i < n - 1; i++) { const d = (p[2 * i] - p[0]) ** 2 + (p[2 * i + 1] - p[1]) ** 2; if (d > md) { md = d; m = i; } } keep[m] = 1; st.length = 0; st.push(0, m, m, n - 1); }
  while (st.length) {
    const e = st.pop()!, a = st.pop()!; if (e - a < 2) continue; const ax = p[2 * a], ay = p[2 * a + 1], dx = p[2 * e] - ax, dy = p[2 * e + 1] - ay, L = dx * dx + dy * dy; let m = -1, md = t2;
    for (let i = a + 1; i < e; i++) { const x = p[2 * i] - ax, y = p[2 * i + 1] - ay; let d; if (L === 0) d = x * x + y * y; else { const u = Math.max(0, Math.min(1, (x * dx + y * dy) / L)); d = (x - u * dx) ** 2 + (y - u * dy) ** 2; } if (d > md) { md = d; m = i; } }
    if (m > 0) { keep[m] = 1; st.push(a, m, m, e); }
  }
  let c = 0; for (let i = 0; i < n; i++) c += keep[i]; if (closed && c < 4) return p; const o = new Float32Array(c * 2); let j = 0; for (let i = 0; i < n; i++) if (keep[i]) { o[j++] = p[2 * i]; o[j++] = p[2 * i + 1]; } return o;
}
const bbox = () => [1e9, 1e9, -1e9, -1e9] as [number, number, number, number];
const grow = (b: number[], c: number[]) => { b[0] = Math.min(b[0], c[0]); b[1] = Math.min(b[1], c[1]); b[2] = Math.max(b[2], c[2]); b[3] = Math.max(b[3], c[3]); };

export function buildGeo(W: World): Geo {
  const raw = W.raw; const arcs: Arc[] = raw.arcs.map(d => { const n = d.length / 2, p = new Float32Array(n * 2); let x = 0, y = 0; const box = bbox(); for (let i = 0; i < n; i++) { x += d[2 * i]; y += d[2 * i + 1]; p[2 * i] = x; p[2 * i + 1] = y; grow(box, [x, y, x, y]); } return { pts: TOL.map(t => simplify(p, t)), box, a: -1, b: -1, path: [null, null, null] }; });
  const box = raw.prov.map((p, i) => { const b = bbox(); for (const poly of p.g) for (const ring of poly) for (const k of ring) { const a = arcs[k < 0 ? ~k : k]; grow(b, a.box); if (a.a < 0) a.a = i; else if (a.a !== i) a.b = i; } return b; });
  const zbox = raw.zones.map(z => { const b = bbox(); for (const r of z.g) for (let i = 0; i < r.length; i += 2) grow(b, [r[i], r[i + 1], r[i], r[i + 1]]); return b; });
  const line = (d: number[], close: boolean) => { const p = new Path2D(); let x = d[0], y = d[1]; const b = bbox(); p.moveTo(x, y); grow(b, [x, y, x, y]); for (let i = 2; i < d.length; i += 2) { x += d[i]; y += d[i + 1]; p.lineTo(x, y); grow(b, [x, y, x, y]); } if (close) p.closePath(); return { p, b }; };
  const rivers = raw.rivers.map(([r, name, d]) => { const q = line(d, false); return { r, name, path: q.p, box: q.b as number[] }; }); const lakes = raw.lakes.map(([, , d]) => { const q = line(d, true); return { path: q.p, size: Math.max(q.b[2] - q.b[0], q.b[3] - q.b[1]) }; });
  return { w: raw.w, h: raw.h, arcs, box, zbox, rivers, lakes };
}
export function arcPath(a: Arc, lod: number): Path2D { let p = a.path[lod]; if (!p) { p = new Path2D(); const q = a.pts[lod]; p.moveTo(q[0], q[1]); for (let i = 2; i < q.length; i += 2) p.lineTo(q[i], q[i + 1]); a.path[lod] = p; } return p; }
function ringInto(p: Path2D, g: Geo, ring: number[], lod: number) { let first = true; for (const k of ring) { const rev = k < 0, q = g.arcs[rev ? ~k : k].pts[lod], n = q.length / 2; for (let j = first ? 0 : 1; j < n; j++) { const i = rev ? n - 1 - j : j; if (first && j === 0) p.moveTo(q[2 * i], q[2 * i + 1]); else p.lineTo(q[2 * i], q[2 * i + 1]); } first = false; } p.closePath(); }
const pc: Map<number, Path2D>[] = [new Map(), new Map(), new Map()], zc: Map<number, Path2D>[] = [new Map(), new Map(), new Map()];
export function provPath(W: World, g: Geo, i: number, lod: number): Path2D { let p = pc[lod].get(i); if (!p) { p = new Path2D(); for (const poly of W.raw.prov[i].g) for (const ring of poly) ringInto(p, g, ring, lod); pc[lod].set(i, p); } return p; }
/** Seegebiete liegen als eigene Koordinatenringe vor (keine gemeinsamen Bögen) */
export function zonePath(W: World, i: number, lod: number): Path2D { let p = zc[lod].get(i); if (!p) { p = new Path2D(); for (const r of W.raw.zones[i].g) { p.moveTo(r[0], r[1]); for (let k = 2; k < r.length; k += 2) p.lineTo(r[k], r[k + 1]); p.closePath(); } zc[lod].set(i, p); } return p; }
