/** Anwendungszustand: aktueller Bildschirm, laufende Partie, Auswahl und Spielschleife. React liest über useApp() mit. */
import { useSyncExternalStore } from 'react';
import type { Building, GameState, Tag } from '../engine/types';
import type { ScenarioDef } from '../scenarios/types';
import type { MapView } from '../map/view';
import { RT, reindex, touch, alive, C } from '../engine/core';
import { W, World, setEra, setWorld, type RawWorld } from '../engine/world';
import { buildGeo, type Geo } from '../map/geometry';
import { createGame, makeArmies, type NewGame } from '../engine/create';
import { loadContent } from '../engine/politics';
import { derive } from '../engine/economy';
import { resetZones } from '../engine/navy';
import { answer, tick } from '../engine/sim';
import { SCEN } from '../scenarios';
import { profile, saveProfile, settings } from '../save/settings';
import { putSave } from '../save/db';
import { ymd } from '../engine/util';
import { sfx } from './audio';
import { actKlang, dayKlang, resetKlang, unitSound } from './klang';
import { regionen, setRegionen, type Gliederung } from '../data/regionen';
import { expand, loadCustoms, storeCustoms, strip, type CustomDef } from '../scenarios/custom';

export type Screen = 'laden' | 'menu' | 'neu' | 'szenarien' | 'spielstaende' | 'editor' | 'laender' | 'tutorial' | 'statistik' | 'einstellungen' | 'mitwirkende' | 'spiel';
export type Ministry = 'agenda' | 'politik' | 'wirtschaft' | 'ruestung' | 'forschung' | 'diplomatie' | 'heer' | 'flotte' | 'chronik';
export type Mode = 'politisch' | 'regionen' | 'gelaende' | 'diplomatie' | 'ideologie' | 'buendnis' | 'industrie' | 'bevoelkerung' | 'rohstoffe' | 'infra' | 'nachschub' | 'widerstand' | 'see';
export type Side = { k: 'prov'; i: number } | { k: 'land'; t: Tag } | { k: 'see'; z: number } | { k: 'region'; id: number } | null;
export interface Toast { id: number; title: string; text: string; tag?: Tag; kind: string; t: number }
export interface Confirm { title: string; text: string; yes: string; run: () => void; danger?: boolean }

const RATE = [0, 1, 2.5, 6, 14, 60]; const wait = () => new Promise<void>(r => setTimeout(r, 20));
class App {
  screen: Screen = 'laden'; loadText = 'Karten werden entrollt'; error: string | null = null; geo: Geo | null = null; img: { welt?: HTMLImageElement } = {}; customs: ScenarioDef[] = [];
  s: GameState | null = null; def: ScenarioDef | null = null; observer = false; view: MapView | null = null; reg: Gliederung | null = null; regClaim = false;
  speed = 2; paused = true; ministry: Ministry | null = null; side: Side = null; mode: Mode = 'politisch'; sel = new Set<number>(); fleet = 0; moveMode = false; buildMode: Building | null = null; toasts: Toast[] = []; confirm: Confirm | null = null; gameMenu = false; help: false | 'tasten' | 'krieg' = false; pickScenario: string | null = null; pickTag: Tag | null = null; tut = -1; course: 'einweisung' | 'feldzug' = 'einweisung'; tasks = new Set<string>(); saving = false;
  ver = 0; private subs = new Set<() => void>(); private acc = 0; private lastBump = 0; private lastAuto = 0; private tid = 1; msPerDay = 0;

  sub = (f: () => void) => { this.subs.add(f); return () => { this.subs.delete(f); }; }; snap = () => this.ver;
  bump() { this.ver++; this.lastBump = performance.now(); for (const f of this.subs) f(); }
  /** Änderung am Zustand ausführen und Oberfläche auffrischen; Fehlermeldungen erscheinen als Telegramm. */
  act(f: () => string | null | void) { const snd = this.s ? actKlang(this.s) : null; const e = f(); if (RT.dirty && this.s) reindex(this.s); if (this.s) { derive(this.s, this.s.player); } if (typeof e === 'string' && e) this.toast('Nicht möglich', e, 'fehler'); else if (snd) snd(); else sfx('klick'); this.view?.invalidate(); this.bump(); return !e; }
  toast(title: string, text: string, kind = 'info', tag?: Tag) { if (kind === 'fehler') sfx('fehler'); this.toasts = [...this.toasts.filter(x => x.title !== title || x.text !== text).slice(-4), { id: this.tid++, title, text, kind, tag, t: Date.now() }]; this.bump(); }
  dropToast(id: number) { this.toasts = this.toasts.filter(t => t.id !== id); this.bump(); }
  go(s: Screen) { this.screen = s; if (s !== 'spiel') { this.paused = true; } this.bump(); }
  ask(c: Confirm) { this.confirm = c; this.bump(); }

  async boot() {
    try {
      const raw = (await import('../data/generated/world.json')).default as unknown as RawWorld; await wait(); setWorld(new World(raw)); setRegionen((await import('../data/generated/regionen.json')).default as [string, string][]); this.loadText = 'Grenzen werden gezogen'; this.bump(); await wait(); this.geo = buildGeo(W);
      this.loadText = 'Gelände wird geformt'; this.bump(); this.img.welt = await image((await import('../assets/map/welt.webp?inline')).default);
      await Promise.all(['500 20px "Alegreya SC"', '600 20px "Alegreya SC"', '500 14px "Alegreya Sans"', '700 14px "Alegreya Sans"', 'italic 14px "Alegreya Variable"'].map(f => document.fonts.load(f).catch(() => [])));
      this.customs = loadCustoms(); this.go('menu');
    } catch (e) { this.error = 'Die Kartendaten konnten nicht geladen werden. ' + (e instanceof Error ? e.message : ''); this.bump(); }
  }
  scen(id: string): ScenarioDef | undefined { return this.customs.find(c => c.id === id) ?? SCEN[id]; }
  saveCustom(d: CustomDef): boolean { this.customs = [...this.customs.filter(c => c.id !== d.id), expand(d)]; const ok = storeCustoms(this.customs); this.bump(); return ok; }
  dropCustom(id: string) { this.customs = this.customs.filter(c => c.id !== id); storeCustoms(this.customs); this.bump(); }
  newGame(def: ScenarioDef, o: NewGame, observer = false) {
    const s = createGame(def, o); if (def.status === 'editor') s.custom = strip(def); this.start(s, def, observer); if (!observer) makeArmies(s, s.player); const c = C(s, s.player); if (!observer) { c.autoTrade = true; } profile.started++; profile.perScenario[def.id] = (profile.perScenario[def.id] ?? 0) + 1; profile.perTag[s.player] = (profile.perTag[s.player] ?? 0) + 1; profile.lastPlayed = Date.now(); saveProfile(); this.bump();
  }
  loadGame(s: GameState): string | null { const def = s.custom ? expand(s.custom as CustomDef) : this.scen(s.scenario); if (!def) return 'Das Szenario dieses Spielstands ist nicht verfügbar.'; loadContent(def.agenda, def.events, def.decisions); if (s.custom && !this.customs.some(c => c.id === def.id)) { this.customs.push(def); storeCustoms(this.customs); } this.start(s, def, false); return null; }
  private start(s: GameState, def: ScenarioDef, observer: boolean) { setEra(def.year); this.reg = regionen(W, def.year); this.regClaim = false; this.s = s; this.def = def; this.observer = observer; RT.supply = {}; RT.air = []; resetZones(); touch(); reindex(s); for (const t in s.countries) if (alive(s, t)) derive(s, t); this.sel.clear(); this.fleet = 0; this.side = null; this.ministry = null; this.paused = true; this.acc = 0; this.toasts = []; this.mode = 'politisch'; this.gameMenu = false; this.moveMode = false; this.buildMode = null; this.lastAuto = s.day; this.screen = 'spiel'; this.tut = -1; resetKlang(); this.bump(); }
  /** Unterbrochene Partie fortsetzen; Vorschauen anderer Szenarien können die Laufzeit-Indizes verändert haben. */
  resume() { const s = this.s, d = this.def; if (!s || !d) return; setEra(d.year); this.reg = regionen(W, d.year); loadContent(d.agenda, d.events, d.decisions); resetZones(); touch(); reindex(s); for (const t in s.countries) if (alive(s, t)) derive(s, t); this.screen = 'spiel'; this.paused = true; this.bump(); }
  /** Blockierende Meldungen (Entscheidungen, Noten) halten die Zeit an. */
  blocking() { const s = this.s; if (!s) return null; return s.popups.find(p => p.kind === 'event' || p.kind === 'diplo' || (settings.pauseNews && (p.kind === 'news' || p.kind === 'info'))) ?? null; }
  reply(id: number, i: number) { const s = this.s!; answer(s, id, i); if (RT.dirty) reindex(s); derive(s, s.player); sfx('siegel'); this.view?.invalidate(); this.bump(); }
  setSpeed(n: number) { this.speed = n; sfx('tempo'); this.paused = false; this.bump(); }
  toggle() { if (this.s?.over) return; this.paused = !this.paused; sfx(this.paused ? 'pause' : 'weiter'); this.bump(); }
  /** Von der Karte je Bild aufgerufen: rückt die Zeit innerhalb eines Zeitbudgets vor. */
  frame(dt: number) {
    const s = this.s; if (!s || this.screen !== 'spiel') return; if (this.paused || s.peace || s.over || this.blocking() || this.confirm || this.gameMenu) return;
    this.acc = Math.min(this.acc + dt / 1000 * RATE[this.speed], this.speed > 3 ? 6 : 2); const t0 = performance.now(); let n = 0;
    while (this.acc >= 1) { this.acc--; tick(s); n++; this.afterTick(); if (s.peace || s.over || this.blocking()) break; if (performance.now() - t0 > 26) break; }
    if (n) { this.msPerDay = this.msPerDay * .9 + (performance.now() - t0) / n * .1; this.view?.redraw(); if (performance.now() - this.lastBump > 140 || this.blocking() || s.peace || s.over) this.bump(); }
  }
  private afterTick() {
    const s = this.s!; for (const p of [...s.popups]) if (!settings.pauseNews && (p.kind === 'news' || p.kind === 'info')) { s.popups = s.popups.filter(q => q !== p); this.toasts = [...this.toasts.slice(-4), { id: this.tid++, title: p.title, text: p.text, kind: p.kind, tag: p.tag, t: Date.now() }]; sfx('telegramm'); }
    dayKlang(s); if (this.blocking()) sfx('dokument'); for (const id of this.sel) if (!s.divs[id]) this.sel.delete(id); if (this.fleet && !s.fleets[this.fleet]) this.fleet = 0;
    const [, m, d] = ymd(s.day); if (settings.autosave && d === 1 && m % settings.autosave === (settings.autosave === 12 ? 1 : 0) % settings.autosave && s.day - this.lastAuto > 20) { this.lastAuto = s.day; void this.autosave(); }
    if (!s.over && !alive(s, s.player)) s.over = 'untergang'; if (s.over) { sfx(s.over === 'atomkrieg' ? 'atom' : s.over === 'untergang' ? 'niederlage' : 'sieg'); profile.finished++; profile.days += s.stats.days; saveProfile(); void this.autosave(); }
  }
  private slot = 0; async autosave() { if (!this.s || this.saving) return; this.saving = true; try { this.slot = this.slot % 3 + 1; await putSave(this.s, `Automatisch ${this.slot}`, 'auto-' + this.slot, true); } catch { this.toast('Sicherung fehlgeschlagen', 'Der automatische Spielstand konnte nicht geschrieben werden. Exportiere die Partie als Datei.', 'fehler'); } this.saving = false; }
  select(ids: number[], add = false) { if (!add) this.sel.clear(); for (const i of ids) this.sel.add(i); if (this.s && ids.length) unitSound(this.s, ids); this.fleet = 0; this.moveMode = false; this.bump(); }
}
function image(src: string): Promise<HTMLImageElement> { return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('Bild fehlt: ' + src)); i.src = src; }); }
export const app = new App();
export function useApp() { useSyncExternalStore(app.sub, app.snap); return app; }
if (typeof window !== 'undefined') (window as unknown as { __wd: App }).__wd = app;
