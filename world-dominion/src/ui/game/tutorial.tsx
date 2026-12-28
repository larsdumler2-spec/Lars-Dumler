/** Geführte Einweisung: Jeder Schritt wird durch eine echte Handlung im Spiel abgeschlossen. */
import { useEffect } from 'react';
import { app } from '../store';
import { Btn } from '../kit';
import { C } from '../../engine/core';
import { setSetting } from '../../save/settings';
interface St { t: string; x: string; ok?: () => boolean; hint?: string }
let d0 = 0;
export const STEPS: St[] = [
  { t: 'Willkommen im Amt', x: 'Du regierst ab heute die Türkei des Jahres 1936: klein genug für den Einstieg, wichtig genug für die Weltpolitik. Ziehe die Karte mit gedrückter Maustaste oder dem Finger, zoome mit dem Mausrad oder zwei Fingern.' },
  { t: 'Provinzen lesen', x: 'Klicke eine deiner Provinzen an. Rechts erscheinen Einwohner, Ausbau, Vorkommen und Truppen.', ok: () => app.tasks.has('provinz') },
  { t: 'Eine Agenda beschließen', x: 'Die Nationale Agenda ist dein politisches Programm. Öffne links „Agenda“, wähle ein freies Vorhaben und beginne es.', ok: () => !!C(app.s!, app.s!.player).cur },
  { t: 'Bauen', x: 'Öffne „Wirtschaft“, wähle ein Gebäude und klicke dafür eine eigene Provinz auf der Karte an. Freie Zivilfabriken arbeiten die Liste von oben nach unten ab.', ok: () => app.tasks.has('bau') },
  { t: 'Forschen', x: 'Unter „Forschung“ vergibst du Aufträge an deine Forschungsgruppen. Wähle eine Technik, die etwa ins aktuelle Jahr passt.', ok: () => app.tasks.has('forschung') },
  { t: 'Rüsten', x: 'Unter „Rüstung“ verteilst du Fabriken auf Waffen. Verändere eine Fertigungslinie mit Plus oder Minus.', ok: () => app.tasks.has('ruestung') },
  { t: 'Divisionen ausheben', x: 'Öffne „Heer → Aushebung“ und beginne die Ausbildung einer Division.', ok: () => app.tasks.has('aushebung') },
  { t: 'Truppen führen', x: 'Klicke ein goldenes Verbandszeichen an und schicke es mit Rechtsklick in eine andere eigene Provinz. Auf dem Touchscreen: „Marschieren“, dann Ziel antippen.', ok: () => app.tasks.has('marsch') },
  { t: 'Die Zeit läuft', x: 'Drücke die Leertaste oder den Knopf oben rechts und lass einen Monat vergehen. Bei wichtigen Entscheidungen hält das Spiel von selbst an.', ok: () => app.s!.day - d0 >= 30, hint: 'Schneller geht es mit den Stufen 3 bis 5.' },
  { t: 'Krieg führen', x: 'Für einen Krieg brauchst du einen Kriegsgrund (rechte Seitentafel eines Staates). Im Krieg kannst du jede Division selbst lenken oder unter „Heer“ eine Armee „selbstständig führen“ lassen. Achte auf Nachschub, Gelände und Kräfteverhältnis.' },
  { t: 'Du bist bereit', x: 'Probiere die Kartenmodi unten links aus, lies die Chronik und behalte die Weltspannung im Blick. Die Partie läuft normal weiter, du kannst sie jederzeit speichern.' },
];
export function Tutor() {
  const i = app.tut; const st = i >= 0 ? STEPS[i] : null; useEffect(() => { if (st) d0 = app.s!.day; }, [i]); if (!st || !app.s || app.blocking()) return null; const done = st.ok ? st.ok() : true; const last = i === STEPS.length - 1;
  return <aside className="tutor" aria-live="polite"><small>Einweisung {i + 1} von {STEPS.length}</small><h3>{st.t}</h3><p>{st.x}</p>{st.hint && <p className="muted">{st.hint}</p>}<div className="mbtn"><Btn on={() => { app.tut = -1; app.bump(); }}>Beenden</Btn><Btn k="pri" dis={!done ? 'Führe zuerst den beschriebenen Schritt aus.' : null} on={() => { app.tut = last ? -1 : i + 1; if (last) setSetting('tutorialDone', true); app.bump(); }}>{last ? 'Weiterspielen' : 'Weiter'}</Btn></div></aside>;
}
