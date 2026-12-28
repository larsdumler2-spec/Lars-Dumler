/** Regelwerk: Gebäude, Ausrüstung, Divisionen, Schiffe, Gelände, Gesetze. Hier wird das Spiel balanciert. */
import type { Building, DivType, Equip, Ideo, Mods, Res, Ship, Terrain, WarShip } from '../engine/types';

export const RES_N: Record<Res, string> = { kohle: 'Kohle', eisen: 'Eisen', oel: 'Erdöl', kautschuk: 'Kautschuk', metalle: 'Buntmetalle', nahrung: 'Nahrung' };
export const IDEO_N: Record<Ideo, string> = { demokratie: 'Demokratisch', autoritaer: 'Autoritär', faschismus: 'Faschistisch', kommunismus: 'Kommunistisch', monarchie: 'Monarchisch' };
export const IDEO_C: Record<Ideo, string> = { demokratie: '#3f74a8', autoritaer: '#7d7a70', faschismus: '#6b4a36', kommunismus: '#a03a35', monarchie: '#8d6bb0' };

export const BUILD: Record<Building, { n: string; cost: number; max: number; desc: string; coast?: boolean }> = {
  civ: { n: 'Zivilfabrik', cost: 9000, max: 0, desc: 'Trägt Bauprojekte, Konsum und Steueraufkommen.' },
  mil: { n: 'Rüstungsfabrik', cost: 7500, max: 0, desc: 'Fertigt Waffen, Fahrzeuge und Flugzeuge.' },
  dock: { n: 'Werft', cost: 6600, max: 0, desc: 'Baut Kriegs- und Transportschiffe.', coast: true },
  infra: { n: 'Infrastruktur', cost: 3600, max: 10, desc: 'Mehr Nachschub, schnellere Bewegung, schnelleres Bauen, höhere Förderung.' },
  fort: { n: 'Befestigung', cost: 2800, max: 10, desc: 'Verteidiger erhalten je Stufe +12 % Kampfwert.' },
  hafen: { n: 'Hafen', cost: 4200, max: 10, desc: 'Mehr Nachschub über See und Voraussetzung für Einschiffung.', coast: true },
  synth: { n: 'Synthesewerk', cost: 11000, max: 3, desc: 'Erzeugt je Stufe 8 Erdöl und 6 Kautschuk aus Kohle.' },
  mine: { n: 'Rohstofferschließung', cost: 6000, max: 5, desc: 'Je Stufe +20 % Förderung der Vorkommen in dieser Provinz.' },
  uni: { n: 'Forschungsinstitut', cost: 12000, max: 1, desc: '+3 % Forschungstempo je Institut (höchstens +30 %).' },
};
export const EQ: Record<Equip, { n: string; cost: number; res: Partial<Record<Res, number>>; from: number; q: keyof Mods }> = {
  inf: { n: 'Infanterieausrüstung', cost: 0.5, res: { eisen: 2 }, from: 0, q: 'infq' },
  art: { n: 'Artillerie', cost: 3.5, res: { eisen: 2, metalle: 1 }, from: 0, q: 'artq' },
  mot: { n: 'Kraftfahrzeuge', cost: 2.5, res: { eisen: 1, kautschuk: 1 }, from: 1910, q: 'versorgung' },
  pz: { n: 'Panzer', cost: 9, res: { eisen: 3, metalle: 1 }, from: 1917, q: 'pzq' },
  jag: { n: 'Jagdflugzeuge', cost: 22, res: { metalle: 3, kautschuk: 1 }, from: 1913, q: 'jagq' },
  bmb: { n: 'Bomber', cost: 30, res: { metalle: 3, kautschuk: 2 }, from: 1914, q: 'bmbq' },
};
export interface DivDef { n: string; abbr: string; men: number; eq: Partial<Record<Equip, number>>; att: number; def: number; org: number; speed: number; days: number; upkeep: number; tech?: string; sup: number; hard: number }
export const DIV: Record<DivType, DivDef> = {
  inf: { n: 'Infanteriedivision', abbr: 'Inf', men: 12, eq: { inf: 900, art: 24 }, att: 10.5, def: 19, org: 60, speed: 30, days: 100, upkeep: 32, sup: 1, hard: 0 },
  gar: { n: 'Milizdivision', abbr: 'Mil', men: 6, eq: { inf: 420 }, att: 3.5, def: 10, org: 45, speed: 28, days: 45, upkeep: 12, sup: 0.5, hard: 0 },
  kav: { n: 'Kavalleriedivision', abbr: 'Kav', men: 8, eq: { inf: 620, art: 8 }, att: 8, def: 13, org: 55, speed: 48, days: 110, upkeep: 30, sup: 0.9, hard: 0 },
  mot: { n: 'Motorisierte Division', abbr: 'Mot', men: 11, eq: { inf: 850, art: 24, mot: 260 }, att: 13, def: 19, org: 60, speed: 78, days: 120, upkeep: 48, tech: 'motorisierung', sup: 1.4, hard: 0.05 },
  pz: { n: 'Panzerdivision', abbr: 'Pz', men: 10, eq: { inf: 500, art: 20, mot: 180, pz: 170 }, att: 31, def: 17, org: 42, speed: 58, days: 150, upkeep: 90, tech: 'panzer1', sup: 1.8, hard: 0.55 },
  geb: { n: 'Gebirgsdivision', abbr: 'Geb', men: 11, eq: { inf: 900, art: 16 }, att: 10, def: 19, org: 64, speed: 30, days: 130, upkeep: 36, tech: 'gebirgstruppen', sup: 0.9, hard: 0 },
  mar: { n: 'Marineinfanteriedivision', abbr: 'Mar', men: 10, eq: { inf: 900, art: 16 }, att: 11, def: 17, org: 62, speed: 30, days: 140, upkeep: 40, tech: 'marineinfanterie', sup: 0.9, hard: 0 },
};
export const SHIP: Record<Ship, { n: string; cost: number; pow: number; hp: number; upkeep: number; speed: number; from: number; res: Partial<Record<Res, number>> }> = {
  DD: { n: 'Zerstörer', cost: 900, pow: 2, hp: 2, upkeep: 1.6, speed: 1, from: 0, res: { eisen: 2 } },
  SS: { n: 'U-Boot', cost: 620, pow: 1.4, hp: 1, upkeep: 1.1, speed: 1, from: 1900, res: { eisen: 2 } },
  CA: { n: 'Kreuzer', cost: 3200, pow: 7, hp: 7, upkeep: 5, speed: 1, from: 0, res: { eisen: 3, metalle: 1 } },
  BB: { n: 'Schlachtschiff', cost: 9000, pow: 22, hp: 26, upkeep: 14, speed: 0.8, from: 0, res: { eisen: 4, metalle: 1 } },
  CV: { n: 'Flugzeugträger', cost: 8500, pow: 27, hp: 14, upkeep: 14, speed: 1, from: 1922, res: { eisen: 4, metalle: 2 } },
  TR: { n: 'Transportschiffe', cost: 90, pow: 0, hp: 0, upkeep: 0.05, speed: 1, from: 0, res: { eisen: 1 } },
};
/** Epochengerechte Bezeichnungen */
export function shipName(t: Ship, y: number): string {
  if (t === 'BB') return y < 1860 ? 'Linienschiff' : y < 1906 ? 'Panzerschiff' : y > 1960 ? 'Großkampfschiff' : 'Schlachtschiff';
  if (t === 'CA') return y < 1875 ? 'Fregatte' : 'Kreuzer';
  if (t === 'DD') return y < 1885 ? 'Korvette' : y < 1905 ? 'Torpedoboot' : 'Zerstörer';
  return SHIP[t].n;
}
export const bbCost = (t: Ship, y: number) => SHIP[t].cost * (y < 1880 ? 0.45 : y < 1910 ? 0.75 : 1);
export const TER: Record<Terrain, { n: string; def: number; att: number; move: number; width: number; col: string }> = {
  ebene: { n: 'Ebene', def: 1, att: 1, move: 1, width: 1, col: '#b9b172' }, wald: { n: 'Wald', def: 1.15, att: .9, move: 1.3, width: .85, col: '#5f7d4a' },
  huegel: { n: 'Hügelland', def: 1.2, att: .87, move: 1.3, width: .85, col: '#9a8d5c' }, gebirge: { n: 'Gebirge', def: 1.45, att: .72, move: 1.8, width: .6, col: '#7a6a5c' },
  wueste: { n: 'Wüste', def: 1, att: .92, move: 1.2, width: 1, col: '#dcc48a' }, dschungel: { n: 'Dschungel', def: 1.3, att: .78, move: 1.9, width: .65, col: '#3f6b43' },
  sumpf: { n: 'Sumpf', def: 1.25, att: .75, move: 2, width: .65, col: '#5e7166' }, tundra: { n: 'Tundra', def: 1.1, att: .8, move: 1.8, width: .7, col: '#c3cbd0' },
  stadt: { n: 'Großstadt', def: 1.35, att: .8, move: 1.1, width: .75, col: '#8c8c93' },
};

export interface Law { n: string; mods: Mods; req?: { ws?: number; war?: boolean; ideo?: Ideo[]; notIdeo?: Ideo[]; tension?: number }; cost: number; x?: number; desc?: string }
export const LAWS: Record<string, { n: string; opts: Law[] }> = {
  wehr: { n: 'Wehrverfassung', opts: [
    { n: 'Entwaffnet', mods: { fabrik: .05, stab: 3 }, x: .008, cost: 100 }, { n: 'Freiwilligenarmee', mods: {}, x: .015, cost: 100 }, { n: 'Eingeschränkte Wehrpflicht', mods: { stab: -1 }, x: .028, cost: 120, req: { ws: 10 } },
    { n: 'Allgemeine Wehrpflicht', mods: { fabrik: -.03, stab: -3 }, x: .05, cost: 150, req: { ws: 25 } }, { n: 'Umfassende Mobilmachung', mods: { fabrik: -.1, stab: -7, bau: -.05 }, x: .09, cost: 150, req: { ws: 50, war: true } },
    { n: 'Volkskrieg', mods: { fabrik: -.25, ruestung: -.1, stab: -14, bau: -.15 }, x: .15, cost: 200, req: { ws: 75, war: true } }] },
  wirt: { n: 'Wirtschaftsordnung', opts: [
    { n: 'Zivilwirtschaft', mods: { ruestung: -.15, bau: -.05, steuern: .05 }, x: .35, cost: 100 }, { n: 'Frühe Aufrüstung', mods: {}, x: .29, cost: 150, req: { ws: 15 } }, { n: 'Teilmobilisierung', mods: { ruestung: .1, bau: .05 }, x: .23, cost: 150, req: { ws: 30 } },
    { n: 'Kriegswirtschaft', mods: { ruestung: .2, bau: .1, steuern: -.03 }, x: .16, cost: 150, req: { ws: 50 } }, { n: 'Totaler Krieg', mods: { ruestung: .3, bau: .1, stab: -5, steuern: -.06 }, x: .1, cost: 200, req: { ws: 75, war: true } }] },
  handel: { n: 'Handelspolitik', opts: [
    { n: 'Freihandel', mods: { fabrik: .08, forschung: .08, handel: .8 }, cost: 150 }, { n: 'Exportförderung', mods: { fabrik: .05, forschung: .04, handel: .5 }, cost: 150 }, { n: 'Begrenzte Ausfuhr', mods: { handel: .25 }, cost: 150 }, { n: 'Autarkie', mods: { handel: .05, rohstoffe: .1, steuern: -.04 }, cost: 150 }] },
  steuer: { n: 'Steuersatz', opts: [
    { n: 'Sehr niedrig', mods: { stab: 6, wachstum: .2 }, x: .08, cost: 50 }, { n: 'Niedrig', mods: { stab: 3, wachstum: .1 }, x: .115, cost: 50 }, { n: 'Mittel', mods: {}, x: .15, cost: 50 }, { n: 'Hoch', mods: { stab: -4, wachstum: -.1 }, x: .2, cost: 50 }, { n: 'Kriegssteuern', mods: { stab: -9, wachstum: -.2 }, x: .27, cost: 75 }] },
  sozial: { n: 'Sozialpolitik', opts: [
    { n: 'Keine Fürsorge', mods: { stab: -4 }, x: 0, cost: 50 }, { n: 'Armenfürsorge', mods: {}, x: .012, cost: 75 }, { n: 'Sozialversicherung', mods: { stab: 5 }, x: .032, cost: 100 }, { n: 'Ausgebauter Sozialstaat', mods: { stab: 10, ws: -3, wachstum: .05 }, x: .065, cost: 150 }] },
  bildung: { n: 'Bildung und Wissenschaft', opts: [
    { n: 'Elementarschulen', mods: { forschung: -.1 }, x: .006, cost: 50 }, { n: 'Schulpflicht', mods: {}, x: .014, cost: 75 }, { n: 'Technische Hochschulen', mods: { forschung: .08 }, x: .024, cost: 100 }, { n: 'Forschungsoffensive', mods: { forschung: .17 }, x: .038, cost: 150 }] },
  recht: { n: 'Bürgerrechte', opts: [
    { n: 'Rechtsstaat und Pressefreiheit', mods: { stab: 5, einfluss: .15, forschung: .03 }, cost: 150, req: { notIdeo: ['faschismus', 'kommunismus'] } }, { n: 'Eingeschränkte Rechte', mods: {}, cost: 100 },
    { n: 'Polizeistaat', mods: { stab: 2, pp: -.05, forschung: -.06, einfluss: -.15, widerstand: .1 }, cost: 100, req: { notIdeo: ['demokratie'] }, desc: 'Willkür und Überwachung erzeugen Angst statt Rückhalt: weniger Forschung, weniger Ansehen, mehr Widerstand.' }] },
  besatzung: { n: 'Besatzungspolitik', opts: [
    { n: 'Zivilverwaltung', mods: { widerstand: -.35 }, x: .2, cost: 75 }, { n: 'Militärverwaltung', mods: {}, x: .36, cost: 75 }, { n: 'Rücksichtslose Ausbeutung', mods: { widerstand: .5, einfluss: -.2 }, x: .55, cost: 75, req: { notIdeo: ['demokratie'] }, desc: 'Kurzfristig mehr Ertrag, aber stark wachsender Widerstand und Ansehensverlust.' }] },
};
export const AUTONOMY = ['Kolonie', 'Protektorat', 'Satellitenstaat', 'Dominion'];
export const VERSION = 1;
export const WS: WarShip[] = ['DD', 'SS', 'CA', 'BB', 'CV'];
