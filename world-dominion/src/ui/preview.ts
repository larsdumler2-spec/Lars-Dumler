/** Vorschauzustand eines Szenarios (für Länderwahl und Länderübersicht), ohne eine Partie zu beginnen. */
import type { GameState } from '../engine/types';
import type { ScenarioDef } from '../scenarios/types';
import { createGame } from '../engine/create';
import { RT, reindex, alive, isMajor } from '../engine/core';
import { derive } from '../engine/economy';
export interface Info { tag: string; name: string; flag: string; color: string; gov: string; leader: string; ideo: string; popM: number; gdp: number; divs: number; civ: number; mil: number; dock: number; provs: number; stab: number; ws: number; overlord: string | null; major: boolean; cap: number; spirits: string[]; ships: number; planes: number; slots: number; faction: string }
export interface Preview { s: GameState; info: Info[] }
const cache = new Map<string, Preview>();
export function preview(def: ScenarioDef): Preview {
  const hit = cache.get(def.id); if (hit && def.status !== 'editor') return hit; const s = createGame(def, { player: def.picks[0] ?? def.c[0]?.tag, historical: true, difficulty: 0, seed: 1 }); reindex(s); const info: Info[] = [];
  for (const t in s.countries) { if (!alive(s, t)) continue; derive(s, t); const c = s.countries[t], d = c.d; let ships = 0, planes = 0; for (const f of Object.values(s.fleets)) if (f.o === t) ships += Object.values(f.ships).reduce((a, b) => a + b, 0); for (const w of Object.values(s.wings)) if (w.o === t) planes += w.n; info.push({ tag: t, name: c.name, flag: c.flag, color: c.color, gov: c.gov, leader: c.leader, ideo: c.ideo, popM: d.popM, gdp: d.gdp, divs: RT.divs[t]?.length ?? 0, civ: d.civ, mil: d.mil, dock: d.dock, provs: RT.owned[t].length, stab: c.stab, ws: c.ws, overlord: c.overlord, major: isMajor(s, t), cap: c.cap, spirits: c.spirits, ships, planes, slots: c.research.length, faction: Object.values(s.factions).find(f => f.members.includes(t))?.name ?? '' }); }
  const p = { s, info: info.sort((a, b) => b.gdp - a.gdp) }; cache.set(def.id, p); return p;
}
