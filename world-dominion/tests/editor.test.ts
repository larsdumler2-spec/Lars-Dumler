/** Export, Import und Start eigener Szenarien */
import { beforeAll, describe, expect, it } from 'vitest';
import { boot, run } from './helpers';
import { W } from '../src/engine/world';
import { createGame } from '../src/engine/create';
import { alive } from '../src/engine/core';
import { loadContent } from '../src/engine/politics';
import { SCEN } from '../src/scenarios';
import { draftFrom, expand, parseCustom, strip, toDef } from '../src/scenarios/custom';

beforeAll(boot);
describe('Eigene Szenarien', () => {
  it('überstehen Export und Import und lassen sich spielen', () => {
    const m = draftFrom(SCEN['1936']!); m.title = 'Probe'; m.year = 1950; m.keep = false; const i = W.ix['AUT.wien']; m.own[i] = 'HUN'; const d = parseCustom(JSON.stringify(strip(toDef(m)))); const e = expand(d); loadContent(e.agenda, e.events, e.decisions); const s = createGame(e, { player: 'HUN', historical: false, difficulty: 0, seed: 3 }); expect(s.prov[i].o).toBe('HUN'); run(s, 60); expect(alive(s, 'HUN')).toBe(true);
  });
  it('weisen beschädigte Dateien ab', () => { for (const t of ['', '{}', '{"fmt":1}', 'null']) expect(() => parseCustom(t), t).toThrow(); });
});
