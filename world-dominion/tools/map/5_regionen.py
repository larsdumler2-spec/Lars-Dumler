"""Schritt 5: Bundesländer, Bundesstaaten und Provinzen der Gegenwart aus den Verwaltungseinheiten (Natural Earth) ableiten.
Mehrere Spielprovinzen einer Einheit bilden eine Region. Fasst eine Spielprovinz mehrere Einheiten zusammen, wird sie selbst zur Region und nennt ihre Teile."""
import json, os, re
import shapely
from collections import Counter, defaultdict
from shapely.geometry import shape, box
from shapely import affinity
import numpy as np
from common import *
HERE = os.path.dirname(os.path.abspath(__file__)); DATA = f'{HERE}/../../src/data/generated'
# Staaten, deren oberste Gliederung in den Daten im Feld „region“ steht
GROSS = {'FRA', 'ITA', 'ESP'}
F = json.load(open(f'{OUT}/provinces.geojson'))['features']
G = [shapely.make_valid(shape(f['geometry'])) for f in F]; tree = shapely.STRtree(G)
hit = defaultdict(list)
for d, s in records('ne_10m_admin_1_states_provinces'):
    g = shape(s.__geo_interface__)
    parts = [affinity.translate(q, 360 if q.centroid.x < LON0 else 0) for q in getattr(shapely.make_valid(g), 'geoms', [g]) if q.geom_type == 'Polygon']
    parts = [q.intersection(box(LON0, LAT0, LON1, LAT1)) for q in parts]; parts = [q for q in parts if not q.is_empty]
    if not parts: continue
    p = shapely.make_valid(shapely.transform(shapely.union_all(parts), lambda a: np.array([project(x, y) for x, y in a])))
    A = p.area
    for i in tree.query(p):
        a = shapely.make_valid(p).intersection(G[i]).area
        if a > 0: hit[i].append((a, a / A, d['name_de'] or d['name'] or '', d['region'] or '', d['type_en'] or '', d['adm0_a3'], d['name'] or ''))
# Schreibweisen des Datensatzes vereinheitlichen
WEG = r"^(Woiwodschaft|Kanton|Gouvernement|Gespanschaft|Komitat|Präfektur|Landkreis|Qark|Okrug|Opština|Gemeinde|Stadtgemeinde|Rajongemeinde|Rajon|Bezirk|Kreis|Governorat|Governorate|Gebiet|Département|Departament de|Woblast|Republik|Wilaya|Provinz|del|Autonome Gemeinschaft) (?!der|und)|( län| kraj|-Aimag| welaýaty| Rayon|landschaft)$| \\(dt\\. .*\\)$"
def sauber(n):
    n = n.strip().rstrip(','); n = AUS.get(n, n); return re.sub(WEG, '', n).strip() if n not in AUS.values() else n
AUS = dict(x.split('=') for x in """Breszkaja Woblasz=Brest|Wizebskaja Woblasz=Wizebsk|Homelskaja Woblasz=Homel|Freie Hansestadt Bremen=Bremen|Piemonte=Piemont|Liguria=Ligurien|Lombardia=Lombardei|Veneto=Venetien|Trentino-Alto Adige=Trentino-Südtirol|Friuli-Venezia Giulia=Friaul-Julisch Venetien|Toscana=Toskana|Lazio=Latium|Campania=Kampanien|Apulia=Apulien|Sicily=Sizilien|Sardegna=Sardinien|Provence-Alpes-Côte-d'Azur=Provence-Alpes-Côte d’Azur|Occitanie=Okzitanien|Corse=Korsika|Castilla y León=Kastilien und León|Andalucía=Andalusien|Galicia=Galicien|Aragón=Aragonien|Cataluña=Katalonien|Valenciana=Valencianische Gemeinschaft|Castilla-La Mancha=Kastilien-La Mancha|Islas Baleares=Balearen|Canary Is.=Kanaren|Sacha=Jakutien (Sacha)|Autonomes Gebiet Tibet=Tibet|Western Australia=Westaustralien|Northern Territory=Nordterritorium|South Australia=Südaustralien|New Brunswick=Neubraunschweig|Nova Scotia=Neuschottland|Prince Edward Island=Prinz-Edward-Insel|Nordwest-Territorien=Nordwestterritorien|Tierra del Fuego=Feuerland|Autonome Republik Krim=Krim|Autonomer Kreis der Chanten und Mansen/Jugra=Chanten und Mansen|Autonomer Kreis der Nenzen=Nenzen|Autonomer Kreis der Jamal-Nenzen=Jamal-Nenzen|Autonomer Kreis der Tschuktschen=Tschukotka|Republik Karelien=Karelien|Republik Altai=Altai|Republik Komi=Komi|Somali=Harar und Ogaden|Nitriansky kraj=Neutra|Královéhradecký kraj=Königgrätz|Pardubický kraj=Pardubitz|Kraj Vysočina=Hochland (Vysočina)|Olomoucký kraj=Olmütz|Okres Zlín=Zlín|Banskobystrický kraj=Neusohl|Žilinský kraj=Sillein|Trenčiansky kraj=Trentschin|Tyrnauer Landschaftsverband=Tyrnau|Pressburger Landschaftsverband=Pressburg|der südlichen Nationen=Südliche Nationen|Nohijahoi tobei dschumhurij=Zentraldistrikte|Aucklandinseln=Auckland-Inseln|Nišavski okrug=Nišava""".split('|'))
FEST = {'POL.hinterpommern': 'Westpommern', 'UKR.odessa': 'Odessa', 'RUS.krasnojarsk': 'Krasnojarsk', 'BRA.nordpara': 'Pará', 'FRA.auvergne': 'Auvergne-Rhône-Alpes', 'JPN.kanto': 'Kantō', 'JPN.tokio': 'Kantō', 'JPN.hokuriku': 'Chūbu', 'JPN.nagoya': 'Chūbu', 'JPN.osaka': 'Kinki', 'JPN.hiroshima': 'Chūgoku', 'JPN.nordkyushu': 'Kyūshū', 'JPN.suedkyushu': 'Kyūshū', 'JPN.tohoku': 'Tōhoku', 'CHN.peking': 'Peking und Tianjin', 'CHN.jehol': 'Innere Mongolei',
  'GBR.wales': 'Wales', 'GBR.lowlands': 'Schottland', 'GBR.highlands': 'Schottland', 'GBR.nordirland': 'Nordirland', 'IRL.dublin': 'Leinster', 'IRL.munster': 'Munster', 'IRL.connacht': 'Connacht und Ulster', 'BIH.sarajevo': '', 'HRV.fiume': 'Küstenland-Bergland', 'HRV.kuestenland': '', 'DNK.nordschleswig': '', 'NLD.curacao': '', 'CZE.prag': '', 'CZE.pilsen': '', 'GRC.epirus': 'Epirus'}
FEST.update({f'GBR.{k}': 'England' for k in 'london suedengland suedwestengland ostanglien westmidlands ostmidlands lancashire yorkshire northumbrien'.split()})
MODERN = set('DEU AUT POL RUS UKR BLR ITA FRA ESP USA CAN AUS BRA MEX CHN IND PAK ZAF KAZ ARG'.split())
roh = []
for i, f in enumerate(F):
    k = f['properties']['key']; iso = k[:3]; L = sorted(hit[i], reverse=True); tot = sum(x[0] for x in L) or 1
    unit = [x for x in L if x[5] == iso and (x[0] / tot > .04 or x[1] > .6)] or L[:1]
    lev = 3 if iso in GROSS else 2; c = Counter()
    for x in L: c[x[lev] or x[2]] += x[0]
    top, a = c.most_common(1)[0]; r = FEST[k] if k in FEST else sauber(top) if a / tot > .86 and top else ''
    u = []
    for x in unit:
        n = sauber(x[2])
        if n and n not in u: u.append(n)
    roh.append([k, r, u])
n = Counter((k[:3], r) for k, r, u in roh if r)
out = [[r if r and (n[k[:3], r] > 1 or k[:3] in MODERN or k in FEST) else '', ', '.join(u[:14]) + (' u. a.' if len(u) > 14 else '') if len(u) > 1 else ''] for k, r, u in roh]
json.dump(out, open(f'{DATA}/regionen.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(out), 'Provinzen,', len({(k[:3], o[0] or k) for (k, r, u), o in zip(roh, out)}), 'Regionen,', os.path.getsize(f'{DATA}/regionen.json'), 'Byte')
