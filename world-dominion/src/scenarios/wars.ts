/** Grundversionen der Weltkriegsepoche: 1914, 1919, 1933, 1939, 1945 */
import type { CDef, EventDef, ScenarioDef } from './types';
import { CORES19, cdefs } from './common';
import { AF14, AUS19, LAT19, NAMES, PACK, ohne } from './early';
import { C36, CORES36, LATENT36, OWN36 } from './s1936/world';
import { DEC36, EV36 } from './s1936/events';
import { S1936 } from './s1936';

const REICH = 'DEU POL.stettin POL.hinterpommern POL.neumark POL.breslau POL.oppeln POL.allenstein POL.danzig POL.pomerellen POL.bromberg POL.posen POL.kattowitz RUS.koenigsberg LTU.memelland FRA.elsass FRA.lothringen DNK.nordschleswig';
const RUS14 = `RUS: RUS UKR -UKR.lemberg -UKR.tarnopol -UKR.stanislau -UKR.karpatenukraine -UKR.czernowitz BLR EST LVA LTU -LTU.memelland MDA GEO ARM AZE KAZ KGZ TKM TJK.pamir UZB.taschkent UZB.samarkand UZB.fergana TUR.kars -RUS.koenigsberg -RUS.kurilen -RUS.suedsachalin POL.warschau POL.masowien POL.bialystok POL.lodz POL.kalisch POL.kielce POL.lublin POL.tschenstochau
FIN: FIN
BUC: UZB.buchara TJK.stalinabad
CHV: UZB.karakalpakien`;
const ASIA14 = `RAJ: IND -IND.goa PAK BGD MMR
NEP: NPL
BHU: BTN
AFG: AFG
SIA: THA
IDC: VNM LAO KHM
IRN: IRN
OMA: OMN
CHI: CHN -CHN.lhasa -CHN.chamdo -CHN.ngari -CHN.qingdao -CHN.kwantung
TIB: CHN.lhasa CHN.chamdo CHN.ngari
MGL: MNG
JAP: JPN TWN KOR PRK RUS.kurilen RUS.suedsachalin CHN.kwantung
USA: USA PRI GUM UMI PHL
CUB: CUB
PAN: PAN
MEX: MEX
CAN: CAN -CAN.neufundland -CAN.labrador
AST: AUS PNG.papua
NZL: NZL
SAF: ZAF
EGY: EGY`;
const EURO14 = `SUI: CHE
BEL: BEL
LUX: LUX
HOL: NLD CUW SUR
DEN: DNK.juetland DNK.seeland FRO GRL ISL
SWE: SWE
NOR: NOR
SPR: ESP
POR: PRT MAC IND.goa TLS
ENG: GBR IRL GIB MLT CYP JAM BHS TTO BRB BLZ GUY BMU FLK IOT LKA MDV HKG SGP YEM.aden YEM.hadramaut MYS BRN BHR ARE KWT CAN.neufundland CAN.labrador`;
const COMMON14 = `
HOL dem|Konstitutionelle Monarchie|Wilhelmina|st 76;d inf:8 gar:4;n BB:7 CA:8 DD:26 SS:6;slots 3;sp neutralitaet
LUX mon|Großherzogtum||d gar:1;sp neutralitaet
DEN,SWE,NOR dem|Konstitutionelle Monarchie||st 74;d inf:6;slots 2;sp neutralitaet
SUI dem|Bundesrepublik||st 78;sp milizheer neutralitaet;d inf:8;slots 3
SPR mon|Konstitutionelle Monarchie|Alfons XIII.|st 46;d inf:12 gar:4;n BB:3 CA:5 DD:10;slots 2;sp neutralitaet
CAN dem|Dominion|Robert Borden|st 76;d inf:3;over ENG:3;slots 2
AST dem|Dominion|Joseph Cook|st 78;d inf:3 kav:1;n BB:1 CA:4 DD:3;over ENG:3;slots 2
NZL dem|Dominion|William Massey|st 80;d inf:1;over ENG:3;slots 1
SAF aut|Dominion|Louis Botha|st 52;d inf:3;over ENG:3;slots 1
RAJ aut|Vizekönigreich||st 48;d inf:20 kav:4;over ENG:1;slots 1
EGY mon|Britisches Protektorat||d inf:2;over ENG:1;slots 1
IDC aut|Generalgouvernement||d inf:3;over FRA:0;slots 1
NEP,BHU,OMA mon|||tech -20;d inf:2;slots 1
AFG mon|Emirat|Habibullah Khan|tech -18;d inf:5 kav:2;slots 1
IRN mon|Kadscharen-Monarchie|Ahmad Schah|name Persien;adj persisch;st 34;tech -18;d inf:4 kav:3;slots 1
SIA mon|Königreich|Vajiravudh|tech -4;d inf:5;slots 1
MGL mon|Theokratie|Bogd Khan|tech -25;d kav:3;slots 1
TIB mon|Theokratie|Dreizehnter Dalai Lama|tech -25;d inf:2;slots 1
ETH mon|Kaiserreich||st 48;ws 65;tech -14;d inf:9 kav:2;slots 1;sp kaiserreich-aeth
LIB,HAI,DOM dem|Republik||tech -8;d inf:1;slots 1
CUB,PAN dem|Republik||d inf:1;slots 1
BRA dem|Republik||st 54;d inf:8;n BB:3 CA:4 DD:12;slots 2
ARG dem|Republik||st 62;d inf:6 kav:1;n BB:4 CA:5 DD:7;slots 2
CHL dem|Republik||st 58;d inf:5;n BB:3 CA:5 DD:7;slots 2
PEU,BOL,PAR,URU,COL,VEN,ECU,GUA,HON,ELS,NIC,COS aut|Republik||slots 1`;

// ------------------------------------------------------------------ 1914
const E14: EventDef[] = [
  { id: 'sarajevo', tag: 'AUS', from: '1914-07-05', w: 8, title: 'Schüsse in Sarajevo', text: 'Thronfolger Franz Ferdinand und seine Frau Sophie sind tot, erschossen von einem jungen bosnischen Serben. Die Spur führt nach Belgrad. In Wien wächst der Wunsch nach einer endgültigen Abrechnung.', news: 'Wien fragt in Berlin an, ob das Deutsche Reich Österreich-Ungarn den Rücken deckt.', opts: [{ n: 'Rückendeckung in Berlin erbitten', hist: true, ai: 6, fx: 'event blanko GER 1|tension 5' }, { n: 'Nur die Täter verfolgen', ai: 1, fx: 'rel SER 10|stab -5|ws -5|tension -5|diverge 12' }] },
  { id: 'blanko', tag: 'GER', call: true, title: 'Der Blankoscheck', text: 'Österreich-Ungarn will Serbien zur Rechenschaft ziehen und bittet um bedingungslose Unterstützung. Ein Krieg mit Russland und Frankreich ist möglich.', news: 'Berlin sagt Wien bedingungslose Unterstützung zu.', opts: [{ n: 'Bedingungslose Treue', hist: true, ai: 6, fx: 'event ultimatum AUS 17|tension 5' }, { n: 'Zur Mäßigung mahnen', ai: 1, fx: 'rel AUS -20|rel RUS 15|rel ENG 15|tension -8|diverge 15' }] },
  { id: 'ultimatum', tag: 'AUS', call: true, w: 8, title: 'Ultimatum an Serbien', text: 'Der Text ist so abgefasst, dass Belgrad ihn kaum annehmen kann. Achtundvierzig Stunden bleiben.', news: 'Österreich-Ungarn stellt Serbien ein Ultimatum.', opts: [{ n: 'Ultimatum überreichen', hist: true, ai: 6, fx: 'event krieg_serbien AUS 5|tension 10' }, { n: 'Britische Konferenz annehmen', ai: 1, fx: 'rel ENG 20|tension -8|stab -3|diverge 15' }] },
  { id: 'krieg_serbien', tag: 'AUS', call: true, w: 10, title: 'An meine Völker!', text: 'Serbien hat fast alle Punkte angenommen. Der Kaiser könnte zufrieden sein. Der Generalstab ist es nicht.', news: 'Österreich-Ungarn erklärt Serbien den Krieg.', opts: [{ n: 'Krieg erklären', hist: true, ai: 6, fx: 'war SER Erster_Weltkrieg|event mobil_ru RUS 2|tension 12|ws 15' }, { n: 'Halt in Belgrad', ai: 1, fx: 'take SRB.belgrad|rel RUS -20|tension 5|diverge 10' }] },
  { id: 'mobil_ru', tag: 'RUS', call: true, w: 10, title: 'Generalmobilmachung', text: 'Der Zar hat den Befehl zur Mobilmachung einmal zurückgenommen. Seine Generäle warnen: Eine Teilmobilmachung ist technisch unmöglich.', news: 'Russland macht gegen Österreich-Ungarn und Deutschland mobil.', opts: [{ n: 'Serbien beistehen', hist: true, ai: 6, fx: 'war AUS|event schlieffen GER 1|ws 15|mod Mobilmachung 200 ausbildung=.3,org=.1|tension 10' }, { n: 'Serbien seinem Schicksal überlassen', ai: 1, fx: 'stab -12|rel SER -50|rel FRA -20|diverge 18' }] },
  { id: 'schlieffen', tag: 'GER', call: true, w: 12, title: 'Der Aufmarsch', text: 'Der Plan des Generalstabs kennt nur einen Fall: Frankreich in sechs Wochen über Belgien niederwerfen, dann gegen Russland. Belgiens Neutralität ist seit 1839 garantiert, auch von Preußen.', news: 'Das Deutsche Reich erklärt Russland und Frankreich den Krieg und marschiert in Belgien ein.', opts: [{ n: 'Durch Belgien nach Paris', hist: true, ai: 6, fx: 'war RUS|war FRA|war LUX|war BEL|event belgien_eng ENG 1|ws 20|mod Aufmarsch_im_Westen 45 angriff=.2,tempo=.2|tension 15' }, { n: 'Im Westen halten, im Osten angreifen', ai: 1, fx: 'war RUS|war FRA|ws 10|tension 10|diverge 10' }, { n: 'Den Kaiserbrief an den Zaren ernst nehmen', ai: 0, fx: 'rel RUS 20|stab -10|tension -10|diverge 20' }] },
  { id: 'belgien_eng', tag: 'ENG', call: true, w: 10, title: 'Ein Fetzen Papier', text: 'Deutsche Truppen stehen in Belgien. Außenminister Grey blickt aus dem Fenster und spricht von Lichtern, die in ganz Europa ausgehen.', news: 'Großbritannien erklärt dem Deutschen Reich den Krieg.', opts: [{ n: 'Belgien verteidigen', hist: true, ai: 6, fx: 'join FRA|war GER|war AUS|ws 25|tension 10' }, { n: 'Neutral bleiben', ai: 1, fx: 'stab -8|rel FRA -40|rel BEL -50|diverge 20' }] },
  { id: 'qingdao', tag: 'JAP', from: '1914-08-23', when: '@ENG war GER', title: 'Japan greift zu', text: 'Deutschlands Stützpunkt Tsingtau und seine Südseeinseln sind schutzlos.', news: 'Japan erklärt dem Deutschen Reich den Krieg.', opts: [{ n: 'An die Seite Englands treten', hist: true, ai: 5, fx: 'war GER|take CHN.qingdao MNP FSM PLW MHL' }, { n: 'Abwarten', ai: 1, fx: 'pp 40' }] },
  { id: 'marne', tag: 'GER', from: '1914-09-09', to: '1915-06-01', w: 6, when: 'war FRA', title: 'Das Wunder an der Marne', text: 'Der rechte Flügel steht vor Paris und kann nicht mehr. Nach dem Rückzug graben sich beide Seiten ein, von der Nordsee bis zur Schweiz. Maschinengewehr und Stacheldraht machen jeden Angriff zum Massensterben.', news: 'Der Vormarsch ist an der Marne gescheitert. Der Bewegungskrieg erstarrt zum Stellungskrieg.', opts: [{ n: 'Eingraben', hist: true, ai: 6, fx: 'mod Stellungskrieg 1250 abwehr=.8,angriff=-.1|@AUS mod Stellungskrieg 1250 abwehr=.8,angriff=-.1|@FRA mod Stellungskrieg 1250 abwehr=.8,angriff=-.1|@ENG mod Stellungskrieg 1250 abwehr=.6,angriff=-.1|@RUS mod Stellungskrieg 1250 abwehr=.45,angriff=-.1|@ITA mod Stellungskrieg 1250 abwehr=.6,angriff=-.1|@TUR mod Stellungskrieg 1250 abwehr=.7,angriff=-.1|@BUL mod Stellungskrieg 1250 abwehr=.6,angriff=-.1|@SER mod Stellungskrieg 1250 abwehr=.4,angriff=-.1' }] },
  { id: 'osman14', tag: 'TUR', from: '1914-10-29', when: '@GER war RUS|nowar RUS', w: 5, title: 'Goeben und Breslau', text: 'Zwei deutsche Kreuzer unter osmanischer Flagge haben russische Häfen beschossen. Kriegsminister Enver hat das Reich gebunden, ohne alle zu fragen.', news: 'Das Osmanische Reich tritt an die Seite der Mittelmächte.', opts: [{ n: 'An der Seite Berlins', hist: true, ai: 6, fx: 'join GER|war RUS|war ENG|war FRA|ws 15' }, { n: 'Neutral bleiben', ai: 1, fx: 'stab 5|rel GER -25|rel ENG 15|diverge 10' }] },
  { id: 'aghet', tag: 'TUR', from: '1915-04-24', sober: true, when: 'anywar', title: 'Völkermord an den Armeniern', text: 'Die Regierung in Konstantinopel lässt armenische Intellektuelle verhaften. Es folgen Deportationen in die syrische Wüste, Massaker und Hunger. Historiker schätzen, dass zwischen 800.000 und 1,5 Millionen Armenier ermordet wurden. Auch Assyrer und Griechen werden verfolgt. Dieses Ereignis bringt keinerlei Vorteil.', news: 'Berichte über Massenmorde an Armeniern erschüttern die Welt.', opts: [{ n: 'Das geschieht unter dieser Regierung', hist: true, ai: 6, fx: 'relall -20|stab -8|mod Verwüstetes_Ostanatolien 2500 fabrik=-.1,rekruten=-.08,nahrung=-.08' }, { n: 'Den Befehl verweigern und die Verantwortlichen absetzen', ai: 0, fx: 'stab -6|pp -60|relall 10|diverge 12' }] },
  { id: 'italien15', tag: 'ITA', from: '1915-05-23', when: '@AUS anywar|nowar AUS', w: 5, title: 'Londoner Vertrag', text: 'Italien gehört dem Dreibund an, hat sich im Sommer 1914 aber für neutral erklärt. Nun verspricht die Entente Trient, Triest und Istrien.', news: 'Italien erklärt Österreich-Ungarn den Krieg.', opts: [{ n: 'Seite wechseln', hist: true, ai: 6, fx: 'core ITA.trentino ITA.suedtirol ITA.triest HRV.istrien SVN.isonzo|join FRA|war AUS|ws 15' }, { n: 'Heiliger Egoismus: neutral bleiben', ai: 1, fx: 'stab 6|diverge 6' }, { n: 'Dem Dreibund treu', ai: 0, fx: 'join GER|war FRA|diverge 14' }] },
  { id: 'bulgarien15', tag: 'BUL', from: '1915-10-14', when: '@SER war AUS|exists SER', title: 'Bulgariens Stunde', text: 'Makedonien, 1913 verloren, liegt offen da, wenn man Serbien von hinten angreift.', news: 'Bulgarien tritt in den Krieg gegen Serbien ein.', opts: [{ n: 'Serbien angreifen', hist: true, ai: 5, fx: 'core MKD|join GER|war SER' }, { n: 'Neutral bleiben', ai: 1, fx: 'stab 4' }] },
  { id: 'verdun', tag: 'GER', from: '1916-02-21', when: 'war FRA', title: 'Verdun', text: 'Der Generalstab will Frankreichs Heer an einem Punkt „ausbluten“, den es nicht aufgeben kann. In den Trichterfeldern sterben auf beiden Seiten Hunderttausende, ohne dass sich die Front bewegt.', news: 'Bei Verdun beginnt die längste Schlacht des Krieges.', opts: [{ n: 'Angreifen', hist: true, ai: 4, fx: 'mp -250|equip art -500|ws -8|@FRA mp -250|@FRA ws -4|@FRA equip art -400' }, { n: 'Kräfte schonen', ai: 2, fx: 'mod Tiefe_Stellungen 500 abwehr=.12' }] },
  { id: 'rumaenien16', tag: 'ROM', from: '1916-08-27', when: '@AUS war RUS', title: 'Rumänien wagt den Krieg', text: 'Die Entente verspricht Siebenbürgen, wenn Rumänien jetzt angreift.', news: 'Rumänien erklärt Österreich-Ungarn den Krieg.', opts: [{ n: 'Nach Siebenbürgen', hist: true, ai: 5, fx: 'join FRA|war AUS' }, { n: 'Weiter handeln, mit allen', ai: 1, fx: 'money 4' }] },
  { id: 'ubootkrieg', tag: 'GER', from: '1917-02-01', when: 'war ENG', w: 6, title: 'Uneingeschränkter U-Boot-Krieg', text: 'Die Admiralität verspricht, England in fünf Monaten in die Knie zu zwingen. Der Preis könnte der Kriegseintritt Amerikas sein.', news: 'Deutschland erklärt den uneingeschränkten U-Boot-Krieg.', opts: [{ n: 'U-Boote los', hist: true, ai: 5, fx: 'ship SS 25|mod Uneingeschränkter_U-Boot-Krieg 700 uboot=.5|event kriegseintritt_us USA 64|rel USA -50' }, { n: 'Amerika nicht reizen', ai: 1, fx: 'rel USA 20|ws -5|diverge 10' }] },
  { id: 'kriegseintritt_us', tag: 'USA', call: true, w: 8, title: 'Sicher für die Demokratie', text: 'Versenkte Schiffe und das Zimmermann-Telegramm haben die Stimmung gedreht. Präsident Wilson tritt vor den Kongress.', news: 'Die Vereinigten Staaten erklären dem Deutschen Reich den Krieg.', opts: [{ n: 'In den Krieg', hist: true, ai: 6, fx: 'unspirit isolation|join FRA|war GER|law wehr 3|law wirt 2|ws 30|div inf 8' }, { n: 'Bewaffnete Neutralität', ai: 1, fx: 'ship DD 10|diverge 12' }] },
  { id: 'revolution17', tag: 'RUS', from: '1917-03-08', when: 'anywar', w: 8, title: 'Brot und Frieden', text: 'In Petrograd streiken Arbeiterinnen für Brot. Soldaten weigern sich zu schießen. Der Zar ist an der Front und nicht mehr Herr der Lage.', news: 'In Russland stürzt der Zar.', opts: [{ n: 'Der Zar dankt ab', hist: true, ai: 6, fx: 'ideo demokratie Provisorische_Regierung Alexander_Kerenski|unspirit autokratie|stab -20|ws -25|event oktober RUS 245' }, { n: 'Sonderfrieden mit den Mittelmächten', ai: 1, fx: 'peace GER solo|peace AUS solo|stab -10|diverge 15' }] },
  { id: 'oktober', tag: 'RUS', call: true, w: 10, title: 'Oktoberrevolution', text: 'Die Bolschewiki haben Bahnhöfe, Brücken und das Winterpalais besetzt. Lenin verspricht Frieden, Land und Brot, und duldet keine Opposition.', news: 'Die Bolschewiki ergreifen in Petrograd die Macht.', opts: [{ n: 'Alle Macht den Räten', hist: true, ai: 6, fx: 'ideo kommunismus Räterepublik Wladimir_Lenin|name Sowjetrussland|stab -10|event brest RUS 116' }, { n: 'Kerenski schlägt den Aufstand nieder', ai: 1, fx: 'stab -5|ws 10|diverge 12' }] },
  { id: 'brest', tag: 'RUS', call: true, w: 8, title: 'Brest-Litowsk', text: 'Die Mittelmächte diktieren. Lenin will unterschreiben, um die Revolution zu retten.', news: 'Russland scheidet aus dem Krieg aus.', opts: [{ n: 'Den Raubfrieden unterschreiben', hist: true, ai: 6, fx: 'peace GER solo|peace AUS solo|peace TUR solo|release POL|release LIT|release LAT|release EST|release UKR|free FIN|capital RUS.moskau|stab -5' }, { n: 'Weder Krieg noch Frieden', ai: 1, fx: 'ws -15' }] },
  { id: 'mudros', tag: 'TUR', from: '1918-10-30', when: 'war ENG', w: 7, title: 'Waffenstillstand von Mudros', text: 'Damaskus ist gefallen, Bulgarien ausgeschieden, der Weg nach Konstantinopel offen. An Bord der „Agamemnon“ legt ein britischer Admiral die Bedingungen vor.', news: 'Das Osmanische Reich streckt die Waffen.', opts: [{ n: 'Unterzeichnen', hist: true, ai: 6, fx: 'surrender' }, { n: 'In Anatolien weiterkämpfen', ai: 0, fx: 'stab -15|mod Letztes_Aufgebot 300 abwehr=.15' }] },
  { id: 'villagiusti', tag: 'AUS', from: '1918-11-03', when: 'war ITA|war FRA', w: 8, title: 'Waffenstillstand in der Villa Giusti', text: 'Ungarn, Tschechen und Südslawen gehen eigene Wege, ganze Regimenter ziehen nach Hause. Das Reich der Habsburger kann nicht mehr kämpfen.', news: 'Österreich-Ungarn unterzeichnet bei Padua den Waffenstillstand.', opts: [{ n: 'Unterzeichnen', hist: true, ai: 6, fx: 'surrender' }, { n: 'Die letzten Regimenter halten', ai: 0, fx: 'stab -20|mod Letztes_Aufgebot 300 abwehr=.15' }] },
  { id: 'matrosen', tag: 'GER', from: '1918-11-03', when: 'war ENG|war FRA', w: 8, title: 'Der Aufstand der Matrosen', text: 'Die Flotte soll noch einmal auslaufen, zum Sterben. In Wilhelmshaven und Kiel löschen Heizer die Feuer unter den Kesseln.', news: 'In Deutschland bricht die Revolution aus.', opts: [{ n: 'Der Kaiser geht, die Republik kommt', hist: true, ai: 6, fx: 'ideo demokratie Republik Friedrich_Ebert|stab -10|ws -40' }, { n: 'Durchhalten', ai: 1, fx: 'stab -25|ws -10|diverge 8' }] },
  { id: 'waffenstillstand', tag: 'GER', from: '1918-11-11', when: 'war FRA|war ENG|ideo demokratie', w: 10, title: 'Im Wald von Compiègne', text: 'Um elf Uhr sollen die Waffen schweigen. Zehn Millionen Soldaten sind tot.', news: 'Waffenstillstand an der Westfront.', opts: [{ n: 'Unterzeichnen', hist: true, ai: 6, fx: 'surrender' }, { n: 'Hinter dem Rhein weiterkämpfen', ai: 0, fx: 'stab -20|mod Letztes_Aufgebot 300 abwehr=.15' }] },
];
export const S1914: ScenarioDef = {
  id: '1914', year: 1914, start: '1914-06-28', end: '1925-12-31', title: '1914', sub: 'Der Sommer, in dem alles endet', status: 'grund', tension: 42,
  text: 'In Sarajevo fallen zwei Schüsse. Fünf Wochen später könnte Europa in Flammen stehen, muss es aber nicht: Jede Entscheidung der Julikrise liegt vor dir. Danach entscheiden Eisenbahnen, Granaten und der Hunger.',
  points: ['Julikrise als Kette von Entscheidungen', 'Stellungskrieg, Seeblockade und U-Boote', 'Revolutionen in Russland und Deutschland'],
  owners: `GER: ${REICH} CHN.qingdao
${AUS19} BIH -ITA.venetien -ITA.friaul
${RUS14}
TUR: TUR -TUR.kars SYR LBN ISR PSX JOR IRQ SAU.hedschas SAU.asir SAU.tabuk QAT YEM.sanaa
ROM: ROU.bukarest ROU.ploiesti ROU.craiova ROU.dobrudscha ROU.galatz ROU.jassy BGR.sueddobrudscha
BUL: BGR -BGR.sueddobrudscha GRC.westthrakien
SER: SRB.belgrad SRB.zentralserbien SRB.nis KOS MKD
MTN: MNE
ALB: ALB
GRE: GRC -GRC.dodekanes -GRC.westthrakien
FRA: FRA -FRA.elsass -FRA.lothringen
ITA: ITA -ITA.suedtirol -ITA.trentino -ITA.triest GRC.dodekanes LBY
${EURO14}
${ASIA14}
NED: SAU.nadschd SAU.al-hasa
RAS: SAU.dschabal-schammar
${LAT19.replace('COL: COL PAN', 'COL: COL')}
${AF14}
FRA: MAR.casablanca MAR.fes MAR.marrakesch MAR.agadir
SPR: MAR.spanisch-marokko
${PACK}
AST: PNG.papua
SAF: ZAF`,
  cores: `${CORES19}\n-IND: IND PAK BGD\nGER: ${REICH}\nCHI: CHN MNG\nSER: SRB BIH\nBUL: MKD`,
  latent: ['POL', 'LIT', 'LAT', 'EST', 'UKR', 'BLR', 'GEO', 'ARM', 'AZB', 'CZE', 'HUN', 'AUT', 'YUG', 'IRE', 'SYR', 'IRQ', 'HEJ', 'JOR', 'ISR', 'IND', 'PHI', 'KOR', 'VIN', 'WHI', 'ICE'].filter(t => t !== 'ICE'),
  c: cdefs(`${COMMON14}
BUC,CHV mon|Protektorat||tech -25;d inf:1;over RUS:1;slots 1
GER mon|Kaiserreich|Wilhelm II.|st 72;ws 48;f 46/22/12;d inf:76 kav:11 gar:6;n BB:34 CA:43 DD:140 SS:28;a 120/40;tr 280;slots 5;sp schlieffen;law wehr:2;x Das stärkste Heer der Welt steht zwischen zwei Fronten. Der Krieg lässt sich noch verhindern, oder in sechs Wochen gewinnen, wie der Generalstab glaubt.
AUS mon|Doppelmonarchie|Franz Joseph I.|name Österreich-Ungarn;adj österreichisch-ungarisch;flag h r w g+a k;st 44;ws 40;f 18/9/3;d inf:46 kav:9 geb:4;n BB:12 CA:9 DD:60 SS:6;a 30/10;slots 4;sp vielvoelker;law wehr:2;x Fünfzig Millionen Menschen, elf Völker, ein greiser Kaiser. Serbien bestrafen, ohne das Reich zu verlieren?
FRA dem|Dritte Republik|Raymond Poincaré|st 58;ws 48;f 24/13/7;d inf:68 kav:10 gar:12;n BB:22 CA:28 DD:80 SS:50;a 110/30;tr 230;slots 4;sp siegesopfer;law wehr:3;x Elsass-Lothringen ist nicht vergessen. Mit Russland und England an der Seite scheint die Stunde gekommen, aber zu welchem Preis?
ENG dem|Parlamentarische Monarchie|Herbert Asquith|st 66;ws 34;f 44/12/24;d inf:12 kav:2 gar:10;n BB:62 CA:110 DD:220 SS:70;a 60/20;tr 900;slots 5;sp empire;x Die Grand Fleet beherrscht die Meere. Irland steht am Rand des Bürgerkriegs, da meldet der Telegraf Unruhe vom Balkan.
RUS mon|Autokratie|Nikolaus II.|st 38;ws 42;f 24/13/5;d inf:98 kav:30 gar:6;n BB:13 CA:14 DD:90 SS:30;a 120/40;tr 90;slots 3;sp weites-land autokratie;law wehr:2;q .75;x Das größte Heer der Welt, mit zu wenigen Gewehren. Im Inneren gärt die Revolution.
ITA mon|Konstitutionelle Monarchie|Antonio Salandra|st 46;ws 22;f 14/6/5;d inf:32 kav:4 geb:3;n BB:14 CA:18 DD:60 SS:20;a 30/10;slots 3;x Im Dreibund verpflichtet, von der Entente umworben. Wer bietet mehr?
TUR mon|Sultanat unter Jungtürken|Enver Pascha|name Osmanisches Reich;adj osmanisch;cap TUR.konstantinopel;st 38;ws 38;f 4/2/1;d inf:36 kav:3 gar:2;n BB:3 CA:3 DD:8;a 6/2;slots 2;sp kranker-mann;law wehr:2;x Nach zwei Balkankriegen ausgezehrt. Neutral bleiben oder auf Berlin setzen?
SER mon|Königreich|Nikola Pašić|st 62;ws 78;f 2/1/0;d inf:11 kav:1;slots 1;exp .4;law wehr:3;x Sieger zweier Balkankriege, nun im Visier eines Weltreichs.
MTN mon|Königreich|Nikola I.|d inf:3;ws 70;slots 1
BUL mon|Königreich|Ferdinand I.|st 52;ws 40;d inf:13 kav:1;slots 2;exp .3
GRE mon|Königreich|Konstantin I.|st 44;ws 30;d inf:9;n BB:4 CA:2 DD:14;slots 2;exp .25
ROM mon|Königreich|Karl I.|st 58;d inf:15 kav:2;slots 2
ALB mon|Fürstentum|Wilhelm zu Wied|st 18;d inf:1;slots 1
BEL dem|Konstitutionelle Monarchie|Albert I.|st 74;ws 40;f 10/3/1;d inf:7 kav:1 gar:4;slots 3;sp neutralitaet
POR dem|Republik||st 36;d inf:6 gar:4;slots 1
USA dem|Präsidialrepublik|Woodrow Wilson|st 72;ws 10;f 96/6/12;d inf:5 kav:1 gar:3;n BB:33 CA:30 DD:52 SS:30;a 20/5;tr 300;slots 5;sp isolation;x Die größte Industrie der Welt will mit Europas Händeln nichts zu tun haben. Noch.
JAP mon|Kaiserreich|Ōkuma Shigenobu|st 62;ws 45;f 12/6/6;d inf:21 kav:4;n BB:16 CA:33 DD:50 SS:12;a 16/4;slots 4;sp kaiserweg
CHI aut|Militärherrschaft|Yuan Shikai|st 32;d inf:36 gar:6;n CA:4 DD:6;slots 1;tech -8;sp boxer;q .6
FIN mon|Großfürstentum||name Großfürstentum Finnland;d gar:1;over RUS:0
NED,RAS mon|Emirat|​|tech -25;d kav:2;slots 1
MEX aut|Revolutionäre Wirren|Victoriano Huerta|st 14;d inf:8 kav:3;slots 1`.replace('​', '')),
  factions: [{ n: 'Mittelmächte', m: ['GER', 'AUS'] }, { n: 'Entente', m: ['FRA', 'RUS'] }],
  pacts: [['garantie', 'ENG', 'BEL'], ['garantie', 'ENG', 'POR'], ['garantie', 'USA', 'CUB'], ['garantie', 'USA', 'PAN']],
  rel: [['GER', 'FRA', -60], ['GER', 'ENG', -30], ['GER', 'RUS', -35], ['GER', 'AUS', 75], ['GER', 'TUR', 45], ['ENG', 'FRA', 50], ['ENG', 'RUS', 25], ['ENG', 'JAP', 40], ['ENG', 'USA', 25], ['FRA', 'RUS', 65], ['RUS', 'SER', 60], ['RUS', 'AUS', -50], ['RUS', 'TUR', -50], ['SER', 'AUS', -75], ['SER', 'BUL', -60], ['BUL', 'GRE', -50], ['BUL', 'ROM', -35], ['BUL', 'GER', 25], ['GRE', 'TUR', -55], ['ITA', 'AUS', -30], ['ITA', 'FRA', 10], ['ITA', 'ENG', 20]],
  forts: '6 FRA.nancy FRA.champagne|3 FRA.picardie FRA.artois|5 FRA.elsass FRA.lothringen|4 BEL.luettich|3 BEL.brabant RUS.koenigsberg POL.przemysl|3 ITA.trentino|4 TUR.konstantinopel|3 POL.warschau BLR.brest-litowsk',
  picks: ['GER', 'AUS', 'FRA', 'ENG', 'RUS', 'TUR', 'ITA', 'SER', 'BEL', 'USA', 'JAP'], events: E14,
  notes: 'Italien ist Mitglied des Dreibunds, gilt aber nicht als kriegspflichtiger Verbündeter, weil der Vertrag nur den Verteidigungsfall betraf. Ägypten und Zypern werden bereits als faktisch britisch geführt. Kampfgas, Tunnelkrieg und Kolonialtruppen sind nur indirekt abgebildet. ' + NAMES,
};

// ------------------------------------------------------------------ 1919
const E19: EventDef[] = [
  { id: 'oberschlesien21', tag: 'GER', from: '1921-10-20', when: 'owns POL.kattowitz|exists POL|nowar POL', title: 'Teilung Oberschlesiens', text: 'Bei der Abstimmung im März wählten sechzig Prozent Deutschland, das Industrierevier im Osten aber oft Polen. Drei Aufstände später entscheidet der Völkerbundsrat: Kattowitz soll polnisch werden.', news: 'Der Osten Oberschlesiens mit Kattowitz fällt an Polen.', opts: [{ n: 'Die Teilung hinnehmen', hist: true, ai: 6, fx: 'give POL POL.kattowitz|stab -4|rel POL -15' }, { n: 'Freikorps an die Grenze', ai: 1, fx: 'ws 8|rel POL -40|rel FRA -30|rel ENG -15|tension 6' }] },
  { id: 'memel23', tag: 'LIT', from: '1923-01-10', when: '@FRA owns LTU.memelland|nowar FRA', title: 'Handstreich in Memel', text: 'Seit 1920 verwaltet Frankreich das Memelland für den Völkerbund. Frankreichs Truppen stehen an der Ruhr, der Augenblick ist günstig.', news: 'Litauen besetzt das Memelland. Die Mächte finden sich damit ab.', opts: [{ n: 'Einmarschieren', hist: true, ai: 6, fx: 'take LTU.memelland|rel GER -20|rel FRA -10|stab 4' }, { n: 'Auf den Völkerbund warten', ai: 1, fx: 'rel FRA 15|rel GER 10|diverge 2' }] },
  { id: 'burgenland21', tag: 'HUN', from: '1921-12-05', when: 'owns AUT.burgenland|exists AUT', title: 'Das Burgenland', text: 'Der Friedensvertrag spricht Deutsch-Westungarn Österreich zu. Freischärler haben den Übergang monatelang verhindert. In Ödenburg wird abgestimmt.', news: 'Das Burgenland kommt zu Österreich, Ödenburg bleibt bei Ungarn.', opts: [{ n: 'Übergeben', hist: true, ai: 6, fx: 'give AUT AUT.burgenland|rel AUT 15' }, { n: 'Behalten', ai: 1, fx: 'rel AUT -35|rel ITA -10|relall -3' }] },
  { id: 'shandong22', tag: 'JAP', from: '1922-02-04', when: 'owns CHN.qingdao|exists CHI|nowar CHI', title: 'Rückgabe von Tsingtau', text: 'In Washington drängen die USA und China auf die Rückgabe des 1914 eroberten Pachtgebiets.', news: 'Japan gibt Tsingtau an China zurück.', opts: [{ n: 'Zurückgeben', hist: true, ai: 6, fx: 'give CHI CHN.qingdao|rel CHI 20|rel USA 15' }, { n: 'Bleiben', ai: 1, fx: 'rel CHI -30|rel USA -20|tension 3' }] },
  { id: 'fiume24', tag: 'ITA', from: '1924-01-27', when: '@YUG owns HRV.fiume|nowar YUG', title: 'Vertrag von Rom', text: 'Seit D’Annunzios Freischaren ist der Streit um Fiume nicht zur Ruhe gekommen. Belgrad ist bereit, die Hafenstadt aufzugeben, und behält das Umland.', news: 'Fiume wird italienisch.', opts: [{ n: 'Fiume angliedern', hist: true, ai: 6, fx: 'take HRV.fiume|rel YUG 10|stab 3' }, { n: 'Fiume bleibt Freistaat unter Belgrads Schutz', ai: 1, fx: 'rel YUG 30|stab -3|diverge 3' }] },
  { id: 'weimar19', tag: 'GER', from: '1919-08-11', title: 'Die Weimarer Verfassung', text: 'Frauen wählen gleichberechtigt, der Achtstundentag gilt, Grundrechte stehen schwarz auf weiß. Artikel 48 aber gibt dem Präsidenten Notstandsvollmachten.', news: 'Die Weimarer Verfassung tritt in Kraft.', opts: [{ n: 'Unterzeichnen', hist: true, ai: 6, fx: 'stab 6|party demokratie 8' }, { n: 'Artikel 48 streichen', ai: 1, fx: 'stab 2|party demokratie 12|diverge 8' }] },
  { id: 'kapp', tag: 'GER', from: '1920-03-13', w: 4, title: 'Putsch in Berlin', text: 'Freikorps marschieren durch das Brandenburger Tor. Die Reichswehr will nicht auf Kameraden schießen.', news: 'Rechte Putschisten besetzen Berlin. Ein Generalstreik legt Deutschland lahm.', opts: [{ n: 'Generalstreik ausrufen', hist: true, ai: 6, fx: 'stab -5|party demokratie 5|money -3' }, { n: 'Die Verschwörer amnestieren', ai: 1, fx: 'party autoritaer 12|stab -8' }] },
  { id: 'prohibition', tag: 'USA', from: '1920-03-19', title: 'Der Senat lehnt den Völkerbund ab', text: 'Wilsons Lebenswerk scheitert an fehlenden Stimmen. Amerika zieht sich zurück.', news: 'Die USA treten dem Völkerbund nicht bei.', opts: [{ n: 'Rückzug nach Westen', hist: true, ai: 5, fx: 'spirit isolation|ws -15' }, { n: 'Mit Vorbehalten beitreten', ai: 1, fx: 'relall 15 demokratie|guar FRA BEL POL|diverge 15' }] },
  { id: 'kiew20', tag: 'POL', from: '1920-04-25', to: '1920-07-20', when: 'war SOV', title: 'Marsch auf Kiew', text: 'Staatschef Piłsudski will ein Bündnis freier Staaten zwischen Ostsee und Schwarzem Meer. Seine Truppen kommen aus drei verschiedenen Kaiserheeren, und Tausende Freiwillige melden sich.', news: 'Polnische Truppen marschieren auf Kiew.', opts: [{ n: 'Nach Kiew', hist: true, ai: 6, fx: 'mod Freiwilligenarmee 330 abwehr=.4,rekruten=.2,zaeh=.25|ws 15|div inf 4|@SOV mod Überdehnte_Front 330 angriff=-.65,versorgung=-.1|rel UKR 20' }, { n: 'An der Grenze eingraben', ai: 1, fx: 'mod Verteidigung_der_Republik 330 abwehr=.5,angriff=-.2,zaeh=.25|@SOV mod Überdehnte_Front 330 angriff=-.65,versorgung=-.1' }] },
  { id: 'weichsel', tag: 'POL', from: '1920-08-13', to: '1921-02-01', when: 'war SOV', title: 'Wunder an der Weichsel', text: 'Die Rote Armee steht vor Warschau. Piłsudski plant einen Gegenstoß in die offene Flanke.', news: 'Vor Warschau wird die Rote Armee geschlagen.', opts: [{ n: 'Gegenstoß', hist: true, ai: 6, fx: 'mod Wunder_an_der_Weichsel 200 angriff=.35,tempo=.2|ws 15|@SOV mod Rückzug_vor_Warschau 200 angriff=-.2,abwehr=-.3' }, { n: 'Die Stadt halten', ai: 1, fx: 'mod Festung_Warschau 200 abwehr=.3' }] },
  { id: 'riga', tag: 'POL', from: '1921-03-18', to: '1922-06-01', when: 'war SOV|ki SOV', title: 'Frieden von Riga', text: 'Beide Seiten sind erschöpft. Die Ukraine und Belarus werden geteilt.', news: 'Polen und Sowjetrussland schließen Frieden.', opts: [{ n: 'Frieden', hist: true, ai: 6, fx: 'peace SOV|take UKR.luzk UKR.rowno BLR.grodno BLR.nowogrodek BLR.brest-litowsk|nap SOV 1800' }, { n: 'Weiterkämpfen', ai: 1, fx: 'ws -10' }] },
  { id: 'fronten19', tag: 'SOV', from: '1919-07-03', title: 'Ein Land, umstellt von Fronten', text: 'Im Süden Denikin, im Osten Koltschak, im Westen Polen und Balten. Lenin muss entscheiden, wo die Reserven zuerst gebraucht werden.', opts: [{ n: 'Zuerst gegen die Weißen', hist: true, ai: 6, fx: 'zaudern POL 330|zaudern EST 400|zaudern LAT 400|zaudern LIT 400|zaudern UKR 140|mod Innere_Linien 300 versorgung=.15,tempo=.1' }, { n: 'Die Revolution nach Westen tragen', ai: 1, fx: 'ws 8|div kav 2|diverge 6' }] },
  { id: 'dorpat20', tag: 'SOV', from: '1920-02-02', when: 'war EST|ki EST LAT LIT', title: 'Frieden von Dorpat', text: 'Estland ist der erste Nachbar, mit dem Sowjetrussland Frieden schließt. Lettland und Litauen folgen.', news: 'Sowjetrussland erkennt die Unabhängigkeit der baltischen Staaten an.', opts: [{ n: 'Anerkennen', hist: true, ai: 6, fx: 'peace EST|peace LAT|peace LIT|nap EST 3000|nap LAT 3000|nap LIT 3000' }, { n: 'Weiterkämpfen', ai: 1, fx: 'ws -6' }] },
  { id: 'trotzki', tag: 'SOV', from: '1919-10-14', to: '1920-03-01', when: 'war WHI', title: 'Der Panzerzug', text: 'Denikins Kosaken stehen vor Tula. Trotzki rast mit seinem Panzerzug von Front zu Front. Die inneren Linien und die Eisenbahn sind auf seiner Seite.', news: 'Die Rote Armee geht in Russland zum Gegenangriff über.', opts: [{ n: 'Alles für die Front', hist: true, ai: 6, fx: 'mod Rote_Gegenoffensive 420 angriff=.35,tempo=.2,versorgung=.2|div kav 6|@WHI mod Auflösung_des_Hinterlands 420 org=-.2,abwehr=-.15|stab -4' }] },
  { id: 'weiss_ende', tag: 'SOV', from: '1920-11-16', to: '1922-10-01', when: 'war WHI|ki WHI', title: 'Das Ende der Weißen', text: 'Zerstritten, ohne Programm für die Bauern und von den Alliierten fallen gelassen, flüchtet der Rest der Weißen Armeen über das Meer.', news: 'Die Bolschewiki gewinnen den Russischen Bürgerkrieg.', opts: [{ n: 'Der Sieg der Roten Armee', hist: true, ai: 6, fx: 'kapitulation WHI|unspirit verteidigungskrieg|stab 8' }] },
  { id: 'udssr', tag: 'SOV', from: '1922-12-30', title: 'Gründung der Sowjetunion', text: 'Aus Russland, der Ukraine, Belarus und Transkaukasien soll ein Bundesstaat werden, zumindest auf dem Papier.', news: 'Die Union der Sozialistischen Sowjetrepubliken wird gegründet.', opts: [{ n: 'Die Union ausrufen', hist: true, ai: 6, fx: 'name Sowjetunion|core UKR BLR GEO ARM AZE|stab 5' }, { n: 'Echte Selbstbestimmung', ai: 1, fx: 'release UKR 3|release GEO 3|relall 8|stab -6|diverge 12' }] },
  { id: 'izmir22', tag: 'TUR', from: '1922-08-26', to: '1923-12-31', when: 'war GRE|ki GRE', w: 5, title: 'Die große Offensive', text: 'Mustafa Kemal lässt bei Dumlupınar angreifen. In Smyrna endet die griechische Zeit in einem Inferno.', news: 'Die Türkei gewinnt den Befreiungskrieg. In Smyrna brennt das griechische und armenische Viertel.', opts: [{ n: 'Bis ans Mittelmeer', hist: true, ai: 6, fx: 'peace GRE|take TUR.smyrna TUR.ostthrakien TUR.konstantinopel TUR.antalya TUR.adana|ideo autoritaer Republik Mustafa_Kemal|spirit kemalismus|unspirit besatzung|capital TUR.ankara' }] },
  { id: 'marsch_rom', tag: 'ITA', from: '1922-10-28', w: 6, title: 'Marsch auf Rom', text: 'Schwarzhemden ziehen auf die Hauptstadt. Das Heer könnte sie leicht aufhalten, wenn der König den Belagerungszustand unterschreibt.', news: 'Mussolini wird Regierungschef Italiens.', opts: [{ n: 'Mussolini ernennen', hist: true, ai: 5, fx: 'ideo faschismus Faschistische_Diktatur Benito_Mussolini|stab 5' }, { n: 'Den Belagerungszustand verhängen', ai: 1, fx: 'stab -8|party demokratie 12|diverge 15' }] },
  { id: 'ruhr23', tag: 'FRA', from: '1923-01-11', w: 4, when: 'exists GER|nowar GER', title: 'Besetzung des Ruhrgebiets', text: 'Deutschland ist mit Holz und Kohle im Rückstand. Poincaré will produktive Pfänder.', news: 'Französische und belgische Truppen besetzen das Ruhrgebiet. In Deutschland rast die Inflation.', opts: [{ n: 'Einmarschieren', hist: true, ai: 5, fx: 'money 4|rel GER -35|rel ENG -12|@GER spirit hyperinflation|@GER stab -12' }, { n: 'Reparationen neu verhandeln', ai: 1, fx: 'rel GER 25|money -3|diverge 8' }] },
  { id: 'irland21', tag: 'ENG', from: '1921-12-06', title: 'Anglo-Irischer Vertrag', text: 'Nach Jahren des Guerillakriegs liegt ein Vertrag auf dem Tisch: ein Freistaat, aber ohne den Norden.', news: 'Irland wird Freistaat. Die Insel bleibt geteilt.', opts: [{ n: 'Freistaat Irland', hist: true, ai: 6, fx: 'release IRE 3|stab 5' }, { n: 'Den Aufstand niederschlagen', ai: 1, fx: 'stab -10|relall -5|rel USA -15' }] },
];
export const S1919: ScenarioDef = {
  id: '1919', year: 1919, start: '1919-07-01', end: '1932-12-31', title: '1919', sub: 'Frieden ohne Frieden', status: 'grund', tension: 24,
  text: 'Der Vertrag von Versailles ist unterschrieben, aber von Finnland bis Anatolien wird weitergekämpft. Vier Kaiserreiche sind verschwunden, neue Staaten suchen ihre Grenzen und in Russland ringen Rot und Weiß um ein Sechstel der Erde.',
  points: ['Russischer Bürgerkrieg und polnischer Unabhängigkeitskampf', 'Neue Staaten zwischen Ostsee und Balkan', 'Türkischer Befreiungskrieg'],
  owners: `${OWN36}
FRA: DEU.saargebiet SYR LBN TUR.hatay TUR.adana LTU.memelland
JAP: CHN.qingdao
HUN: AUT.burgenland
YUG: HRV.fiume
GER: DEU -DEU.saargebiet POL.stettin POL.hinterpommern POL.neumark POL.breslau POL.oppeln POL.allenstein RUS.koenigsberg
ENG: IRL IRQ TUR.konstantinopel
POL: POL.pomerellen POL.bromberg POL.posen POL.kalisch POL.tschenstochau POL.krakau POL.przemysl POL.lublin POL.kielce POL.lodz POL.warschau POL.masowien POL.bialystok UKR.lemberg UKR.tarnopol UKR.stanislau BLR.brest-litowsk BLR.grodno LTU.wilna
GER: POL.kattowitz
SOV: UKR.kiew UKR.tschernihiw UKR.poltawa BLR.minsk BLR.nowogrodek
UKR: UKR.luzk UKR.rowno UKR.podolien UKR.winnyzja UKR.schytomyr
WHI: RUS.krim UKR.odessa UKR.cherson UKR.saporoschje UKR.dnepropetrowsk UKR.stalino UKR.luhansk UKR.charkow UKR.tscherkassy RUS.rostow RUS.krasnodar RUS.stawropol RUS.grosny RUS.dagestan RUS.kalmueckien RUS.stalingrad RUS.belgorod RUS.kursk RUS.archangelsk RUS.murmansk RUS.kurgan RUS.tjumen RUS.chanten-mansien RUS.jamal RUS.omsk RUS.tomsk RUS.nowosibirsk RUS.barnaul RUS.kemerowo RUS.krasnojarsk RUS.turuchansk RUS.taimyr RUS.irkutsk RUS.bratsk RUS.burjatien RUS.tschita RUS.jakutsk RUS.wiljuisk RUS.nordjakutien RUS.amur RUS.chabarowsk RUS.nikolajewsk RUS.wladiwostok RUS.magadan RUS.tschukotka RUS.kamtschatka RUS.nordsachalin RUS.tannu-tuwa KAZ.kustanai KAZ.akmolinsk KAZ.karaganda KAZ.semipalatinsk KAZ.alma-ata KAZ.uralsk KAZ.mangyschlak TKM
GEO: GEO
ARM: ARM TUR.kars
AZB: AZE
BUC: UZB.buchara TJK.stalinabad
CHV: UZB.karakalpakien
GRE: GRC.athen GRC.peloponnes GRC.thessalien GRC.epirus GRC.westmakedonien GRC.thessaloniki GRC.kreta GRC.aegaeische-inseln GRC.ionische-inseln TUR.smyrna TUR.ostthrakien GRC.westthrakien
ITA: ITA HRV.istrien SVN.isonzo GRC.dodekanes LBY ERI SOM TUR.antalya
HEJ: SAU.hedschas SAU.tabuk SAU.asir
NED: SAU.nadschd SAU.al-hasa
RAS: SAU.dschabal-schammar
CHI: CHN.yan-an CHN.lanzhou CHN.jiuquan CHN.yinchuan CHN.xining CHN.golmud CHN.jehol CHN.harbin CHN.qiqihar CHN.jiamusi CHN.hsinking CHN.jilin-yanji CHN.mukden CHN.jinzhou CHN.hailar CHN.tongliao MNG
SAF: ZAF NAM
AST: AUS PNG NRU
USA: USA PRI GUM UMI PHL`,
  cores: `${CORES36}\nGER: ${REICH}\nGRE: GRC TUR.smyrna TUR.ostthrakien\nSOV: RUS -RUS.koenigsberg -RUS.viborg -RUS.ladoga-karelien -RUS.petsamo -RUS.suedsachalin -RUS.kurilen UKR.kiew UKR.charkow UKR.poltawa UKR.tschernihiw BLR.minsk BLR.witebsk BLR.mogiljow BLR.gomel KAZ\n-SOV: GEO ARM AZE UZB TKM TJK`,
  latent: [...LATENT36.filter(t => !['UKR', 'GEO', 'ARM', 'AZB'].includes(t)), 'IRE', 'MAN', 'PRC', 'PHI', 'IRQ', 'SYR', 'SAU'].filter((t, i, a) => a.indexOf(t) === i),
  c: cdefs(`${ohne(COMMON14, 'MGL')}
GER dem|Weimarer Republik|Friedrich Ebert|st 30;ws 10;f 34/4/4;d inf:12 kav:2;n BB:4 CA:6 DD:20;a 0/0;slots 5;sp versailles ausgeblutet;money 0;law wehr:0;x Besiegt, hungrig, gespalten. Deutschlands erste Demokratie kämpft von links und rechts um ihr Leben.
FRA dem|Dritte Republik|Georges Clemenceau|st 56;ws 20;f 22/12/5;d inf:42 kav:6 gar:10;n BB:20 CA:26 DD:70 SS:50;a 400/300;tr 150;slots 4;sp siegesopfer ausgeblutet
ENG dem|Parlamentarische Monarchie|David Lloyd George|st 60;ws 14;f 42/12/22;d inf:20 mot:1 gar:14;n BB:48 CA:90 DD:300 SS:90 CV:3;a 400/350;tr 760;slots 5;sp empire ausgeblutet;x Das Empire ist größer als je zuvor und kaum noch zu bezahlen. In Irland, Indien und Ägypten wächst der Widerstand.
ITA mon|Konstitutionelle Monarchie|Francesco Saverio Nitti|st 34;ws 24;f 15/7/5;d inf:26 geb:3 kav:2;n BB:10 CA:16 DD:70 SS:40;a 150/100;slots 3;sp ausgeblutet
USA dem|Präsidialrepublik|Woodrow Wilson|st 66;ws 12;f 118/12/16;d inf:10 mot:1 kav:1;n BB:40 CA:28 DD:300 SS:80;a 200/150;tr 420;slots 5
JAP mon|Kaiserreich|Hara Takashi|st 60;ws 32;f 15/8/9;d inf:21 kav:4;n BB:20 CA:30 DD:80 SS:30;a 60/40;slots 4;sp kaiserweg
SOV kom|Räterepublik|Wladimir Lenin|name Sowjetrussland;adj sowjetisch;flag f r+s g;st 38;ws 62;f 14/9/1;d inf:78 kav:14;n BB:3 DD:14 SS:8;a 60/40;slots 3;sp weites-land verteidigungskrieg;law wehr:4 wirt:3;q .8;exp .4;x Ringsum Feinde, im Inneren Hunger und Terror der Tscheka. Behaupte die Revolution, oder gib ihr ein menschlicheres Gesicht.
WHI aut|Militärregierung|Alexander Koltschak|st 24;ws 48;f 7/4/1;d inf:34 kav:12;a 40/30;slots 2;sp buergerkrieg-ru kriegsherren;law wehr:2;q .6;exp .25;x Generäle und Kosaken gegen die Bolschewiki. Einig nur darin, wogegen ihr kämpft, nicht wofür. Auch weiße Truppen verüben Pogrome.
UKR dem|Volksrepublik|Symon Petljura|name Ukrainische Volksrepublik;st 28;ws 60;d inf:8 kav:1;slots 1;q .6;exp .25;law wehr:3
POL dem|Republik|Józef Piłsudski|st 48;ws 72;f 6/4/0;d inf:28 kav:6;a 60/40;slots 2;sp junge-nation verteidigungskrieg;law wehr:3;exp .4;x Nach 123 Jahren wieder da. Nun geht es an allen Rändern zugleich um die Grenzen.
CZE dem|Parlamentarische Republik|Tomáš G. Masaryk|st 58;ws 40;f 10/5/0;d inf:14;slots 3;sp vielvoelker ruestungsschmiede
AUT dem|Republik|Karl Renner|st 38;ws 8;f 6/1/0;d inf:3;slots 2;sp ausgeblutet
HUN kom|Räterepublik|Béla Kun|st 18;ws 40;f 5/2/0;d inf:9;slots 2;law wehr:3
ROM mon|Königreich|Ferdinand I.|name Großrumänien;adj rumänisch;st 52;ws 42;d inf:18 kav:3;slots 2;exp .25
YUG mon|Königreich|Peter I.|name Königreich der Serben, Kroaten und Slowenen;st 42;ws 30;d inf:14 kav:1;slots 2;sp vielvoelker
BUL mon|Königreich|Boris III.|st 36;d inf:4;slots 2;sp ausgeblutet
GRE mon|Königreich|Eleftherios Venizelos|st 46;ws 48;d inf:12 kav:1;n BB:4 CA:2 DD:14;slots 2;x Die „Große Idee“ eines Griechenland auf beiden Seiten der Ägäis scheint greifbar nah.
ALB aut|Provisorische Regierung||st 26;d inf:1;slots 1
TUR aut|Nationalbewegung|Mustafa Kemal|cap TUR.ankara;st 44;ws 66;f 3/1/0;d inf:16 kav:2;slots 2;sp besatzung;law wehr:3;exp .3;x Der Sultan hat unterschrieben, Anatolien nicht. Von Ankara aus formiert sich der Widerstand gegen die Teilung des Landes.
FIN dem|Republik|Kaarlo Juho Ståhlberg|st 50;ws 45;d inf:5;slots 2
EST,LAT,LIT dem|Republik||st 46;ws 76;d inf:5;slots 1;sp junge-nation verteidigungskrieg;exp .35
GEO,ARM,AZB dem|Republik||st 40;ws 45;d inf:3;slots 1
BEL dem|Konstitutionelle Monarchie|Albert I.|st 64;f 8/3/1;d inf:8;slots 3;sp ausgeblutet
POR dem|Republik||st 28;d inf:5 gar:4;slots 1
ISL dem|Königreich in Personalunion||over DEN:3;d gar:1
HEJ mon|Königreich|Hussein ibn Ali|d inf:2 kav:1;slots 1
NED mon|Emirat|Ibn Saud|tech -20;d kav:4;ws 60;slots 1
RAS,YEM mon|Emirat||tech -25;d inf:2;slots 1
BUC,CHV mon|Emirat||tech -25;d inf:2;slots 1
CHI aut|Beiyang-Regierung|Xu Shichang|st 22;d inf:34 gar:8;n CA:5 DD:6;slots 1;tech -6;sp kriegsherren;q .55
SHX,GXC,YUN,SIK aut|Kriegsherr||d inf:5;slots 1;tech -8;q .55
INS aut|Generalgouvernement||over HOL:0;d inf:3 gar:3;slots 1
AFG mon|Emirat|Amanullah Khan|tech -15;d inf:6 kav:2;ws 55;slots 1
MEX aut|Präsidialrepublik|Venustiano Carranza|st 30;d inf:8 kav:3;slots 1`),
  factions: [{ n: 'Siegermächte', m: ['FRA', 'ENG', 'BEL'] }],
  wars: [{ n: 'Russischer Bürgerkrieg', att: ['WHI'], def: ['SOV'] }, { n: 'Polnisch-Sowjetischer Krieg', att: ['POL'], def: ['SOV'] }, { n: 'Ukrainisch-Sowjetischer Krieg', att: ['SOV'], def: ['UKR'] }, { n: 'Baltischer Unabhängigkeitskrieg', att: ['SOV'], def: ['EST', 'LAT', 'LIT'] }, { n: 'Türkischer Befreiungskrieg', att: ['GRE'], def: ['TUR'] }, { n: 'Ungarisch-Rumänischer Krieg', att: ['ROM', 'CZE'], def: ['HUN'] }],
  pacts: [['garantie', 'FRA', 'POL'], ['garantie', 'FRA', 'CZE'], ['garantie', 'FRA', 'YUG'], ['garantie', 'ENG', 'POR'], ['garantie', 'ENG', 'HEJ']],
  rel: [['GER', 'FRA', -75], ['GER', 'ENG', -40], ['GER', 'POL', -60], ['GER', 'AUT', 45], ['FRA', 'POL', 55], ['FRA', 'CZE', 45], ['FRA', 'ROM', 40], ['FRA', 'WHI', 40], ['ENG', 'WHI', 45], ['ENG', 'SOV', -60], ['USA', 'SOV', -45], ['FRA', 'SOV', -60], ['ITA', 'YUG', -45], ['GRE', 'TUR', -90], ['HUN', 'ROM', -80], ['POL', 'LIT', -50], ['POL', 'CZE', -20], ['NED', 'HEJ', -60], ['JAP', 'CHI', -40], ['JAP', 'USA', -15]],
  picks: ['GER', 'SOV', 'WHI', 'POL', 'TUR', 'FRA', 'ENG', 'GRE', 'HUN', 'ITA', 'CHI'], events: E19,
  notes: 'Fronten des Russischen Bürgerkriegs sind auf den Stand Sommer 1919 gerundet, Süd- und Ostarmee der Weißen treten als ein Lager auf. Die Volksabstimmungsgebiete werden bereits den späteren Besitzern zugerechnet. ' + NAMES,
};

// ------------------------------------------------------------------ 1933, 1939 (aufbauend auf 1936)
function on36(over: string, scale: number, spirits: Record<string, string[]> = {}): CDef[] {
  const n = Object.fromEntries(cdefs(over).map(c => [c.tag, c])); const r = C36.map(c => { const q = { ...c, at: undefined }; if (scale !== 1) { if (q.f) q.f = [q.f[0], Math.max(q.f[1] ? 1 : 0, Math.round(q.f[1] * scale)), q.f[2]]; if (q.air) q.air = [Math.round(q.air[0] * scale), Math.round(q.air[1] * scale)]; } const o = n[c.tag]; delete n[c.tag]; return { ...q, pop: o?.ideo && o.ideo !== c.ideo ? undefined : q.pop, ...o, ...(spirits[c.tag] ? { spirits: spirits[c.tag] } : {}) } as CDef; }); return [...r, ...Object.values(n)];
}
const E33: EventDef[] = [
  { id: 'machtergreifung', tag: 'GER', from: '1933-01-30', w: 14, sober: true, title: 'Der 30. Januar', text: 'Franz von Papen glaubt, Hitler als Kanzler „einrahmen“ zu können. Hindenburg zögert. Eine Ernennung wäre das Ende der ersten deutschen Demokratie und der Anfang von Verfolgung, Krieg und Völkermord.', news: 'Adolf Hitler ist Reichskanzler. Binnen Monaten werden Parteien, Gewerkschaften und Presse gleichgeschaltet.', opts: [{ n: 'Hitler ernennen', hist: true, ai: 6, fx: 'ideo faschismus Nationalsozialistische_Diktatur Adolf_Hitler|spirit diktatur-ns|name Deutsches_Reich k:f_r+n|law recht 2|relall -12 demokratie|tension 4' }, { n: 'Schleicher mit Notstandsvollmachten', ai: 1, fx: 'ideo autoritaer Präsidialdiktatur Kurt_von_Schleicher|stab -6|diverge 15' }, { n: 'Breite Koalition der Demokraten', ai: 0, fx: 'party demokratie 20|stab -10|relall 12 demokratie|pp -40|diverge 20' }] },
  { id: 'boykott33', tag: 'GER', from: '1933-04-01', sober: true, when: 'ideo faschismus', title: 'Entrechtung', text: 'SA-Posten stehen vor jüdischen Geschäften, Beamte werden entlassen, in Dachau entsteht ein Konzentrationslager. Tausende fliehen, darunter viele Wissenschaftler.', news: 'In Deutschland beginnt die staatliche Verfolgung der Juden und Regimegegner.', opts: [{ n: 'Das geschieht unter dieser Regierung', hist: true, ai: 6, fx: 'relall -8 demokratie|mod Vertreibung_der_Wissenschaft 2500 forschung=-.08' }] },
  { id: 'newdeal33', tag: 'USA', from: '1933-03-04', w: 4, title: 'Nichts zu fürchten als die Furcht', text: 'Jeder vierte Amerikaner ist ohne Arbeit, die Banken sind geschlossen. Franklin D. Roosevelt verspricht einen New Deal.', news: 'Franklin D. Roosevelt wird Präsident und verspricht einen New Deal.', opts: [{ n: 'New Deal', hist: true, ai: 6, fx: 'leader Franklin_D._Roosevelt|spirit neuer-deal|stab 8|money -5|civ 3' }, { n: 'Haushalt ausgleichen', ai: 1, fx: 'money 4|stab -10' }] },
  { id: 'jehol33', tag: 'JAP', from: '1933-02-23', when: 'exists CHI|nowar CHI', title: 'Griff nach Jehol', text: 'Die Kwantung-Armee will die Grenze von Mandschukuo bis an die Große Mauer verschieben. Im Völkerbund steht Japan allein.', news: 'Japan besetzt Jehol und verlässt den Völkerbund.', opts: [{ n: 'Einmarschieren', hist: true, ai: 6, fx: '@MAN take CHN.jehol|relall -8|tension 3' }, { n: 'Die Armee zurückpfeifen', ai: 1, fx: 'stab -8|rel CHI 15|relall 6|diverge 10' }] },
  { id: 'holodomor', tag: 'SOV', from: '1933-03-10', sober: true, title: 'Der große Hunger', text: 'Getreide wird mit Gewalt beschlagnahmt, Grenzen der Hungergebiete werden abgeriegelt. In der Ukraine (Holodomor), in Kasachstan und am Kuban sterben Millionen Menschen. Die Regierung leugnet.', news: 'In der Sowjetunion sterben Millionen an einer Hungersnot, die die Führung herbeigeführt hat und leugnet.', opts: [{ n: 'Weiter exportieren und schweigen', hist: true, ai: 6, fx: 'stab -8|mod Folgen_des_Hungers 2500 nahrung=-.12,rekruten=-.08|relall -4' }, { n: 'Speicher öffnen und Hilfe ins Land lassen', ai: 0, fx: 'money -5|stab 4|relall 8|diverge 10' }] },
  { id: 'dollfuss', tag: 'AUT', from: '1934-07-25', title: 'Putsch im Kanzleramt', text: 'Nationalsozialisten in Uniformen des Bundesheers stürmen das Kanzleramt. Dollfuß verblutet auf einem Sofa.', news: 'Österreichs Kanzler Dollfuß wird bei einem Putschversuch ermordet.', opts: [{ n: 'Schuschnigg übernimmt', hist: true, ai: 6, fx: 'leader Kurt_Schuschnigg|stab -5|rel GER -30|rel ITA 15' }, { n: 'Aussöhnung mit den Sozialdemokraten', ai: 1, fx: 'party demokratie 15|unspirit staendestaat|diverge 8' }] },
  { id: 'marsch34', tag: 'PRC', from: '1934-10-16', when: 'holds CHN.nanchang|exists CHI|nowar CHI', title: 'Der Lange Marsch', text: 'Chiangs Blockhauslinien schnüren das Sowjetgebiet von Jiangxi ab. Etwa 86.000 Menschen brechen nach Westen auf, nur ein kleiner Teil wird ein Jahr später Shaanxi erreichen.', news: 'Chinas Kommunisten räumen Jiangxi und ziehen nach Nordwesten.', opts: [{ n: 'Nach Norden durchbrechen', hist: true, ai: 6, fx: 'take CHN.yan-an|capital CHN.yan-an|give CHI CHN.nanchang|ws 6|stab -4' }, { n: 'In Jiangxi ausharren', fx: 'rel CHI -20|ws 4|stab -8' }] },
  { id: 'saar35', tag: 'FRA', from: '1935-01-13', when: 'owns DEU.saargebiet|exists GER', title: 'Abstimmung an der Saar', text: 'Über neunzig Prozent stimmen für die Rückkehr nach Deutschland.', news: 'Das Saargebiet kehrt zu Deutschland zurück.', opts: [{ n: 'Ergebnis achten', hist: true, ai: 6, fx: 'give GER DEU.saargebiet' }] },
  { id: 'flotte35', tag: 'ENG', from: '1935-06-18', when: 'exists GER|nowar GER', title: 'Flottenabkommen', text: 'Berlin bietet an, sich auf 35 Prozent der britischen Tonnage zu beschränken. Paris ist nicht gefragt worden.', news: 'Großbritannien erlaubt Deutschland eine neue Flotte.', opts: [{ n: 'Unterschreiben', hist: true, ai: 5, fx: 'rel GER 15|rel FRA -15|@GER ship SS 6|@GER unspirit versailles' }, { n: 'Auf Versailles bestehen', ai: 1, fx: 'rel FRA 20|rel GER -20|diverge 6' }] },
  { id: 'abessinien35', tag: 'ITA', from: '1935-10-03', w: 6, when: 'exists ETH|nowar ETH|ideo faschismus', title: 'Überfall auf Äthiopien', text: 'Mussolini will ein Imperium und Rache für Adua. Seine Flugzeuge führen Giftgas mit.', news: 'Italien überfällt Äthiopien.', opts: [{ n: 'Einmarschieren', hist: true, ai: 6, fx: 'war ETH Italienisch-Äthiopischer_Krieg|div inf 4 ERI.eritrea|relall -10 demokratie|tension 6' }, { n: 'Verhandeln', ai: 1, fx: 'rel ENG 20|rel FRA 20|diverge 10' }] },
];
const from = (d: string, skip: string[] = []) => EV36.filter(e => !skip.includes(e.id) && (e.call || (e.from ?? '9') >= d)).map(e => e);
export const S1933: ScenarioDef = {
  id: '1933', year: 1933, start: '1933-01-15', end: '1945-12-31', title: '1933', sub: 'Am Abgrund der Demokratie', status: 'grund', tension: 8,
  text: 'Sechs Millionen Arbeitslose in Deutschland, geschlossene Banken in Amerika, japanische Soldaten in der Mandschurei. In zwei Wochen soll in Berlin ein neuer Kanzler ernannt werden. Noch ist nichts entschieden.',
  points: ['Die Machtübertragung an Hitler verhindern oder erleben', 'New Deal, Hungerkatastrophe, Weltwirtschaftskrise', 'Ereignisse von 1936 an werden fortgeführt'],
  owners: `${OWN36}
FRA: DEU.saargebiet
CHI: CHN.jehol CHN.yan-an
PRC: CHN.nanchang
USA: PHL`,
  cores: CORES36 + '\nGER: DEU.saargebiet', latent: [...LATENT36, 'PHI'],
  c: on36(`GER dem|Weimarer Republik|Kurt von Schleicher|name Deutsches Reich;st 30;ws 18;f 28/7/5;d inf:7 kav:3;n BB:3 CA:5 DD:12;a 0/0;sp versailles depression;flag h k r g;slots 5;x Präsidialkabinette, Straßenschlachten, Massenelend. In wenigen Tagen entscheidet sich, ob Hitler Kanzler wird. Du kannst es verhindern.
USA dem|Präsidialrepublik|Herbert Hoover|st 48;ws 6;f 112/7/11;sp isolation depression
FRA dem|Dritte Republik|Joseph Paul-Boncour|st 50
ENG dem|Parlamentarische Monarchie|Ramsay MacDonald|st 64;ws 12
SOV kom|Union der Sozialistischen Sowjetrepubliken|Josef Stalin|st 48;f 28/20/4;d inf:60 kav:14 pz:2;sp fuenfjahresplan weites-land
JAP aut|Kaiserreich unter Einfluss des Militärs|Saitō Makoto|st 56;ws 44;f 16/14/11
AUT aut|Kanzlerregierung ohne Parlament|Engelbert Dollfuß|st 38
IRN mon|||name Persien;adj persisch
SPR dem|Zweite Republik|Manuel Azaña|st 42
POL aut|Sanacja-Regierung|Józef Piłsudski|st 60
CZE dem|Parlamentarische Republik|Tomáš G. Masaryk|st 62
BUL,GRE dem|Königreich||st 46
ROM mon|Königreich|Carol II.|st 42
YUG mon|Königsdiktatur|Alexander I.|st 44
BEL dem|Parlamentarische Monarchie|Charles de Broqueville|st 58
NOR,DEN,SWE,FIN dem|||st 70
ETH mon|Kaiserreich|Haile Selassie|st 60;ws 45
IRQ mon|Königreich|Faisal I.|st 46
EST,LAT dem|Republik||st 46
CUB aut|Diktatur|Gerardo Machado|st 18
PAR dem|Republik|Eusebio Ayala|st 58;ws 72;d inf:5 kav:1;slots 1
BOL aut|Republik|Daniel Salamanca|st 42;ws 58;d inf:7;slots 1
SIK aut|Kriegsherr|Jin Shuren|st 20
PHI dem|Commonwealth||`, .72, { GER: ['versailles', 'depression'] }).filter(c => c.tag !== 'PHI' || true),
  wars: [{ n: 'Chacokrieg', att: ['BOL'], def: ['PAR'] }],
  pacts: S1936.pacts!.filter(p => !(p[0] === 'nap' && p[1] === 'GER')), rel: S1936.rel!.filter(r => !(r[0] === 'ITA' && r[1] === 'ETH')).concat([['GER', 'FRA', -15], ['GER', 'SOV', 10], ['GER', 'POL', -30]]), forts: S1936.forts!.replace('7 FRA', '5 FRA'),
  picks: ['GER', 'USA', 'SOV', 'FRA', 'ENG', 'ITA', 'JAP', 'AUT', 'POL', 'CHI', 'PAR'], events: [...E33, ...from('1936-01-01')], decisions: DEC36,
  notes: 'Das Saargebiet steht unter Verwaltung des Völkerbunds und wird Frankreich zugerechnet. Das kommunistische Sowjetgebiet im Süden Jiangxis nimmt vereinfacht die ganze Provinz Nanchang ein. Ab 1936 greifen die Ereignisse des Hauptszenarios, sofern ihre Voraussetzungen noch bestehen. ' + NAMES,
};

export const S1939: ScenarioDef = {
  id: '1939', year: 1939, start: '1939-08-24', end: '1950-12-31', title: '1939', sub: 'Die Lichter gehen aus', status: 'grund', tension: 68,
  text: 'In Moskau haben Deutschland und die Sowjetunion einen Pakt geschlossen, der halb Europa aufteilt. An der polnischen Grenze stehen anderthalb Millionen deutsche Soldaten. Es bleiben acht Tage.',
  points: ['Beginn acht Tage vor dem Überfall auf Polen', 'Zweiter Weltkrieg mit den Ereignissen des Hauptszenarios', 'Krieg in China bereits in vollem Gang'],
  owners: `${OWN36}
GER: AUT CZE LTU.memelland
SLK: SVK
HUN: HUN UKR.karpatenukraine SVK.kaschau
SPN: ESP MAR.spanisch-marokko MAR.westsahara GNQ
ITA: ALB ETH
TUR: TUR.hatay`,
  ctrl: `JAP: CHN.peking CHN.shijiazhuang CHN.jinan CHN.qingdao CHN.xuzhou CHN.nanking CHN.shanghai CHN.hangzhou CHN.kanton CHN.hainan CHN.wuhan CHN.datong CHN.taiyuan CHN.chahar CHN.suiyuan`,
  cores: CORES36 + '\nGER: AUT', latent: [...LATENT36.filter(t => t !== 'SLK'), 'CZE', 'AUT', 'ALB', 'ETH', 'SPR'],
  c: on36(`GER fas|Nationalsozialistische Diktatur|Adolf Hitler|name Deutsches Reich;st 64;ws 52;f 48/52/14;d inf:88 pz:7 mot:8 kav:1 geb:4;n BB:4 CA:11 DD:32 SS:57;a 1200/1300;tr 90;sp diktatur-ns mefo;exp .3;law wehr:3 wirt:2 recht:2 bildung:2 sozial:2 handel:2;money -.3
ENG dem|Parlamentarische Monarchie|Neville Chamberlain|st 66;ws 42;f 40/26/22;d inf:16 mot:3 pz:2 gar:12;n BB:15 CA:58 DD:180 SS:58 CV:7;a 750/750;sp empire;law wirt:1 wehr:2 bildung:2 sozial:2
FRA dem|Dritte Republik|Édouard Daladier|st 50;ws 34;f 28/21/8;d inf:62 kav:3 mot:6 pz:3 geb:4 gar:10;n BB:7 CA:19 DD:70 SS:78 CV:1;a 650/450;sp siegesopfer maginot;law wehr:3 bildung:2
SOV kom|Union der Sozialistischen Sowjetrepubliken|Josef Stalin|st 58;ws 40;f 52/52/8;d inf:104 kav:18 mot:6 pz:9 gar:4;n BB:3 CA:7 DD:50 SS:168;a 1900/1700;sp saeuberung fuenfjahresplan weites-land;q .8
ITA fas|Faschistische Diktatur|Benito Mussolini|st 56;ws 30;f 18/15/8;d inf:44 geb:5 mot:2 pz:2 gar:16;n BB:4 CA:22 DD:120 SS:106;a 700/700;sp mare-nostrum korporatismus
JAP aut|Kaiserreich unter Einfluss des Militärs|Hiranuma Kiichirō|st 60;ws 66;f 21/27/15;d inf:46 mar:2 mot:1 kav:2 gar:10;n BB:10 CA:39 DD:112 SS:58 CV:6;a 1000/900;law wehr:3 wirt:2 recht:2 bildung:2
USA dem|Präsidialrepublik|Franklin D. Roosevelt|st 66;ws 14;f 132/14/16;d inf:11 kav:2 pz:1 gar:4;n BB:15 CA:36 DD:180 SS:95 CV:5;a 600/600;sp isolation neuer-deal
POL aut|Sanacja-Regierung|Ignacy Mościcki|st 66;ws 80;f 10/9/1;d inf:36 kav:11 pz:1 gar:2;n DD:4 SS:5;a 300/200;law wehr:3
CHI aut|Nationalregierung der Kuomintang|Chiang Kai-shek|cap CHN.chongqing;st 52;ws 82;f 8/7/0;d inf:88 kav:4 gar:6;n DD:0;a 140/70;law wehr:3 wirt:2;exp .25;sp dunkles-jahrzehnt verteidigungskrieg
PRC kom|Räteregierung|Mao Zedong|name Kommunistische Basisgebiete;adj rotchinesisch;st 72;ws 85;d inf:10;exp .4
SIA aut|Militärisch gestützte Monarchie|Plaek Phibunsongkhram|name Thailand;adj thailändisch
SLK fas|Slowakischer Staat|Jozef Tiso|over GER:2;st 52;d inf:3;slots 1
SPN fas|Franco-Diktatur|Francisco Franco|name Spanien;adj spanisch;flag h r g r;st 48;ws 12;f 7/4/2;d inf:24 kav:2;n CA:6 DD:18 SS:5;slots 2;sp ausgeblutet
HUN aut|Königreich mit Reichsverweser|Miklós Horthy|st 58;ws 38;d inf:10 kav:2 mot:1
ROM mon|Königsdiktatur|Carol II.|st 44;ws 34;d inf:24 kav:4 geb:3
TUR aut|Republik unter Einparteienherrschaft|İsmet İnönü|st 66
FIN dem|Republik|Kyösti Kallio|st 78;ws 82;d inf:14 kav:1 gar:2;exp .35
BEL dem|Parlamentarische Monarchie|Hubert Pierlot|d inf:18 kav:2 gar:4
HOL dem|Parlamentarische Monarchie|Dirk Jan de Geer|d inf:9 gar:2
CAN dem|Dominion|William Lyon Mackenzie King|
AST dem|Dominion|Robert Menzies|`, 1.35).filter(c => !['CZE', 'AUT', 'ALB', 'ETH', 'SPR', 'DZG'].includes(c.tag) || c.tag === 'DZG').concat(cdefs(`CZE dem|Exilregierung|Edvard Beneš|
AUT dem|Republik||
ALB mon|Königreich|Zogu I.|
ETH mon|Kaiserreich|Haile Selassie|
SPR dem|Exilregierung||`)),
  factions: [{ n: 'Stahlpakt', m: ['GER', 'ITA'] }, { n: 'Alliierte', m: ['ENG', 'FRA', 'POL'] }], wars: [{ n: 'Zweiter Japanisch-Chinesischer Krieg', att: ['JAP', 'MAN'], def: ['CHI', 'PRC', 'SHX', 'GXC', 'YUN', 'XSM'] }],
  pacts: [['nap', 'GER', 'SOV', 1800], ['garantie', 'ENG', 'ROM'], ['garantie', 'ENG', 'GRE'], ['garantie', 'ENG', 'POR'], ['garantie', 'ENG', 'BEL'], ['garantie', 'ENG', 'IRQ'], ['garantie', 'USA', 'PAN'], ['garantie', 'USA', 'CUB'], ['nap', 'EST', 'SOV', 900], ['nap', 'LAT', 'SOV', 900], ['nap', 'GER', 'DEN', 200]],
  rel: S1936.rel!.filter(r => !['ETH', 'AUT', 'CZE'].includes(r[1])).concat([['GER', 'POL', -75], ['GER', 'ENG', -65], ['GER', 'FRA', -65], ['GER', 'SOV', 15], ['GER', 'ITA', 65], ['GER', 'JAP', 20], ['ENG', 'POL', 55], ['FRA', 'POL', 55], ['JAP', 'CHI', -100], ['SPN', 'GER', 45], ['SPN', 'ITA', 45], ['USA', 'JAP', -35], ['GER', 'HUN', 40]]), forts: S1936.forts!.replace(/\|3 CZE[^|]+/, '').replace('2 DEU.saargebiet DEU.pfalz', '4 DEU.saargebiet DEU.pfalz') + '|2 FIN.suedkarelien',
  picks: ['GER', 'POL', 'ENG', 'FRA', 'SOV', 'ITA', 'JAP', 'USA', 'CHI', 'FIN', 'HOL'], events: [{ ...EV36.find(e => e.id === 'zermuerbung')!, from: '1939-10-01' }, ...from('1939-08-30')].map(e => e.when?.includes('flag hsp') ? { ...e, when: e.when.replace(/@SOV flag hsp\|?|flag hsp\|?/g, '').replace(/\|$/, '') } : e), decisions: DEC36.filter(d => !['burgos', 'volksheer', 'abstimmung_at'].includes(d.id)),
  notes: 'Verwendet Ereignisse und Balance des Hauptszenarios, aber noch ohne eigene Nationale Agenden je Land. Das Protektorat Böhmen und Mähren ist Teil des Deutschen Reichs. ' + NAMES,
};

// ------------------------------------------------------------------ 1945
const E45: EventDef[] = [
  { id: 'libyen51', tag: 'ENG', from: '1951-12-24', when: 'owns LBY.tripolis', title: 'Unabhängigkeit Libyens', text: 'Die Vereinten Nationen haben beschlossen, dass die frühere italienische Kolonie ein eigener Staat wird. Briten räumen Tripolitanien und die Kyrenaika, Franzosen den Fessan.', news: 'Libyen wird unter König Idris unabhängig.', opts: [{ n: 'Entlassen', hist: true, ai: 6, fx: 'release LBA|@FRA give LBA LBY.fessan LBY.ghadames|rel LBA 30' }, { n: 'Die Treuhand verlängern', ai: 1, fx: 'relall -8|esk 1|diverge 5' }] },
  { id: 'somalia60', tag: 'ENG', from: '1960-07-01', when: 'owns SOM.mogadischu', title: 'Unabhängigkeit Somalias', text: 'Der Norden stand unter britischer, der Süden seit 1950 unter italienischer Treuhand, im Spiel vereinfacht unter britischer Verwaltung. Beide Teile wollen einen gemeinsamen Staat.', news: 'Somalia wird unabhängig.', opts: [{ n: 'Entlassen', hist: true, ai: 6, fx: 'release SOM|rel SOM 25' }, { n: 'Hinhalten', ai: 1, fx: 'relall -5|diverge 3' }] },
  { id: 'nuernberg', tag: 'USA', from: '1945-11-20', sober: true, title: 'Der Nürnberger Prozess', text: 'Zum ersten Mal müssen sich Führer eines Staates vor einem internationalen Gericht verantworten: für Angriffskrieg, Kriegsverbrechen und Verbrechen gegen die Menschlichkeit. Der Mord an sechs Millionen Juden wird vor aller Welt bewiesen.', news: 'In Nürnberg stehen die Hauptkriegsverbrecher vor Gericht.', opts: [{ n: 'Recht statt Rache', hist: true, ai: 6, fx: 'relall 6|stab 3' }] },
  { id: 'fulton', tag: 'ENG', from: '1946-03-05', title: 'Der Eiserne Vorhang', text: 'Von Stettin bis Triest sei ein Eiserner Vorhang niedergegangen, sagt Churchill in Fulton. Die Kriegskoalition ist Geschichte.', news: 'Churchill warnt vor einem Eisernen Vorhang quer durch Europa.', opts: [{ n: 'Klare Worte', hist: true, ai: 5, fx: 'rel SOV -25|rel USA 15|tension 6' }, { n: 'Gespräch mit Moskau suchen', ai: 1, fx: 'rel SOV 15|diverge 6' }] },
  { id: 'indien47', tag: 'ENG', from: '1947-08-15', w: 6, title: 'Unabhängigkeit und Teilung', text: 'Um Mitternacht wird Indien frei und zugleich geteilt. Millionen fliehen über neue Grenzen, Hunderttausende werden ermordet.', news: 'Indien und Pakistan werden unabhängig. Die Teilung kostet Hunderttausende das Leben.', opts: [{ n: 'Zwei Staaten entlassen', hist: true, ai: 6, fx: '@RAJ release PAK|@RAJ release IND|@RAJ release BRM|release LKA|stab 2|event kaschmir IND 60' }, { n: 'Ein ungeteiltes Indien', ai: 1, fx: 'free RAJ|@RAJ name Indische_Union|@RAJ ideo demokratie Bundesrepublik Jawaharlal_Nehru|diverge 12' }] },
  { id: 'kaschmir', tag: 'IND', call: true, title: 'Der Streit um Kaschmir', text: 'Der Maharadscha hat den Beitritt zu Indien erklärt, Freischärler aus Pakistan sind schon unterwegs.', news: 'Indien und Pakistan kämpfen um Kaschmir.', opts: [{ n: 'Truppen einfliegen', hist: true, ai: 4, fx: 'war PAK Erster_Kaschmirkrieg' }, { n: 'Volksabstimmung', ai: 2, fx: 'rel PAK 20|stab -3|diverge 6' }] },
  { id: 'marshall', tag: 'USA', from: '1948-04-03', w: 5, title: 'Marshallplan', text: 'Hunger und Trümmer nähren Verzweiflung. Außenminister Marshall schlägt ein gewaltiges Hilfsprogramm vor.', news: 'Die USA beschließen den Marshallplan.', opts: [{ n: 'Europa aufhelfen', hist: true, ai: 6, fx: 'money -5|relall 12 demokratie|@ENG spirit marshallplan|@FRA spirit marshallplan|@ITA spirit marshallplan|@FRG spirit marshallplan|@HOL spirit marshallplan|@BEL spirit marshallplan|@GRE spirit marshallplan|rel SOV -15' }, { n: 'Das Geld bleibt zu Hause', ai: 1, fx: 'money 3|relall -10 demokratie|diverge 10' }] },
  { id: 'israel48', tag: 'ENG', from: '1948-05-14', w: 5, title: 'Das Ende des Palästina-Mandats', text: 'Die Vereinten Nationen haben die Teilung empfohlen. Die jüdische Seite stimmt zu, die arabische lehnt ab. David Ben-Gurion ruft den Staat Israel aus.', news: 'Der Staat Israel wird ausgerufen. Arabische Staaten greifen an. Hunderttausende Palästinenser fliehen oder werden vertrieben.', opts: [{ n: 'Abziehen', hist: true, ai: 6, fx: 'release ISR|release JOR|@ISR div inf 9|@ISR div gar 2|@ISR equip inf 9000|@ISR law wehr 3|@ISR mod Überlebenskampf 500 abwehr=.5,angriff=.2,org=.1|@JOR div inf 2|event nahost48 EGY 1|event rhodos49 ISR 285' }, { n: 'Ein gemeinsamer Bundesstaat', ai: 1, fx: 'stab -6|relall 4|diverge 12' }] },
  { id: 'nahost48', tag: 'EGY', call: true, title: 'Krieg um Palästina', text: 'Die Arabische Liga drängt zum Einmarsch.', news: 'Der erste Arabisch-Israelische Krieg beginnt.', opts: [{ n: 'Einmarschieren', hist: true, ai: 5, fx: 'war ISR Palästinakrieg|@SYR war ISR|@JOR war ISR' }, { n: 'Verhandeln', ai: 1, fx: 'rel ISR 20|diverge 8' }] },
  { id: 'rhodos49', tag: 'ISR', call: true, title: 'Waffenstillstand auf Rhodos', text: 'Unter Vermittlung der Vereinten Nationen werden Waffenstillstandslinien gezogen. Rund 700.000 Palästinenser sind Flüchtlinge (Nakba), ebenso viele Juden werden in den folgenden Jahren aus arabischen Ländern vertrieben.', news: 'Waffenstillstand im Nahen Osten.', opts: [{ n: 'Unterzeichnen', hist: true, ai: 6, fx: 'peace EGY|peace SYR|peace JOR' }] },
  { id: 'blockade48', tag: 'SOV', from: '1948-06-24', w: 5, title: 'Blockade Berlins', text: 'Die Westzonen haben eine neue Währung. Stalin lässt alle Land- und Wasserwege nach Berlin sperren.', news: 'Die Sowjetunion blockiert West-Berlin. Rosinenbomber versorgen die Stadt.', opts: [{ n: 'Sperren', hist: true, ai: 5, fx: 'tension 10|esk 8|rel USA -20|rel ENG -20' }, { n: 'Weiter verhandeln', ai: 1, fx: 'rel USA 10|tension -4|diverge 8' }] },
  { id: 'nato49', tag: 'USA', from: '1949-04-04', w: 5, title: 'Nordatlantikvertrag', text: 'Zum ersten Mal in Friedenszeiten bindet sich Amerika an Europa.', news: 'Zwölf Staaten gründen die NATO.', opts: [{ n: 'Unterzeichnen', hist: true, ai: 6, fx: 'faction NATO ENG FRA CAN BEL HOL LUX DEN NOR ISL ITA POR' }, { n: 'Keine Verstrickungen', ai: 1, fx: 'pp 60|diverge 12' }] },
  { id: 'zweistaaten', tag: 'USA', from: '1949-05-23', w: 5, title: 'Zwei deutsche Staaten', text: 'In Bonn wird das Grundgesetz verkündet. Im Herbst folgt im Osten die DDR.', news: 'Bundesrepublik und DDR werden gegründet.', opts: [{ n: 'Das Grundgesetz genehmigen', hist: true, ai: 6, fx: '@FRG ideo demokratie Bundesrepublik Konrad_Adenauer|@FRG name Bundesrepublik_Deutschland|@FRG unspirit besatzung|@FRG spirit wirtschaftswunder|free FRG|@GDR name Deutsche_Demokratische_Republik|@GDR leader Walter_Ulbricht' }, { n: 'Neutrales Gesamtdeutschland anbieten', ai: 1, fx: '@SOV release FRG|diverge 15' }] },
  { id: 'mission46', tag: 'CHI', from: '1945-12-20', when: 'war PRC', title: 'Die Mission Marshall', text: 'General Marshall drängt Nationalisten und Kommunisten zu einer Waffenruhe. Beide Seiten nutzen sie, um in Stellung zu gehen.', news: 'In China vermittelt General Marshall eine brüchige Waffenruhe.', opts: [{ n: 'Waffenruhe, vorerst', hist: true, ai: 6, fx: 'halt PRC 480|rel USA 10' }, { n: 'Sofort losschlagen', ai: 1, fx: 'ws 5|rel USA -15|mod Vormarsch_im_Norden 200 angriff=.1' }] },
  { id: 'mandschurei47', tag: 'PRC', from: '1947-06-30', to: '1949-06-01', when: 'war CHI', title: 'Über den Gelben Fluss', text: 'Landreform und Disziplin bringen Maos Truppen Zulauf, Inflation und Korruption zersetzen das Heer Chiangs. Ganze Divisionen laufen über.', news: 'In China geht die Volksbefreiungsarmee zum Angriff über.', opts: [{ n: 'Strategische Gegenoffensive', hist: true, ai: 6, fx: 'mod Volksbefreiungsarmee 900 angriff=.25,versorgung=.2|div inf 8|@CHI mod Zerfallende_Moral 900 org=-.15,abwehr=-.1,angriff=-.2|@CHI stab -15' }] },
  { id: 'haag49', tag: 'HOL', from: '1949-12-27', when: 'war INO', title: 'Konferenz am Runden Tisch', text: 'Zwei Militäraktionen haben die Republik nicht besiegt. Washington droht, die Marshallhilfe zu streichen.', news: 'Die Niederlande erkennen die Unabhängigkeit Indonesiens an.', opts: [{ n: 'Indonesien anerkennen', hist: true, ai: 6, fx: 'peace INO|@INO annex INS|@INO name Indonesien|stab 3|relall 5' }, { n: 'Weiterkämpfen', ai: 1, fx: 'ws -10|rel USA -25|stab -6' }] },
  { id: 'dienbienphu', tag: 'FRA', from: '1954-05-07', when: 'war VIN', w: 5, title: 'Điện Biên Phủ', text: 'Nach 56 Tagen fällt die Festung im Talkessel. In Genf liegt die Landkarte bereit: Teilung am 17. Breitengrad.', news: 'Frankreich verliert den Indochinakrieg. Vietnam wird geteilt.', opts: [{ n: 'Abzug und Teilung', hist: true, ai: 6, fx: 'peace VIN|@IDC release VIS|@IDC release LAO|@IDC release KHM|ws -8' }, { n: 'Amerika um Hilfe bitten', ai: 1, fx: 'rel USA 10|stab -10' }] },
  { id: 'mao49', tag: 'PRC', from: '1948-09-01', to: '1952-01-01', when: 'war CHI|holds CHN.peking CHN.nanking', w: 6, title: 'Auf dem Tor des Himmlischen Friedens', text: 'Mao Zedong ruft die Volksrepublik aus. Chiang flieht mit Goldreserven und zwei Millionen Menschen nach Taiwan.', news: 'Die Volksrepublik China wird ausgerufen.', opts: [{ n: 'Das Festland ist unser', hist: true, ai: 6, fx: 'name Volksrepublik_China|peace CHI|take CHN|capital CHN.peking|stab 12' }] },
  { id: 'korea50', tag: 'NKO', from: '1950-06-25', w: 7, when: 'exists SKO|nowar SKO', title: 'Über den 38. Breitengrad', text: 'Kim Il-sung hat Stalins Erlaubnis. Seoul könnte in drei Tagen fallen.', news: 'Nordkorea überfällt den Süden.', opts: [{ n: 'Angreifen', hist: true, ai: 6, fx: 'war SKO Koreakrieg|event korea_us USA 2|tension 12|esk 8' }, { n: 'Friedliche Vereinigung anbieten', ai: 1, fx: 'rel SKO 20|diverge 8' }] },
  { id: 'korea_us', tag: 'USA', call: true, title: 'Polizeiaktion', text: 'Im Sicherheitsrat fehlt der sowjetische Vertreter. Der Weg für ein UN-Mandat ist frei.', news: 'Die USA greifen in Korea ein.', opts: [{ n: 'Südkorea verteidigen', hist: true, ai: 6, fx: 'war NKO|div inf 4 KOR.seoul|esk 5' }, { n: 'Korea aufgeben', ai: 1, fx: 'relall -8 demokratie|stab -4' }] },
];
const GDRL = 'DEU.brandenburg DEU.niederlausitz DEU.berlin-mitte DEU.mecklenburg DEU.vorpommern DEU.magdeburg DEU.halle DEU.leipzig DEU.dresden DEU.thueringen';
const POL45 = 'POL';
export const SOV45 = `SOV: RUS UKR BLR EST LVA LTU MDA GEO ARM AZE KAZ UZB TKM KGZ TJK`;
export const S1945: ScenarioDef = {
  id: '1945', year: 1945, start: '1945-09-02', end: '1961-12-31', title: '1945', sub: 'Trümmer und Supermächte', status: 'grund', tension: 22,
  text: 'Über sechzig Millionen Menschen sind tot. Europa und Japan liegen in Trümmern, zwei Supermächte blicken einander über zerstörte Städte hinweg an, und in Asien und Afrika verlangen die Kolonisierten ihre Freiheit. Nur eine Macht besitzt die Atombombe.',
  points: ['Teilung Deutschlands, Marshallplan, NATO', 'Chinesischer Bürgerkrieg und Koreakrieg', 'Atomwaffen und das Ende der Kolonialreiche'],
  owners: `${OWN36}
FRG: DEU
GDR: ${GDRL}
POL: ${POL45}
${SOV45} RUS.suedsachalin RUS.kurilen
ROM: ROU
BUL: BGR
FIN: FIN
CZE: CZE SVK
HUN: HUN
YUG: SRB KOS MNE MKD BIH HRV SVN
ITA: ITA
GRE: GRC
ENG: ERI SOM LBY
ETH: ETH
SYR: SYR
LBN: LBN
FRA: LBY.fessan LBY.ghadames
IDC: VNM LAO KHM
VIN: VNM.hanoi VNM.haiphong VNM.tonkin-west VNM.vinh
JAP: JPN
USA: PHL MNP FSM PLW MHL JPN.okinawa
CHI: CHN TWN
PRC: CHN.yan-an CHN.datong CHN.jinan CHN.shijiazhuang CHN.jehol CHN.chahar CHN.harbin CHN.jiamusi CHN.qiqihar
TIB: CHN.lhasa CHN.chamdo CHN.ngari
NKO: PRK
SKO: KOR
INO: IDN.mitteljava IDN.ostjava IDN.padang IDN.medan IDN.palembang
TUR: TUR.hatay`,
  cores: `-GER: POL.danzig\nCHI: CHN TWN\n-RUS: RUS\nSOV: BLR UKR EST LVA LTU MDA RUS\n-POL: BLR UKR LTU\nPOL: POL\nMEX: MEX\n-SOV: EST LVA LTU\nSKO: PRK\nNKO: KOR`,
  latent: [...LATENT36.filter(t => !['FRG', 'GDR', 'LBN', 'VIN', 'INO', 'KOR'].includes(t)), 'EST', 'LAT', 'LIT', 'VIS', 'PHI', 'CYP', 'MTA', 'PAL', 'SDS', 'GIN', 'BGD'],
  c: on36(`USA dem|Präsidialrepublik|Harry S. Truman|st 82;ws 48;f 230/70/60;d inf:46 mar:5 pz:12 mot:14 gar:6;n BB:22 CA:70 DD:360 SS:200 CV:40;a 4500/4500;tr 2600;sp supermacht;nk 2;exp .5;law wirt:2 wehr:3 bildung:2;at mot 4 DEU.oberbayern,pz 3 DEU.rhein-main,inf 4 DEU.franken,inf 6 JPN.tokio,inf 3 JPN.osaka,inf 2 KOR.seoul;x Die halbe Weltproduktion und die einzige Atommacht. Baue die freie Welt auf, oder ziehe dich wieder zurück.
SOV kom|Union der Sozialistischen Sowjetrepubliken|Josef Stalin|st 74;ws 50;f 58/72/6;d inf:130 kav:6 mot:14 pz:26 gar:6;n BB:3 CA:9 DD:60 SS:170;a 4200/3600;sp ausgeblutet weites-land planwirtschaft;exp .6;law wehr:4 wirt:3 recht:2 handel:3 bildung:2;at pz 8 DEU.brandenburg,mot 5 DEU.berlin-mitte,inf 10 DEU.leipzig,inf 6 DEU.magdeburg,inf 6 POL.warschau,inf 4 HUN.budapest,inf 3 ROU.bukarest,inf 2 PRK.pjoengjang;x Sieger mit 27 Millionen Toten. Die Rote Armee steht an der Elbe.
ENG dem|Parlamentarische Monarchie|Clement Attlee|st 66;ws 24;f 44/28/26;d inf:22 mot:7 pz:6 gar:14;n BB:15 CA:60 DD:260 SS:100 CV:18;a 1900/1700;sp empire ausgeblutet;money -.5;exp .5;law wehr:2 sozial:3 bildung:2;at inf 4 DEU.hannover,pz 2 DEU.westfalen,mot 2 DEU.ruhrgebiet
FRA dem|Provisorische Regierung|Charles de Gaulle|st 44;ws 20;f 18/9/4;d inf:20 pz:3 mot:2 gar:10;n BB:4 CA:9 DD:30 SS:18 CV:1;a 250/150;sp ausgeblutet;at inf 3 DEU.suedbaden,inf 1 DEU.koblenz-trier
FRG aut|Alliierte Besatzung|Alliierter Kontrollrat|name Westliche Besatzungszonen;adj westdeutsch;st 28;ws 2;f 26/0/2;d gar:1;over USA:0;sp besatzung ausgeblutet;slots 3
GDR aut|Sowjetische Besatzung|Sowjetische Militäradministration|name Sowjetische Besatzungszone;adj ostdeutsch;st 26;ws 2;f 10/0/1;d gar:1;over SOV:0;sp besatzung ausgeblutet;slots 2
JAP aut|Alliierte Besatzung|Higashikuni Naruhiko|name Japan;st 34;ws 2;f 14/0/4;d gar:1;n DD:0;a 0/0;over USA:0;sp besatzung ausgeblutet;slots 3
ITA dem|Königreich im Übergang|Ferruccio Parri|st 34;ws 6;f 13/3/3;d inf:6;n BB:2 CA:6 DD:20;a 50/20;sp ausgeblutet
AUT dem|Republik unter alliierter Kontrolle|Karl Renner|st 48;f 5/0/0;d gar:1;sp ausgeblutet neutralitaet
POL kom|Regierung der Nationalen Einheit|Bolesław Bierut|st 34;ws 24;f 9/4/1;d inf:14 pz:1;over SOV:2;sp ausgeblutet
CZE dem|Parlamentarische Republik|Edvard Beneš|st 52;f 12/6/0;d inf:9 pz:1
HUN dem|Republik im Übergang||st 34;d inf:3;over SOV:2;sp ausgeblutet
ROM mon|Königreich unter sowjetischem Einfluss|Michael I.|st 32;d inf:9;over SOV:2
BUL kom|Vaterländische Front|Georgi Dimitroff|st 38;d inf:7;over SOV:2
YUG kom|Volksrepublik|Josip Broz Tito|st 60;ws 48;d inf:26 pz:1;exp .5
ALB kom|Volksrepublik|Enver Hoxha|st 50;d inf:4
GRE mon|Königreich|Regent Damaskinos|st 26;ws 34;d inf:6;sp ausgeblutet
FIN dem|Republik|Carl Gustaf Mannerheim|st 62;d inf:5
SPR aut|Franco-Diktatur|Francisco Franco|name Spanien;adj spanisch;flag h r g r;st 52;ws 14;d inf:22 kav:1;n CA:6 DD:20 SS:6;sp ausgeblutet
HOL dem|Parlamentarische Monarchie|Willem Schermerhorn|st 60;d inf:5;sp ausgeblutet
BEL dem|Parlamentarische Monarchie|Achille Van Acker|st 54;d inf:5
NOR dem|Parlamentarische Monarchie|Einar Gerhardsen|st 72
DEN dem|Parlamentarische Monarchie|Vilhelm Buhl|st 72
CHI aut|Nationalregierung der Kuomintang|Chiang Kai-shek|st 34;ws 38;f 13/8/1;d inf:80 mot:2 kav:3 gar:8;n DD:14;a 300/160;sp dunkles-jahrzehnt ausgeblutet kriegsherren;exp .2;q .6;law wehr:2;x Den Krieg gewonnen, das Land verarmt. Im Norden warten Maos Armeen.
PRC kom|Räteregierung|Mao Zedong|name Kommunistische Basisgebiete;adj rotchinesisch;st 78;ws 88;f 6/6/0;d inf:78 kav:3;exp .6;q .8;law wehr:3;slots 2;sp verteidigungskrieg;x Bauernarmeen, Landreform und ein Ziel: ganz China.
NKO kom|Sowjetische Zivilverwaltung|Kim Il-sung|st 54;ws 50;d inf:8 pz:1;over SOV:2;slots 1
SKO aut|US-Militärregierung|Syngman Rhee|st 32;ws 26;d inf:4;over USA:1;slots 1
VIN kom|Demokratische Republik|Hồ Chí Minh|name Demokratische Republik Vietnam;adj vietnamesisch;st 66;ws 92;d inf:16;exp .45;q .6;slots 1;sp verteidigungskrieg;x Unabhängigkeit ausgerufen, von niemandem anerkannt. Frankreich will zurück.
INO aut|Republik|Sukarno|st 54;ws 80;d inf:9;q .5;slots 1;x Zwei Tage nach Japans Kapitulation hat Sukarno die Unabhängigkeit erklärt. Die Niederlande wollen ihre Kolonie wiederhaben.
LBN dem|Republik|Bechara El Khoury|d inf:1;slots 1
SYR dem|Republik|Schukri al-Quwatli|over FRA:3;d inf:2;slots 1
CAN dem|Dominion|William Lyon Mackenzie King|
AST dem|Dominion|Ben Chifley|
TUR aut|Republik|İsmet İnönü|st 60
IRN mon|Kaiserreich|Mohammad Reza Pahlavi|st 40
EGY mon|Königreich|Faruq I.|over ENG:3
ETH mon|Kaiserreich|Haile Selassie|st 58;tech -14
ARG aut|Militärregierung|Edelmiro Farrell|`, 1).filter(c => !['GER', 'DZG', 'MAN', 'TAN', 'SHX', 'GXC', 'YUN', 'XSM', 'SIK', 'EST', 'LAT', 'LIT', 'SPN', 'SLK', 'MEN', 'CRO', 'PHI', 'KOR'].includes(c.tag)),
  wars: [{ n: 'Chinesischer Bürgerkrieg', att: ['PRC'], def: ['CHI'] }, { n: 'Indochinakrieg', att: ['FRA'], def: ['VIN'] }, { n: 'Indonesischer Unabhängigkeitskrieg', att: ['HOL'], def: ['INO'] }],
  pacts: [['durchmarsch', 'FRG', 'FRA'], ['garantie', 'USA', 'ENG'], ['garantie', 'USA', 'FRA'], ['garantie', 'USA', 'SKO'], ['garantie', 'USA', 'JAP'], ['garantie', 'USA', 'ITA'], ['garantie', 'USA', 'GRE'], ['garantie', 'USA', 'TUR'], ['garantie', 'ENG', 'GRE'], ['garantie', 'USA', 'BEL'], ['garantie', 'USA', 'HOL'], ['garantie', 'USA', 'DEN'], ['garantie', 'USA', 'NOR'], ['garantie', 'SOV', 'CZE'], ['garantie', 'SOV', 'YUG'], ['garantie', 'USA', 'AUT'], ['nap', 'SOV', 'FIN', 3000]],
  rel: [['USA', 'ENG', 70], ['USA', 'FRA', 45], ['USA', 'SOV', -10], ['ENG', 'SOV', -20], ['ENG', 'FRA', 40], ['SOV', 'YUG', 50], ['SOV', 'PRC', 45], ['USA', 'CHI', 45], ['USA', 'PRC', -20], ['SOV', 'TUR', -40], ['SOV', 'IRN', -25], ['CHI', 'PRC', -100], ['NKO', 'SKO', -50], ['IND', 'PAK', -30], ['YUG', 'ITA', -40], ['GRE', 'YUG', -45], ['GRE', 'ALB', -45], ['SPR', 'SOV', -70]],
  picks: ['USA', 'SOV', 'ENG', 'FRA', 'CHI', 'PRC', 'FRG', 'GDR', 'VIN', 'INO', 'YUG', 'JAP'], events: E45,
  notes: 'Die vier deutschen Zonen sind zu West und Ost zusammengefasst, West-Berlin ist eine eigene Provinz. Millionen Vertriebene und Displaced Persons sind nicht abgebildet. ' + NAMES,
};
