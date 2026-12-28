import fs from 'fs';
import { World, setWorld } from '../src/engine/world';
import type { GameState } from '../src/engine/types';
import { createGame } from '../src/engine/create';
import { answer, tick } from '../src/engine/sim';
import { RT, reindex } from '../src/engine/core';
import { loadContent } from '../src/engine/politics';
import { SCEN } from '../src/scenarios';
export function boot() { setWorld(new World(JSON.parse(fs.readFileSync('src/data/generated/world.json', 'utf8')))); }
/** Neue Partie wie in der Oberfläche anlegen */
export const start = (player = 'GER', id = '1936', seed = 5, historical = true): GameState => { const d = SCEN[id]!; loadContent(d.agenda, d.events, d.decisions); const s = createGame(d, { player, historical, difficulty: 0, seed }); reindex(s); return s; };
/** Tage vorspulen; Vorlagen werden mit der ersten Möglichkeit beantwortet */
export const run = (s: GameState, n: number, stop?: () => boolean) => { for (let i = 0; i < n; i++) { tick(s); for (const p of [...s.popups]) answer(s, p.id, 0); if (RT.dirty) reindex(s); if (stop?.()) return i + 1; } return n; };
