/** Feldzug, Friedenskonferenz, Garantien */
import { beforeAll, describe, expect, it } from 'vitest';
import { boot, run, start } from './helpers';
import { W } from '../src/engine/world';
import { C, RT, alive, atWar, enemies, friends, reindex } from '../src/engine/core';
import { declareWar, playerClaim, playerPeaceDone, provCost } from '../src/engine/diplomacy';
import { estimate, orderMove, stepDays } from '../src/engine/military';
import { derive } from '../src/engine/economy';
import { aiTrain } from '../src/engine/ai';
import { runFx } from '../src/engine/effects';

beforeAll(boot);
describe('Krieg und Frieden', () => {
  it('erobert, verhandelt und überträgt Gebiet', () => {
    const s = start('GER'); C(s, 'GER').goals.push({ target: 'LUX', days: 0, ready: true } as never); expect(declareWar(s, 'GER', 'LUX')).toBeTruthy(); expect(atWar(s, 'GER', 'LUX')).toBe(true); expect(enemies(s, 'GER').has('LUX')).toBe(true);
    const L = W.ix['LUX.luxemburg']; const near = Object.values(s.divs).filter(d => d.o === 'GER' && d.t !== 'gar').sort((a, b) => W.dist(a.p, L) - W.dist(b.p, L)).slice(0, 8); expect(estimate(s, 'GER', near, L).ratio).toBeGreaterThan(1); for (const d of near) expect(orderMove(s, d, L)).toBeNull();
    run(s, 80, () => !!s.peace); expect(s.peace, 'Friedenskonferenz').toBeTruthy(); const k = provCost(s, L, 'GER'), p0 = s.peace!.points.GER; expect(playerClaim(s, L)).toBeNull(); expect(s.peace!.points.GER).toBe(p0 - k); playerPeaceDone(s); expect(s.peace).toBeNull(); expect(s.prov[L].o).toBe('GER'); expect(alive(s, 'LUX')).toBe(false); expect(s.wars.length).toBe(1); expect(s.stats.warsWon).toBe(1);
  });
  it('lässt Truppen nicht durch neutrales Gebiet marschieren', () => { const s = start('GER'); const d = Object.values(s.divs).find(x => x.o === 'GER' && x.t !== 'gar')!; expect(orderMove(s, d, W.ix['CHE.zuerich'] ?? W.P.findIndex(p => p.key.startsWith('CHE.')))).toMatch(/Durchmarsch/); });
  it('ruft Garantiemächte zu Hilfe', () => { const s = start('GER'); s.pacts.push({ t: 'garantie', a: 'ENG', b: 'LUX', until: s.day + 900 }); C(s, 'GER').goals.push({ target: 'LUX', days: 0, ready: true } as never); declareWar(s, 'GER', 'LUX'); expect(atWar(s, 'GER', 'ENG')).toBe(true); });
  it('friert keine Truppen in fremdem Land ein', () => { const s = start('SUI', '1939'); run(s, 120); for (const d of Object.values(s.divs)) if (!d.sea) { const c = s.prov[d.p].c; expect(c === d.o || friends(s, d.o).has(c) || enemies(s, d.o).has(c) || !!d.path.length || (d as { ret?: number }).ret !== undefined || !!d.st, `${d.o} in ${W.P[d.p].key} (${c})`).toBe(true); } });
  it('verlegt Truppen im Hinterland mit der Bahn', () => {
    const s = start('GER'); const a = W.ix['DEU.berlin-mitte'], b = W.P[a].adj.find(n => s.prov[n].o === 'GER')!; const d = { ...Object.values(s.divs).find(x => x.o === 'GER' && x.t === 'inf')!, p: a };
    s.prov[a].infra = s.prov[b].infra = 4; const fast = stepDays(s, d, b); s.prov[a].infra = 1; expect(stepDays(s, d, b)).toBeGreaterThan(fast);
  });
  it('stellt neue Verbände auf, wenn das eigene Land besetzt ist und die Lager voll sind', () => {
    const s = start('POL', '1936'); const c = C(s, 'POL'); declareWar(s, 'GER', 'POL', { noAllies: true }); for (const i of RT.owned.POL.filter(x => W.P[x].adj.some(n => s.prov[n].c === 'GER'))) s.prov[i].c = 'GER'; reindex(s); derive(s, 'POL');
    for (const d of RT.divs.POL.slice(0, 25)) delete s.divs[d.id]; for (const i of RT.owned.POL) s.prov[i].mil = 0; reindex(s); derive(s, 'POL'); c.stock.inf = 20000; c.stock.art = 800; c.mp = 900; c.train = []; aiTrain(s, c); expect(c.train.length).toBe(1);
  });
  it('entlässt beim Separatfrieden nur den Aussteiger aus dem Krieg', () => {
    const s = start('SUI', '1914'); run(s, 60); for (const x of ['GER', 'AUS']) for (const y of ['RUS', 'FRA']) expect(atWar(s, x, y), x + y).toBe(true); expect(atWar(s, 'GER', 'ENG')).toBe(true);
    runFx(s, 'RUS', 'peace GER solo|peace AUS solo'); reindex(s);
    expect([...enemies(s, 'RUS')].filter(t => ['GER', 'AUS'].includes(t))).toEqual([]); expect(atWar(s, 'GER', 'FRA')).toBe(true); expect(atWar(s, 'GER', 'ENG')).toBe(true); expect(atWar(s, 'AUS', 'SER')).toBe(true);
  });
});
