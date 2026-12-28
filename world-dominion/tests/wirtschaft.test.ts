/** Kennzahlen, Bau, Arbeitskräfte */
import { beforeAll, describe, expect, it } from 'vitest';
import { boot, run, start } from './helpers';
import { W } from '../src/engine/world';
import { C, RT, alive } from '../src/engine/core';
import { buildCost, canBuild, derive, labour, slots } from '../src/engine/economy';

beforeAll(boot);
describe('Wirtschaft', () => {
  it('hält alle Kennzahlen in gültigen Grenzen', () => { const s = start('SUI'); run(s, 200); for (const t in s.countries) { if (!alive(s, t)) continue; const c = C(s, t); for (const x of c.d.sat) { expect(x).toBeGreaterThanOrEqual(0); expect(x).toBeLessThanOrEqual(1); } for (const k in c.stock) expect(c.stock[k as 'inf'], `${t} ${k}`).toBeGreaterThanOrEqual(0); expect(c.stab).toBeGreaterThanOrEqual(0); expect(c.stab).toBeLessThanOrEqual(100); expect(Object.values(c.pop).reduce((a, b) => a + b, 0)).toBeCloseTo(100, 0); expect(c.lines.reduce((a, l) => a + l.f, 0), t).toBeLessThanOrEqual(Math.floor(c.d.mil) + 1); } for (const p of s.prov) expect(p.pop).toBeGreaterThan(0); });
  it('baut Fabriken nur auf eigenem Boden und mit freien Plätzen', () => { const s = start('GER'); const b = W.ix['DEU.berlin-mitte'], p = W.ix['FRA.paris'] ?? W.P.findIndex(q => q.key.startsWith('FRA.')); expect(canBuild(s, 'GER', 'civ', p)).toBeTruthy(); s.prov[b].civ = slots(s, b); expect(canBuild(s, 'GER', 'civ', b)).toMatch(/Bauplätze/); });
  it('stellt ein Bauvorhaben fertig', () => { const s = start('GER'); const i = RT.owned.GER.find(x => !canBuild(s, 'GER', 'infra', x))!; const n = s.prov[i].infra; const c = C(s, 'GER'); c.build = [{ b: 'infra', p: i, prog: 0 }]; run(s, 300, () => s.prov[i].infra > n); expect(s.prov[i].infra).toBe(n + 1); });
  it('verteuert Fabriken in überindustrialisierten Kleinstaaten', () => { const s = start('LUX'); const i = W.ix['LUX.luxemburg']; const a = buildCost(s, 'civ', i); s.prov[i].civ += 4; derive(s, 'LUX'); expect(labour(s, 'LUX')).toBeGreaterThan(2); expect(buildCost(s, 'civ', i)).toBeGreaterThan(a); expect(slots(s, i)).toBeLessThan(6); });
});
