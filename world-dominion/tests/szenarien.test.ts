/** Prüft jedes Szenario auf vollständige, widerspruchsfreie Daten und eine lauffähige Simulation. */
import { beforeAll, describe, expect, it } from 'vitest';
import { boot } from './helpers';
import { W } from '../src/engine/world';
import { createGame, parseOwners } from '../src/engine/create';
import { tick } from '../src/engine/sim';
import { alive, RT } from '../src/engine/core';
import { SCENARIOS } from '../src/scenarios';
import { COUNTRIES } from '../src/data/countries';
import { SPIRITS } from '../src/data/spirits';
import { FX, parseFx, validCheck } from '../src/engine/effects';
import { toDay } from '../src/engine/util';
import { DIVS, EQUIPS, SHIPS } from '../src/engine/types';

beforeAll(boot);
const PROV = /\b[A-Z]{3}\.[a-z-]+\b/g;
describe.each(SCENARIOS.map(s => [s.id, s] as const))('Szenario %s', (_id, d) => {
  it('ordnet jeder Provinz einen bekannten Staat zu', () => {
    const o = parseOwners(d.owners); const miss = o.map((t, i) => t ? '' : W.P[i].key).filter(Boolean); expect(miss).toEqual([]);
    const bad = [...new Set([...o as string[], ...d.c.map(c => c.tag), ...(d.latent ?? [])])].filter(t => !COUNTRIES[t]); expect(bad).toEqual([]);
    for (const x of [d.owners, d.ctrl ?? '', d.cores ?? '', d.forts ?? '']) for (const k of x.match(PROV) ?? []) expect(W.ix[k], k).toBeDefined();
  });
  it('beschreibt nur vorhandene Staaten', () => {
    const o = new Set(parseOwners(d.owners)); const lat = new Set(d.latent ?? []); const land = (t: string) => o.has(t);
    expect(d.picks.filter(t => !land(t)), 'picks').toEqual([]);
    expect(d.c.filter(c => !land(c.tag) && !lat.has(c.tag) && !['PHI', 'SPN', 'SLK', 'CRO', 'MEN', 'KOR', 'IND', 'PAK', 'ISR', 'FRG', 'GDR'].includes(c.tag)).map(c => c.tag), 'Länder ohne Gebiet').toEqual([]);
    for (const f of d.factions ?? []) expect(f.m.filter(t => !land(t)), f.n).toEqual([]);
    for (const w of d.wars ?? []) expect([...w.att, ...w.def].filter(t => !land(t)), w.n).toEqual([]);
    for (const p of d.pacts ?? []) expect([p[1], p[2]].filter(t => !COUNTRIES[t]), p.join(' ')).toEqual([]);
    for (const c of d.c) { if (c.over && land(c.tag)) expect(land(c.over), `${c.tag} untersteht ${c.over}`).toBe(true); for (const x of c.spirits ?? []) expect(SPIRITS[x], `${c.tag}: ${x}`).toBeDefined(); }
  });
  it('enthält nur ausführbare Ereignisse, Entscheidungen und Agendapunkte', () => {
    const ids = new Set((d.events ?? []).map(e => e.id)); expect(ids.size).toBe((d.events ?? []).length);
    const fx = (x: string, where: string) => { for (const p of parseFx(x)) {
      expect(FX[p.cmd], where).toBeDefined(); if (p.tag) expect(COUNTRIES[p.tag], `${where} @${p.tag}`).toBeDefined(); for (const a of p.args) if (/^[A-Z]{3}\.[a-z-]+$/.test(a)) expect(W.ix[a], `${where} ${a}`).toBeDefined();
      if (['war', 'peace', 'release', 'annex', 'puppet', 'free', 'rel', 'guar', 'nap', 'join', 'embargo', 'goal', 'access', 'kapitulation'].includes(p.cmd)) expect(COUNTRIES[p.args[0]], `${where} ${p.cmd} ${p.args[0]}`).toBeDefined();
      if (p.cmd === 'div') expect(DIVS as string[], `${where} ${p.args.join(' ')}`).toContain(p.args[0]); if (p.cmd === 'ship') expect(SHIPS as string[], `${where} ${p.args.join(' ')}`).toContain(p.args[0]); if (p.cmd === 'equip') expect(EQUIPS as string[], `${where} ${p.args.join(' ')}`).toContain(p.args[0]); if (p.cmd === 'event') expect(ids.has(p.args[0]), `${where} → ${p.args[0]}`).toBe(true); if (p.cmd === 'spirit' || p.cmd === 'unspirit') expect(SPIRITS[p.args[0]], `${where} ${p.args[0]}`).toBeDefined(); if (p.cmd === 'take' || p.cmd === 'core') expect(W.resolve(p.args.join(' ')).length, `${where} ${p.args.join(' ')}`).toBeGreaterThan(0); } };
    for (const e of d.events ?? []) { expect(() => validCheck(e.when), e.id).not.toThrow(); expect(e.opts.length, e.id).toBeGreaterThan(0); if (e.from) { expect(toDay(e.from), e.id).toBeGreaterThanOrEqual(toDay(d.start)); expect(toDay(e.from), e.id).toBeLessThan(toDay(d.end)); } for (const o of e.opts) { expect(() => validCheck(o.if)).not.toThrow(); fx(o.fx, e.id); } }
    for (const q of d.decisions ?? []) { fx(q.fx, q.id); expect(() => { validCheck(q.show); validCheck(q.req); }, q.id).not.toThrow(); }
    for (const t in d.agenda ?? {}) for (const f of d.agenda![t]) { fx(f.fx, `${t} ${f.id}`); expect(() => validCheck(f.if)).not.toThrow(); for (const r of [...(f.req ?? []), ...(f.any ?? []), ...(f.ex ?? [])]) expect(d.agenda![t].some(g => g.id === r), `${t} ${f.id} → ${r}`).toBe(true); }
  });
  it('lässt sich spielen', () => {
    const s = createGame(d, { player: d.picks[0], historical: true, difficulty: 1, seed: 11 }); const n = Object.keys(s.countries).filter(t => alive(s, t)); expect(n.length).toBeGreaterThan(40);
    for (let i = 0; i < 60; i++) { tick(s); for (const p of s.popups.splice(0)) void p; }
    for (const t in s.countries) { const c = s.countries[t]; if (!alive(s, t)) continue; for (const [k, v] of Object.entries({ geld: c.money, stab: c.stab, ws: c.ws, mp: c.mp, bip: c.d.gdp })) expect(Number.isFinite(v), `${t} ${k}`).toBe(true); }
    expect(RT.owned[d.picks[0]].length).toBeGreaterThan(0); expect(() => JSON.parse(JSON.stringify(s))).not.toThrow();
  });
});
