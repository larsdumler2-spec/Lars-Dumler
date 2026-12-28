# World Dominion – History Rewritten

*Schreibe die Geschichte der Welt neu.*

Ein historisches Grand-Strategy-Spiel für den Browser: Du führst einen Staat durch Politik, Wirtschaft, Diplomatie und Krieg, während Computergegner alle übrigen Staaten lenken. Das Spiel läuft vollständig auf deinem Rechner. Es braucht keinen Server, kein Konto und keine kostenpflichtigen Dienste.

## Starten

Du brauchst [Node.js](https://nodejs.org) ab Version 22.

```bash
cd world-dominion
npm install
npm run dev
```

Danach die angezeigte Adresse öffnen (meist `http://localhost:5173`).

Zum Weitergeben baust du eine fertige Fassung. Sie liegt anschließend in `dist/` und läuft auf jedem einfachen Webspace, auch in einem Unterordner:

```bash
npm run build
npm run preview
```

`dist/index.html` direkt per Doppelklick zu öffnen funktioniert nicht, weil Browser Spielmodule aus lokalen Dateien blockieren.

**Einstieg:** Im Hauptmenü auf „Tutorial“ gehen. Dort gibt es drei Dinge:

- **Einweisung:** elf Schritte durch eine echte Partie mit der Türkei im Jahr 1936.
- **Feldzug:** ein ganzer Krieg in 17 Schritten (Preußen gegen die Hessischen Staaten, 1860), vom Kriegsgrund über Mobilmachung, Aufmarsch und Angriff bis zum Friedensvertrag.
- **Kriegshandbuch:** dieselben Regeln zum Nachschlagen, im Spiel jederzeit mit der Taste `?`.

## Bedienung

| Eingabe | Wirkung |
| --- | --- |
| Mausrad, zwei Finger, `+` `-` | stufenlos zoomen |
| Ziehen, Pfeiltasten | Karte verschieben |
| Linksklick | Provinz, Armee oder Flotte auswählen |
| Umschalt + Ziehen | mehrere Armeen mit einem Rahmen auswählen |
| Rechtsklick | ausgewählte Verbände marschieren lassen oder angreifen |
| Leertaste, `1`–`5` | Pause, Geschwindigkeit |
| `F1`–`F9` | Ressorts: Agenda, Politik, Wirtschaft, Rüstung, Forschung, Diplomatie, Heer, Marine & Luft, Chronik |
| `H` | zur Hauptstadt |
| `/`, `?` | Suche, Kriegshandbuch |
| `Strg` + `S` | Schnellspeicherung |
| `Esc` | schließen, Spielmenü |

Auf Touchgeräten ersetzt der Knopf „Marschieren“ den Rechtsklick.

## Stand der Szenarien

| Szenario | Stand |
| --- | --- |
| **1936** | **vollständig ausgearbeitet**: 13 Staaten mit eigenem Agendabaum (165 Agendapunkte), Ereignisketten mit historischen und abweichenden Entscheidungen |
| 1815, 1860, 1871, 1900, 1914, 1919, 1933, 1939, 1945, 1962, 1990 | Grundversion: eigene Grenzen, Staaten, Bündnisse, Kriege und wichtige Ereignisse, aber allgemeine statt landeseigener Agenden |
| 2027 | Grundversion, **ausdrücklich fiktiv**: erfundene Personen und Ereignisse, keine Vorhersage |
| Sandbox | Szenario-Editor: Startjahr, Grenzen, Staaten, Bündnisse und Kriege frei festlegen, als Datei sichern und laden |

Derselbe Vermerk steht im Spiel in der Szenarioauswahl.

Jede Partie lässt sich **historisch** (Computergegner folgen dem tatsächlichen Verlauf, solange die Umstände es zulassen) oder **dynamisch** (Computergegner entscheiden frei) spielen. Auch die historische Einstellung ist kein Film: Kriege werden ausgefochten und können anders ausgehen als in Wirklichkeit.

## Aufbau

Die Spiel-Engine kennt weder Browser noch Oberfläche. Ein Spielstand ist ein reines JSON-Objekt, `tick(zustand)` rechnet genau einen Tag weiter. Bei gleichem Startwert verläuft eine Partie immer gleich.

| Bereich | Ort |
| --- | --- |
| Spiel-Engine | `src/engine/` – `sim.ts` (Tagesablauf), `types.ts` (Datenmodell), `create.ts` (Partie anlegen) |
| Weltkarte | `src/map/` (Darstellung), `src/engine/world.ts` (Nachbarschaft, Seewege), `src/ui/mapmodes.ts` (Kartenmodi), `src/map/terrain.ts` (Geländekacheln, WebGL-Mischung mit Canvas-Ersatzweg), `src/ui/figuren.ts` (Truppenfiguren) |
| Historische Szenarien | `src/scenarios/` – `s1936/` (Hauptszenario), `early.ts`, `wars.ts`, `late.ts`, `custom.ts` (eigene Szenarien) |
| Hauptstädte nach Jahr | `src/data/capitals.ts` |
| Länder | `src/data/countries.ts`, `src/data/spirits.ts` (Merkmale) |
| Provinzen | `src/data/generated/world.json`, erzeugt aus `tools/map/` |
| Bundesländer und Regionen | `src/data/regionen.ts` (historische Gliederung nach Jahr), `src/data/generated/regionen.json` (heutige Einheiten) |
| Wirtschaft | `src/engine/economy.ts` |
| Diplomatie | `src/engine/diplomacy.ts` |
| Militär | `src/engine/military.ts` (Heer), `src/engine/navy.ts` (Marine, Luftwaffe) |
| Forschung | `src/data/techs.ts`, `src/engine/politics.ts` |
| Politik | `src/engine/politics.ts`, `src/data/rules.ts` (Gesetze) |
| KI | `src/engine/ai.ts` |
| Ereignisse | `src/scenarios/*/events.ts`, `src/data/genericContent.ts`, `src/engine/effects.ts` (Wirkungen und Bedingungen) |
| Benutzeroberfläche | `src/ui/` |
| Klang | `src/ui/audio.ts` (Klangerzeugung), `src/ui/klang.ts` (welcher Vorgang klingt wie) |
| Tutorial, Handbuch | `src/ui/game/tutorial.tsx`, `src/ui/handbuch.tsx` |
| Speicherstände | `src/save/` – Spielstände in IndexedDB, Einstellungen im LocalStorage |
| Lokalisierung | `src/i18n/` (Menüs und Oberfläche; Szenariotexte stehen bei den Szenarien) |
| Automatisierte Tests | `tests/` |

### Inhalte ergänzen

Ereignisse, Agendapunkte und Entscheidungen beschreiben ihre Wirkung in einer kurzen Textsprache. Neue Inhalte brauchen deshalb keine Änderung an der Engine:

```ts
{ id: 'beispiel', tag: 'POL', from: '1937-05-01', when: 'peace|exists CZE', title: '…', text: '…',
  opts: [{ n: 'Bündnis anbieten', hist: true, fx: 'rel CZE 30|pp -20|@CZE stab 5' }] }
```

`|` trennt mehrere Wirkungen, `@TAG` richtet eine Wirkung an einen anderen Staat, `_` steht für ein Leerzeichen. Alle Befehle stehen in `src/engine/effects.ts`. Die Tests melden unbekannte Befehle, Staaten und Provinzen.

## Tests

```bash
npm run typecheck   # Typprüfung
npm test            # Engine und alle Szenarien
npm run build && npm run test:e2e   # Bedienung im echten Browser
```

- `simulation`, `krieg`, `wirtschaft`, `politik`, `editor`: Regeln der Engine, unter anderem gleicher Verlauf bei gleichem Startwert, Fortsetzen nach dem Laden, Feldzug bis zur Friedenskonferenz.
- `szenarien`: prüft jedes Szenario auf vollständige Grenzen, gültige Verweise und 60 lauffähige Spieltage.
- `grenzen`, `regionen`, `hauptstaedte`: Stichproben historischer Grenzen und Hauptstädte je Szenario (etwa Königsberg, Kattowitz, Sankt Petersburg), Umrechnung alter Spielstände, vollständige Gliederung in Regionen.
- `e2e/smoke.mjs`: bedient das gebaute Spiel in Chromium (Menü, Einweisung, Feldzug-Tutorial, Regionen, Klangprobe, Krieg und Frieden, Speichern und Laden, Kartenmodi, Editor, Handyansicht). Dafür muss [Playwright](https://playwright.dev) verfügbar sein; es gehört bewusst nicht zu den Abhängigkeiten: `npm install --no-save playwright && npx playwright install chromium`.

## Kartendaten

**Quellen:**

- [Natural Earth](https://www.naturalearthdata.com) in den Maßstäben 1:10 Mio. und 1:50 Mio. (gemeinfrei): Küsten, Flüsse, Seen, Städte, heutige Verwaltungseinheiten, Bodenbedeckung.
- [Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) (Mapzen/Tilezen), Zoomstufe 6: Höhen und Meerestiefen. GMTED2010 terrain data courtesy of the U.S. Geological Survey; ETOPO1 global terrain data: U.S. National Oceanic and Atmospheric Administration.

**Verarbeitung** (`tools/map/`, Projektion nach Miller):

1. `1_provinces.py` fasst Verwaltungseinheiten zu 1033 eigenen Spielprovinzen zusammen oder teilt sie, wo historische Grenzen quer verlaufen. Die Zuordnung steht lesbar in `provinces.txt`.
2. `2_topology.sh` bildet gemeinsame Grenzlinien und vereinfacht sie (mapshaper).
3. `3_world.py` leitet Nachbarschaften, Gelände, Häfen, Flussübergänge und 137 Seegebiete ab.
4. `4_textures.py` rechnet aus Höhen, Tiefen und Bodenbedeckung das Gelände: eine Weltübersicht und 26 Kacheln für die Nahansicht.
5. `5_regionen.py` ordnet jeder Provinz ihr heutiges Bundesland, ihren Bundesstaat oder ihre Region zu.

Neue Provinzen werden immer hinten angehängt, damit alte Spielstände lesbar bleiben.

Die fertigen Dateien liegen im Repository. Die Werkzeuge brauchst du nur, wenn du die Karte selbst ändern willst; dann die Natural-Earth-Archive nach `tools/map/.cache/ne` entpacken (oder `NE_DIR` setzen) und die Höhenkacheln über `DEM_DIR` angeben.

### Vereinfachungen

- Heutige Staatsgrenzen werden nicht übernommen. Jedes Szenario ordnet die Provinzen seinem Startdatum entsprechend zu. Weil eine Provinz die kleinste Einheit ist, weichen Grenzverläufe im Detail ab.
- Viele Provinzkanten folgen heutigen Verwaltungsgrenzen, auch wo die damalige Grenze einige Kilometer daneben lag.
- Bundesländer und Regionen richten sich nach dem Startjahr. Für Deutschland, Österreich-Ungarn, Russland, die Sowjetunion und viele weitere Staaten gibt es historische Gliederungen, sonst gilt die heutige. Wo eine Provinz mehrere kleine Einheiten umfasst (etwa Schweizer Kantone), nennt die Seitentafel sie einzeln.
- Sehr kleine Gebiete (etwa Vatikan, Liechtenstein, Zara, Pondicherry) gehören zur umgebenden Provinz. Vor 1871 sind viele deutsche Kleinstaaten zu größeren Einheiten zusammengefasst.
- Ändert sich im Spiel die Kontrolle, zeigt die Karte Besitz und Besatzung getrennt.

### Historische Unsicherheiten

- **Umstrittene oder nur beanspruchte Gebiete:** Die Karte zeigt die angenommene tatsächliche Kontrolle, keine völkerrechtliche Anerkennung. Das betrifft vor allem den Westen Nordamerikas 1815, Innerasien, die Sahara, die Fronten des Russischen und des Chinesischen Bürgerkriegs sowie heutige Konflikte.
- **Koloniale Grenzen** im Inneren Afrikas waren bis etwa 1900 oft Ansprüche auf Papier. Unabhängige afrikanische und indigene Gemeinwesen sind nur teilweise abgebildet.
- **Zahlen** zu Wirtschaft, Fabriken, Divisionen und Bevölkerung sind Spielwerte. Sie orientieren sich an historischen Größenordnungen, sind aber keine statistische Quelle.

Besonderheiten einzelner Szenarien stehen im Spiel unter „Vereinfachungen und Unsicherheiten“.

## Umgang mit der Geschichte

Das Spiel stellt Diktaturen, Verfolgung, Kolonialgewalt und Völkermord als das dar, was sie waren. Verbrechen werden in Ereignissen benannt und eingeordnet. An einigen Stellen entscheidest du, ob eine Regierung sie fortsetzt oder beendet, etwa beim Großen Terror. Fortsetzen schadet dem Land; keine Spielmechanik belohnt Verfolgung oder Massenmord. Wer eine Diktatur führt, spielt mit deren Folgen: innerem Druck, Widerstand in besetzten Gebieten, Ablehnung im Ausland.

## Lizenzen der Bausteine

Natural Earth: gemeinfrei. Terrain Tiles: Quellenangabe siehe „Kartendaten“. Alegreya, Alegreya Sans und Alegreya SC: SIL Open Font License. React, Vite, Vitest: MIT. TypeScript: Apache 2.0. Lucide-Symbole: ISC. Klänge werden im Browser erzeugt; es sind keine fremden Musik- oder Tondateien enthalten.
