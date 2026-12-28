import type { ScenarioDef } from './types';
import { S1936 } from './s1936';
import { S1815, S1860, S1871, S1900 } from './early';
import { S1914, S1919, S1933, S1939, S1945 } from './wars';
import { S1962, S1990, S2027 } from './late';
/** Alle mitgelieferten Szenarien. Ein weiteres Szenario braucht nur eine Definition und einen Eintrag hier. */
export const SCENARIOS: ScenarioDef[] = [S1815, S1860, S1871, S1900, S1914, S1919, S1933, S1936, S1939, S1945, S1962, S1990, S2027];
export const SCEN: Record<string, ScenarioDef> = Object.fromEntries(SCENARIOS.map(s => [s.id, s]));
