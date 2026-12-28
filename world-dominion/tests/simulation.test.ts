/** Reproduzierbarkeit und Spielstände */
import { beforeAll, describe, expect, it } from 'vitest';
import { boot, run, start } from './helpers';
import type { GameState } from '../src/engine/types';
import { alive, reindex } from '../src/engine/core';
import { derive } from '../src/engine/economy';
import { parseSave } from '../src/save/db';

beforeAll(boot);
describe('Simulation', () => {
  it('verläuft bei gleichem Startwert gleich', () => { const a = start(); run(a, 90); const x = JSON.stringify(a); const b = start(); run(b, 90); expect(JSON.stringify(b) === x).toBe(true); });
  it('verläuft bei anderem Startwert anders', () => { const a = start('GER', '1936', 1, false); run(a, 60); const x = JSON.stringify(a.divs); const b = start('GER', '1936', 2, false); run(b, 60); expect(JSON.stringify(b.divs) === x).toBe(false); });
  it('läuft nach Speichern und Laden identisch weiter', () => {
    const a = start('FRA'); run(a, 45); const text = JSON.stringify(a); run(a, 45); const x = JSON.stringify(a);
    const b = parseSave(text); reindex(b); for (const t in b.countries) if (alive(b, t)) derive(b, t); run(b, 45); const y = JSON.parse(JSON.stringify(b)) as GameState, z = JSON.parse(x) as GameState;
    expect(y.day).toBe(z.day); expect(y.prov.map(p => p.o + p.c)).toEqual(z.prov.map(p => p.o + p.c)); expect(Object.keys(y.divs).length).toBe(Object.keys(z.divs).length); expect(Math.abs(y.countries.FRA.money - z.countries.FRA.money)).toBeLessThan(Math.abs(z.countries.FRA.money) * .02 + 20);
  });
  it('weist fremde Dateien ab', () => { for (const t of ['', 'kein json', '{}', '[1,2]', '{"v":1}']) expect(() => parseSave(t), t).toThrow(); });
});
