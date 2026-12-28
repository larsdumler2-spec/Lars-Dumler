/** Agenda, Forschung, Gesetze, Diplomatie, Ereigniswirkungen */
import { beforeAll, describe, expect, it } from 'vitest';
import { boot, run, start } from './helpers';
import type { GameState } from '../src/engine/types';
import { W } from '../src/engine/world';
import { C, RT, alive, reindex } from '../src/engine/core';
import { CT, decide, decisionState, focusState, setLaw, startFocus, startResearch, availableTechs, agendaOf } from '../src/engine/politics';
import { annex, judge, propose, release, transfer } from '../src/engine/diplomacy';
import { describeCheck, describeFx, runFx } from '../src/engine/effects';
import { SCENARIOS } from '../src/scenarios';

beforeAll(boot);
describe('Politik und Diplomatie', () => {
  it('schließt Agendapunkte ab und wendet sie an', () => { const s = start('TUR'); const f = agendaOf(s, 'TUR').find(x => focusState(s, 'TUR', x) === 'frei')!; expect(startFocus(s, 'TUR', f.id)).toBeNull(); expect(startFocus(s, 'TUR', f.id)).toBeTruthy(); run(s, f.d + 3, () => !C(s, 'TUR').cur); expect(C(s, 'TUR').agenda).toContain(f.id); });
  it('erforscht Technik', () => { const s = start('TUR'); const c = C(s, 'TUR'); const t = availableTechs(s, c).sort((a, b) => a.y - b.y)[0]; expect(startResearch(s, c, 0, t.id)).toBeNull(); run(s, 700, () => !!c.techs[t.id]); expect(c.techs[t.id]).toBeTruthy(); });
  it('verlangt für Gesetze politische Macht', () => { const s = start('GER'); const c = C(s, 'GER'); c.pp = 0; expect(setLaw(s, 'GER', 'steuer', c.laws.steuer === 0 ? 1 : 0)).toBeTruthy(); c.pp = 500; expect(setLaw(s, 'GER', 'steuer', c.laws.steuer === 0 ? 1 : 0)).toBeNull(); expect(c.pp).toBeLessThan(500); });
  it('begründet jede diplomatische Antwort', () => { const s = start('GER'); const v = judge(s, 'GER', 'FRA', 'allianz'); expect(v.ok).toBe(false); expect(v.why.length).toBeGreaterThan(0); C(s, 'GER').pp = 200; const r = propose(s, 'GER', 'FRA', 'allianz'); expect(r.ok).toBe(false); expect(r.msg.length).toBeGreaterThan(5); });
  it('gliedert ein und gibt frei', () => { const s = start('GER'); const n = RT.owned.AUT.length; annex(s, 'GER', 'AUT'); reindex(s); expect(alive(s, 'AUT')).toBe(false); expect(RT.owned.GER.some(i => W.P[i].key === 'AUT.wien')).toBe(true); release(s, 'GER', 'AUT'); reindex(s); expect(alive(s, 'AUT')).toBe(true); expect(RT.owned.AUT.length).toBe(n); });
  it('überträgt Provinzen samt Kontrolle', () => { const s = start('GER'); const i = W.ix['POL.danzig']; transfer(s, [i], 'GER'); reindex(s); expect(s.prov[i].o).toBe('GER'); expect(s.prov[i].c).toBe('GER'); });
  it('beschreibt die Wirkung jeder Entscheidung lesbar', () => { for (const d of SCENARIOS) { const s = start(d.picks[0], d.id); for (const e of CT.evList) for (const o of e.opts) for (const l of describeFx(s, e.tag ?? d.picks[0], o.fx)) { expect(l, `${d.id} ${e.id}`).not.toMatch(/undefined|NaN|\[object|_/); } for (const q of CT.decisions) for (const l of describeFx(s, d.picks[0], q.fx)) expect(l, q.id).not.toMatch(/undefined|NaN|\[object|_/); for (const t of d.picks) for (const f of agendaOf(s, t)) for (const l of [...describeFx(s, t, f.fx), ...describeCheck(s, t, f.if).map(x => x.txt)]) expect(l, `${t} ${f.id}`).not.toMatch(/undefined|NaN|\[object|_/); } });
  it('führt jede Ereigniswirkung in jedem Szenario fehlerfrei aus', () => { for (const d of SCENARIOS) { const s = start(d.picks[0], d.id); const base = JSON.stringify(s); let g = s; let n = 0; for (const e of d.events ?? []) for (const o of e.opts) { if (n++ % 12 === 0) { g = JSON.parse(base) as GameState; reindex(g); } const t = e.tag ?? d.picks[0]; expect(() => { runFx(g, t, o.fx); reindex(g); }, `${d.id} ${e.id}: ${o.n}`).not.toThrow(); g.popups = []; if (g.peace) g.peace = null; } } });
  it('führt Entscheidungen aus und zieht die Kosten ab', () => { const s = start('GER'); const c = C(s, 'GER'); c.pp = 900; const d = CT.decisions.find(x => decisionState(s, 'GER', x).ok && x.cost > 0)!; expect(decide(s, 'GER', d.id)).toBeNull(); expect(c.pp).toBeLessThan(900 + (d.fx.includes('pp ') ? 200 : 0)); });
});
