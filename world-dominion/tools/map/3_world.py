"""Schritt 3: Spielweltdaten (Nachbarschaft, Seezonen, Gelände, Städte, Häfen, Flüsse) aus der Topologie ableiten."""
import json, math, sys
import numpy as np, shapely
from collections import Counter, defaultdict
from PIL import Image, ImageDraw
from scipy import ndimage
from scipy.spatial import cKDTree
from shapely.geometry import Polygon, Point, LineString, box, shape
from shapely.ops import unary_union
from common import *
Image.MAX_IMAGE_PIXELS = None
HERE = os.path.dirname(os.path.abspath(__file__)); DATA = f'{HERE}/../../src/data/generated'
os.makedirs(DATA, exist_ok=True)

topo = json.load(open(f'{OUT}/topo.json')); geos = next(iter(topo['objects'].values()))['geometries']
arcs = [[(int(x), int(y)) for x, y in a] for a in topo['arcs']]
def ring(ids):
    pts = []
    for i in ids:
        a = arcs[i] if i >= 0 else arcs[~i][::-1]
        pts += a if not pts else a[1:]
    return pts
P = []
for g in geos:
    if g.get('type') is None: print('LEER', g['properties']); continue
    polys = g['arcs'] if g['type'] == 'MultiPolygon' else [g['arcs']]
    P.append(dict(key=g['properties']['key'], iso=g['properties']['iso'], name=g['properties']['name'], polys=polys))
idx = {p['key']: i for i, p in enumerate(P)}
print(len(P), 'Provinzen', len(arcs), 'Bögen', sum(map(len, arcs)), 'Punkte')

# --- Raster -----------------------------------------------------------------
R = 10; W, H = WORLD_W // R, math.ceil(WORLD_H / R)
img = Image.new('I', (W, H), 0); dr = ImageDraw.Draw(img)
for i, p in enumerate(P):
    p['geom'] = []
    for poly in p['polys']:
        rs = [ring(r) for r in poly]
        dr.polygon([(x / R, y / R) for x, y in rs[0]], fill=i + 1)
        try:
            q = Polygon(rs[0], rs[1:]); p['geom'].append(q if q.is_valid else q.buffer(0))
        except Exception as e: print('Polygon', p['key'], e)
    p['geom'] = unary_union(p['geom'])
grid = np.array(img, dtype=np.int32)          # 0 = Wasser
land = grid > 0

# --- Landnachbarn über gemeinsame Bögen --------------------------------------
use = defaultdict(set)
for i, p in enumerate(P):
    for poly in p['polys']:
        for r in poly:
            for a in r: use[a if a >= 0 else ~a].add(i)
length = lambda a: sum(math.dist(u, v) for u, v in zip(a, a[1:]))
nb = Counter()
for a, s in use.items():
    if len(s) == 2: nb[tuple(sorted(s))] += length(arcs[a])
adj = defaultdict(set)
for (a, b), l in nb.items():
    if l >= 12: adj[a].add(b); adj[b].add(a)
straits = []
for ln in open(f'{HERE}/links.txt', encoding='utf-8'):
    if ln.strip() and not ln.startswith('#'):
        a, b = ln.split(); a, b = idx[a], idx[b]
        if b not in adj[a]: straits.append([a, b])
        adj[a].add(b); adj[b].add(a)

# --- Seezonen ----------------------------------------------------------------
Z = []
for ln in open(f'{HERE}/seazones.txt', encoding='utf-8'):
    if ln.strip() and not ln.startswith('#'):
        n, *pts = ln.strip().split('@'); Z.append(dict(name=n.strip(), pts=[project(*map(float, q.split(','))) for q in pts]))
C = 4; cw, ch = W // C, math.ceil(H / C)
sx, si = [], []
for i, z in enumerate(Z):
    for x, y in z['pts']:
        for o in (-WORLD_W, 0, WORLD_W): sx.append((x + o, y)); si.append(i)
rng = np.random.default_rng(7)
def noise():
    n = np.zeros((ch, cw))
    for s, a in ((24, 1.0), (10, .5), (4, .25)):
        m = ndimage.gaussian_filter(rng.standard_normal((ch, cw)), s, mode=('nearest', 'wrap')); n += a * m / m.std()
    return n * 260
yy, xx = np.mgrid[0:ch, 0:cw]; xx = (xx + .5) * R * C; yy = (yy + .5) * R * C
kd = cKDTree(np.array(sx)); d0, _ = kd.query(np.stack([xx.ravel(), yy.ravel()], 1), workers=-1)
amp = np.minimum(1, d0.reshape(ch, cw) / 1100)      # kleine Randmeere kaum verzerren
_, ni = kd.query(np.stack([(xx + noise() * amp).ravel(), (yy + noise() * amp).ravel()], 1), workers=-1)
zc = np.array(si)[ni].reshape(ch, cw)
zf = np.repeat(np.repeat(zc, C, 0), C, 1)[:H, :W].astype(np.int32)
zf[land] = -1
# abgeschnittene Teilflächen (falsche Seite einer Landenge) der tatsächlich angrenzenden Zone zuschlagen
for it in range(8):
    changed = 0
    lab = np.zeros_like(zf); n0 = 0; comps = []
    for i in range(len(Z)):
        m = zf == i
        if not m.any(): print('Zone leer', Z[i]['name']); continue
        ys, xs = np.where(m.any(1))[0], np.where(m.any(0))[0]
        sl = (slice(ys[0], ys[-1] + 1), slice(xs[0], xs[-1] + 1))
        l, n = ndimage.label(m[sl]); 
        if n > 1:
            sz = np.bincount(l.ravel())[1:]; keep = set()
            for x, y in Z[i]['pts']:
                r, c = int(y / R) - sl[0].start, int(x / R) - sl[1].start
                if 0 <= r < l.shape[0] and 0 <= c < l.shape[1] and l[r, c]: keep.add(int(l[r, c]))
            if not keep: keep.add(int(np.argmax(sz)) + 1)
            if sl[1].start == 0 or sl[1].stop == W: keep |= {k + 1 for k in np.where(sz > 3000)[0]}
            objs = ndimage.find_objects(l)
            for k in range(1, n + 1):
                if k in keep: continue
                o = objs[k - 1]; a = slice(max(0, sl[0].start + o[0].start - 1), sl[0].start + o[0].stop + 1); b = slice(max(0, sl[1].start + o[1].start - 1), sl[1].start + o[1].stop + 1)
                sub = zf[a, b]; mm = np.zeros(sub.shape, bool)
                oy = sl[0].start + o[0].start - a.start; ox = sl[1].start + o[1].start - b.start
                mm[oy:oy + o[0].stop - o[0].start, ox:ox + o[1].stop - o[1].start] = l[o] == k
                ringm = ndimage.binary_dilation(mm) & ~mm; v = sub[ringm]; v = v[(v >= 0) & (v != i)]
                if len(v): changed += 1; sub[mm] = Counter(v.tolist()).most_common(1)[0][0]
    if not changed: break
zone = zf
def pairs(a, b, cond):
    m = cond & (a != b); return Counter(zip(a[m].tolist(), b[m].tolist()))
def neigh(A, B, condf):
    c = Counter()
    for a1, b1 in ((A[:, :-1], B[:, 1:]), (A[:-1], B[1:])): c += pairs(a1, b1, condf(a1, b1))
    c += pairs(A[:, -1], B[:, 0], condf(A[:, -1], B[:, 0])); return c
ss = Counter()
for (a, b), n in neigh(zone, zone, lambda a, b: (a >= 0) & (b >= 0)).items(): ss[tuple(sorted((a, b)))] += n
zadj = defaultdict(set)
for (a, b), n in ss.items():
    if n >= 2: zadj[a].add(b); zadj[b].add(a)
zi = {z['name']: i for i, z in enumerate(Z)}; canals = []
for ln in open(f'{HERE}/canals.txt', encoding='utf-8'):
    if ln.strip() and not ln.startswith('#'):
        a, b, k, n = ln.strip().split('|'); a, b = zi[a], zi[b]
        zadj[a].discard(b); zadj[b].discard(a); canals.append([a, b, idx[k], n])
for i, z in enumerate(Z):
    if not zadj[i] and not any(i in c[:2] for c in canals) and z['name'] != 'Kaspisches Meer': print('Zone isoliert', z['name'])
ls = Counter(); G = grid - 1
for (a, b), n in (neigh(G, zone, lambda a, b: (a >= 0) & (b >= 0)) + Counter()).items(): ls[(a, b)] += n
for (b, a), n in neigh(zone, G, lambda a, b: (a >= 0) & (b >= 0)).items(): ls[(a, b)] += n
# Achtung: pairs() filtert a!=b – Provinz- und Zonenindex können gleich sein, daher separat ergänzen
for A, B in ((G[:, :-1], zone[:, 1:]), (G[:-1], zone[1:]), (G[:, 1:], zone[:, :-1]), (G[1:], zone[:-1])):
    m = (A >= 0) & (A == B)
    for v, n in Counter(A[m].tolist()).items(): ls[(v, v)] += n
# Raster als Rückfallebene, falls Grenzen verschiedener Staaten nicht exakt dieselben Bögen teilen
extra = Counter()
for (a, b), n in neigh(G, G, lambda a, b: (a >= 0) & (b >= 0)).items(): extra[tuple(sorted((a, b)))] += n
add = [(a, b) for (a, b), n in extra.items() if n >= 4 and b not in adj[a]]
print('Nachbarn aus Raster ergänzt:', len(add), [P[a]['key'] + '-' + P[b]['key'] for a, b in add[:12]])
for a, b in add: adj[a].add(b); adj[b].add(a)
psea = defaultdict(dict)
for (p, z), n in ls.items(): psea[p][z] = n

# --- Gelände -----------------------------------------------------------------
rows = np.array([inv_lat((r + .5) * R) for r in range(H)]); lons = LON0 + (np.arange(W) + .5) * R / WORLD_W * 360
sr = np.array(Image.open(f'{NE}/SR_50M/SR_50M.tif').convert('L'), dtype=np.float32)
ry = np.clip(((90 - rows) / 180 * sr.shape[0]).astype(int), 0, sr.shape[0] - 1); rxx = (((lons + 180) % 360) / 360 * sr.shape[1]).astype(int) % sr.shape[1]
rel = sr[ry][:, rxx]; rough = np.sqrt(np.maximum(0, ndimage.uniform_filter(rel**2, 9) - ndimage.uniform_filter(rel, 9)**2))
ne1 = Image.open(f'{NE}/NE1_50M_SR_W/NE1_50M_SR_W/NE1_50M_SR_W.tif').convert('RGB').resize((5400, 2700), Image.BOX)
nc = np.array(ne1, dtype=np.float32); rgb = nc[np.clip(((90 - rows) / 180 * 2700).astype(int), 0, 2699)][:, (((lons + 180) % 360) / 360 * 5400).astype(int) % 5400]
def polymask(classes, minrank=99):
    im = Image.new('1', (W, H), 0); d2 = ImageDraw.Draw(im); lab = []
    for d, s in records('ne_10m_geography_regions_polys'):
        if d['featurecla'] not in classes: continue
        g = shape(s.__geo_interface__)
        for q in getattr(g, 'geoms', [g]):
            pts = [project(x, y) for x, y in q.exterior.coords]
            if max(x for x, _ in pts) - min(x for x, _ in pts) > WORLD_W / 2: continue
            d2.polygon([(x / R, y / R) for x, y in pts], fill=1)
        lab.append((d, g))
    return np.array(im), lab
mt, mtl = polymask({'Range/mtn', 'Foothills'}); de, del_ = polymask({'Desert'})
flat = grid.ravel(); cnt = np.bincount(flat, minlength=len(P) + 1).astype(float); cnt[cnt == 0] = 1
mean = lambda a: np.bincount(flat, weights=a.ravel().astype(np.float64), minlength=len(P) + 1) / cnt
r_, g_, b_ = rgb[..., 0], rgb[..., 1], rgb[..., 2]
ROUGH, MT, DE = mean(rough), mean(mt & (rough > 6)), mean(de)
CR, CG, CB = mean(r_), mean(g_), mean(b_)

# --- Städte ------------------------------------------------------------------
tree = shapely.STRtree([p['geom'] for p in P])
def locate(x, y, mx=60):
    pt = Point(x, y); h = tree.query(pt, predicate='within')
    if len(h): return int(h[0])
    i = tree.query_nearest(pt, max_distance=mx); return int(i[0]) if len(i) else -1
cities = []
for d, _ in records('ne_10m_populated_places'):
    x, y = project(d['longitude'], d['latitude']); i = locate(x, y)
    if i < 0: continue
    cities.append([d['name_de'] or d['name'], round(x), round(y), max(d['pop_max'], d['pop_min'], 1) // 1000, i, d['scalerank'], 1 if d['adm0cap'] == 1 else 0, d['name']])
cities.sort(key=lambda c: -c[3])
urban = defaultdict(float); per = Counter(); keep = []
for c in cities:
    urban[c[4]] += c[3]; k = per[c[4]]
    if k < 1 or c[6] or (k < 6 and c[5] <= 6) or (k < 4 and c[3] > 150): keep.append(c); per[c[4]] += 1
ports = Counter()
for d, s in records('ne_10m_ports'):
    x, y = project(*s.points[0]); i = locate(x, y, 120)
    if i >= 0: ports[i] += 1 + max(0, 6 - d['scalerank']) * .5

# --- Ausgabe -----------------------------------------------------------------
TER = ['ebene', 'wald', 'huegel', 'gebirge', 'wueste', 'dschungel', 'sumpf', 'tundra', 'stadt']
SUMPF = {'BLR.brest-litowsk', 'UKR.rowno', 'SDS.malakal', 'BLR.gomel', 'USA.louisiana', 'IRQ.basra'}
STADT = {'DEU.bremen', 'DEU.berlin-west', 'DEU.berlin-mitte', 'DEU.hamburg', 'DEU.ruhrgebiet', 'GBR.london', 'FRA.paris', 'AUT.wien', 'USA.new-york-city', 'CHN.shanghai', 'JPN.tokio', 'SGP.singapur', 'HKG.hongkong', 'TUR.konstantinopel', 'MAC.macau', 'MLT.malta', 'GIB.gibraltar', 'POL.danzig', 'IND.delhi'}
prov = []
for i, p in enumerate(P):
    g = p['geom']; big = max(shapely.get_parts(g), key=lambda q: q.area)
    c = shapely.maximum_inscribed_circle(big, tolerance=4).coords[0]; lat = inv_lat(c[1])
    km2 = sum(q.area for q in shapely.get_parts(g)) * (0.5565 ** 2) * math.cos(math.radians(lat)) * (math.cos(math.radians(lat)) / max(.15, math.cos(math.radians(.8 * lat)))) * 1.0
    R1, G1, B1 = CR[i+1], CG[i+1], CB[i+1]; ro, m, dd = ROUGH[i+1], MT[i+1], DE[i+1]
    green = G1 - (R1 + B1) / 2; bright = (R1 + G1 + B1) / 3
    if p['key'] in STADT: t = 8
    elif p['key'] in SUMPF: t = 6
    elif abs(lat) > 62 and p['iso'] in ('RUS', 'CAN', 'USA', 'GRL', 'NOR') and p['key'] not in ('RUS.archangelsk', 'NOR.trondheim', 'NOR.narvik'): t = 7
    elif abs(lat) < 18 and R1 < 206 and dd < .2 and m < .6: t = 5
    elif (m > .5 and ro > 13) or ro > 33: t = 3
    elif dd > .5 or (R1 > 236 and abs(lat) < 38 and green < 12): t = 4
    elif ro > 13 or (m > .22 and ro > 9) or p['key'] in ('DEU.thueringen', 'BEL.luettich', 'DEU.kurhessen'): t = 2
    elif R1 < 201: t = 1
    else: t = 0
    p['dbg'] = (round(R1), round(G1), round(B1), round(ro, 1), round(m, 2), round(dd, 2))
    sea = {z: n for z, n in psea[i].items() if n >= 2} or dict(psea[i])
    if not sea and not adj[i]:      # Atoll unterhalb der Rasterauflösung
        z = zone[min(H-1, int(c[1] / R)), min(W-1, int(c[0] / R))]
        if z < 0: ys, xs = np.where(zone[max(0,int(c[1]/R)-9):int(c[1]/R)+9, max(0,int(c[0]/R)-9):int(c[0]/R)+9] >= 0); z = zone[max(0,int(c[1]/R)-9)+ys[0], max(0,int(c[0]/R)-9)+xs[0]]
        sea = {int(z): 1}
    pt = 0
    if sea and list(sea) != [zi['Kaspisches Meer']]: pt = 1 if (ports[i] == 0) else 2 if ports[i] < 3 else 3 if ports[i] < 7 else 4
    habit = {0: 1, 1: .5, 2: .6, 3: .3, 4: .05, 5: .35, 6: .4, 7: .01, 8: 3}[t] * max(.02, min(1, (72 - abs(lat)) / 25))
    prov.append(dict(k=p['key'], n=p['name'], c=[round(c[0]), round(c[1])], t=t, km=round(km2), a=sorted(adj[i]), s=[z for z, _ in sorted(sea.items(), key=lambda kv: -kv[1])],
                     p=pt, w=round(urban[i] ** .85 + km2 * habit * .012, 1), g=p['polys']))
no = [P[i]['key'] for i in range(len(P)) if not prov[i]['a'] and not prov[i]['s']]; print('ohne jede Verbindung:', no)
print(Counter(TER[p['t']] for p in prov))
json.dump({p['key']: (TER[q['t']],) + p['dbg'] for p, q in zip(P, prov)}, open(f'{OUT}/terrain_debug.json', 'w'), ensure_ascii=False, indent=0)

# Seezonen als vereinfachte Flächen (unter das Land verlängert)
zcoarse = zone[C//2::C, C//2::C].copy(); inv = zcoarse < 0
ii = ndimage.distance_transform_edt(inv, return_distances=False, return_indices=True); zcoarse = zcoarse[tuple(ii)]
polys = []
for i in range(len(Z)):
    m = zcoarse == i; bx = []
    for r in range(m.shape[0]):
        d = np.diff(np.concatenate([[0], m[r].astype(int), [0]])); 
        for a, b in zip(np.where(d == 1)[0], np.where(d == -1)[0]): bx.append(box(a*R*C, r*R*C, b*R*C, (r+1)*R*C))
    polys.append(unary_union(bx))
sim = shapely.coverage_simplify(np.array(polys), 70)
zones = []
for i, z in enumerate(Z):
    parts = [q for q in shapely.get_parts(sim[i]) if q.area > 60000] or list(shapely.get_parts(sim[i]))
    x, y = z['pts'][0]
    zones.append(dict(n=z['name'], c=[round(x), round(y)], a=sorted(int(v) for v in zadj[i]), g=[[int(v) for xy in q.exterior.coords for v in xy] for q in parts]))
def line(name, maxrank, tol):
    res = []
    for d, s in records(name):
        if d['scalerank'] > maxrank or s.shapeType == 0: continue
        g = shape(s.__geo_interface__)
        for l in getattr(g, 'geoms', [g]):
            co = l.exterior.coords if l.geom_type == 'Polygon' else l.coords
            pts = [project(*c[:2]) for c in co]
            if max(p[0] for p in pts) - min(p[0] for p in pts) > WORLD_W / 2: continue
            q = LineString(pts).simplify(tol)
            if q.length > 60: res.append([d['scalerank'], d.get('name_de') or '', [round(v) for xy in q.coords for v in xy]])
    return res
def delta(f):
    o = f[:2]
    for i in range(2, len(f), 2): o += [f[i] - f[i-2], f[i+1] - f[i-1]]
    return o
labels = []
for lab, kind in ((mtl, 'g'), (del_, 'w')):
    for d, g in lab:
        if d['scalerank'] <= 4 and d['name_de']:
            x, y = project(g.centroid.x, g.centroid.y); labels.append([d['name_de'], round(x), round(y), int(d['scalerank']), kind])
world = dict(w=WORLD_W, h=WORLD_H, lon0=LON0, arcs=[delta([v for xy in a for v in xy]) for a in arcs], prov=prov, zones=zones, canals=canals, straits=straits,
             cities=[c[:7] + ([c[7]] if c[7] != c[0] else []) for c in keep], rivers=[[r, n, delta(p)] for r, n, p in line('ne_50m_rivers_lake_centerlines', 6, 6)],
             lakes=[[r, n, delta(p)] for r, n, p in line('ne_50m_lakes', 4, 5)], labels=labels)
s = json.dumps(world, ensure_ascii=False, separators=(',', ':')); open(f'{DATA}/world.json', 'w', encoding='utf-8').write(s)
json.dump([p['k'] for p in prov], open(f'{DATA}/provkeys.json', 'w'))
print('world.json', len(s) // 1024, 'KB', len(keep), 'Städte', len(zones), 'Seezonen')
