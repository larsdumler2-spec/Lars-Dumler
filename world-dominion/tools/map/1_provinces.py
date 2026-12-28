"""Schritt 1: Verwaltungseinheiten (Natural Earth, gemeinfrei) zu Spielprovinzen zusammenfassen/teilen."""
import json, math, os, random, re, sys
import numpy as np, shapely
from shapely.geometry import shape, Point, LineString, MultiPoint, box
from shapely.ops import unary_union, polygonize
from shapely import affinity
from common import *

os.makedirs(OUT, exist_ok=True)
blocks, cur = [], None
for ln in open(os.path.join(os.path.dirname(__file__), 'provinces.txt'), encoding='utf-8'):
    ln = ln.rstrip('\n')
    if not ln.strip() or ln.startswith('#'): continue
    if ln.startswith('== '): cur = dict(isos=ln[3:].split(), adm=False, provs=[], skip=[]); blocks.append(cur); continue
    if ln.startswith('-- '): cur['skip'] += ln[3:].split(','); continue
    if ln.strip() == 'adm': cur['adm'] = True; continue
    m = re.match(r'^(\+ )?([^@=%]+)', ln); name = m.group(2).strip(); rest = ln[m.end():]
    k = re.search(r'\[(.+)\]', name); name = re.sub(r'\s*\[.+\]', '', name)
    p = dict(name=name, slug=k.group(1) if k else slug(name), late=bool(m.group(1)), seeds=[], units=[], regions=[])
    for tok in re.findall(r'([@=%])([^@=%]+)', rest):
        v = tok[1].strip()
        if tok[0] == '@': p['seeds'].append(v)
        elif tok[0] == '=': p['units'].append(v)
        else: p['regions'].append(v)
    cur['provs'].append(p)

adm = {}
for d, s in records('ne_10m_admin_1_states_provinces'):
    adm.setdefault(d['adm0_a3'], []).append((d, s))
places = {}
for d, _ in records('ne_10m_populated_places'):
    for k in ('name', 'name_de', 'nameascii'):
        if d.get(k): places.setdefault((d['adm0_a3'], d[k]), (d['longitude'], d['latitude']))

def geom(s):
    g = shape(s.__geo_interface__)
    if not g.is_valid: g = shapely.make_valid(g); g = unary_union([x for x in getattr(g, 'geoms', [g]) if x.geom_type.endswith('Polygon')])
    parts = [affinity.translate(q, 360 if q.centroid.x < LON0 else 0) for q in getattr(g, 'geoms', [g])]
    # Teile, die über den Schnitt ragen, dort trennen
    out = []
    for q in parts:
        a, b, c, d = q.bounds
        if a < LON0 < c:
            l = q.intersection(box(-190, -90, LON0, 90)); r = q.intersection(box(LON0, -90, 200, 90))
            out += [affinity.translate(l, 360), r]
        else: out.append(q)
    return unary_union(out)

def frac(a, b, rnd, amp=0.13, minlen=0.12):
    """Fraktale Mittelpunktverschiebung: macht Teilungslinien geländeähnlich statt schnurgerade."""
    dx, dy = b[0]-a[0], b[1]-a[1]; L = math.hypot(dx, dy)
    if L < minlen: return [a]
    o = rnd.uniform(-amp, amp); m = ((a[0]+b[0])/2 - dy*o, (a[1]+b[1])/2 + dx*o)
    return frac(a, m, rnd, amp, minlen) + frac(m, b, rnd, amp, minlen)

def split(poly, seeds):
    """seeds: [(prov, (x,y))]; Rückgabe {prov: geometry}"""
    c = math.cos(math.radians(poly.centroid.y))
    P = affinity.scale(poly, c, 1, origin=(0, 0)); S = [(p, (x*c, y)) for p, (x, y) in seeds]
    vor = shapely.voronoi_polygons(MultiPoint([s for _, s in S]), extend_to=P.envelope.buffer(3), only_edges=True)
    lines = []
    for e in shapely.get_parts(shapely.get_parts(vor)):
        co = list(e.coords); rnd = random.Random(repr([round(v, 4) for v in sorted(co)[0]]))
        e = e.intersection(P.buffer(0.2))
        for ls in shapely.get_parts(e):
            q = list(ls.coords)
            if len(q) < 2: continue
            if q[0] > q[-1]: q = q[::-1]
            lines.append(LineString(frac(q[0], q[-1], rnd) + [q[-1]]))
    faces = polygonize(unary_union([P.boundary] + lines))
    res = {}
    for f in faces:
        r = f.representative_point()
        if not P.contains(r): continue
        i = min(range(len(S)), key=lambda i: math.hypot(S[i][1][0]-r.x, S[i][1][1]-r.y))
        res.setdefault(S[i][0], []).append(f)
    return {k: affinity.scale(unary_union(v), 1/c, 1, origin=(0, 0)) for k, v in res.items()}

def process(b):
    out, problems = {}, []
    units = []
    for iso in b['isos']:
        if iso not in adm: problems.append(f'ISO fehlt: {iso}'); continue
        for d, s in adm[iso]:
            nm = d['name'] or '?'
            if nm in b['skip']: continue
            units.append(dict(name=nm, region=d['region'] or '', de=d['name_de'], g=geom(s), iso=iso, used=False))
    prov_g = {}
    keys = []
    for p in b['provs']:
        key = f"{b['isos'][0]}.{p['slug']}"; p['key'] = key; keys.append(key); prov_g[key] = []
        assert key not in out, key
        out[key] = dict(key=key, iso=b['isos'][0], name=p['name'], late=p['late'])
        sd = []
        for v in p['seeds']:
            if re.match(r'^-?[\d.]+,-?[\d.]+$', v): sd.append(tuple(map(float, v.split(','))))
            else:
                hit = next((places[(i, v)] for i in b['isos'] if (i, v) in places), None)
                if hit: sd.append(hit)
                else: problems.append(f'Stadt fehlt: {b["isos"][0]} {v}')
        p['pts'] = [(x+360 if x < LON0 else x, y) for x, y in sd]
        for spec in p['units']:
            for nm in spec.split(','):
                hits = [u for u in units if u['name'] == nm.strip()]
                if not hits:   # Namen mit Komma
                    hits = [u for u in units if u['name'] == spec.strip()]
                    if not hits and not any(u['name'].startswith(nm.strip()) or nm.strip() in u['name'] for u in units if ',' in u['name']):
                        problems.append(f'Einheit fehlt: {key} "{nm}"')
                    hits = hits or [u for u in units if ',' in u['name'] and nm.strip() in u['name']]
                for u in hits:
                    if not u['used']: u['used'] = True; prov_g[key].append(u['g'])
        for rg in p['regions']:
            hits = [u for u in units if u['region'] == rg]
            if not hits: problems.append(f'Region fehlt: {key} "{rg}"')
            for u in hits:
                if not u['used']: u['used'] = True; prov_g[key].append(u['g'])
    rest = []
    seeds = [(p['key'], pt) for p in b['provs'] for pt in p['pts']]
    free = [u for u in units if not u['used']]
    owner = {}
    for sd in seeds:   # Saatpunkt -> Einheit
        if not free: problems.append(f'Saatpunkt ohne Einheit: {sd}'); continue
        pt = Point(sd[1]); ds = [u['g'].distance(pt) for u in free]; i = int(np.argmin(ds))
        if ds[i] > 1.2: problems.append(f'Saatpunkt weit weg: {sd} {ds[i]:.2f}')
        owner.setdefault(i, []).append(sd)
    for i, u in enumerate(free):
        sds = owner.get(i, [])
        provs = {k for k, _ in sds}
        if len(provs) == 1: prov_g[next(iter(provs))].append(u['g'])
        elif len(provs) > 1:
            for k, g in split(u['g'], sds).items(): prov_g[k].append(g)
        elif b['adm'] and slug(u['name']):
            key = f"{b['isos'][0]}.{slug(u['name'])}"
            if key in out: problems.append(f'doppelt {key}'); continue
            out[key] = dict(key=key, iso=b['isos'][0], name=u['de'] or u['name']); prov_g[key] = [u['g']]
        elif seeds:
            c = u['g'].centroid; cs = math.cos(math.radians(c.y))
            k = min(seeds, key=lambda s: math.hypot((s[1][0]-c.x)*cs, s[1][1]-c.y))[0]; prov_g[k].append(u['g'])
        else: rest.append(u['g'])
    # Reste (Kleinstaaten, namenlose Splitter) an die nächstgelegene Provinz des Blocks
    base = [(k, unary_union(v)) for k, v in prov_g.items() if v] if rest else []
    for g in rest: prov_g[min(base, key=lambda kv: kv[1].distance(g))[0]].append(g)
    for k, gs in list(prov_g.items()):
        if not gs: problems.append(f'leer: {k}'); out.pop(k); continue
        g = unary_union(gs); g = g.intersection(box(LON0, LAT0, LON1, LAT1))
        if g.is_empty: problems.append(f'außerhalb: {k}'); out.pop(k); continue
        out[k]['g'] = g
    return out, problems

from multiprocessing import Pool
with Pool(min(4, os.cpu_count() or 1)) as pool:
    res = pool.map(process, sorted(blocks, key=lambda b: -sum(len(adm.get(i, [])) for i in b['isos'])), chunksize=1)
out, problems = {}, []
for o, p in res: out.update(o); problems += p
used = {i for b in blocks for i in b['isos']}
print('nicht verwendete ISO:', sorted(set(adm) - used))
order = {b['isos'][0]: i for i, b in enumerate(blocks)}
# Nachträglich abgeteilte Provinzen stehen ganz hinten, damit die Nummern in alten Spielständen gültig bleiben
out = dict(sorted(out.items(), key=lambda kv: (kv[1].pop('late', False), order[kv[1]['iso']])))
print(len(out), 'Provinzen;', len(problems), 'Probleme'); print('\n'.join(problems))
def proj(g, key):
    p = shapely.transform(g, lambda a: np.array([project(x, y) for x, y in a]).round(1))
    # winzige, isolierte Atolle als kleines Achteck ergänzen, damit sie sichtbar und anklickbar bleiben
    p = shapely.make_valid(p)
    if key.split('.')[0] in ATOLLE and p.area < 4000:
        p = unary_union([p, max(shapely.get_parts(p), key=lambda q: q.area).representative_point().buffer(26, quad_segs=2)])
    return p
ATOLLE = {'UMI', 'NRU', 'IOT', 'BMU', 'MDV', 'MHL', 'SYC', 'PLW', 'FSM', 'KIR', 'TON', 'GUM', 'MNP', 'SPM'}
feats = [dict(type='Feature', properties={k: v for k, v in o.items() if k != 'g'}, geometry=json.loads(shapely.to_geojson(proj(o['g'], o['key'])))) for o in out.values()]
json.dump(dict(type='FeatureCollection', features=feats), open(f'{OUT}/provinces.geojson', 'w'))
