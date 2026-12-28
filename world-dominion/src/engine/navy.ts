/** Flotte und Luftwaffe: Missionen, Seeherrschaft, Gefechte, Luftüberlegenheit, Bombardierung, Kernwaffen. */
import type { Fleet, GameState, Mission, Tag, WarShip, Wing } from './types';
import { W, REGIONS } from './world';
import { SHIP, WS, shipName } from '../data/rules';
import { C, RT, atWar, enemies, friends, log, mod, nid, year, factionOf } from './core';
import { clamp, rnd } from './util';
import { mainPort, seaRoute } from './economy';

export function fleetPower(s: GameState, f: Fleet, y = year(s)): number { const c = C(s, f.o); if (!c) return 0; let v = 0; for (const t of WS) { let p = SHIP[t].pow * f.ships[t]; if (t === 'SS') p *= 1 + mod(c, 'uboot'); if (t === 'CV') p *= y < 1935 ? .4 : y < 1940 ? .8 : 1.25; if (t === 'BB' && y > 1943) p *= .7; v += p; } return v * f.hp * (1 + mod(c, 'marine')); }
export const shipCount = (f: Fleet) => WS.reduce((a, t) => a + f.ships[t], 0);
let zc: { day: number; ver: number; m: Map<string, { own: number; foe: number }>; by: Record<number, Fleet[]> } = { day: -1, ver: -1, m: new Map(), by: {} };
/** Kräfteverhältnis aktiver Flotten in einer Seezone aus Sicht von t */
export function zonePower(s: GameState, t: Tag, z: number): { own: number; foe: number } {
  if (zc.day !== s.day || zc.ver !== RT.ver) { const by: Record<number, Fleet[]> = {}; for (const k in s.fleets) { const f = s.fleets[k]; if (f.mission !== 'hafen' && !f.path.length) (by[f.zone] ??= []).push(f); } zc = { day: s.day, ver: RT.ver, m: new Map(), by }; }
  const k = t + z; let r = zc.m.get(k); if (r) return r; r = { own: 0, foe: 0 }; const fr = friends(s, t), en = enemies(s, t); for (const f of zc.by[z] ?? []) { const p = fleetPower(s, f) * (f.mission === 'handelskrieg' ? .45 : 1); if (fr.has(f.o)) r.own += p; else if (en.has(f.o)) r.foe += p; } zc.m.set(k, r); return r;
}
/** Geschlossenes Randmeer: Der Gegner beherrscht die Küsten, und keine eigene Flotte hält dagegen (z. B. Ostsee 1939, Japanisches Binnenmeer). */
let cc: { ver: number; day: number; m: Map<string, boolean> } = { ver: -1, day: -1, m: new Map() };
export function closedSea(s: GameState, t: Tag, z: number): boolean {
  if (cc.ver !== RT.ver || cc.day !== s.day) cc = { ver: RT.ver, day: s.day, m: new Map() }; const k = t + z; let r = cc.m.get(k); if (r !== undefined) return r;
  const fr = friends(s, t), en = enemies(s, t); let a = 0, b = 0; for (const i of W.zoneProv[z]) { const c = s.prov[i].c; if (fr.has(c)) a++; else if (en.has(c)) b++; } r = false; if (b >= 3 && b >= a * 2.5) { const m = zonePower(s, t, z); r = m.own <= m.foe * 1.2 + 8; } cc.m.set(k, r); return r;
}
export function resetZones() { zc.day = -1; }
export function orderFleet(s: GameState, f: Fleet, zone: number, m: Mission): string | null {
  if (m === 'hafen') { const h = s.prov[f.home] && friends(s, f.o).has(s.prov[f.home].c) ? f.home : mainPort(s, f.o); if (h < 0) return 'Kein Hafen verfügbar.'; f.home = h; zone = W.P[h].sea[0]; }
  if (zone !== f.zone || f.path.length) { const r = seaRoute(s, f.o, [f.zone], [zone]); if (!r) return 'Kein offener Seeweg dorthin.'; f.path = r.slice(1); f.prog = 0; } f.mission = m; resetZones(); return null;
}
export function dailyNavy(s: GameState) {
  for (const k in s.fleets) { const f = s.fleets[k]; if (!shipCount(f)) { delete s.fleets[k]; continue; } if (f.path.length) { f.prog += .55; if (f.prog >= 1) { f.prog = 0; f.zone = f.path.shift()!; resetZones(); } } else if (f.mission === 'hafen') f.hp = Math.min(1, f.hp + .012); else f.hp = Math.min(1, f.hp + .002); }
  const by: Record<number, Fleet[]> = {}; for (const k in s.fleets) { const f = s.fleets[k]; if (f.mission !== 'hafen') (by[f.zone] ??= []).push(f); }
  for (const z in by) {
    const l = by[z]; if (l.length < 2) continue; const a = l.find(f => l.some(g => atWar(s, f.o, g.o))); if (!a) continue; const A = l.filter(f => friends(s, a.o).has(f.o)), B = l.filter(f => atWar(s, a.o, f.o)); if (!B.length) continue;
    const raid = A.every(f => f.mission === 'handelskrieg') || B.every(f => f.mission === 'handelskrieg'); if (rnd(s) > (raid ? .1 : .22)) continue;
    const pa = A.reduce((x, f) => x + fleetPower(s, f), 0), pb = B.reduce((x, f) => x + fleetPower(s, f), 0); if (pa < .1 || pb < .1) continue; const r = clamp(pa / pb, .1, 10); const sa = hit(s, A, .13 * r ** -.7), sb = hit(s, B, .13 * r ** .7);
    const n = W.raw.zones[+z].n, lost = (x: Record<string, number>) => WS.filter(t => x[t]).map(t => `${x[t]} ${shipName(t, year(s))}${x[t] > 1 ? (shipName(t, year(s)).endsWith('schiff') || shipName(t, year(s)) === 'U-Boot' ? 'e' : '') : ''}`).join(', ') || 'keine Schiffe'; const big = WS.reduce((q, t) => q + (sa[t] + sb[t]) * SHIP[t].pow, 0);
    if (big > 6) log(s, 'krieg', `Seegefecht (${n}): ${C(s, A[0].o).name} verliert ${lost(sa)}, ${C(s, B[0].o).name} verliert ${lost(sb)}.`, [...new Set(l.map(f => f.o))], big > 40 ? 2 : 1);
    for (const w of s.wars) { if (w.att.includes(A[0].o) !== w.att.includes(B[0].o)) { const va = WS.reduce((q, t) => q + sa[t] * SHIP[t].pow, 0), vb = WS.reduce((q, t) => q + sb[t] * SHIP[t].pow, 0); w.score[A[0].o] = (w.score[A[0].o] ?? 0) + vb * .08; w.score[B[0].o] = (w.score[B[0].o] ?? 0) + va * .08; break; } }
    for (const f of l) if (f.hp < .35 && shipCount(f)) orderFleet(s, f, f.zone, 'hafen'); resetZones();
  }
}
function hit(s: GameState, l: Fleet[], q: number): Record<WarShip, number> { const out: Record<WarShip, number> = { DD: 0, SS: 0, CA: 0, BB: 0, CV: 0 }; q = clamp(q, .02, .5); for (const f of l) { f.hp = Math.max(.1, f.hp - q * .7); for (const t of WS) { let n = 0; for (let i = 0; i < f.ships[t]; i++) if (rnd(s) < q * (t === 'BB' ? .22 : t === 'CV' ? .3 : t === 'CA' ? .4 : .5) * (1.3 - f.hp)) n++; f.ships[t] -= n; out[t] += n; } } return out; }

// ---------------------------------------------------------------- Luftwaffe
export const airRange = (y: number) => y < 1935 ? 900 : y < 1942 ? 1500 : y < 1950 ? 2400 : y < 1970 ? 4500 : 9000;
const RKM = 40000 / 72000;
export function airReach(s: GameState, t: Tag, region: number): boolean { const fr = friends(s, t), [x, y] = W.regC[region]; if (W.regP[region].some(i => fr.has(s.prov[i].c))) return true; const R = airRange(year(s)); for (const f of fr) for (const i of RT.ctrl[f] ?? []) { let dx = Math.abs(W.P[i].x - x); dx = Math.min(dx, 72000 - dx); if (Math.hypot(dx, W.P[i].y - y) * RKM * .7 < R) return true; } return false; }
export function wingsFromStock(s: GameState, t: Tag) { const c = C(s, t); for (const e of ['jag', 'bmb'] as const) { while (c.stock[e] >= 100) { c.stock[e] -= 100; addWing(s, t, e, 100); } } }
export function addWing(s: GameState, t: Tag, e: 'jag' | 'bmb', n: number, region?: number): Wing { const r = region ?? W.P[C(s, t).cap].region; const w = Object.values(s.wings).find(w => w.o === t && w.t === e && w.region === r && w.mission === 'reserve'); if (w) { w.n += n; return w; } const id = nid(s); return s.wings[id] = { id, o: t, t: e, n, region: r, mission: 'reserve' }; }
export function dailyAir(s: GameState) {
  const air: Record<string, number>[] = REGIONS.map(() => ({})); for (const k in s.wings) { const w = s.wings[k]; if (w.n < 1) { delete s.wings[k]; continue; } if (w.mission === 'reserve') continue; const c = C(s, w.o); if (!c) { delete s.wings[k]; continue; } const oil = .4 + .6 * c.d.sat[2]; const key = (w.t === 'jag' ? 'j' : w.mission === 'bodenziel' ? 'b' : 's') + w.o; air[w.region][key] = (air[w.region][key] ?? 0) + w.n * (1 + mod(c, w.t === 'jag' ? 'jagq' : 'bmbq') + mod(c, 'luft')) * oil; }
  RT.air = air;
  if (s.day % 3) return;
  for (let r = 0; r < air.length; r++) {
    const a = air[r], tags = [...new Set(Object.keys(a).map(k => k.slice(1)))]; if (tags.length < 1) continue;
    for (const t of tags) {
      const en = enemies(s, t); let foe = 0; for (const e of en) foe += a['j' + e] ?? 0; const own = [...friends(s, t)].reduce((x, f) => x + (a['j' + f] ?? 0), 0);
      if (foe > 0) { const q = clamp(.006 * foe / (own * .7 + foe * .3 + 50), 0, .02); for (const k in s.wings) { const w = s.wings[k]; if (w.o === t && w.region === r && w.mission !== 'reserve') w.n -= w.n * q * (w.t === 'bmb' ? 1.5 : 1); } }
      const st = a['s' + t]; if (st && en.size) { const tg = W.regP[r].filter(i => en.has(s.prov[i].c) && s.prov[i].civ + s.prov[i].mil + s.prov[i].dock > 0); if (tg.length) { const inter = foe / (foe + own + st * .3 + 1); const q = st / 9000 * (1 - inter * .75); for (let n = 0; n < 3; n++) { const i = tg[Math.floor(rnd(s) * tg.length)]; s.prov[i].dmg = Math.min(.8, s.prov[i].dmg + q * .06); s.prov[i].pop *= 1 - Math.min(.0004, q * .0002); } } }
    }
  }
}
/** Kernwaffeneinsatz: verheerend für alle Beteiligten, Eskalationsgefahr. */
export function nuke(s: GameState, by: Tag, p: number): string | null {
  const c = C(s, by), pr = s.prov[p], v = C(s, pr.c); if (c.nukes < 1) return 'Keine einsatzbereiten Kernwaffen.'; if (!atWar(s, by, pr.c)) return 'Nur gegen Kriegsgegner.'; c.nukes--; const dead = pr.pop * .22; pr.pop -= dead; pr.dmg = .8; pr.infra = Math.max(1, pr.infra - 3); pr.civ = Math.floor(pr.civ * .4); pr.mil = Math.floor(pr.mil * .4); pr.dock = Math.floor(pr.dock * .4);
  for (const d of RT.at[p]) { d.str *= .3; d.org = .05; } v.ws = Math.max(0, v.ws - 18); v.stab = Math.max(0, v.stab - 12); s.tension = 100; s.esk += 25; for (const t in s.countries) if (t !== by) s.countries[t].rel[by] = clamp((s.countries[t].rel[by] ?? 0) - 35, -100, 100); c.stab = Math.max(0, c.stab - 8);
  log(s, 'krieg', `${c.name} setzt eine Kernwaffe gegen ${W.P[p].name} ein. Rund ${Math.round(dead).toLocaleString('de-DE')} Tausend Menschen sterben.`, [by, pr.c], 3);
  const backers = [pr.c, ...(factionOf(s, pr.c)?.members ?? [])]; if (backers.some(t => (s.countries[t]?.nukes ?? 0) > 0) && s.esk > 40) s.over = 'atomkrieg'; return null;
}
