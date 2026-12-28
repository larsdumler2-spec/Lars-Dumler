/** Statische Weltdaten: Provinzen, Seezonen, Nachbarschaften, Operationsgebiete. */
import { provNames } from '../data/provNames';
import { TERRAINS, type Terrain } from './types';

export interface RawWorld {
  w: number; h: number; lon0: number; arcs: number[][];
  prov: { k: string; n: string; c: [number, number]; t: number; km: number; a: number[]; s: number[]; p: number; w: number; g: number[][][] }[];
  zones: { n: string; c: [number, number]; a: number[]; g: number[][] }[];
  canals: [number, number, number, string][]; straits: [number, number][];
  cities: [string, number, number, number, number, number, number, string?][];
  rivers: [number, string, number[]][]; lakes: [number, string, number[]][]; labels: [string, number, number, number, string][];
}
export interface PStatic { i: number; key: string; iso: string; name: string; x: number; y: number; t: Terrain; km: number; adj: number[]; sea: number[]; port: number; w: number; lat: number; lon: number; region: number }

export const REGIONS = ['Mitteleuropa', 'Westeuropa', 'Britische Inseln', 'Skandinavien', 'Iberische Halbinsel', 'Italien', 'Balkan', 'Ostmitteleuropa', 'Ukraine', 'Westrussland', 'Wolga-Ural', 'Sibirien', 'Fernost', 'Kaukasus', 'Kleinasien', 'Levante und Arabien', 'Persien', 'Zentralasien', 'Indien', 'Hinterindien', 'Malaiischer Archipel', 'Südchina', 'Nordchina', 'Mandschurei', 'Japan', 'Australien', 'Pazifik', 'Nordafrika', 'Niltal', 'Westafrika', 'Zentralafrika', 'Ostafrika', 'Südafrika', 'USA – Osten', 'USA – Westen', 'Kanada und Arktis', 'Mittelamerika', 'Nördliches Südamerika', 'Südliches Südamerika'];
const RMAP: Record<string, number> = {};
const put = (r: number, isos: string) => isos.split(' ').forEach(i => { RMAP[i] = r; });
put(0, 'DEU CZE AUT CHE'); put(1, 'FRA BEL NLD LUX'); put(2, 'GBR IRL'); put(3, 'NOR SWE FIN DNK ISL FRO'); put(4, 'ESP PRT GIB'); put(5, 'ITA MLT');
put(6, 'SVN HRV BIH SRB KOS MNE MKD ALB GRC BGR ROU MDA HUN'); put(7, 'POL SVK LTU LVA EST BLR'); put(8, 'UKR'); put(13, 'GEO ARM AZE'); put(14, 'TUR CYP');
put(15, 'SYR LBN ISR PSX JOR IRQ KWT SAU YEM OMN ARE QAT BHR'); put(16, 'IRN AFG'); put(17, 'KAZ UZB TKM KGZ TJK'); put(18, 'IND PAK BGD LKA MDV NPL BTN IOT');
put(19, 'MMR THA LAO KHM VNM MYS SGP'); put(20, 'IDN BRN TLS PHL PNG'); put(24, 'JPN'); put(23, 'KOR PRK'); put(25, 'AUS NZL'); put(26, 'SLB FJI NCL VUT WSM TON PYF KIR GUM MNP FSM PLW MHL NRU UMI');
put(27, 'MAR DZA TUN LBY'); put(28, 'EGY SDN'); put(29, 'MRT SEN GMB GNB GIN SLE LBR CIV GHA TGO BEN BFA MLI NER NGA CPV'); put(30, 'CMR GNQ STP GAB COG CAF TCD COD SDS RWA BDI');
put(31, 'ERI DJI ETH SOM SOL KEN UGA TZA SYC'); put(32, 'AGO ZMB MWI ZWE MOZ BWA NAM ZAF LSO SWZ MDG COM MUS'); put(35, 'CAN GRL SPM BMU'); put(36, 'MEX GTM BLZ HND SLV NIC CRI PAN CUB JAM HTI DOM BHS TTO BRB CUW PRI');
put(37, 'COL VEN GUY SUR ECU PER BOL'); put(38, 'BRA PRY CHL ARG URY FLK'); put(23, 'KOR PRK'); put(22, 'MNG'); put(21, 'HKG MAC TWN');

function regionOf(iso: string, lon: number, lat: number, key: string): number {
  if (iso === 'RUS') {
    if (['RUS.koenigsberg'].includes(key)) return 7;
    if (['RUS.krim'].includes(key)) return 8;
    if (['RUS.krasnodar', 'RUS.stawropol', 'RUS.grosny', 'RUS.dagestan'].includes(key)) return 13;
    return lon < 43.5 ? 9 : lon < 62 ? 10 : lon < 108 ? 11 : 12;
  }
  if (iso === 'CHN') return lat > 40.7 && lon > 116.5 ? 23 : lat > 33.5 ? 22 : 21;
  if (iso === 'USA') return lon < -135 ? (lat > 40 ? 35 : 26) : lon < -97.6 ? 34 : 33;
  if (iso === 'PAK' ) return 18;
  return RMAP[iso] ?? 26;
}

/** Nachträglich abgeteilte Provinzen und ihre Ursprungsprovinz. Ältere Spielstände und eigene Szenarien kennen nur den Ursprung. */
export const SPLIT: Record<string, string> = { 'DEU.bremen': 'DEU.oldenburg-bremen', 'DEU.osnabrueck': 'DEU.oldenburg-bremen', 'AUT.burgenland': 'AUT.niederoesterreich', 'AUT.vorarlberg': 'AUT.tirol', 'HRV.kuestenland': 'HRV.fiume', 'GEO.batum': 'GEO.abchasien', 'MYS.perak': 'MYS.nordmalaya', 'USA.new-hampshire': 'USA.neuengland', 'USA.vermont': 'USA.neuengland', 'USA.connecticut': 'USA.massachusetts', 'USA.rhode-island': 'USA.massachusetts', 'USA.delaware': 'USA.chesapeake', 'CAN.neuschottland': 'CAN.seeprovinzen', 'CAN.prinz-edward-insel': 'CAN.seeprovinzen', 'BRA.paraiba': 'BRA.nordosten', 'BRA.alagoas': 'BRA.pernambuco', 'BRA.sergipe': 'BRA.pernambuco' };

export class World {
  P: PStatic[]; ix: Record<string, number> = {}; iso: Record<string, number[]> = {};
  regP: number[][] = REGIONS.map(() => []); regC: [number, number][] = [];
  zoneProv: number[][]; canal: Record<string, { p: number; n: string }> = {}; strait = new Set<string>();
  raw: RawWorld;
  constructor(raw: RawWorld) {
    this.raw = raw; const K = raw.w / (2 * Math.PI);
    const mill = (lat: number) => 1.25 * Math.log(Math.tan(Math.PI / 4 + 0.4 * lat * Math.PI / 180));
    const top = mill(84);
    this.P = raw.prov.map((p, i) => {
      const lon = raw.lon0 + p.c[0] / raw.w * 360, lat = (Math.atan(Math.exp((top - p.c[1] / K) / 1.25)) - Math.PI / 4) / 0.4 * 180 / Math.PI;
      const iso = p.k.slice(0, 3), l = lon > 180 ? lon - 360 : lon;
      const r = regionOf(iso, l, lat, p.k);
      this.ix[p.k] = i; (this.iso[iso] ??= []).push(i); this.regP[r].push(i);
      return { i, key: p.k, iso, name: p.n, x: p.c[0], y: p.c[1], t: TERRAINS[p.t], km: p.km, adj: p.a, sea: p.s, port: p.p, w: p.w, lat, lon: l, region: r };
    });
    this.regC = this.regP.map(l => {
      const m = l.reduce((a, i) => [a[0] + this.P[i].x, a[1] + this.P[i].y], [0, 0]); return [m[0] / (l.length || 1), m[1] / (l.length || 1)];
    });
    this.zoneProv = raw.zones.map(() => []); this.P.forEach(p => p.sea.forEach(z => this.zoneProv[z].push(p.i)));
    raw.canals.forEach(([a, b, p, n]) => { this.canal[a + '-' + b] = this.canal[b + '-' + a] = { p, n }; });
    raw.straits.forEach(([a, b]) => { this.strait.add(a + '-' + b); this.strait.add(b + '-' + a); });
  }
  /** Großkreisentfernung in km */
  dist(a: number, b: number): number { const p = this.P[a], q = this.P[b]; return gc(p.lat, p.lon, q.lat, q.lon); }
  zoneNb(z: number): [number, number][] { // [Zone, kontrollierende Provinz oder -1]
    const out: [number, number][] = this.raw.zones[z].a.map(a => [a, -1]);
    for (const [a, b, p] of this.raw.canals) { if (a === z) out.push([b, p]); else if (b === z) out.push([a, p]); }
    return out;
  }
  /** Löst Ausdrücke wie "DEU", "POL.danzig" oder "-DEU.saargebiet" zu Provinzindizes auf. */
  resolve(expr: string): number[] {
    const set = new Set<number>();
    for (let tok of expr.split(/\s+/)) {
      if (!tok) continue;
      const neg = tok[0] === '-'; if (neg) tok = tok.slice(1);
      const l = tok.includes('.') ? (tok in this.ix ? [this.ix[tok]] : null) : this.iso[tok];
      if (!l) throw new Error('Unbekannte Provinz: ' + tok);
      l.forEach(i => neg ? set.delete(i) : set.add(i));
    }
    return [...set];
  }
}
export function gc(la1: number, lo1: number, la2: number, lo2: number): number {
  const r = Math.PI / 180, a = Math.sin((la2 - la1) * r / 2) ** 2 + Math.cos(la1 * r) * Math.cos(la2 * r) * Math.sin((lo2 - lo1) * r / 2) ** 2;
  return 12742 * Math.asin(Math.min(1, Math.sqrt(a)));
}
export let W: World;
export function setWorld(w: World) { W = w; }
/** Provinznamen auf das Startjahr eines Szenarios umstellen */
export function setEra(y: number) { const n = provNames(y); W.P.forEach((p, i) => { p.name = n[p.key] ?? W.raw.prov[i].n; }); }
