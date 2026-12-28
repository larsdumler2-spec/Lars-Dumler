/** Kartenmodi: Färbung, Schraffur und Legende aus dem Spielzustand. */
import type { MapSource } from '../map/view';
import type { GameState, Tag } from '../engine/types';
import { C, RT, atWar, factionOf, friends, hasPact, opinion, alive, enemies } from '../engine/core';
import { W } from '../engine/world';
import { IDEO_C, IDEO_N, RES_N } from '../data/rules';
import { RES } from '../engine/types';
import { supplyCap } from '../engine/military';
import { zonePower } from '../engine/navy';
import { DIV } from '../data/rules';
import { yearOf } from '../engine/util';
import { seatOf } from '../data/capitals';
import type { Gliederung } from '../data/regionen';
import type { Mode } from './store';

const ramp = (a: number[], b: number[], n: number) => Array.from({ length: n }, (_, i) => { const f = i / (n - 1); return `rgb(${a.map((v, k) => Math.round(v + (b[k] - v) * f)).join(',')})`; });
const SEQ = ramp([240, 230, 204], [122, 52, 28], 7), BLUE = ramp([236, 232, 214], [24, 74, 110], 7), GREEN = ramp([240, 234, 210], [38, 92, 58], 7);
const NONE = '#cfc8b4'; const RESC = ['#4d4a48', '#a2593c', '#3b3352', '#5d7f4c', '#b38a34', '#c8b25a'];
export interface Legend { items: [string, string][]; note?: string }
const step = (v: number, max: number, n = 7) => Math.max(0, Math.min(n - 1, Math.floor(Math.sqrt(Math.max(0, v) / max) * n)));
export function relColor(s: GameState, me: Tag, t: Tag): string {
  if (t === me) return '#3d6fa3'; if (atWar(s, me, t)) return '#a8322a'; const c = C(s, t); if (c.overlord === me || C(s, me).overlord === t) return '#7fa3c7'; const f = factionOf(s, me); if (f?.members.includes(t)) return '#4f8f8a';
  if (friends(s, me).has(t) || hasPact(s, 'garantie', me, t)) return '#86b39a'; if (hasPact(s, 'nap', me, t)) return '#c9b873'; const o = opinion(s, me, t); return o > 45 ? '#c3cf9f' : o > 10 ? '#d9d6b0' : o > -20 ? '#ddd2b8' : o > -55 ? '#dcb48f' : '#cc8a69';
}
/** Quelle für die Kartenansicht im laufenden Spiel */
export function gameSource(s: GameState, mode: Mode, focus: Tag, names: Record<string, string>, reg?: Gliederung | null): MapSource {
  const P = s.prov; const fillers: Partial<Record<Mode, (i: number) => string | null>> = {};
  const seq = (pal: string[], f: (i: number) => number, max: number) => (i: number) => { const v = f(i); return v <= 0 ? NONE : pal[step(v, max)]; };
  if (mode === 'diplomatie') { const m = new Map<Tag, string>(); fillers.diplomatie = i => { const t = P[i].o; let c = m.get(t); if (!c) m.set(t, c = relColor(s, focus, t)); return c; }; }
  if (mode === 'ideologie') fillers.ideologie = i => IDEO_C[C(s, P[i].o).ideo] + 'd8';
  if (mode === 'buendnis') { const m = new Map<Tag, string>(); fillers.buendnis = i => { const t = P[i].o; let c = m.get(t); if (!c) { const o = C(s, t).overlord; const f = factionOf(s, t) ?? (o ? factionOf(s, o) : null); m.set(t, c = f ? f.color : NONE); } return c; }; }
  if (mode === 'industrie') fillers.industrie = seq(SEQ, i => P[i].civ + P[i].mil + P[i].dock, 16);
  if (mode === 'bevoelkerung') fillers.bevoelkerung = seq(SEQ, i => P[i].pop * 1000 / W.P[i].km, 260);
  if (mode === 'infra') fillers.infra = i => BLUE[Math.min(6, Math.floor(P[i].infra * .7))];
  if (mode === 'widerstand') fillers.widerstand = i => P[i].wid < 1 ? NONE : SEQ[Math.min(6, 1 + Math.floor(P[i].wid / 16))];
  if (mode === 'rohstoffe') fillers.rohstoffe = i => { const r = P[i].res; let b = -1, v = 3; for (let k = 0; k < 5; k++) if (r[k] > v) { v = r[k]; b = k; } return b < 0 ? NONE : RESC[b]; };
  if (mode === 'nachschub') { const fr = friends(s, s.player); fillers.nachschub = i => { if (!fr.has(P[i].c)) return NONE; let q = 0; for (const d of RT.at[i] ?? []) q += DIV[d.t].sup; const r = q / supplyCap(s, i); return q === 0 ? GREEN[Math.min(6, Math.floor(supplyCap(s, i) / 5))] : r > 1.3 ? '#a8322a' : r > .9 ? '#d08a3c' : '#4d8a5a'; }; }
  if (mode === 'see') fillers.see = () => null;
  if (mode === 'regionen' && reg) { const c = regionColors(reg); fillers.regionen = i => mixHex(C(s, P[i].o)?.color ?? NONE, c[reg.of[i]], .5); }
  const f = fillers[mode]; const col = (i: number) => C(s, P[i].o)?.color ?? NONE; const caps = new Set<number>(); for (const t in s.countries) if (alive(s, t)) caps.add(C(s, t).cap);
  let zs: ((z: number) => string | null) | undefined; if (mode === 'see') zs = z => { const p = zonePower(s, s.player, z); return p.own <= 0 && p.foe <= 0 ? 'rgba(210,225,235,.05)' : p.own > p.foe * 1.2 ? 'rgba(84,146,190,.42)' : p.foe > p.own * 1.2 ? 'rgba(176,58,46,.42)' : 'rgba(208,160,70,.38)'; };
  return {
    prov: P, player: s.player, terrain: mode === 'gelaende', capitals: caps, seat: i => seatOf(W.P[i].key, yearOf(s.day)), color: t => C(s, t)?.color ?? NONE, name: t => C(s, t)?.name ?? '', adj: t => C(s, t)?.adj ?? '', region: reg?.of, regions: reg?.list, regionMode: mode === 'regionen', cap: t => C(s, t)?.cap ?? 0, cityName: n => names[n] ?? n,
    fill: mode === 'gelaende' ? undefined : f ?? col, zoneFill: zs, hatch: i => { const p = P[i]; return p.c === p.o ? null : mode === 'politisch' || mode === 'gelaende' || mode === 'regionen' ? (C(s, p.c)?.color ?? '#333') : null; },
    ver: () => `${RT.ver}:${mode}:${mode === 'diplomatie' ? focus : ''}:${mode === 'nachschub' || mode === 'see' ? Math.floor(s.day / 3) : ['politisch', 'regionen', 'gelaende', 'ideologie', 'buendnis'].includes(mode) ? '' : Math.floor(s.day / 30)}#`,
  };
}
/** Benachbarte Regionen erhalten verschiedene Helligkeiten: gierige Färbung mit fester Reihenfolge */
const RC = ['#f1dfae', '#8c4a34', '#d99a55', '#4f6b4c', '#b9c08a', '#6b4a5e', '#d8b7a0', '#46606e']; const rcc = new WeakMap<Gliederung, string[]>();
export function regionColors(g: Gliederung): string[] { let r = rcc.get(g); if (r) return r; r = []; const idx: number[] = []; for (const q of g.list) { const used = new Set<number>(); for (const i of q.p) for (const n of W.P[i].adj) { const k = idx[g.of[n]]; if (g.of[n] !== q.id && k !== undefined) used.add(k); } let k = (q.id * 3) % RC.length; for (let t = 0; t < RC.length && used.has(k); t++) k = (k + 1) % RC.length; idx[q.id] = k; r[q.id] = RC[k]; } rcc.set(g, r); return r; }
const hx = (c: string) => { if (c[0] !== '#') return [160, 150, 130]; const n = parseInt(c.length === 4 ? [...c.slice(1)].map(x => x + x).join('') : c.slice(1, 7), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
export function mixHex(a: string, b: string, f: number): string { const p = hx(a), q = hx(b); return `rgb(${p.map((v, i) => Math.round(v + (q[i] - v) * f)).join(',')})`; }
export function legend(mode: Mode, s: GameState, focus: Tag): Legend | null {
  if (mode === 'diplomatie') return { items: [['#3d6fa3', C(s, focus).name], ['#7fa3c7', 'Abhängig'], ['#4f8f8a', 'Bündnis'], ['#86b39a', 'Garantie, Durchmarsch'], ['#c9b873', 'Nichtangriffspakt'], ['#ddd2b8', 'Neutral'], ['#cc8a69', 'Feindselig'], ['#a8322a', 'Krieg']], note: 'Beziehungen aus Sicht von ' + C(s, focus).name };
  if (mode === 'regionen') return { items: [], note: 'Bundesländer, Bundesstaaten und Provinzen. Anklicken öffnet die Übersicht.' };
  if (mode === 'ideologie') return { items: Object.entries(IDEO_N).map(([k, n]) => [IDEO_C[k as 'monarchie'], n]) };
  if (mode === 'buendnis') { const l = Object.values(s.factions).filter(f => f.members.length > 1).map(f => [f.color, f.name] as [string, string]); return { items: l.length ? l : [[NONE, 'Kein Bündnis besteht']] }; }
  if (mode === 'industrie') return { items: [[NONE, 'keine'], [SEQ[1], '1'], [SEQ[3], '4'], [SEQ[5], '9'], [SEQ[6], '12 und mehr']], note: 'Fabriken und Werften je Provinz' };
  if (mode === 'bevoelkerung') return { items: [[SEQ[0], 'unter 5'], [SEQ[2], '20'], [SEQ[4], '85'], [SEQ[6], 'über 190']], note: 'Einwohner je km²' };
  if (mode === 'infra') return { items: [[BLUE[0], '1'], [BLUE[3], '5'], [BLUE[6], '9 und mehr']], note: 'Ausbaustufe der Infrastruktur' };
  if (mode === 'widerstand') return { items: [[NONE, 'ruhig'], [SEQ[2], 'gering'], [SEQ[4], 'deutlich'], [SEQ[6], 'offener Aufstand']] };
  if (mode === 'rohstoffe') return { items: RES.slice(0, 5).map((r, i) => [RESC[i], RES_N[r]]), note: 'Wichtigster Rohstoff der Provinz' };
  if (mode === 'nachschub') return { items: [[GREEN[1], 'geringe Kapazität'], [GREEN[5], 'hohe Kapazität'], ['#4d8a5a', 'versorgt'], ['#d08a3c', 'am Limit'], ['#a8322a', 'überlastet']] };
  if (mode === 'see') return { items: [['#5492be', 'Eigene Seeherrschaft'], ['#d0a046', 'Umkämpft'], ['#b03a2e', 'Gegnerische Seeherrschaft']], note: 'Flotten wirken nur im Einsatz, nicht im Hafen' }; void enemies; return null;
}
