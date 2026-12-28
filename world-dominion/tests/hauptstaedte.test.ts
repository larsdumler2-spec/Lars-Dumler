import { beforeAll, describe, expect, it } from 'vitest';
import { boot, start } from './helpers';
import { W } from '../src/engine/world';
import { reindex } from '../src/engine/core';
import { answer, tick } from '../src/engine/sim';
import { toDay } from '../src/engine/util';
import { CAP_KEYS, CAP_TAGS, CITY_KEYS } from '../src/data/capitals';
import { COUNTRIES } from '../src/data/countries';

beforeAll(boot);
const cap = (id: string, me: string, t: string) => { const s = start(me, id); return W.P[s.countries[t].cap].key; };
describe('Hauptstädte', () => {
  it('nennt nur vorhandene Staaten, Provinzen und Städte', () => {
    expect(CAP_KEYS.filter(k => W.ix[k] === undefined)).toEqual([]); expect(CAP_TAGS.filter(t => !COUNTRIES[t])).toEqual([]);
    expect(CITY_KEYS.filter(([k, n]) => !W.raw.cities.some(c => c[0] === n && W.P[c[4]].key === k))).toEqual([]);
  });
  it.each([
    ['1815', 'RUS', 'RUS.leningrad'], ['1914', 'RUS', 'RUS.leningrad'], ['1919', 'SOV', 'RUS.moskau'], ['1914', 'CHI', 'CHN.peking'], ['1936', 'CHI', 'CHN.nanking'], ['1939', 'CHI', 'CHN.chongqing'], ['1871', 'RAJ', 'IND.kalkutta'], ['1914', 'RAJ', 'IND.delhi'],
    ['1933', 'PRC', 'CHN.nanchang'], ['1936', 'PRC', 'CHN.yan-an'], ['1962', 'PRC', 'CHN.peking'], ['1962', 'FRG', 'DEU.rheinland'], ['1990', 'FRG', 'DEU.berlin-mitte'], ['1962', 'BRA', 'BRA.goias'], ['1936', 'BRA', 'BRA.rio-de-janeiro'], ['1936', 'AST', 'AUS.sydney'], ['1914', 'AST', 'AUS.victoria'], ['2027', 'LIT', 'LTU.wilna'], ['1936', 'LIT', 'LTU.kaunas'], ['1860', 'VIN', 'VNM.hue'], ['1945', 'INO', 'IDN.mitteljava'], ['1962', 'CHI', 'TWN.taipeh'],
  ])('%s: %s regiert aus %s', (id, t, k) => { expect(cap(id, t, t)).toBe(k); });
  it('verlegt das chinesische Sowjetgebiet 1934 nach Yan’an', () => {
    const s = start('SUI', '1933'); s.day = toDay('1934-10-10'); reindex(s); for (let i = 0; i < 60 && s.prov[W.ix['CHN.yan-an']].o !== 'PRC'; i++) { tick(s); for (const p of [...s.popups]) answer(s, p.id, 0); }
    expect(s.prov[W.ix['CHN.yan-an']].o).toBe('PRC'); expect(s.prov[W.ix['CHN.nanchang']].o).toBe('CHI'); expect(W.P[s.countries.PRC.cap].key).toBe('CHN.yan-an'); expect(Object.values(s.divs).filter(d => d.o === 'PRC').every(d => s.prov[d.p].o === 'PRC' || d.path.length > 0)).toBe(true);
  });
});
