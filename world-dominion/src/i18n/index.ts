import { de, type Key } from './de';
export type { Key } from './de';
const LANG: Record<string, Partial<Record<Key, string>>> = { de };
let cur = 'de'; export const setLang = (l: string) => { if (LANG[l]) cur = l; };
/** Text zur Kennung; {name} wird durch vars.name ersetzt. Fehlende Übersetzungen fallen auf Deutsch zurück. */
export function t(k: Key, vars?: Record<string, string | number>): string { let x = LANG[cur][k] ?? de[k]; if (vars) for (const v in vars) x = x.replaceAll(`{${v}}`, String(vars[v])); return x; }
