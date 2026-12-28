/** Historische Staatsgrenzen: Schlüsselprovinzen je Startjahr. Grundlage sind die Verträge der jeweiligen Zeit. */
import { beforeAll, describe, expect, it } from 'vitest';
import { boot } from './helpers';
import { SPLIT, W } from '../src/engine/world';
import { createGame, migrate, parseOwners } from '../src/engine/create';
import { SCEN } from '../src/scenarios';

/** Provinz: Eigentümer in 1815, 1860, 1871, 1900, 1914, 1919, 1933, 1936, 1939, 1945, 1962, 1990, 2027 */
const YEARS = ['1815', '1860', '1871', '1900', '1914', '1919', '1933', '1936', '1939', '1945', '1962', '1990', '2027'];
const SOLL = `
RUS.koenigsberg PRE PRE GER GER GER GER GER GER GER SOV SOV SOV RUS
LTU.memelland PRE PRE GER GER GER FRA LIT LIT GER SOV SOV SOV LIT
POL.danzig PRE PRE GER GER GER DZG DZG DZG DZG POL POL POL POL
POL.kattowitz PRE PRE GER GER GER GER POL POL POL POL POL POL POL
POL.oppeln PRE PRE GER GER GER GER GER GER GER POL POL POL POL
POL.breslau PRE PRE GER GER GER GER GER GER GER POL POL POL POL
POL.stettin PRE PRE GER GER GER GER GER GER GER POL POL POL POL
POL.posen PRE PRE GER GER GER POL POL POL POL POL POL POL POL
POL.warschau POL POL RUS RUS RUS POL POL POL POL POL POL POL POL
FRA.elsass FRA FRA GER GER GER FRA FRA FRA FRA FRA FRA FRA FRA
FRA.lothringen FRA FRA GER GER GER FRA FRA FRA FRA FRA FRA FRA FRA
FRA.savoyen SAR SAR FRA FRA FRA FRA FRA FRA FRA FRA FRA FRA FRA
DNK.nordschleswig DEN DEN GER GER GER DEN DEN DEN DEN DEN DEN DEN DEN
DEU.schleswig DEN DEN GER GER GER GER GER GER GER FRG FRG FRG FRG
DEU.saargebiet PRE PRE GER GER GER FRA FRA GER GER FRG FRG FRG FRG
DEU.osnabrueck HAN HAN GER GER GER GER GER GER GER FRG FRG FRG FRG
AUT.burgenland AUS AUS AUS AUS AUS HUN AUT AUT GER AUT AUT AUT AUT
ITA.suedtirol AUS AUS AUS AUS AUS ITA ITA ITA ITA ITA ITA ITA ITA
ITA.venetien AUS AUS ITA ITA ITA ITA ITA ITA ITA ITA ITA ITA ITA
HRV.fiume AUS AUS AUS AUS AUS YUG ITA ITA ITA YUG YUG YUG CRO
HRV.istrien AUS AUS AUS AUS AUS ITA ITA ITA ITA YUG YUG YUG CRO
ROU.dobrudscha TUR TUR TUR ROM ROM ROM ROM ROM ROM ROM ROM ROM ROM
UKR.budschak RUS ROM ROM RUS RUS ROM ROM ROM ROM SOV SOV SOV UKR
UKR.lemberg AUS AUS AUS AUS AUS POL POL POL POL SOV SOV SOV UKR
RUS.krim RUS RUS RUS RUS RUS WHI SOV SOV SOV SOV SOV SOV UKR
GEO.batum TUR TUR TUR RUS RUS GEO SOV SOV SOV SOV SOV SOV GEO
TUR.kars TUR TUR TUR RUS RUS ARM TUR TUR TUR TUR TUR TUR TUR
CYP.zypern TUR TUR TUR ENG ENG ENG ENG ENG ENG ENG CYP CYP CYP
CHL.antofagasta ARG BOL BOL CHL CHL CHL CHL CHL CHL CHL CHL CHL CHL
CHL.tarapaca SPR PEU PEU CHL CHL CHL CHL CHL CHL CHL CHL CHL CHL
BRA.acre SPR BOL BOL BOL BRA BRA BRA BRA BRA BRA BRA BRA BRA
USA.alaska RUS RUS USA USA USA USA USA USA USA USA USA USA USA
CAN.neufundland ENG ENG ENG ENG ENG ENG ENG ENG ENG ENG CAN CAN CAN
MYS.nordmalaya SIA SIA SIA SIA ENG ENG ENG ENG ENG ENG MAL MAL MAL
CHN.qingdao QNG QNG QNG GER GER JAP CHI CHI CHI CHI PRC PRC PRC
JPN.okinawa JAP JAP JAP JAP JAP JAP JAP JAP JAP USA USA JAP JAP
PNG.bougainville PNG PNG PNG GER GER AST AST AST AST AST AST PNG PNG
LBY.tripolis LBA LBA LBA TUR ITA ITA ITA ITA ITA ENG LBA LBA LBA`;
beforeAll(boot);
describe('Staatsgrenzen', () => {
  it('stimmen in allen Startjahren', () => {
    const own = YEARS.map(y => parseOwners(SCEN[y]!.owners)); const err: string[] = [];
    for (const l of SOLL.trim().split('\n')) { const [k, ...t] = l.split(' '); expect(t.length, k).toBe(YEARS.length); expect(W.ix[k], k).toBeDefined(); t.forEach((x, j) => { const o = own[j][W.ix[k]]; if (o !== x) err.push(`${YEARS[j]} ${k}: ${o} statt ${x}`); }); }
    expect(err).toEqual([]);
  });
  it('jede nachträglich geteilte Provinz kennt ihren Ursprung', () => { for (const k in SPLIT) { expect(W.ix[k], k).toBeGreaterThan(1015); expect(W.ix[SPLIT[k]], SPLIT[k]).toBeLessThan(1016); } expect(W.P.length).toBe(1016 + Object.keys(SPLIT).length); });
  it('Spielstände aus der Zeit davor werden ergänzt', () => {
    const s = createGame(SCEN['1936']!, { player: 'GER', historical: true, difficulty: 0, seed: 3 }); const pop = s.prov.reduce((a, p) => a + p.pop, 0); const o = JSON.parse(JSON.stringify(s)) as typeof s;
    for (const k in SPLIT) o.prov[W.ix[SPLIT[k]]].pop += o.prov[W.ix[k]].pop; o.prov.length = 1016; o.prov[W.ix['HRV.fiume']].o = 'YUG'; o.prov[W.ix['HRV.fiume']].c = 'YUG'; migrate(o);
    expect(o.prov.length).toBe(W.P.length); expect(o.prov[W.ix['DEU.bremen']].o).toBe('GER'); expect(o.prov[W.ix['HRV.kuestenland']].o).toBe('YUG'); expect(Math.abs(o.prov.reduce((a, p) => a + p.pop, 0) - pop)).toBeLessThan(1);
  });
});
