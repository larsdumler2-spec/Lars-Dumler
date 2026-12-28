/** Verbindet Spielgeschehen und Ton: vergleicht den Zustand vor und nach jedem Tag und hört auf den Kartenausschnitt. */
import type { GameState, Tag } from '../engine/types';
import { C, RT, atWar, enemies, friends } from '../engine/core';
import { W } from '../engine/world';
import { yearOf } from '../engine/util';
import type { MapView } from '../map/view';
import { ambience, battleNoise, marchNoise, setMood, sfx, type Noise } from './audio';
import { seen } from './units';
import { settings } from '../save/settings';

interface Shot { s: GameState; ctrl: string[]; wars: Set<number>; mine: Set<number>; bat: Set<string>; techs: number; build: number; train: number; ships: number; agenda: number; cap: Set<Tag>; fac: string; nukes: number; stab: number; won: number }
let old: Shot | null = null;
const ships = (s: GameState) => { let n = 0; for (const k in s.fleets) { const f = s.fleets[k]; if (f.o === s.player) for (const t in f.ships) n += f.ships[t as keyof typeof f.ships] ?? 0; } return n; };
const myWars = (s: GameState) => new Set(s.wars.filter(w => w.att.includes(s.player) || w.def.includes(s.player)).map(w => w.id));
const myBattles = (s: GameState) => { const r = new Set<string>(); for (const k in s.battles) { const b = s.battles[k]; if (b.a === s.player || b.d === s.player) r.add(k); } return r; };
const faction = (s: GameState) => Object.values(s.factions).find(f => f.members.includes(s.player))?.id ?? '';
function shot(s: GameState): Shot { const c = C(s, s.player); return { s, ctrl: s.prov.map(p => p.c), wars: new Set(s.wars.map(w => w.id)), mine: myWars(s), bat: myBattles(s), techs: Object.keys(c.techs).length, build: c.build.length, train: c.train.length, ships: ships(s), agenda: c.agenda.length, cap: new Set(Object.values(s.countries).filter(x => x.cap0).map(x => x.tag)), fac: faction(s), nukes: c.nukes, stab: c.stab, won: s.stats.warsWon }; }
/** Neue Partie oder Spieleraktion: Vergleichsstand erneuern, ohne Klänge auszulösen */
export function resetKlang() { old = null; }
/** Nach jedem Spieltag */
export function dayKlang(s: GameState) {
  if (!settings.sound) { old = null; return; } const o = old; const n = old = shot(s); if (!o || o.s !== s) return; const me = s.player, fr = friends(s, me), en = enemies(s, me);
  let won = 0, lost = 0; for (let i = 0; i < n.ctrl.length; i++) if (n.ctrl[i] !== o.ctrl[i]) { if (n.ctrl[i] === me && !fr.has(o.ctrl[i])) won++; else if (o.ctrl[i] === me && en.has(n.ctrl[i])) lost++; }
  let mine = false, far = false; for (const id of n.wars) if (!o.wars.has(id)) { if (n.mine.has(id)) mine = true; else far = true; } for (const id of n.mine) if (!o.mine.has(id)) mine = true;
  const cap = [...n.cap].filter(t => !o.cap.has(t)); if (mine) warSound(s); else if (far) sfx('kriegfern'); if (cap.includes(me)) sfx('niederlage'); else if (cap.some(t => en.has(t))) sfx('kapitulation');
  for (const id of o.mine) if (!n.mine.has(id)) { sfx('frieden'); break; } if (n.won > o.won) setTimeout(() => sfx('jubel'), 1800); if (n.stab < 35 && o.stab >= 35) sfx('unruhe'); if (won) sfx('einnahme'); else if (lost) sfx('verlust'); if ([...n.bat].some(k => !o.bat.has(k))) sfx('gefecht');
  if (n.techs > o.techs) sfx('forschung'); if (n.agenda > o.agenda) sfx('agenda'); if (n.build < o.build) sfx('bau'); if (n.train < o.train) sfx('ausbildung'); if (n.ships > o.ships) sfx('stapellauf'); if (n.fac !== o.fac && n.fac) sfx('buendnis');
}
export function warSound(s: GameState) { sfx(yearOf(s.day) >= 1915 ? 'krieg' : 'sturmglocke'); }
/** Merkt sich den Stand vor einer Spieleraktion; der Rückgabewert spielt danach den passenden Klang */
export function actKlang(s: GameState): () => void {
  const c = C(s, s.player), sig = () => ({ b: c.build.length, t: c.train.length, d: s.deals.length, w: s.wars.length, l: JSON.stringify(c.laws), r: c.research.map(x => x?.tech ?? '').join(), a: c.cur?.id ?? '', g: c.goals.length, f: faction(s), p: s.pacts.length, n: c.nukes, m: JSON.stringify(Object.values(s.armies).filter(x => x.o === c.tag)), v: JSON.stringify(Object.values(s.wings).filter(x => x.o === c.tag)) }); const o = sig();
  return () => { const n = sig(); if (n.n < o.n) sfx('atom'); else if (n.w > o.w) warSound(s); else if (n.b > o.b) sfx('baubeginn'); else if (n.t > o.t) sfx('werbung'); else if (n.d !== o.d) sfx('muenzen'); else if (n.l !== o.l) sfx('gesetz'); else if (n.f !== o.f && n.f) sfx('buendnis'); else if (n.g > o.g) sfx('protest'); else if (n.r !== o.r || n.a !== o.a && n.a) sfx('feder'); else if (n.p > o.p) sfx('siegel'); else if (n.v !== o.v) sfx('flugzeug'); else if (n.m !== o.m) sfx('funk'); else sfx('klick'); old = shot(s); };
}
/** Auswahl- und Marschklänge nach Truppengattung */
export function unitSound(s: GameState, ids: Iterable<number>, order?: 'marsch' | 'angriff') { const n: Record<string, number> = {}; for (const i of ids) { const t = s.divs[i]?.t; if (t) n[t] = (n[t] ?? 0) + 1; } const t = Object.keys(n).sort((a, b) => n[b] - n[a])[0]; if (!t) return; const y = yearOf(s.day); if (order === 'angriff') { sfx(y < 1915 ? 'hornsignal' : 'angriff'); return; } if (order) sfx(t === 'pz' || t === 'mot' ? 'fahrt' : t === 'kav' ? 'reiten' : 'marsch'); else sfx(t === 'pz' || t === 'mot' ? 'wahlPz' : t === 'kav' ? 'wahlKav' : 'wahl'); }
export const hostile = (s: GameState, p: number) => atWar(s, s.player, s.prov[p].c);

let last = 0, lastAmb = 0, lastMarch = 0;
/** Je Bild aufgerufen; arbeitet nur wenige Male je Sekunde */
export function mapKlang(v: MapView, s: GameState, t: number, running: boolean, all: boolean) {
  const z = v.cam.z; if (t - lastAmb > 700) { lastAmb = t; let sea = 0, n = 0; for (const x of [.2, .4, .6, .8]) for (const y of [.25, .5, .75]) { n++; if (v.provAt(v.vw * x, v.vh * y) < 0) sea++; } const q = sea / n; ambience(q * Math.min(1, .35 + z * 4), Math.max(0, 1 - z * 7) * .75 + (1 - q) * .2); setMood(enemies(s, s.player).size ? 'krieg' : s.tension > 45 ? 'spannung' : 'ruhe'); }
  if (!running || !settings.sound || !settings.battle) { last = t; return; } if (t - last < 240) return; const dt = Math.min(.5, (t - last) / 1000); last = t; const y = yearOf(s.day), vs = seen(s), l: Noise[] = []; const place = (x: number, yy: number) => { const dx = x / v.vw * 2 - 1, dy = yy / v.vh * 2 - 1, d = Math.hypot(dx, dy); return { pan: Math.max(-.85, Math.min(.85, dx)), vol: Math.max(0, 1 - Math.max(0, d - .5) * 1.1) * Math.min(1, .07 + z * 3.4) }; };
  for (const k in s.battles) { const b = s.battles[k]; if (!all && !vs.has(b.p)) continue; const [x, yy] = v.toScreen(W.P[b.p].x, W.P[b.p].y), p = place(x, yy); if (p.vol < .04) continue; l.push({ ...p, n: b.an + b.dn, pz: (RT.at[b.p] ?? []).some(d => d.t === 'pz') || (RT.divs[b.a] ?? []).some(d => d.t === 'pz' && d.path[0] === b.p) }); }
  battleNoise(l.sort((a, b) => b.vol - a.vol).slice(0, 4), y, dt);
  if (z > .2 && t - lastMarch > 1500) { let best: { d: number; p: ReturnType<typeof place>; t: string } | null = null; for (const d of RT.divs[s.player] ?? []) { if (!d.path.length || d.path[0] < 0 || s.battles[d.path[0]]) continue; const [x, yy] = v.toScreen(W.P[d.p].x, W.P[d.p].y); if (x < 0 || yy < 0 || x > v.vw || yy > v.vh) continue; const q = Math.hypot(x / v.vw - .5, yy / v.vh - .5); if (!best || q < best.d) best = { d: q, p: place(x, yy), t: d.t }; } if (best) { lastMarch = t; marchNoise(best.t === 'pz' || best.t === 'mot' ? 'motor' : best.t === 'kav' ? 'pferd' : 'fuss', best.p.vol * .5, best.p.pan); } }
}
