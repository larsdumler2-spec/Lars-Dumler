/** Gemeinsame Abfragen auf dem Spielzustand sowie flüchtige Indizes (nicht im Spielstand). */
import type { Country, Division, GameState, ModKey, Mods, Tag, War, PactType, Ideo } from './types';
import { W } from './world';
import { LAWS } from '../data/rules';
import { TECH } from '../data/techs';
import { clamp, yearOf } from './util';
import { SPIRITS } from '../data/spirits';

export interface Runtime { at: Division[][]; owned: Record<Tag, number[]>; ctrl: Record<Tag, number[]>; divs: Record<Tag, Division[]>; enemy: Record<Tag, Set<Tag>>; friend: Record<Tag, Set<Tag>>; dirty: boolean; ver: number; supply: Record<Tag, Float32Array>; air: Record<string, number>[] }
export const RT: Runtime = { at: [], owned: {}, ctrl: {}, divs: {}, enemy: {}, friend: {}, dirty: true, ver: 0, supply: {}, air: [] };

/** Indizes neu aufbauen (täglich und nach Gebiets-/Bündnisänderungen). */
export function reindex(s: GameState) {
  const at: Division[][] = Array.from({ length: s.prov.length }, () => []), owned: Record<Tag, number[]> = {}, ctrl: Record<Tag, number[]> = {}, divs: Record<Tag, Division[]> = {};
  for (const t in s.countries) { owned[t] = []; ctrl[t] = []; divs[t] = []; }
  s.prov.forEach((p, i) => { (owned[p.o] ??= []).push(i); (ctrl[p.c] ??= []).push(i); });
  for (const k in s.divs) { const d = s.divs[k]; (divs[d.o] ??= []).push(d); if (!d.sea) at[d.p].push(d); }
  RT.at = at; RT.owned = owned; RT.ctrl = ctrl; RT.divs = divs; RT.enemy = {}; RT.friend = {}; RT.dirty = false;
}
export function touch() { RT.dirty = true; RT.ver++; }
export const alive = (s: GameState, t: Tag) => !!s.countries[t] && (RT.owned[t]?.length ?? 0) > 0;
export const C = (s: GameState, t: Tag): Country => s.countries[t];
export const warsOf = (s: GameState, t: Tag): War[] => s.wars.filter(w => w.att.includes(t) || w.def.includes(t));
export const sideOf = (w: War, t: Tag): 'att' | 'def' | null => w.att.includes(t) ? 'att' : w.def.includes(t) ? 'def' : null;
export function enemies(s: GameState, t: Tag): Set<Tag> {
  const c = RT.enemy[t]; if (c) return c;
  const e = new Set<Tag>(); for (const w of s.wars) { if (w.att.includes(t)) w.def.forEach(x => e.add(x)); else if (w.def.includes(t)) w.att.forEach(x => e.add(x)); }
  return RT.enemy[t] = e;
}
export const atWar = (s: GameState, a: Tag, b: Tag) => enemies(s, a).has(b);
export function factionOf(s: GameState, t: Tag) { for (const k in s.factions) if (s.factions[k].members.includes(t)) return s.factions[k]; return null; }
export const hasPact = (s: GameState, t: PactType, a: Tag, b: Tag) => s.pacts.some(p => p.t === t && ((p.a === a && p.b === b) || (t === 'nap' && p.a === b && p.b === a)));
/** Eigene, verbündete (gemeinsam kriegführende), abhängige oder per Durchmarschrecht offene Staaten */
export function friends(s: GameState, t: Tag): Set<Tag> {
  const c = RT.friend[t]; if (c) return c;
  const f = new Set<Tag>([t]), me = s.countries[t]; if (!me) return f;
  if (me.overlord) f.add(me.overlord);
  for (const k in s.countries) { const o = s.countries[k]; if (o.overlord === t || (me.overlord && o.overlord === me.overlord)) f.add(k); }
  for (const w of s.wars) { const sd = sideOf(w, t); if (sd) w[sd].forEach(x => f.add(x)); }
  const fa = factionOf(s, t); if (fa) { const war = enemies(s, t).size > 0; fa.members.forEach(m => { if (!war || f.has(m) || enemies(s, m).size === 0 && s.countries[m]?.overlord === t) f.add(m); }); }
  for (const p of s.pacts) if (p.t === 'durchmarsch' && p.b === t) f.add(p.a);
  enemies(s, t).forEach(e => f.delete(e)); f.add(t);
  return RT.friend[t] = f;
}
export const canEnter = (s: GameState, t: Tag, p: number) => { const c = s.prov[p].c; return friends(s, t).has(c) || enemies(s, t).has(c); };

/** Alle Modifikatoren eines Staates zusammenfassen. */
export function calcMods(s: GameState, c: Country): Mods {
  const m: Mods = {}; const add = (x?: Mods) => { if (x) for (const k in x) m[k as ModKey] = (m[k as ModKey] ?? 0) + x[k as ModKey]!; };
  for (const id in c.techs) add(TECH[id]?.m);
  for (const k in c.laws) add(LAWS[k]?.opts[c.laws[k]]?.mods);
  for (const id of c.spirits) add(SPIRITS[id]?.m);
  for (const x of c.timed) add(x.mods);
  let uni = 0; for (const i of RT.owned[c.tag] ?? []) uni += s.prov[i].uni; m.forschung = (m.forschung ?? 0) + Math.min(.3, uni * .03);
  if (c.stab < 50) { const f = (50 - c.stab) / 100; for (const k of ['fabrik', 'ruestung', 'werft', 'steuern', 'pp'] as ModKey[]) m[k] = (m[k] ?? 0) - f * .8; } else { const f = (c.stab - 50) / 100; m.fabrik = (m.fabrik ?? 0) + f * .2; m.pp = (m.pp ?? 0) + f * .3; }
  if (c.money < 0) { const q = clamp(-c.money / Math.max(1, c.d.gdp) - .6, 0, 1); m.stab = (m.stab ?? 0) - q * 25; m.fabrik = (m.fabrik ?? 0) - q * .3; }
  const food = c.d.sat[5] ?? 1; if (food < .95) { m.stab = (m.stab ?? 0) - (1 - food) * 30; m.wachstum = (m.wachstum ?? 0) - (1 - food); }
  if (c.tag !== s.player) { const d = s.difficulty; m.ruestung = (m.ruestung ?? 0) + d * .1; m.fabrik = (m.fabrik ?? 0) + d * .08; m.angriff = (m.angriff ?? 0) + d * .04; m.abwehr = (m.abwehr ?? 0) + d * .04; }
  return m;
}
export const mod = (c: Country, k: ModKey) => c.d.mods[k] ?? 0;
export const year = (s: GameState) => yearOf(s.day);

/** Meinung von a über b (-100…100) */
export function opinion(s: GameState, a: Tag, b: Tag): number {
  const A = s.countries[a], B = s.countries[b]; if (!A || !B) return 0; if (a === b) return 100;
  let v = A.rel[b] ?? 0;
  if (A.ideo === B.ideo) v += 15; else v += IDEO_REL[A.ideo][B.ideo];
  const f = factionOf(s, a); if (f && f.members.includes(b)) v += 35;
  if (A.overlord === b || B.overlord === a) v += 25;
  if (atWar(s, a, b)) v -= 100;
  for (const e of enemies(s, a)) if (enemies(s, b).has(e)) { v += 20; break; }
  if (hasPact(s, 'nap', a, b)) v += 10; if (hasPact(s, 'garantie', b, a)) v += 15; if (hasPact(s, 'embargo', b, a)) v -= 25;
  for (const p of RT.owned[b] ?? []) if (s.prov[p].cores.includes(a)) { v -= 12; break; }
  return clamp(Math.round(v), -100, 100);
}
const IDEO_REL: Record<Ideo, Record<Ideo, number>> = {
  demokratie: { demokratie: 15, autoritaer: -8, faschismus: -30, kommunismus: -25, monarchie: 0 }, autoritaer: { demokratie: -5, autoritaer: 10, faschismus: 0, kommunismus: -25, monarchie: 5 },
  faschismus: { demokratie: -25, autoritaer: 0, faschismus: 15, kommunismus: -45, monarchie: -5 }, kommunismus: { demokratie: -22, autoritaer: -22, faschismus: -45, kommunismus: 15, monarchie: -28 },
  monarchie: { demokratie: -4, autoritaer: 4, faschismus: -10, kommunismus: -32, monarchie: 12 },
};
export function addRel(s: GameState, a: Tag, b: Tag, v: number) { if (a === b) return; for (const [x, y] of [[a, b], [b, a]]) { const c = s.countries[x]; if (c) c.rel[y] = clamp((c.rel[y] ?? 0) + v, -100, 100); } }
export const isMajor = (s: GameState, t: Tag) => { const c = s.countries[t]; return !!c && c.d.civ + c.d.mil + c.d.dock >= 24; };
export const name = (s: GameState, t: Tag) => s.countries[t]?.name ?? t;
export function log(s: GameState, type: GameState['log'][number]['type'], text: string, tags: Tag[], imp = 1) { s.log.push({ day: s.day, type, text, tags, imp }); if (s.log.length > 900) s.log.splice(0, s.log.length - 900); }
export function nid(s: GameState) { return s.nextId++; }
/** Grenzen zwei Staaten aneinander? */
export function borders(s: GameState, a: Tag, b: Tag) { for (const i of RT.ctrl[a] ?? []) for (const j of W.P[i].adj) if (s.prov[j].c === b) return true; return false; }
export function neighborsOf(s: GameState, a: Tag): Set<Tag> { const r = new Set<Tag>(); for (const i of RT.ctrl[a] ?? []) for (const j of W.P[i].adj) if (s.prov[j].c !== a) r.add(s.prov[j].c); return r; }
