/** Werkzeuge für die kompakt beschriebenen Szenarien */
import { DIVS, SHIPS, type Ideo } from '../engine/types';
import type { CDef } from './types';
/**
 * Länderzeilen: "TAG[,TAG] Ideologie|Regierung|Führung|Schlüssel Wert; …"
 * Schlüssel: st Stabilität, ws Kriegsunterstützung, f ziv/rüst/werft, d inf:40 pz:3, n BB:4 CA:9, a Jäger/Bomber, sp Merkmale, over Staat[:Grad], name, adj, flag, col, cap, tech, slots, exp, q, nk Atomwaffen, tr, law wehr:2, x Text
 */
export function cdefs(text: string): CDef[] {
  const out = new Map<string, CDef>();
  for (const l of text.trim().split('\n')) { const q = l.trim(); if (!q || q[0] === '#') continue; const [head, gov, leader, opt = ''] = q.split('|'); const [tags, ideo] = head.trim().split(' '); const ID: Record<string, Ideo> = { dem: 'demokratie', aut: 'autoritaer', fas: 'faschismus', kom: 'kommunismus', mon: 'monarchie' };
    for (const tag of tags.split(',')) { const c: CDef = { tag, ideo: ID[ideo] }; if (!c.ideo) throw new Error('Unbekannte Staatsform: ' + q.slice(0, 60)); if (gov?.trim()) c.gov = gov.trim(); if (leader?.trim()) c.leader = leader.trim(); const kv = (v: string, ok?: readonly string[]) => Object.fromEntries(v.split(' ').map(x => { const [a, b] = x.split(':'); if ((ok && !ok.includes(a)) || !Number.isFinite(+b)) throw new Error(`Unbekannte Angabe ${x}: ${q.slice(0, 60)}`); return [a, +b]; }));
      for (const o of opt.split(';')) { const m = o.trim().match(/^(\w+) (.+)$/); if (!m) continue; const [, k, v] = m; if (k === 'st') c.stab = +v; else if (k === 'ws') c.ws = +v; else if (k === 'f') c.f = v.split('/').map(Number) as [number, number, number]; else if (k === 'd') c.div = kv(v, DIVS); else if (k === 'n') c.navy = kv(v, SHIPS); else if (k === 'a') c.air = v.split('/').map(Number) as [number, number]; else if (k === 'sp') c.spirits = v.split(' '); else if (k === 'over') { const [t, a] = v.split(':'); c.over = t; c.auto = +(a ?? 0); } else if (k === 'col') c.color = v; else if (k === 'nk') c.nukes = +v; else if (k === 'money') c.money = +v; else if (k === 'law') c.laws = kv(v); else if (k === 'at') c.at = v.replaceAll(',', '|'); else if (k === 'x') c.blurb = v; else if (k === 'name' || k === 'adj' || k === 'flag' || k === 'cap') c[k] = v; else if (k === 'tech' || k === 'slots' || k === 'exp' || k === 'q' || k === 'tr') c[k] = +v; else throw new Error('Unbekannter Schlüssel ' + k + ': ' + q.slice(0, 60)); }
      out.set(tag, { ...out.get(tag), ...c }); } }
  return [...out.values()];
}
/** Heutige Staatenwelt, Ausgangspunkt für 1962 bis 2027 */
export const MODERN = `
FRG: DEU
FRA: FRA NCL PYF SPM
ENG: GBR GIB IOT BMU FLK
IRE: IRL
ITA: ITA
SPR: ESP
POR: PRT
SUI: CHE
AUT: AUT
BEL: BEL
HOL: NLD CUW
LUX: LUX
DEN: DNK FRO GRL
ISL: ISL
NOR: NOR
SWE: SWE
FIN: FIN
EST: EST
LAT: LVA
LIT: LTU
POL: POL
TCH: CZE
SLK: SVK
HUN: HUN
SLO: SVN
CRO: HRV
BOS: BIH
SER: SRB
MTN: MNE
KOS: KOS
NMK: MKD
ALB: ALB
GRE: GRC
BUL: BGR
ROM: ROU
MOL: MDA
UKR: UKR RUS.krim
BLR: BLR
RUS: RUS -RUS.krim
TUR: TUR
CYP: CYP
MTA: MLT
GEO: GEO
ARM: ARM
AZB: AZE
KAZ: KAZ
UZB: UZB
TKM: TKM
KGZ: KGZ
TJK: TJK
MGL: MNG
PRC: CHN HKG MAC
CHI: TWN
NKO: PRK
SKO: KOR
JAP: JPN
VIN: VNM
LAO: LAO
KHM: KHM
SIA: THA
BRM: MMR
MAL: MYS
SGP: SGP
BRN: BRN
INO: IDN
TLS: TLS
PHI: PHL
IND: IND
PAK: PAK
BGD: BGD
LKA: LKA
MDV: MDV
NEP: NPL
BHU: BTN
AFG: AFG
IRN: IRN
IRQ: IRQ
SYR: SYR
LBN: LBN
ISR: ISR
JOR: JOR
PAL: PSX
SAU: SAU
YEM: YEM
OMA: OMN
UAE: ARE
QAT: QAT
BAH: BHR
KUW: KWT
EGY: EGY
LBA: LBY
TUN: TUN
ALG: DZA
MAR: MAR
MWT: MRT
SUD: SDN
SDS: SDS
ETH: ETH
ERI: ERI
DJI: DJI
SOM: SOM SOL
KEN: KEN
UGA: UGA
RWA: RWA
BDI: BDI
TZA: TZA
SEN: SEN
GMB: GMB
GNB: GNB
GIN: GIN
SLE: SLE
LIB: LBR
CIV: CIV
GHA: GHA
TGO: TGO
BEN: BEN
BFA: BFA
MLI: MLI
NER: NER
NGA: NGA
TCD: TCD
CMR: CMR
CAF: CAF
GNQ: GNQ
STP: STP
CPV: CPV
GAB: GAB
COG: COG
COD: COD
ANG: AGO
ZMB: ZMB
MWI: MWI
ZIM: ZWE
MOZ: MOZ
BWA: BWA
NAM: NAM
SAF: ZAF
LES: LSO
SWZ: SWZ
MDG: MDG
COM: COM
MUS: MUS
SEY: SYC
USA: USA PRI GUM UMI MNP
CAN: CAN
MEX: MEX
GUA: GTM
HON: HND
ELS: SLV
NIC: NIC
COS: CRI
PAN: PAN
CUB: CUB
HAI: HTI
DOM: DOM
JAM: JAM
BHS: BHS
TTO: TTO
BRB: BRB
BLZ: BLZ
GUY: GUY
SUR: SUR
COL: COL
VEN: VEN
ECU: ECU
PEU: PER
BOL: BOL
PAR: PRY
CHL: CHL
ARG: ARG
URU: URY
BRA: BRA
AST: AUS
NZL: NZL
PNG: PNG
FJI: FJI
SLB: SLB
VUT: VUT
WSM: WSM
TON: TON
KIR: KIR
FSM: FSM
PLW: PLW
MHL: MHL
NRU: NRU`;
export const GERMANS = `
PRE: DEU.brandenburg DEU.niederlausitz DEU.berlin-west DEU.berlin-mitte DEU.vorpommern DEU.magdeburg DEU.halle DEU.rheinland DEU.ruhrgebiet DEU.westfalen DEU.koblenz-trier DEU.saargebiet POL.stettin POL.hinterpommern POL.neumark POL.breslau POL.oppeln POL.allenstein POL.danzig POL.pomerellen POL.bromberg POL.posen POL.kattowitz RUS.koenigsberg LTU.memelland
BAY: DEU.oberbayern DEU.bayerisch-schwaben DEU.franken DEU.unterfranken DEU.ostbayern DEU.pfalz
SAC: DEU.dresden DEU.leipzig
WUE: DEU.wuerttemberg DEU.oberschwaben
HAN: DEU.hannover DEU.osnabrueck DEU.braunschweig
BAD: DEU.nordbaden DEU.suedbaden
HES: DEU.kurhessen DEU.rhein-main
MEK: DEU.mecklenburg
THU: DEU.thueringen
OLB: DEU.oldenburg-bremen DEU.bremen DEU.hamburg`;
/** Nationale Kerngebiete, die nicht zum jeweiligen Anspruch der Epoche passen */
export const CORES19 = `MEX: MEX
-FRG: DEU
-GDR: DEU
-SOV: RUS UKR BLR
-YUG: SRB HRV SVN BIH MKD MNE KOS
-CZE: CZE SVK`;
