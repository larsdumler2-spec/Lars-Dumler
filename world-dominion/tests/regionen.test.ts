import { beforeAll, describe, expect, it } from 'vitest';
import fs from 'node:fs';
import { boot } from './helpers';
import { W } from '../src/engine/world';
import { HIST_KEYS, regionen, setRegionen } from '../src/data/regionen';
import { SCENARIOS } from '../src/scenarios';

beforeAll(() => { boot(); setRegionen(JSON.parse(fs.readFileSync('src/data/generated/regionen.json', 'utf8'))); });
const at = (y: number, k: string) => { const g = regionen(W, y); return g.list[g.of[W.ix[k]]].name; };
describe('Bundesländer und Regionen', () => {
  it('historische Zuordnungen nennen nur vorhandene Provinzen', () => { const iso = new Set(W.P.map(p => p.iso)); expect(HIST_KEYS.flatMap(k => k.split(/\s+/)).filter(k => W.ix[k] === undefined && !iso.has(k))).toEqual([]); });
  it('jede Provinz gehört in jedem Startjahr zu genau einer Region', () => {
    for (const y of new Set(SCENARIOS.map(s => s.year))) { const g = regionen(W, y), n = new Uint8Array(W.P.length); expect(g.of.length).toBe(W.P.length); g.list.forEach((r, i) => { expect(r.id).toBe(i); expect(r.p.length).toBeGreaterThan(0); expect(r.name.trim()).not.toBe(''); expect(r.kind.trim()).not.toBe(''); for (const p of r.p) { n[p]++; expect(g.of[p]).toBe(i); } }); expect([...n].every(x => x === 1), String(y)).toBe(true); }
  });
  it('kennt die sechzehn Bundesländer', () => { const g = regionen(W, 1990); const l = g.list.filter(r => r.iso === 'DEU').map(r => r.name).sort(); expect(l).toEqual(['Baden-Württemberg', 'Bayern', 'Berlin', 'Brandenburg', 'Bremen', 'Hamburg', 'Hessen', 'Mecklenburg-Vorpommern', 'Niedersachsen', 'Nordrhein-Westfalen', 'Rheinland-Pfalz', 'Saarland', 'Sachsen', 'Sachsen-Anhalt', 'Schleswig-Holstein', 'Thüringen']); });
  it('folgt der Geschichte', () => {
    for (const y of [1871, 1900, 1914, 1933, 1936, 1939]) expect(at(y, 'RUS.koenigsberg'), String(y)).toContain('Ostpreußen'); expect(at(1936, 'DEU.oberbayern')).toBe('Bayern'); expect(at(1990, 'RUS.koenigsberg')).not.toContain('preußen');
  });
});
