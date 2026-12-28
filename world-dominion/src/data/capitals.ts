/**
 * Hauptstädte, die im Lauf der Geschichte wechselten: Kürzel | bis Jahr (ausschließlich) Provinz | … | danach.
 * Alle übrigen Staaten behalten die Hauptstadt aus dem Staatenregister. Szenarien können mit „cap“ abweichen.
 */
import type { Tag } from '../engine/types';
import { COUNTRIES } from './countries';
const T = `
RUS|1918 RUS.leningrad|RUS.moskau
FRG|1949 DEU.rhein-main|1990 DEU.rheinland|DEU.berlin-mitte
CHI|1928 CHN.peking|1937 CHN.nanking|1946 CHN.chongqing|CHN.nanking
PRC|1935 CHN.nanchang|1949 CHN.yan-an|CHN.peking
RAJ|1911 IND.kalkutta|IND.delhi
PAK|1959 PAK.sind|1967 PAK.lahore|PAK.asad-kaschmir
BRA|1960 BRA.rio-de-janeiro|BRA.goias
AST|1927 AUS.victoria|AUS.sydney
CAN|1865 CAN.suedquebec|CAN.suedontario
NGA|1991 NGA.lagos|NGA.mittelnigeria
CIV|1983 CIV.abidjan|CIV.bouake
TZA|1996 TZA.daressalam|TZA.tabora
BRM|1886 MMR.mandalay|2005 MMR.rangun|MMR.mandalay
MAR|1912 MAR.fes|MAR.casablanca
ETH|1886 ETH.gondar|ETH.addis-abeba
BOL|1899 BOL.potosi|BOL.la-paz
SAF|1910 ZAF.westkap|ZAF.johannesburg
LIT|1940 LTU.kaunas|LTU.wilna
IDC|1902 VNM.saigon|VNM.hanoi
VIN|1945 VNM.hue|VNM.hanoi
INO|1950 IDN.mitteljava|IDN.westjava
KAZ|1997 KAZ.alma-ata|KAZ.akmolinsk`;
const L = new Map(T.trim().split('\n').map(l => { const [t, ...r] = l.split('|'); return [t, r.map(x => { const [a, b] = x.split(' '); return b ? { y: +a, k: b } : { y: 1e9, k: a }; })] as const; }));
export const CAP_KEYS = [...L.values()].flatMap(l => l.map(e => e.k));
export const CAP_TAGS = [...L.keys()];
/** Hauptstadtprovinz eines Staates im angegebenen Jahr */
export const capitalOf = (t: Tag, year: number): string => L.get(t)?.find(e => year < e.y)?.k ?? COUNTRIES[t]?.cap;
/** Städte, die Regierungssitz sind, obwohl in derselben Provinz eine größere liegt: Provinz, ab Jahr, bis Jahr (ausschließlich), Stadt */
const CITY: [string, number, number, string][] = [['DEU.rheinland', 1949, 2100, 'Bonn'], ['MMR.mandalay', 0, 2005, 'Mandalay'], ['MMR.mandalay', 2005, 2101, 'Naypyidaw'], ['PAK.lahore', 0, 1959, 'Lahore'], ['PAK.lahore', 1959, 2101, 'Rawalpindi'], ['TZA.tabora', 0, 2101, 'Dodoma'], ['IDN.mitteljava', 0, 2101, 'Yogyakarta'], ['CAN.suedquebec', 0, 2101, 'Québec'], ['CAN.suedontario', 0, 1865, 'Toronto']];
export const CITY_KEYS = CITY.map(c => [c[0], c[3]] as const);
export const seatOf = (key: string, year: number): string | undefined => CITY.find(c => c[0] === key && year >= c[1] && year < c[2])?.[3];
