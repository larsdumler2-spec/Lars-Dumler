import type { CDef } from '../types';
/** Staatsgebiete am 1. Januar 1936 */
export const OWN36 = `
GER: DEU POL.stettin POL.hinterpommern POL.neumark POL.breslau POL.oppeln POL.allenstein RUS.koenigsberg
DZG: POL.danzig
POL: POL.pomerellen POL.bromberg POL.posen POL.kalisch POL.kattowitz POL.tschenstochau POL.krakau POL.przemysl POL.lublin POL.kielce POL.lodz POL.warschau POL.masowien POL.bialystok UKR.lemberg UKR.tarnopol UKR.stanislau UKR.luzk UKR.rowno BLR.grodno BLR.nowogrodek BLR.brest-litowsk LTU.wilna
CZE: CZE SVK UKR.karpatenukraine
AUT: AUT
HUN: HUN
SUI: CHE
BEL: BEL COD RWA BDI
LUX: LUX
HOL: NLD SUR CUW
INS: IDN
DEN: DNK FRO GRL
ISL: ISL
NOR: NOR
SWE: SWE
FIN: FIN RUS.viborg RUS.ladoga-karelien RUS.petsamo
EST: EST
LAT: LVA
LIT: LTU -LTU.wilna
SOV: RUS -RUS.koenigsberg -RUS.viborg -RUS.ladoga-karelien -RUS.petsamo -RUS.tannu-tuwa -RUS.suedsachalin -RUS.kurilen UKR.odessa UKR.winnyzja UKR.podolien UKR.schytomyr UKR.kiew UKR.tschernihiw UKR.poltawa UKR.charkow UKR.stalino UKR.luhansk UKR.dnepropetrowsk UKR.saporoschje UKR.cherson UKR.tscherkassy BLR.minsk BLR.witebsk BLR.mogiljow BLR.gomel MDA.transnistrien GEO ARM AZE KAZ UZB TKM KGZ TJK
TAN: RUS.tannu-tuwa
MGL: MNG
ROM: ROU MDA.kischinau MDA.beltz UKR.budschak UKR.czernowitz BGR.sueddobrudscha
BUL: BGR -BGR.sueddobrudscha
YUG: SRB KOS MNE MKD BIH HRV SVN -HRV.istrien -HRV.fiume -SVN.isonzo
ALB: ALB
GRE: GRC -GRC.dodekanes
TUR: TUR -TUR.hatay
ITA: ITA HRV.istrien HRV.fiume SVN.isonzo GRC.dodekanes LBY ERI SOM
ETH: ETH
SPR: ESP MAR.spanisch-marokko MAR.westsahara GNQ
POR: PRT AGO MOZ GNB CPV STP MAC IND.goa TLS
FRA: FRA MAR.casablanca MAR.fes MAR.marrakesch MAR.agadir DZA TUN MRT SEN GIN CIV BEN BFA MLI NER TGO CMR.duala CMR.jaunde CMR.nordkamerun GAB COG CAF TCD MDG COM DJI NCL PYF SPM
SYR: SYR LBN TUR.hatay
IDC: VNM LAO KHM
ENG: GBR GIB MLT CYP ISR PSX JOR KWT ARE QAT BHR YEM.aden YEM.hadramaut SDN SDS KEN UGA TZA SOL ZMB MWI ZWE BWA LSO SWZ SYC MUS NGA GHA SLE GMB CMR.britisch-kamerun LKA MDV IOT MYS SGP BRN HKG SLB FJI KIR TON VUT CAN.neufundland CAN.labrador JAM BHS TTO BRB BLZ GUY BMU FLK
OMA: OMN
EGY: EGY
IRE: IRL
SAF: ZAF NAM
RAJ: IND -IND.goa PAK BGD MMR
CAN: CAN -CAN.neufundland -CAN.labrador
AST: AUS PNG NRU
NZL: NZL WSM
IRQ: IRQ
SAU: SAU
YEM: YEM.sanaa
IRN: IRN
AFG: AFG
NEP: NPL
BHU: BTN
SIA: THA
CHI: CHN
PRC: CHN.yan-an
SHX: CHN.taiyuan CHN.datong CHN.suiyuan
GXC: CHN.nanning CHN.guilin
YUN: CHN.kunming CHN.dali
XSM: CHN.lanzhou CHN.jiuquan CHN.yinchuan CHN.xining CHN.golmud
SIK: CHN.ueruemqi CHN.ili CHN.kaschgar CHN.hotan
TIB: CHN.lhasa CHN.chamdo CHN.ngari
MAN: CHN.harbin CHN.qiqihar CHN.jiamusi CHN.hsinking CHN.jilin-yanji CHN.mukden CHN.jinzhou CHN.hailar CHN.tongliao CHN.jehol
JAP: JPN KOR PRK TWN RUS.suedsachalin RUS.kurilen CHN.kwantung MNP FSM PLW MHL
USA: USA PRI GUM UMI
PHI: PHL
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
LIB: LBR`;
export const CORES36 = `GER: POL.danzig LTU.memelland
-CHI: TWN CHN.kwantung MNG
CHI: CHN
-RUS: RUS
-HUN: SRB.wojwodina SVK.pressburg
MEX: MEX`;
export const LATENT36 = 'SLK CRO SER SLO BOS MTN UKR BLR GEO ARM AZB KAZ UZB TKM KGZ TJK SPN MEN KOR IND PAK BRM LKA VIN LAO KHM INO MAL SGP ISR JOR LBN KUW LBA TUN ALG MAR SUD ERI SOM KEN UGA TZA NGA GHA SLE SEN MLI CIV TGO BEN BFA NER TCD CAF COG GAB CMR MDG COD RWA BDI ANG MOZ ZMB ZIM MWI BWA NAM FRG GDR'.split(' ');

const m = (tag: string, ideo: CDef['ideo'], gov: string, leader: string, x: Partial<CDef> = {}): CDef => ({ tag, ideo, gov, leader, ...x });
export const C36: CDef[] = [
  m('GER', 'faschismus', 'Nationalsozialistische Diktatur', 'Adolf Hitler', { stab: 62, ws: 45, f: [33, 28, 10], div: { inf: 28, kav: 1, pz: 3, mot: 1 }, navy: { DD: 14, SS: 18, CA: 6, BB: 3 }, air: [420, 380], tr: 60, slots: 5, spirits: ['versailles', 'diktatur-ns', 'mefo'], laws: { wehr: 2, wirt: 1, recht: 2, bildung: 2, sozial: 2, handel: 2 }, pop: { faschismus: 62, demokratie: 14, kommunismus: 10, autoritaer: 12, monarchie: 2 }, pp: 120, money: -.08, blurb: 'Die nationalsozialistische Diktatur rüstet auf und will die Nachkriegsordnung zerschlagen. Starke Industrie, knappe Rohstoffe, isoliert in Europa. Der historische Weg führt in Weltkrieg und Völkermord. Ein Umsturz ist möglich.', extra: 'uni' }),
  m('ENG', 'demokratie', 'Parlamentarische Monarchie', 'Stanley Baldwin', { stab: 68, ws: 18, f: [36, 13, 20], div: { inf: 13, mot: 2, pz: 1, gar: 12 }, navy: { DD: 160, SS: 52, CA: 54, BB: 15, CV: 6 }, air: [420, 520], tr: 420, slots: 5, spirits: ['empire', 'appeasement'], laws: { wirt: 0, wehr: 1, bildung: 2, sozial: 2, handel: 0 }, pp: 100, money: -.1, blurb: 'Weltreich mit der stärksten Flotte der Erde, aber überdehnt und kriegsmüde. Halte Europa im Gleichgewicht, rüste rechtzeitig auf oder gestalte das Empire um.', extra: 'uni' }),
  m('FRA', 'demokratie', 'Dritte Republik', 'Albert Sarraut', { stab: 48, ws: 18, f: [27, 11, 8], div: { inf: 34, kav: 3, mot: 3, pz: 1, geb: 3, gar: 10 }, navy: { DD: 66, SS: 70, CA: 17, BB: 7, CV: 1 }, air: [380, 360], tr: 160, slots: 4, spirits: ['volksfront', 'siegesopfer', 'maginot'], laws: { wehr: 2, bildung: 2, sozial: 1 }, pop: { demokratie: 58, kommunismus: 17, faschismus: 10, autoritaer: 12, monarchie: 3 }, money: -.2, blurb: 'Größtes Landheer Westeuropas hinter der Maginot-Linie, doch politisch zerrissen. Finde Verbündete, stabilisiere die Republik und stoppe den Aggressor.' }),
  m('SOV', 'kommunismus', 'Union der Sozialistischen Sowjetrepubliken', 'Josef Stalin', { stab: 55, ws: 35, f: [38, 32, 5], div: { inf: 72, kav: 14, mot: 3, pz: 5, gar: 4 }, navy: { DD: 24, SS: 80, CA: 6, BB: 3 }, air: [1100, 900], tr: 40, slots: 4, spirits: ['fuenfjahresplan', 'weites-land'], laws: { wehr: 2, wirt: 1, handel: 3, recht: 2, bildung: 2, sozial: 2 }, q: .8, exp: .05, pop: { kommunismus: 76, demokratie: 6, autoritaer: 8, faschismus: 2, monarchie: 8 }, blurb: 'Riesiges Land, rasante Industrialisierung, erkauft mit Zwang und Hunger. Der Terror gegen die eigene Führung droht das Heer zu lähmen. Wie du damit umgehst, liegt bei dir.', extra: 'uni' }),
  m('ITA', 'faschismus', 'Faschistische Diktatur', 'Benito Mussolini', { stab: 60, ws: 38, f: [17, 12, 8], div: { inf: 34, geb: 5, mot: 2, pz: 1, kav: 2, gar: 10 }, navy: { DD: 72, SS: 62, CA: 21, BB: 4 }, air: [420, 400], tr: 110, slots: 3, spirits: ['mare-nostrum', 'korporatismus'], laws: { wehr: 2, wirt: 1, recht: 2 }, q: .85, at: 'inf 8 ERI.eritrea|geb 3 ERI.eritrea|inf 3 SOM.mogadischu|mot 1 SOM.mogadischu', blurb: 'Das faschistische Regime führt Krieg in Äthiopien und träumt vom Mittelmeerreich. Rohstoffarm und überdehnt, aber umworben von allen Seiten.' }),
  m('JAP', 'autoritaer', 'Kaiserreich unter Einfluss des Militärs', 'Keisuke Okada', { stab: 58, ws: 48, f: [19, 17, 12], div: { inf: 24, kav: 2, mar: 1, gar: 8 }, navy: { DD: 102, SS: 57, CA: 37, BB: 9, CV: 4 }, air: [520, 420], tr: 200, slots: 4, spirits: ['heer-marine', 'kaiserweg'], laws: { wehr: 2, wirt: 1, recht: 2, bildung: 2 }, exp: .25, pop: { autoritaer: 48, faschismus: 20, demokratie: 18, kommunismus: 4, monarchie: 10 }, blurb: 'Moderne Flotte, erfahrenes Heer, fast keine Rohstoffe. Heer und Marine streiten um den Kurs: Festland, Südsee oder Ausgleich.' }),
  m('USA', 'demokratie', 'Präsidialrepublik', 'Franklin D. Roosevelt', { stab: 62, ws: 8, f: [125, 9, 12], div: { inf: 9, kav: 2, pz: 1, gar: 4 }, navy: { DD: 170, SS: 84, CA: 27, BB: 15, CV: 4 }, air: [380, 420], tr: 260, slots: 5, spirits: ['isolation', 'depression'], laws: { wirt: 0, wehr: 1, handel: 0, bildung: 2 }, blurb: 'Schlafender Riese mit der größten Industrie der Welt. Wirtschaftskrise und Isolationismus bremsen dich. Wecke das Land, oder halte es aus allem heraus.', extra: 'uni' }),
  m('POL', 'autoritaer', 'Sanacja-Regierung', 'Ignacy Mościcki', { stab: 56, ws: 40, f: [9, 6, 1], div: { inf: 29, kav: 9, gar: 3 }, navy: { DD: 4, SS: 3 }, air: [240, 180], tr: 8, slots: 2, spirits: ['junge-nation', 'sanacja'], laws: { wehr: 2 }, pop: { autoritaer: 46, demokratie: 32, kommunismus: 7, faschismus: 9, monarchie: 6 }, blurb: 'Zwischen Deutschland und der Sowjetunion ist jeder Fehler tödlich. Suche Bündnisse, schaffe ein Zwischenmeer-Bündnis oder werde selbst zur Großmacht.' }),
  m('AUT', 'autoritaer', 'Ständestaat', 'Kurt Schuschnigg', { stab: 42, ws: 25, f: [6, 2, 0], div: { inf: 5, geb: 2, mot: 1 }, air: [40, 20], slots: 2, spirits: ['staendestaat'], pop: { autoritaer: 40, faschismus: 24, demokratie: 26, kommunismus: 3, monarchie: 7 }, blurb: 'Ein kleiner Staat im Schatten des Nachbarn. Rette die Unabhängigkeit mit Rom, dem Donauraum, der Demokratie oder der Rückkehr der Habsburger.' }),
  m('CZE', 'demokratie', 'Parlamentarische Republik', 'Edvard Beneš', { stab: 60, ws: 35, f: [13, 8, 0], div: { inf: 17, kav: 4, mot: 1, gar: 2 }, air: [260, 160], slots: 3, spirits: ['vielvoelker', 'ruestungsschmiede'], laws: { wehr: 2, bildung: 2, sozial: 2 }, blurb: 'Letzte Demokratie Mitteleuropas mit moderner Rüstung und starken Grenzbefestigungen. Halte dem Druck stand, wenn München dich fallen lässt.' }),
  m('CHI', 'autoritaer', 'Nationalregierung der Kuomintang', 'Chiang Kai-shek', { stab: 40, ws: 40, f: [10, 6, 1], div: { inf: 52, kav: 3, gar: 10 }, navy: { CA: 3, DD: 6 }, air: [120, 80], tr: 14, slots: 2, spirits: ['kriegsherren', 'dunkles-jahrzehnt'], laws: { wehr: 1, handel: 1 }, q: .65, exp: .05, blurb: 'Ein zersplittertes Riesenreich zwischen Kriegsherren, Kommunisten und Japan. Eine das Land, bevor der große Angriff kommt.' }),
  m('SPR', 'demokratie', 'Zweite Republik', 'Manuel Azaña', { stab: 32, ws: 30, f: [9, 4, 3], div: { inf: 18, kav: 1, gar: 4 }, navy: { DD: 16, SS: 12, CA: 7, BB: 1 }, air: [120, 90], tr: 30, slots: 2, spirits: ['zerrissen'], pop: { demokratie: 38, kommunismus: 22, faschismus: 12, autoritaer: 18, monarchie: 10 }, blurb: 'Die Republik steht am Rand des Bürgerkriegs. Entschärfe die Krise oder gewinne den Krieg, in den sich ganz Europa einmischt.' }),
  m('TUR', 'autoritaer', 'Republik unter Einparteienherrschaft', 'Kemal Atatürk', { stab: 66, ws: 32, f: [6, 3, 1], div: { inf: 20, kav: 5, gar: 3 }, navy: { DD: 4, SS: 5, CA: 3, BB: 1 }, air: [110, 80], tr: 14, slots: 2, spirits: ['kemalismus'], laws: { wehr: 2 }, blurb: 'Junge Republik an den Meerengen, umworben von allen Lagern. Modernisiere das Land und entscheide, wem die Dardanellen offenstehen.' }),
  // Abhängige Gebiete
  m('RAJ', 'autoritaer', 'Vizekönigreich', 'Lord Willingdon', { over: 'ENG', auto: 0, stab: 42, f: [9, 4, 1], div: { inf: 12, kav: 2, gar: 6 }, slots: 1, tr: 20, laws: { wehr: 0 } }), m('CAN', 'demokratie', 'Dominion', 'William Lyon Mackenzie King', { over: 'ENG', auto: 3, stab: 68, ws: 15, f: [13, 3, 2], div: { inf: 3, gar: 1 }, navy: { DD: 6 }, air: [60, 30], tr: 30, slots: 2 }), m('AST', 'demokratie', 'Dominion', 'Joseph Lyons', { over: 'ENG', auto: 3, stab: 68, ws: 20, f: [8, 3, 2], div: { inf: 3, kav: 1, gar: 1 }, navy: { DD: 5, CA: 5 }, air: [60, 40], tr: 24, slots: 2 }), m('NZL', 'demokratie', 'Dominion', 'Michael Joseph Savage', { over: 'ENG', auto: 3, stab: 70, f: [3, 1, 1], div: { inf: 1, gar: 1 }, navy: { CA: 2 }, tr: 10, slots: 1 }), m('SAF', 'demokratie', 'Dominion', 'J. B. M. Hertzog', { over: 'ENG', auto: 3, stab: 52, f: [5, 1, 1], div: { inf: 2, gar: 2 }, tr: 10, slots: 1, blurb: 'Eine Demokratie nur für die weiße Minderheit: Die schwarze Bevölkerungsmehrheit ist rechtlos.' }),
  m('EGY', 'monarchie', 'Königreich unter britischem Einfluss', 'Fuad I.', { over: 'ENG', auto: 2, stab: 46, div: { inf: 2, gar: 2 } }), m('OMA', 'monarchie', 'Sultanat', 'Said ibn Taimur', { over: 'ENG', auto: 1, div: { gar: 1 } }), m('IDC', 'autoritaer', 'Generalgouvernement', 'René Robin', { over: 'FRA', auto: 0, stab: 40, div: { inf: 2, gar: 4 }, slots: 1 }), m('SYR', 'autoritaer', 'Mandatsgebiet des Völkerbunds', 'Damien de Martel', { over: 'FRA', auto: 1, stab: 38, div: { inf: 1, gar: 2 } }), m('INS', 'autoritaer', 'Generalgouvernement', 'Bonifacius de Jonge', { over: 'HOL', auto: 0, stab: 46, f: [4, 1, 1], div: { inf: 3, gar: 4 }, navy: { DD: 7, SS: 12, CA: 3 }, air: [50, 60], tr: 40, slots: 1 }),
  m('ISL', 'demokratie', 'Königreich in Personalunion mit Dänemark', 'Hermann Jónasson', { over: 'DEN', auto: 3, stab: 75, div: { gar: 1 } }), m('MAN', 'autoritaer', 'Von Japan gelenkter Staat', 'Puyi', { over: 'JAP', auto: 2, stab: 45, f: [7, 3, 1], div: { inf: 6, kav: 2, gar: 3 }, q: .7, slots: 1 }), m('PHI', 'demokratie', 'Commonwealth unter US-Hoheit', 'Manuel Quezon', { over: 'USA', auto: 2, stab: 56, div: { inf: 2, gar: 2 } }), m('MGL', 'kommunismus', 'Volksrepublik', 'Chorloogiin Tschoibalsan', { over: 'SOV', auto: 2, stab: 48, div: { kav: 4 }, tech: -8 }), m('TAN', 'kommunismus', 'Volksrepublik', 'Saltschak Toka', { over: 'SOV', auto: 1, div: { gar: 1 }, tech: -15 }),
  // Europa
  m('DZG', 'faschismus', 'Freie Stadt unter Völkerbundsaufsicht', 'Arthur Greiser', { stab: 50, f: [1, 0, 1], div: { gar: 1 }, navy: {} }), m('HUN', 'autoritaer', 'Königreich mit Reichsverweser', 'Miklós Horthy', { stab: 56, ws: 36, f: [5, 3, 0], div: { inf: 7, kav: 2 }, air: [60, 60], slots: 2, spirits: [] }), m('ROM', 'monarchie', 'Königreich', 'Carol II.', { stab: 46, ws: 28, f: [8, 4, 1], div: { inf: 20, kav: 3, geb: 2 }, navy: { DD: 5, SS: 1 }, air: [150, 100], slots: 2, pop: { monarchie: 40, faschismus: 20, demokratie: 25, autoritaer: 12, kommunismus: 3 } }), m('YUG', 'monarchie', 'Königreich', 'Prinzregent Paul', { stab: 40, ws: 34, f: [6, 3, 1], div: { inf: 18, kav: 2, geb: 2 }, navy: { DD: 4, SS: 4 }, air: [130, 120], slots: 2, spirits: ['vielvoelker'] }), m('BUL', 'monarchie', 'Zarentum', 'Boris III.', { stab: 52, ws: 34, f: [4, 2, 1], div: { inf: 9, kav: 1 }, slots: 2 }), m('GRE', 'monarchie', 'Königreich', 'Georg II.', { stab: 48, ws: 34, f: [4, 2, 2], div: { inf: 11, geb: 1, kav: 1 }, navy: { DD: 10, SS: 6, CA: 2 }, tr: 40, slots: 2 }), m('ALB', 'monarchie', 'Königreich', 'Zogu I.', { stab: 45, div: { inf: 1, geb: 1 }, slots: 1 }),
  m('POR', 'autoritaer', 'Estado Novo', 'António de Oliveira Salazar', { stab: 66, ws: 18, f: [4, 2, 2], div: { inf: 6, gar: 8 }, navy: { DD: 6, SS: 3 }, tr: 30, slots: 2 }), m('BEL', 'demokratie', 'Parlamentarische Monarchie', 'Paul van Zeeland', { stab: 60, ws: 22, f: [10, 4, 1], div: { inf: 13, kav: 1, gar: 4 }, air: [90, 60], tr: 20, slots: 2 }), m('HOL', 'demokratie', 'Parlamentarische Monarchie', 'Hendrikus Colijn', { stab: 72, ws: 14, f: [9, 3, 4], div: { inf: 8, gar: 2 }, navy: { DD: 10, SS: 14, CA: 3 }, air: [70, 40], tr: 110, slots: 3, spirits: ['neutralitaet'] }), m('LUX', 'demokratie', 'Großherzogtum', 'Joseph Bech', { stab: 78, f: [1, 0, 0], div: { gar: 1 }, spirits: ['neutralitaet'] }), m('SUI', 'demokratie', 'Eidgenossenschaft', 'Albert Meyer', { stab: 84, ws: 40, f: [7, 4, 0], div: { inf: 7, geb: 4 }, air: [80, 40], slots: 2, spirits: ['milizheer'] }),
  m('DEN', 'demokratie', 'Parlamentarische Monarchie', 'Thorvald Stauning', { stab: 76, ws: 8, f: [6, 1, 2], div: { inf: 2, gar: 1 }, navy: { DD: 7, SS: 7 }, tr: 40, slots: 2, spirits: ['neutralitaet'] }), m('NOR', 'demokratie', 'Parlamentarische Monarchie', 'Johan Nygaardsvold', { stab: 76, ws: 14, f: [4, 1, 3], div: { inf: 4, geb: 1 }, navy: { DD: 9, SS: 6 }, tr: 120, slots: 2, spirits: ['neutralitaet'] }), m('SWE', 'demokratie', 'Parlamentarische Monarchie', 'Per Albin Hansson', { stab: 82, ws: 20, f: [10, 5, 3], div: { inf: 8, kav: 1, geb: 1 }, navy: { DD: 18, SS: 14, CA: 2, BB: 2 }, air: [90, 60], tr: 50, slots: 3, spirits: ['neutralitaet'] }), m('FIN', 'demokratie', 'Republik', 'Pehr Evind Svinhufvud', { stab: 70, ws: 55, f: [4, 2, 1], div: { inf: 9, kav: 1 }, navy: { DD: 1, SS: 5, CA: 1 }, air: [70, 30], slots: 2, spirits: ['wintertruppen'], exp: .3 }), m('EST', 'autoritaer', 'Präsidialregime', 'Konstantin Päts', { stab: 62, div: { inf: 2 }, slots: 1 }), m('LAT', 'autoritaer', 'Präsidialregime', 'Kārlis Ulmanis', { stab: 62, div: { inf: 3 }, slots: 1 }), m('LIT', 'autoritaer', 'Präsidialregime', 'Antanas Smetona', { stab: 58, div: { inf: 3 }, slots: 1 }), m('IRE', 'demokratie', 'Freistaat', 'Éamon de Valera', { stab: 66, ws: 12, div: { inf: 2 }, spirits: ['neutralitaet'], slots: 1 }),
  // Naher Osten, Afrika, Asien
  m('ETH', 'monarchie', 'Kaiserreich', 'Haile Selassie', { stab: 55, ws: 78, f: [1, 1, 0], div: { inf: 9, gar: 10 }, q: .6, spirits: ['kaiserreich-aeth'], tech: -22, slots: 1 }), m('LIB', 'demokratie', 'Republik', 'Edwin Barclay', { div: { gar: 1 } }), m('IRQ', 'monarchie', 'Königreich', 'Ghazi I.', { stab: 40, div: { inf: 3 }, slots: 1 }), m('SAU', 'monarchie', 'Königreich', 'Ibn Saud', { stab: 62, div: { kav: 2, gar: 2 }, tech: -14 }), m('YEM', 'monarchie', 'Imamat', 'Yahya Muhammad Hamid ed-Din', { div: { gar: 3 }, tech: -22 }), m('IRN', 'autoritaer', 'Kaiserreich', 'Reza Schah Pahlavi', { stab: 52, f: [4, 1, 0], div: { inf: 9, kav: 2 }, slots: 2 }), m('AFG', 'monarchie', 'Königreich', 'Mohammed Zahir Schah', { div: { inf: 3, gar: 3 }, tech: -15 }), m('NEP', 'monarchie', 'Königreich', 'Juddha Shamsher Rana', { stab: 60, div: { geb: 2, inf: 1 }, tech: -15 }), m('BHU', 'monarchie', 'Königreich', 'Jigme Wangchuk', { div: { gar: 1 }, tech: -20 }), m('SIA', 'autoritaer', 'Konstitutionelle Monarchie unter Militäreinfluss', 'Phraya Phahon', { stab: 54, ws: 34, f: [3, 2, 1], div: { inf: 9, kav: 1 }, navy: { DD: 5, SS: 4, CA: 2 }, air: [60, 40], tr: 12, slots: 1 }),
  m('PRC', 'kommunismus', 'Räteregierung', 'Mao Zedong', { name: 'Chinesische Sowjetrepublik', adj: 'rotchinesisch', stab: 68, ws: 75, f: [1, 1, 0], div: { inf: 5 }, q: .55, exp: .4, tech: -8, slots: 1 }), m('SHX', 'autoritaer', 'Kriegsherr', 'Yan Xishan', { f: [2, 2, 0], div: { inf: 6 }, q: .65, tech: -8, slots: 1 }), m('GXC', 'autoritaer', 'Kriegsherr', 'Li Zongren', { f: [1, 1, 0], div: { inf: 7 }, q: .7, tech: -7, slots: 1 }), m('YUN', 'autoritaer', 'Kriegsherr', 'Long Yun', { f: [1, 1, 0], div: { inf: 5 }, q: .65, tech: -9, slots: 1 }), m('XSM', 'autoritaer', 'Kriegsherr', 'Ma Bufang', { f: [1, 1, 0], div: { kav: 5, inf: 2 }, q: .65, tech: -10, slots: 1 }), m('SIK', 'autoritaer', 'Kriegsherr mit sowjetischem Rückhalt', 'Sheng Shicai', { f: [1, 1, 0], div: { inf: 4 }, q: .65, tech: -9, slots: 1 }), m('TIB', 'monarchie', 'Theokratie', 'Reting Rinpoche', { stab: 66, div: { gar: 3 }, tech: -25 }),
  // Amerika
  m('MEX', 'autoritaer', 'Präsidialrepublik', 'Lázaro Cárdenas', { stab: 58, f: [8, 2, 1], slots: 2 }), m('BRA', 'autoritaer', 'Präsidialrepublik', 'Getúlio Vargas', { stab: 52, f: [10, 3, 2], div: { inf: 9, gar: 3 }, navy: { DD: 8, SS: 4, CA: 2, BB: 2 }, slots: 2 }), m('ARG', 'autoritaer', 'Präsidialrepublik', 'Agustín Pedro Justo', { stab: 56, f: [9, 3, 2], div: { inf: 6, kav: 2 }, navy: { DD: 12, SS: 3, CA: 5, BB: 2 }, air: [60, 40], slots: 2 }), m('CHL', 'demokratie', 'Präsidialrepublik', 'Arturo Alessandri', { stab: 55, f: [5, 1, 1], div: { inf: 4, geb: 1 }, navy: { DD: 8, SS: 9, CA: 3, BB: 1 }, slots: 1 }), m('PEU', 'autoritaer', 'Militärregierung', 'Óscar Benavides', { stab: 50 }), m('COL', 'demokratie', 'Präsidialrepublik', 'Alfonso López Pumarejo', { stab: 56 }), m('VEN', 'autoritaer', 'Präsidialregime', 'Eleazar López Contreras', { stab: 50 }), m('ECU', 'autoritaer', 'Übergangsregierung', 'Federico Páez', { stab: 42 }), m('BOL', 'autoritaer', 'Präsidialrepublik', 'José Luis Tejada Sorzano', { stab: 35 }), m('PAR', 'autoritaer', 'Präsidialrepublik', 'Eusebio Ayala', { stab: 40 }), m('URU', 'autoritaer', 'Präsidialregime', 'Gabriel Terra', { stab: 58 }),
  m('CUB', 'autoritaer', 'Präsidialrepublik', 'José Barnet', { stab: 42 }), m('GUA', 'autoritaer', 'Diktatur', 'Jorge Ubico', {}), m('HON', 'autoritaer', 'Diktatur', 'Tiburcio Carías Andino', {}), m('ELS', 'autoritaer', 'Militärdiktatur', 'Maximiliano Hernández Martínez', {}), m('NIC', 'demokratie', 'Präsidialrepublik', 'Juan Bautista Sacasa', { stab: 35 }), m('COS', 'demokratie', 'Präsidialrepublik', 'Ricardo Jiménez Oreamuno', { stab: 70 }), m('PAN', 'demokratie', 'Präsidialrepublik', 'Harmodio Arias Madrid', {}), m('HAI', 'autoritaer', 'Präsidialrepublik', 'Sténio Vincent', {}), m('DOM', 'autoritaer', 'Diktatur', 'Rafael Trujillo', {}),
  // noch nicht bestehende Staaten mit Vorgaben
  m('SPN', 'faschismus', 'Militärjunta', 'Francisco Franco', { ws: 70, stab: 60 }), m('SLK', 'faschismus', 'Slowakischer Staat', 'Jozef Tiso', { stab: 50 }), m('CRO', 'faschismus', 'Unabhängiger Staat', 'Ante Pavelić', {}), m('MEN', 'autoritaer', 'Autonome Regierung', 'Demchugdongrub', {}), m('KOR', 'demokratie', 'Republik', 'Kim Gu', {}), m('IND', 'demokratie', 'Republik', 'Jawaharlal Nehru', {}), m('PAK', 'demokratie', 'Republik', 'Muhammad Ali Jinnah', {}), m('ISR', 'demokratie', 'Parlamentarische Republik', 'David Ben-Gurion', { adj: 'israelisch' }), m('FRG', 'demokratie', 'Bundesrepublik', 'Übergangsrat', {}), m('GDR', 'kommunismus', 'Volksrepublik', 'Übergangsrat', {}),
];
