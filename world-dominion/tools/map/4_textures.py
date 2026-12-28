"""Schritt 4: Geländetextur in Kartenprojektion.
Höhen und Meerestiefen: Terrain Tiles auf AWS (Mapzen/Tilezen: GMTED2010 und ETOPO1), Zoomstufe 6 als DEM_DIR/6_x_y.png.
Bodenbedeckung: Natural Earth I (gemeinfrei). Ergebnis: eine Weltübersicht und Kacheln für die Nahansicht."""
import json, sys
import numpy as np
from concurrent.futures import ThreadPoolExecutor
from multiprocessing import Pool
from PIL import Image, ImageDraw
from scipy import ndimage
from common import *
Image.MAX_IMAGE_PIXELS = None
HERE = os.path.dirname(os.path.abspath(__file__)); DATA = f'{HERE}/../../src/assets/map'; DEM = os.environ.get('DEM_DIR', f'{NE}/../dem')
TW = int(os.environ.get('TW', 12288)); TH = round(TW * WORLD_H / WORLD_W); NX, NY = 8, 4; Z = 6; N = 2 ** Z * 256; ROWS = 45; BAND = 512
lons = LON0 + (np.arange(TW) + .5) / TW * 360; lats = np.array([inv_lat((r + .5) * WORLD_H / TH) for r in range(TH)])

def mosaic():
    a = np.zeros((ROWS * 256, N), np.float32)
    def one(t):
        x, y = t; b = np.asarray(Image.open(f'{DEM}/{Z}_{x}_{y}.png').convert('RGB'), np.float32); a[y * 256:y * 256 + 256, x * 256:x * 256 + 256] = b[..., 0] * 256 + b[..., 1] + b[..., 2] / 256 - 32768
    with ThreadPoolExecutor(4) as ex: list(ex.map(one, [(x, y) for y in range(ROWS) for x in range(64)]))
    return a
def mask():
    topo = json.load(open(f'{OUT}/topo.json')); A = topo['arcs']; f = TW / WORLD_W; im = Image.new('L', (TW, TH), 0); dr = ImageDraw.Draw(im)
    for g in next(iter(topo['objects'].values()))['geometries']:
        if g.get('type') is None: continue
        for poly in (g['arcs'] if g['type'] == 'MultiPolygon' else [g['arcs']]):
            pts = []
            for i in poly[0]: pts += (A[i] if i >= 0 else A[~i][::-1])
            dr.polygon([(x * f, y * f) for x, y in pts], fill=255)
    return np.asarray(im, np.uint8)
smooth = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
col = lambda *c: np.array(c, np.float32)
def band(r0):
    P = 48; a, b = max(0, r0 - P), min(TH, r0 + BAND + P); la = lats[a:b]
    my = (1 - np.arcsinh(np.tan(np.radians(la))) / np.pi) / 2 * N - .5; mx = ((lons + 180) % 360) / 360 * N - .5
    h = ndimage.map_coordinates(D, np.meshgrid(my, mx, indexing='ij'), order=1, mode='grid-wrap').astype(np.float32)
    l1 = L1[np.clip(((90 - la) / 180 * L1.shape[0]).astype(int), 0, L1.shape[0] - 1)][:, (((lons + 180) % 360) / 360 * L1.shape[1]).astype(int) % L1.shape[1]].astype(np.float32)
    l1 = np.stack([ndimage.gaussian_filter(l1[..., k], 2.4) for k in range(3)], -1); land = ndimage.gaussian_filter(M[a:b].astype(np.float32) / 255, .55)
    ax = 40075016 / TW * np.cos(np.radians(la))[:, None]; ay = np.abs(np.gradient(la))[:, None] * 111320 if len(la) > 1 else ax
    hl = np.maximum(h, -30); dzx = np.gradient(hl, axis=1) / ax; dzy = np.gradient(hl, axis=0) / ay; zf = 13.
    def shade(az, alt, k):
        sx, sy, sz = np.cos(alt) * np.sin(az), -np.cos(alt) * np.cos(az), np.sin(alt); n = np.sqrt((dzx * k) ** 2 + (dzy * k) ** 2 + 1); return (-dzx * k * sx - dzy * k * sy + sz) / n
    s1 = shade(np.radians(-45), np.radians(42), zf); s2 = shade(np.radians(-100), np.radians(55), zf * .7); s3 = shade(np.radians(10), np.radians(50), zf * .7)
    sh = .62 * s1 / np.sin(np.radians(42)) + .19 * s2 / np.sin(np.radians(55)) + .19 * s3 / np.sin(np.radians(50))
    ao = np.clip((hl - ndimage.gaussian_filter(hl, 7)) / 420, -.5, .5); slope = np.sqrt(dzx ** 2 + dzy ** 2) * zf
    # Bodenfarbe: Vegetation kräftiger, Schummerung des Vorbilds entfernt
    g = l1.mean(-1, keepdims=True); c = g + (l1 - g) * 1.2; c = c * (168 / np.maximum(ndimage.gaussian_filter(g[..., 0], 14), 60))[..., None] ** .42
    green = np.clip((l1[..., 1] - l1[..., 0]) / 22 + .1, 0, 1); c = c * (1 - .26 * green[..., None]) * col(.86, .85, .76)
    alat = np.abs(la)[:, None]; rock = smooth(.35, 1.5, slope) * smooth(350, 1700, hl) * .6 + smooth(2300, 4300, hl) * .28; c = c + (col(132, 118, 100) - c) * np.clip(rock, 0, .75)[..., None]
    snow = smooth(0, 900, hl - np.interp(alat, [0, 15, 30, 40, 47, 55, 62, 70, 84], [4900, 5300, 5400, 3900, 2900, 2000, 1300, 500, 60])) * .85; c = c + (col(236, 240, 244) - c) * snow[..., None]
    c = c * np.clip(.36 + .66 * sh + .22 * ao, .3, 1.5)[..., None]
    # Meer nach Tiefe, mit angedeutetem Bodenrelief
    d = np.maximum(-h, 0); k = np.log1p(d / 60) / np.log1p(6500 / 60); sea = np.stack([np.interp(k, [0, .25, .45, .7, 1], v) for v in ([74, 54, 36, 23, 13], [118, 96, 72, 49, 31], [134, 118, 95, 71, 50])], -1).astype(np.float32)
    dsx = np.gradient(h, axis=1) / ax; dsy = np.gradient(h, axis=0) / ay; sb = np.clip(1 + (-dsx * -.7 - dsy * -.7) * 0 + (dsx + dsy) * 5.5, .8, 1.22); sea = sea * sb[..., None]
    glow = ndimage.gaussian_filter(M[a:b].astype(np.float32) / 255, 9); sea = sea + col(38, 56, 56) * np.clip(glow * 1.5, 0, 1)[..., None] * .5
    o = np.clip(c * land[..., None] + sea * (1 - land[..., None]), 0, 255).astype(np.uint8); q = r0 - a; return r0, o[q:q + min(BAND, TH - r0)]
if __name__ == '__main__':
    os.makedirs(DATA, exist_ok=True); M = mask(); D = mosaic(); L1 = np.asarray(Image.open(f'{NE}/NE1_50M_SR_W/NE1_50M_SR_W/NE1_50M_SR_W.tif').convert('RGB'))
    img = np.zeros((TH, TW, 3), np.uint8)
    with Pool(4) as p:
        for r, o in p.imap_unordered(band, range(0, TH, BAND)): img[r:r + len(o)] = o
    im = Image.fromarray(img); im.save(f'{OUT}/gelaende.png', compress_level=1); W0 = 4096; o = im.resize((W0, round(W0 * TH / TW)), Image.LANCZOS); o.save(f'{DATA}/welt.webp', quality=74, method=5); print('welt', o.size, os.path.getsize(f'{DATA}/welt.webp') // 1024, 'KB')
    def tile(t):
        x, y = t; bx = (x * TW // NX, y * TH // NY, (x + 1) * TW // NX, (y + 1) * TH // NY); share = M[bx[1]:bx[3], bx[0]:bx[2]].mean() / 255; f = f'{DATA}/k{x}{y}.webp'
        if os.path.exists(f): os.remove(f)
        if share < .02: return 0
        im.crop(bx).save(f, quality=62, method=5); return os.path.getsize(f)
    with ThreadPoolExecutor(4) as ex: L = list(ex.map(tile, [(x, y) for y in range(NY) for x in range(NX)]))
    print('Kacheln', sum(1 for x in L if x), sum(L) // 1024, 'KB', [x // 1024 for x in L])
