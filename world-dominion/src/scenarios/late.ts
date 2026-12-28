/** Grundversionen nach 1945: 1962, 1990 und das fiktive Szenario 2027 */
import type { EventDef, ScenarioDef } from './types';
import { MODERN, cdefs } from './common';

const NAMES = 'Staatsoberhäupter kleinerer Länder tragen erzeugte, nicht historische Namen.';
const LATE_CORES = 'MEX: MEX\n-RUS: RUS.koenigsberg\nRUS: RUS\n-RUS: RUS.krim\nUKR: UKR RUS.krim\n-QNG: CHN\n-POL: LTU BLR UKR\n-GER: POL RUS\nPOL: POL\n-CHI: MNG';

// ------------------------------------------------------------------ 1962
const E62: EventDef[] = [
  { id: 'okinawa72', tag: 'USA', from: '1972-05-15', when: 'owns JPN.okinawa|exists JAP|nowar JAP', title: 'Okinawa kehrt heim', text: 'Seit 1945 verwalten die Vereinigten Staaten die Ryukyu-Inseln. Die Stützpunkte sollen bleiben, die Verwaltung geht an Tokio.', news: 'Okinawa gehört wieder zu Japan.', opts: [{ n: 'Zurückgeben', hist: true, ai: 6, fx: 'give JAP JPN.okinawa|rel JAP 25' }, { n: 'Verwaltung behalten', ai: 1, fx: 'rel JAP -30|relall -3' }] },
  { id: 'kubakrise', tag: 'USA', from: '1962-10-16', w: 12, title: 'Dreizehn Tage', text: 'Luftbilder zeigen sowjetische Raketen auf Kuba, 150 Kilometer vor Florida. Die Generäle fordern Luftangriffe. Niemand im Raum weiß, dass auf der Insel bereits einsatzbereite Atomsprengköpfe liegen.', news: 'Kennedy verkündet: Auf Kuba stehen sowjetische Atomraketen.', opts: [{ n: 'Seeblockade, genannt „Quarantäne“', hist: true, ai: 6, fx: 'esk 25|tension 12|event kuba_sov SOV 8|embargo CUB' }, { n: 'Luftschlag und Invasion', ai: 0, fx: 'esk 60|war CUB Kubakrieg|tension 30|diverge 25' }, { n: 'Stiller Tausch: Kuba gegen Türkei', ai: 1, fx: 'esk -10|rel SOV 15|rel TUR -20|stab -5|diverge 8' }] },
  { id: 'kuba_sov', tag: 'SOV', call: true, w: 10, title: 'Zwei Briefe aus Moskau', text: 'Ein U-Boot-Offizier hat die Zustimmung zum Abschuss eines Atomtorpedos verweigert. Über Kuba ist eine U-2 abgeschossen worden. Chruschtschow und Kennedy sehen beide in den Abgrund.', news: 'Moskau zieht seine Raketen aus Kuba ab. Die Welt atmet auf.', opts: [{ n: 'Raketen abziehen, Zusagen einfordern', hist: true, ai: 8, fx: 'esk -25|tension -12|rel USA 10|@USA guar CUB|stab -3' }, { n: 'Die Blockade durchbrechen', ai: 0, fx: 'esk 45|tension 20|diverge 25' }] },
  { id: 'elysee', tag: 'FRA', from: '1963-01-22', title: 'Élysée-Vertrag', text: 'Zwei alte Männer, die drei Kriege erlebt haben, umarmen sich.', news: 'Frankreich und die Bundesrepublik schließen einen Freundschaftsvertrag.', opts: [{ n: 'Unterzeichnen', hist: true, ai: 6, fx: 'rel FRG 40|stab 3' }, { n: 'Lieber mit London', ai: 1, fx: 'rel ENG 25|rel FRG -10' }] },
  { id: 'teststopp', tag: 'USA', from: '1963-08-05', title: 'Vertrag über den Teststopp', text: 'Strontium in Milchzähnen hat die Eltern auf die Straße gebracht. Das rote Telefon ist installiert.', news: 'Atomtests in der Atmosphäre werden verboten.', opts: [{ n: 'Unterzeichnen', hist: true, ai: 6, fx: 'esk -12|tension -6|rel SOV 12' }, { n: 'Weiter testen', ai: 1, fx: 'esk 8|mod Testreihe 700 forschung=.04' }] },
  { id: 'dallas', tag: 'USA', from: '1963-11-22', title: 'Dallas', text: 'Der Präsident ist tot. An Bord der Air Force One wird Lyndon B. Johnson vereidigt.', news: 'John F. Kennedy wird in Dallas ermordet.', opts: [{ n: 'Lyndon B. Johnson übernimmt', hist: true, ai: 6, fx: 'leader Lyndon_B._Johnson|stab -6|ws 5' }] },
  { id: 'buergerrechte', tag: 'USA', from: '1964-07-02', w: 4, title: 'Bürgerrechtsgesetz', text: 'Nach Märschen, Hunden, Wasserwerfern und Bombenanschlägen liegt das Gesetz gegen die Rassentrennung zur Unterschrift bereit.', news: 'Die USA verbieten die Rassentrennung.', opts: [{ n: 'Unterschreiben', hist: true, ai: 6, fx: 'stab 6|relall 6|party demokratie 4' }, { n: 'Den Süden schonen', ai: 1, fx: 'stab -10|relall -8|diverge 8' }] },
  { id: 'tonkin', tag: 'USA', from: '1964-08-07', w: 6, when: 'exists VIN|exists VIS|nowar VIN', title: 'Golf von Tonkin', text: 'Angebliche Angriffe auf amerikanische Zerstörer liefern den Anlass. Der Kongress stellt dem Präsidenten einen Blankoscheck aus.', news: 'Der Kongress ermächtigt den Präsidenten zum Krieg in Vietnam.', opts: [{ n: 'Eingreifen', hist: true, ai: 5, fx: 'war VIN Vietnamkrieg|div inf 4 VNM.saigon|div mar 1 VNM.saigon|ws -5' }, { n: 'Keine amerikanischen Jungs nach Asien', ai: 1, fx: 'rel VIS -30|stab 5|diverge 15' }] },
  { id: 'china_atom', tag: 'PRC', from: '1964-10-16', title: 'Die Bombe von Lop Nor', text: 'China zündet seine erste Atombombe.', news: 'China ist Atommacht.', opts: [{ n: 'Aus eigener Kraft', hist: true, ai: 6, fx: 'flag bombe|stab 5|esk 4|rel SOV -10' }] },
  { id: 'kulturrevolution', tag: 'PRC', from: '1966-05-16', sober: true, w: 5, title: 'Kulturrevolution', text: 'Mao hetzt Schüler gegen Lehrer und Kinder gegen Eltern. Rote Garden demütigen, foltern und töten. Tempel, Bücher und Biografien werden zerstört.', news: 'In China beginnt die Kulturrevolution. Hunderttausende werden Opfer der Gewalt.', opts: [{ n: 'Bombardiert das Hauptquartier!', hist: true, ai: 5, fx: 'stab -18|mod Zehn_verlorene_Jahre 3000 forschung=-.2,fabrik=-.08' }, { n: 'Die Pragmatiker setzen sich durch', ai: 1, fx: 'stab 5|leader Liu_Shaoqi|mod Reformkurs 3000 fabrik=.08|diverge 15' }] },
  { id: 'sechstage', tag: 'ISR', from: '1967-06-05', w: 6, when: 'exists EGY|nowar EGY', title: 'Sechs Tage', text: 'Ägypten hat die Straße von Tiran gesperrt und Truppen im Sinai aufmarschieren lassen. Die Luftwaffe rät zum ersten Schlag.', news: 'Israel greift Ägypten an. In sechs Tagen verändert sich der Nahe Osten.', opts: [{ n: 'Präventivschlag', hist: true, ai: 5, fx: 'war EGY Sechstagekrieg|war SYR|war JOR|mod Luftherrschaft 30 angriff=.35,tempo=.3|event resolution242 ISR 9' }, { n: 'Auf Vermittlung setzen', ai: 1, fx: 'rel EGY 10|stab -5|diverge 10' }] },
  { id: 'resolution242', tag: 'ISR', call: true, title: 'Waffenruhe', text: 'Sinai, Gaza, Westjordanland und Golan sind besetzt. Der Sicherheitsrat fordert Rückzug gegen Frieden. Hunderttausende Palästinenser leben fortan unter Besatzung.', news: 'Waffenruhe im Nahen Osten.', opts: [{ n: 'Waffenruhe annehmen', hist: true, ai: 6, fx: 'peace EGY|peace SYR|peace JOR|take PSX EGY.sinai|relall -4' }, { n: 'Land gegen Frieden anbieten', ai: 1, fx: 'peace EGY|peace SYR|peace JOR|rel EGY 40|rel JOR 40|diverge 12' }] },
  { id: 'prag68', tag: 'CZE', from: '1968-01-05', title: 'Sozialismus mit menschlichem Antlitz', text: 'Alexander Dubček wird Parteichef. Zeitungen schreiben, was sie denken.', news: 'In Prag beginnt ein politischer Frühling.', opts: [{ n: 'Reformen wagen', hist: true, ai: 6, fx: 'leader Alexander_Dubček|party demokratie 15|stab 8|event panzer68 SOV 220' }, { n: 'Auf Moskaus Linie bleiben', ai: 1, fx: 'stab -6' }] },
  { id: 'panzer68', tag: 'SOV', call: true, title: 'Panzer nach Prag?', text: 'Das Politbüro fürchtet, der Funke könnte überspringen.', news: 'Truppen des Warschauer Pakts beenden den Prager Frühling.', opts: [{ n: 'Einmarschieren', hist: true, ai: 5, fx: '@CZE leader Gustáv_Husák|@CZE party kommunismus 20|@CZE stab -12|relall -8 demokratie|esk 4' }, { n: 'Gewähren lassen', ai: 1, fx: 'relall 10|party demokratie 5|stab -5|diverge 15' }] },
];
export const S1962: ScenarioDef = {
  id: '1962', year: 1962, start: '1962-10-01', end: '1989-12-31', title: '1962', sub: 'Dreizehn Tage bis Mitternacht', status: 'grund', tension: 46,
  text: 'Eine Mauer teilt Berlin, Raketen können jede Stadt der Erde in einer halben Stunde erreichen. In Afrika sind in zwei Jahren über zwanzig Staaten unabhängig geworden. Auf Kuba werden heimlich Abschussrampen gebaut.',
  points: ['Kubakrise mit echter Gefahr eines Atomkriegs', 'Blockkonfrontation, Vietnam, Dekolonisierung', 'Atomwaffen, Eskalation und Entspannung'],
  owners: `${MODERN}
GDR: DEU.brandenburg DEU.niederlausitz DEU.berlin-mitte DEU.mecklenburg DEU.vorpommern DEU.magdeburg DEU.halle DEU.leipzig DEU.dresden DEU.thueringen
SOV: RUS UKR BLR EST LVA LTU MDA GEO ARM AZE KAZ UZB TKM KGZ TJK
CZE: CZE SVK
YUG: SRB KOS MNE MKD BIH HRV SVN
VIN: VNM.hanoi VNM.haiphong VNM.tonkin-west VNM.vinh
VIS: VNM.hue VNM.qui-nhon VNM.hochland VNM.saigon VNM.mekongdelta
JOR: JOR PSX.westjordanland
EGY: EGY PSX.gaza
PAK: PAK BGD
ETH: ETH ERI
YES: YEM.aden YEM.hadramaut
YEM: YEM.sanaa
FRA: FRA NCL PYF SPM DJI COM
ENG: GBR GIB IOT BMU FLK HKG MLT KEN TZA.sansibar ZMB MWI BWA LSO SWZ SYC MUS GMB BRB BHS BLZ GUY SLB FJI TON KIR VUT SGP MYS.sarawak MYS.nordborneo BRN MDV ARE QAT BHR YEM.aden YEM.hadramaut
POR: PRT AGO MOZ GNB CPV STP MAC TLS
SPR: ESP GNQ MAR.westsahara
HOL: NLD CUW SUR
AST: AUS PNG NRU
USA: USA PRI GUM UMI MNP FSM PLW MHL JPN.okinawa
SAF: ZAF NAM
SUD: SDN SDS`.replace('YES: YEM.aden YEM.hadramaut\n', ''),
  cores: LATE_CORES + '\nSOV: RUS UKR BLR GEO ARM AZE KAZ UZB TKM KGZ TJK MDA\nJOR: JOR PSX.westjordanland\nSKO: PRK\nNKO: KOR\nVIS: VNM', ctrl: '',
  latent: 'RUS UKR BLR EST LAT LIT MOL GEO ARM AZB KAZ UZB TKM KGZ TJK TCH SLK SLO CRO BOS SER MTN KOS NMK KEN ZMB MWI BWA LES SWZ SEY MUS GMB BRB BHS BLZ GUY SUR SLB FJI TON KIR VUT SGP BRN MDV UAE QAT BAH YES ANG MOZ GNB CPV STP TLS GNQ PNG NRU NAM SDS BGD ERI DJI COM PAL FSM PLW MHL MTA GER'.split(' '),
  c: cdefs(`USA dem|Präsidialrepublik|John F. Kennedy|st 74;ws 38;f 190/60/34;d inf:14 mar:4 pz:10 mot:15 gar:4;n BB:0 CA:30 DD:240 SS:110 CV:24;a 3800/2600;tr 1100;nk 260;sp supermacht;slots 6;at mot 3 DEU.rhein-main,pz 3 DEU.franken,inf 2 KOR.seoul,inf 1 JPN.okinawa;x Führungsmacht des Westens mit zwanzigfacher atomarer Überlegenheit, die niemand nutzen kann, ohne unterzugehen.
SOV kom|Union der Sozialistischen Sowjetrepubliken|Nikita Chruschtschow|st 64;ws 40;f 104/84/18;d inf:40 mot:58 pz:40 gar:6;n CA:18 DD:120 SS:320;a 3900/1900;tr 160;nk 70;sp supermacht planwirtschaft weites-land;slots 6;law wehr:3 wirt:2 recht:2 handel:3 bildung:2 sozial:2;at mot 10 DEU.brandenburg,pz 6 DEU.magdeburg,pz 4 DEU.leipzig,mot 2 POL.stettin,mot 3 HUN.budapest;x Sputnik und Gagarin haben die Welt verblüfft. Auf Kuba wagst du das gefährlichste Spiel der Geschichte.
FRG dem|Bundesrepublik|Konrad Adenauer|st 76;ws 16;f 58/12/5;d inf:4 mot:11 pz:7;n DD:22 SS:4;a 500/260;tr 90;slots 5;sp wirtschaftswunder mauer;law wehr:2 bildung:2 sozial:2;x Vom Trümmerfeld zur drittgrößten Industriemacht. Wiedervereinigung, Westbindung, Ostpolitik: Alles hängt zusammen.
GDR kom|Volksrepublik unter SED-Führung|Walter Ulbricht|st 42;ws 18;f 18/5/2;d mot:4 pz:2 gar:2;n DD:14;a 220/60;slots 3;sp mauer planwirtschaft;over SOV:2;x Eine Mauer hält das eigene Volk im Land. Ohne sie blutet der Staat aus.
ENG dem|Parlamentarische Monarchie|Harold Macmillan|st 68;ws 20;f 52/16/16;d inf:8 mot:6 pz:4 gar:6;n CA:6 DD:110 SS:46 CV:6;a 700/500;tr 620;nk 18;slots 5;sp empire;at mot 2 DEU.hannover,pz 2 DEU.westfalen;x Das Empire hat fast alle Kolonien verloren und sucht eine neue Rolle.
FRA dem|Fünfte Republik|Charles de Gaulle|st 62;ws 22;f 40/14/8;d inf:10 mot:8 pz:4 gar:4;n CA:3 DD:52 SS:20 CV:3;a 520/280;tr 200;nk 2;slots 5;at mot 2 DEU.suedbaden
ITA dem|Republik|Amintore Fanfani|st 56;f 32/8/6;d inf:8 geb:4 mot:3 pz:2;n CA:3 DD:40 SS:7;a 320/160;slots 4
SPR aut|Franco-Diktatur|Francisco Franco|st 56;f 12/4/4;d inf:14 mot:1 pz:1;slots 3
POR aut|Estado Novo|António de Oliveira Salazar|st 54;f 5/2/2;d inf:14 gar:8;slots 2
BEL,HOL,DEN,NOR dem|Parlamentarische Monarchie||st 76;d inf:3 mot:2 pz:1;slots 3
SWE,SUI,AUT,FIN,IRE dem|||st 80;sp neutralitaet;slots 3
GRE dem|Königreich|Konstantinos Karamanlis|st 48;d inf:10 pz:1;slots 2
TUR dem|Republik|İsmet İnönü|st 46;ws 34;d inf:18 pz:2 mot:1;slots 2
POL kom|Volksrepublik|Władysław Gomułka|st 48;f 20/7/3;d inf:6 mot:5 pz:4;over SOV:3;sp planwirtschaft;slots 3
CZE kom|Sozialistische Republik|Antonín Novotný|st 50;f 17/7/0;d inf:4 mot:5 pz:3;over SOV:3;sp planwirtschaft;slots 3
HUN kom|Volksrepublik|János Kádár|st 44;d inf:3 mot:2 pz:1;over SOV:3;sp planwirtschaft
ROM kom|Volksrepublik|Gheorghe Gheorghiu-Dej|st 50;d inf:7 mot:3 pz:1;over SOV:3;sp planwirtschaft
BUL kom|Volksrepublik|Todor Schiwkow|st 56;d inf:6 mot:2 pz:2;over SOV:3;sp planwirtschaft
YUG kom|Blockfreie Volksrepublik|Josip Broz Tito|st 64;f 10/6/1;d inf:14 mot:2 pz:2;sp vielvoelker neutralitaet;slots 2;x Zwischen den Blöcken, gegen beide. Tito hält zusammen, was auseinanderstrebt.
ALB kom|Volksrepublik|Enver Hoxha|st 58;d inf:4
CUB kom|Revolutionsregierung|Fidel Castro|st 66;ws 82;f 4/1/1;d inf:10 mot:2 pz:1;a 80/30;slots 2;x Neunzig Meilen vor Florida. Nach der Schweinebucht hast du dir einen mächtigen Beschützer geholt, und seine Raketen.
PRC kom|Volksrepublik|Mao Zedong|st 44;ws 46;f 38/26/3;d inf:110 mot:3 pz:5 gar:10;n DD:22 SS:26;a 1300/500;slots 4;sp planwirtschaft;law wehr:2 handel:3 recht:2;x Der „Große Sprung nach vorn“ endete in der größten Hungersnot der Geschichte. Mit Moskau bist du zerstritten.
CHI aut|Nationalregierung der Kuomintang|Chiang Kai-shek|name Republik China (Taiwan);cap TWN.taipeh;st 62;ws 50;d inf:16 mot:1 pz:1;n DD:20;a 240/60;slots 2
JAP dem|Konstitutionelle Monarchie|Hayato Ikeda|st 72;ws 6;f 58/4/12;d inf:7 mot:1;n DD:34 SS:5;a 300/40;tr 260;slots 5;sp wirtschaftswunder
SKO aut|Militärregierung|Park Chung-hee|st 48;ws 44;f 5/3/1;d inf:22 pz:1;a 120/40;slots 2
NKO kom|Volksrepublik|Kim Il-sung|st 70;ws 60;f 5/5/0;d inf:22 pz:2;a 180/60;slots 2
VIN kom|Demokratische Republik|Hồ Chí Minh|st 70;ws 88;f 3/2/0;d inf:22;a 30/5;slots 2;exp .4
VIS aut|Präsidialdiktatur|Ngô Đình Diệm|st 26;ws 30;f 2/1/0;d inf:12 mot:1;a 40/20;slots 1
LAO,KHM mon|Königreich||st 40;d inf:2
SIA aut|Militärregierung|Sarit Thanarat|name Thailand;adj thailändisch;d inf:7;slots 2
BRM aut|Militärregierung|Ne Win|d inf:7
MAL dem|Konstitutionelle Monarchie|Tunku Abdul Rahman|name Malaya;st 60;d inf:3;slots 2
INO aut|Gelenkte Demokratie|Sukarno|st 44;ws 48;d inf:20 mar:1;n CA:1 DD:22 SS:12;a 90/40;slots 2
PHI dem|Präsidialrepublik|Diosdado Macapagal|d inf:4;slots 2
IND dem|Parlamentarische Republik|Jawaharlal Nehru|st 58;ws 24;f 26/7/4;d inf:20 pz:2 geb:2;n CA:2 DD:16 CV:1;a 380/140;slots 3;x Stimme der Blockfreien. Im Himalaya marschieren chinesische Truppen auf.
PAK aut|Militärregierung|Ayub Khan|st 46;ws 40;d inf:12 pz:2;a 160/50;slots 2
LKA,NEP,BHU,AFG,MGL aut|||st 50
MGL kom|Volksrepublik|Jumdschaagiin Tsedenbal|over SOV:3
IRN mon|Kaiserreich|Mohammad Reza Pahlavi|st 46;d inf:9 pz:2;sp rohstoffstaat;slots 2
IRQ aut|Republik|Abd al-Karim Qasim|st 24;d inf:5 pz:1;sp rohstoffstaat
SYR aut|Republik|Nazim al-Qudsi|st 26;d inf:5 pz:1
LBN dem|Republik||st 50
ISR dem|Parlamentarische Republik|David Ben-Gurion|st 72;ws 76;f 5/3/1;d inf:9 mot:3 pz:3;a 180/60;slots 3;exp .35
JOR mon|Königreich|Hussein I.|st 46;d inf:4 pz:1
EGY aut|Vereinigte Arabische Republik|Gamal Abdel Nasser|name Ägypten (VAR);st 62;ws 48;f 7/4/1;d inf:14 mot:1 pz:3;a 260/70;slots 2;x Nasser verstaatlichte den Suezkanal und wurde zum Helden der arabischen Welt.
SAU mon|Königreich|Saud ibn Abd al-Aziz|d inf:3;sp rohstoffstaat
KUW,OMA,YEM mon|||
LBA,MAR mon|Königreich||d inf:3
ALG aut|Republik|Ahmed Ben Bella|st 38;d inf:8;exp .3
TUN aut|Republik|Habib Bourguiba|d inf:2
ETH mon|Kaiserreich|Haile Selassie|st 48;d inf:5
COD aut|Republik|Cyrille Adoula|name Kongo-Léopoldville;st 14;d inf:4
GHA aut|Republik|Kwame Nkrumah|d inf:2
NGA dem|Bundesrepublik|Abubakar Tafawa Balewa|st 42;d inf:2
TZA dem|Republik|Julius Nyerere|name Tanganjika;d inf:1
SAF aut|Apartheid-Staat|Hendrik Verwoerd|st 44;f 14/4/1;d inf:4 mot:1;a 110/50;slots 3;x Eine weiße Minderheit entrechtet die Mehrheit. Die Welt beginnt, sich abzuwenden.
ZIM aut|Föderation von Rhodesien|Roy Welensky|over ENG:3;st 36;d inf:1
CAN dem|Parlamentarische Monarchie|John Diefenbaker|st 78;f 26/4/2;d inf:2 mot:2 pz:1;n DD:40 CV:1;a 260/60;slots 4
AST dem|Parlamentarische Monarchie|Robert Menzies|st 80;f 18/3/2;d inf:4 pz:1;n DD:14 CV:1;a 130/60;slots 3
NZL dem|Parlamentarische Monarchie|Keith Holyoake|st 82;d inf:1;slots 2
MEX aut|Präsidialrepublik|Adolfo López Mateos|st 62;slots 2
BRA dem|Präsidialrepublik|João Goulart|st 34;f 22/4/3;slots 3
ARG aut|Präsidialrepublik|José María Guido|st 32;slots 2
CHL,URU,COL,VEN,COS dem|Präsidialrepublik||st 56;slots 2
PEU,BOL,ECU,GUA,HON,PAN aut|Präsidialrepublik||st 42;slots 1
NIC,ELS,PAR,DOM aut|Diktatur||st 46;slots 1
HAI aut|Diktatur|François Duvalier|st 40;slots 1
SEN,CIV,MDG,CMR,GAB,COG,CAF,TCD,NER,BFA,BEN,TGO,MWT,UGA,SOM,SLE,LIB,SUD,RWA,BDI aut|Präsidialrepublik||st 42;slots 1
GIN,MLI aut|Volksrepublik||st 44;slots 1
LUX,ISL,CYP,JAM,TTO,WSM dem|||st 72;slots 1
BEN aut|||name Dahomey;adj dahomeisch
BFA aut|||name Obervolta;adj obervoltaisch`),
  factions: [{ n: 'NATO', m: ['USA', 'ENG', 'FRA', 'FRG', 'ITA', 'CAN', 'BEL', 'HOL', 'LUX', 'DEN', 'NOR', 'ISL', 'POR', 'GRE', 'TUR'], color: '#3f6fa3' }, { n: 'Warschauer Pakt', m: ['SOV', 'GDR', 'POL', 'CZE', 'HUN', 'ROM', 'BUL'], color: '#8d3b34' }], wars: [],
  pacts: [['garantie', 'SOV', 'CUB'], ['garantie', 'USA', 'JAP'], ['garantie', 'USA', 'SKO'], ['garantie', 'USA', 'CHI'], ['garantie', 'USA', 'VIS'], ['garantie', 'USA', 'PHI'], ['garantie', 'USA', 'AST'], ['garantie', 'USA', 'NZL'], ['garantie', 'USA', 'IRN'], ['garantie', 'USA', 'SIA'], ['garantie', 'SOV', 'NKO'], ['garantie', 'PRC', 'NKO'], ['garantie', 'SOV', 'PRC'], ['garantie', 'ENG', 'MAL'], ['garantie', 'USA', 'ISR'], ['nap', 'SOV', 'FIN', 9000], ['embargo', 'USA', 'CUB'], ['embargo', 'USA', 'PRC']],
  rel: [['USA', 'SOV', -65], ['USA', 'CUB', -90], ['USA', 'PRC', -75], ['USA', 'ENG', 75], ['USA', 'FRG', 65], ['USA', 'FRA', 45], ['USA', 'JAP', 60], ['SOV', 'CUB', 70], ['SOV', 'PRC', -25], ['SOV', 'FRG', -55], ['FRG', 'GDR', -70], ['FRG', 'FRA', 35], ['PRC', 'CHI', -95], ['PRC', 'IND', -65], ['IND', 'PAK', -60], ['IND', 'SOV', 40], ['ISR', 'EGY', -85], ['ISR', 'SYR', -85], ['ISR', 'JOR', -60], ['SKO', 'NKO', -95], ['VIS', 'VIN', -90], ['GRE', 'TUR', -20], ['EGY', 'SOV', 40], ['EGY', 'SAU', -45], ['SOV', 'YUG', 15], ['INO', 'MAL', -40]],
  picks: ['USA', 'SOV', 'FRG', 'GDR', 'CUB', 'PRC', 'ENG', 'FRA', 'IND', 'ISR', 'YUG', 'VIN'], events: E62,
  notes: 'Westneuguinea wird bereits Indonesien zugerechnet (UN-Übergangsverwaltung ab Oktober 1962). Guerillakriege, Geheimdienste und Stellvertreterkriege sind nur vereinfacht abgebildet; die Zahlen der Atomwaffen sind Spielwerte. ' + NAMES,
};

// ------------------------------------------------------------------ 1990
const E90: EventDef[] = [
  { id: 'wuestensturm', tag: 'USA', from: '1991-01-17', w: 6, when: 'exists IRQ|nowar IRQ|@IRQ holds KWT.kuwait', title: 'Das Ultimatum läuft ab', text: 'Eine halbe Million Soldaten aus 35 Staaten steht am Golf. Der Sicherheitsrat hat Gewalt erlaubt.', news: 'Eine Koalition unter Führung der USA greift den Irak an.', opts: [{ n: 'Kuwait befreien', hist: true, ai: 6, fx: 'war IRQ Zweiter_Golfkrieg|access SAU|div pz 3 SAU.al-hasa|div mot 3 SAU.al-hasa|mod Wüstensturm 120 angriff=.4,tempo=.4,luft=.3|event wuestenruhe USA 42' }, { n: 'Sanktionen fortsetzen', ai: 1, fx: 'embargo IRQ|rel SAU -15|diverge 8' }] },
  { id: 'wuestenruhe', tag: 'USA', call: true, title: 'Der Weg nach Bagdad ist offen', text: 'Das irakische Heer flieht über die „Straße des Todes“. Im Süden erheben sich Schiiten, im Norden Kurden.', news: 'Kuwait ist befreit. Aufstände im Irak werden blutig niedergeschlagen.', opts: [{ n: 'Waffenruhe', hist: true, ai: 6, fx: 'peace IRQ|@IRQ release KUW|relall 5|guar KUW' }, { n: 'Bis Bagdad', ai: 1, fx: 'ws -10|relall -10|diverge 12' }] },
  { id: 'baltikum91', tag: 'SOV', from: '1991-01-13', title: 'Blutsonntag in Wilna', text: 'Singend stellen sich Menschen vor die Panzer am Fernsehturm. Vierzehn sterben.', news: 'In Wilna schießen sowjetische Soldaten auf Demonstranten.', opts: [{ n: 'Gorbatschow distanziert sich', hist: true, ai: 6, fx: 'stab -8|relall -5|core RUS.moskau' }, { n: 'Die baltischen Staaten ziehen lassen', ai: 1, fx: 'release EST|release LAT|release LIT|relall 12|diverge 6' }] },
  { id: 'putsch91', tag: 'SOV', from: '1991-08-19', w: 8, title: 'Schwanensee', text: 'Im Fernsehen läuft Ballett, in Moskau rollen Panzer. Hardliner haben Gorbatschow auf der Krim festgesetzt. Boris Jelzin steigt auf einen Panzer.', news: 'In Moskau scheitert ein Putsch. Die Tage der Sowjetunion sind gezählt.', opts: [{ n: 'Der Putsch bricht zusammen', hist: true, ai: 6, fx: 'stab -20|release EST|release LAT|release LIT|party kommunismus -30|event ende_su SOV 128' }, { n: 'Neuer Unionsvertrag', ai: 1, fx: 'name Union_Souveräner_Staaten|ideo demokratie Föderation Michail_Gorbatschow|stab 5|release EST|release LAT|release LIT|diverge 25' }, { n: 'Die Junta setzt sich durch', ai: 0, fx: 'ideo autoritaer Notstandskomitee|stab -15|relall -25|esk 10|diverge 25' }] },
  { id: 'ende_su', tag: 'SOV', call: true, w: 14, title: 'Die rote Fahne wird eingeholt', text: 'Am Abend des 25. Dezember tritt Gorbatschow zurück. Über dem Kreml weht wieder die weiß-blau-rote Fahne.', news: 'Die Sowjetunion hört auf zu bestehen.', opts: [{ n: 'Auflösung', hist: true, ai: 8, fx: 'release UKR|release BLR|release MOL|release GEO|release ARM|release AZB|release KAZ|release UZB|release TKM|release KGZ|release TJK|ideo demokratie Russische_Föderation Boris_Jelzin|name Russland|leave|unspirit zerfall|unspirit supermacht|unspirit planwirtschaft|spirit transformation|stab 10|tension -15|esk -20' }, { n: 'Die Kernrepubliken zusammenhalten', ai: 1, fx: 'release MOL|release GEO|release ARM|release AZB|stab -15|diverge 20' }] },
  { id: 'jugo91', tag: 'YUG', from: '1991-06-25', w: 8, title: 'Ein Staat zerbricht', text: 'Slowenien und Kroatien erklären sich für unabhängig. In Belgrad setzt Milošević auf ein Großserbien.', news: 'Slowenien und Kroatien verlassen Jugoslawien. Krieg beginnt.', opts: [{ n: 'Die Armee einsetzen', hist: true, ai: 6, fx: 'release SLO|civilwar CRO HRV|@CRO div inf 10|@CRO equip inf 5000|@CRO mod Heimatverteidigung 1800 abwehr=.6,org=.15|stab -15|event bosnien92 YUG 285' }, { n: 'Lose Konföderation', ai: 1, fx: 'release SLO 3|release CRO 3|stab 5|diverge 20' }] },
  { id: 'bosnien92', tag: 'YUG', call: true, sober: true, w: 7, title: 'Bosnien', text: 'Sarajevo wird belagert, fast vier Jahre lang. „Ethnische Säuberungen“ vertreiben Millionen. In Srebrenica werden 1995 über 8.000 Männer und Jungen ermordet, ein Völkermord mitten in Europa.', news: 'In Bosnien beginnt ein Krieg mit Massenmorden und Vertreibungen.', opts: [{ n: 'Der Krieg weitet sich aus', hist: true, ai: 6, fx: 'release NMK|civilwar BOS BIH.sarajevo|@BOS div inf 9|@BOS equip inf 5000|@BOS mod Belagertes_Land 1800 abwehr=.8,org=.2|relall -25|stab -8|@USA embargo YUG|@FRG embargo YUG' }, { n: 'Bosnien friedlich entlassen', ai: 0, fx: 'release NMK|release BOS|relall 12|diverge 15' }] },
  { id: 'dayton', tag: 'USA', from: '1995-11-21', to: '1997-01-01', when: '@YUG anywar|exists BOS', title: 'Dayton', text: 'Auf einem Luftwaffenstützpunkt in Ohio werden die Kriegsparteien an einen Tisch gezwungen.', news: 'Das Abkommen von Dayton beendet den Bosnienkrieg.', opts: [{ n: 'Frieden erzwingen', hist: true, ai: 6, fx: '@YUG peace BOS|@YUG peace CRO|relall 6' }] },
  { id: 'samtene', tag: 'CZE', from: '1993-01-01', title: 'Die samtene Scheidung', text: 'Ohne Volksabstimmung, aber auch ohne einen Schuss trennen sich Tschechen und Slowaken.', news: 'Die Tschechoslowakei teilt sich friedlich.', opts: [{ n: 'Trennung', hist: true, ai: 6, fx: 'release SLK|name Tschechien|rel SLK 40' }, { n: 'Volksabstimmung: gemeinsam weiter', ai: 1, fx: 'stab 4|diverge 8' }] },
  { id: 'maastricht', tag: 'FRG', from: '1992-02-07', w: 4, title: 'Vertrag von Maastricht', text: 'Aus der Gemeinschaft wird die Europäische Union, mit dem Ziel einer gemeinsamen Währung.', news: 'Die Europäische Union wird gegründet.', opts: [{ n: 'Unterzeichnen', hist: true, ai: 6, fx: 'spirit eu|@FRA spirit eu|@ITA spirit eu|@SPR spirit eu|@HOL spirit eu|@BEL spirit eu|@ENG spirit eu|@POR spirit eu|@GRE spirit eu|@IRE spirit eu|@DEN spirit eu|rel FRA 15' }, { n: 'Die D-Mark behalten', ai: 1, fx: 'rel FRA -20|money 3|diverge 10' }] },
  { id: 'mandela', tag: 'SAF', from: '1994-04-27', w: 5, title: 'Die lange Schlange', text: 'Zum ersten Mal wählen alle Südafrikaner. Manche stehen zwölf Stunden an.', news: 'Nelson Mandela wird Präsident Südafrikas. Die Apartheid ist überwunden.', opts: [{ n: 'Nelson Mandela wird Präsident', hist: true, ai: 6, fx: 'ideo demokratie Parlamentarische_Republik Nelson_Mandela|stab 20|relall 30|name Südafrika' }, { n: 'Die Wahl verschieben', ai: 0, fx: 'stab -30|relall -30|diverge 12' }] },
  { id: 'ruanda94', tag: 'RWA', from: '1994-04-07', sober: true, w: 5, title: 'Völkermord in Ruanda', text: 'In hundert Tagen ermorden Milizen, Soldaten und Nachbarn etwa 800.000 Tutsi und gemäßigte Hutu. Die Vereinten Nationen ziehen den Großteil ihrer Truppen ab.', news: 'In Ruanda werden in hundert Tagen Hunderttausende ermordet. Die Welt sieht zu.', opts: [{ n: 'Die Welt schaut weg', hist: true, ai: 6, fx: 'stab -30|relall -20|mod Trauma 3650 rekruten=-.2,fabrik=-.15' }] },
  { id: 'osterweiterung', tag: 'USA', from: '1999-03-12', title: 'NATO-Osterweiterung', text: 'Polen, Tschechien und Ungarn drängen unter den Schutz der Allianz. Moskau protestiert.', news: 'Polen, Tschechien und Ungarn treten der NATO bei.', opts: [{ n: 'Aufnehmen', hist: true, ai: 6, fx: 'faction NATO POL CZE HUN|rel SOV -15' }, { n: 'Neue Sicherheitsordnung mit Russland', ai: 1, fx: 'rel SOV 25|rel POL -25|diverge 12' }] },
];
export const S1990: ScenarioDef = {
  id: '1990', year: 1990, start: '1990-10-03', end: '2010-12-31', title: '1990', sub: 'Das Ende der alten Welt', status: 'grund', tension: 18,
  text: 'Deutschland ist seit heute wieder ein Staat. Die Sowjetunion taumelt, Jugoslawien zerfällt, irakische Panzer stehen in Kuwait. Manche sprechen vom Ende der Geschichte. Du weißt, dass sie weitergeht.',
  points: ['Zerfall der Sowjetunion und Jugoslawiens', 'Golfkrieg, Europäische Union, Ende der Apartheid', 'Eine einzige Supermacht'],
  owners: `${MODERN}
SOV: RUS UKR BLR EST LVA LTU MDA GEO ARM AZE KAZ UZB TKM KGZ TJK
CZE: CZE SVK
YUG: SRB KOS MNE MKD BIH HRV SVN
ENG: GBR GIB IOT BMU FLK HKG
PRC: CHN
POR: PRT MAC
ETH: ETH ERI
ISR: ISR PSX
USA: USA PRI GUM UMI MNP PLW
INO: IDN TLS
SUD: SDN SDS`,
  ctrl: 'IRQ: KWT', cores: LATE_CORES + '\nSOV: RUS UKR BLR GEO ARM AZE KAZ UZB TKM KGZ TJK MDA\nYUG: SRB KOS MNE MKD BIH HRV SVN\nSKO: PRK\nNKO: KOR',
  latent: 'RUS UKR BLR EST LAT LIT MOL GEO ARM AZB KAZ UZB TKM KGZ TJK TCH SLK SLO CRO BOS SER MTN KOS NMK ERI SDS PAL TLS PLW TIB'.split(' '),
  c: cdefs(`USA dem|Präsidialrepublik|George H. W. Bush|st 72;ws 34;f 240/64/26;d inf:4 mar:4 pz:12 mot:15;n CA:46 DD:160 SS:120 CV:15;a 3600/2400;tr 700;nk 400;sp supermacht;slots 7;at mot 2 DEU.rhein-main,pz 2 DEU.franken,inf 1 KOR.seoul;x Der Kalte Krieg ist gewonnen. Führe eine neue Weltordnung, oder genieße die Friedensdividende.
SOV kom|Union der Sozialistischen Sowjetrepubliken|Michail Gorbatschow|st 24;ws 12;f 116/74/14;d mot:52 pz:32 inf:14;n CA:30 DD:130 SS:200 CV:4;a 3400/1800;tr 220;nk 400;sp zerfall planwirtschaft weites-land;slots 5;law wehr:2 handel:3 recht:1 bildung:2 sozial:2;money -.6;pop kommunismus:1;x Glasnost hat die Zungen gelöst, Perestroika die Läden geleert. Kannst du die Union retten, erneuern oder friedlich auflösen?`.replace(';pop kommunismus:1', '') + `
FRG dem|Bundesrepublik|Helmut Kohl|name Deutschland;adj deutsch;st 72;ws 8;f 98/16/7;d mot:9 pz:8;n DD:24 SS:20;a 600/300;tr 180;slots 6;sp einheit eu;law bildung:2 sozial:3;x Vereint, souverän, vom Glück überwältigt. Nun beginnt die mühsame Arbeit: blühende Landschaften, neue Nachbarn, neue Verantwortung.
FRA dem|Fünfte Republik|François Mitterrand|st 66;f 60/18/8;d mot:7 pz:5 geb:1;n CA:2 DD:36 SS:16 CV:2;a 480/260;nk 40;slots 6
ENG dem|Parlamentarische Monarchie|Margaret Thatcher|st 58;f 56/16/9;d mot:5 pz:4;n DD:48 SS:30 CV:3;a 480/300;nk 40;slots 6;tr 360;at pz 2 DEU.westfalen
ITA dem|Republik|Giulio Andreotti|st 52;f 56/9/7;d mot:5 pz:3 geb:3;n CA:2 DD:32 SS:10;a 360/160;slots 5
SPR,POR,GRE,BEL,HOL,DEN,IRE,LUX dem|||st 72;slots 3
SPR dem|Parlamentarische Monarchie|Felipe González|name Spanien;d mot:3 pz:2 inf:2;slots 4
SWE,SUI,AUT,FIN,NOR,ISL dem|||st 82;slots 4
POL dem|Dritte Republik|Tadeusz Mazowiecki|name Polen;st 46;f 20/7/3;d mot:5 pz:4;sp transformation;slots 3
CZE dem|Föderative Republik|Václav Havel|name Tschechoslowakei;st 56;f 14/6/0;d mot:4 pz:3;sp transformation;slots 3
HUN dem|Republik|József Antall|st 54;d mot:3 pz:1;sp transformation;slots 3
ROM dem|Republik|Ion Iliescu|st 30;f 11/5/2;d inf:6 mot:3 pz:2;sp transformation;slots 2
BUL dem|Republik|Schelju Schelew|st 40;d inf:4 mot:2 pz:2;sp transformation;slots 2
YUG kom|Föderative Volksrepublik|Ante Marković|st 14;f 12/7/1;ws 30;d inf:10 mot:4 pz:4;sp vielvoelker zerfall;slots 3;x Slowenen und Kroaten wollen gehen, Milošević schürt Hass. Verhindere die Katastrophe, wenn du kannst.
ALB kom|Volksrepublik|Ramiz Alia|st 22;d inf:4
TUR dem|Republik|Turgut Özal|st 52;f 22/8/3;d inf:14 pz:4 mot:3;a 300/160;slots 3
CYP,MTA dem|||st 66;slots 1
PRC kom|Volksrepublik|Deng Xiaoping|st 54;ws 20;f 86/40/12;d inf:70 mot:8 pz:10 gar:4;n DD:52 SS:90;a 2400/700;nk 24;slots 5;law wehr:2 handel:1 recht:2 bildung:2;x Ein Jahr nach dem Massaker vom Tian’anmen-Platz: wirtschaftliche Öffnung ja, politische Freiheit nein. Der Aufstieg beginnt.
CHI dem|Republik im Übergang|Lee Teng-hui|name Republik China (Taiwan);cap TWN.taipeh;st 68;ws 34;d inf:10 mot:2 pz:2;n DD:30 SS:4;a 360/60;slots 4
JAP dem|Konstitutionelle Monarchie|Toshiki Kaifu|st 74;ws 4;f 130/8/18;d inf:5 mot:3 pz:1;n DD:58 SS:15;a 330/40;tr 400;slots 7;sp wirtschaftswunder;x Zweitgrößte Volkswirtschaft der Erde. An der Börse platzt gerade die Blase.
SKO dem|Präsidialrepublik|Roh Tae-woo|st 58;ws 38;f 26/9/9;d inf:14 mot:4 pz:3;n DD:30;a 420/80;slots 5
NKO kom|Volksrepublik|Kim Il-sung|st 72;ws 60;f 5/8/1;d inf:26 pz:4;a 420/120;slots 2
VIN kom|Sozialistische Republik|Võ Văn Kiệt|name Vietnam;st 60;d inf:24 pz:1;slots 2
LAO kom|Volksrepublik||d inf:3
KHM kom|Volksrepublik|Hun Sen|st 22;d inf:5
SIA dem|Konstitutionelle Monarchie|Chatichai Choonhavan|name Thailand;adj thailändisch;d inf:8 pz:1;slots 3
BRM aut|Militärregierung|Saw Maung|name Myanmar;adj myanmarisch;st 24;d inf:12
MAL,SGP dem|||st 74;slots 3
INO aut|Präsidialdiktatur|Suharto|st 58;d inf:14;slots 3
PHI dem|Präsidialrepublik|Corazon Aquino|st 40;d inf:5;slots 2
IND dem|Parlamentarische Republik|V. P. Singh|st 46;f 58/16/6;d inf:26 pz:4 geb:4;n DD:28 SS:16 CV:2;a 560/220;nk 1;slots 4
PAK dem|Parlamentarische Republik|Ghulam Mustafa Jatoi|st 40;d inf:16 pz:3;a 280/100;slots 3
BGD aut|Präsidialdiktatur|H. M. Ershad|st 30;d inf:5
AFG kom|Republik|Mohammed Nadschibullah|st 8;ws 40;d inf:7
IRN aut|Islamische Republik|Ali Akbar Haschemi Rafsandschani|st 54;ws 34;d inf:22 pz:3;sp rohstoffstaat ausgeblutet;slots 3
IRQ aut|Diktatur|Saddam Hussein|st 46;ws 44;f 7/7/0;d inf:32 mot:3 pz:7;a 320/140;slots 2;sp rohstoffstaat;q .7;x Kuwait ist besetzt, die Welt empört. Ziehst du ab, oder führst du „die Mutter aller Schlachten“?
KUW mon|Exilregierung|Dschabir al-Ahmad as-Sabah|st 60;d gar:0;sp rohstoffstaat
SAU mon|Königreich|Fahd ibn Abd al-Aziz|d inf:4 pz:2 mot:1;a 200/60;sp rohstoffstaat;slots 3
UAE,QAT,BAH,OMA,BRN mon|||st 74;sp rohstoffstaat;slots 2
SYR aut|Diktatur|Hafiz al-Assad|d inf:10 pz:5;slots 2
LBN dem|Republik|Elias Hrawi|st 14
JOR mon|Königreich|Hussein I.|d inf:3 pz:1;slots 2
ISR dem|Parlamentarische Republik|Jitzchak Schamir|st 56;ws 56;f 11/6/1;d inf:5 mot:5 pz:5;a 420/160;nk 20;exp .35;slots 5
EGY aut|Präsidialrepublik|Hosni Mubarak|d inf:10 mot:4 pz:4;a 320/110;slots 3
LBA aut|Dschamahirija|Muammar al-Gaddafi|d inf:4 pz:2;sp rohstoffstaat;slots 2
ALG aut|Republik|Chadli Bendjedid|st 28;d inf:6 pz:2;slots 2
MAR mon|Königreich|Hassan II.|d inf:8 pz:1;slots 2
SAF aut|Republik im Übergang|Frederik Willem de Klerk|st 28;f 24/7/1;d inf:4 mot:3;a 150/60;slots 4;x Nelson Mandela ist frei. Zwischen Bürgerkrieg und Versöhnung liegt ein schmaler Weg.
ETH kom|Volksrepublik|Mengistu Haile Mariam|st 10;d inf:14 pz:1
ANG,MOZ kom|Volksrepublik||st 16;d inf:6
COD aut|Diktatur|Mobutu Sese Seko|name Zaire;st 20;d inf:4
NGA aut|Militärregierung|Ibrahim Babangida|st 38;d inf:5;slots 2
SOM aut|Diktatur|Siad Barre|st 5
RWA aut|Einparteienstaat|Juvénal Habyarimana|st 18;d inf:2
CUB kom|Sozialistische Republik|Fidel Castro|st 58;d inf:12 mot:1 pz:1;slots 2
MEX dem|Präsidialrepublik|Carlos Salinas de Gortari|st 56;slots 3
BRA dem|Präsidialrepublik|Fernando Collor|st 44;f 52/8/5;slots 4
ARG dem|Präsidialrepublik|Carlos Menem|st 48;slots 3
CHL dem|Präsidialrepublik|Patricio Aylwin|st 66;slots 2
CAN dem|Parlamentarische Monarchie|Brian Mulroney|st 70;f 44/5/3;d mot:3;n DD:22 SS:3;a 160/40;slots 5
AST dem|Parlamentarische Monarchie|Bob Hawke|st 78;f 30/4/2;d inf:3 mot:1;slots 4
NZL dem|Parlamentarische Monarchie|Jim Bolger|st 82;slots 2
MGL dem|Republik im Übergang||st 44;d inf:2
LKA dem|Präsidialrepublik|Ranasinghe Premadasa|name Sri Lanka;adj sri-lankisch;st 24;d inf:3
ZIM aut|Präsidialrepublik|Robert Mugabe|name Simbabwe;adj simbabwisch;st 40;d inf:2
SWZ mon|||name Swasiland`),
  factions: [{ n: 'NATO', m: ['USA', 'ENG', 'FRA', 'FRG', 'ITA', 'CAN', 'SPR', 'BEL', 'HOL', 'LUX', 'DEN', 'NOR', 'ISL', 'POR', 'GRE', 'TUR'], color: '#3f6fa3' }], wars: [{ n: 'Überfall auf Kuwait', att: ['IRQ'], def: ['KUW'] }],
  pacts: [['garantie', 'USA', 'SAU'], ['garantie', 'USA', 'JAP'], ['garantie', 'USA', 'SKO'], ['garantie', 'USA', 'ISR'], ['garantie', 'USA', 'CHI'], ['garantie', 'USA', 'AST'], ['garantie', 'USA', 'PHI'], ['garantie', 'PRC', 'NKO'], ['garantie', 'SOV', 'CUB'], ['embargo', 'USA', 'CUB'], ['embargo', 'USA', 'IRQ']],
  rel: [['USA', 'SOV', 20], ['USA', 'IRQ', -80], ['USA', 'ENG', 75], ['USA', 'FRG', 70], ['FRG', 'SOV', 45], ['FRG', 'FRA', 70], ['FRG', 'POL', 35], ['PRC', 'USA', 5], ['PRC', 'CHI', -45], ['IND', 'PAK', -60], ['ISR', 'SYR', -80], ['ISR', 'IRQ', -90], ['ISR', 'EGY', 20], ['IRN', 'IRQ', -70], ['IRN', 'USA', -80], ['SKO', 'NKO', -80], ['CUB', 'USA', -80], ['GRE', 'TUR', -40], ['SAU', 'IRQ', -80]],
  picks: ['FRG', 'USA', 'SOV', 'YUG', 'PRC', 'JAP', 'FRA', 'ENG', 'IRQ', 'SAF', 'IND', 'POL'], events: E90,
  notes: 'Westjordanland und Gaza stehen 1990 unter israelischer Besatzung; die Karte zeigt tatsächliche Kontrolle, keine völkerrechtliche Anerkennung. Der irakische Überfall auf Kuwait ist als laufender Krieg abgebildet. ' + NAMES,
};

// ------------------------------------------------------------------ 2027 (fiktiv)
const E27: EventDef[] = [
  { id: 'ki27', mtth: 500, when: 'after 2027-06-01', title: 'Die denkende Maschine', text: 'Ein Labor stellt ein System vor, das ganze Berufsfelder übernehmen könnte. Aktienkurse steigen, Gewerkschaften mobilisieren. (Fiktives Ereignis)', opts: [{ n: 'Schnell einführen', hist: true, ai: 3, fx: 'stab -6|mod KI-Boom 1500 forschung=.12,fabrik=.05' }, { n: 'Regeln und Umschulungen zuerst', ai: 3, fx: 'stab 3|money -3|mod Behutsamer_Wandel 1500 forschung=.05,stab=2' }, { n: 'Verbieten', ai: 1, fx: 'stab 2|mod Technikstopp 1500 forschung=-.08' }] },
  { id: 'hitze27', mtth: 700, title: 'Sommer der Rekorde', text: 'Wochenlange Hitze, brennende Wälder, leere Talsperren. Die Kosten gehen in die Milliarden. (Fiktives Ereignis)', opts: [{ n: 'Katastrophenhilfe', hist: true, ai: 4, fx: 'money -3|stab 1' }, { n: 'Großes Klimaprogramm', ai: 2, fx: 'money -6|stab 4|relall 3|mod Klimaumbau 1800 nahrung=.05,bau=.08' }, { n: 'Die Bürger müssen selbst vorsorgen', ai: 1, fx: 'stab -6' }] },
  { id: 'cyber27', mtth: 800, title: 'Dunkle Stunden', text: 'Ein Angriff auf Leitstellen legt das Stromnetz in mehreren Regionen lahm. Die Urheber bleiben im Dunkeln. (Fiktives Ereignis)', opts: [{ n: 'Netze härten', hist: true, ai: 4, fx: 'money -3|mod Gehärtete_Netze 1500 stab=2' }, { n: 'Vergeltung im Netz', ai: 1, fx: 'tension 3|esk 2|ws 4' }] },
  { id: 'eu_reform', tag: 'FRG', from: '2028-05-09', title: 'Eine Verfassung für Europa', text: 'Mehrere Regierungen schlagen vor, Außen- und Verteidigungspolitik zusammenzulegen. (Fiktives Ereignis)', news: 'Europa diskutiert über eine gemeinsame Armee.', opts: [{ n: 'Gemeinsame Verteidigung', ai: 3, fx: 'rel FRA 15|rel POL 10|relall 5 demokratie|mod Europäische_Rüstung 2500 ruestung=.12,org=.05|stab -3' }, { n: 'Kleine Schritte', hist: true, ai: 4, fx: 'stab 2|pp 30' }, { n: 'Zurück zu den Nationalstaaten', ai: 1, fx: 'unspirit eu|rel FRA -25|stab -5' }] },
  { id: 'meerenge', tag: 'PRC', from: '2029-04-01', w: 6, when: 'exists CHI|nowar CHI', title: 'Manöver in der Meerenge', text: 'Hunderte Schiffe üben die Abriegelung einer Insel. Die Welt hält den Atem an. (Fiktives Ereignis)', news: 'In der Taiwanstraße wächst die Kriegsgefahr.', opts: [{ n: 'Manöver beenden, Gespräche anbieten', hist: true, ai: 6, fx: 'tension -4|rel CHI 15|rel USA 10' }, { n: 'Druck aufrechterhalten', ai: 3, fx: 'tension 8|esk 5|rel USA -15|rel JAP -15' }, { n: 'Den Kriegsfall vorbereiten', ai: 0, fx: 'goal CHI|tension 15|esk 12' }] },
  { id: 'friedensgipfel', tag: 'UKR', from: '2027-09-01', title: 'Gipfel im Winterpalast der Neutralen', text: 'In Genf wird über eine dauerhafte Friedensordnung verhandelt. Sicherheitsgarantien, Gefangene, Wiederaufbau, besetzte Gebiete: Alles liegt auf dem Tisch. (Fiktives Ereignis)', news: 'In Genf beginnen Friedensgespräche zwischen der Ukraine und Russland.', opts: [{ n: 'Garantien der europäischen Partner', hist: true, ai: 5, fx: '@FRG guar UKR|@FRA guar UKR|@ENG guar UKR|@POL guar UKR|nap RUS 3650|stab 6|tension -5' }, { n: 'Ohne Rückgabe kein Vertrag', ai: 2, fx: 'ws 10|rel RUS -10|tension 3' }] },
];
export const S2027: ScenarioDef = {
  id: '2027', year: 2027, start: '2027-01-01', end: '2060-12-31', title: '2027', sub: 'Fiktive Zukunft', status: 'grund', tension: 30,
  fict: 'Dieses Szenario ist eine frei erfundene Simulation und keine Vorhersage. Alle Staats- und Regierungschefs tragen erfundene Namen, alle Ereignisse sind Fiktion. Truppen- und Wirtschaftszahlen sind Spielwerte.',
  text: 'Eine erfundene nahe Zukunft: Mehrere Machtzentren ringen um Einfluss, Lieferketten und Rohstoffe. Künstliche Intelligenz verändert die Arbeit, das Klima die Landkarte der Ernten. Wohin die Reise geht, entscheidest du.',
  points: ['Ausdrücklich fiktiv, ohne reale Personen', 'Multipolare Welt mit Atomwaffen und Lieferketten', 'Technik, Klima und Demografie als Spielfelder'],
  owners: MODERN + '\nMAR: MAR', ctrl: 'RUS: RUS.krim UKR.luhansk UKR.stalino', cores: LATE_CORES + '\nSKO: PRK\nNKO: KOR\nPRC: TWN\nPAL: PSX',
  latent: 'TIB KUR'.split(' ').filter(t => t !== 'KUR'),
  c: cdefs(`USA dem|Präsidialrepublik||st 52;ws 22;f 200/50/20;d inf:4 mar:3 pz:9 mot:13;n CA:14 DD:78 SS:66 CV:11;a 2300/1300;tr 420;nk 300;sp supermacht digital;slots 7;x Noch immer die stärkste Militärmacht, im Inneren tief gespalten.
PRC kom|Volksrepublik||st 66;ws 32;f 330/90/60;d inf:30 mot:28 pz:16 mar:4;n CA:10 DD:110 SS:64 CV:3;a 2200/900;tr 620;nk 90;sp digital alterung;slots 7;law wehr:2 recht:2 handel:1 bildung:2;x Werkbank und Labor der Welt. Die Bevölkerung altert, der Ehrgeiz wächst.
FRG dem|Bundesrepublik||name Deutschland;adj deutsch;st 60;ws 18;f 92/14/6;d mot:6 pz:5;n DD:12 SS:6;a 230/90;tr 170;sp eu alterung;slots 6;law bildung:2 sozial:3;x Exportland im Umbruch: Industrie, Rente, Verteidigung. Alles muss sich ändern, damit es bleibt, wie es ist.
FRA dem|Fünfte Republik||st 48;f 58/18/7;d mot:5 pz:3 geb:1;n DD:20 SS:10 CV:1;a 260/120;nk 40;sp eu;slots 6
ENG dem|Parlamentarische Monarchie||st 54;f 56/14/7;d mot:4 pz:2;n DD:18 SS:10 CV:2;a 220/90;nk 36;sp digital;slots 6
ITA dem|Republik||st 50;f 48/9/6;d mot:4 pz:2 geb:3;n DD:18 SS:8 CV:2;a 220/80;sp eu alterung;slots 5
SPR dem|Parlamentarische Monarchie||name Spanien;adj spanisch;st 54;d mot:4 pz:2;n DD:12 SS:3;a 170/40;sp eu;slots 4
POL dem|Republik||name Polen;st 58;ws 42;f 30/9/1;d mot:5 pz:7 inf:2;a 160/60;sp eu;slots 4;x Aus dem Hinterhof wurde die stärkste Landarmee Mitteleuropas.
HOL,BEL,LUX,DEN,SWE,FIN,AUT,IRE,POR,GRE,TCH,SLK,HUN,SLO,CRO,ROM,BUL,EST,LAT,LIT,CYP,MTA dem|||st 62;sp eu;slots 3
FIN dem|Republik||st 76;ws 46;d inf:12 mot:2 pz:1;sp eu;slots 4
SWE dem|Parlamentarische Monarchie||st 72;d mot:4 pz:1;n DD:8 SS:5;a 110/20;sp eu;slots 5
NOR,SUI,ISL dem|||st 80;slots 4
SER,MTN,BOS,NMK,KOS,ALB,MOL,GEO,ARM dem|||st 44;slots 2
RUS aut|Präsidialrepublik||name Russland;adj russisch;st 50;ws 40;f 62/52/9;d inf:26 mot:30 pz:14 gar:6;n CA:6 DD:44 SS:56 CV:1;a 1300/800;tr 90;nk 300;sp weites-land rohstoffstaat;slots 5;law wehr:3 wirt:2 recht:2;exp .4;money -.2
UKR dem|Republik||st 56;ws 84;f 9/14/0;d inf:28 mot:8 pz:5 gar:4;a 110/60;slots 4;exp .55;law wehr:4 wirt:2;sp ausgeblutet verteidigungskrieg;money -.4;x Eine Waffenruhe hält, brüchig wie Glas. Wiederaufbau, Bündnisse, besetzte Gebiete: Nichts ist entschieden.
BLR aut|Präsidialrepublik||over RUS:3;st 46;d mot:3 pz:1;slots 2
TUR aut|Präsidialrepublik||st 48;ws 36;f 38/14/6;d inf:12 mot:6 pz:5;n DD:26 SS:12;a 260/90;slots 5
JAP dem|Konstitutionelle Monarchie||st 72;ws 14;f 96/9/16;d inf:5 mot:4 pz:1;n DD:50 SS:22 CV:2;a 330/60;tr 360;sp alterung digital;slots 6
SKO dem|Präsidialrepublik||name Südkorea;st 54;ws 32;f 46/18/16;d inf:12 mot:8 pz:5;n DD:30 SS:20;a 420/90;sp alterung digital;slots 6
NKO kom|Volksrepublik||st 74;ws 60;f 4/9/1;d inf:28 pz:4;a 300/80;nk 14;slots 2
CHI dem|Präsidialrepublik||name Republik China (Taiwan);adj taiwanisch;cap TWN.taipeh;st 66;ws 48;f 26/7/3;d inf:10 mot:3 pz:2;n DD:28 SS:4;a 320/50;sp digital;slots 6
IND dem|Parlamentarische Republik||st 58;ws 34;f 120/30/10;d inf:30 pz:6 mot:4 geb:5;n DD:36 SS:18 CV:2;a 560/220;nk 34;sp digital;slots 6;x Bevölkerungsreichstes Land der Erde, umworben von allen Blöcken.
PAK aut|Parlamentarische Republik||st 32;ws 42;d inf:18 pz:4;a 300/90;nk 34;slots 3
BGD,LKA,NEP,BHU,MDV dem|||st 42;slots 2
LKA dem|||name Sri Lanka;adj sri-lankisch
ZIM aut|||name Simbabwe;adj simbabwisch
INO dem|Präsidialrepublik||st 60;f 56/8/6;d inf:14 mot:1;slots 4
VIN kom|Sozialistische Republik||name Vietnam;st 68;d inf:20 pz:2;slots 3
SIA dem|Konstitutionelle Monarchie||name Thailand;adj thailändisch;d inf:8 pz:1;slots 3
BRM aut|Militärregierung||name Myanmar;adj myanmarisch;st 10;d inf:12;slots 1
LAO,KHM kom|||st 54;slots 1
KHM mon|Königreich||st 54;slots 1
MAL,PHI,SGP dem|||st 60;slots 4
AST dem|Parlamentarische Monarchie||st 74;f 34/5/3;d inf:3 mot:2;n DD:11 SS:6;a 130/40;slots 5
NZL dem|Parlamentarische Monarchie||st 80;slots 3
CAN dem|Parlamentarische Monarchie||st 66;f 42/5/3;d mot:3;n DD:12 SS:4;a 100/30;slots 5
IRN aut|Islamische Republik||st 28;ws 36;d inf:20 pz:3 mot:2;a 200/80;sp rohstoffstaat;slots 3
IRQ dem|Föderale Republik||st 28;d inf:8;sp rohstoffstaat;slots 2
SYR aut|Übergangsregierung||st 20;d inf:5;slots 1
ISR dem|Parlamentarische Republik||st 42;ws 58;f 16/9/1;d inf:5 mot:6 pz:5;a 320/130;nk 20;exp .45;sp digital;slots 6
PAL aut|Autonomiebehörde||name Palästina;over ISR:1;st 12;d gar:1;slots 1
LBN,JOR dem|||st 30;slots 1
SAU mon|Königreich||st 66;f 34/7/2;d inf:4 mot:3 pz:2;a 260/80;sp rohstoffstaat;slots 5
UAE,QAT,KUW,BAH,OMA,BRN mon|||st 76;sp rohstoffstaat;slots 4
YEM aut|Geteilte Republik||st 6;d inf:8;slots 1
EGY aut|Präsidialrepublik||st 46;d inf:12 mot:4 pz:5;a 260/90;slots 3
LBA,SUD,SOM,MLI,BFA,NER,CAF,SDS aut|||st 12;slots 1
ALG,TUN aut|||st 44;slots 2
MAR mon|Königreich||st 60;d inf:7 pz:2;slots 3
ETH aut|Föderale Republik||st 26;d inf:12;slots 2
NGA dem|Bundesrepublik||st 36;f 24/4/1;d inf:7;slots 3
SAF dem|Parlamentarische Republik||name Südafrika;st 46;d inf:3 mot:1;slots 4
KEN,GHA,SEN,BWA,NAM,CIV,TZA,ZMB dem|||st 56;slots 2
RWA,UGA,COD,ANG,MOZ,CMR,TCD,ERI,BDI,GAB,COG aut|||st 38;slots 1
KAZ,UZB,AZB,TKM,TJK,KGZ aut|||st 56;slots 2
AFG aut|Islamisches Emirat||st 34;d inf:7;slots 1
CUB kom|Sozialistische Republik||st 32;slots 1
VEN aut|Präsidialrepublik||st 24;sp rohstoffstaat;slots 1
MEX dem|Präsidialrepublik||st 48;f 62/6/3;slots 4
BRA dem|Präsidialrepublik||st 50;f 74/12/6;slots 5
ARG,CHL,URU,COL,PEU,COS,PAN,ECU,PAR,DOM dem|||st 52;slots 3
NIC,ELS aut|||st 48;slots 1`),
  factions: [{ n: 'Nordatlantikpakt', m: ['USA', 'ENG', 'FRA', 'FRG', 'ITA', 'CAN', 'SPR', 'POL', 'TUR', 'BEL', 'HOL', 'LUX', 'DEN', 'NOR', 'ISL', 'POR', 'GRE', 'TCH', 'SLK', 'HUN', 'ROM', 'BUL', 'SLO', 'CRO', 'ALB', 'MTN', 'NMK', 'EST', 'LAT', 'LIT', 'FIN', 'SWE'], color: '#3f6fa3' }], wars: [],
  pacts: [['garantie', 'USA', 'JAP'], ['garantie', 'USA', 'SKO'], ['garantie', 'USA', 'AST'], ['garantie', 'USA', 'PHI'], ['garantie', 'USA', 'CHI'], ['garantie', 'USA', 'ISR'], ['garantie', 'PRC', 'NKO'], ['garantie', 'RUS', 'NKO'], ['garantie', 'RUS', 'BLR'], ['nap', 'RUS', 'UKR', 400], ['garantie', 'ENG', 'UKR', 800], ['embargo', 'USA', 'RUS'], ['embargo', 'FRG', 'RUS'], ['embargo', 'FRA', 'RUS'], ['embargo', 'USA', 'IRN'], ['embargo', 'USA', 'CUB']],
  rel: [['USA', 'PRC', -40], ['USA', 'RUS', -40], ['USA', 'ENG', 55], ['FRG', 'FRA', 65], ['FRG', 'POL', 40], ['FRG', 'RUS', -65], ['FRG', 'UKR', 55], ['POL', 'RUS', -80], ['POL', 'UKR', 40], ['RUS', 'UKR', -100], ['RUS', 'PRC', 45], ['PRC', 'CHI', -65], ['PRC', 'JAP', -40], ['PRC', 'IND', -30], ['IND', 'PAK', -70], ['IND', 'RUS', 30], ['ISR', 'IRN', -95], ['SAU', 'IRN', -30], ['SKO', 'NKO', -75], ['JAP', 'USA', 60], ['SER', 'KOS', -80], ['ARM', 'AZB', -40], ['GRE', 'TUR', -15], ['SKO', 'JAP', 25]],
  picks: ['FRG', 'USA', 'PRC', 'IND', 'FRA', 'ENG', 'POL', 'UKR', 'JAP', 'BRA', 'TUR', 'INO', 'NGA'], events: E27,
  notes: 'Fiktion. Die Karte zeigt eine angenommene tatsächliche Kontrolle und ausdrücklich keine Anerkennung von Gebietsansprüchen: Krim, Luhansk und Donezk erscheinen als russisch kontrolliert, bleiben aber Kerngebiet der Ukraine. Westsahara wird als marokkanisch kontrolliert gezeigt, Taiwan als eigener Akteur. Tatsächliche Verhältnisse können abweichen.',
};
