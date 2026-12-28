/**
 * Staatenregister: Kürzel | Name | Adjektivstamm | Kartenfarbe | Hauptstadtprovinz | Flagge (eigene Kurzsprache, siehe ui/flag.ts) | Kerngebiete
 * Szenarien überschreiben Namen, Flaggen, Regierungen und Kerngebiete nach Bedarf.
 * Farben in Flaggen: k schwarz, w weiß, r rot, b blau, g grün, y gelb, l hellblau, o orange, n dunkelblau, m weinrot, e grau, c türkis
 */
import type { Tag } from '../engine/types';
export interface CReg { tag: Tag; name: string; adj: string; color: string; cap: string; flag: string; core: string }
const T = `
GER|Deutsches Reich|deutsch|#6a7472|DEU.berlin-mitte|h k w r|DEU POL.stettin POL.hinterpommern POL.neumark POL.breslau POL.oppeln POL.allenstein RUS.koenigsberg
PRE|Preußen|preußisch|#5d7487|DEU.berlin-mitte|h k*1 w*4 k*1+a k|DEU.brandenburg DEU.niederlausitz DEU.berlin-west DEU.berlin-mitte DEU.vorpommern DEU.magdeburg DEU.halle DEU.rheinland DEU.ruhrgebiet DEU.westfalen DEU.koblenz-trier DEU.saargebiet POL.stettin POL.hinterpommern POL.neumark POL.breslau POL.oppeln POL.allenstein POL.danzig POL.kattowitz LTU.memelland RUS.koenigsberg
BAY|Bayern|bayerisch|#7fa3c0|DEU.oberbayern|h w l|DEU.oberbayern DEU.bayerisch-schwaben DEU.franken DEU.unterfranken DEU.ostbayern DEU.pfalz
SAC|Sachsen|sächsisch|#7c9a72|DEU.dresden|h w g|DEU.dresden DEU.leipzig
WUE|Württemberg|württembergisch|#a07c5d|DEU.wuerttemberg|h k r|DEU.wuerttemberg DEU.oberschwaben
HAN|Hannover|hannoversch|#c2a45c|DEU.hannover|h y w|DEU.hannover DEU.braunschweig
BAD|Baden|badisch|#c08f4e|DEU.nordbaden|h y r y|DEU.nordbaden DEU.suedbaden
HES|Hessische Staaten|hessisch|#a66f62|DEU.rhein-main|h r w r|DEU.kurhessen DEU.rhein-main
MEK|Mecklenburg|mecklenburgisch|#8c93b0|DEU.mecklenburg|h b w r|DEU.mecklenburg
THU|Thüringische Staaten|thüringisch|#94a08a|DEU.thueringen|h w r|DEU.thueringen
OLB|Oldenburg und Hansestädte|hanseatisch|#a78396|DEU.oldenburg-bremen|h w r w|DEU.oldenburg-bremen DEU.bremen DEU.hamburg
FRG|Bundesrepublik Deutschland|deutsch|#74807c|DEU.koblenz-trier|h k r y|DEU
GDR|Deutsche Demokratische Republik|ostdeutsch|#a86a58|DEU.berlin-mitte|h k r y+a y|DEU.brandenburg DEU.niederlausitz DEU.berlin-mitte DEU.mecklenburg DEU.vorpommern DEU.magdeburg DEU.halle DEU.leipzig DEU.dresden DEU.thueringen
AUS|Kaisertum Österreich|österreichisch|#c9b98a|AUT.wien|h k y+a k|AUT CZE HRV SVN HUN SVK ITA.trentino ITA.suedtirol ITA.triest
AUT|Österreich|österreichisch|#cfc4a4|AUT.wien|h r w r|AUT
HUN|Ungarn|ungarisch|#8b6f5a|HUN.budapest|h r w g|HUN SVK.kaschau SVK.pressburg ROU.klausenburg ROU.grosswardein ROU.szeklerland UKR.karpatenukraine SRB.wojwodina
CZE|Tschechoslowakei|tschechoslowakisch|#7b8fb3|CZE.prag|h w r+t b|CZE SVK
TCH|Tschechien|tschechisch|#7b8fb3|CZE.prag|h w r+t b|CZE
SLK|Slowakei|slowakisch|#8fa0a8|SVK.pressburg|h w b r+a w .33|SVK
POL|Polen|polnisch|#c2766f|POL.warschau|h w r|POL.warschau POL.masowien POL.bialystok POL.lodz POL.kielce POL.lublin POL.krakau POL.przemysl POL.tschenstochau POL.posen POL.kalisch POL.bromberg POL.pomerellen POL.kattowitz LTU.wilna BLR.grodno BLR.nowogrodek BLR.brest-litowsk UKR.lemberg UKR.tarnopol UKR.stanislau UKR.luzk UKR.rowno
DZG|Freie Stadt Danzig|Danziger|#9a5a5a|POL.danzig|p r+x w .1 .33|POL.danzig
LIT|Litauen|litauisch|#b9a24a|LTU.kaunas|h y g r|LTU
LAT|Lettland|lettisch|#8a4a4f|LVA.riga|h m*2 w m*2|LVA
EST|Estland|estnisch|#5f8fb5|EST.reval|h b k w|EST
SUI|Schweiz|schweizerisch|#a8534b|CHE.bern|p r+x w .2|CHE
BEL|Belgien|belgisch|#c0a23f|BEL.brabant|v k y r|BEL
HOL|Niederlande|niederländisch|#cf8a45|NLD.holland|h r w b|NLD.holland NLD.groningen NLD.gelderland NLD.nordbrabant
LUX|Luxemburg|luxemburgisch|#8fb6c9|LUX.luxemburg|h r w l|LUX
DEN|Dänemark|dänisch|#b36a5e|DNK.seeland|p r+n w|DNK FRO GRL
NOR|Norwegen|norwegisch|#6f8a9f|NOR.oslo|p r+n w b|NOR
SWE|Schweden|schwedisch|#5b86a8|SWE.stockholm|p b+n y|SWE
FIN|Finnland|finnisch|#c4cfd6|FIN.helsinki|p w+n b|FIN RUS.viborg RUS.ladoga-karelien RUS.petsamo
ISL|Island|isländisch|#8aa6b8|ISL.island|p b+n w r|ISL
ENG|Vereinigtes Königreich|britisch|#b4585a|GBR.london|j|GBR
IRE|Irland|irisch|#6b9a63|IRL.dublin|v g w o|IRL
FRA|Frankreich|französisch|#4f77ad|FRA.paris|v b w r|FRA.paris FRA.artois FRA.picardie FRA.champagne FRA.nancy FRA.lothringen FRA.elsass FRA.freigrafschaft FRA.burgund FRA.normandie FRA.bretagne FRA.loire-muendung FRA.orleans FRA.poitou FRA.aquitanien FRA.auvergne FRA.lyon FRA.savoyen FRA.nizza FRA.provence FRA.toulouse FRA.languedoc FRA.korsika
SPR|Spanien|spanisch|#c9a040|ESP.madrid|h r y*2 r|ESP
SPN|Nationalspanien|nationalspanisch|#a58a5a|ESP.altkastilien|h r y*2 r+a k|ESP
POR|Portugal|portugiesisch|#5f8a5c|PRT.lissabon|v g*2 r*3+d y .18 .4|PRT
ITA|Italien|italienisch|#7a9a5e|ITA.latium|v g w r|ITA
SAR|Sardinien-Piemont|sardinisch|#5f8fa8|ITA.piemont|v g w r+a r|ITA.piemont ITA.ligurien ITA.sardinien
PAP|Kirchenstaat|päpstlich|#cdbf82|ITA.latium|v y w|ITA.latium ITA.marken-umbrien ITA.romagna
SIC|Beide Sizilien|neapolitanisch|#a87f86|ITA.kampanien|p w+a y|ITA.kampanien ITA.abruzzen ITA.apulien ITA.kalabrien ITA.palermo ITA.catania
TOS|Toskana|toskanisch|#b08c6a|ITA.toskana|h r w r|ITA.toskana
MOD|Modena und Parma|modenesisch|#9f9a78|ITA.emilia|h b w|ITA.emilia
ALB|Albanien|albanisch|#8a4238|ALB.tirana|p r+a k|ALB
GRE|Griechenland|griechisch|#7fa8c9|GRC.athen|h b w b w b w b+c b+x w .08 .19 .28|GRC
YUG|Jugoslawien|jugoslawisch|#8a7fa8|SRB.belgrad|h b w r|SRB KOS MNE MKD BIH HRV SVN
SER|Serbien|serbisch|#a07a86|SRB.belgrad|h r b w|SRB
MTN|Montenegro|montenegrinisch|#9b8f6f|MNE.montenegro|p r+a y|MNE
CRO|Kroatien|kroatisch|#7a8ec0|HRV.agram|h r w b+a r|HRV
SLO|Slowenien|slowenisch|#8fb0a0|SVN.laibach|h w b r+a w .25|SVN
BOS|Bosnien und Herzegowina|bosnisch|#b3a860|BIH.sarajevo|p b+dg y|BIH
NMK|Nordmazedonien|mazedonisch|#c07f50|MKD.skopje|p r+d y .3+cr y|MKD
KOS|Kosovo|kosovarisch|#6c86b8|KOS.kosovo|p b+* y .3|KOS
ROM|Rumänien|rumänisch|#c2a85a|ROU.bukarest|v b y r|ROU MDA.kischinau MDA.beltz UKR.czernowitz UKR.budschak
MOL|Moldau|moldauisch|#b39a5f|MDA.kischinau|v b y r+a m|MDA
BUL|Bulgarien|bulgarisch|#6f8f5f|BGR.sofia|h w g r|BGR
TUR|Türkei|türkisch|#a8644a|TUR.ankara|p r+m w .4+* w .16 .62|TUR
SOV|Sowjetunion|sowjetisch|#9c3f3a|RUS.moskau|p r+* y .2 .2 .27|RUS.murmansk RUS.petrosawodsk RUS.leningrad RUS.nowgorod RUS.pskow RUS.smolensk RUS.brjansk RUS.kursk RUS.belgorod RUS.orjol RUS.woronesch RUS.lipezk RUS.tambow RUS.tula RUS.kaluga RUS.moskau RUS.kalinin RUS.rjasan RUS.iwanowo RUS.jaroslawl RUS.wologda RUS.archangelsk RUS.nenzen RUS.komi RUS.kirow RUS.gorki RUS.tschuwaschien RUS.kasan RUS.pensa RUS.uljanowsk RUS.kuibyschew RUS.saratow RUS.stalingrad RUS.astrachan RUS.kalmueckien RUS.rostow RUS.krasnodar RUS.stawropol RUS.grosny RUS.dagestan RUS.orenburg RUS.ufa RUS.udmurtien RUS.perm RUS.swerdlowsk RUS.tscheljabinsk RUS.kurgan RUS.tjumen RUS.chanten-mansien RUS.jamal RUS.omsk RUS.tomsk RUS.nowosibirsk RUS.barnaul RUS.kemerowo RUS.krasnojarsk RUS.turuchansk RUS.taimyr RUS.irkutsk RUS.bratsk RUS.burjatien RUS.tschita RUS.jakutsk RUS.wiljuisk RUS.nordjakutien RUS.amur RUS.chabarowsk RUS.nikolajewsk RUS.wladiwostok RUS.magadan RUS.tschukotka RUS.kamtschatka RUS.nordsachalin RUS.krim BLR.minsk BLR.witebsk BLR.mogiljow BLR.gomel UKR.odessa UKR.winnyzja UKR.podolien UKR.schytomyr UKR.kiew UKR.tschernihiw UKR.poltawa UKR.charkow UKR.stalino UKR.luhansk UKR.dnepropetrowsk UKR.saporoschje UKR.cherson UKR.tscherkassy MDA.transnistrien GEO ARM AZE KAZ UZB TKM KGZ TJK
RUS|Russland|russisch|#8a5a52|RUS.moskau|h w b r|RUS -RUS.tannu-tuwa -RUS.koenigsberg -RUS.petsamo -RUS.viborg -RUS.ladoga-karelien -RUS.suedsachalin -RUS.kurilen
WHI|Weiße Bewegung|weißrussisch-monarchistisch|#a9a08e|RUS.omsk|h w b r+a w|RUS -RUS.tannu-tuwa -RUS.koenigsberg
UKR|Ukraine|ukrainisch|#c9b34a|UKR.kiew|h b y|UKR
BLR|Belarus|belarussisch|#7f9a6a|BLR.minsk|h w r w|BLR
GEO|Georgien|georgisch|#b0646a|GEO.tiflis|p w+x r .16|GEO
ARM|Armenien|armenisch|#c98a50|ARM.eriwan|h r b o|ARM
AZB|Aserbaidschan|aserbaidschanisch|#5fa0a8|AZE.baku|h l r g+m w .5|AZE
KAZ|Kasachstan|kasachisch|#7fb5b8|KAZ.akmolinsk|p c+d y .25|KAZ
UZB|Usbekistan|usbekisch|#6fa58a|UZB.taschkent|h l w g|UZB
TKM|Turkmenistan|turkmenisch|#8aa56a|TKM.aschchabad|p g+m w .5|TKM
KGZ|Kirgisistan|kirgisisch|#b06a50|KGZ.frunse|p r+d y .28+cr y|KGZ
TJK|Tadschikistan|tadschikisch|#a89a7a|TJK.stalinabad|h r w*2 g|TJK
BUC|Emirat Buchara|bucharisch|#a07a4a|UZB.buchara|p g+m y .5|UZB.buchara UZB.samarkand TJK
CHV|Khanat Chiwa|chiwaisch|#8f9a5a|UZB.karakalpakien|p k+m y .5|UZB.karakalpakien TKM
KOK|Khanat Kokand|kokandisch|#7a8a4a|UZB.fergana|p g+m w .5|UZB.fergana UZB.taschkent KGZ
MGL|Mongolei|mongolisch|#b38a5a|MNG.ulan-bator|v r b r|MNG
TAN|Tannu-Tuwa|tuwinisch|#8f7a5a|RUS.tannu-tuwa|p r+a y|RUS.tannu-tuwa
CHI|Republik China|chinesisch|#8fae9a|CHN.nanking|p r+c n+* w .14 .25 .25|CHN TWN
QNG|Kaiserreich China|chinesisch|#c9a24f|CHN.peking|p y+a b|CHN TWN
PRC|Volksrepublik China|rotchinesisch|#a8483f|CHN.yan-an|p r+* y .2 .2 .3|CHN
SHX|Shanxi (Yan Xishan)|Shanxi-|#a89f86|CHN.taiyuan|h r y b w k|CHN.taiyuan CHN.datong CHN.suiyuan
GXC|Guangxi-Clique|Guangxi-|#7f9f8a|CHN.nanning|h r y b w k|CHN.nanning CHN.guilin
YUN|Yunnan|Yunnan-|#94a86f|CHN.kunming|h r y b w k|CHN.kunming CHN.dali
XSM|Ma-Clique|Ma-|#b8a272|CHN.lanzhou|h r y b w k|CHN.lanzhou CHN.jiuquan CHN.yinchuan CHN.xining CHN.golmud
SIK|Xinjiang|Xinjiang-|#a58f70|CHN.ueruemqi|p b+* y .2|CHN.ueruemqi CHN.ili CHN.kaschgar CHN.hotan
TIB|Tibet|tibetisch|#b0784a|CHN.lhasa|h b r b r b r+t y|CHN.lhasa CHN.chamdo CHN.ngari
MAN|Mandschukuo|mandschurisch|#b8a45a|CHN.hsinking|p y+c r|CHN.harbin CHN.qiqihar CHN.jiamusi CHN.hsinking CHN.jilin-yanji CHN.mukden CHN.jinzhou CHN.hailar CHN.tongliao CHN.jehol
MEN|Mengjiang|innermongolisch|#a0956a|CHN.chahar|h y*2 b w r w b y*2|CHN.chahar CHN.suiyuan
NKO|Nordkorea|nordkoreanisch|#a0504a|PRK.pjoengjang|h b w r*3 w b+* r .15 .35|PRK
SKO|Südkorea|südkoreanisch|#7f9fb5|KOR.seoul|p w+d r .22|KOR
KOR|Korea|koreanisch|#9fa8b0|KOR.seoul|p w+d b .22|KOR PRK
JAP|Japan|japanisch|#c9756b|JPN.tokio|p w+d r .3|JPN
SIA|Siam|siamesisch|#8f7fb0|THA.bangkok|h r w b*2 w r|THA
RAJ|Britisch-Indien|indisch|#c98f8a|IND.delhi|p r+uj+d y .12 .75|
IND|Indien|indisch|#cfa05a|IND.delhi|h o w g+d b .1|IND
PAK|Pakistan|pakistanisch|#5f8f6a|PAK.sind|v w g*3+m w .62|PAK
BGD|Bangladesch|bangladeschisch|#4f8a6a|BGD.dakka|p g+d r .28|BGD
LKA|Ceylon|ceylonesisch|#b58a4a|LKA.ceylon|p y+c m|LKA
MDV|Malediven|maledivisch|#5fa08a|MDV.malediven|p r+b g .5 .5|MDV
NEP|Nepal|nepalesisch|#a05a6a|NPL.nepal|p r+m w .5|NPL
BHU|Bhutan|bhutanisch|#d0a050|BTN.bhutan|h y o|BTN
BRM|Birma|birmanisch|#a59a5f|MMR.rangun|h y g r+* w .25|MMR
MRA|Marathen-Konföderation|marathisch|#d0924a|IND.nagpur|p o|IND.nagpur IND.zentralprovinzen IND.gujarat IND.bombay
PUN|Sikh-Reich|sikhisch|#c9a83a|PAK.lahore|p y|PAK.lahore IND.ostpunjab PAK.peschawar IND.kaschmir PAK.multan
AFG|Afghanistan|afghanisch|#7a6f5a|AFG.kabul|v k r g+a w|AFG
IRN|Iran|persisch|#8fa08a|IRN.teheran|h g w r+a y|IRN
IRQ|Irak|irakisch|#a5925f|IRQ.bagdad|h k w g+t r|IRQ
SYR|Syrien|syrisch|#a8b0c0|SYR.damaskus|h g w k+* r .14|SYR
LBN|Libanon|libanesisch|#8fb08a|LBN.libanon|h r w*2 r+t0 g|LBN
ISR|Israel|israelisch|#6f95c0|ISR.tel-aviv|p w+b b .14 .12+b b .74 .12+* b .2|ISR
JOR|Jordanien|jordanisch|#b89a7a|JOR.amman|h k w g+t r+* w .1 .15|JOR PSX.westjordanland
PAL|Palästina|palästinensisch|#8a9a7a|PSX.westjordanland|h k w g+t r|PSX
SAU|Saudi-Arabien|saudisch|#7f9a5a|SAU.nadschd|p g+b w .6 .06|SAU
NED|Nedschd|nedschdisch|#8a9a5a|SAU.nadschd|p g|SAU.nadschd SAU.al-hasa
HEJ|Hedschas|hedschasisch|#9a8a5f|SAU.hedschas|h k g w+t r|SAU.hedschas SAU.tabuk
RAS|Dschabal Schammar|schammarisch|#b08f6a|SAU.dschabal-schammar|p r+m w .5|SAU.dschabal-schammar
YEM|Jemen|jemenitisch|#9a6a5a|YEM.sanaa|h r w k|YEM
YES|Südjemen|südjemenitisch|#a85a5a|YEM.aden|h r w k+t l+* r .1 .15|YEM.aden YEM.hadramaut
OMA|Oman|omanisch|#b0706a|OMN.maskat|h w r g+c r|OMN
KUW|Kuwait|kuwaitisch|#6a9a8a|KWT.kuwait|h g w r+t k|KWT
UAE|Vereinigte Arabische Emirate|emiratisch|#8a7a6a|ARE.vertragsstaaten|h g w k+c0 r|ARE
QAT|Katar|katarisch|#8a4a5a|QAT.katar|v w m*2|QAT
BAH|Bahrain|bahrainisch|#b05a5a|BHR.bahrain|v w r*2|BHR
IDC|Französisch-Indochina|indochinesisch|#7f9acb|VNM.hanoi|p y+c0 b|
VIN|Nordvietnam|nordvietnamesisch|#a8584a|VNM.hanoi|p r+* y .28|VNM
VIS|Südvietnam|südvietnamesisch|#c9ae5a|VNM.saigon|p y+b r .38 .06+b r .47 .06+b r .56 .06|VNM.hue VNM.qui-nhon VNM.hochland VNM.saigon VNM.mekongdelta
LAO|Laos|laotisch|#8a7aa0|LAO.vientiane|h r b*2 r+d w .2|LAO
KHM|Kambodscha|kambodschanisch|#7a6aa0|KHM.phnom-penh|h b r*2 b+a w|KHM
MAL|Malaysia|malaysisch|#b89a5a|MYS.kuala-lumpur|h r w r w r w+c n+m y .25|MYS
SGP|Singapur|singapurisch|#c06a6a|SGP.singapur|h r w+m w .2|SGP
BRN|Brunei|bruneiisch|#c9b040|BRN.brunei|p y+dg w+a r|BRN
INS|Niederländisch-Indien|ostindisch|#d9a56f|IDN.westjava|h r w b|
INO|Indonesien|indonesisch|#b0705a|IDN.westjava|h r w|IDN
PHI|Philippinen|philippinisch|#8fa0c0|PHL.manila|h b r+t w|PHL
TLS|Osttimor|osttimoresisch|#a04a4a|TLS.osttimor|p r+t y|TLS
PNG|Papua-Neuguinea|papuanisch|#7a5a4a|PNG.papua|p r+dg k|PNG
AST|Australien|australisch|#b0805a|AUS.victoria|p n+uj+* w .13 .25 .75|AUS
NZL|Neuseeland|neuseeländisch|#8a6aa0|NZL.nordinsel|p n+uj+* r .1 .75|NZL
FJI|Fidschi|fidschianisch|#7ab0c0|FJI.fidschi|p l+uj|FJI
SLB|Salomonen|salomonisch|#6a9a7a|SLB.salomonen|p b+dg y|SLB
VUT|Vanuatu|vanuatuisch|#8a7a5a|VUT.neue-hebriden|h r g+t k|VUT
WSM|Samoa|samoanisch|#a06a7a|WSM.samoa|p r+c b|WSM
TON|Tonga|tongaisch|#b07a7a|TON.tonga|p r+c w|TON
KIR|Kiribati|kiribatisch|#c08a6a|KIR.gilbertinseln|h r b+d y .2|KIR
FSM|Mikronesien|mikronesisch|#8ab0d0|FSM.karolinen|p l+* w .1|FSM
PLW|Palau|palauisch|#7ac0d0|PLW.palau|p l+d y .28|PLW
MHL|Marshallinseln|marshallesisch|#6a8ab0|MHL.marshallinseln|p b+dg o|MHL
NRU|Nauru|nauruisch|#5a7ab0|NRU.nauru|p b+b y .47 .06|NRU
USA|Vereinigte Staaten|amerikanisch|#5f7fa0|USA.chesapeake|h r w r w r w r+c n+r w|USA
CSA|Konföderierte Staaten|konföderiert|#9a958a|USA.virginia|h r w r+c n+r w|USA.osttexas USA.westtexas USA.louisiana USA.mississippi USA.alabama USA.florida USA.georgia USA.south-carolina USA.north-carolina USA.virginia USA.arkansas USA.tennessee
CAN|Kanada|kanadisch|#b0605a|CAN.suedontario|p r+uj+a w .75|CAN
MEX|Mexiko|mexikanisch|#6f9a6a|MEX.mexiko-stadt|v g w r+a o|MEX
GUA|Guatemala|guatemaltekisch|#7fb0c9|GTM.guatemala|v l w l+a g|GTM
HON|Honduras|honduranisch|#8a9ac0|HND.honduras|h b w b+r b|HND
ELS|El Salvador|salvadorianisch|#6a86b8|SLV.el-salvador|h b w b+a g|SLV
NIC|Nicaragua|nicaraguanisch|#7a9ad0|NIC.nicaragua|h b w b|NIC
COS|Costa Rica|costa-ricanisch|#5a7ab8|CRI.costa-rica|h b w r*2 w b|CRI
PAN|Panama|panamaisch|#a07a8a|PAN.panama|p w+c1 r+* b .12 .25 .25|PAN
CUB|Kuba|kubanisch|#7f8fd0|CUB.havanna|h b w b w b+t r+* w .13 .15|CUB
HAI|Haiti|haitianisch|#6a6ab0|HTI.haiti|h b r|HTI
DOM|Dominikanische Republik|dominikanisch|#8a7ac0|DOM.dominikanische-republik|p b+x w .16|DOM
JAM|Jamaika|jamaikanisch|#8a9a3a|JAM.jamaika|p g+s y|JAM
BHS|Bahamas|bahamaisch|#5ab0c0|BHS.bahamas|h l y l+t k|BHS
TTO|Trinidad und Tobago|trinidadisch|#b04a5a|TTO.trinidad|p r+dg k|TTO
BRB|Karibische Kleinstaaten|karibisch|#c0a06a|BRB.britische-antillen|v b y b|BRB
BLZ|Belize|belizisch|#6a8aa0|BLZ.britisch-honduras|p b+d w .28|BLZ
GUY|Guyana|guyanisch|#6aa05a|GUY.britisch-guayana|p g+t y|GUY
SUR|Suriname|surinamisch|#8ab05a|SUR.niederlaendisch-guayana|h g w r*2 w g+* y .16|SUR
COL|Kolumbien|kolumbianisch|#c9b45a|COL.bogota|h y*2 b r|COL
VEN|Venezuela|venezolanisch|#a0805a|VEN.caracas|h y b r+r w|VEN
ECU|Ecuador|ecuadorianisch|#d0b06a|ECU.quito|h y*2 b r+a w|ECU
PEU|Peru|peruanisch|#c0706a|PER.lima|v r w r|PER
BOL|Bolivien|bolivianisch|#8aa04a|BOL.la-paz|h r y g|BOL
PAR|Paraguay|paraguayisch|#7a8ac0|PRY.asuncion|h r w b+a g|PRY
CHL|Chile|chilenisch|#a8605a|CHL.santiago|h w r+c b+* w .12 .17 .25|CHL
ARG|Argentinien|argentinisch|#8fc0d8|ARG.buenos-aires|h l w l+d y .12|ARG
URU|Uruguay|uruguayisch|#a0b8d8|URY.uruguay|h w b w b w b w+c w+d y .12 .18 .28|URY
BRA|Brasilien|brasilianisch|#6a9f5a|BRA.rio-de-janeiro|p g+q y+d b .2|BRA
GCO|Großkolumbien|großkolumbianisch|#c9a84a|COL.bogota|h y b r|COL VEN ECU PAN
ZAR|Vereinigte Staaten von Zentralamerika|zentralamerikanisch|#8fb0d0|GTM.guatemala|h b w b+a g|GTM HND SLV NIC CRI
ETH|Äthiopien|äthiopisch|#7a8f4a|ETH.addis-abeba|h g y r|ETH
LIB|Liberia|liberianisch|#8a8fb0|LBR.liberia|h r w r w r w r+c b+* w .1 .18 .25|LBR
EGY|Ägypten|ägyptisch|#c9b87a|EGY.kairo|p g+m w .5|EGY
SAF|Südafrika|südafrikanisch|#b89060|ZAF.johannesburg|h o w b|ZAF
ORJ|Burenrepubliken|burisch|#c0a07a|ZAF.johannesburg|h r w b+c0 g|ZAF.johannesburg ZAF.osttransvaal ZAF.nordtransvaal ZAF.oranje-freistaat
ZUL|Zulu-Königreich|zuluisch|#8a6a4a|ZAF.natal|p k+a w|ZAF.natal
MAR|Marokko|marokkanisch|#a06a4a|MAR.casablanca|p r+* g .25|MAR -MAR.westsahara
ALG|Algerien|algerisch|#7a9a6a|DZA.algier|v g w+m r .55|DZA
TUN|Tunesien|tunesisch|#b0705a|TUN.tunis|p r+d w .28+m r .52|TUN
LBA|Libyen|libysch|#9a9a5a|LBY.tripolis|h r k*2 g+m w .5|LBY
SUD|Sudan|sudanesisch|#9a8a5a|SDN.khartum|h r w k+t g|SDN
MAH|Mahdi-Staat|mahdistisch|#6a5a4a|SDN.khartum|p k|SDN SDS
SDS|Südsudan|südsudanesisch|#7a8a6a|SDS.dschuba|h k r g+t b|SDS
SOK|Kalifat Sokoto|sokotisch|#7a9a7a|NGA.sokoto|p g|NGA.sokoto NGA.kano NGA.mittelnigeria NER.zinder
ASA|Aschanti-Reich|aschantisch|#c0903a|GHA.kumasi|h y k g|GHA.kumasi GHA.tamale
MWT|Mauretanien|mauretanisch|#b0a05a|MRT.nuakschott|p g+m y .5|MRT
SEN|Senegal|senegalesisch|#8aa05a|SEN.dakar|v g y r+* g .15|SEN
GMB|Gambia|gambisch|#a05a5a|GMB.gambia|h r b g|GMB
GNB|Guinea-Bissau|guinea-bissauisch|#b0905a|GNB.portugiesisch-guinea|h y g+c0 r|GNB
GIN|Guinea|guineisch|#c09a4a|GIN.conakry|v r y g|GIN
SLE|Sierra Leone|sierra-leonisch|#6aa08a|SLE.sierra-leone|h g w b|SLE
CIV|Elfenbeinküste|ivorisch|#c98a4a|CIV.abidjan|v o w g|CIV
GHA|Ghana|ghanaisch|#b89a3a|GHA.accra|h r y g+* k .16|GHA
TGO|Togo|togoisch|#7a9a4a|TGO.togo|h g y g y g+c r|TGO
BEN|Benin|beninisch|#9aa05a|BEN.dahomey|h y r+c0 g|BEN
BFA|Burkina Faso|burkinisch|#a0704a|BFA.obervolta|h r g+* y .16|BFA
MLI|Mali|malisch|#b8a85a|MLI.bamako|v g y r|MLI
NER|Niger|nigrisch|#c9a06a|NER.niamey|h o w g+d o .12|NER
NGA|Nigeria|nigerianisch|#5a9a6a|NGA.lagos|v g w g|NGA
CMR|Kamerun|kamerunisch|#7a8a4a|CMR.jaunde|v g r y+* y .13|CMR
GNQ|Äquatorialguinea|äquatorialguineisch|#6a9a5a|GNQ.spanisch-guinea|h g w r+t b|GNQ
STP|São Tomé und Príncipe|são-toméisch|#8a9a5a|STP.sao-tome|h g y g+t r|STP
CPV|Kap Verde|kapverdisch|#5a7aa0|CPV.kapverden|p b+b r .6 .1|CPV
GAB|Gabun|gabunisch|#6a9a8a|GAB.gabun|h g y b|GAB
COG|Kongo-Brazzaville|kongolesisch|#8a6a5a|COG.brazzaville|p g+dg y|COG
CAF|Zentralafrikanische Republik|zentralafrikanisch|#8a8a9a|CAF.bangui|h b w g y|CAF
TCD|Tschad|tschadisch|#a89a4a|TCD.fort-lamy|v b y r|TCD
ERI|Eritrea|eritreisch|#a07a5a|ERI.eritrea|h g l+t r|ERI
DJI|Dschibuti|dschibutisch|#7ab0a0|DJI.dschibuti|h l g+t w|DJI
SOM|Somalia|somalisch|#8ab8d0|SOM.mogadischu|p l+* w .22|SOM SOL
KEN|Kenia|kenianisch|#7a5a4a|KEN.nairobi|h k r g+a w|KEN
UGA|Uganda|ugandisch|#b09a4a|UGA.uganda|h k y r k y r|UGA
RWA|Ruanda|ruandisch|#6ab0b0|RWA.ruanda|h l*2 y g|RWA
BDI|Burundi|burundisch|#a05a4a|BDI.urundi|h r g+s w|BDI
TZA|Tansania|tansanisch|#5a9a8a|TZA.daressalam|p g+dg k|TZA
COD|Kongo-Kinshasa|kongolesisch|#5a8a9a|COD.leopoldville|p l+dg r+* y .14 .17 .22|COD
ANG|Angola|angolanisch|#9a5a4a|AGO.luanda|h r k+a y|AGO
ZMB|Sambia|sambisch|#6a8a4a|ZMB.lusaka|p g+a o .8|ZMB
MWI|Malawi|malawisch|#8a4a4a|MWI.njassaland|h k r g|MWI
ZIM|Rhodesien|rhodesisch|#8a9a4a|ZWE.salisbury|v g w g|ZWE
MOZ|Mosambik|mosambikanisch|#5a8a6a|MOZ.lourenco-marques|h g k y+t r|MOZ
BWA|Botsuana|botsuanisch|#8ab0c8|BWA.betschuanaland|h l*2 k l*2|BWA
NAM|Namibia|namibisch|#c0805a|NAM.windhuk|p b+dg r|NAM
LES|Lesotho|lesothisch|#6a8ab0|LSO.basutoland|h b w g|LSO
SWZ|Eswatini|swasiländisch|#a06a7a|SWZ.swasiland|h b m*3 b|SWZ
MDG|Madagaskar|madagassisch|#a08a6a|MDG.tananarive|h r g+c0 w|MDG
COM|Komoren|komorisch|#6aa07a|COM.komoren|p g+m w .3|COM
MUS|Mauritius|mauritisch|#a05a8a|MUS.mauritius|h r b y g|MUS
CYP|Zypern|zyprisch|#c9a066|CYP.zypern|p w+d o .2|CYP
MTA|Malta|maltesisch|#b88a7a|MLT.malta|v w r|MLT
HAW|Königreich Hawaii|hawaiisch|#7fb0a0|USA.hawaii|h w r b w r b w r+c b|USA.hawaii
TPG|Taiping-Reich|taipinganisch|#c4925a|CHN.nanking|p y+d r .3|
SEY|Seychellen|seychellisch|#5aa0b0|SYC.seychellen|h b y r w g|SYC`;
export const COUNTRIES: Record<Tag, CReg> = {};
T.trim().split('\n').forEach(l => { const [tag, name, adj, color, cap, flag, core] = l.split('|'); COUNTRIES[tag] = { tag, name, adj, color, cap, flag, core }; });
