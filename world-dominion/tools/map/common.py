"""Gemeinsame Hilfsfunktionen der Kartenpipeline."""
import math, os, re, unicodedata

NE = os.environ.get('NE_DIR', os.path.join(os.path.dirname(__file__), '.cache', 'ne'))
OUT = os.environ.get('MAP_TMP', os.path.join(os.path.dirname(__file__), '.cache', 'out'))
LON0, LON1 = -169.0, 191.0      # Kartenschnitt in der Beringstraße
LAT0, LAT1 = -58.0, 84.0
WORLD_W = 72000                 # Welteinheiten in x-Richtung

def slug(s):
    s = s.lower().replace('ä', 'ae').replace('ö', 'oe').replace('ü', 'ue').replace('ß', 'ss').replace('ø', 'o').replace('ı', 'i').replace('ł', 'l')
    s = unicodedata.normalize('NFKD', s).encode('ascii', 'ignore').decode()
    return re.sub(r'[^a-z0-9]+', '-', s).strip('-')

def miller(lat):
    return 1.25 * math.log(math.tan(math.pi / 4 + 0.4 * math.radians(lat)))
YTOP = miller(LAT1)
K = WORLD_W / (2 * math.pi)
WORLD_H = round((YTOP - miller(LAT0)) * K)

def project(lon, lat):
    if lon < LON0: lon += 360
    if lon > LON1: lon -= 360
    lat = max(LAT0, min(LAT1, lat))
    return (math.radians(lon - LON0) * K, (YTOP - miller(lat)) * K)

def inv_lat(y):
    m = YTOP - y / K
    return math.degrees((math.atan(math.exp(m / 1.25)) - math.pi / 4) / 0.4)

def reader(name):
    import shapefile
    return shapefile.Reader(f'{NE}/{name}/{name}', encoding='utf-8', encodingErrors='replace')

def records(name):
    r = reader(name)
    f = [x[0].lower() for x in r.fields[1:]]
    for sr in r.iterShapeRecords():
        yield dict(zip(f, sr.record)), sr.shape
