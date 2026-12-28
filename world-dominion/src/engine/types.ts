/** Zentrale Datentypen. Der gesamte Spielzustand ist reines JSON und damit direkt speicherbar. */
export type Tag = string;
export type Ideo = 'demokratie' | 'autoritaer' | 'faschismus' | 'kommunismus' | 'monarchie';
export const IDEOS: Ideo[] = ['demokratie', 'autoritaer', 'faschismus', 'kommunismus', 'monarchie'];
export type Res = 'kohle' | 'eisen' | 'oel' | 'kautschuk' | 'metalle' | 'nahrung';
export const RES: Res[] = ['kohle', 'eisen', 'oel', 'kautschuk', 'metalle', 'nahrung'];
export type Equip = 'inf' | 'art' | 'mot' | 'pz' | 'jag' | 'bmb';
export const EQUIPS: Equip[] = ['inf', 'art', 'mot', 'pz', 'jag', 'bmb'];
export type Ship = 'DD' | 'SS' | 'CA' | 'BB' | 'CV' | 'TR';
export const SHIPS: Ship[] = ['DD', 'SS', 'CA', 'BB', 'CV', 'TR'];
export type WarShip = Exclude<Ship, 'TR'>;
export const WARSHIPS: WarShip[] = ['DD', 'SS', 'CA', 'BB', 'CV'];
export type DivType = 'inf' | 'gar' | 'kav' | 'mot' | 'pz' | 'geb' | 'mar';
export const DIVS: DivType[] = ['inf', 'gar', 'kav', 'mot', 'pz', 'geb', 'mar'];
export type Building = 'civ' | 'mil' | 'dock' | 'infra' | 'fort' | 'hafen' | 'synth' | 'mine' | 'uni';
export const BUILDINGS: Building[] = ['civ', 'mil', 'dock', 'infra', 'fort', 'hafen', 'synth', 'mine', 'uni'];
export type Terrain = 'ebene' | 'wald' | 'huegel' | 'gebirge' | 'wueste' | 'dschungel' | 'sumpf' | 'tundra' | 'stadt';
export const TERRAINS: Terrain[] = ['ebene', 'wald', 'huegel', 'gebirge', 'wueste', 'dschungel', 'sumpf', 'tundra', 'stadt'];

export type ModKey =
  | 'fabrik' | 'ruestung' | 'werft' | 'bau' | 'forschung' | 'steuern' | 'rohstoffe' | 'nahrung' | 'konsum'
  | 'stab' | 'ws' | 'pp' | 'rekruten' | 'angriff' | 'abwehr' | 'org' | 'tempo' | 'durchbruch' | 'versorgung'
  | 'infq' | 'artq' | 'pzq' | 'jagq' | 'bmbq' | 'marine' | 'uboot' | 'luft' | 'ausbildung' | 'widerstand' | 'wachstum' | 'handel' | 'einfluss' | 'landung' | 'kern' | 'zaeh';
export type Mods = Partial<Record<ModKey, number>>;

export interface Province {
  o: Tag; c: Tag;                      // Eigentümer / Kontrolle
  pop: number;                         // Tausend Einwohner
  civ: number; mil: number; dock: number; infra: number; fort: number; hafen: number; synth: number; mine: number; uni: number;
  res: number[];                       // je Res
  cores: Tag[];
  wid: number;                         // Widerstand 0-100
  dmg: number;                         // Zerstörung 0-1 (Kämpfe, Bomben)
  vp: number;
}
export interface Division {
  id: number; o: Tag; t: DivType; p: number;
  path: number[];                      // Zielprovinzen; negativ: -(Provinz+1) = Seeweg dorthin
  prog: number;                        // Fortschritt zum nächsten Schritt 0-1
  org: number; str: number; exp: number; sup: number;
  army: number;                        // 0 = keiner Armee zugeteilt
  st?: number;                         // 1 = dauerhaft im Ausland stationiert
  sea?: number;                        // verbleibende Tage auf See
  ret?: boolean;                       // Rückzug
  dug: number;                         // Eingrabung 0-1
  n?: string;
}
export type Stance = 'halten' | 'ausgewogen' | 'angriff';
export interface Army { id: number; o: Tag; name: string; gen: string; skill: number; front: Tag | null; stance: Stance; auto: boolean }
export type Mission = 'hafen' | 'patrouille' | 'handelskrieg' | 'geleit';
export interface Fleet { id: number; o: Tag; name: string; ships: Record<WarShip, number>; hp: number; zone: number; home: number; mission: Mission; path: number[]; prog: number }
export type AirMission = 'reserve' | 'luftherrschaft' | 'bodenziel' | 'strategisch';
export interface Wing { id: number; o: Tag; t: 'jag' | 'bmb'; n: number; region: number; mission: AirMission }

export interface Research { tech: string; prog: number }
export interface Line { eq: Equip; f: number; eff: number }
export interface DockLine { ship: Ship; f: number; prog: number }
export interface BuildJob { b: Building; p: number; prog: number }
export interface TrainJob { t: DivType; prog: number; p: number }
export interface TimedMod { id: string; name: string; mods: Mods; until: number }
export interface WarGoal { target: Tag; days: number; ready: boolean; until: number }

export interface Country {
  tag: Tag; name: string; adj: string; color: string; flag: string;
  ideo: Ideo; gov: string; leader: string; cap: number; startIdeo: Ideo;
  pop: Record<Ideo, number>;
  stab: number; ws: number; pp: number; money: number;
  gdppc: number;                       // GK$ 1990 je Kopf, Grundlage des BIP
  laws: Record<string, number>;
  spirits: string[]; timed: TimedMod[];
  techs: Record<string, 1>; research: (Research | null)[]; focusSlots: number;
  agenda: string[]; cur: { id: string; left: number } | null;
  stock: Record<Equip, number>; tr: number;
  lines: Line[]; docks: DockLine[]; build: BuildJob[]; train: TrainJob[];
  mp: number;                          // verfügbare Wehrfähige (Tausend)
  overlord: Tag | null; autonomy: number; // 0 Kolonie … 3 Dominion
  rel: Record<Tag, number>;
  goals: WarGoal[];
  flags: Record<string, number>;
  cap0: boolean;                       // kapituliert (Exilregierung)
  autoTrade: boolean; autoBuild?: boolean; autoProd?: boolean; autoResearch?: boolean; autoAir?: boolean; autoNavy?: boolean;
  nukes: number; nukeProg: number;
  elections: number;                   // Tag der nächsten Wahl, 0 = keine
  // abgeleitete Werte (monatlich/wöchentlich neu berechnet)
  d: Derived;
}
export interface Derived {
  gdp: number; civ: number; mil: number; dock: number; civFree: number; popM: number; mpMax: number;
  income: Record<string, number>; expense: Record<string, number>; balance: number;
  prod: number[]; need: number[]; imp: number[]; exp: number[]; sat: number[];
  convoyNeed: number; convoyEff: number; vp: number; vpHeld: number; mods: Mods; divs: number; occ: number;
}
export interface Deal { from: Tag; to: Tag; r: number; amt: number; manual?: boolean; eff: number }
export interface Faction { id: string; name: string; leader: Tag; members: Tag[]; color: string; ideo: Ideo | null }
export interface War {
  id: number; name: string; start: number; att: Tag[]; def: Tag[];
  score: Record<Tag, number>; loss: Record<Tag, number>;
}
export type PactType = 'nap' | 'garantie' | 'durchmarsch' | 'embargo';
export interface Pact { t: PactType; a: Tag; b: Tag; until: number }
export interface Popup {
  id: number; kind: 'event' | 'news' | 'diplo' | 'info';
  ev?: string; tag: Tag; title: string; text: string; options: string[]; day: number; img?: string;
  diplo?: { type: string; from: Tag; data?: unknown }; hist?: boolean;
}
export interface Peace {
  id: number; war: string; winners: Tag[]; losers: Tag[]; points: Record<Tag, number>;
  order: Tag[]; turn: number; taken: Record<number, Tag>; actions: { by: Tag; type: 'puppet' | 'regime' | 'reparation' | 'entmilitarisiert' | 'frei'; target: Tag; k?: number }[];
}
export interface ChronicleEntry { day: number; text: string; type: 'krieg' | 'frieden' | 'politik' | 'diplomatie' | 'ereignis' | 'abweichung' | 'forschung'; tags: Tag[]; imp: number }
export interface BattleInfo { p: number; a: Tag; d: Tag; r: number; days: number; an: number; dn: number }
export interface GameState {
  v: number; scenario: string; day: number; start: number; end: number; seed: number;
  player: Tag; historical: boolean; difficulty: number; custom?: unknown;
  prov: Province[]; countries: Record<Tag, Country>;
  divs: Record<number, Division>; armies: Record<number, Army>; fleets: Record<number, Fleet>; wings: Record<number, Wing>;
  factions: Record<string, Faction>; wars: War[]; pacts: Pact[]; deals: Deal[];
  tension: number; diverge: number; esk: number;
  fired: Record<string, number>; sched: { ev: string; tag: Tag; day: number }[]; popups: Popup[]; peace: Peace | null;
  log: ChronicleEntry[]; battles: Record<number, BattleInfo>;
  hist: { day: number; v: Record<Tag, number[]> }[];  // Zeitreihen: BIP, Industrie, Divisionen, Provinzen
  nextId: number; over: string | null; stats: { warsWon: number; provWon: number; days: number };
}
export interface Game { s: GameState }
