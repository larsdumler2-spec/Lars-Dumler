/**
 * Bundesländer, Bundesstaaten und Provinzen innerhalb der Staaten.
 * Grundlage ist die heutige Gliederung (generated/regionen.json). Für frühere Startjahre ersetzen die Gruppen in HIST die heutigen Einheiten.
 */
import type { World } from '../engine/world';

export interface Region { id: number; name: string; kind: string; p: number[]; x: number; y: number; iso: string; parts: string }
export interface Gliederung { list: Region[]; of: Int16Array; year: number }

/** Bezeichnung der Einheiten je Land: „bis Jahr Einzahl“, letzter Eintrag ohne Jahr */
const KIND: Record<string, [number, string][]> = {}; const PLURAL: Record<string, string> = {};
`DEU 1918 Bundesstaat;1944 Land;Bundesland
AUT 1918 Kronland;Bundesland
CHE Großregion
USA Bundesstaat
CAN 1866 Kolonie;Provinz
AUS 1900 Kolonie;Bundesstaat
MEX VEN NGA MMR SOM MYS IND SDS ETH BRA Bundesstaat
RUS 1922 Gouvernement;1990 Oblast;Föderationssubjekt
UKR BLR 1922 Gouvernement;Oblast
KAZ KGZ TKM UZB TJK 1922 Gebiet;1990 Oblast;Gebiet
EST LVA LTU 1917 Gouvernement;Landesteil
POL 1918 Landesteil;Woiwodschaft
CZE SVK 1918 Landesteil;Region (Kraj)
HUN HRV SVN BIH SRB BGR ROU MDA ALB MKD Landesteil
FRA 1959 Landschaft;Region
ITA Region
ESP 1977 Historische Region;Autonome Gemeinschaft
PRT IRL NLD BEL FIN Provinz
DNK GRC Region
NOR SWE Landesteil
GBR Landesteil
TUR 1922 Vilâyet;Region
JPN Region
CHN IDN PHL PRK KOR AFG IRN PAK SAU ZAF THA Provinz
BGD Division
IRQ SYR JOR EGY YEM Gouvernement
DZA 1961 Département;Wilaya
ISR Bezirk
CUB PAN CRI ARG PNG COD MOZ AGO ZMB KEN Provinz
CHL PER GHA TZA NAM MAR Region
COL BOL PRY URY HND GTM SLV NIC HTI Departamento
GRL Landesteil`.split('\n').forEach(l => { const t = l.split(' '); const n = t.findIndex(x => !/^[A-Z]{3}$/.test(x)); const k = t.slice(n).join(' ').split(';').map(x => { const m = x.match(/^(\d{4}) (.+)$/); return (m ? [+m[1], m[2]] : [9999, x]) as [number, string]; }); t.slice(0, n).forEach(i => { KIND[i] = k; }); });
/** Heutige Teile einer Spielprovinz, die mehrere Einheiten zusammenfasst */
`Bundesstaaten=MEX VEN NGA IND MYS|Kantone=CHE|Präfekturen=JPN|Grafschaften und Bezirke=GBR|Grafschaften=IRL|Départements=FRA|Provinzen=ITA ESP NLD BEL TUR CHN ARG CUB IDN PHL PRK KOR AFG IRN THA VNM KHM LAO ZAF|Gespanschaften=HRV|Komitate=HUN|Kreise=ROU EST|Föderationssubjekte=RUS|Oblaste=UKR BGR|Gouvernements=IRQ SYR JOR EGY YEM TUN|Wilayas=DZA|Woiwodschaften=POL|Regionen=CHL PER GRC DNK SVK CZE MAR|Departamentos=COL BOL PRY URY HND GTM SLV NIC`.split('|').forEach(x => { const [n, i] = x.split('='); i.split(' ').forEach(k => { PLURAL[k] = n; }); });
/** Aufnahme als Bundesstaat oder Provinz; davor Territorium */
const STAAT: Record<string, number> = {};
`neuengland 1820,vermont 1791,ohio 1803,louisiana 1812,indiana 1816,mississippi 1817,illinois 1818,alabama 1819,missouri 1821,arkansas 1836,michigan 1837,florida 1845,osttexas 1845,iowa 1846,wisconsin 1848,nordkalifornien 1850,minnesota 1858,oregon 1859,kansas 1861,west-virginia 1863,nevada 1864,nebraska 1867,colorado 1876,north-dakota 1889,south-dakota 1889,montana 1889,washington 1889,idaho 1890,wyoming 1890,utah 1896,oklahoma 1907,new-mexico 1912,arizona 1912,alaska 1959,hawaii 1959`.split(',').forEach(x => { const [k, y] = x.split(' '); STAAT['USA.' + k] = +y; });
Object.assign(STAAT, { 'CAN.manitoba': 1870, 'CAN.british-columbia': 1871, 'CAN.alberta': 1905, 'CAN.saskatchewan': 1905, 'CAN.neufundland': 1949, 'CAN.yukon': 9999, 'CAN.nordwestterritorien': 9999, 'CAN.keewatin': 9999, 'AUS.darwin': 9999, 'BRA.acre': 1962, 'BRA.roraima': 1988, 'BRA.rondonia': 1981 });
/** Ab wann gilt die heutige Zusammenfassung mehrerer Provinzen? Davor steht jede Spielprovinz für sich. */
const SEIT: Record<string, number> = { DEU: 1945, POL: 1945, FRA: 2016, ESP: 1978, IND: 1947, PAK: 1947, ZAF: 1994, ETH: 1991 };

/** Historische Gliederung: von-bis|Bezeichnung|Name|Provinzen. Spätere Zeilen haben Vorrang. */
const HIST = `
1815-1918|Preußische Provinz|Ostpreußen|RUS.koenigsberg POL.allenstein LTU.memelland
1815-1918|Preußische Provinz|Westpreußen|POL.danzig POL.pomerellen
1815-1918|Preußische Provinz|Posen|POL.posen POL.bromberg
1815-1944|Preußische Provinz|Pommern|POL.stettin POL.hinterpommern DEU.vorpommern
1815-1918|Preußische Provinz|Brandenburg|DEU.brandenburg DEU.niederlausitz POL.neumark DEU.berlin-west DEU.berlin-mitte
1815-1918|Preußische Provinz|Schlesien|POL.breslau POL.oppeln POL.kattowitz
1815-1944|Preußische Provinz|Provinz Sachsen|DEU.magdeburg DEU.halle
1815-1944|Preußische Provinz|Westfalen|DEU.westfalen
1815-1918|Preußische Provinz|Rheinprovinz|DEU.rheinland DEU.ruhrgebiet DEU.koblenz-trier DEU.saargebiet
1815-1865|Herzogtum|Schleswig|DEU.schleswig DNK.nordschleswig
1815-1865|Herzogtum|Holstein|DEU.holstein
1815-1865|Königreich|Hannover|DEU.hannover DEU.osnabrueck
1815-1865|Kurfürstentum|Kurhessen|DEU.kurhessen
1866-1918|Preußische Provinz|Schleswig-Holstein|DEU.schleswig DEU.holstein DNK.nordschleswig
1866-1944|Preußische Provinz|Hannover|DEU.hannover DEU.osnabrueck
1866-1944|Preußische Provinz|Hessen-Nassau|DEU.kurhessen
1815-1918|Großherzogtum|Hessen|DEU.rhein-main
1815-1918|Königreich|Bayern|DEU.oberbayern DEU.bayerisch-schwaben DEU.franken DEU.unterfranken DEU.ostbayern DEU.pfalz
1815-1918|Königreich|Württemberg|DEU.wuerttemberg DEU.oberschwaben
1815-1918|Großherzogtum|Baden|DEU.nordbaden DEU.suedbaden
1815-1918|Königreich|Sachsen|DEU.leipzig DEU.dresden
1815-1918|Herzogtümer und Fürstentümer|Thüringische Staaten|DEU.thueringen
1815-1918|Großherzogtum|Mecklenburg|DEU.mecklenburg
1815-1918|Großherzogtum|Oldenburg|DEU.oldenburg-bremen
1815-1918|Herzogtum|Braunschweig|DEU.braunschweig
1815-1918|Freie Hansestadt|Bremen|DEU.bremen
1815-1918|Freie Hansestadt|Hamburg|DEU.hamburg
1871-1918|Reichsland|Elsaß-Lothringen|FRA.elsass FRA.lothringen
1919-1944|Preußische Provinz|Ostpreußen|RUS.koenigsberg POL.allenstein
1939-1944|Preußische Provinz|Ostpreußen|RUS.koenigsberg POL.allenstein LTU.memelland
1919-1944|Preußische Provinz|Brandenburg|DEU.brandenburg DEU.niederlausitz POL.neumark
1919-1944|Reichshauptstadt|Groß-Berlin|DEU.berlin-west DEU.berlin-mitte
1919-1944|Preußische Provinz|Niederschlesien|POL.breslau
1919-1921|Preußische Provinz|Oberschlesien|POL.oppeln POL.kattowitz
1922-1944|Preußische Provinz|Oberschlesien|POL.oppeln
1919-1944|Preußische Provinz|Rheinprovinz|DEU.rheinland DEU.ruhrgebiet DEU.koblenz-trier
1919-1944|Preußische Provinz|Schleswig-Holstein|DEU.schleswig DEU.holstein
1919-1934|Mandatsgebiet des Völkerbunds|Saargebiet|DEU.saargebiet
1935-1944|Land|Saarland|DEU.saargebiet
1919-1944|Volksstaat|Hessen|DEU.rhein-main
1919-1944|Land|Bayern|DEU.oberbayern DEU.bayerisch-schwaben DEU.franken DEU.unterfranken DEU.ostbayern DEU.pfalz
1919-1944|Land|Württemberg|DEU.wuerttemberg DEU.oberschwaben
1919-1944|Land|Baden|DEU.nordbaden DEU.suedbaden
1919-1944|Land|Sachsen|DEU.leipzig DEU.dresden
1919-1944|Land|Thüringen|DEU.thueringen
1919-1944|Land|Oldenburg|DEU.oldenburg-bremen
1945-1951|Land|Württemberg-Baden|DEU.wuerttemberg DEU.nordbaden
1945-1951|Land|Baden|DEU.suedbaden
1945-1951|Land|Württemberg-Hohenzollern|DEU.oberschwaben
1952-1989|Bezirke|Rostock und Neubrandenburg|DEU.vorpommern
1952-1989|Bezirk|Schwerin|DEU.mecklenburg
1952-1989|Bezirke|Potsdam und Frankfurt (Oder)|DEU.brandenburg
1952-1989|Bezirk|Cottbus|DEU.niederlausitz
1952-1989|Bezirk|Magdeburg|DEU.magdeburg
1952-1989|Bezirk|Halle|DEU.halle
1952-1989|Bezirk|Leipzig|DEU.leipzig
1952-1989|Bezirke|Dresden und Karl-Marx-Stadt|DEU.dresden
1952-1989|Bezirke|Erfurt, Gera und Suhl|DEU.thueringen
1952-1989|Hauptstadt der DDR|Ost-Berlin|DEU.berlin-mitte
1952-1989|Bundesland|Berlin (West)|DEU.berlin-west
1815-1865|Königreich|Lombardo-Venetien|ITA.lombardei ITA.venetien ITA.friaul
1815-1918|Königreich|Böhmen|CZE.prag CZE.karlsbad CZE.aussig CZE.reichenberg CZE.pilsen CZE.budweis CZE.koeniggraetz
1815-1918|Markgrafschaft|Mähren|CZE.bruenn CZE.olmuetz
1815-1918|Herzogtum|Österreichisch-Schlesien|CZE.ostrau
1815-1918|Königreich|Galizien und Lodomerien|POL.krakau POL.przemysl UKR.lemberg UKR.tarnopol UKR.stanislau
1815-1918|Herzogtum|Bukowina|UKR.czernowitz ROU.suedbukowina
1815-1918|Erzherzogtum|Niederösterreich|AUT.wien AUT.niederoesterreich
1815-1918|Erzherzogtum|Oberösterreich|AUT.oberoesterreich
1815-1918|Gefürstete Grafschaft|Tirol|AUT.tirol ITA.suedtirol ITA.trentino
1815-1918|Herzogtum|Steiermark|AUT.steiermark SVN.marburg
1815-1918|Herzogtum|Krain|SVN.laibach
1815-1918|Kronland|Österreichisches Küstenland|SVN.isonzo ITA.triest HRV.istrien
1815-1918|Königreich|Dalmatien|HRV.dalmatien
1815-1918|Königreich|Kroatien und Slawonien|HRV.agram HRV.slawonien HRV.kuestenland
1815-1918|Freie Stadt|Fiume|HRV.fiume
1815-1918|Ungarischer Landesteil|Oberungarn|SVK UKR.karpatenukraine
1815-1918|Ungarischer Landesteil|Transdanubien|HUN.raab HUN.fuenfkirchen AUT.burgenland
1815-1918|Ungarischer Landesteil|Budapest und Tiefebene|HUN.budapest HUN.szeged HUN.debrecen HUN.miskolc
1815-1918|Ungarischer Landesteil|Batschka und Syrmien|SRB.wojwodina
1815-1918|Ungarischer Landesteil|Banat und Kreischgebiet|ROU.banat ROU.grosswardein
1815-1918|Großfürstentum|Siebenbürgen|ROU.klausenburg ROU.szeklerland ROU.hermannstadt
1815-1877|Vilâyet|Bosnien|BIH
1878-1918|Reichsland|Bosnien und Herzegowina|BIH
1919-1948|Land|Böhmen|CZE.prag CZE.karlsbad CZE.aussig CZE.reichenberg CZE.pilsen CZE.budweis CZE.koeniggraetz
1919-1948|Land|Mähren und Schlesien|CZE.bruenn CZE.olmuetz CZE.ostrau
1919-1948|Land|Slowakei|SVK
1919-1944|Land|Karpatenrussland|UKR.karpatenukraine
1939-1944|Reichsgau|Sudetenland|CZE.karlsbad CZE.aussig CZE.reichenberg
1939-1944|Protektorat|Böhmen und Mähren|CZE.prag CZE.pilsen CZE.budweis CZE.koeniggraetz CZE.bruenn CZE.olmuetz CZE.ostrau
1919-1944|Region|Julisch Venetien|ITA.triest SVN.isonzo HRV.istrien
1924-1944|Region|Julisch Venetien|ITA.triest SVN.isonzo HRV.istrien HRV.fiume
1919-1944|Woiwodschaft|Pommerellen|POL.pomerellen
1919-1944|Woiwodschaft|Posen|POL.posen POL.bromberg
1919-1944|Woiwodschaft|Lodz|POL.lodz POL.kalisch
1919-1944|Woiwodschaft|Kielce|POL.kielce POL.tschenstochau
1919-1944|Woiwodschaft|Lemberg|UKR.lemberg POL.przemysl
1919-1944|Woiwodschaft|Warschau|POL.warschau POL.masowien
1919-1944|Woiwodschaft|Białystok|POL.bialystok BLR.grodno
1919-1944|Woiwodschaft|Wolhynien|UKR.luzk UKR.rowno
1919-1944|Woiwodschaft|Polesien|BLR.brest-litowsk
1919-1944|Woiwodschaft|Nowogródek|BLR.nowogrodek
1922-1944|Woiwodschaft|Schlesien|POL.kattowitz
1922-1944|Woiwodschaft|Wilna|LTU.wilna
1919-1944|Woiwodschaft|Tarnopol|UKR.tarnopol
1919-1944|Woiwodschaft|Stanislau|UKR.stanislau
1919-1928|Landesteil|Slowenien|SVN.laibach SVN.marburg
1919-1928|Landesteil|Kroatien und Slawonien|HRV.agram HRV.slawonien HRV.kuestenland
1919-1928|Landesteil|Bosnien und Herzegowina|BIH
1919-1928|Landesteil|Südserbien|KOS MKD
1929-1944|Banschaft|Drau|SVN.laibach SVN.marburg
1929-1944|Banschaft|Save|HRV.agram HRV.slawonien HRV.kuestenland
1929-1944|Banschaft|Küstenland|HRV.dalmatien BIH.mostar
1929-1944|Banschaft|Vrbas|BIH.banja-luka
1929-1944|Banschaft|Drina|BIH.sarajevo
1929-1944|Banschaft|Zeta|MNE
1929-1944|Banschaft|Donau|SRB.wojwodina
1929-1944|Banschaft|Morava|SRB.nis SRB.zentralserbien
1929-1944|Banschaft|Vardar|KOS MKD
1945-1991|Teilrepublik|Slowenien|SVN
1945-1991|Teilrepublik|Kroatien|HRV
1945-1991|Teilrepublik|Bosnien und Herzegowina|BIH
1945-1991|Teilrepublik|Mazedonien|MKD
1945-1991|Teilrepublik|Montenegro|MNE
1945-1991|Teilrepublik|Serbien|SRB.belgrad SRB.zentralserbien SRB.nis
1945-1991|Autonome Provinz|Wojwodina|SRB.wojwodina
1945-1991|Autonome Provinz|Kosovo|KOS
1815-1939|Provinz|Wyborg|RUS.viborg RUS.ladoga-karelien FIN.suedkarelien
1920-1943|Provinz|Petsamo|RUS.petsamo
1815-1918|Vilâyet|Konstantinopel|TUR.konstantinopel
1815-1918|Vilâyet|Adrianopel|TUR.ostthrakien
1815-1918|Vilâyet|Aydın|TUR.smyrna
1815-1918|Vilâyet|Konya|TUR.konya TUR.antalya
1815-1918|Vilâyet|Trapezunt|TUR.trapezunt TUR.samsun
1815-1918|Vilâyet|Mamuret ül-Aziz|TUR.malatya
1815-1918|Vilâyet|Aleppo|TUR.aintab TUR.hatay SYR.aleppo
1815-1918|Vilâyet|Syrien|SYR.damaskus SYR.homs JOR
1815-1918|Vilâyet|Beirut|SYR.latakia LBN ISR.haifa
1815-1918|Vilâyet|Bagdad|IRQ.bagdad IRQ.anbar
1815-1918|Vilâyet|Mossul|IRQ.mossul IRQ.kirkuk
1815-1819|Bundesstaat|Massachusetts|USA.massachusetts USA.neuengland
1815-1862|Bundesstaat|Virginia|USA.virginia USA.west-virginia
1815-1866|Kolonie|Oberkanada (Ontario)|CAN.suedontario CAN.nordontario
1815-1866|Kolonie|Niederkanada (Québec)|CAN.suedquebec CAN.nordquebec
1815-1869|Gebiet der Hudson’s Bay Company|Ruperts- und Nordwestland|CAN.manitoba CAN.saskatchewan CAN.alberta CAN.keewatin CAN.nordwestterritorien CAN.yukon CAN.baffinland CAN.arktische-inseln
1870-1904|Territorium|Nordwestterritorien|CAN.saskatchewan CAN.alberta CAN.keewatin CAN.nordwestterritorien CAN.baffinland CAN.arktische-inseln
1905-1998|Territorium|Nordwestterritorien|CAN.keewatin CAN.nordwestterritorien CAN.baffinland CAN.arktische-inseln
1858-1946|Präsidentschaft|Bombay|IND.bombay IND.gujarat
1858-1946|Präsidentschaft|Madras|IND.madras IND.andhra IND.kerala
1858-1946|Provinz|Punjab|IND.ostpunjab PAK.lahore PAK.multan
1858-1946|Provinz|Vereinigte Provinzen|IND.lucknow IND.agra
1858-1946|Provinz|Bengalen|IND.kalkutta BGD
1858-1946|Provinz|Bihar|IND.bihar IND.jharkhand
1858-1946|Provinz|Assam|IND.assam IND.manipur
1858-1946|Provinz|Zentralprovinzen und Berar|IND.zentralprovinzen IND.nagpur
1858-1946|Fürstenstaaten|Rajputana|IND.jaipur IND.jodhpur
1858-1946|Fürstenstaat|Hyderabad|IND.hyderabad
1858-1946|Fürstenstaat|Maisur|IND.maisur
1858-1946|Fürstenstaat|Kaschmir|IND.kaschmir PAK.asad-kaschmir PAK.gilgit
1858-1946|Provinz|Nordwestliche Grenzprovinz|PAK.peschawar
1858-1946|Agentur|Belutschistan|PAK.belutschistan PAK.mekran
1912-1949|Provinz|Rehe|CHN.jehol
1912-1949|Provinz|Chahar|CHN.chahar
1912-1949|Provinz|Suiyuan|CHN.suiyuan
1912-1949|Provinz|Ningxia|CHN.yinchuan CHN.alashan
1912-1949|Provinz|Xing’an|CHN.hailar CHN.tongliao
1928-1949|Provinz|Xikang|CHN.xikang
1815-1949|Äußeres Gebiet|Tibet|CHN.lhasa CHN.chamdo CHN.ngari
1887-1954|Protektorat|Tonkin|VNM.hanoi VNM.haiphong VNM.tonkin-west
1887-1954|Protektorat|Annam|VNM.vinh VNM.hue VNM.qui-nhon VNM.hochland
1887-1954|Kolonie|Kotschinchina|VNM.saigon VNM.mekongdelta
1919-1962|Landesteil|Tripolitanien|LBY.tripolis LBY.misrata LBY.sirte LBY.ghadames
1919-1962|Landesteil|Kyrenaika|LBY.bengasi LBY.tobruk LBY.kufra
1848-1961|Département|Algier|DZA.algier DZA.djelfa
1848-1961|Territorium|Südterritorien|DZA.ouargla DZA.bechar DZA.tuat DZA.tamanrasset
1946-1966|Region|Nordregion|NGA.kano NGA.sokoto NGA.bornu NGA.mittelnigeria
1946-1966|Region|Westregion|NGA.lagos
1946-1966|Region|Ostregion|NGA.enugu
1815-1909|Kolonie|Kapkolonie|ZAF.westkap ZAF.ostkap ZAF.nordkap
1840-1909|Republik|Transvaal|ZAF.johannesburg ZAF.osttransvaal ZAF.nordtransvaal
1910-1993|Provinz|Kapprovinz|ZAF.westkap ZAF.ostkap ZAF.nordkap
1910-1993|Provinz|Transvaal|ZAF.johannesburg ZAF.osttransvaal ZAF.nordtransvaal
2014-2100|Republik|Krim|RUS.krim
`.trim().split('\n').map(l => { const [y, kind, name, keys] = l.split('|'); const [a, b] = y.split('-').map(Number); return { a, b, kind, name, keys }; });
export const HIST_KEYS = HIST.map(h => h.keys);

let base: [string, string][] = []; const cache = new Map<number, Gliederung>();
/** Heutige Einheiten setzen (aus generated/regionen.json) */
export function setRegionen(d: [string, string][]) { base = d; cache.clear(); }
export function regionen(W: World, year: number): Gliederung {
  const y = Math.max(1815, Math.min(2100, Math.floor(year))), hit = cache.get(y); if (hit) return hit;
  const G = new Map<string, { name: string; kind: string; p: number[] }>(); const at: string[] = [];
  const kindOf = (iso: string) => { const l = KIND[iso]; return l ? l.find(k => y <= k[0])![1] : 'Region'; };
  W.P.forEach((p, i) => { const [r, parts] = base[i] ?? ['', '']; const n = W.iso[p.iso].length; const grp = r && y >= (SEIT[p.iso] ?? 0) ? r : ''; at[i] = grp ? `${p.iso}|${grp}` : p.key; let g = G.get(at[i]); if (!g) { const own = n === 1 ? 'Landesgebiet' : kindOf(p.iso); G.set(at[i], g = { name: grp && (y >= 1990 || W.iso[p.iso].some(j => j !== i && base[j]?.[0] === r)) ? grp : p.name, kind: STAAT[p.key] > y && ['USA', 'CAN', 'AUS', 'BRA'].includes(p.iso) ? 'Territorium' : parts && !grp && n > 1 && ['CHE', 'MEX', 'VEN', 'NGA', 'NLD', 'BEL', 'IND'].includes(p.iso) ? 'Großregion' : own, p: [] }); } g.p.push(i); });
  for (const h of HIST) if (y >= h.a && y <= h.b) { const l = W.resolve(h.keys), k = `${h.a}|${h.name}|${h.kind}|${h.keys.slice(0, 12)}`; for (const i of l) { const g = G.get(at[i])!; g.p = g.p.filter(j => j !== i); if (!g.p.length) G.delete(at[i]); at[i] = k; } G.set(k, { name: h.name, kind: h.kind, p: l }); }
  const list: Region[] = [], of = new Int16Array(W.P.length);
  for (const g of G.values()) { let x = 0, yy = 0, w = 0; for (const i of g.p) { const q = W.P[i], m = Math.sqrt(q.km); x += q.x * m; yy += q.y * m; w += m; of[i] = list.length; } const one = g.p.length === 1 ? base[g.p[0]]?.[1] ?? '' : ''; const iso = W.P[g.p[0]].iso; list.push({ id: list.length, name: g.name, kind: g.kind, p: g.p, x: x / w, y: yy / w, iso, parts: one ? `${PLURAL[iso] ?? 'Verwaltungseinheiten'}: ${one}` : '' }); }
  const r = { list, of, year: y }; cache.set(y, r); return r;
}
