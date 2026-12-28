/** Grundversionen des 19. Jahrhunderts: 1815, 1860, 1871, 1900 */
import type { ScenarioDef, EventDef } from './types';
import { CORES19, GERMANS, cdefs } from './common';

/** RUS steht zuletzt, damit die Szenarien weitere Gebiete anhängen können */
const RUS19 = `POL: POL.warschau POL.masowien POL.bialystok POL.lodz POL.kalisch POL.kielce POL.lublin POL.tschenstochau
FIN: FIN
RUS: RUS UKR -UKR.lemberg -UKR.tarnopol -UKR.stanislau -UKR.karpatenukraine -UKR.czernowitz BLR EST LVA LTU -LTU.memelland MDA GEO ARM AZE KAZ -RUS.koenigsberg`;
const AUS19 = `AUS: AUT CZE HUN SVK SVN HRV ROU.klausenburg ROU.grosswardein ROU.szeklerland ROU.hermannstadt ROU.banat ROU.suedbukowina SRB.wojwodina UKR.lemberg UKR.tarnopol UKR.stanislau UKR.karpatenukraine UKR.czernowitz POL.krakau POL.przemysl ITA.suedtirol ITA.trentino ITA.triest ITA.friaul ITA.venetien`;
const TUR19 = `TUR: TUR BIH MKD KOS ALB BGR GRC CYP SYR LBN ISR PSX JOR IRQ KWT SRB.nis ROU.dobrudscha GEO.batum SAU.hedschas SAU.asir SAU.tabuk
ROM: ROU.bukarest ROU.ploiesti ROU.craiova ROU.galatz ROU.jassy
SER: SRB.belgrad SRB.zentralserbien
MTN: MNE
EGY: EGY
LBA: LBY
TUN: TUN`;
const LAT19 = `HAI: HTI
DOM: DOM
GUA: GTM
HON: HND
ELS: SLV
NIC: NIC
COS: CRI
COL: COL PAN
VEN: VEN
ECU: ECU
PEU: PER
BOL: BOL
PAR: PRY
CHL: CHL
ARG: ARG
URU: URY
BRA: BRA`;
/** Südamerika vor dem Salpeterkrieg (1879 bis 1884): Peru und Bolivien reichen weiter nach Süden, Bolivien ans Meer */
const LAT00 = LAT19.replace('BOL: BOL', 'BOL: BOL BRA.acre').replace('BRA: BRA', 'BRA: BRA -BRA.acre');
const LAT60 = LAT00.replace('PEU: PER', 'PEU: PER CHL.tarapaca').replace('BOL: BOL', 'BOL: BOL CHL.antofagasta').replace('CHL: CHL', 'CHL: CHL -CHL.tarapaca -CHL.antofagasta');
const CORE60 = '\nPEU: CHL.tarapaca\nBOL: CHL.antofagasta BRA.acre\n-CHL: CHL.tarapaca CHL.antofagasta\n-BRA: BRA.acre';
const SALPETER: EventDef[] = [
  { id: 'salpeter79', tag: 'CHL', from: '1879-04-05', when: 'exists BOL PEU|@BOL owns CHL.antofagasta|nowar BOL PEU', title: 'Salpeterkrieg', text: 'Bolivien besteuert chilenische Salpeterfirmen in Antofagasta, Peru hat einen geheimen Beistandspakt geschlossen. Es geht um Dünger, Schießpulver und die trockenste Wüste der Erde.', news: 'Chile erklärt Bolivien und Peru den Krieg.', opts: [{ n: 'In Antofagasta landen', hist: true, ai: 6, fx: 'war BOL Salpeterkrieg|war PEU|mod Seeherrschaft_im_Pazifik 1500 angriff=.25,landung=.25,marine=.2' }, { n: 'Ein Schiedsgericht anrufen', ai: 1, fx: 'rel BOL 15|rel PEU 15|stab 2|diverge 4' }] },
  { id: 'ancon83', tag: 'CHL', from: '1883-10-20', when: 'war PEU|ki PEU BOL', title: 'Vertrag von Ancón', text: 'Lima ist gefallen, in den Anden wird weitergekämpft. Der Friede soll die Salpeterprovinzen an Chile bringen und Bolivien vom Meer abschneiden.', news: 'Der Salpeterkrieg endet. Bolivien verliert den Zugang zum Meer.', opts: [{ n: 'Frieden mit Gebietsgewinn', hist: true, ai: 6, fx: 'peace PEU|peace BOL|take CHL.tarapaca CHL.antofagasta|stab 4' }, { n: 'Bolivien einen Hafen lassen', ai: 1, fx: 'peace PEU|peace BOL|take CHL.tarapaca|rel BOL 25|diverge 5' }] },
];
/** Nicht kolonisierte Großräume Afrikas; stark vereinfachte Sammelnamen */
const AFR19 = `MAR: MAR
ETH: ETH ERI
SOK: NGA.sokoto NGA.kano NGA.mittelnigeria NER.niamey NER.agadez CMR.nordkamerun
ASA: GHA.kumasi GHA.tamale
BEN: BEN TGO NGA.lagos NGA.enugu
MLI: MLI BFA GIN.kankan MRT SEN GMB
GIN: GIN.conakry CIV
TCD: TCD NER.zinder NGA.bornu CAF
SUD: SDN SDS
SOM: SOM SOL DJI
OMA: OMN ARE TZA.sansibar TZA.daressalam TZA.tanga KEN.mombasa
UGA: UGA RWA BDI KEN.nairobi KEN.nordkenia TZA.tabora TZA.suedtanganjika
COD: COD COG GAB CMR.jaunde CMR.duala CMR.britisch-kamerun AGO.ostangola ZMB
ZIM: ZWE MWI MOZ.nampula
BWA: BWA NAM
ZUL: ZAF.natal ZAF.osttransvaal SWZ
LES: ZAF.oranje-freistaat ZAF.johannesburg ZAF.nordtransvaal LSO
MDG: MDG COM
LIB: LBR`;
const AFRC = `
SOK mon|Kalifat||tech -25;d inf:5 kav:4;slots 1
ASA mon|Königreich||tech -25;d inf:4;slots 1
BEN mon|Königreich||name Dahomey, Benin und Oyo;tech -30;d inf:3;slots 1
MLI mon|Emirate||name Reiche am Niger und Senegal;tech -30;d inf:4 kav:2;slots 1
GIN mon|Fürstentümer||name Oberguinea;tech -35;d inf:2;slots 1
TCD mon|Sultanate||name Bornu und Wadai;tech -30;d inf:3 kav:2;slots 1
SUD mon|Sultanate||name Sudan;tech -30;d inf:3;slots 1
SOM mon|Sultanate||name Somalische Sultanate;tech -30;d inf:2;slots 1
UGA mon|Königreiche||name Königreiche der Großen Seen;tech -40;d inf:3;slots 1
COD mon|Königreiche||name Reiche des Kongobeckens;tech -40;d inf:3;slots 1
ZIM mon|Königreiche||name Reiche am Sambesi;tech -40;d inf:3;slots 1
BWA mon|Häuptlingstümer||name Kalahari und Namib;tech -40;d inf:1;slots 1
ZUL mon|Königreich||tech -35;d inf:5;slots 1
LES mon|Königreiche||name Sotho und Tswana;tech -40;d inf:2;slots 1
MDG mon|Königreich||name Merina-Königreich;tech -25;d inf:3;slots 1
ETH mon|Kaiserreich||tech -25;d inf:6 kav:1;slots 1;sp kaiserreich-aeth
LIB dem|Republik||tech -15;d inf:1;slots 1
MAR mon|Sultanat||tech -20;d inf:4 kav:2;slots 1`;
const PAC19 = `TON: PYF
FJI: FJI
WSM: WSM
TON: TON
SLB: SLB VUT NCL
KIR: KIR NRU MHL
PLW: PLW FSM
PNG: PNG IDN.west-neuguinea IDN.vogelkop
HAW: USA.hawaii`;
const PACC = `
FJI,WSM,TON,SLB,KIR,PLW mon|Häuptlingstümer||tech -40;d gar:1;slots 1
KIR mon|||name Gilbertinseln;adj gilbertesisch
PNG mon|Unverbundene Gemeinschaften||name Neuguinea;tech -60;d gar:1;slots 1
HAW mon|Königreich||tech -20;d gar:1;slots 1`;
/** Länderzeilen ohne die genannten Staaten */
export const ohne = (x: string, tags: string) => x.split('\n').map(l => { const m = l.match(/^([A-Z,]+)( .*)$/); if (!m) return l; const r = m[1].split(',').filter(t => !tags.split(' ').includes(t)); return r.length ? r.join(',') + m[2] : ''; }).join('\n');
const DEUTSCH = (ov = '') => `
BAY,SAC,WUE,HAN,BAD,HES,MEK,THU,OLB mon|Deutscher Bundesstaat||st 62;slots 1${ov}`;
const NAMES = 'Kleinere Staaten und abhängige Gebiete tragen erzeugte Namen für ihr Staatsoberhaupt. Kaum zentral verwaltete Räume sind zu Sammelgebieten zusammengefasst; das ist eine grobe Vereinfachung und wird der Vielfalt dort nicht gerecht.';

// ------------------------------------------------------------------ 1815
const E15: EventDef[] = [
  { id: 'florida19', tag: 'SPR', from: '1819-02-22', when: 'owns USA.florida|exists USA', title: 'Florida wird verkauft', text: 'Madrid kann die Halbinsel nicht mehr halten. Washington bietet an, Forderungen gegen Spanien zu übernehmen.', news: 'Spanien tritt Florida an die Vereinigten Staaten ab.', opts: [{ n: 'Abtreten', hist: true, ai: 6, fx: 'give USA USA.florida|rel USA 25|money 1' }, { n: 'Behalten', ai: 1, fx: 'rel USA -25|ws 5' }] },
  { id: 'oregon46', tag: 'USA', from: '1846-06-15', when: '@ENG owns USA.oregon|nowar ENG', title: 'Der Oregon-Vertrag', text: 'Seit 1818 beanspruchen Briten und Amerikaner das Oregon-Gebiet gemeinsam. „Vierundfünfzig vierzig oder Krieg“, rufen die einen. Der 49. Breitengrad liegt näher.', news: 'Großbritannien und die USA teilen das Oregon-Gebiet am 49. Breitengrad.', opts: [{ n: 'Teilung am 49. Breitengrad', hist: true, ai: 6, fx: 'take USA.washington USA.oregon USA.idaho|rel ENG 15' }, { n: 'Alles fordern', ai: 1, fx: 'rel ENG -35|goal ENG|tension 4' }] },
  { id: 'mexiko46', tag: 'USA', from: '1846-05-13', when: 'exists MEX|@MEX owns USA.nordkalifornien|nowar MEX', title: 'Krieg mit Mexiko', text: 'Der Präsident will Kalifornien und hat Truppen in umstrittenes Gebiet geschickt. Nun ist geschossen worden. Der Abgeordnete Lincoln fragt, auf wessen Boden eigentlich.', news: 'Die USA erklären Mexiko den Krieg.', opts: [{ n: 'Den Krieg erklären', hist: true, ai: 6, fx: 'war MEX Mexikanisch-Amerikanischer_Krieg|mod Feldzug_nach_Mexiko 700 angriff=.3,versorgung=.2' }, { n: 'Verhandeln', ai: 1, fx: 'rel MEX 15|stab 2|diverge 4' }] },
  { id: 'guadalupe48', tag: 'USA', from: '1848-02-02', when: 'war MEX|ki MEX', title: 'Vertrag von Guadalupe Hidalgo', text: 'Mexiko-Stadt ist besetzt oder erschöpft. Der Norden des Landes soll den Besitzer wechseln, gegen fünfzehn Millionen Dollar.', news: 'Mexiko verliert seinen gesamten Norden an die USA.', opts: [{ n: 'Den Vertrag schließen', hist: true, ai: 6, fx: 'peace MEX|take USA.nordkalifornien USA.suedkalifornien USA.arizona USA.new-mexico USA.nevada USA.utah USA.westtexas USA.osttexas USA.colorado|rel MEX -30' }, { n: 'Alte Grenze anerkennen', ai: 1, fx: 'peace MEX|rel MEX 30|diverge 6' }] },
  { id: 'heilige_allianz', tag: 'RUS', from: '1815-09-26', title: 'Heilige Allianz', text: 'Zar Alexander schlägt den Monarchen von Österreich und Preußen einen Bund vor. Er soll Revolutionen im Keim ersticken.', news: 'Russland, Österreich und Preußen schließen die Heilige Allianz.', opts: [{ n: 'Den Bund schließen', hist: true, ai: 5, fx: 'faction Heilige_Allianz AUS PRE|stab 4|relall 6 monarchie' }, { n: 'Freie Hand behalten', ai: 1, fx: 'pp 60|rel AUS -10' }] },
  { id: 'wartburg', tag: 'PRE', from: '1817-10-18', title: 'Studenten auf der Wartburg', text: 'Studenten fordern Einheit und Verfassung. Einige verbrennen Bücher, die sie für undeutsch halten.', news: 'Auf der Wartburg fordern Studenten ein geeintes Deutschland.', opts: [{ n: 'Die Bewegung überwachen', hist: true, ai: 4, fx: 'stab 3|party demokratie 3' }, { n: 'Die versprochene Verfassung gewähren', ai: 1, fx: 'party demokratie 14|stab -6|relall 5 demokratie|diverge 6' }] },
  { id: 'sanmartin', tag: 'ARG', from: '1816-07-09', title: 'Unabhängigkeit am Río de la Plata', text: 'Der Kongress von Tucumán erklärt die Trennung von Spanien. San Martín sammelt ein Heer am Fuß der Anden.', news: 'Die Vereinigten Provinzen am Río de la Plata erklären ihre Unabhängigkeit.', opts: [{ n: 'Unabhängigkeit', hist: true, ai: 5, fx: 'ws 15|stab 6|div inf 2|rel SPR -40' }, { n: 'Ausgleich mit Madrid suchen', ai: 1, fx: 'rel SPR 30|stab -5' }] },
  { id: 'chacabuco', tag: 'SPR', from: '1818-02-12', title: 'Die Kolonien lösen sich', text: 'Chile ist verloren, in Neugranada siegt Bolívar. Die Kassen sind leer, die Soldaten in Cádiz meutern.', news: 'Chile sagt sich von Spanien los.', opts: [{ n: 'Chile aufgeben', hist: true, ai: 4, fx: 'release CHL|stab -4' }, { n: 'Um jeden Preis halten', ai: 1, fx: 'money -4|ws -8|div inf 2' }] },
  { id: 'boyaca', tag: 'SPR', from: '1819-08-07', title: 'Schlacht von Boyacá', text: 'Simón Bolívar hat mit einem Marsch über die Anden das Vizekönigreich Neugranada zu Fall gebracht.', news: 'Bolívar gründet Großkolumbien.', opts: [{ n: 'Neugranada räumen', hist: true, ai: 5, fx: 'release COL|release VEN|release ECU|ws -10' }, { n: 'Ein neues Heer entsenden', ai: 1, fx: 'money -5|equip inf -4000|stab -8' }] },
  { id: 'mexiko21', tag: 'SPR', from: '1821-09-27', title: 'Mexiko bricht mit Spanien', text: 'Royalisten und Aufständische einigen sich in Mexiko auf die Unabhängigkeit.', news: 'Mexiko und Peru werden unabhängig.', opts: [{ n: 'Hinnehmen', hist: true, ai: 5, fx: 'release MEX|release PEU|release BOL|release GUA|stab -6' }, { n: 'Reform des Reichs mit Cortes für alle', ai: 1, fx: 'party demokratie 12|stab -4|diverge 8' }] },
  { id: 'brasilien22', tag: 'POR', from: '1822-09-07', title: 'Der Ruf von Ipiranga', text: 'Kronprinz Pedro bleibt in Brasilien und erklärt die Unabhängigkeit.', news: 'Brasilien wird ein eigenes Kaiserreich.', opts: [{ n: 'Anerkennen', hist: true, ai: 5, fx: 'release BRA' }, { n: 'Union der Kronen', ai: 1, fx: 'stab -4|diverge 6' }] },
  { id: 'griechen21', tag: 'TUR', from: '1821-03-25', title: 'Aufstand der Griechen', text: 'Auf der Peloponnes weht die Fahne der Unabhängigkeit. Massaker auf beiden Seiten erschüttern Europa.', news: 'Die Griechen erheben sich gegen die osmanische Herrschaft.', opts: [{ n: 'Mit Gewalt vorgehen', hist: true, ai: 5, fx: 'civilwar GRE GRC.athen GRC.peloponnes GRC.epirus|relall -8' }, { n: 'Selbstverwaltung anbieten', ai: 1, fx: 'release GRE 2|stab -8|diverge 6' }] },
  { id: 'monroe', tag: 'USA', from: '1823-12-02', title: 'Monroe-Doktrin', text: 'Präsident Monroe erklärt den Doppelkontinent zur Einflusszone, in der Europas Mächte nichts mehr zu suchen haben.', news: 'Die USA verbitten sich jede Einmischung Europas in Amerika.', opts: [{ n: 'Doktrin verkünden', hist: true, ai: 5, fx: 'guar MEX COL ARG|pp 60|rel SPR -20' }, { n: 'Mit London gemeinsam handeln', ai: 1, fx: 'rel ENG 30' }] },
];
export const S1815: ScenarioDef = {
  id: '1815', year: 1815, start: '1815-06-19', end: '1850-12-31', title: '1815', sub: 'Die Ordnung von Wien', status: 'grund', tension: 6,
  text: 'Napoleon ist bei Waterloo geschlagen. Fünf Mächte haben in Wien die Karte Europas neu gezeichnet und wollen Revolutionen für immer verhindern. Doch in Deutschland, Italien, Polen und Amerika träumen Menschen von Verfassung, Einheit und Unabhängigkeit.',
  points: ['Deutscher Bund, zersplittertes Italien, Kongresspolen', 'Spaniens Reich in Amerika vor dem Zerfall', 'Ostindien-Kompanie, Marathen und Sikh-Reich in Indien'],
  owners: `${GERMANS}
${AUS19} ITA.lombardei
${RUS19} KAZ -KAZ.alma-ata -KAZ.tschimkent -KAZ.ksyl-orda -RUS.amur -RUS.chabarowsk -RUS.nikolajewsk -RUS.wladiwostok -RUS.tannu-tuwa -RUS.suedsachalin -RUS.nordsachalin -GEO -ARM -AZE
RUS: GEO AZE.baku AZE.gandscha USA.alaska USA.westalaska RUS.krim
${TUR19}
ALG: DZA
FRA: FRA -FRA.savoyen -FRA.nizza SPM
SAR: ITA.piemont ITA.ligurien ITA.sardinien FRA.savoyen FRA.nizza
TOS: ITA.toskana
MOD: ITA.emilia
PAP: ITA.romagna ITA.marken-umbrien ITA.latium
SIC: ITA.kampanien ITA.apulien ITA.kalabrien ITA.palermo ITA.catania ITA.abruzzen
SUI: CHE
HOL: NLD CUW SUR BEL LUX IDN -IDN.west-neuguinea -IDN.vogelkop
DEN: DNK FRO GRL ISL DEU.schleswig DEU.holstein
SWE: SWE
NOR: NOR
SPR: ESP CUB PRI PHL MEX USA.nordkalifornien USA.suedkalifornien USA.arizona USA.new-mexico USA.nevada USA.utah USA.westtexas USA.osttexas USA.colorado USA.florida COL PAN VEN ECU PER CHL GTM HND SLV NIC CRI DOM GNQ GUM MNP
POR: PRT BRA AGO.luanda AGO.benguela AGO.cabinda MOZ.lourenco-marques MOZ.beira GNB CPV STP MAC IND.goa TLS
ENG: GBR IRL GIB MLT GRC.ionische-inseln CAN USA.washington USA.oregon USA.idaho JAM BHS TTO BRB BLZ GUY BMU FLK SLE GHA.accra SEN.dakar GMB ZAF.westkap ZAF.ostkap ZAF.nordkap MUS SYC IOT LKA MDV AUS NZL
RAJ: IND.kalkutta IND.bihar IND.jharkhand IND.orissa IND.assam IND.lucknow IND.agra IND.delhi IND.madras IND.andhra IND.bombay IND.kerala IND.maisur IND.andamanen BGD
MRA: IND.nagpur IND.zentralprovinzen IND.gujarat IND.hyderabad IND.jaipur IND.jodhpur
PUN: PAK.lahore PAK.multan IND.ostpunjab
AFG: AFG PAK.peschawar PAK.belutschistan PAK.mekran PAK.sind PAK.asad-kaschmir PAK.gilgit IND.kaschmir
NEP: NPL IND.sikkim
BHU: BTN
BRM: MMR IND.manipur
SIA: THA LAO KHM.battambang MYS.nordmalaya
VIN: VNM KHM.phnom-penh
MAL: MYS.perak MYS.kuala-lumpur MYS.johor MYS.sarawak MYS.nordborneo SGP
BRN: BRN
IRN: IRN ARM AZE.nachitschewan BHR
NED: SAU.nadschd SAU.al-hasa QAT
RAS: SAU.dschabal-schammar
YEM: YEM
QNG: CHN MNG TWN HKG RUS.amur RUS.chabarowsk RUS.nikolajewsk RUS.wladiwostok RUS.nordsachalin RUS.tannu-tuwa KAZ.alma-ata
KOR: KOR PRK
JAP: JPN RUS.suedsachalin RUS.kurilen
KOK: UZB.taschkent UZB.fergana KGZ KAZ.tschimkent KAZ.ksyl-orda TJK.pamir
BUC: UZB.samarkand UZB.buchara TJK.stalinabad
CHV: UZB.karakalpakien TKM
USA: USA.neuengland USA.new-hampshire USA.vermont USA.massachusetts USA.connecticut USA.rhode-island USA.chesapeake USA.delaware USA.upstate-new-york USA.new-york-city USA.ohio USA.pennsylvania USA.virginia USA.north-carolina USA.south-carolina USA.georgia USA.alabama USA.mississippi USA.louisiana USA.tennessee USA.kentucky USA.west-virginia USA.new-jersey USA.indiana USA.illinois USA.michigan USA.wisconsin USA.missouri USA.arkansas USA.iowa USA.minnesota USA.north-dakota USA.south-dakota USA.nebraska USA.kansas USA.oklahoma USA.montana USA.wyoming USA.idaho UMI
HAI: HTI
ARG: ARG BOL URY CHL.antofagasta
SPR: BRA.acre
PAR: PRY
${AFR19.replace('MLI: MLI BFA GIN.kankan MRT SEN GMB', 'MLI: MLI BFA GIN.kankan MRT')}
MDG: FRA.mayotte
${PAC19}
ENG: SEN.dakar GMB`,
  cores: CORES19 + '\n-IND: IND PAK BGD\nPEU: CHL.tarapaca BRA.acre\n-CHL: CHL.tarapaca CHL.antofagasta\n-BRA: BRA.acre',
  latent: ['GRE', 'BEL', 'MEX', 'COL', 'VEN', 'ECU', 'PEU', 'BOL', 'CHL', 'BRA', 'GUA', 'IRE', 'ITA', 'GER', 'BUL', 'HUN', 'CZE', 'UKR', 'URU', 'CUB', 'PHI', 'DOM', 'IND', 'LBY'].filter(t => t !== 'LBY'),
  c: cdefs(`${AFRC}${PACC}${DEUTSCH(';sp zollverein')}
ENG dem|Parlamentarische Monarchie|Georg III.|st 66;ws 40;d inf:14 kav:3 gar:8;n BB:70 CA:90 DD:120;tr 240;slots 5;sp empire;x Herrin der Meere und erste Industrienation. Deine Flotte reicht überallhin, dein Heer ist klein. Irland und das Elend der Fabrikstädte bleiben ungelöst.
FRA mon|Restaurierte Monarchie|Ludwig XVIII.|st 42;ws 18;d inf:18 kav:4;n BB:30 CA:30 DD:30;slots 4;sp siegesopfer;x Besiegt, besetzt, aber noch immer das volkreichste Land Westeuropas. Sichere den Thron, oder lass die Ideen von 1789 wieder aufleben.
AUS mon|Kaisertum|Franz I.|st 62;ws 35;d inf:28 kav:6;n CA:5 DD:6;slots 3;sp wienerordnung vielvoelker;x Metternichs Österreich hält die Ordnung von Wien zusammen. Nationalismus ist für dein Vielvölkerreich die größte Gefahr.
PRE mon|Königreich|Friedrich Wilhelm III.|st 60;ws 45;d inf:22 kav:5;slots 4;sp deutscher-dualismus heeresreform;x Vergrößert, aber zweigeteilt. Reformen haben Heer und Verwaltung erneuert. Wer führt Deutschland: Wien oder Berlin?
RUS mon|Autokratie|Alexander I.|st 60;ws 45;d inf:48 kav:14 gar:6;n BB:28 CA:20 DD:20;slots 2;sp weites-land autokratie;x Die stärkste Landmacht Europas. Leibeigenschaft und Rückständigkeit bremsen das Riesenreich.
TUR mon|Sultanat|Mahmud II.|name Osmanisches Reich;adj osmanisch;cap TUR.konstantinopel;st 40;ws 40;d inf:20 kav:6 gar:4;n BB:12 CA:12 DD:10;slots 1;sp kranker-mann;x Provinzen entgleiten, Janitscharen blockieren Reformen. Kannst du das Reich erneuern?
SPR mon|Absolute Monarchie|Ferdinand VII.|st 38;ws 30;d inf:14 kav:2 gar:10;n BB:16 CA:14 DD:10;slots 2;sp dunkles-jahrzehnt;x Der König hat die Verfassung aufgehoben. In Amerika kämpfen deine Heere gegen die Unabhängigkeit.
POR mon|Königreich|Johann VI.|st 48;d inf:6 gar:5;n BB:8 CA:8 DD:6;slots 1
HOL mon|Königreich der Vereinigten Niederlande|Wilhelm I.|name Vereinigte Niederlande;st 58;d inf:7 kav:1 gar:4;n BB:12 CA:12 DD:10;slots 3
DEN mon|Königreich|Friedrich VI.|st 60;d inf:4;n CA:3 DD:6;slots 2
SWE mon|Königreich|Karl XIII.|st 62;d inf:6;n BB:8 CA:6 DD:8;slots 2
NOR mon|Königreich in Personalunion||st 62;d inf:2;over SWE:3
SUI dem|Eidgenossenschaft||st 64;sp milizheer neutralitaet;d inf:4;slots 2
SAR mon|Königreich|Viktor Emanuel I.|st 58;d inf:6 kav:1;slots 2;x Das einzige italienische Königreich mit einheimischer Dynastie. Von hier könnte Italiens Einigung ausgehen.
SIC mon|Königreich|Ferdinand I.|st 46;d inf:6;n BB:2 CA:4 DD:4;slots 1
PAP mon|Kirchenstaat|Pius VII.|st 52;d inf:1;slots 1
TOS,MOD mon|Herzogtum||st 54;d inf:1;slots 1
USA dem|Bundesrepublik|James Madison|st 62;ws 30;d inf:5 kav:1;n CA:8 DD:14;slots 3;sp isolation;x Junge Republik mit unendlichem Hinterland. Der Westen lockt, die Sklaverei spaltet das Land.
POL mon|Königreich in Personalunion||name Kongresspolen;st 46;d inf:3 kav:1;over RUS:2
FIN mon|Großfürstentum||name Großfürstentum Finnland;st 62;d inf:1;over RUS:2
RAJ aut|Ostindien-Kompanie|Lord Hastings|name Britische Ostindien-Kompanie;st 50;ws 40;d inf:12 kav:2;over ENG:1;slots 1
EGY mon|Osmanisches Paschalik|Muhammad Ali|st 58;ws 45;d inf:7 kav:2;n CA:3 DD:5;over TUR:2;slots 2;x Muhammad Ali baut Heer, Schulen und Fabriken nach europäischem Vorbild. Wann wirst du stärker als dein Sultan?
SER mon|Fürstentum|Miloš Obrenović|st 46;d inf:2;over TUR:1
ROM mon|Donaufürstentümer||name Walachei und Moldau;st 46;d inf:1;over TUR:1
MTN mon|Fürstbistum||d inf:1
ALG,TUN,LBA mon|Regentschaft||d inf:3;n DD:5;over TUR:3;slots 1;tech -15
ALG mon|||name Regentschaft Algier
TUN mon|||name Regentschaft Tunis
LBA mon|||name Regentschaft Tripolis
QNG mon|Kaiserreich der Qing|Jiaqing|st 58;ws 25;d inf:36 kav:14 gar:10;n DD:12;slots 1;tech -30;sp boxer;x Das bevölkerungsreichste Land der Erde hält sich für die Mitte der Welt. Vor Kanton warten Europas Händler, mit Opium im Laderaum.
JAP mon|Tokugawa-Shogunat|Tokugawa Ienari|st 70;ws 25;d inf:12;slots 1;tech -25;sp neutralitaet;x Seit zwei Jahrhunderten abgeschlossen. Wie lange noch?
KOR mon|Königreich Joseon||tech -30;d inf:4;slots 1
MRA mon|Fürstenbund|Baji Rao II.|st 40;ws 45;d inf:8 kav:6;slots 1;tech -15
PUN mon|Maharadschat|Ranjit Singh|st 64;ws 55;d inf:8 kav:3;slots 2;tech -8
AFG mon|Durrani-Reich||st 34;d inf:4 kav:4;slots 1;tech -20
IRN mon|Kadscharen-Monarchie|Fath Ali Schah|st 46;d inf:8 kav:4;slots 1;tech -20;name Persien;adj persisch
SIA mon|Königreich|Rama II.|tech -20;d inf:6;slots 1
VIN mon|Kaiserreich Nguyen|Gia Long|name Vietnam;adj vietnamesisch;tech -15;d inf:7;n DD:6;slots 1
BRM mon|Königreich Konbaung||tech -20;d inf:6;slots 1
MAL mon|Sultanate||name Malaiische Sultanate;tech -25;d inf:2;slots 1
NED mon|Erster Saudischer Staat||tech -25;d inf:2 kav:2;slots 1
RAS,YEM,OMA mon|Emirat||tech -25;d inf:2;slots 1
KOK,BUC,CHV mon|Khanat||tech -30;d inf:1 kav:3;slots 1
BRN,BHU mon|||tech -30;d gar:1;slots 1
NEP mon|Königreich||tech -20;d inf:3;slots 1
ARG aut|Vereinigte Provinzen||name Vereinigte Provinzen am Río de la Plata;st 44;ws 50;d inf:4 kav:2;slots 1
PAR aut|Diktatur|José Gaspar de Francia|d inf:2;slots 1
HAI dem|Republik|Alexandre Pétion|d inf:2;slots 1`),
  factions: [{ n: 'Quadrupelallianz', m: ['ENG', 'AUS', 'PRE', 'RUS'] }], wars: [{ n: 'Südamerikanischer Unabhängigkeitskrieg', att: ['ARG'], def: ['SPR'] }],
  pacts: [['garantie', 'AUS', 'TOS'], ['garantie', 'AUS', 'MOD'], ['garantie', 'AUS', 'PAP'], ['garantie', 'AUS', 'SIC'], ['garantie', 'AUS', 'BAY'], ['garantie', 'AUS', 'SAC'], ['garantie', 'AUS', 'WUE'], ['garantie', 'PRE', 'HES'], ['garantie', 'PRE', 'MEK'], ['garantie', 'PRE', 'THU'], ['garantie', 'ENG', 'HAN'], ['garantie', 'ENG', 'POR'], ['garantie', 'ENG', 'HOL']], rel: [['ENG', 'HAN', 60], ['PRE', 'AUS', 15], ['RUS', 'TUR', -45], ['FRA', 'ENG', -20], ['AUS', 'SAR', 5], ['SPR', 'POR', 15], ['ENG', 'USA', -15], ['RUS', 'IRN', -40]],
  picks: ['AUS', 'PRE', 'ENG', 'FRA', 'RUS', 'TUR', 'SAR', 'USA', 'QNG', 'EGY', 'SPR'], events: E15,
  notes: 'Die 39 Mitglieder des Deutschen Bundes sind auf elf Staaten zusammengefasst. Westliche Grenzen Nordamerikas folgen europäischen Ansprüchen, nicht der tatsächlichen Kontrolle durch indigene Völker. ' + NAMES,
};

// ------------------------------------------------------------------ 1860
const E60: EventDef[] = [
  { id: 'alaska67', tag: 'RUS', from: '1867-03-30', when: 'owns USA.alaska|exists USA|nowar USA', title: 'Alaska steht zum Verkauf', text: 'Die Pelze sind weniger geworden, und im Kriegsfall wäre die Kolonie nicht zu halten. Washington bietet 7,2 Millionen Dollar. Die Menschen, die dort leben, fragt niemand.', news: 'Russland verkauft Alaska an die Vereinigten Staaten.', opts: [{ n: 'Verkaufen', hist: true, ai: 6, fx: 'give USA USA.alaska USA.westalaska|money 3|rel USA 25' }, { n: 'Behalten', ai: 1, fx: 'rel USA -5|diverge 3' }] },
  ...SALPETER,
  { id: 'savoyen60', tag: 'SAR', from: '1860-03-24', title: 'Der Preis der Hilfe', text: 'Napoleon III. verlangt für seine Waffenhilfe Savoyen und Nizza. Dafür duldet er den Anschluss Mittelitaliens.', news: 'Sardinien-Piemont tritt Savoyen und Nizza ab und gewinnt Mittelitalien.', opts: [{ n: 'Tauschen', hist: true, ai: 5, fx: '@FRA take FRA.savoyen FRA.nizza|annex TOS core|annex MOD core|take ITA.romagna|rel FRA 20|rel AUS -20' }, { n: 'Kein Fußbreit', ai: 1, fx: 'rel FRA -40|ws 10' }] },
  { id: 'garibaldi60', tag: 'SAR', from: '1860-05-11', when: 'exists SIC', title: 'Der Zug der Tausend', text: 'Garibaldi landet mit tausend Freiwilligen auf Sizilien. Offiziell weiß Turin von nichts.', news: 'Garibaldi erobert Sizilien. Das Königreich beider Sizilien bricht zusammen.', opts: [{ n: 'Garibaldi unterstützen', hist: true, ai: 5, fx: 'annex SIC core|take ITA.marken-umbrien|name Königreich_Italien|tension 5|ws 12|stab 5' }, { n: 'Ihn aufhalten', ai: 1, fx: 'rel SIC 20|stab -8|rel FRA 10' }] },
  { id: 'sezession', tag: 'USA', from: '1861-04-12', w: 10, title: 'Schüsse auf Fort Sumter', text: 'Nach der Wahl Abraham Lincolns haben elf Südstaaten die Union verlassen, um die Sklaverei zu erhalten. Nun schießen ihre Kanonen.', news: 'In den USA beginnt der Bürgerkrieg um Union und Sklaverei.', opts: [{ n: 'Die Union verteidigen', hist: true, ai: 6, fx: 'civilwar CSA USA.virginia USA.north-carolina USA.south-carolina USA.georgia USA.florida USA.alabama USA.mississippi USA.louisiana USA.arkansas USA.tennessee USA.osttexas USA.westtexas|leader Abraham_Lincoln|@CSA leader Jefferson_Davis|@CSA div inf 14|@CSA div kav 3|@CSA equip inf 12000|@CSA mod Verteidigung_der_Heimat 1400 abwehr=.45,zaeh=.25|mod Unerfahrene_Armee 640 angriff=-.3|div inf 14|law wehr 3|ws 30|tension 5' }, { n: 'Freikauf und schrittweise Abschaffung', ai: 1, fx: 'money -10|stab -12|party demokratie 5|diverge 15|relall 8' }] },
  { id: 'emanzipation', tag: 'USA', from: '1863-01-01', when: 'war CSA', title: 'Emanzipationsproklamation', text: 'Lincoln erklärt die Versklavten in den Rebellenstaaten für frei. Schwarze Soldaten treten in die Unionsarmee ein.', news: 'Lincoln erklärt die Versklavten der Südstaaten für frei.', opts: [{ n: 'Unterzeichnen', hist: true, ai: 6, fx: 'ws 10|div inf 5|relall 10 demokratie|mod Kampf_um_die_Freiheit 900 angriff=.12,rekruten=.15' }, { n: 'Noch warten', ai: 1, fx: 'stab 2|ws -6' }] },
  { id: 'bauern61', tag: 'RUS', from: '1861-03-03', title: 'Befreiung der Leibeigenen', text: 'Über zwanzig Millionen Menschen sollen frei werden, müssen das Land aber jahrzehntelang abbezahlen.', news: 'Zar Alexander II. hebt die Leibeigenschaft auf.', opts: [{ n: 'Manifest unterzeichnen', hist: true, ai: 6, fx: 'stab -4|mod Große_Reformen 3650 steuern=.05,forschung=.08,rekruten=.1|relall 6' }, { n: 'Land ohne Ablösung verteilen', ai: 1, fx: 'stab -10|party demokratie 8|mod Freie_Bauern 3650 nahrung=.08,steuern=-.05,rekruten=.15|diverge 8' }] },
  { id: 'bismarck62', tag: 'PRE', from: '1862-09-23', title: 'Berufung Bismarcks', text: 'Der Landtag verweigert das Geld für die Heeresreform. Der König denkt an Rücktritt, da trifft Otto von Bismarck in Berlin ein.', news: 'Otto von Bismarck wird preußischer Ministerpräsident.', opts: [{ n: 'Bismarck berufen', hist: true, ai: 6, fx: 'pp 120|stab -4|mod Heeresreform_Roons 3000 org=.12,ausbildung=.15,tempo=.08|ws 10' }, { n: 'Dem Parlament nachgeben', ai: 1, fx: 'ideo demokratie Parlamentarische_Monarchie|stab 4|relall 10 demokratie|diverge 12' }] },
  { id: 'duppel', tag: 'PRE', from: '1864-02-01', w: 5, when: 'exists DEN|nowar DEN', title: 'Schleswig und Holstein', text: 'Dänemark will Schleswig fest eingliedern. Preußen und Österreich stellen ein Ultimatum.', news: 'Preußen und Österreich marschieren in Schleswig ein.', opts: [{ n: 'Gemeinsam mit Österreich eingreifen', hist: true, ai: 5, fx: 'war DEN Deutsch-Dänischer_Krieg|@AUS war DEN|@DEN mod Übermacht_der_Gegner 200 abwehr=-.2|tension 3' }, { n: 'Den Streit vor die Mächte bringen', ai: 1, fx: 'rel DEN 10|rel ENG 15' }] },
  { id: 'koeniggraetz', tag: 'PRE', from: '1866-06-14', w: 8, when: 'exists AUS|nowar AUS|ideo monarchie', title: 'Bruderkrieg', text: 'Der Streit um Holstein ist nur der Anlass. Es geht um die Führung in Deutschland.', news: 'Preußen und Österreich kämpfen um die Vorherrschaft in Deutschland.', opts: [{ n: 'Den Deutschen Bund sprengen', hist: true, ai: 5, fx: 'war AUS Deutscher_Krieg|war HAN|war SAC|war HES|@SAR war AUS|mod Zündnadelgewehr_und_Eisenbahn 200 angriff=.3,tempo=.25,org=.15|tension 8' }, { n: 'Ausgleich mit Wien', ai: 1, fx: 'rel AUS 40|stab 4' }] },
  { id: 'meiji68', tag: 'JAP', from: '1868-01-03', w: 6, title: 'Rückkehr des Kaisers', text: 'Schwarze Schiffe haben Japans Abschottung gebrochen. Junge Samurai fordern die Entmachtung des Shoguns.', news: 'In Japan endet das Shogunat. Kaiser Meiji übernimmt die Macht.', opts: [{ n: 'Meiji-Restauration', hist: true, ai: 6, fx: 'leader Kaiser_Meiji|spirit meiji|stab -6|bonus 200|slots 1|law recht 1' }, { n: 'Das Shogunat reformieren', ai: 1, fx: 'stab 5|bonus 60' }] },
];
export const S1860: ScenarioDef = {
  id: '1860', year: 1860, start: '1860-01-01', end: '1890-12-31', title: '1860', sub: 'Blut und Eisen', status: 'grund', tension: 12,
  text: 'Eisenbahnen und Telegrafen verändern die Welt. Italien steht vor der Einigung, in Deutschland ringen Wien und Berlin um die Vorherrschaft, die Vereinigten Staaten treiben auf den Bürgerkrieg zu und in China toben Taiping-Aufstand und Opiumkrieg.',
  points: ['Italienische und deutsche Einigung', 'Weg in den Amerikanischen Bürgerkrieg', 'Taiping-Aufstand und die Öffnung Japans'],
  owners: `${GERMANS}
${AUS19}
${RUS19} KAZ -KAZ.tschimkent -RUS.wladiwostok -RUS.tannu-tuwa -RUS.suedsachalin -RUS.kurilen
RUS: USA.alaska USA.westalaska RUS.krim
${TUR19}
RUS: MDA.transnistrien MDA.beltz MDA.kischinau
ROM: UKR.budschak
GRE: GRC -GRC.thessalien -GRC.epirus -GRC.ionische-inseln -GRC.westmakedonien -GRC.thessaloniki -GRC.westthrakien -GRC.kreta -GRC.aegaeische-inseln -GRC.dodekanes
FRA: FRA -FRA.savoyen -FRA.nizza DZA NCL PYF SPM SEN.dakar GAB
SAR: ITA.piemont ITA.ligurien ITA.sardinien ITA.lombardei FRA.savoyen FRA.nizza
TOS: ITA.toskana
MOD: ITA.emilia
PAP: ITA.romagna ITA.marken-umbrien ITA.latium
SIC: ITA.kampanien ITA.apulien ITA.kalabrien ITA.palermo ITA.catania ITA.abruzzen
SUI: CHE
BEL: BEL
LUX: LUX
HOL: NLD CUW SUR IDN -IDN.west-neuguinea -IDN.vogelkop
DEN: DNK FRO GRL ISL DEU.schleswig DEU.holstein
SWE: SWE
NOR: NOR
SPR: ESP CUB PRI PHL GNQ GUM MNP
POR: PRT AGO.luanda AGO.benguela AGO.cabinda MOZ.lourenco-marques MOZ.beira GNB CPV STP MAC IND.goa TLS
ENG: GBR IRL GIB MLT GRC.ionische-inseln JAM BHS TTO BRB BLZ GUY BMU FLK SLE GHA.accra GMB NGA.lagos MUS SYC IOT LKA MDV HKG SGP YEM.aden CAN.neufundland CAN.labrador
CAN: CAN -CAN.neufundland -CAN.labrador
AST: AUS
NZL: NZL
SAF: ZAF.westkap ZAF.ostkap ZAF.nordkap ZAF.natal
RAJ: IND -IND.goa PAK BGD MMR.rangun MMR.arakan MMR.tenasserim
NEP: NPL
BHU: BTN
AFG: AFG
BRM: MMR.mandalay MMR.kachin MMR.shan-staaten
SIA: THA LAO KHM MYS.nordmalaya
VIN: VNM
MAL: MYS.perak MYS.kuala-lumpur MYS.johor MYS.sarawak MYS.nordborneo
BRN: BRN
IRN: IRN
NED: SAU.nadschd SAU.al-hasa QAT BHR
RAS: SAU.dschabal-schammar
YEM: YEM.sanaa YEM.hadramaut
QNG: CHN MNG TWN RUS.wladiwostok RUS.tannu-tuwa
TPG: CHN.nanking CHN.hefei CHN.hangzhou
KOR: KOR PRK
JAP: JPN RUS.kurilen RUS.suedsachalin
KOK: UZB.taschkent UZB.fergana KGZ KAZ.tschimkent TJK.pamir
BUC: UZB.samarkand UZB.buchara TJK.stalinabad
CHV: UZB.karakalpakien TKM
USA: USA -USA.alaska -USA.westalaska -USA.hawaii UMI
MEX: MEX
${LAT60}
${AFR19}
FRA: SEN.dakar GAB
ENG: GMB NGA.lagos
ORJ: ZAF.oranje-freistaat ZAF.johannesburg ZAF.nordtransvaal
LES: LSO
ZUL: ZAF.osttransvaal SWZ
SAF: ZAF.natal
EGY: SDN.khartum SDN.nordsudan SDN.port-sudan SDN.kordofan
SUD: SDN.darfur SDS
${PAC19}
FRA: NCL PYF`,
  cores: CORES19 + '\n-IND: IND PAK BGD' + CORE60,
  latent: ['ITA', 'GER', 'CSA', 'IRE', 'BUL', 'HUN', 'CZE', 'UKR', 'CUB', 'PHI', 'IND', 'LIT', 'LAT', 'EST'],
  c: cdefs(`${AFRC}${PACC}${DEUTSCH()}
ENG dem|Parlamentarische Monarchie|Lord Palmerston|st 72;ws 30;d inf:14 kav:2 gar:8;n BB:50 CA:70 DD:90;tr 380;slots 5;sp empire;x Werkstatt der Welt und unbestrittene Seemacht. Dein Reich ist riesig, dein Heer klein.
FRA aut|Zweites Kaiserreich|Napoleon III.|st 58;ws 45;d inf:38 kav:8 gar:4;n BB:34 CA:30 DD:36;tr 160;slots 4;x Der Kaiser sucht Ruhm in Italien, Mexiko und Asien. Kann das Regime seine Abenteuer überleben?
PRE mon|Königreich|Prinzregent Wilhelm|st 60;ws 45;d inf:30 kav:7;n CA:2 DD:6;slots 4;sp zollverein heeresreform deutscher-dualismus;x Eisenbahnen, Kohle, Krupp und ein Heer im Umbau. Vereinige Deutschland mit Blut und Eisen, oder durch ein frei gewähltes Parlament.
AUS mon|Kaisertum|Franz Joseph I.|st 50;ws 35;d inf:36 kav:9;n CA:6 DD:8;slots 3;sp vielvoelker deutscher-dualismus;x Die Lombardei ist verloren, die Ungarn grollen. Ohne Ausgleich im Inneren wird die Monarchie nicht bestehen.
RUS mon|Autokratie|Alexander II.|st 52;ws 25;d inf:52 kav:16 gar:6;n BB:10 CA:14 DD:16;slots 3;sp weites-land autokratie;x Der verlorene Krimkrieg hat die Schwäche offengelegt. Reformen sind unausweichlich, aber gefährlich.
TUR mon|Sultanat|Abdülmecid I.|name Osmanisches Reich;adj osmanisch;cap TUR.konstantinopel;st 42;ws 30;d inf:24 kav:5 gar:4;n BB:6 CA:10 DD:10;slots 2;sp kranker-mann;x Die Tanzimat-Reformen versprechen Gleichheit. Balkanvölker und Großmächte warten nicht.
SAR mon|Konstitutionelle Monarchie|Viktor Emanuel II.|st 66;ws 60;d inf:14 kav:2;n CA:5 DD:6;slots 3;sp risorgimento;x Cavour und Garibaldi haben ein Ziel: Italien. Mit Frankreichs Hilfe ist die Lombardei gewonnen.
SIC mon|Königreich|Franz II.|st 26;ws 15;d inf:8;n CA:5 DD:5;slots 1
PAP mon|Kirchenstaat|Pius IX.|st 38;d inf:2;slots 1
TOS,MOD aut|Provisorische Regierung||st 40;d inf:1;slots 1
USA dem|Präsidialrepublik|James Buchanan|st 36;ws 20;d inf:3 kav:1;n CA:10 DD:16;slots 4;x Halb frei, halb Sklavenland. Die Wahl im November kann die Union zerreißen.
SPR mon|Konstitutionelle Monarchie|Isabella II.|st 42;d inf:12 gar:8;n BB:3 CA:10 DD:10;slots 2
POR mon|Konstitutionelle Monarchie|Peter V.|d inf:4 gar:4;n CA:4 DD:4;slots 1
HOL mon|Konstitutionelle Monarchie|Wilhelm III.|st 68;d inf:4 gar:5;n CA:8 DD:10;slots 3
BEL dem|Konstitutionelle Monarchie|Leopold I.|st 72;sp neutralitaet;d inf:5;slots 3
LUX mon|Großherzogtum||d gar:1
DEN dem|Konstitutionelle Monarchie|Friedrich VII.|st 62;d inf:5;n CA:3 DD:6;slots 2
SWE mon|Königreich|Karl XV.|st 66;d inf:6;n CA:4 DD:8;slots 2
NOR dem|Königreich in Personalunion||st 68;d inf:2;over SWE:3
SUI dem|Bundesrepublik||st 74;sp milizheer neutralitaet;d inf:6;slots 3
GRE mon|Königreich|Otto I.|st 42;d inf:2;n DD:3;slots 1
POL mon|Königreich in Personalunion||name Kongresspolen;st 30;d inf:2;over RUS:0
FIN mon|Großfürstentum||name Großfürstentum Finnland;d inf:1;over RUS:2
ROM mon|Vereinigte Fürstentümer|Alexandru Ioan Cuza|name Rumänische Fürstentümer;st 56;d inf:3;over TUR:3
SER mon|Fürstentum||st 54;d inf:3;over TUR:3
MTN mon|Fürstentum||d inf:1
EGY mon|Osmanisches Vizekönigreich|Said Pascha|st 50;d inf:5;n DD:4;over TUR:3;slots 1;x Am Suezkanal wird gegraben. Baumwolle bringt Geld, Schulden bringen Abhängigkeit.
TUN,LBA mon|Regentschaft||d inf:2;over TUR:3;slots 1;tech -15
LBA mon|Provinzverwaltung||name Tripolitanien;adj tripolitanisch
CAN dem|Britisch-Nordamerika||name Britisch-Nordamerika;st 66;d inf:2;over ENG:2;slots 1
AST dem|Britische Kolonien||name Australische Kolonien;st 68;d inf:1;over ENG:2;slots 1
NZL dem|Britische Kolonie||st 50;d inf:1;over ENG:2;slots 1
SAF aut|Britische Kolonie||name Kapkolonie und Natal;st 52;d inf:2;over ENG:1;slots 1
RAJ aut|Vizekönigreich|Lord Canning|st 44;d inf:16 kav:3;over ENG:1;slots 1
ORJ dem|Burenrepubliken||d inf:2 kav:1;slots 1
QNG mon|Kaiserreich der Qing|Xianfeng|st 26;ws 25;d inf:34 kav:8 gar:8;n DD:8;slots 1;tech -30;sp boxer;x Taiping-Rebellen halten Nanking, Briten und Franzosen marschieren auf Peking. Rette das Reich, oder erneuere es von Grund auf.
TPG aut|Himmlisches Reich|Hong Xiuquan|st 50;ws 80;d inf:26;slots 1;tech -30;x Ein gescheiterter Prüfling hält sich für den jüngeren Bruder Jesu und führt Millionen in den blutigsten Bürgerkrieg des Jahrhunderts.
JAP mon|Tokugawa-Shogunat|Tokugawa Iemochi|st 42;ws 30;d inf:12;n DD:3;slots 1;tech -20;x Die Schwarzen Schiffe haben die Häfen geöffnet. Kaiser oder Shogun, Öffnung oder Widerstand?
KOR mon|Königreich Joseon||tech -30;d inf:4;slots 1
VIN mon|Kaiserreich Nguyen|Tự Đức|name Vietnam;adj vietnamesisch;tech -20;d inf:7;slots 1
SIA mon|Königreich|Mongkut|tech -12;d inf:5;slots 1
BRM mon|Königreich Konbaung|Mindon|tech -20;d inf:4;slots 1
IRN mon|Kadscharen-Monarchie|Naser ad-Din Schah|name Persien;adj persisch;tech -20;d inf:7 kav:3;slots 1
AFG mon|Emirat|Dost Mohammed|tech -20;d inf:4 kav:3;slots 1
MAL,NED,RAS,YEM,OMA,BRN,BHU mon|||tech -25;d inf:1;slots 1
MAL mon|Sultanate||name Malaiische Sultanate;adj malaiisch
NEP mon|Königreich||tech -15;d inf:3;slots 1
KOK,BUC,CHV mon|Khanat||tech -30;d inf:1 kav:3;slots 1
MEX dem|Republik|Benito Juárez|st 30;ws 40;d inf:6 kav:1;slots 2
BRA mon|Kaiserreich|Peter II.|st 62;d inf:5;n CA:4 DD:8;slots 2
ARG,CHL,PEU,BOL,PAR,URU,COL,VEN,ECU,GUA,HON,ELS,NIC,COS,HAI,DOM aut|Republik||slots 1`),
  factions: [], wars: [{ n: 'Taiping-Aufstand', att: ['TPG'], def: ['QNG'] }, { n: 'Zweiter Opiumkrieg', att: ['ENG', 'FRA'], def: ['QNG'] }],
  pacts: [['garantie', 'ENG', 'BEL'], ['garantie', 'PRE', 'BEL'], ['garantie', 'ENG', 'TUR'], ['garantie', 'FRA', 'PAP'], ['garantie', 'AUS', 'SAC'], ['garantie', 'AUS', 'BAY'], ['garantie', 'AUS', 'HAN'], ['garantie', 'PRE', 'THU'], ['garantie', 'PRE', 'MEK']], rel: [['SAR', 'FRA', 40], ['SAR', 'AUS', -70], ['PRE', 'AUS', -20], ['RUS', 'AUS', -35], ['RUS', 'PRE', 30], ['RUS', 'TUR', -50], ['ENG', 'RUS', -30], ['ENG', 'FRA', 10], ['FRA', 'PRE', -15], ['PRE', 'DEN', -40]],
  picks: ['PRE', 'SAR', 'AUS', 'FRA', 'ENG', 'RUS', 'USA', 'TUR', 'QNG', 'JAP', 'TPG'], events: E60,
  notes: 'Belagerung und Verlauf des Taiping-Aufstands sind stark vereinfacht. Hohenzollern, Lauenburg und Kleinstaaten sind Nachbarprovinzen zugeschlagen. ' + NAMES,
};

// ------------------------------------------------------------------ 1871
const E71: EventDef[] = [
  ...SALPETER,
  { id: 'dreikaiser', tag: 'GER', from: '1873-10-22', title: 'Dreikaiserabkommen', text: 'Bismarck will Frankreich isolieren und Österreich und Russland zugleich an sich binden.', news: 'Deutschland, Österreich-Ungarn und Russland schließen das Dreikaiserabkommen.', opts: [{ n: 'Abkommen schließen', hist: true, ai: 5, fx: 'nap RUS 1500|nap AUS 3000|rel RUS 20|rel AUS 25' }, { n: 'Auf England setzen', ai: 1, fx: 'rel ENG 30|rel RUS -15|diverge 5' }] },
  { id: 'gruenderkrach', tag: 'GER', from: '1873-05-09', title: 'Gründerkrach', text: 'Auf den Rausch der Aktiengründungen folgt der Absturz. Banken schließen, Arbeiter werden entlassen.', news: 'Börsenkrach in Wien und Berlin: Eine lange Wirtschaftskrise beginnt.', opts: [{ n: 'Schutzzölle vorbereiten', hist: true, ai: 4, fx: 'unspirit gruenderjahre|law handel 2|stab -4' }, { n: 'Staatliche Eisenbahnaufträge', ai: 1, fx: 'money -4|civ 2|stab 2' }] },
  { id: 'balkan75', tag: 'TUR', from: '1875-07-09', title: 'Aufstand auf dem Balkan', text: 'In der Herzegowina, dann in Bulgarien erheben sich christliche Bauern. Die Niederschlagung ist grausam, Europa empört.', news: 'Bosnien und Bulgarien erheben sich gegen die osmanische Herrschaft.', opts: [{ n: 'Aufstände niederschlagen', hist: true, ai: 5, fx: 'stab -8|relall -10|ws 8' }, { n: 'Verfassung und Gleichheit', ai: 1, fx: 'party demokratie 12|stab -4|relall 8|diverge 6' }] },
  { id: 'russtuerk', tag: 'RUS', from: '1877-04-24', w: 6, when: 'exists TUR|nowar TUR', title: 'Krieg für die Slawen?', text: 'Die Öffentlichkeit fordert Hilfe für die Balkanvölker. Der Weg nach Konstantinopel scheint offen.', news: 'Russland erklärt dem Osmanischen Reich den Krieg.', opts: [{ n: 'Krieg erklären', hist: true, ai: 5, fx: 'war TUR Russisch-Osmanischer_Krieg|@ROM war TUR|@SER war TUR|@MTN war TUR|tension 8' }, { n: 'Konferenz in Konstantinopel', ai: 1, fx: 'rel TUR 10|rel ENG 10|stab -4' }] },
  { id: 'berlin78', tag: 'GER', from: '1878-06-13', w: 6, title: 'Berliner Kongress', text: 'Der „ehrliche Makler“ lädt nach Berlin. Rumänien, Serbien und Montenegro werden unabhängig, Bulgarien entsteht, Österreich besetzt Bosnien.', news: 'Der Berliner Kongress ordnet den Balkan neu.', opts: [{ n: 'Den Frieden vermitteln', hist: true, ai: 6, fx: '@RUS peace TUR|@TUR release BUL 2|@AUS take BIH|@RUS take TUR.kars GEO.batum UKR.budschak|@ROM take ROU.dobrudscha|@ENG take CYP|free ROM|free SER|tension -8|rel RUS -15|rel AUS 20|pp 60' }, { n: 'Sich heraushalten', ai: 1, fx: 'rel RUS 15|tension 5' }] },
  { id: 'zweibund', tag: 'GER', from: '1879-10-07', title: 'Zweibund', text: 'Der Bruch mit Russland rückt näher. In Wien ist man zu einem festen Bündnis bereit.', news: 'Deutschland und Österreich-Ungarn schließen den Zweibund.', opts: [{ n: 'Bündnis mit Wien', hist: true, ai: 6, fx: 'faction Zweibund AUS|rel RUS -20' }, { n: 'Rückversicherung mit Petersburg', ai: 1, fx: 'faction Bund_der_Kaiser RUS|rel AUS -30|diverge 8' }] },
  { id: 'aegypten82', tag: 'ENG', from: '1882-07-11', w: 4, when: 'exists EGY', title: 'Bomben auf Alexandria', text: 'Oberst Urabi fordert „Ägypten den Ägyptern“. London fürchtet um Suezkanal und Kredite.', news: 'Großbritannien besetzt Ägypten.', opts: [{ n: 'Ägypten besetzen', hist: true, ai: 5, fx: 'puppet EGY 1|rel FRA -20|rel TUR -30' }, { n: 'Mit Urabi verhandeln', ai: 1, fx: 'rel EGY 30|diverge 5' }] },
  { id: 'dreibund', tag: 'ITA', from: '1882-05-20', title: 'Dreibund', text: 'Frankreich hat Italien in Tunis ausgestochen. Nun bietet Berlin ein Bündnis an, ausgerechnet an der Seite Österreichs.', news: 'Italien tritt dem Dreibund bei.', opts: [{ n: 'Beitreten', hist: true, ai: 5, fx: 'join GER|rel FRA -25' }, { n: 'Neutral bleiben', ai: 1, fx: 'rel FRA 15' }] },
  { id: 'kongo85', tag: 'GER', from: '1884-11-15', w: 5, title: 'Kongokonferenz', text: 'In Berlin legen Europas Mächte die Spielregeln für die Aufteilung Afrikas fest. Kein einziger Afrikaner sitzt am Tisch. Für die Menschen dort beginnen Jahrzehnte von Enteignung, Zwangsarbeit und Gewalt.', news: 'Die Berliner Kongokonferenz regelt die Aufteilung Afrikas. Afrikaner sind nicht geladen.', opts: [{ n: 'Ansprüche abstecken', hist: true, ai: 5, fx: 'take NAM CMR.duala CMR.jaunde TZA.daressalam TZA.tanga TZA.tabora TZA.suedtanganjika TGO|@BEL take COD|@FRA take COG GAB MLI GIN CIV BEN|@ENG take KEN UGA NGA BWA|@POR take AGO.ostangola MOZ.nampula|@ITA take ERI SOM|tension 4' }, { n: 'Die Aufteilung ablehnen', ai: 1, fx: 'relall 6|stab -4|diverge 10' }] },
];
export const S1871: ScenarioDef = {
  id: '1871', year: 1871, start: '1871-06-01', end: '1899-12-31', title: '1871', sub: 'Das Zeitalter Bismarcks', status: 'grund', tension: 10,
  text: 'Das Deutsche Reich ist gegründet, Frankreich gedemütigt, Rom Hauptstadt Italiens. Bismarck spinnt ein Netz von Bündnissen, um den Frieden zu sichern. Zugleich beginnt der Wettlauf um Kolonien, der Millionen Menschen ihre Freiheit kosten wird.',
  points: ['Bündnissystem Bismarcks', 'Balkankrise und Berliner Kongress', 'Meiji-Japan und die Aufteilung Afrikas'],
  owners: `GER: DEU POL.stettin POL.hinterpommern POL.neumark POL.breslau POL.oppeln POL.allenstein POL.danzig POL.pomerellen POL.bromberg POL.posen POL.kattowitz RUS.koenigsberg LTU.memelland FRA.elsass FRA.lothringen DNK.nordschleswig
${AUS19} -ITA.venetien -ITA.friaul
${RUS19.replace('POL: ', 'RUS: ')} UZB.taschkent UZB.samarkand KGZ -RUS.tannu-tuwa -RUS.suedsachalin -RUS.kurilen
RUS: RUS.krim RUS.suedsachalin
${TUR19}
RUS: MDA
ROM: UKR.budschak
GRE: GRC -GRC.thessalien -GRC.epirus -GRC.westmakedonien -GRC.thessaloniki -GRC.westthrakien -GRC.kreta -GRC.aegaeische-inseln -GRC.dodekanes
FRA: FRA -FRA.elsass -FRA.lothringen DZA NCL PYF SPM SEN GAB VNM.saigon VNM.mekongdelta KHM.phnom-penh
ITA: ITA -ITA.suedtirol -ITA.trentino -ITA.triest
SUI: CHE
BEL: BEL
LUX: LUX
HOL: NLD CUW SUR IDN -IDN.west-neuguinea
DEN: DNK.juetland DNK.seeland FRO GRL ISL
SWE: SWE
NOR: NOR
SPR: ESP CUB PRI PHL GNQ GUM MNP PLW FSM
POR: PRT AGO.luanda AGO.benguela AGO.cabinda MOZ.lourenco-marques MOZ.beira GNB CPV STP MAC IND.goa TLS
ENG: GBR IRL GIB MLT JAM BHS TTO BRB BLZ GUY BMU FLK SLE GHA.accra GMB NGA.lagos MUS SYC IOT LKA MDV HKG SGP YEM.aden BHR LSO CAN.neufundland CAN.labrador
CAN: CAN -CAN.neufundland -CAN.labrador
AST: AUS
NZL: NZL
SAF: ZAF.westkap ZAF.ostkap ZAF.nordkap ZAF.natal
RAJ: IND -IND.goa PAK BGD MMR.rangun MMR.arakan MMR.tenasserim
NEP: NPL
BHU: BTN
AFG: AFG
BRM: MMR.mandalay MMR.kachin MMR.shan-staaten
SIA: THA LAO KHM.battambang MYS.nordmalaya
VIN: VNM.hanoi VNM.haiphong VNM.tonkin-west VNM.vinh VNM.hue VNM.qui-nhon VNM.hochland
MAL: MYS.perak MYS.kuala-lumpur MYS.johor MYS.sarawak MYS.nordborneo
BRN: BRN
IRN: IRN
NED: SAU.nadschd QAT
RAS: SAU.dschabal-schammar
TUR: SAU.al-hasa YEM.sanaa
YEM: YEM.hadramaut
QNG: CHN MNG TWN RUS.tannu-tuwa
KOR: KOR PRK
JAP: JPN RUS.kurilen
KOK: UZB.fergana TJK.pamir
BUC: UZB.buchara TJK.stalinabad
CHV: UZB.karakalpakien TKM
USA: USA -USA.hawaii UMI
MEX: MEX
${LAT60}
${AFR19}
FRA: SEN GAB
ENG: GMB NGA.lagos LSO
ORJ: ZAF.oranje-freistaat ZAF.johannesburg ZAF.nordtransvaal ZAF.osttransvaal
ZUL: SWZ
SAF: ZAF.natal
EGY: SDN SDS ERI
${PAC19}
FRA: NCL PYF
SPR: PLW FSM
HOL: IDN.vogelkop`,
  cores: CORES19 + CORE60 + '\n-IND: IND PAK BGD\nGER: DEU POL.stettin POL.hinterpommern POL.neumark POL.breslau POL.oppeln POL.allenstein POL.danzig POL.pomerellen POL.bromberg POL.posen POL.kattowitz RUS.koenigsberg LTU.memelland FRA.elsass FRA.lothringen',
  latent: ['POL', 'BUL', 'BOS', 'IRE', 'HUN', 'CZE', 'UKR', 'CUB', 'PHI', 'IND', 'LIT', 'LAT', 'EST'],
  c: cdefs(`${ohne(AFRC, 'SUD LES')}${ohne(PACC, 'PLW')}
GER mon|Kaiserreich|Wilhelm I., Kanzler Bismarck|st 74;ws 40;d inf:36 kav:9 gar:2;n BB:4 CA:4 DD:8;slots 5;sp gruenderjahre;x Das neue Reich ist die stärkste Landmacht des Kontinents. Sichere den Frieden wie Bismarck, oder greife nach Weltgeltung.
FRA dem|Dritte Republik|Adolphe Thiers|st 36;ws 45;d inf:30 kav:7 gar:6;n BB:20 CA:26 DD:30;tr 160;slots 4;sp siegesopfer;x Krieg verloren, Kaiser gestürzt, die Pariser Kommune in Blut erstickt. Die junge Republik muss sich finden, und denkt an Elsass-Lothringen.
AUS mon|Doppelmonarchie|Franz Joseph I.|name Österreich-Ungarn;adj österreichisch-ungarisch;flag h r w g+a k;st 56;ws 25;d inf:30 kav:8;n BB:3 CA:5 DD:8;slots 3;sp vielvoelker;x Der Ausgleich mit Ungarn hat das Reich gerettet. Die übrigen Völker verlangen dasselbe.
RUS mon|Autokratie|Alexander II.|st 52;ws 30;d inf:54 kav:16 gar:4;n BB:6 CA:10 DD:14;slots 3;sp weites-land autokratie;x Reformen, Eisenbahnen und Eroberungen in Zentralasien, dazu Geheimbünde mit Bomben.
ENG dem|Parlamentarische Monarchie|William Gladstone|st 74;ws 22;d inf:14 kav:2 gar:10;n BB:44 CA:60 DD:60;tr 480;slots 5;sp empire splendid;x In glänzender Isolation wacht London über das Gleichgewicht der Mächte und über ein Viertel der Erde.
ITA mon|Konstitutionelle Monarchie|Viktor Emanuel II.|st 50;ws 30;d inf:18 kav:3;n BB:6 CA:7 DD:8;slots 3;sp risorgimento;x Italien ist gemacht, nun müssen die Italiener gemacht werden. Triest und Trient fehlen noch.
TUR mon|Sultanat|Abdülaziz|name Osmanisches Reich;adj osmanisch;cap TUR.konstantinopel;st 38;ws 30;d inf:26 kav:5 gar:4;n BB:12 CA:10 DD:8;slots 2;sp kranker-mann;x Hoch verschuldet, von Aufständen erschüttert. Alle Mächte rechnen mit deinem Ende.
USA dem|Präsidialrepublik|Ulysses S. Grant|st 56;ws 15;d inf:3 kav:1;n CA:8 DD:12;slots 5;sp isolation;x Der Bürgerkrieg ist vorbei, die Rechte der Befreiten sind umkämpft. Eisenbahn, Stahl und Einwanderung machen das Land zum Riesen.
JAP mon|Kaiserreich|Kaiser Meiji|st 52;ws 40;d inf:8 kav:1;n CA:2 DD:5;slots 3;tech -8;sp meiji;x In wenigen Jahren will Japan nachholen, wofür Europa Jahrhunderte brauchte.
QNG mon|Kaiserreich der Qing|Kaiserinwitwe Cixi|st 42;ws 20;d inf:36 kav:8 gar:8;n DD:8;slots 1;tech -25;sp boxer
SPR mon|Konstitutionelle Monarchie|Amadeus I.|st 34;d inf:12 gar:8;n BB:4 CA:9 DD:10;slots 2
POR mon|Konstitutionelle Monarchie|Ludwig I.|d inf:4 gar:4;n CA:4 DD:4;slots 1
HOL dem|Konstitutionelle Monarchie|Wilhelm III.|st 70;d inf:4 gar:5;n CA:8 DD:10;slots 3
BEL dem|Konstitutionelle Monarchie|Leopold II.|st 72;sp neutralitaet;d inf:6;slots 3
LUX mon|Großherzogtum||d gar:1
DEN dem|Konstitutionelle Monarchie|Christian IX.|st 66;d inf:4;n CA:2 DD:5;slots 2
SWE mon|Königreich|Karl XV.|st 68;d inf:6;n CA:3 DD:8;slots 2
NOR dem|Königreich in Personalunion||st 70;d inf:2;over SWE:3
SUI dem|Bundesrepublik||st 76;sp milizheer neutralitaet;d inf:6;slots 3
GRE dem|Konstitutionelle Monarchie|Georg I.|st 50;d inf:3;n DD:4;slots 1
FIN mon|Großfürstentum||name Großfürstentum Finnland;d inf:1;over RUS:2
ROM mon|Fürstentum|Karl I.|st 58;d inf:4;over TUR:3;slots 1
SER mon|Fürstentum|Milan I.|st 54;d inf:3;over TUR:3;slots 1
MTN mon|Fürstentum||d inf:1
EGY mon|Osmanisches Vizekönigreich|Ismail Pascha|st 48;d inf:6;n DD:5;over TUR:3;slots 2
TUN,LBA mon|Regentschaft||d inf:2;over TUR:3;slots 1;tech -15
LBA mon|Provinzverwaltung||name Tripolitanien;adj tripolitanisch
CAN dem|Dominion|John A. Macdonald|st 70;d inf:2;over ENG:3;slots 1
AST dem|Britische Kolonien||name Australische Kolonien;st 70;d inf:1;over ENG:2;slots 1
NZL dem|Britische Kolonie||st 58;d inf:1;over ENG:2;slots 1
SAF aut|Britische Kolonie||name Kapkolonie und Natal;st 52;d inf:2;over ENG:1;slots 1
RAJ aut|Vizekönigreich|Lord Mayo|st 50;d inf:16 kav:3;over ENG:1;slots 1
ORJ dem|Burenrepubliken||d inf:3 kav:1;slots 1
KOR mon|Königreich Joseon||tech -30;d inf:4;slots 1
VIN mon|Kaiserreich Nguyen|Tự Đức|name Vietnam;adj vietnamesisch;tech -20;d inf:6;slots 1
SIA mon|Königreich|Chulalongkorn|tech -10;d inf:5;slots 1
BRM mon|Königreich Konbaung|Mindon|tech -20;d inf:4;slots 1
IRN mon|Kadscharen-Monarchie|Naser ad-Din Schah|name Persien;adj persisch;tech -20;d inf:7 kav:3;slots 1
AFG mon|Emirat|Schir Ali|tech -20;d inf:4 kav:3;slots 1
MAL,NED,RAS,YEM,OMA,BRN,BHU mon|||tech -25;d inf:1;slots 1
MAL mon|Sultanate||name Malaiische Sultanate;adj malaiisch
NEP mon|Königreich||tech -15;d inf:3;slots 1
BUC,CHV,KOK mon|Khanat||tech -30;d inf:1 kav:2;over RUS:1;slots 1
MEX dem|Republik|Benito Juárez|st 46;d inf:5 kav:1;slots 2
BRA mon|Kaiserreich|Peter II.|st 60;d inf:6;n BB:3 CA:5 DD:8;slots 2
ARG,CHL,PEU,BOL,PAR,URU,COL,VEN,ECU,GUA,HON,ELS,NIC,COS,HAI,DOM aut|Republik||slots 1`).map(c => c.tag === 'CHV' || c.tag === 'KOK' ? { ...c, over: c.tag === 'KOK' ? 'RUS' : undefined } : c),
  pacts: [['garantie', 'ENG', 'BEL'], ['garantie', 'GER', 'BEL'], ['garantie', 'ENG', 'TUR'], ['garantie', 'ENG', 'LUX']], rel: [['GER', 'FRA', -80], ['GER', 'RUS', 35], ['GER', 'AUS', 20], ['GER', 'ITA', 20], ['RUS', 'AUS', -20], ['RUS', 'TUR', -50], ['ENG', 'RUS', -30], ['ENG', 'USA', -5], ['ITA', 'AUS', -35], ['FRA', 'ITA', -10], ['JAP', 'QNG', -20]],
  picks: ['GER', 'FRA', 'AUS', 'RUS', 'ENG', 'ITA', 'TUR', 'USA', 'JAP', 'QNG', 'EGY'], events: E71,
  notes: 'Die Bundesfürsten des Deutschen Reichs sind nicht einzeln abgebildet. ' + NAMES,
};

// ------------------------------------------------------------------ 1900
const AF14 = `FRA: DZA TUN SEN MRT GIN CIV BEN BFA MLI NER GAB COG CAF TCD MDG COM DJI NCL PYF SPM
ENG: SDN SDS KEN UGA TZA.sansibar SOL ZMB MWI ZWE BWA LSO SWZ SYC MUS NGA GHA SLE GMB
GER: NAM TZA.daressalam TZA.tanga TZA.tabora TZA.suedtanganjika RWA BDI TGO CMR
POR: AGO MOZ GNB CPV STP
SPR: GNQ MAR.westsahara
ITA: ERI SOM
BEL: COD
LIB: LBR
ETH: ETH
MAR: MAR -MAR.westsahara
MAN14:`.replace('\nMAN14:', '');
const PACK = `ENG: FJI SLB TON KIR PNG.papua
GER: PNG.kaiser-wilhelms-land PNG.bismarck-archipel PNG.bougainville MHL NRU FSM PLW MNP WSM
FRA: VUT
HOL: IDN`;
const E00: EventDef[] = [
  { id: 'acre03', tag: 'BRA', from: '1903-11-17', when: '@BOL owns BRA.acre|nowar BOL', title: 'Vertrag von Petrópolis', text: 'Kautschukzapfer aus Brasilien haben im bolivianischen Acre eine eigene Republik ausgerufen. Rio bietet Geld und eine Eisenbahn.', news: 'Bolivien tritt das Acre-Gebiet an Brasilien ab.', opts: [{ n: 'Acre kaufen', hist: true, ai: 6, fx: 'take BRA.acre|money -1|rel BOL 5' }, { n: 'Die alte Grenze achten', ai: 1, fx: 'rel BOL 25|diverge 2' }] },
  { id: 'malaya09', tag: 'ENG', from: '1909-03-10', when: '@SIA owns MYS.nordmalaya|nowar SIA', title: 'Vertrag von Bangkok', text: 'Siam tritt Kedah, Kelantan, Terengganu und Perlis ab. Dafür verzichtet London auf Sonderrechte und leiht Geld für eine Bahn.', news: 'Vier malaiische Sultanate kommen unter britische Herrschaft.', opts: [{ n: 'Unterzeichnen', hist: true, ai: 6, fx: 'take MYS.nordmalaya|rel SIA 10' }, { n: 'Siam in Ruhe lassen', ai: 1, fx: 'rel SIA 25|diverge 2' }] },
  { id: 'boxer00', tag: 'QNG', from: '1900-06-21', w: 6, title: 'Belagerung der Gesandtschaften', text: 'Die Boxer, ein Geheimbund gegen Fremde und Christen, belagern das Pekinger Gesandtschaftsviertel. Der Hof schwankt, auf wessen Seite er sich stellt.', news: 'In Peking werden die Gesandtschaften belagert. Acht Mächte schicken Truppen, die plündern und morden.', opts: [{ n: 'Den Mächten den Krieg erklären', hist: true, ai: 5, fx: 'stab -15|money -8|relall -15|mod Boxerprotokoll 3650 steuern=-.1,einfluss=-.15' }, { n: 'Die Boxer entwaffnen', ai: 1, fx: 'stab -10|relall 12|diverge 6' }] },
  { id: 'buren02', tag: 'ENG', from: '1902-05-31', when: 'war ORJ|ki ORJ', title: 'Frieden von Vereeniging', text: 'Konzentrationslager für Frauen und Kinder haben Zehntausende das Leben gekostet, darunter viele Schwarze. Die Buren geben auf.', news: 'Der Burenkrieg endet mit der Eingliederung der Republiken.', opts: [{ n: 'Republiken eingliedern', hist: true, ai: 6, fx: 'kapitulation ORJ|relall -5' }, { n: 'Unabhängigkeit anerkennen', ai: 1, fx: 'peace ORJ|relall 6|diverge 6' }] },
  { id: 'anglojap', tag: 'ENG', from: '1902-01-30', title: 'Bündnis mit Japan', text: 'Zum ersten Mal seit Langem denkt London an ein Bündnis. Ziel ist es, Russland in Ostasien einzudämmen.', news: 'Großbritannien und Japan verbünden sich.', opts: [{ n: 'Unterzeichnen', hist: true, ai: 5, fx: 'unspirit splendid|guar JAP|rel JAP 40|rel RUS -20' }, { n: 'Glänzend isoliert bleiben', ai: 1, fx: 'pp 50' }] },
  { id: 'portarthur', tag: 'JAP', from: '1904-02-08', w: 7, when: 'exists RUS|nowar RUS', title: 'Angriff auf Port Arthur', text: 'Russland dringt in die Mandschurei und nach Korea vor. Die Admiralität drängt auf einen Überraschungsschlag.', news: 'Japan greift die russische Flotte in Port Arthur an.', opts: [{ n: 'Angreifen', hist: true, ai: 5, fx: 'war RUS Russisch-Japanischer_Krieg|mod Überraschungsschlag 500 marine=.25,angriff=.2,landung=.2|@RUS mod Endlose_Bahnstrecke 500 versorgung=-.25,angriff=-.1|tension 6' }, { n: 'Einflusszonen teilen', ai: 1, fx: 'nap RUS 1800|rel RUS 20' }] },
  { id: 'portsmouth', tag: 'JAP', from: '1905-09-05', when: 'war RUS|ki RUS', title: 'Frieden von Portsmouth', text: 'Präsident Roosevelt vermittelt. Beide Seiten sind erschöpft.', news: 'Russland verliert den Krieg gegen Japan. Asiens Völker horchen auf.', opts: [{ n: 'Frieden schließen', hist: true, ai: 6, fx: 'peace RUS|take RUS.suedsachalin CHN.kwantung|puppet KOR 1|ws -5' }, { n: 'Weiterkämpfen', ai: 1, fx: 'money -5|stab -6' }] },
  { id: 'rev1905', tag: 'RUS', from: '1905-01-22', w: 5, title: 'Petersburger Blutsonntag', text: 'Soldaten schießen auf Arbeiter, die dem Zaren eine Bittschrift bringen wollten. Streiks und Meutereien erfassen das Reich.', news: 'In Russland bricht eine Revolution aus.', opts: [{ n: 'Eine Duma zulassen', hist: true, ai: 5, fx: 'stab -12|party demokratie 10|party kommunismus 6|unspirit autokratie' }, { n: 'Mit aller Härte vorgehen', ai: 1, fx: 'stab -20|party kommunismus 14|ws -10' }] },
  { id: 'entente04', tag: 'FRA', from: '1904-04-08', w: 5, title: 'Entente cordiale', text: 'Alte Kolonialrivalen legen ihren Streit bei: Ägypten den Briten, Marokko den Franzosen.', news: 'Frankreich und Großbritannien schließen die Entente cordiale.', opts: [{ n: 'Verständigung mit London', hist: true, ai: 6, fx: 'rel ENG 45|@ENG unspirit splendid' }, { n: 'Ausgleich mit Berlin', ai: 1, fx: 'rel GER 40|rel ENG -20|diverge 10' }] },
  { id: 'entente07', tag: 'RUS', from: '1907-08-31', w: 5, when: 'exists FRA|exists ENG|nowar FRA|nowar ENG|nofaction', title: 'Vertrag von Sankt Petersburg', text: 'Russland und Großbritannien grenzen ihre Interessen in Persien, Afghanistan und Tibet ab, ohne die Betroffenen zu fragen. Mit Frankreich ist man längst verbunden.', news: 'Aus Bündnissen und Absprachen entsteht die Triple-Entente.', opts: [{ n: 'Triple-Entente', hist: true, ai: 6, fx: '@FRA faction Triple-Entente RUS|rel ENG 40|@ENG rel FRA 15' }, { n: 'Zurück zum Bund der Kaiser', ai: 1, fx: 'rel GER 35|rel FRA -30|diverge 12' }] },
  { id: 'norwegen05', tag: 'SWE', from: '1905-06-07', title: 'Norwegen löst die Union', text: 'Das norwegische Parlament erklärt die Union für beendet. In Stockholm fordern manche den Krieg.', news: 'Norwegen löst sich friedlich von Schweden.', opts: [{ n: 'Norwegen ziehen lassen', hist: true, ai: 6, fx: 'free NOR|rel NOR 30' }, { n: 'Truppen an die Grenze', ai: 1, fx: 'ws 10|rel NOR -40|relall -5' }] },
  { id: 'algeciras', tag: 'GER', from: '1905-03-31', title: 'Der Kaiser in Tanger', text: 'Wilhelm II. landet in Tanger, um Frankreichs Griff nach Marokko zu stören.', news: 'Deutschland löst eine Marokkokrise aus.', opts: [{ n: 'Eine Konferenz fordern', hist: true, ai: 5, fx: 'tension 6|rel FRA -20|rel ENG -20' }, { n: 'Marokko gegen Kamerun tauschen', ai: 1, fx: 'rel FRA 20|pp 30|diverge 4' }] },
  { id: 'annexion08', tag: 'AUS', from: '1908-10-06', w: 4, title: 'Annexion Bosniens', text: 'In Konstantinopel haben die Jungtürken die Macht ergriffen. Wien will vollendete Tatsachen schaffen.', news: 'Österreich-Ungarn annektiert Bosnien. Serbien und Russland sind empört.', opts: [{ n: 'Annektieren', hist: true, ai: 6, fx: 'tension 8|rel SER -40|rel RUS -30|rel TUR -20|stab 3' }, { n: 'Volksabstimmung ansetzen', ai: 1, fx: 'rel SER 15|stab -4|diverge 6' }] },
];
export const S1900: ScenarioDef = {
  id: '1900', year: 1900, start: '1900-06-01', end: '1918-12-31', title: '1900', sub: 'Hochmut der Imperien', status: 'grund', tension: 16,
  text: 'Weltausstellung in Paris, Burenkrieg am Kap, Boxeraufstand in Peking. Eine Handvoll Mächte beherrscht den größten Teil der Erde. Neue Großmächte wie Deutschland, Japan und die USA drängen nach vorn, und die Bündnisse beginnen sich zu verhärten.',
  points: ['Kolonialreiche auf dem Höhepunkt', 'Burenkrieg und Boxeraufstand', 'Russisch-Japanischer Krieg und Entente'],
  owners: `GER: DEU POL.stettin POL.hinterpommern POL.neumark POL.breslau POL.oppeln POL.allenstein POL.danzig POL.pomerellen POL.bromberg POL.posen POL.kattowitz RUS.koenigsberg LTU.memelland FRA.elsass FRA.lothringen DNK.nordschleswig CHN.qingdao
${AUS19} BIH -ITA.venetien -ITA.friaul
RUS: RUS UKR -UKR.lemberg -UKR.tarnopol -UKR.stanislau -UKR.karpatenukraine -UKR.czernowitz BLR EST LVA LTU -LTU.memelland MDA GEO ARM AZE KAZ KGZ TKM TJK.pamir UZB.taschkent UZB.samarkand UZB.fergana TUR.kars CHN.kwantung -RUS.koenigsberg -RUS.kurilen -RUS.tannu-tuwa POL.warschau POL.masowien POL.bialystok POL.lodz POL.kalisch POL.kielce POL.lublin POL.tschenstochau
FIN: FIN
BUC: UZB.buchara TJK.stalinabad
CHV: UZB.karakalpakien
TUR: TUR -TUR.kars MKD KOS ALB SYR LBN ISR PSX JOR IRQ GRC.epirus GRC.westmakedonien GRC.thessaloniki GRC.westthrakien GRC.kreta GRC.aegaeische-inseln GRC.dodekanes SAU.hedschas SAU.asir SAU.tabuk SAU.al-hasa QAT YEM.sanaa LBY
ROM: ROU.bukarest ROU.ploiesti ROU.craiova ROU.dobrudscha ROU.galatz ROU.jassy
BUL: BGR -BGR.pirin
TUR: BGR.pirin
SER: SRB.belgrad SRB.zentralserbien SRB.nis
MTN: MNE
GRE: GRC.athen GRC.peloponnes GRC.thessalien GRC.ionische-inseln
FRA: FRA -FRA.elsass -FRA.lothringen
ITA: ITA -ITA.suedtirol -ITA.trentino -ITA.triest
SUI: CHE
BEL: BEL
LUX: LUX
HOL: NLD CUW SUR
DEN: DNK.juetland DNK.seeland FRO GRL ISL
SWE: SWE
NOR: NOR
SPR: ESP
POR: PRT MAC IND.goa TLS
ENG: GBR IRL GIB MLT CYP JAM BHS TTO BRB BLZ GUY BMU FLK IOT LKA MDV HKG SGP YEM.aden YEM.hadramaut MYS -MYS.nordmalaya BRN BHR ARE KWT CAN.neufundland CAN.labrador
CAN: CAN -CAN.neufundland -CAN.labrador
AST: AUS
NZL: NZL
SAF: ZAF.westkap ZAF.ostkap ZAF.nordkap ZAF.natal
RAJ: IND -IND.goa PAK BGD MMR
NEP: NPL
BHU: BTN
AFG: AFG
SIA: THA KHM.battambang MYS.nordmalaya
IDC: VNM LAO KHM.phnom-penh
IRN: IRN
OMA: OMN
RAS: SAU.dschabal-schammar SAU.nadschd
QNG: CHN MNG RUS.tannu-tuwa -CHN.qingdao -CHN.kwantung
KOR: KOR PRK
JAP: JPN TWN RUS.kurilen
USA: USA PRI GUM UMI PHL
CUB: CUB
MEX: MEX
${LAT00}
${AF14}
EGY: EGY
ORJ: ZAF.oranje-freistaat ZAF.johannesburg ZAF.nordtransvaal ZAF.osttransvaal
${PACK}`,
  cores: CORES19 + '\nBOL: BRA.acre\n-BRA: BRA.acre\n-IND: IND PAK BGD\nGER: DEU POL.stettin POL.hinterpommern POL.neumark POL.breslau POL.oppeln POL.allenstein POL.danzig POL.pomerellen POL.bromberg POL.posen POL.kattowitz RUS.koenigsberg LTU.memelland FRA.elsass FRA.lothringen',
  latent: ['POL', 'BOS', 'ALB', 'IRE', 'HUN', 'CZE', 'UKR', 'PHI', 'IND', 'LIT', 'LAT', 'EST', 'PAN', 'GEO', 'ARM', 'AZB', 'MGL', 'TIB', 'SYR', 'IRQ', 'HEJ'],
  c: cdefs(`
GER mon|Kaiserreich|Wilhelm II.|st 70;ws 38;d inf:46 kav:11 gar:3;n BB:18 CA:20 DD:40;tr 180;slots 5;sp gruenderjahre;x Wirtschaftswunder und Weltmachtträume. Der Kaiser baut eine Flotte und verärgert London. Muss es zum großen Krieg kommen?
ENG dem|Parlamentarische Monarchie|Lord Salisbury|st 70;ws 34;d inf:22 kav:4 gar:12;n BB:40 CA:80 DD:90;tr 700;slots 5;sp empire splendid;x Das größte Reich der Geschichte kämpft am Kap gegen Bauern. Der Glanz bekommt Risse.
FRA dem|Dritte Republik|Émile Loubet|st 52;ws 40;d inf:40 kav:9 gar:8;n BB:20 CA:30 DD:60 SS:4;tr 240;slots 4;sp siegesopfer;x Die Dreyfus-Affäre spaltet das Land. Außenpolitisch endet die Einsamkeit: Russland ist Verbündeter.
RUS mon|Autokratie|Nikolaus II.|st 42;ws 30;d inf:62 kav:22 gar:4;n BB:18 CA:18 DD:40;tr 120;slots 3;sp weites-land autokratie;x Die Transsibirische Bahn erreicht den Pazifik, Fabriken schießen empor, die Bauern hungern. Der Zar hält jede Reform für Verrat.
AUS mon|Doppelmonarchie|Franz Joseph I.|name Österreich-Ungarn;adj österreichisch-ungarisch;flag h r w g+a k;st 52;ws 25;d inf:32 kav:9;n BB:6 CA:8 DD:20;slots 4;sp vielvoelker
ITA mon|Konstitutionelle Monarchie|Umberto I.|st 46;ws 28;d inf:22 kav:4;n BB:10 CA:14 DD:24;slots 3
TUR mon|Sultanat|Abdülhamid II.|name Osmanisches Reich;adj osmanisch;cap TUR.konstantinopel;st 38;ws 30;d inf:28 kav:5 gar:4;n BB:3 CA:5 DD:10;slots 2;sp kranker-mann
USA dem|Präsidialrepublik|William McKinley|st 68;ws 18;d inf:6 kav:1 gar:3;n BB:10 CA:16 DD:20;tr 260;slots 5;x Größte Volkswirtschaft der Welt und seit dem Krieg gegen Spanien selbst Kolonialmacht. Auf den Philippinen wird erbittert gekämpft.
JAP mon|Kaiserreich|Kaiser Meiji|st 66;ws 48;d inf:18 kav:3;n BB:6 CA:14 DD:24;tr 160;slots 4;tech -2;sp meiji;x Asiens erste Industriemacht. Russlands Vordringen in der Mandschurei gilt als Bedrohung.
QNG mon|Kaiserreich der Qing|Kaiserinwitwe Cixi|st 28;ws 35;d inf:30 kav:5 gar:8;n CA:3 DD:6;slots 1;tech -18;sp boxer;x Ungleiche Verträge, fremde Häfen, leere Kassen. Zwischen Boxern und Reformern sucht der Hof sein Überleben.
ORJ dem|Burenrepubliken|Paul Kruger|st 70;ws 92;d inf:6 kav:5;slots 1;exp .35
SPR mon|Konstitutionelle Monarchie|Maria Christina|st 42;d inf:12 gar:3;n BB:1 CA:6 DD:8;slots 2
POR mon|Konstitutionelle Monarchie|Karl I.|st 42;d inf:5 gar:5;n CA:5 DD:4;slots 1
HOL dem|Konstitutionelle Monarchie|Wilhelmina|st 76;d inf:4 gar:6;n BB:4 CA:6 DD:14;slots 3
BEL dem|Konstitutionelle Monarchie|Leopold II.|st 66;sp neutralitaet;d inf:6 gar:3;slots 3
LUX mon|Großherzogtum||d gar:1
DEN,SWE dem|Konstitutionelle Monarchie||st 72;d inf:6;slots 2
NOR dem|Königreich in Personalunion||st 72;d inf:2;over SWE:3
SUI dem|Bundesrepublik||st 78;sp milizheer neutralitaet;d inf:7;slots 3
GRE dem|Konstitutionelle Monarchie|Georg I.|st 46;d inf:4;n BB:3 DD:6;slots 1
FIN mon|Großfürstentum||name Großfürstentum Finnland;d inf:1;over RUS:1
ROM mon|Königreich|Karl I.|st 60;d inf:7;slots 2
SER mon|Königreich|Alexander Obrenović|st 38;d inf:5;slots 1
BUL mon|Fürstentum|Ferdinand I.|st 56;d inf:6;over TUR:3;slots 2
MTN mon|Fürstentum|Nikola I.|d inf:2;slots 1
EGY mon|Khedivat|Abbas II.|st 52;d inf:2;over ENG:1;slots 1
CAN dem|Dominion|Wilfrid Laurier|st 76;d inf:2;over ENG:3;slots 2
AST dem|Britische Kolonien||st 78;d inf:1;over ENG:3;slots 2
NZL dem|Britische Kolonie|Richard Seddon|st 80;d inf:1;over ENG:2;slots 1
SAF aut|Britische Kolonie||name Kapkolonie und Natal;st 48;d inf:3;over ENG:1;slots 1
RAJ aut|Vizekönigreich|Lord Curzon|st 48;d inf:18 kav:4;over ENG:1;slots 1
IDC aut|Generalgouvernement||d inf:3;over FRA:0;slots 1
KOR mon|Kaiserreich|Gojong|name Kaiserreich Korea;tech -20;d inf:2;slots 1
SIA mon|Königreich|Chulalongkorn|tech -6;d inf:5;slots 1
IRN mon|Kadscharen-Monarchie|Mozaffar ad-Din Schah|name Persien;adj persisch;tech -20;d inf:5 kav:3;slots 1
AFG mon|Emirat|Abdur Rahman|tech -20;d inf:5 kav:3;slots 1
OMA,RAS,BHU,NEP mon|||tech -25;d inf:2;slots 1
BUC,CHV mon|Protektorat||tech -30;d inf:1;over RUS:1;slots 1
ETH mon|Kaiserreich|Menelik II.|st 66;ws 70;tech -12;d inf:9 kav:2;slots 1;sp kaiserreich-aeth;x Bei Adua hast du eine europäische Armee besiegt. Äthiopien bleibt frei. Und jetzt?
MAR mon|Sultanat||tech -18;d inf:4 kav:2;slots 1
LIB dem|Republik||tech -10;d inf:1;slots 1
CUB aut|US-Militärregierung||d gar:1;over USA:1;slots 1
MEX aut|Diktatur|Porfirio Díaz|st 54;d inf:5 kav:2;slots 2
BRA dem|Republik|Campos Sales|st 52;d inf:7;n BB:3 CA:5 DD:8;slots 2
ARG dem|Republik|Julio Roca|st 58;d inf:6;n BB:4 CA:5 DD:6;slots 2
CHL dem|Republik||st 54;d inf:5;n BB:3 CA:4 DD:6;slots 2
PEU,BOL,PAR,URU,COL,VEN,ECU,GUA,HON,ELS,NIC,COS,HAI,DOM aut|Republik||slots 1`),
  factions: [{ n: 'Dreibund', m: ['GER', 'AUS', 'ITA'] }], wars: [{ n: 'Zweiter Burenkrieg', att: ['ENG'], def: ['ORJ'] }],
  pacts: [['garantie', 'ENG', 'BEL'], ['garantie', 'GER', 'BEL'], ['garantie', 'ENG', 'POR'], ['garantie', 'USA', 'CUB'], ['garantie', 'USA', 'VEN']], rel: [['GER', 'FRA', -45], ['GER', 'ENG', -5], ['GER', 'RUS', -10], ['GER', 'AUS', 60], ['GER', 'TUR', 30], ['ENG', 'FRA', -25], ['ENG', 'RUS', -40], ['ENG', 'JAP', 20], ['FRA', 'RUS', 60], ['RUS', 'JAP', -45], ['RUS', 'AUS', -25], ['RUS', 'TUR', -35], ['SER', 'AUS', 15], ['SER', 'BUL', -30], ['GRE', 'TUR', -55], ['ITA', 'AUS', -10], ['ITA', 'FRA', -10], ['USA', 'SPR', -25]],
  picks: ['GER', 'ENG', 'FRA', 'RUS', 'AUS', 'JAP', 'USA', 'QNG', 'TUR', 'ITA', 'ETH', 'ORJ'], events: E00,
  notes: 'Der französisch-russische Zweiverband von 1894 richtete sich nur gegen den Dreibund und ist als enge Beziehung, nicht als Bündnis abgebildet. Bulgarien erscheint als weitgehend selbstständiges Fürstentum unter osmanischer Oberhoheit, Bosnien als österreichisch verwaltet. Der Freistaat Kongo (Privatbesitz Leopolds II., Schauplatz ungeheurer Verbrechen) wird unter Belgien geführt. ' + NAMES,
};
export { AF14, AUS19, LAT19, NAMES, PACK };
