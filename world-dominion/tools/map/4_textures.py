"""Schritt 4: Relief- und Geländetextur (Natural Earth Raster, gemeinfrei) in Kartenprojektion umrechnen."""
import numpy as np
from PIL import Image
from scipy import ndimage
from common import *
Image.MAX_IMAGE_PIXELS = None
HERE = os.path.dirname(os.path.abspath(__file__)); DATA = f'{HERE}/../../src/assets/map'; os.makedirs(DATA, exist_ok=True)
TW = 5400; TH = round(TW * WORLD_H / WORLD_W)
rows = np.array([inv_lat((r + .5) * WORLD_H / TH) for r in range(TH)]); lons = LON0 + (np.arange(TW) + .5) / TW * 360
def load(path, mode):
    im = Image.open(path).convert(mode).resize((TW, TW // 2), Image.LANCZOS); a = np.array(im, dtype=np.float32)
    return a[np.clip(((90 - rows) / 180 * a.shape[0]).astype(int), 0, a.shape[0] - 1)][:, (((lons + 180) % 360) / 360 * TW).astype(int) % TW]
sr = load(f'{NE}/SR_50M/SR_50M.tif', 'L'); ob = load(f'{NE}/OB_50M/OB_50M/OB_50M.tif', 'RGB'); n1 = load(f'{NE}/NE1_50M_SR_W/NE1_50M_SR_W/NE1_50M_SR_W.tif', 'RGB')
base = np.median(sr); sh = np.clip(1 + (sr - base) / 255 * 2.1, .35, 1.18)[..., None]
depth = ob.mean(2); lo, hi = np.percentile(depth, (3, 97)); d = np.clip((depth - lo) / (hi - lo), 0, 1)[..., None]
deep, shal = np.array([13, 24, 38.]), np.array([47, 78, 98.]); sea = deep + (shal - deep) * d ** 1.25
perg = np.array([226, 211, 178.]) * sh
gray = n1.mean(2, keepdims=True); nat = np.clip((gray + (n1 - gray) * 1.05) * np.array([.86, .84, .76]), 0, 255)
from PIL import ImageDraw
import json
topo = json.load(open(f'{OUT}/topo.json')); geos = next(iter(topo['objects'].values()))['geometries']; A = topo['arcs']; f = TW / WORLD_W
im = Image.new('L', (TW, TH), 0); dr = ImageDraw.Draw(im)
for g in geos:
    if g.get('type') is None: continue
    for poly in (g['arcs'] if g['type'] == 'MultiPolygon' else [g['arcs']]):
        pts = []
        for i in poly[0]: pts += (A[i] if i >= 0 else A[~i][::-1])
        dr.polygon([(x * f, y * f) for x, y in pts], fill=255)
m = ndimage.gaussian_filter(np.array(im, dtype=np.float32) / 255, .7)[..., None]
# weicher Küstenschimmer auf der Meerseite
glow = ndimage.gaussian_filter(np.array(im, dtype=np.float32) / 255, 7)[..., None]
sea = sea + np.array([60, 74, 78.]) * np.clip(glow * 1.3, 0, 1) * .55
for name, landc, q, w in (('relief', perg, 72, TW), ('natur', nat, 70, 4320)):
    o = Image.fromarray(np.clip(landc * m + sea * (1 - m), 0, 255).astype(np.uint8))
    if w != TW: o = o.resize((w, round(w * TH / TW)), Image.LANCZOS)
    o.save(f'{DATA}/{name}.webp', quality=q, method=5); print(name, o.size, os.path.getsize(f'{DATA}/{name}.webp') // 1024, 'KB')
