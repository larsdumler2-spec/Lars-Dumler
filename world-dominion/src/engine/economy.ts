/** Wirtschaft: BIP, Haushalt, Rohstoffe, Handel, Bau, Rüstung, Werften, Bevölkerung. */
import type { Building, Country, Deal, GameState, Tag } from './types';
import { EQUIPS, RES } from './types';
import { W } from './world';
import { BUILD, DIV, EQ, LAWS, SHIP, bbCost } from '../data/rules';
import { C, RT, atWar, calcMods, enemies, friends, hasPact, mod, opinion, year, alive, factionOf } from './core';
import { clamp } from './util';

/** Synthetische Effizienz besetzter Gebiete */
export function occFactor(s: GameState, i: number): number {
  const p = s.prov[i]; if (p.o === p.c || p.cores.includes(p.c)) return 1 - p.dmg;
  const pol = LAWS.besatzung.opts[s.countries[p.c]?.laws.besatzung ?? 1].x!; return (1 - p.dmg) * pol * (1 - p.wid / 130);
}
/** Kennzahlen neu berechnen (wöchentlich und nach großen Änderungen). */
export function derive(s: GameState, t: Tag) {
  const c = C(s, t), d = c.d; let civ = 0, mil = 0, dock = 0, pop = 0, popAll = 0, vp = 0, held = 0, core = 0; const prod = [0, 0, 0, 0, 0, 0]; const y = year(s);
  d.mods = calcMods(s, c); const rm = 1 + mod(c, 'rohstoffe'); let gdpP = 0;
  for (const i of RT.owned[t] ?? []) { vp += s.prov[i].vp; }
  for (const i of RT.ctrl[t] ?? []) {
    const p = s.prov[i], f = occFactor(s, i), own = p.o === t; civ += p.civ * f; mil += p.mil * f; dock += p.dock * f;
    if (own) { popAll += p.pop; held += p.vp; if (p.cores.includes(t)) { pop += p.pop; core += p.pop; } else pop += p.pop * .12; }
    gdpP += p.pop * f * (own ? 1 : .5);
    const inf = (.75 + p.infra * .04) * f; for (let r = 0; r < 5; r++) prod[r] += p.res[r] * (1 + p.mine * .2) * inf * rm; prod[5] += p.res[5] * inf * (1 + mod(c, 'nahrung'));
    if (p.synth) { prod[2] += p.synth * 8 * f; prod[3] += p.synth * 6 * f; prod[0] -= p.synth * 6 * f; }
  }
  d.civ = civ; d.mil = mil; d.dock = dock; d.popM = popAll / 1000; d.vp = vp; d.vpHeld = held;
  const eraS = eraScale(y); d.gdp = gdpP * c.gdppc / 1000 * .28 * .55 + (civ * 330 + mil * 260 + dock * 260) / eraS * (1 + mod(c, 'fabrik')) * clamp(c.gdppc / 4000, .35, 3);
  d.mpMax = pop * (LAWS.wehr.opts[c.laws.wehr].x!) * (1 + mod(c, 'rekruten'));
  const cons = clamp(LAWS.wirt.opts[c.laws.wirt].x! + mod(c, 'konsum'), .05, .6); d.civFree = Math.max(1, Math.floor((civ + mil) - Math.ceil((civ + mil) * cons) - mil)); if (civ < 1) d.civFree = civ > 0 ? 1 : 1;
  // Bedarf
  const need = [0, 0, 0, 0, 0, 0]; need[0] = (civ + mil) * 1.1; need[1] = civ * .7; need[4] = civ * .12; if (y > 1900) need[2] = civ * .22 * clamp((y - 1900) / 40, 0, 1.6); if (y > 1905) need[3] = civ * .08;
  let active = 0; for (const l of c.lines) { active += l.f; const r = EQ[l.eq].res; RES.forEach((k, ri) => { if (r[k]) need[ri] += r[k]! * l.f; }); }
  for (const l of c.docks) { const r = SHIP[l.ship].res; RES.forEach((k, ri) => { if (r[k]) need[ri] += r[k]! * l.f; }); }
  let div = 0; for (const x of RT.divs[t] ?? []) { div++; if (x.t === 'mot') need[2] += .25; if (x.t === 'pz') need[2] += .5; }
  for (const k in s.fleets) { const f = s.fleets[k]; if (f.o === t && f.mission !== 'hafen' && y > 1905) need[2] += (f.ships.DD * .05 + f.ships.CA * .2 + f.ships.BB * .6 + f.ships.CV * .6 + f.ships.SS * .03); }
  for (const k in s.wings) { const w = s.wings[k]; if (w.o === t && w.mission !== 'reserve') need[2] += w.n * .008; }
  need[5] = popAll / 1000 * 1; d.divs = div;
  d.prod = prod.map(v => Math.max(0, v)); d.need = need; if (prod[0] < 0) need[0] -= prod[0];
  const imp = [0, 0, 0, 0, 0, 0], ex = [0, 0, 0, 0, 0, 0]; let tradeIn = 0, tradeOut = 0, conv = 0;
  for (const q of s.deals) {
    if (q.to === t) { imp[q.r] += q.amt * q.eff; tradeOut += q.amt * PRICE[q.r]; if (overseas(s, q.from, t)) conv += q.amt * .5; }
    if (q.from === t) { ex[q.r] += q.amt; tradeIn += q.amt * PRICE[q.r] * q.eff; }
  }
  d.imp = imp; d.exp = ex; d.convoyNeed = Math.ceil(conv + invasionNeed(s, t));
  const cv = d.convoyNeed ? clamp(c.tr / d.convoyNeed, 0, 1) : 1; d.convoyEff = cv;
  d.sat = need.map((n, r) => n <= 0 ? 1 : clamp((d.prod[r] - ex[r] + imp[r] * (.3 + .7 * cv)) / n, 0, 1));
  // Haushalt in Mio. GM je Monat
  const g = d.gdp / 12, tax = LAWS.steuer.opts[c.laws.steuer].x! * (1 + mod(c, 'steuern')) * (.55 + c.stab / 110);
  let up = 0; for (const x of RT.divs[t] ?? []) up += DIV[x.t].upkeep; let ships = 0; for (const k in s.fleets) { const f = s.fleets[k]; if (f.o === t) for (const h in f.ships) ships += f.ships[h as 'DD'] * SHIP[h as 'DD'].upkeep; }
  let planes = 0; for (const k in s.wings) if (s.wings[k].o === t) planes += s.wings[k].n; const ps = clamp(c.gdppc / 4000, .22, 3) * priceEra(y);
  const inc: Record<string, number> = { 'Steuern und Zölle': g * tax, 'Ausfuhr': tradeIn / 12 }, out: Record<string, number> = {
    'Heer': up / 12 * ps, 'Flotte': ships / 12 * 1.4 * ps, 'Luftwaffe': planes * .05 * ps, 'Rüstungsaufträge': active * 2.6 * ps * (atWar1(s, t) ? .8 : 1) / eraS, 'Verwaltung': g * .082, 'Sozialausgaben': g * LAWS.sozial.opts[c.laws.sozial].x!, 'Bildung': g * LAWS.bildung.opts[c.laws.bildung].x!,
    'Einfuhr': tradeOut / 12, 'Bauvorhaben': Math.min(d.civFree, c.build.length * 15) * 1.1 * ps / eraS, 'Schuldendienst': c.money < 0 ? -c.money * .035 / 12 : 0 };
  for (const k in s.countries) { const v = s.countries[k]; if (v.overlord === t) inc['Abgaben abhängiger Gebiete'] = (inc['Abgaben abhängiger Gebiete'] ?? 0) + v.d.gdp / 12 * [.03, .02, .02, .006][v.autonomy]; }
  if (c.overlord) out['Abgaben an ' + s.countries[c.overlord]?.name] = g * [.03, .02, .02, .006][c.autonomy];
  d.income = inc; d.expense = out; d.balance = sum(inc) - sum(out);
}
const sum = (o: Record<string, number>) => Object.values(o).reduce((a, b) => a + b, 0);
export const eraScale = (y: number) => y < 1830 ? 5 : y < 1865 ? 5 - (y - 1830) / 35 * 1.8 : y < 1914 ? 3.2 - (y - 1865) / 49 * 1.8 : y < 1936 ? 1.4 - (y - 1914) / 22 * .4 : y < 1962 ? 1 - (y - 1936) / 26 * .55 : y < 1990 ? .45 - (y - 1962) / 28 * .22 : y < 2027 ? .23 - (y - 1990) / 37 * .11 : .12;
const priceEra = (y: number) => clamp(.25 + (y - 1815) / 160, .25, 1.4);
export const PRICE = [2.2, 3, 5, 5, 5, 9];
const atWar1 = (s: GameState, t: Tag) => enemies(s, t).size > 0;
const invasionNeed = (s: GameState, t: Tag) => { let n = 0; for (const d of RT.divs[t] ?? []) if (d.sea) n += 4; return n; };

// ---------------------------------------------------------------- Handel
const capPort = (s: GameState, t: Tag): number => {
  let best = -1, bv = -1; for (const i of RT.ctrl[t] ?? []) { const p = s.prov[i]; if (!p.hafen || !W.P[i].sea.length) continue; const v = p.hafen * 3 + p.vp + (p.o === t ? 20 : 0) + (p.cores.includes(t) ? 40 : 0); if (v > bv) { bv = v; best = i; } } return best;
};
const portCache = new Map<string, number>(); let portVer = -1;
export function mainPort(s: GameState, t: Tag): number { if (portVer !== RT.ver) { portCache.clear(); landCache.clear(); portVer = RT.ver; } let v = portCache.get(t); if (v === undefined) portCache.set(t, v = capPort(s, t)); return v; }
const landCache = new Map<string, boolean>();
/** Muss Handel zwischen a und b über See laufen? */
export function overseas(s: GameState, a: Tag, b: Tag): boolean {
  mainPort(s, a); const k = a < b ? a + b : b + a; let v = landCache.get(k); if (v !== undefined) return v;
  const start = s.countries[a].cap, goal = s.countries[b].cap, seen = new Set([start]), q = [start]; v = true;
  for (let h = 0; h < q.length && q.length < 700; h++) { if (q[h] === goal) { v = false; break; } for (const n of W.P[q[h]].adj) { if (seen.has(n)) continue; const cc = s.prov[n].c; if (cc !== a && cc !== b && (atWar(s, a, cc) || atWar(s, b, cc))) continue; seen.add(n); q.push(n); } }
  landCache.set(k, v); return v;
}
/** Seeweg zwischen zwei Zonen; feindlich kontrollierte Kanäle sind gesperrt. */
export function seaRoute(s: GameState, t: Tag, from: number[], to: number[]): number[] | null {
  const goal = new Set(to), prev = new Map<number, number>(); const q: number[] = []; const fr = friends(s, t), en = enemies(s, t);
  for (const z of from) { prev.set(z, -1); q.push(z); }
  for (let h = 0; h < q.length; h++) {
    const z = q[h]; if (goal.has(z)) { const r = [z]; let k = z; while ((k = prev.get(k)!) >= 0) r.push(k); return r.reverse(); }
    for (const [n, p] of W.zoneNb(z)) { if (prev.has(n)) continue; if (p >= 0 && !fr.has(s.prov[p].c) && en.has(s.prov[p].c)) continue; prev.set(n, z); q.push(n); }
  }
  return null;
}
export function canTrade(s: GameState, a: Tag, b: Tag) { return a !== b && !atWar(s, a, b) && !hasPact(s, 'embargo', a, b) && !hasPact(s, 'embargo', b, a) && !s.countries[a].cap0 && !s.countries[b].cap0; }
export function surplus(s: GameState, t: Tag, r: number): number { const c = C(s, t), d = c.d; const open = r === 5 ? 1 : clamp(mod(c, 'handel') + .15, 0, 1); return Math.max(0, d.prod[r] - d.need[r]) + (r < 5 ? Math.min(d.prod[r], d.need[r]) * open * .25 : 0) - d.exp[r]; }
/** Handelsverträge neu verhandeln; manuelle Verträge des Spielers bleiben erhalten. */
export function runTrade(s: GameState) {
  const live = (q: Deal) => alive(s, q.from) && alive(s, q.to) && canTrade(s, q.from, q.to);
  s.deals = s.deals.filter(q => live(q) && (q.manual || !C(s, q.to).autoTrade)); const tags = Object.keys(s.countries).filter(t => alive(s, t) && !C(s, t).cap0);
  for (const t of tags) { const d = C(s, t).d; d.exp = [0, 0, 0, 0, 0, 0]; d.imp = [0, 0, 0, 0, 0, 0]; }
  for (const q of s.deals) { const ex = C(s, q.from).d; const av = Math.max(0, ex.prod[q.r] - ex.exp[q.r]); if (q.amt > av) q.amt = Math.floor(av); ex.exp[q.r] += q.amt; C(s, q.to).d.imp[q.r] += q.amt; }
  s.deals = s.deals.filter(q => q.amt > 0);
  const buyers = tags.filter(t => C(s, t).autoTrade).sort((a, b) => C(s, b).d.gdp - C(s, a).d.gdp);
  for (let r = 0; r < 6; r++) {
    const sell = tags.map(t => ({ t, v: Math.floor(surplus(s, t, r)) })).filter(x => x.v >= 1);
    for (const t of buyers) {
      const c = C(s, t); let def = Math.ceil(c.d.need[r] * (r === 5 ? 1.02 : 1) - c.d.prod[r] - c.d.imp[r]); if (def < 1) continue; if (c.money < -c.d.gdp * 1.2 && r !== 5) continue;
      const opts = sell.filter(x => x.v > 0 && x.t !== t && canTrade(s, x.t, t)).map(x => ({ x, sc: opinion(s, x.t, t) + (factionOf(s, t)?.members.includes(x.t) || C(s, x.t).overlord === t || c.overlord === x.t ? 90 : 0) + (overseas(s, x.t, t) ? 0 : 45) + Math.min(40, x.v / 4) })).filter(o => o.sc > -45).sort((a, b) => b.sc - a.sc);
      for (const { x } of opts.slice(0, 6)) { const a = Math.min(def, x.v); if (a < 1) continue; s.deals.push({ from: x.t, to: t, r, amt: a, eff: 1 }); x.v -= a; def -= a; C(s, x.t).d.exp[r] += a; c.d.imp[r] += a; if (def < 1) break; }
    }
  }
  raids(s);
}
/** Handelskrieg: Wirkungsgrad jeder Übersee-Lieferung aus der Lage in den durchfahrenen Seezonen. */
export function raids(s: GameState) {
  const raid: Record<number, { o: Tag; p: number }[]> = {}, esc: Record<number, { o: Tag; p: number }[]> = {};
  for (const k in s.fleets) { const f = s.fleets[k]; if (f.path.length || f.mission === 'hafen') continue; const c = C(s, f.o); if (f.mission === 'handelskrieg') (raid[f.zone] ??= []).push({ o: f.o, p: (f.ships.SS * 1.6 * (1 + mod(c, 'uboot')) + f.ships.DD * .5 + f.ships.CA * 1.4) * f.hp }); else (esc[f.zone] ??= []).push({ o: f.o, p: (f.ships.DD * 1.6 + f.ships.CA + f.ships.CV * 3) * f.hp * (1 + mod(c, 'marine')) * (f.mission === 'geleit' ? 2 : 1) }); }
  const lost: Record<Tag, number> = {}; const cache = new Map<string, number[] | null>();
  for (const q of s.deals) {
    if (!overseas(s, q.from, q.to)) { q.eff = 1; continue; } const pa = mainPort(s, q.from), pb = mainPort(s, q.to); if (pa < 0 || pb < 0) { q.eff = 0; continue; }
    const key = pa + '>' + pb + ':' + (enemies(s, q.to).size ? q.to : ''); let r = cache.get(key); if (r === undefined) cache.set(key, r = seaRoute(s, q.to, W.P[pa].sea, W.P[pb].sea)); if (!r) { q.eff = 0; continue; }
    if (!enemies(s, q.to).size) { q.eff = 1; continue; } let e = 1; const fr = friends(s, q.to), en = enemies(s, q.to);
    for (const z of r) { const x = raid[z]; if (!x) continue; let a = 0; for (const v of x) if (en.has(v.o)) a += v.p; if (a <= 0) continue; let b = 4; for (const v of esc[z] ?? []) if (fr.has(v.o)) b += v.p; e *= 1 - .55 * a / (a + b * 1.5); }
    q.eff = Math.max(.1, e); if (e < .99) lost[q.to] = (lost[q.to] ?? 0) + q.amt * (1 - e) * .12;
  }
  for (const t in lost) { const c = C(s, t); c.tr = Math.max(0, c.tr - lost[t]); }
}
export function createDeal(s: GameState, from: Tag, to: Tag, r: number, amt: number): string | null {
  if (!canTrade(s, from, to)) return 'Handel ist derzeit nicht möglich (Krieg oder Embargo).'; if (opinion(s, from, to) < -40) return 'Die Beziehungen sind zu schlecht.'; if (surplus(s, from, r) < amt) return 'So viel Überschuss ist nicht vorhanden.';
  const ex = s.deals.find(q => q.from === from && q.to === to && q.r === r); if (ex) { ex.amt += amt; ex.manual = true; } else s.deals.push({ from, to, r, amt, manual: true, eff: 1 }); C(s, from).d.exp[r] += amt; C(s, to).d.imp[r] += amt; raids(s); derive(s, from); derive(s, to); return null;
}

// ---------------------------------------------------------------- Bau
export function slots(s: GameState, i: number) { const p = s.prov[i]; return Math.min(2 + Math.ceil(p.pop / 1000 * 6), 2 + Math.floor(Math.sqrt(p.pop / 1000) * 5) + Math.floor(p.infra / 2) + Math.floor(Math.max(0, year(s) - 1900) / 25)); }
export function buildLevel(s: GameState, b: Building, i: number) { return s.prov[i][b]; }
export function canBuild(s: GameState, t: Tag, b: Building, i: number): string | null {
  const p = s.prov[i], q = BUILD[b]; if (p.o !== t || p.c !== t) return 'Provinz gehört dir nicht oder ist besetzt.'; if (q.coast && !W.P[i].sea.length) return 'Nur an der Küste möglich.';
  const inQ = C(s, t).build.filter(j => j.p === i && j.b === b).length;
  if (b === 'civ' || b === 'mil' || b === 'dock') { const used = p.civ + p.mil + p.dock + C(s, t).build.filter(j => j.p === i && (j.b === 'civ' || j.b === 'mil' || j.b === 'dock')).length; if (used >= slots(s, i)) return 'Keine freien Bauplätze (mehr Infrastruktur oder Bevölkerung nötig).'; }
  else if (p[b] + inQ >= q.max) return 'Höchste Ausbaustufe erreicht.'; if (b === 'synth' && !C(s, t).techs.synth1) return 'Benötigt „Kohlehydrierung“.'; if (b === 'mine' && !p.res.slice(0, 5).some(v => v > 0)) return 'Keine Rohstoffvorkommen in dieser Provinz.'; return null;
}
/** Arbeitskräftemangel: Je mehr Fabriken auf einen Einwohner kommen, desto teurer wird jede weitere. */
export function labour(s: GameState, t: Tag) { const d = C(s, t).d; return clamp((d.civ + d.mil + d.dock) / Math.max(.2, d.popM) / (2.5 * Math.max(1, eraScale(year(s)))), 1, 4); }
export const buildCost = (s: GameState, b: Building, i: number) => BUILD[b].cost * (b === 'fort' ? 1 + s.prov[i].fort * .35 : b === 'civ' || b === 'mil' || b === 'dock' ? labour(s, s.prov[i].o) : 1);
export function dailyBuild(s: GameState, c: Country) {
  let free = c.d.civFree; const sp = 5 * (1 + mod(c, 'bau')) * (c.d.sat[0] * .3 + .7); let i = 0;
  while (i < c.build.length && free > 0) { const j = c.build[i], p = s.prov[j.p]; if (p.o !== c.tag || p.c !== c.tag) { c.build.splice(i, 1); continue; } const n = Math.min(15, free); free -= n; j.prog += n * sp * (.7 + p.infra * .06); if (j.prog >= buildCost(s, j.b, j.p)) { p[j.b]++; c.build.splice(i, 1); if (c.tag === s.player) s.log.push({ day: s.day, type: 'ereignis', text: `${BUILD[j.b].n} in ${W.P[j.p].name} fertiggestellt.`, tags: [c.tag], imp: 0 }); continue; } i++; }
}

// ---------------------------------------------------------------- Fertigung
export function dailyProduction(s: GameState, c: Country) {
  const y = year(s), avail = Math.floor(c.d.mil); let used = 0;
  for (const l of c.lines) {
    if (used + l.f > avail) l.f = Math.max(0, avail - used); used += l.f; const q = EQ[l.eq]; if (!l.f || y < q.from) continue; let sat = 1; for (const k in q.res) sat = Math.min(sat, .2 + .8 * c.d.sat[RES.indexOf(k as 'eisen')]);
    l.eff = Math.min(1, l.eff + .0022 * (1.1 - l.eff) * 2); c.stock[l.eq] += l.f * 5 * l.eff * sat * (1 + mod(c, 'ruestung')) / q.cost;
  }
  const dy = Math.floor(c.d.dock); let ud = 0;
  for (let i = 0; i < c.docks.length; i++) {
    const l = c.docks[i]; if (ud + l.f > dy) l.f = Math.max(0, dy - ud); ud += l.f; if (!l.f || y < SHIP[l.ship].from) continue; let sat = 1; const res = SHIP[l.ship].res; for (const k in res) sat = Math.min(sat, .25 + .75 * c.d.sat[RES.indexOf(k as 'eisen')]);
    l.prog += l.f * 5 * sat * (1 + mod(c, 'werft') + mod(c, 'ruestung') * .5); const cost = bbCost(l.ship, y);
    while (l.prog >= cost) { l.prog -= cost; if (l.ship === 'TR') c.tr++; else addShip(s, c.tag, l.ship); }
  }
}
export function addShip(s: GameState, t: Tag, h: 'DD' | 'SS' | 'CA' | 'BB' | 'CV', n = 1) {
  let f = Object.values(s.fleets).find(f => f.o === t && f.mission === 'hafen' && !f.path.length); const hp = mainPort(s, t);
  if (!f) { if (hp < 0) return; const id = s.nextId++; f = s.fleets[id] = { id, o: t, name: `${Object.values(s.fleets).filter(x => x.o === t).length + 1}. Geschwader`, ships: { DD: 0, SS: 0, CA: 0, BB: 0, CV: 0 }, hp: 1, zone: W.P[hp].sea[0], home: hp, mission: 'hafen', path: [], prog: 0 }; }
  f.ships[h] = Math.max(0, f.ships[h] + n);
}
export function rebalanceLines(c: Country) { const av = Math.floor(c.d.mil); let u = c.lines.reduce((a, l) => a + l.f, 0); for (let i = c.lines.length - 1; i >= 0 && u > av; i--) { const cut = Math.min(c.lines[i].f, u - av); c.lines[i].f -= cut; u -= cut; } }

// ---------------------------------------------------------------- Monatlich
export function monthly(s: GameState, c: Country) {
  if (c.cap0 || (RT.ctrl[c.tag]?.length ?? 0) < 1) { c.money = Math.max(c.money, -c.d.gdp); return; }
  c.money += c.d.balance; const g = .0009 * (1 + mod(c, 'wachstum') * 2) * (c.d.sat[5] < .8 ? -.5 : 1); const yr = year(s);
  const base = yr < 1870 ? .0005 : yr < 1950 ? .0007 : yr < 2000 ? .0011 : .0005;
  for (const i of RT.owned[c.tag] ?? []) { const p = s.prov[i]; p.pop *= 1 + (g + base) / 2; p.dmg = Math.max(0, p.dmg - .06); }
  const war = enemies(s, c.tag).size > 0; c.gdppc *= 1 + (war ? .0002 : .0013) * (1 + mod(c, 'wachstum') + mod(c, 'fabrik') * .5) * (c.stab / 70);
  if (c.money < -c.d.gdp * 2.2) { c.money = -c.d.gdp * .4; c.stab = clamp(c.stab - 20, 0, 100); c.timed.push({ id: 'bankrott', name: 'Staatsbankrott', mods: { fabrik: -.2, ruestung: -.15, stab: -10, handel: -.1 }, until: s.day + 900 }); s.log.push({ day: s.day, type: 'politik', text: `${c.name} erklärt den Staatsbankrott.`, tags: [c.tag], imp: 2 }); }
}
export function equipNeed(c: Country, divs: { t: keyof typeof DIV; str: number }[]): Record<string, number> { const n: Record<string, number> = {}; for (const e of EQUIPS) n[e] = 0; for (const d of divs) { const q = DIV[d.t].eq; for (const e in q) n[e] += q[e as 'inf']! * (1 - d.str); } for (const j of c.train) { const q = DIV[j.t].eq; for (const e in q) n[e] += q[e as 'inf']! * Math.max(0, 1 - j.prog * 1.2) * .5; } return n; }
