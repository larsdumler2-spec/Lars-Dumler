import { bootAudio } from './audio';
import { useEffect } from 'react';
import { app, useApp } from './store';
import { Menu, Tutorial } from './screens/Menu';
import { Pick, Scenarios } from './screens/Setup';
import { Countries, Credits, Saves, Settings, Stats, applySettings } from './screens/Misc';
import { Editor } from './screens/Editor';
import { Game } from './game/Game';
import { ConfirmBox } from './game/modals';
import { Tips } from './kit';
const S = { menu: Menu, neu: Pick, szenarien: Scenarios, spielstaende: Saves, editor: Editor, laender: Countries, statistik: Stats, einstellungen: Settings, mitwirkende: Credits, spiel: Game, tutorial: Tutorial } as const;
export function App() {
  useApp(); useEffect(() => { applySettings(); bootAudio(); void app.boot(); }, []);
  if (app.screen === 'laden') return <main className="boot"><h1>World Dominion</h1>{app.error ? <p className="err">{app.error}</p> : <><p>{app.loadText} …</p><span className="bootbar"><i /></span></>}</main>;
  const X = S[app.screen as keyof typeof S]; return <><X key={app.screen} />{app.confirm && app.screen !== 'spiel' && <ConfirmBox />}<Tips /></>;
}
