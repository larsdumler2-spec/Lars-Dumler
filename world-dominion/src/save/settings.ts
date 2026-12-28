/** Einstellungen und Spielerstatistik im LocalStorage. Fehlt der Speicher (privater Modus, eingebettete Seite), gelten die Werte nur für die Sitzung. */
export interface Settings { sound: boolean; volume: number; fxVol: number; battle: boolean; battleVol: number; ambient: boolean; ambVol: number; music: boolean; musicVol: number; pauseNews: boolean; autosave: 0 | 1 | 3 | 12; clouds: boolean; motion: boolean; scale: number; allUnits: boolean; confirmWar: boolean; tutorialDone: boolean }
export const DEFAULTS: Settings = { sound: true, volume: .6, fxVol: .8, battle: true, battleVol: .7, ambient: true, ambVol: .5, music: true, musicVol: .5, pauseNews: false, autosave: 3, clouds: true, motion: true, scale: 1, allUnits: false, confirmWar: true, tutorialDone: false };
export interface Profile { started: number; finished: number; days: number; warsWon: number; provWon: number; best: { score: number; name: string; scenario: string; year: number } | null; perScenario: Record<string, number>; perTag: Record<string, number>; lastPlayed: number }
const EMPTY: Profile = { started: 0, finished: 0, days: 0, warsWon: 0, provWon: 0, best: null, perScenario: {}, perTag: {}, lastPlayed: 0 };
function read<T extends object>(k: string, d: T): T { try { const x = localStorage.getItem(k); return x ? { ...d, ...JSON.parse(x) } : { ...d }; } catch { return { ...d }; } }
function write(k: string, v: unknown) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* Speicher nicht verfügbar */ } }
export const settings: Settings = read('wd.settings', DEFAULTS);
export function setSetting<K extends keyof Settings>(k: K, v: Settings[K]) { settings[k] = v; write('wd.settings', settings); }
export function resetSettings() { Object.assign(settings, DEFAULTS); write('wd.settings', settings); }
export const profile: Profile = read('wd.profile', { ...EMPTY, perScenario: {}, perTag: {} });
export function saveProfile() { write('wd.profile', profile); }
export function resetProfile() { Object.assign(profile, { ...EMPTY, perScenario: {}, perTag: {} }); saveProfile(); }
