import type { GameState } from './types';
/** Deterministischer Zufallsgenerator (mulberry32); der Startwert liegt im Spielstand. */
export function rnd(s: GameState): number {
  s.seed = (s.seed + 0x6D2B79F5) | 0; let t = s.seed;
  t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
export const pick = <T>(s: GameState, a: T[]): T => a[Math.floor(rnd(s) * a.length)];
export const clamp = (v: number, a: number, b: number) => v < a ? a : v > b ? b : v;
/** Tage seit 1.1.1800 (UTC-basiert, zeitzonenunabhängig) */
const EPOCH = Date.UTC(1800, 0, 1);
export function toDay(iso: string): number { const [y, m, d] = iso.split('-').map(Number); return Math.round((Date.UTC(y, m - 1, d) - EPOCH) / 864e5); }
export function ymd(day: number): [number, number, number] { const d = new Date(EPOCH + day * 864e5); return [d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate()]; }
export const MONATE = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
export function fmtDate(day: number): string { const [y, m, d] = ymd(day); return `${d}. ${MONATE[m - 1]} ${y}`; }
export function yearOf(day: number): number { return ymd(day)[0] + (ymd(day)[1] - 1) / 12; }
export const de = (v: number, dig = 0) => v.toLocaleString('de-DE', { maximumFractionDigits: dig, minimumFractionDigits: dig });
export function lerpTable(xs: number[], ys: number[], x: number): number {
  if (x <= xs[0]) return ys[0];
  for (let i = 1; i < xs.length; i++) if (x <= xs[i]) { const f = (x - xs[i - 1]) / (xs[i] - xs[i - 1]); return ys[i - 1] > 0 && ys[i] > 0 ? ys[i - 1] * (ys[i] / ys[i - 1]) ** f : ys[i - 1] + (ys[i] - ys[i - 1]) * f; }
  return ys[ys.length - 1];
}
