/** Heer: Wegfindung, Bewegung, Gefechte, Nachschub, Ausbildung, Besatzung, Kapitulation. */
import type { Army, Country, Division, DivType, GameState, Tag, War } from './types';
import { EQUIPS } from './types';
import { W } from './world';
import { DIV, TER } from '../data/rules';
import { C, RT, alive, atWar, canEnter, enemies, friends, log, mod, nid, reindex, sideOf, touch, warsOf, year, factionOf } from './core';
import { clamp, rnd, ymd } from './util';
import { mainPort, seaRoute } from './economy';
import { closedSea, zonePower } from './navy';

// ---------------------------------------------------------------- Wegfindung
/** Bahnverlegung: im eigenen Hinterland mit brauchbarem Netz, solange kein Feind an der Strecke steht */
function byRail(s: GameState, o: Tag, from: number, to: number) {
  const p = s.prov[from], q = s.prov[to]; if (year(s) < 1850 || p.infra < 2 || q.infra < 2) return false; const fr = friends(s, o); if (!fr.has(p.c) || !fr.has(q.c)) return false; const en = enemies(s, o); if (!en.size) return true;
  for (const n of W.P[from].adj) if (en.has(s.prov[n].c)) return false; for (const n of W.P[to].adj) if (en.has(s.prov[n].c)) return false; return true;
}
export function stepDays(s: GameState, d: Division, to: number): number {
  const a = W.P[d.p], b = W.P[to], p = s.prov[to]; let sp = DIV[d.t].speed * (1 + mod(C(s, d.o), 'tempo')) * (.62 + p.infra * .06);
  if (d.t === 'geb' && (b.t === 'gebirge' || b.t === 'huegel')) sp *= 1.35; if (atWar(s, d.o, p.c)) sp *= .55; if (d.sup < .5) sp *= .7; if (byRail(s, d.o, d.p, to)) sp *= year(s) < 1925 ? 1.6 : 2.4;
  return clamp(W.dist(d.p, to) * .8 / sp * TER[b.t].move, 1, 45) * (a.adj.includes(to) ? 1 : 1.5);
}
/** Dijkstra über betretbare Provinzen. hostile=false: nur eigenes/verbündetes Gebiet. */
export function landPath(s: GameState, o: Tag, from: number, to: number, hostile = true): number[] | null {
  if (from === to) return []; const fr = friends(s, o), en = enemies(s, o); const dist = new Map<number, number>([[from, 0]]), prev = new Map<number, number>(); const open: [number, number][] = [[0, from]];
  while (open.length) {
    let bi = 0; for (let i = 1; i < open.length; i++) if (open[i][0] < open[bi][0]) bi = i; const [g, u] = open[bi]; open[bi] = open[open.length - 1]; open.pop(); if (g > (dist.get(u) ?? 1e9)) continue;
    if (u === to) { const r = [to]; let k = to; while ((k = prev.get(k)!) !== from) r.push(k); return r.reverse(); }
    for (const v of W.P[u].adj) { const c = s.prov[v].c; const e = en.has(c); if (!fr.has(c) && !(e && (hostile || v === to))) continue; const w = g + W.dist(u, v) * TER[W.P[v].t].move * (1.3 - s.prov[v].infra * .05) * (e ? 1.8 : 1); if (w < (dist.get(v) ?? 1e9)) { dist.set(v, w); prev.set(v, u); open.push([w, v]); } }
  }
  return null;
}
/** Marschbefehl; nutzt bei Bedarf den Seeweg. Rückgabe: Fehlermeldung oder null. */
export function orderMove(s: GameState, d: Division, to: number, append = false): string | null {
  if (d.sea) return 'Die Division ist auf See.'; if (d.p === to && !append) { d.path = []; d.prog = 0; return null; }
  if (!canEnter(s, d.o, to)) return 'Kein Durchmarschrecht: Dieses Gebiet gehört weder dir noch einem Verbündeten oder Kriegsgegner.';
  const from = append && d.path.length ? Math.abs(d.path[d.path.length - 1] < 0 ? -d.path[d.path.length - 1] - 1 : d.path[d.path.length - 1]) : d.p; let p = landPath(s, d.o, from, to);
  if (!p) { const r = seaMove(s, d, from, to); if (typeof r === 'string') return r; p = r; } const old = d.path[0]; d.path = append ? d.path.concat(p) : p; if (d.path[0] !== old) d.prog = 0; d.ret = false; return null;
}
function seaMove(s: GameState, d: Division, from: number, to: number): number[] | string {
  const fr = friends(s, d.o); const reach = new Map<number, number>([[from, -1]]), q = [from]; const ports: number[] = [];
  for (let h = 0; h < q.length; h++) { const u = q[h]; if (s.prov[u].hafen > 0 && W.P[u].sea.length) ports.push(u); if (ports.length > 14) break; for (const v of W.P[u].adj) if (!reach.has(v) && fr.has(s.prov[v].c)) { reach.set(v, u); q.push(v); } }
  if (!ports.length) return 'Kein erreichbarer Hafen zur Einschiffung.';
  // Zielküste: Ziel selbst oder nächster befreundeter Hafen mit Landweg dorthin
  let land = W.P[to].sea.length ? to : -1; let tail: number[] = [];
  if (land < 0) { const seen = new Map<number, number>([[to, -1]]), qq = [to]; for (let h = 0; h < qq.length && land < 0; h++) { const u = qq[h]; if (u !== to && W.P[u].sea.length && s.prov[u].hafen > 0 && fr.has(s.prov[u].c)) { land = u; let k = u; while ((k = seen.get(k)!) >= 0) tail.push(k); break; } for (const v of W.P[u].adj) if (!seen.has(v) && fr.has(s.prov[v].c)) { seen.set(v, u); qq.push(v); } } }
  if (land < 0) return 'Das Ziel ist weder über Land noch über See erreichbar.';
  let best: { p: number; r: number[] } | null = null; for (const p of ports) { const r = seaRoute(s, d.o, W.P[p].sea, W.P[land].sea); if (r && (!best || r.length < best.r.length)) best = { p, r }; if (best && best.r.length <= 1) break; }
  if (!best) return 'Kein offener Seeweg (Meerenge oder Kanal in Feindeshand).';
  const hostile = atWar(s, d.o, s.prov[land].c);
  if (hostile) { for (const z of best.r) { const m = zonePower(s, d.o, z); if (m.foe > m.own * 1.15 + 1) return `Keine Seeherrschaft: ${W.raw.zones[z].n} wird vom Gegner beherrscht. Verlege Flotten dorthin.`; } }
  else if (enemies(s, d.o).size) for (const z of best.r) { const m = zonePower(s, d.o, z); if (m.foe > m.own * 1.6 + 8) return `Der Seeweg ist zu gefährlich: ${W.raw.zones[z].n} wird vom Gegner beherrscht.`; }
  if (enemies(s, d.o).size) for (const z of best.r) if (closedSea(s, d.o, z)) return `${W.raw.zones[z].n} ist gesperrt: Der Gegner beherrscht die Küsten. Nur eine überlegene Flotte auf Patrouille öffnet den Weg.`;
  if (C(s, d.o).tr < 4) return 'Zu wenige Transportschiffe (mindestens 4 nötig).';
  const head: number[] = []; let k = best.p; while (k !== from) { head.push(k); k = reach.get(k)!; } return [...head.reverse(), -(land + 1), ...tail];
}
export function seaDays(s: GameState, o: Tag, from: number, to: number) { const r = seaRoute(s, o, W.P[from].sea, W.P[to].sea); return r ? 3 + r.length * 2.2 : 60; }

// ---------------------------------------------------------------- Aufstellung
export function spawnDiv(s: GameState, o: Tag, t: DivType, p: number, str = 1, exp = 0): Division { const id = nid(s); const d: Division = { id, o, t, p, path: [], prog: 0, org: .9, str, exp, sup: 1, army: 0, dug: 0 }; s.divs[id] = d; return d; }
export function canTrain(s: GameState, c: Country, t: DivType): string | null { const q = DIV[t]; if (q.tech && !c.techs[q.tech]) return 'Technologie fehlt.'; if (mpFree(s, c) < q.men) return 'Zu wenige Wehrfähige.'; return null; }
export function mpUsed(s: GameState, c: Country) { let u = 0; for (const d of RT.divs[c.tag] ?? []) u += DIV[d.t].men * d.str; for (const j of c.train) u += DIV[j.t].men; return u; }
export const mpFree = (s: GameState, c: Country) => Math.max(0, c.mp);
export function startTrain(s: GameState, c: Country, t: DivType, p?: number): string | null { const e = canTrain(s, c, t); if (e) return e; c.mp -= DIV[t].men; c.train.push({ t, prog: 0, p: p ?? c.cap }); return null; }
export function dailyTraining(s: GameState, c: Country) {
  for (let i = 0; i < c.train.length; i++) {
    const j = c.train[i], q = DIV[j.t]; if (j.prog < 1) { j.prog += (1 + mod(c, 'ausbildung') + (enemies(s, c.tag).size ? .25 : 0)) / q.days; continue; }
    let f = 1; for (const e in q.eq) f = Math.min(f, c.stock[e as 'inf'] / q.eq[e as 'inf']!); if (f < .5) continue; f = Math.min(1, f);
    for (const e in q.eq) c.stock[e as 'inf'] -= q.eq[e as 'inf']! * f; let p = j.p; if (s.prov[p]?.c !== c.tag) p = s.prov[c.cap]?.c === c.tag ? c.cap : (RT.ctrl[c.tag] ?? [])[0]; if (p === undefined) continue;
    const d = spawnDiv(s, c.tag, j.t, p, f); RT.at[p]?.push(d); (RT.divs[c.tag] ??= []).push(d); c.train.splice(i--, 1);
    const auto = Object.values(s.armies).find(a => a.o === c.tag && a.auto); if (auto && c.tag === s.player) d.army = auto.id;
  }
  // Wehrfähige wachsen auf die gesetzliche Obergrenze zu
  const cap = Math.max(0, c.d.mpMax - mpUsed(s, c)); c.mp += (cap - c.mp) * (cap > c.mp ? .004 : .02);
}

// ---------------------------------------------------------------- Nachschub
/** Winter in Osteuropa, Nordasien und Hochgebirgen: Nachschub und Angriff leiden */
export function cold(s: GameState, i: number) { const m = ymd(s.day)[1], p = W.P[i]; return (m >= 11 || m <= 3) && ((p.lat > 49 && p.lon > 26 && p.lon < 180) || p.lat > 60 || (p.t === 'gebirge' && p.lat > 32)); }
export function supplyCap(s: GameState, i: number) { const p = s.prov[i], q = W.P[i]; return (5 + p.infra * 1.7 + p.hafen * .8 + Math.min(4, p.pop / 1500)) * (q.t === 'wueste' || q.t === 'tundra' ? .6 : q.t === 'dschungel' || q.t === 'gebirge' ? .75 : 1) * (1 - p.dmg * .5); }
export function runSupply(s: GameState) {
  const done = new Set<string>();
  for (const t in s.countries) {
    const ds = RT.divs[t]; if (!ds?.length) continue; const fr = friends(s, t); const war = enemies(s, t).size > 0; const seen = new Uint8Array(s.prov.length), dep = new Float32Array(s.prov.length); const c = C(s, t), q: number[] = [];
    if (war) {
      const add = (i: number) => { if (i >= 0 && !seen[i] && fr.has(s.prov[i].c)) { seen[i] = 1; q.push(i); } };
      add(c.cap); for (const f of fr) if (s.countries[f] && alive(s, f) && !s.countries[f].cap0) add(s.countries[f].cap); const mp = mainPort(s, t); add(mp);
      const flood = () => { for (let h = 0; h < q.length; h++) for (const v of W.P[q[h]].adj) { if (!seen[v] && seen[q[h]] && !fr.has(s.prov[v].o)) dep[v] = dep[q[h]] + Math.max(.35, 1.25 - s.prov[v].infra * .12) * W.dist(q[h], v) / 280; add(v); } }; flood();
      if (mp >= 0) { for (const f of fr) for (const i of RT.ctrl[f] ?? []) if (!seen[i] && s.prov[i].hafen > 0 && W.P[i].sea.some(z => { const m = zonePower(s, t, z); return m.foe <= m.own * 2 + 3 && !closedSea(s, t, z); })) add(i); flood(); }
    }
    for (const d of ds) {
      if (d.sea) { d.sup = .8; continue; } let v = 1; if (war && !seen[d.p]) v = .1; else { let n = 0; for (const x of RT.at[d.p]) n += DIV[x.t].sup; const cap = supplyCap(s, d.p) * (1 + mod(c, 'versorgung')) * (fr.has(s.prov[d.p].o) ? 1.25 : 1); v = clamp(cap / Math.max(.1, n), .25, 1) / (1 + Math.max(0, dep[d.p] - 1.5) * .1 / (1 + Math.max(-.4, mod(c, 'versorgung')) * 1.5)); if (cold(s, d.p) && fr.has(s.prov[d.p].o) === false) v *= .72; const nx = d.path[0]; if (nx !== undefined && nx >= 0 && atWar(s, d.o, s.prov[nx].c)) v *= .97; }
      d.sup += clamp(v - d.sup, -.22, .35);
    } done.add(t);
  }
}

// ---------------------------------------------------------------- Kampfwerte
export function divPower(s: GameState, d: Division, attack: boolean): number {
  const q = DIV[d.t], c = C(s, d.o), m = c.d.mods; const inf = 1 + (m.infq ?? 0), art = 1 + (m.artq ?? 0), pz = 1 + (m.pzq ?? 0);
  let v = (attack ? q.att : q.def) * (d.t === 'pz' ? pz * .75 + inf * .15 + art * .1 : inf * .68 + art * .32); if (attack) v *= 1 + (m.angriff ?? 0) + (d.t === 'pz' || d.t === 'mot' ? (m.durchbruch ?? 0) : 0); else v *= (1 + (m.abwehr ?? 0)) * (1 + d.dug * .24);
  return v * d.str * (.35 + .65 * d.org) * (.35 + .65 * d.sup) * (1 + d.exp * .3) * (1 + (m.org ?? 0) * .5) * (.85 + c.ws * .003);
}
const terr = (d: Division, p: number, attack: boolean) => { const t = TER[W.P[p].t]; let v = attack ? t.att : t.def; if (d.t === 'geb' && (W.P[p].t === 'gebirge' || W.P[p].t === 'huegel')) v *= attack ? 1.35 : 1.15; if (d.t === 'pz' && W.P[p].t !== 'ebene' && W.P[p].t !== 'wueste') v *= .75; if (d.t === 'kav' && W.P[p].t === 'ebene') v *= 1.05; return v; };
function armySkill(s: GameState, d: Division) { const a = s.armies[d.army]; return a ? 1 + a.skill * .035 : 1; }
/** Voraussichtliches Kräfteverhältnis für Anzeige und KI */
export function estimate(s: GameState, o: Tag, divs: Division[], p: number): { att: number; def: number; ratio: number } {
  const def = RT.at[p].filter(d => atWar(s, o, d.o)); const dirs = Math.max(1, new Set(divs.map(d => d.p)).size), w = width(p, dirs); const top = (a: number[]) => a.sort((x, y) => y - x).slice(0, w).reduce((x, y) => x + y, 0) + a.slice(w).reduce((x, y) => x + y, 0) * .25;
  const A = top(divs.map(d => divPower(s, d, true) * terr(d, p, true))) * airMod(s, p, o) * flank(dirs), D = top(def.map(d => divPower(s, d, false) * terr(d, p, false))) * (1 + s.prov[p].fort * .12) * (def[0] ? airMod(s, p, def[0].o) : 1); return { att: A, def: D, ratio: D < .01 ? 99 : A / D };
}
/** Angriffe aus mehreren Richtungen: +9 % je weiterer Richtung, höchstens +36 % */
export const flank = (dirs: number) => 1 + .09 * Math.min(4, dirs - 1);
export const width = (p: number, dirs: number) => Math.max(3, Math.round((6 + dirs * 3) * TER[W.P[p].t].width));
/** Luftlage: Zu-/Abschlag aus Jäger-Überlegenheit und Bodenunterstützung im Operationsgebiet */
export function airMod(s: GameState, p: number, o: Tag): number {
  const a = RT.air[W.P[p].region]; if (!a) return 1; let own = 0, foe = 0, cas = 0; const fr = friends(s, o), en = enemies(s, o);
  for (const k in a) { const t = k.slice(1), v = a[k]; if (k[0] === 'j') { if (fr.has(t)) own += v; else if (en.has(t)) foe += v; } else if (k[0] === 'b' && fr.has(t)) cas += v; }
  const sup = own + foe < 20 ? 0 : (own - foe) / (own + foe); return 1 + sup * .15 + clamp(cas / 1800, 0, .22) * (.6 + sup * .4);
}

// ---------------------------------------------------------------- Tagesablauf
export function capture(s: GameState, p: number, by: Tag) {
  const pr = s.prov[p], old = pr.c; if (old === by) return; let to = by, freed: Tag | null = null; const fr = friends(s, by);
  // Befreite Gebiete gehen an den verbündeten Eigentümer zurück
  if (pr.o !== by && fr.has(pr.o) && s.countries[pr.o] && !s.countries[pr.o].cap0) to = pr.o; else if (pr.o !== by && fr.has(pr.o) && s.countries[pr.o]?.cap0) { to = pr.o; freed = pr.o; }
  pr.c = to; pr.wid = to === pr.o || pr.cores.includes(to) ? Math.min(pr.wid, 10) : Math.max(10, pr.wid * .6); pr.dmg = clamp(pr.dmg + .08, 0, .8);
  for (const w of s.wars) { const a = sideOf(w, by); if (a && sideOf(w, old) && sideOf(w, old) !== a) w.score[by] = (w.score[by] ?? 0) + 1 + pr.vp * .6; }
  if (by === s.player) s.stats.provWon++; touch(); reindex(s);
  if (freed && surrender(s, freed) < .35) { C(s, freed).cap0 = false; log(s, 'krieg', `${C(s, freed).name} kehrt in den Krieg zurück.`, [freed, by], 2); }
  // Luftgeschwader und Flotten im eroberten Hafen ausweichen lassen
  for (const k in s.fleets) { const f = s.fleets[k]; if (f.home === p && !fr.has(f.o)) { const h = mainPort(s, f.o); if (h >= 0) { f.home = h; } else { delete s.fleets[k]; } } }
}
export function dailyMilitary(s: GameState) {
  // 1) Seetransporte
  for (const k in s.divs) {
    const d = s.divs[k]; if (!d.sea) continue; d.sea -= 1; if (d.sea > 0) { const z = W.P[-d.path[0] - 1]?.sea[0]; if (z !== undefined && rnd(s) < .25) { const m = zonePower(s, d.o, z); if (m.foe > m.own * 1.3 + 2) { d.str -= .06; d.org = Math.max(.05, d.org - .1); if (d.str < .15) { delete s.divs[k]; loseMen(s, d.o, DIV[d.t].men * .5); touch(); } } } continue; }
    d.sea = undefined; const to = -d.path[0] - 1; const c = s.prov[to].c; const foe = atWar(s, d.o, c) ? RT.at[to].filter(x => atWar(s, d.o, x.o)) : [];
    if (atWar(s, d.o, c) || friends(s, d.o).has(c)) {
      if (foe.length) { // Landung unter Feuer: wird als Gefecht von See aus geführt
        const A = divPower(s, d, true) * terr(d, to, true) * (.45 + mod(C(s, d.o), 'landung') + (d.t === 'mar' ? .35 : 0)) * airMod(s, to, d.o); let D = 0; for (const x of foe.slice(0, 6)) D += divPower(s, x, false) * terr(x, to, false) * (1 + s.prov[to].fort * .12); D /= Math.max(1, landers(s, d.o, to));
        const r = A / Math.max(.1, D); d.org -= clamp(.12 / Math.sqrt(r), .04, .4); d.str -= clamp(.05 / Math.sqrt(r), .01, .15); for (const x of foe.slice(0, 6)) { x.org = Math.max(0, x.org - clamp(.05 * Math.sqrt(r), .01, .15) / Math.sqrt(foe.length)); x.str -= .008 * Math.sqrt(r); }
        if (d.org < .1 || d.str < .15) { loseMen(s, d.o, DIV[d.t].men * .6); delete s.divs[k]; touch(); } else { d.sea = 1; if (foe.every(x => x.org < .12)) foe.forEach(x => retreat(s, x)); } continue;
      }
      d.p = to; d.path.shift(); d.prog = 0; d.dug = 0; RT.at[to].push(d); if (atWar(s, d.o, c)) capture(s, to, d.o);
    } else { const h = mainPort(s, d.o); if (h < 0) delete s.divs[k]; else { d.p = h; d.path = []; RT.at[h].push(d); } }
  }
  if (RT.dirty) reindex(s);
  // 2) Angriffe je Zielprovinz sammeln
  const atk: Record<number, Division[]> = {}; for (const k in s.divs) { const d = s.divs[k]; if (d.sea || !d.path.length || d.path[0] < 0 || d.ret) continue; const to = d.path[0]; if (atWar(s, d.o, s.prov[to].c) && RT.at[to].some(x => atWar(s, d.o, x.o) && !x.ret)) (atk[to] ??= []).push(d); }
  const fighting = new Set<number>(); const nb: GameState['battles'] = {};
  for (const k in atk) {
    const p = +k, A = atk[p].filter(d => d.org > .12), dirs = new Set(A.map(d => d.p)).size; if (!A.length) { atk[p].forEach(d => { d.path = []; d.prog = 0; }); continue; } const D = RT.at[p].filter(x => !x.ret && A.some(a => atWar(s, a.o, x.o))); if (!D.length) continue;
    const w = width(p, dirs), pw = (l: Division[], at: boolean) => l.map(d => ({ d, v: divPower(s, d, at) * terr(d, p, at) * armySkill(s, d) * (at && W.strait.has(d.p + '-' + p) ? .65 : 1) })).sort((a, b) => b.v - a.v).slice(0, w);
    const a = pw(A, true), d = pw(D, false); let PA = a.reduce((x, y) => x + y.v, 0) * airMod(s, p, A[0].o) * flank(dirs), PD = d.reduce((x, y) => x + y.v, 0) * airMod(s, p, D[0].o) * (1 + s.prov[p].fort * .12); const luck = .88 + rnd(s) * .24; PA *= luck; const r = clamp(PA / Math.max(.05, PD), .08, 12);
    const la = clamp(.044 * r ** -.8, .006, .16), ld = clamp(.062 * r ** .95, .006, .3);
    for (const { d: x } of a) { const hard = 1 - DIV[x.t].hard * .35; x.org = Math.max(0, x.org - la); const l = la * .13 * hard * x.str; x.str -= l; loseMen(s, x.o, DIV[x.t].men * l); x.exp = Math.min(1, x.exp + .0022); fighting.add(x.id); }
    for (const { d: x } of d) { x.org = Math.max(0, x.org - ld); const l = ld * .1 * x.str; x.str -= l; loseMen(s, x.o, DIV[x.t].men * l); x.exp = Math.min(1, x.exp + .0018); x.dug = Math.max(0, x.dug - .015); fighting.add(x.id); }
    s.prov[p].dmg = Math.min(.8, s.prov[p].dmg + .004); const old = s.battles[p]; nb[p] = { p, a: A[0].o, d: D[0].o, r: PA / (PA + PD), days: (old?.days ?? 0) + 1, an: A.length, dn: D.length };
    for (const x of D) if (x.org < .06 || x.str < .12) retreat(s, x); for (const x of A) if (x.org < .1 || x.str < .12) { x.path = []; x.prog = 0; }
    if (D.every(x => x.ret || !s.divs[x.id])) { delete nb[p]; if ((old?.days ?? 0) > 3 && (A.length > 5 || D.length > 5)) for (const wv of s.wars) if (sideOf(wv, A[0].o) && sideOf(wv, D[0].o)) wv.score[A[0].o] = (wv.score[A[0].o] ?? 0) + Math.min(6, D.length * .4); }
  }
  s.battles = nb;
  // 3) Bewegung und Erholung
  for (const k in s.divs) {
    const d = s.divs[k]; if (d.sea) continue; const c = C(s, d.o); const f = fighting.has(d.id);
    if (d.ret && !d.path.length) { if (atWar(s, d.o, s.prov[d.p].c)) { retreat(s, d); if (!s.divs[k]) continue; } else d.ret = false; }
    if (d.path.length && !(f && RT.at[d.p].includes(d) && nb[d.path[0]])) {
      const n = d.path[0];
      if (n < 0) { const to = -n - 1; if (c.tr < 4) { d.path = []; } else { d.sea = seaDays(s, d.o, d.p, to); d.dug = 0; const l = RT.at[d.p]; const i = l.indexOf(d); if (i >= 0) l.splice(i, 1); continue; } }
      else if (!canEnter(s, d.o, n) && !d.ret) { d.path = []; d.prog = 0; }
      else if (atWar(s, d.o, s.prov[n].c) && RT.at[n].some(x => atWar(s, d.o, x.o) && !x.ret)) { /* Gefecht läuft */ if (d.org <= .12) { d.path = []; d.prog = 0; } }
      else { d.prog += 1 / stepDays(s, d, n); d.dug = 0; if (d.prog >= 1) { const l = RT.at[d.p]; const i = l.indexOf(d); if (i >= 0) l.splice(i, 1); d.p = n; d.prog = 0; d.path.shift(); RT.at[n].push(d); if (atWar(s, d.o, s.prov[n].c)) { capture(s, n, d.o); d.org = Math.max(.05, d.org - .015); } if (!d.path.length) d.ret = false; } }
    } else if (!f) d.dug = Math.min(1, d.dug + .05);
    if (!f) { const base = d.path.length ? .012 : nb[d.p] ? .018 : .04; d.org = Math.min(1, d.org + base * d.sup * (1 + mod(c, 'org'))); } if (d.sup < .3) { d.org = Math.max(.02, d.org - .02); d.str -= .006; }
    if (d.str < .1) { delete s.divs[k]; touch(); }
  }
  if (RT.dirty) reindex(s);
}
const landers = (s: GameState, o: Tag, to: number) => { let n = 0; for (const x of RT.divs[o] ?? []) if (x.sea && x.path[0] === -(to + 1)) n++; return n; };
function loseMen(s: GameState, t: Tag, k: number) { const c = C(s, t); if (!c) return; for (const w of s.wars) if (sideOf(w, t)) { w.loss[t] = (w.loss[t] ?? 0) + k; break; } }
function retreat(s: GameState, d: Division) {
  if (!s.divs[d.id]) return; const fr = friends(s, d.o); let best = -1, bv = -1e9; for (const v of W.P[d.p].adj) { if (!fr.has(s.prov[v].c)) continue; const val = -W.dist(d.p, v) / 100 + RT.at[v].filter(x => fr.has(x.o)).length * .5 - (Object.values(s.battles).some(b => b.p === v) ? 4 : 0) + (v === C(s, d.o).cap ? 1 : 0); if (val > bv) { bv = val; best = v; } }
  if (best < 0) { loseMen(s, d.o, DIV[d.t].men * d.str); delete s.divs[d.id]; const i = RT.at[d.p].indexOf(d); if (i >= 0) RT.at[d.p].splice(i, 1); touch(); return; }
  d.ret = true; d.path = [best]; d.prog = .55; d.dug = 0; d.str *= .97;
}
/** Wöchentlich: Verstärkung aus Lagern und Wehrpool */
export function reinforce(s: GameState, c: Country) {
  const ds = (RT.divs[c.tag] ?? []).filter(d => d.str < .995 && !d.sea && d.sup > .3); if (!ds.length) return; ds.sort((a, b) => b.str - a.str);
  for (const d of ds) { const q = DIV[d.t]; let g = Math.min(.12, 1 - d.str); if (c.mp < q.men * g) g = Math.max(0, c.mp / q.men); for (const e in q.eq) g = Math.min(g, Math.max(0, c.stock[e as 'inf']) / q.eq[e as 'inf']!); if (g <= .001) continue; for (const e in q.eq) c.stock[e as 'inf'] -= q.eq[e as 'inf']! * g; c.mp -= q.men * g; d.exp *= 1 - g * .5; d.str = Math.min(1, d.str + g); }
}
export function weeklyOccupation(s: GameState) {
  s.prov.forEach((p, i) => {
    if (p.c === p.o || p.cores.includes(p.c)) { p.wid = Math.max(0, p.wid - 1.5); return; } const c = C(s, p.c); if (!c) return; let g = 0; for (const d of RT.at[i]) if (friends(s, p.c).has(d.o)) g += d.t === 'gar' ? 2.2 : 1.2; const need = Math.max(1, p.pop / 2500);
    const goal = clamp(45 * (1 + mod(c, 'widerstand')) + (s.countries[p.o]?.ideo !== c.ideo ? 12 : 0) - Math.min(40, g / need * 22), 0, 100); p.wid += clamp(goal - p.wid, -2, 1.6); if (p.wid > 60 && rnd(s) < .02) { p.dmg = Math.min(.8, p.dmg + .06); if (p.c === s.player && p.vp > 4) log(s, 'ereignis', `Widerstandsgruppen verüben Sabotage in ${W.P[i].name}.`, [p.c], 1); }
  });
}
/** Kapitulation prüfen: Verlust der Siegpunkte in Relation zum Durchhaltewillen */
export function surrender(s: GameState, t: Tag): number { const c = C(s, t); if (!c.d.vp) return 1; let held = 0, tot = 0; for (const i of RT.owned[t] ?? []) { const p = s.prov[i]; const core = p.cores.includes(t) ? 1 : .25; tot += p.vp * core; if (p.c === t || friends(s, t).has(p.c)) held += p.vp * core; } return tot ? 1 - held / tot : 1; }
export const surrenderLimit = (c: Country) => clamp(.45 + c.ws * .005 + mod(c, 'zaeh'), .45, .96);
export function checkCapitulation(s: GameState): Tag[] { const out: Tag[] = []; for (const w of s.wars) for (const t of [...w.att, ...w.def]) { const c = C(s, t); if (!c || c.cap0 || !alive(s, t)) continue; if (surrender(s, t) >= surrenderLimit(c)) out.push(t); } return [...new Set(out)]; }
export function capitulate(s: GameState, t: Tag) {
  const c = C(s, t); if (c.cap0) return; c.cap0 = true; c.goals = []; for (const d of RT.divs[t] ?? []) delete s.divs[d.id]; c.train = [];
  // restliche Provinzen an die stärkste gegnerische Macht in der Nähe
  const en = enemies(s, t); let best: Tag | null = null, bv = -1; for (const e of en) { const v = (RT.ctrl[e] ?? []).filter(i => s.prov[i].o === t).length * 10 + C(s, e).d.divs; if (v > bv && !C(s, e).cap0) { bv = v; best = e; } }
  if (best) for (const i of RT.ctrl[t] ?? []) { let who = best, m = 0; const cnt: Record<Tag, number> = {}; for (const n of W.P[i].adj) { const cc = s.prov[n].c; if (en.has(cc)) { cnt[cc] = (cnt[cc] ?? 0) + 1; if (cnt[cc] > m) { m = cnt[cc]; who = cc; } } } const mainland = W.P[i].iso === W.P[c.cap].iso || W.P[i].region === W.P[c.cap].region || m > 0; if (mainland || !factionOf(s, t)) s.prov[i].c = who; }
  for (const k in s.fleets) { const f = s.fleets[k]; if (f.o === t) { const h = [...friends(s, t)].map(x => x === t ? -1 : mainPort(s, x)).find(x => x >= 0); if (h !== undefined && h >= 0) f.home = h; else delete s.fleets[k]; } }
  c.ws = Math.max(0, c.ws - 30); log(s, 'krieg', `${c.name} kapituliert.`, [t], 3); touch(); reindex(s);
}
export function newArmy(s: GameState, o: Tag, name: string, gen: string, skill: number): Army { const id = nid(s); return s.armies[id] = { id, o, name, gen, skill, front: null, stance: 'ausgewogen', auto: false }; }
export function disband(s: GameState, d: Division) { const c = C(s, d.o), q = DIV[d.t]; c.mp += q.men * d.str * .8; for (const e of EQUIPS) c.stock[e] += (q.eq[e] ?? 0) * d.str * .9; delete s.divs[d.id]; touch(); }
export function losses(w: War) { return Object.values(w.loss).reduce((a, b) => a + b, 0); }
void year;
