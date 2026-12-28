/** Spielstände in IndexedDB. Ohne IndexedDB (z. B. gesperrter Speicher) wird im Arbeitsspeicher gesichert und der Export als Datei angeboten. */
import type { GameState } from '../engine/types';
import { VERSION } from '../data/rules';
export interface SaveMeta { id: string; name: string; time: number; auto: boolean; scenario: string; player: string; country: string; flag: string; day: number; provs: number; size: number }
interface Row extends SaveMeta { data: string }
const mem = new Map<string, Row>(); let dbp: Promise<IDBDatabase | null> | null = null; export const store = { persistent: true };
function open(): Promise<IDBDatabase | null> {
  return dbp ??= new Promise(res => { const fail = () => { store.persistent = false; res(null); }; try { const r = indexedDB.open('world-dominion', 1); r.onupgradeneeded = () => { r.result.createObjectStore('saves', { keyPath: 'id' }); }; r.onsuccess = () => res(r.result); r.onerror = fail; r.onblocked = fail; } catch { fail(); } });
}
async function run<T>(mode: IDBTransactionMode, f: (o: IDBObjectStore) => IDBRequest<T>): Promise<T | null> { const db = await open(); if (!db) return null; return new Promise((res, rej) => { const tx = db.transaction('saves', mode), r = f(tx.objectStore('saves')); tx.oncomplete = () => res(r.result); tx.onerror = () => rej(tx.error); tx.onabort = () => rej(tx.error); }); }
const metaOf = ({ data: _d, ...m }: Row): SaveMeta => m;
export async function listSaves(): Promise<SaveMeta[]> { const l = (await run<Row[]>('readonly', o => o.getAll())) ?? [...mem.values()]; return l.map(metaOf).sort((a, b) => b.time - a.time); }
export async function putSave(s: GameState, name: string, id?: string, auto = false): Promise<SaveMeta> {
  const c = s.countries[s.player], data = JSON.stringify(s); const row: Row = { id: id ?? 's' + Date.now().toString(36), name, time: Date.now(), auto, scenario: s.scenario, player: s.player, country: c.name, flag: c.flag, day: s.day, provs: s.prov.filter(p => p.o === s.player).length, size: data.length, data };
  if (await open()) await run('readwrite', o => o.put(row)); else mem.set(row.id, row); return metaOf(row);
}
export async function getSave(id: string): Promise<GameState | null> { const r = (await open()) ? await run<Row>('readonly', o => o.get(id)) : mem.get(id); return r ? parseSave(r.data) : null; }
export async function delSave(id: string) { if (await open()) await run('readwrite', o => o.delete(id)); else mem.delete(id); }
/** Prüft Aufbau und Version, bevor ein (möglicherweise fremder) Spielstand geladen wird. */
export function parseSave(text: string): GameState {
  let s: GameState; try { s = JSON.parse(text); } catch { throw new Error('Die Datei ist kein gültiger Spielstand.'); }
  if (!s || typeof s !== 'object' || !Array.isArray(s.prov) || !s.countries || !s.player || typeof s.day !== 'number') throw new Error('Die Datei ist kein Spielstand von World Dominion.');
  if (s.v !== VERSION) throw new Error(`Der Spielstand stammt aus Version ${s.v}. Diese Ausgabe liest Version ${VERSION}.`);
  if (!s.countries[s.player]) throw new Error('Der Spielstand ist beschädigt: Das gespielte Land fehlt.'); return s;
}
export function exportSave(s: GameState, name: string) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(s)], { type: 'application/json' })); a.download = name.replace(/[^\wäöüÄÖÜß.-]+/g, '_') + '.wdsave.json'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
export const fileText = (f: File) => new Promise<string>((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result)); r.onerror = () => rej(new Error('Datei konnte nicht gelesen werden.')); r.readAsText(f); });
