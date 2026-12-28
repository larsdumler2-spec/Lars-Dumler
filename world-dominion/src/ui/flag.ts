/**
 * Flaggen aus einer eigenen Kurzsprache, z. B. "h k w r+* y .2". Es werden keine fremden Grafiken verwendet.
 * Wappen sind bewusst vereinfacht. Verbotene NS-Symbole werden nicht dargestellt.
 */
const COL: Record<string, string> = { k: '#1d1c1b', w: '#f3efe4', r: '#b8281f', b: '#1f3f7f', g: '#1f6b3b', y: '#e8b52c', l: '#6fa8d8', o: '#dc7420', n: '#14264d', m: '#7a1f33', e: '#8b8d8f', c: '#21a0a0' };
const col = (c: string) => c[0] === '#' ? c : COL[c] ?? '#888';
const cache = new Map<string, string>(); let uid = 0;
const starPath = (x: number, y: number, r: number, n = 5, k = .4) => { let p = ''; for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / n, q = i % 2 ? r * k : r; p += (i ? 'L' : 'M') + (x + Math.cos(a) * q).toFixed(2) + ' ' + (y + Math.sin(a) * q).toFixed(2); } return p + 'Z'; };
const jack = (x: number, y: number, w: number, h: number) => { const id = 'j' + uid++; return `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath><g clip-path="url(#${id})"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${COL.n}"/><path d="M${x} ${y}L${x + w} ${y + h}M${x + w} ${y}L${x} ${y + h}" stroke="${COL.w}" stroke-width="${h * .2}"/><path d="M${x} ${y}L${x + w} ${y + h}M${x + w} ${y}L${x} ${y + h}" stroke="${COL.r}" stroke-width="${h * .08}"/><path d="M${x + w / 2} ${y}V${y + h}M${x} ${y + h / 2}H${x + w}" stroke="${COL.w}" stroke-width="${h * .33}"/><path d="M${x + w / 2} ${y}V${y + h}M${x} ${y + h / 2}H${x + w}" stroke="${COL.r}" stroke-width="${h * .2}"/></g>`; };
function layer(t: string): string {
  const a = t.trim().split(/\s+/), op = a[0], q = a.slice(1), R = 20, B = 30; const f = (i: number, d: number) => q[i] !== undefined && !isNaN(+q[i]) ? +q[i] : d;
  if (op === 'h' || op === 'v' || op === 'h3' || op === 'v3') { const l = q.map(x => { const [c, n] = x.split('*'); return [col(c), n ? +n : 1] as const; }); const sum = l.reduce((z, x) => z + x[1], 0); let p = 0; return l.map(([c, n]) => { const s = (op[0] === 'h' ? R : B) * n / sum; const r = op[0] === 'h' ? `<rect y="${p}" width="30" height="${s + .05}" fill="${c}"/>` : `<rect x="${p}" width="${s + .05}" height="20" fill="${c}"/>`; p += s; return r; }).join(''); }
  if (op === 'p') return `<rect width="30" height="20" fill="${col(q[0])}"/>`;
  if (op === 'x') { const w = f(1, .2) * 20, cx = f(2, .5) * 30; return `<path d="M${cx} 0V20M0 10H30" stroke="${col(q[0])}" stroke-width="${w}"/>`; }
  if (op === 'n') return `<path d="M10.5 0V20M0 10H30" stroke="${col(q[0])}" stroke-width="4.6"/>` + (q[1] ? `<path d="M10.5 0V20M0 10H30" stroke="${col(q[1])}" stroke-width="2.3"/>` : '');
  if (op === 's') return `<path d="M0 0L30 20M30 0L0 20" stroke="${col(q[0])}" stroke-width="3.4"/>`;
  if (op === 'd') return `<circle cx="${f(2, .5) * 30}" cy="10" r="${f(1, .3) * 20}" fill="${col(q[0])}"/>`;
  if (op === '*') return `<path d="${starPath(f(2, .5) * 30, f(3, .5) * 20, f(1, .22) * 20)}" fill="${col(q[0])}"/>`;
  if (op === 't') return `<path d="M0 0L13 10L0 20Z" fill="${col(q[0])}"/>`;
  if (op === 't0') return `<path d="M15 4.6L18.6 9H16.8L19.6 12.4H10.4L13.2 9H11.4Z M14.3 12.4H15.7V15H14.3Z" fill="${col(q[0])}"/>`;
  if (op === 'c') return `<rect width="13" height="10" fill="${col(q[0])}"/>`; if (op === 'c0') return `<rect width="8" height="20" fill="${col(q[0])}"/>`; if (op === 'c1') return `<rect x="15" width="15" height="10" fill="${col(q[0])}"/>`;
  if (op === 'j') return jack(0, 0, 30, 20); if (op === 'uj') return jack(0, 0, 15, 10);
  if (op === 'm') { const x = f(1, .5) * 30, id = 'm' + uid++; return `<mask id="${id}"><rect width="30" height="20" fill="#fff"/><circle cx="${x + 1.5}" cy="10" r="3.9" fill="#000"/></mask><circle cx="${x}" cy="10" r="4.9" fill="${col(q[0])}" mask="url(#${id})"/>`; }
  if (op === 'q') return `<path d="M15 2.2L27 10L15 17.8L3 10Z" fill="${col(q[0])}"/>`;
  if (op === 'b') return `<rect y="${f(1, .4) * 20}" width="30" height="${f(2, .2) * 20}" fill="${col(q[0])}"/>`;
  if (op === 'a') { const x = f(1, .5) * 30; return `<path d="M${x - 3.2} 6H${x + 3.2}V10.6Q${x + 3.2} 13.6 ${x} 15Q${x - 3.2} 13.6 ${x - 3.2} 10.6Z" fill="${col(q[0])}"/><path d="M${x} 7.2V13.4M${x - 1.9} 9.2H${x + 1.9}" stroke="#0006" stroke-width=".9"/>`; }
  if (op === 'r') { let s = ''; for (let i = 0; i < 12; i++) { const an = i * Math.PI / 6; s += starPath(15 + Math.sin(an) * 6.2, 10 - Math.cos(an) * 6.2, 1.25); } return `<path d="${s}" fill="${col(q[0])}"/>`; }
  if (op === 'dg') return `<path d="M0 20L30 0V20Z" fill="${col(q[0])}"/>`;
  if (op === 'cr') { let s = ''; for (let i = 0; i < 16; i += 2) { const a1 = i * Math.PI / 8, a2 = a1 + Math.PI / 8; s += `M15 10L${(15 + Math.cos(a1) * 26).toFixed(1)} ${(10 + Math.sin(a1) * 26).toFixed(1)}L${(15 + Math.cos(a2) * 26).toFixed(1)} ${(10 + Math.sin(a2) * 26).toFixed(1)}Z`; } return `<path d="${s}" fill="${col(q[0])}"/>`; }
  return '';
}
export function flagSvg(spec: string): string { let r = cache.get(spec); if (r) return r; let body = ''; try { body = spec.split('+').map(layer).join(''); } catch { body = '<rect width="30" height="20" fill="#888"/>'; } r = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 30 20" preserveAspectRatio="none">${body}</svg>`; cache.set(spec, r); return r; }
export const flagUrl = (spec: string) => 'data:image/svg+xml,' + encodeURIComponent(flagSvg(spec));
const imgs = new Map<string, HTMLImageElement>();
/** Geladenes Bild für die Karte; null, solange es noch lädt */
export function flagImg(spec: string, onload?: () => void): HTMLImageElement | null { let i = imgs.get(spec); if (!i) { i = new Image(); i.onload = () => onload?.(); i.src = flagUrl(spec).replace('viewBox', 'width%3D%2290%22%20height%3D%2260%22%20viewBox').replace('%3Csvg%20', '%3Csvg%20'); imgs.set(spec, i); } return i.complete && i.naturalWidth ? i : null; }
