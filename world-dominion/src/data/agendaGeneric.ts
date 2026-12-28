import type { FocusDef } from '../scenarios/types';
/** Allgemeine Agenda für Staaten ohne eigenen Baum; epochengerecht formuliert. */
const A = (y: number): FocusDef[] => {
  const alt = y < 1900, neu = y > 1950;
  return [
    { id: 'g_reform', n: 'Verwaltung erneuern', d: 60, x: 2, y: 0, txt: 'Eine schlanke, verlässliche Verwaltung ist die Grundlage aller weiteren Vorhaben.', fx: 'pp 80|stab 4' },
    { id: 'g_bahn', n: alt ? 'Eisenbahnbau' : neu ? 'Autobahnen und Häfen' : 'Verkehrswege ausbauen', d: 70, x: 0, y: 1, req: ['g_reform'], txt: 'Bessere Verbindungen tragen Handel, Truppen und Nachschub.', fx: 'infra 4' },
    { id: 'g_industrie', n: alt ? 'Manufakturen fördern' : 'Industrieprogramm', d: 70, x: 1, y: 2, req: ['g_bahn'], txt: 'Der Staat übernimmt Bürgschaften für neue Werke.', fx: 'civ 2' },
    { id: 'g_industrie2', n: neu ? 'Technologieparks' : 'Schwerindustrie', d: 70, x: 0, y: 3, req: ['g_industrie'], txt: 'Kohle, Stahl und Maschinenbau als Rückgrat des Landes.', fx: neu ? 'civ 2|uni 1' : 'civ 1|mil 1' },
    { id: 'g_ruestung', n: 'Eigene Rüstungswerke', d: 70, x: 1, y: 4, req: ['g_industrie'], txt: 'Wer Waffen kaufen muss, ist erpressbar.', fx: 'mil 2' },
    { id: 'g_schule', n: 'Bildungsoffensive', d: 70, x: 2, y: 2, req: ['g_reform'], txt: 'Schulen, Hochschulen, Labore.', fx: 'slots 1|bonus 30' },
    { id: 'g_heer', n: 'Heeresreform', d: 60, x: 3, y: 1, req: ['g_reform'], txt: 'Neue Vorschriften, neue Offiziere, neue Ausbildung.', fx: 'mod Heeresreform 1095 org=.05,ausbildung=.1' },
    { id: 'g_grenze', n: 'Grenzschutz verstärken', d: 60, x: 3, y: 2, req: ['g_heer'], ex: ['g_flotte'], txt: 'Bunker, Minen, Bereitschaft.', fx: 'fort 4|ws 4' },
    { id: 'g_flotte', n: 'Küste und Handelswege', d: 60, x: 4, y: 2, req: ['g_heer'], ex: ['g_grenze'], txt: 'Das Meer verbindet, wenn man es schützt.', fx: 'dock 1|conv 15' },
    { id: 'g_neutral', n: 'Politik der Neutralität', d: 70, x: 5, y: 1, req: ['g_reform'], ex: ['g_buendnis'], txt: 'Wir halten uns aus den Händeln der Großen heraus.', fx: 'stab 8|ws -5|relall 6' },
    { id: 'g_buendnis', n: 'Anlehnung an eine Großmacht', d: 70, x: 6, y: 1, req: ['g_reform'], ex: ['g_neutral'], txt: 'Allein sind wir zu klein. Wir suchen Partner.', fx: 'ws 8|pp 60' },
    { id: 'g_sozial', n: 'Sozialer Ausgleich', d: 60, x: 5, y: 2, any: ['g_neutral', 'g_buendnis'], txt: 'Kranken- und Altersversorgung stärken den Zusammenhalt.', fx: 'stab 6|mod Sozialer_Friede 1460 wachstum=.1' },
    { id: 'g_mobil', n: 'Wehrhafte Nation', d: 60, x: 6, y: 2, any: ['g_neutral', 'g_buendnis'], txt: 'Reservisten, Vorräte, Pläne für den Ernstfall.', fx: 'ws 8|mp 60|equip inf 1500' },
    { id: 'g_ziel', n: 'Platz unter den Nationen', d: 80, x: 4, y: 4, any: ['g_sozial', 'g_mobil'], req: ['g_industrie'], txt: 'Unser Land hat sich seinen Platz erarbeitet.', fx: 'pp 120|civ 1|stab 4' },
  ];
};
const cache: Record<number, FocusDef[]> = {};
export function genericAgenda(y: number) { const k = y < 1900 ? 0 : y < 1951 ? 1 : 2; return cache[k] ??= A(y); }
