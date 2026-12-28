import type { Ideo, Tag, DivType, WarShip } from '../engine/types';
export interface FocusDef { id: string; n: string; d: number; x: number; y: number; req?: string[]; any?: string[]; ex?: string[]; if?: string; txt: string; fx: string; h?: number; hd?: string }
export interface EventOpt { n: string; fx: string; ai?: number; hist?: boolean; if?: string }
export interface EventDef { id: string; tag?: Tag; from?: string; to?: string; when?: string; mtth?: number; title: string; text: string; opts: EventOpt[]; news?: string; call?: boolean; sober?: boolean; w?: number }
export interface DecisionDef { id: string; n: string; txt: string; cost: number; tag?: Tag; show?: string; req?: string; fx: string; cd?: number; once?: boolean; ai?: string }
export interface CDef {
  tag: Tag; ideo: Ideo; gov?: string; leader?: string; name?: string; adj?: string; flag?: string; color?: string; cap?: string;
  stab?: number; ws?: number; f?: [number, number, number];   // Fabriken zivil/Rüstung/Werft
  div?: Partial<Record<DivType, number>>; navy?: Partial<Record<WarShip, number>>; air?: [number, number]; tr?: number; pop?: Partial<Record<Ideo, number>>;
  laws?: Record<string, number>; spirits?: string[]; slots?: number; tech?: number; extra?: string; pp?: number; money?: number; over?: Tag; auto?: number; q?: number; exp?: number; blurb?: string; nukes?: number; gdp?: number; at?: string;
}
export interface ScenarioDef {
  id: string; year: number; start: string; end: string; title: string; sub: string; text: string; points: string[]; status: 'voll' | 'grund' | 'editor'; fict?: string;
  owners: string; cores?: string; ctrl?: string; c: CDef[]; factions?: { n: string; m: Tag[]; color?: string }[]; wars?: { n: string; att: Tag[]; def: Tag[] }[];
  pacts?: ['nap' | 'garantie' | 'durchmarsch' | 'embargo', Tag, Tag, number?][]; rel?: [Tag, Tag, number][]; tension: number; agenda?: Record<Tag, FocusDef[]>; events?: EventDef[]; decisions?: DecisionDef[]; picks: Tag[]; forts?: string; factory?: string; notes?: string; latent?: Tag[];
}
