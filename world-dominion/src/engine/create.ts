/** Erzeugt aus einer Szenariodefinition einen vollständigen Spielzustand. */
import { capitalOf } from '../data/capitals';
import type { Country, DivType, GameState, Ideo, Province, Tag, WarShip } from './types';
import { DIVS, IDEOS } from './types';
import { SPLIT, W, setEra } from './world';
import { RT, C, alive, reindex, touch, isMajor, nid } from './core';
import { clamp, lerpTable, rnd, toDay } from './util';
import { INDUSTRY, RESOURCES, YEARS, popRow, pcRow } from '../data/demography';
import { COUNTRIES } from '../data/countries';
import { TECHS } from '../data/techs';
import { VERSION } from '../data/rules';
import type { CDef, ScenarioDef } from '../scenarios/types';
import { defaultGov, normPop } from './diplomacy';
import { derive, eraScale, monthly, runTrade, slots, addShip } from './economy';
import { newArmy, runSupply, spawnDiv } from './military';
import { addWing, airRange, dailyAir } from './navy';
import { loadContent } from './politics';
import { aiProduction, aiResearch, aiDocks } from './ai';
import { genName } from '../data/names';

const FOOD: Record<string, number> = { USA: 1.4, CAN: 2.4, ARG: 2.8, URY: 2.2, AUS: 2.4, NZL: 2.6, ROU: 1.35, HUN: 1.3, YUG: 1.1, SRB: 1.25, UKR: 1.45, RUS: 1.03, KAZ: 1.3, DNK: 1.9, IRL: 1.6, FRA: .98, GBR: .5, DEU: .84, BEL: .62, NLD: .88, CHE: .62, NOR: .6, AUT: .82, JPN: .82, KOR: 1.25, TWN: 1.4, MMR: 1.7, THA: 1.5, VNM: 1.4, KHM: 1.4, PHL: 1.1, CUB: 1.2, BRA: 1.12, MYS: .75, SGP: .1, HKG: .15, EGY: .95, IND: 1, PAK: 1.05, CHN: 1.005, POL: 1.1, BGR: 1.15, TUR: 1.08, ESP: 1, ITA: .95, GRC: .8, SWE: .97, FIN: .9, ZAF: 1.1, MAR: 1.05, DZA: 1.08, TUN: 1.05, KWT: .2, QAT: .2, SAU: .75, ISR: .7, LBY: .85 };
/** Pro-Kopf-Einkommen der führenden Industriestaaten je Stichjahr, Maßstab für Industrialisierung */
const FRONT = [1500, 2700, 4600, 5200, 8800, 18000, 38000];
/** Automatische Heeresstärke: Divisionen je Million Einwohner nach Region */
const MIL: [RegExp, number][] = [[/^(BRA|MEX|ARG|CHL|PER|BOL|COL|VEN|ECU|PRY|URY|GTM|HND|SLV|NIC|CRI|PAN|CUB|HTI|DOM)$/, .28], [/^(NPL|BTN|AFG|SAU|YEM|OMN|ETH|LBR)$/, .6], [/^(AUT|HUN|CHE|FIN|SWE|NOR|GRC|BGR|ROU|SRB|POL|CZE|TUR|ISR|BEL|NLD|ALB)$/, 1], [/^(IND|PAK|BGD|IDN|CHN|NGA|COD|TZA|KEN|PHL|VNM)$/, .1]];

/** Zeilen "TAG: Ausdruck" → Provinz→Staat; spätere Zeilen überschreiben frühere. */
export function parseOwners(x: string): (Tag | undefined)[] { const o: (Tag | undefined)[] = Array(W.P.length).fill(undefined); for (const l of x.split('\n')) { const m = l.trim(); if (!m || m[0] === '#') continue; const k = m.indexOf(':'); const tag = m.slice(0, k).trim(); for (const i of W.resolve(m.slice(k + 1))) o[i] = tag; } for (const k in SPLIT) o[W.ix[k]] ??= o[W.ix[SPLIT[k]]]; return o; }
/** Spielstände aus der Zeit vor der Teilung einzelner Provinzen ergänzen: Die neue Provinz erbt Zugehörigkeit und Bevölkerungsanteil ihres Ursprungs. */
export function migrate(s: GameState): GameState {
  const n0 = s.prov.length; if (n0 >= W.P.length) return s; const kids: Record<number, number[]> = {}; for (let i = n0; i < W.P.length; i++) (kids[W.ix[SPLIT[W.P[i].key]]] ??= []).push(i);
  for (const k in kids) { const p = s.prov[+k], l = kids[k], tot = l.reduce((a, i) => a + W.P[i].w, W.P[+k].w); for (const i of l) { const f = W.P[i].w / tot; s.prov[i] = { ...structuredClone(p), pop: p.pop * f, civ: 0, mil: 0, dock: 0, synth: 0, mine: 0, uni: 0, fort: 0, hafen: W.P[i].port ? Math.max(1, p.hafen - 2) : 0, res: [0, 0, 0, 0, 0, p.res[5] * f], vp: Math.round(p.vp * f) }; } const f = W.P[+k].w / tot; p.pop *= f; p.res[5] *= f; p.vp = Math.ceil(p.vp * f); }
  for (const k in s.divs) { const d = s.divs[k]; let a = d.p; if (d.path.some(q => { if (q < 0) { a = -q - 1; return false; } const ok = W.P[a].adj.includes(q); a = q; return !ok; })) { d.path = []; d.prog = 0; } } return s;
}
const lt = (row: number[], y: number) => lerpTable(YEARS, row, y);

function parseRes(y: number): number[][] {
  const r = W.P.map(() => [0, 0, 0, 0, 0, 0]); const K = { k: 0, e: 1, o: 2, g: 3, m: 4 } as Record<string, number>;
  for (const l of RESOURCES.split(/[|\n]/)) { const [p, ...v] = l.trim().split(/\s+/); const i = W.ix[p]; if (i === undefined) continue; for (const q of v) { const [a, from] = q.split('@'); if (from && y < +from) continue; const n = parseFloat(a.slice(1)); r[i][K[a[0]]] += K[a[0]] === 2 && y < 1900 ? n * .1 : n; } } return r;
}
function parseInd(y: number) { const w: Record<number, number> = {}; for (const l of INDUSTRY.split(/[|\n]/)) { const m = l.trim().match(/^(\S+)\s+([\d.]+)(?:@(\d+)(?:-(\d+))?)?/); if (!m) continue; const i = W.ix[m[1]]; if (i === undefined || (m[3] && y < +m[3]) || (m[4] && y > +m[4])) continue; w[i] = +m[2]; } return w; }

export interface NewGame { player: Tag; historical: boolean; difficulty: number; seed?: number }
export function createGame(def: ScenarioDef, o: NewGame): GameState {
  const y = def.year + .0, start = toDay(def.start); setEra(def.year); loadContent(def.agenda, def.events, def.decisions);
  const own = parseOwners(def.owners), ctl = def.ctrl ? parseOwners(def.ctrl) : []; const res = parseRes(y), ind = parseInd(y); const isoW: Record<string, number> = {}; for (const p of W.P) isoW[p.iso] = (isoW[p.iso] ?? 0) + p.w; const pcs = W.P.map(p => lt(pcRow(p.iso), y)), fr = lt(FRONT, y);
  const prov: Province[] = W.P.map((p, i) => {
    const pop = lt(popRow(p.iso), y) * 1000 * p.w / isoW[p.iso], den = pop * 1000 / Math.max(50, p.km), r = Math.min(1.1, pcs[i] / fr); const t = own[i] ?? '???';
    const infra = clamp(Math.round(1 + 5.2 * r ** .55 + Math.min(2, den / 90) + (p.port > 2 ? 1 : 0) - (['wueste', 'tundra', 'dschungel'].includes(p.t) ? 1.6 : p.t === 'gebirge' ? .8 : 0) - (y < 1850 ? 1.5 : y < 1880 ? .7 : 0)), 1, 9);
    const food = pop / 1000 * (FOOD[p.iso] ?? 1.02); return { o: t, c: ctl[i] ?? t, pop, civ: 0, mil: 0, dock: 0, infra, fort: 0, hafen: p.sea.length ? Math.min(8, p.port * 2 || (pop > 150 ? 1 : pcs[i] && W.P[i].adj.length < 2 ? 1 : 0)) : 0, synth: 0, mine: 0, uni: 0, res: [...res[i].slice(0, 5), food], cores: [], wid: 0, dmg: 0, vp: 0 };
  });
  const tags = new Set<Tag>(); own.forEach((t, i) => { if (!t) throw new Error('Provinz ohne Eigentümer: ' + W.P[i].key); tags.add(t); }); const latent = new Set([...(def.latent ?? []), ...def.c.map(c => c.tag)]); latent.forEach(t => tags.add(t));
  const cd: Record<Tag, CDef> = Object.fromEntries(def.c.map(c => [c.tag, c]));
  for (const t of tags) { const r = COUNTRIES[t]; if (!r) throw new Error('Staat fehlt im Register: ' + t); if (r.core) for (const i of W.resolve(r.core)) prov[i].cores.push(t); }
  if (def.cores) for (const l of def.cores.split('\n')) { const m = l.trim(); if (!m) continue; const k = m.indexOf(':'); let t = m.slice(0, k).trim(); const neg = t[0] === '-'; if (neg) t = t.slice(1); for (const i of W.resolve(m.slice(k + 1))) { prov[i].cores = prov[i].cores.filter(x => x !== t); if (!neg) prov[i].cores.push(t); } }
  const s: GameState = { v: VERSION, scenario: def.id, day: start, start, end: toDay(def.end), seed: o.seed ?? (Math.random() * 2 ** 31) | 0, player: o.player, historical: o.historical, difficulty: o.difficulty, prov, countries: {}, divs: {}, armies: {}, fleets: {}, wings: {}, factions: {}, wars: [], pacts: [], deals: [], tension: def.tension, diverge: 0, esk: 0, fired: {}, sched: [], popups: [], peace: null, log: [], battles: {}, hist: [], nextId: 1, over: null, stats: { warsWon: 0, provWon: 0, days: 0 } };
  for (const t of tags) s.countries[t] = mkCountry(s, t, cd[t], y);
  touch(); reindex(s);
  // Einkommen, Hauptstadt, Siegpunkte
  for (const t of tags) { const c = C(s, t), l = RT.owned[t] ?? []; if (!l.length) { c.gdppc = 700; const r = W.ix[cd[t]?.cap ?? capitalOf(t, def.year)]; c.cap = r; continue; } let a = 0, b = 0; for (const i of l) { a += prov[i].pop * pcs[i]; b += prov[i].pop; } c.gdppc = cd[t]?.gdp ?? a / b; const cap = W.ix[cd[t]?.cap ?? capitalOf(t, def.year)]; c.cap = cap !== undefined && prov[cap].o === t ? cap : [...l].sort((q, w) => prov[w].pop - prov[q].pop)[0]; }
  prov.forEach((p, i) => { const core = p.cores.includes(p.o); p.vp = Math.round(Math.min(9, Math.sqrt(p.pop / 1000) * 1.7 * (.6 + .6 * Math.min(1, pcs[i] / fr))) + (core ? .5 : -.4) + (W.P[i].port > 2 ? 1 : 0)); if (p.vp < 0) p.vp = 0; });
  for (const t of tags) if (RT.owned[t]?.length) { const tot = RT.owned[t].reduce((a, i) => a + (prov[i].cores.includes(t) ? prov[i].pop : prov[i].pop * .15), 0) / 1000; prov[C(s, t).cap].vp += Math.round(5 + Math.min(20, Math.sqrt(tot) * 1.6)); }
  // Fabriken
  for (const t of tags) if (RT.owned[t]?.length) placeFactories(s, t, cd[t], ind, y, fr, pcs);
  if (def.factory) for (const q of def.factory.split('|')) { const [p, b, n] = q.trim().split(/\s+/); prov[W.ix[p]][b as 'civ'] = +n; }
  if (def.forts) for (const q of def.forts.split('|')) { const [n, ...p] = q.trim().split(/\s+/); for (const i of W.resolve(p.join(' '))) prov[i].fort = +n; }
  // Abhängigkeiten, Bündnisse, Verträge
  for (const c of def.c) if (c.over && s.countries[c.over] && alive(s, c.tag)) { C(s, c.tag).overlord = c.over; C(s, c.tag).autonomy = c.auto ?? 0; }
  const FC = ['#8d3b34', '#3f6fa3', '#b08d3e', '#5c7f56', '#7a5a92', '#417f86'];
  def.factions?.forEach((f, i) => { const m = f.m.filter(t => alive(s, t)); if (m.length) s.factions['f' + nid(s)] = { id: '', name: f.n, leader: m[0], members: m, color: f.color ?? FC[i % 6], ideo: C(s, m[0]).ideo }; }); for (const k in s.factions) s.factions[k].id = k;
  for (const [t, a, b, d] of def.pacts ?? []) if (alive(s, a) && alive(s, b)) s.pacts.push({ t, a, b, until: start + (d ?? 5475) });
  for (const [a, b, v] of def.rel ?? []) { if (s.countries[a]) C(s, a).rel[b] = v; if (s.countries[b]) C(s, b).rel[a] = v; }
  for (const w of def.wars ?? []) s.wars.push({ id: nid(s), name: w.n, start: start - 60, att: w.att.filter(t => alive(s, t)), def: w.def.filter(t => alive(s, t)), score: {}, loss: {} });
  touch(); reindex(s); for (const t of tags) if (alive(s, t)) derive(s, t);
  for (const t of tags) if (alive(s, t)) placeForces(s, t, cd[t], y);
  touch(); reindex(s); for (const t of tags) if (alive(s, t)) derive(s, t);
  for (const t of tags) if (alive(s, t)) { const c = C(s, t); c.mp = Math.max(8, c.d.mpMax * .22); }
  for (const t of tags) if (alive(s, t)) { const c = C(s, t); aiProduction(s, c, true); aiDocks(s, c); if (t !== o.player) aiResearch(s, c); }
  for (let k = 0; k < 2; k++) { for (const t of tags) if (alive(s, t)) derive(s, t); runTrade(s); } for (const t of tags) if (alive(s, t)) { const c = C(s, t); derive(s, t); c.money = c.d.gdp * (cd[t]?.money ?? .04); }
  runSupply(s); dailyAir(s); if (alive(s, o.player)) makeArmies(s, o.player);
  s.log.push({ day: start, type: 'ereignis', text: `${def.title}: Die Geschichte beginnt.`, tags: [o.player], imp: 2 }); void monthly; void airRange; return s;
}

function mkCountry(s: GameState, t: Tag, d: CDef | undefined, y: number): Country {
  const r = COUNTRIES[t], ideo: Ideo = d?.ideo ?? 'autoritaer', pop = Object.fromEntries(IDEOS.map(i => [i, d?.pop?.[i] ?? (i === ideo ? 58 : i === 'faschismus' ? (y > 1919 && y < 1950 ? 6 : 1) : i === 'kommunismus' ? (y > 1917 ? 8 : 2) : 12)])) as Record<Ideo, number>; normPop(pop);
  const ws = d?.ws ?? 25; const laws = { wehr: ideo === 'demokratie' ? 1 : 2, wirt: s.tension > 40 ? 1 : 0, handel: ideo === 'kommunismus' ? 3 : 1, steuer: 2, sozial: y < 1885 ? 0 : 1, bildung: y < 1870 ? 0 : 1, recht: ideo === 'demokratie' ? 0 : ideo === 'faschismus' || ideo === 'kommunismus' ? 2 : 1, besatzung: 1, ...d?.laws };
  const c: Country = { tag: t, name: d?.name ?? r.name, adj: d?.adj ?? r.adj, color: d?.color ?? r.color, flag: d?.flag ?? r.flag, ideo, gov: d?.gov ?? defaultGov(ideo, y), leader: d?.leader ?? '', cap: 0, startIdeo: ideo, pop, stab: d?.stab ?? 55, ws, pp: d?.pp ?? 80, money: 0, gdppc: 1000, laws, spirits: [...(d?.spirits ?? [])], timed: [], techs: {}, research: [], focusSlots: 0, agenda: [], cur: null, stock: { inf: 0, art: 0, mot: 0, pz: 0, jag: 0, bmb: 0 }, tr: 0, lines: [], docks: [], build: [], train: [], mp: 0, overlord: null, autonomy: 0, rel: {}, goals: [], flags: {}, cap0: false, autoTrade: true, nukes: d?.nukes ?? 0, nukeProg: 0, elections: ideo === 'demokratie' ? s.day + 200 + Math.floor(rnd(s) * 1260) : 0, d: { gdp: 1, civ: 0, mil: 0, dock: 0, civFree: 0, popM: 0, mpMax: 0, income: {}, expense: {}, balance: 0, prod: [0, 0, 0, 0, 0, 0], need: [0, 0, 0, 0, 0, 0], imp: [0, 0, 0, 0, 0, 0], exp: [0, 0, 0, 0, 0, 0], sat: [1, 1, 1, 1, 1, 1], convoyNeed: 0, convoyEff: 1, vp: 0, vpHeld: 0, mods: {}, divs: 0, occ: 0 } };
  if (c.nukes) c.flags.kern = s.day; if (!c.leader) c.leader = genName(s, t); return c;
}

function placeFactories(s: GameState, t: Tag, d: CDef | undefined, ind: Record<number, number>, y: number, fr: number, pcs: number[]) {
  const c = C(s, t), l = RT.owned[t].filter(i => s.prov[i].c === t); if (!l.length) return; let g = 0; for (const i of l) g += s.prov[i].pop * (y > 1950 ? pcs[i] ** .65 * fr ** .35 : pcs[i]) / 1000; const es = eraScale(y), rel = c.gdppc / fr; let n = g * .28 * .45 * .6 * es / (300 * clamp(c.gdppc / 4000, .35, 3)) * Math.min(1.25, rel ** (y > 1950 ? .8 : y < 1890 ? 2.2 : 1.3)); if (y > 1950) n *= 1.5; if (y < 1900) n *= .75;
  const coast = l.some(i => W.P[i].sea.length > 0); let [cv, ml, dk] = d?.f ?? [Math.max(1, Math.round(n * .64)), Math.round(n * .24), coast ? Math.round(n * .12 + (n > 1 ? .4 : 0)) : 0];
  const wt = (i: number, b: 'civ' | 'mil' | 'dock') => { const p = s.prov[i]; const core = p.cores.includes(t) ? 1 : c.overlord ? .5 : .05; const w = p.pop * (pcs[i] / c.gdppc) ** .8 * core; return b === 'dock' ? (p.hafen > 1 ? w * p.hafen * (1 + (ind[i] ?? .6)) : 0) : w * (ind[i] ? 1 + ind[i] : .6); };
  for (const [b, k] of [['dock', dk], ['mil', ml], ['civ', cv]] as const) { const W1 = l.map(i => wt(i, b)); const got = l.map(() => 0); for (let q = 0; q < k; q++) { let best = -1, bv = 0; for (let j = 0; j < l.length; j++) { const p = s.prov[l[j]]; if (p.civ + p.mil + p.dock >= slots(s, l[j]) + 1) continue; const v = W1[j] / (got[j] + .7); if (v > bv) { bv = v; best = j; } } if (best < 0) break; got[best]++; s.prov[l[best]][b]++; } }
  const u = Math.min(8, Math.round((d?.extra === 'uni' ? 2 : 0) + n / 25 * Math.min(1.3, rel))); [...l].sort((a, b) => wt(b, 'civ') - wt(a, 'civ')).slice(0, u).forEach(i => { s.prov[i].uni = 1; }); void cv; void ml; void dk;
}

/** Heer, Flotte, Luftwaffe, Technik und Lager */
function placeForces(s: GameState, t: Tag, d: CDef | undefined, y: number) {
  const c = C(s, t), l = RT.owned[t], iso = W.P[c.cap].iso; const corePop = l.reduce((a, i) => a + (s.prov[i].cores.includes(t) ? s.prov[i].pop : 0), 0) / 1000;
  // Technik
  const rel = c.gdppc / lt(FRONT, y); const off = d?.tech ?? (rel > .6 ? 0 : rel > .35 ? -2 : rel > .2 ? -5 : -10); for (const x of TECHS) if (x.y <= y + off) c.techs[x.id] = 1;
  const sl = d?.slots ?? clamp(Math.round(1.6 + Math.log10(Math.max(1, c.d.gdp / 1500)) * 1.7), 1, 5); c.research = Array(sl).fill(null);
  // Heer
  const div: Partial<Record<DivType, number>> = d?.div ?? auto(); function auto() { const f = MIL.find(m => m[0].test(iso))?.[1] ?? (c.overlord ? .08 : .5); const n = clamp(Math.round(corePop * f * (y < 1870 ? .8 : y < 1950 ? 1 : f === 1 ? (y > 1985 ? .28 : .6) : y > 1985 ? .6 : .85) + .6), c.overlord ? 0 : 1, 45); return { inf: Math.ceil(n * .7), kav: y < 1945 ? Math.floor(n * .15) : 0, mot: y > 1950 ? Math.floor(n * .2) : 0, gar: Math.max(1, Math.round(n * .15)) }; }
  const list: DivType[] = []; for (const k of DIVS) for (let q = 0; q < (div[k] ?? 0); q++) list.push(k); const exp = d?.exp ?? .1, str = d?.q ?? .9; const home = homeland(s, t);
  const bw = borderWeights(s, t, home); const colony = l.filter(i => !home.has(i) && (s.prov[i].vp > 1 || s.prov[i].hafen > 1)).sort((a, b) => s.prov[b].vp - s.prov[a].vp);
  if (d?.at) for (const q of d.at.split('|')) { const [k, n, p] = q.trim().split(' '); for (let j = 0; j < +n; j++) { const nd = spawnDiv(s, t, k as DivType, W.ix[p], str, exp); if (s.prov[W.ix[p]].c !== t) nd.st = 1; const x = list.indexOf(k as DivType); if (x >= 0) list.splice(x, 1); } }
  const guards = list.filter(k => k === 'gar'), field = list.filter(k => k !== 'gar'); const put = (k: DivType, p: number) => { spawnDiv(s, t, k, p, str, exp); }; guards.forEach((k, i) => { const pool = colony.length ? colony : [c.cap, ...[...home].filter(q => W.P[q].sea.length)]; put(k, pool[i % pool.length]); });
  const col2 = colony.filter(i => bw.has(i)); const nCol = col2.length ? Math.round(field.length * Math.min(.22, col2.length * .02)) : 0; const mob = field.filter(k => k === 'pz' || k === 'mot'), foot = field.filter(k => k !== 'pz' && k !== 'mot'); foot.splice(0, nCol).forEach((k, i) => put(k, col2[i % col2.length]));
  const tg: { p: number; w: number; n: number }[] = [...bw].filter(([p]) => home.has(p)).map(([p, w]) => ({ p, w, n: 0 })); tg.push({ p: c.cap, w: Math.max(1.5, tg.reduce((a, x) => a + x.w, 0) * .18), n: 0 }); for (const i of [...home].filter(q => W.P[q].sea.length && s.prov[q].hafen > 3).slice(0, 5)) tg.push({ p: i, w: .8, n: 0 });
  for (const k of [...mob, ...foot]) { const b = tg.reduce((a, x) => x.w / (x.n + .5) > a.w / (a.n + .5) ? x : a); b.n++; put(k, b.p); }
  // Lager
  const months = 1.5; for (const k of list) { const e = { inf: 900, art: 24, mot: 0, pz: 0 }; c.stock.inf += e.inf * .12 * months; c.stock.art += e.art * .1 * months; if (k === 'mot' || k === 'pz') { c.stock.mot += 50; c.stock.pz += k === 'pz' ? 25 : 0; } } c.stock.inf += 400;
  // Flotte
  const ds = c.d.dock; let subs = 0; const nv: Partial<Record<WarShip, number>> = d?.navy ?? (ds > 0 && s.prov.some((p, i) => p.o === t && p.hafen > 1 && W.P[i].sea.length) ? { DD: Math.round(ds * 2 + 1), CA: Math.floor(ds * .7), SS: y > 1910 ? Math.round(ds * .8) : 0, BB: Math.floor(ds / 5) } : {});
  const total = Object.values(nv).reduce((a, b) => a + (b ?? 0), 0); if (total) {
    const ports = l.filter(i => s.prov[i].hafen > 0 && W.P[i].sea.length && s.prov[i].c === t).sort((a, b) => sc(b) - sc(a)); function sc(i: number) { return s.prov[i].hafen * 2 + s.prov[i].dock * 4 + s.prov[i].vp * .3 + (s.prov[i].cores.includes(t) ? 12 : 0); }
    if (ports.length) { const nF = total > 160 ? 5 : total > 80 ? 4 : total > 35 ? 3 : total > 14 ? 2 : 1; const bases: number[] = [ports[0]]; for (const p of ports) { if (bases.length >= nF) break; if (bases.every(b => W.dist(b, p) > (bases.length < 2 ? 500 : 2200))) bases.push(p); } while (bases.length < nF) bases.push(ports[bases.length % ports.length]);
      const share = [.42, .24, .16, .1, .08].slice(0, nF), ss = share.reduce((a, b) => a + b, 0); const N = ['Hochseeflotte', '2. Flotte', '3. Geschwader', '4. Geschwader', '5. Geschwader']; const left: Record<string, number> = { ...nv } as never;
      if ((left.SS ?? 0) >= 6) { subs = left.SS!; left.SS = 0; const id = nid(s), b = bases[Math.min(1, bases.length - 1)]; s.fleets[id] = { id, o: t, name: 'U-Boot-Flotte', ships: { DD: 0, SS: subs, CA: 0, BB: 0, CV: 0 }, hp: 1, zone: W.P[b].sea[0], home: b, mission: 'hafen', path: [], prog: 0 }; }
      bases.forEach((b, i) => { const id = nid(s); const ships = { DD: 0, SS: 0, CA: 0, BB: 0, CV: 0 }; for (const h in left) { const v = i === nF - 1 ? left[h] : Math.min(left[h], Math.round((h === 'SS' && subs ? 0 : nv[h as WarShip] ?? 0) * share[i] / ss)); ships[h as WarShip] = v; left[h] -= v; } s.fleets[id] = { id, o: t, name: i === 0 ? (total > 20 ? N[0] : '1. Geschwader') : N[i], ships, hp: 1, zone: W.P[b].sea[0], home: b, mission: 'hafen', path: [], prog: 0 }; }); } }
  c.tr = d?.tr ?? (l.some(i => W.P[i].sea.length) ? Math.round(6 + ds * 8 + (colony.length ? 10 : 0)) : 0); if (d?.air) { if (d.air[0]) addWing(s, t, 'jag', d.air[0]); if (d.air[1]) addWing(s, t, 'bmb', d.air[1]); } else if (y > 1914 && c.d.mil >= 1) { addWing(s, t, 'jag', Math.round(c.d.mil * 9)); addWing(s, t, 'bmb', Math.round(c.d.mil * 5)); } void addShip;
}
/** Zusammenhängendes Kernland rund um die Hauptstadt */
export function homeland(s: GameState, t: Tag): Set<number> { const c = C(s, t), h = new Set([c.cap]), q = [c.cap]; for (let k = 0; k < q.length; k++) for (const n of W.P[q[k]].adj) if (!h.has(n) && s.prov[n].o === t) { h.add(n); q.push(n); } return h; }
/** Grenzprovinzen mit Bedrohungsgewicht */
export function borderWeights(s: GameState, t: Tag, home?: Set<number>): Map<number, number> {
  const m = new Map<number, number>(); const c = C(s, t); for (const i of RT.owned[t]) for (const n of W.P[i].adj) { const x = s.prov[n].c; if (x === t) continue; const o = s.countries[x]; if (!o || o.overlord === t || c.overlord === x || (c.overlord && o.overlord === c.overlord)) continue; let w = .6 + Math.min(3, o.d.divs / 40 + (o.d.mil + o.d.civ) / 60); const r = c.rel[x] ?? 0; if (r < -15) w *= 1.8; if (r > 20) w *= .3; if (s.wars.some(z => (z.att.includes(t) && z.def.includes(x)) || (z.def.includes(t) && z.att.includes(x)))) w *= 6; for (const f in s.factions) if (s.factions[f].members.includes(t) && s.factions[f].members.includes(x)) w *= .1; m.set(i, (m.get(i) ?? 0) + w * (home && !home.has(i) ? .5 : 1)); } return m;
}
/** Verbände des Spielers zu Armeen mit Befehlshabern zusammenfassen */
export function makeArmies(s: GameState, t: Tag) {
  const ds = (RT.divs[t] ?? []).filter(d => d.t !== 'gar' && !d.army); if (!ds.length) return; const cap = C(s, t).cap; const done = new Set<number>(); const size = Math.max(6, Math.min(24, Math.ceil(ds.length / 6))); let n = Object.values(s.armies).filter(a => a.o === t).length;
  const left = [...ds].sort((a, b) => W.dist(b.p, cap) - W.dist(a.p, cap)); while (left.some(d => !done.has(d.id)) && n < 14) { const f = left.find(d => !done.has(d.id))!; const near = left.filter(d => !done.has(d.id)).sort((a, b) => W.dist(a.p, f.p) - W.dist(b.p, f.p)).filter(d => W.dist(d.p, f.p) < 1500).slice(0, size); const a = newArmy(s, t, `${++n}. Armee`, genName(s, t), 1 + Math.floor(rnd(s) * 4)); near.forEach(d => { d.army = a.id; done.add(d.id); }); }
  const last = Object.values(s.armies).filter(a => a.o === t).pop(); if (last) left.filter(d => !done.has(d.id)).forEach(d => { d.army = last.id; }); void isMajor;
}
