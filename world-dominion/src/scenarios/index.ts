import type { ScenarioDef } from './types';
import { S1936 } from './s1936';
export const SCENARIOS: ScenarioDef[] = [S1936];
export const SCEN: Record<string, ScenarioDef> = Object.fromEntries(SCENARIOS.map(s => [s.id, s]));
