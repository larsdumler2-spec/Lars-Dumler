/**
 * Kartenansicht auf zwei Canvas-Ebenen: Die ruhende Ebene (Relief, Länder, Grenzen, Namen) wird gepuffert,
 * die bewegliche Ebene (Verbände, Gefechte, Auswahl) bei Bedarf neu gezeichnet. Die Karte läuft nach Osten und Westen endlos weiter.
 */
import type { World } from '../engine/world';
import { arcPath, buildGeo, provPath, zonePath, type Geo } from './geometry';
import { buildLabels, drawLabel, type Label } from './labels';

export interface Marker { x: number; y: number; draw(g: CanvasRenderingContext2D, x: number, y: number, t: number): void; hit?: { w: number; h: number; id: string } }
/** Was die Karte vom Spiel wissen muss; so kann dieselbe Ansicht Hauptmenü, Editor und Partie darstellen. */
export interface MapSource {
  prov: { o: string; c: string }[]; ver(): string; color(t: string): string; name(t: string): string; adj(t: string): string; cap(t: string): number;
  fill?(i: number): string | null; zoneFill?(z: number): string | null; hatch?(i: number): string | null; player?: string; labels?: boolean; cityName?(n: string): string | null; capitals?: Set<number>; terrain?: boolean; dim?: boolean;
}
export interface City { n: string; x: number; y: number; pop: number; p: number; rank: number; cap: boolean; en?: string }
const clamp = (v: number, a: number, b: number) => v < a ? a : v > b ? b : v;

export class MapView {
  W: World; geo: Geo; cities: City[]; host: HTMLElement; base = document.createElement('canvas'); top = document.createElement('canvas'); buf = document.createElement('canvas');
  cam = { x: 36800, y: 11500, z: .055 }; vw = 1; vh = 1; dpr = 1; src: MapSource | null = null; img: { relief?: CanvasImageSource; natur?: CanvasImageSource } = {};
  private bufCam: { x: number; y: number; z: number; key: string; m: number } | null = null; private labels: Label[] = []; private labVer = ''; private fills: { key: string; m: Map<string, Path2D> } | null = null; private raf = 0; private dirty = true; private baseDirty = true; private lastMove = 0;
  sel = -1; hover = -1; selTag: string | null = null; selZone = -1; markers: ((g: CanvasRenderingContext2D, v: MapView, t: number) => void) | null = null; animate = false; frame: ((dt: number) => void) | null = null; private last = 0; private anim: { t: number; d: number; a: number[]; b: number[] } | null = null;
  onClick: ((p: { x: number; y: number; prov: number; zone: number; button: number; shift: boolean; touch: boolean }) => void) | null = null; onHover: ((p: { x: number; y: number; prov: number; zone: number } | null) => void) | null = null; onBox: ((a: number[], b: number[], add: boolean) => void) | null = null; interactive = true; box: number[] | null = null; private ptr = new Map<number, { x: number; y: number }>(); private down: { x: number; y: number; cx: number; cy: number; moved: boolean; box: boolean; btn: number } | null = null; private pinch: { d: number; z: number } | null = null; private vel = { x: 0, y: 0 }; private ro: ResizeObserver; private hoverT = 0; dead = false;

  constructor(host: HTMLElement, W: World, geo?: Geo) {
    this.W = W; this.geo = geo ?? buildGeo(W); this.host = host; this.cities = W.raw.cities.map(c => ({ n: c[0], x: c[1], y: c[2], pop: c[3], p: c[4], rank: c[5], cap: !!c[6], en: c[7] }));
    for (const c of [this.base, this.top]) { c.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block'; host.appendChild(c); } this.top.style.touchAction = 'none'; this.top.style.outline = 'none';
    this.ro = new ResizeObserver(() => this.resize()); this.ro.observe(host); this.resize(); this.bind(); const loop = (t: number) => { if (this.dead) return; this.raf = requestAnimationFrame(loop); this.step(t); }; this.raf = requestAnimationFrame(loop);
  }
  destroy() { this.dead = true; cancelAnimationFrame(this.raf); this.ro.disconnect(); this.base.remove(); this.top.remove(); window.removeEventListener('pointerup', this.up); window.removeEventListener('pointercancel', this.up); }
  setSource(s: MapSource) { this.src = s; this.fills = null; this.labVer = ''; this.invalidate(); }
  invalidate() { this.baseDirty = true; this.dirty = true; } redraw() { this.dirty = true; }
  get zmin() { return Math.max(this.vh / this.geo.h, this.vw / this.geo.w * .75, .012); } get zmax() { return .75; }
  private resize() { const r = this.host.getBoundingClientRect(); this.vw = Math.max(1, r.width); this.vh = Math.max(1, r.height); this.dpr = Math.min(2, window.devicePixelRatio || 1); for (const c of [this.base, this.top]) { c.width = Math.round(this.vw * this.dpr); c.height = Math.round(this.vh * this.dpr); } this.bufCam = null; this.clampCam(); this.invalidate(); }
  private clampCam() { const c = this.cam; c.z = clamp(c.z, this.zmin, this.zmax); const h = this.vh / 2 / c.z; c.y = this.geo.h <= 2 * h ? this.geo.h / 2 : clamp(c.y, h, this.geo.h - h); c.x = ((c.x % this.geo.w) + this.geo.w) % this.geo.w; }
  toWorld(x: number, y: number): [number, number] { return [this.cam.x + (x - this.vw / 2) / this.cam.z, this.cam.y + (y - this.vh / 2) / this.cam.z]; }
  /** Weltkoordinate → Bildschirm, nächstgelegene Wiederholung der Karte */
  toScreen(x: number, y: number): [number, number] { let dx = x - this.cam.x; const w = this.geo.w; if (dx > w / 2) dx -= w; else if (dx < -w / 2) dx += w; return [dx * this.cam.z + this.vw / 2, (y - this.cam.y) * this.cam.z + this.vh / 2]; }
  flyTo(x: number, y: number, z = this.cam.z, d = 700) { let bx = x; const w = this.geo.w; if (bx - this.cam.x > w / 2) bx -= w; else if (bx - this.cam.x < -w / 2) bx += w; if (!d || matchMedia('(prefers-reduced-motion: reduce)').matches) { this.cam = { x, y, z }; this.clampCam(); this.dirty = true; return; } this.anim = { t: performance.now(), d, a: [this.cam.x, this.cam.y, Math.log(this.cam.z)], b: [bx, y, Math.log(clamp(z, this.zmin, this.zmax))] }; }
  zoomAt(f: number, x = this.vw / 2, y = this.vh / 2) { const [wx, wy] = this.toWorld(x, y); this.cam.z = clamp(this.cam.z * f, this.zmin, this.zmax); this.cam.x = wx - (x - this.vw / 2) / this.cam.z; this.cam.y = wy - (y - this.vh / 2) / this.cam.z; this.clampCam(); this.anim = null; this.lastMove = performance.now(); this.dirty = true; }
  provAt(x: number, y: number): number { let [wx, wy] = this.toWorld(x, y); wx = ((wx % this.geo.w) + this.geo.w) % this.geo.w; const g = this.top.getContext('2d')!; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); let r = -1; for (let i = 0; i < this.geo.box.length; i++) { const b = this.geo.box[i]; if (wx < b[0] || wx > b[2] || wy < b[1] || wy > b[3]) continue; if (g.isPointInPath(provPath(this.W, this.geo, i, 0), wx, wy)) { r = i; break; } } g.restore(); return r; }
  zoneAt(x: number, y: number): number { let [wx, wy] = this.toWorld(x, y); wx = ((wx % this.geo.w) + this.geo.w) % this.geo.w; const g = this.top.getContext('2d')!; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); let r = -1; for (let i = 0; i < this.geo.zbox.length; i++) { const b = this.geo.zbox[i]; if (wx < b[0] || wx > b[2] || wy < b[1] || wy > b[3]) continue; if (g.isPointInPath(zonePath(this.W, i, 1), wx, wy)) { r = i; break; } } g.restore(); return r; }

  // ------------------------------------------------------------------ Eingabe
  private bind() {
    const t = this.top; const pos = (e: PointerEvent | WheelEvent) => { const r = t.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    t.addEventListener('contextmenu', e => e.preventDefault());
    t.addEventListener('wheel', e => { if (!this.interactive) return; e.preventDefault(); const p = pos(e); this.zoomAt(Math.exp(-clamp(e.deltaY * (e.deltaMode ? 24 : 1), -240, 240) * .0021), p.x, p.y); }, { passive: false });
    t.addEventListener('pointerdown', e => { if (!this.interactive) return; const p = pos(e); this.ptr.set(e.pointerId, p); this.anim = null; this.vel = { x: 0, y: 0 }; if (this.ptr.size === 1) this.down = { ...p, cx: this.cam.x, cy: this.cam.y, moved: false, box: e.shiftKey && e.button === 0 && !!this.onBox, btn: e.button }; else if (this.ptr.size === 2) { const [a, b] = [...this.ptr.values()]; this.pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), z: this.cam.z }; if (this.down) this.down.moved = true; } });
    t.addEventListener('pointermove', e => {
      const p = pos(e); if (this.ptr.has(e.pointerId)) { const o = this.ptr.get(e.pointerId)!; const dx = p.x - o.x, dy = p.y - o.y; this.ptr.set(e.pointerId, p);
        if (this.ptr.size >= 2 && this.pinch) { const [a, b] = [...this.ptr.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y); this.cam.x -= dx / 2 / this.cam.z; this.cam.y -= dy / 2 / this.cam.z; this.zoomAt(clamp(d / this.pinch.d * this.pinch.z, this.zmin, this.zmax) / this.cam.z, (a.x + b.x) / 2, (a.y + b.y) / 2); return; }
        if (this.down) { if (!this.down.moved && Math.hypot(p.x - this.down.x, p.y - this.down.y) > (e.pointerType === 'touch' ? 9 : 4)) { this.down.moved = true; } if (this.down.moved) { if (this.down.box) this.box = [this.down.x, this.down.y, p.x, p.y]; else { this.cam.x -= dx / this.cam.z; this.cam.y -= dy / this.cam.z; this.vel = { x: this.vel.x * .6 + dx * .4, y: this.vel.y * .6 + dy * .4 }; this.clampCam(); this.lastMove = performance.now(); t.style.cursor = 'grabbing'; } this.dirty = true; } } return; }
      if (e.pointerType !== 'touch' && performance.now() - this.hoverT > 30) { this.hoverT = performance.now(); const pr = this.provAt(p.x, p.y), z = pr < 0 ? this.zoneAt(p.x, p.y) : -1; if (pr !== this.hover) { this.hover = pr; this.dirty = true; } this.onHover?.({ x: p.x, y: p.y, prov: pr, zone: z }); }
    });
    t.addEventListener('pointerleave', () => { this.hover = -1; this.onHover?.(null); this.dirty = true; });
    t.addEventListener('pointerup', e => { if (!this.interactive || !this.down || !this.ptr.has(e.pointerId)) return; const p = pos(e), d = this.down; if (!d.moved && this.ptr.size === 1) { const pr = this.provAt(p.x, p.y); this.onClick?.({ x: p.x, y: p.y, prov: pr, zone: pr < 0 ? this.zoneAt(p.x, p.y) : -1, button: d.btn, shift: e.shiftKey, touch: e.pointerType === 'touch' }); } else if (d.box && this.box) { const b = this.box; this.onBox?.([Math.min(b[0], b[2]), Math.min(b[1], b[3])], [Math.max(b[0], b[2]), Math.max(b[1], b[3])], e.ctrlKey || e.metaKey); } });
    window.addEventListener('pointerup', this.up); window.addEventListener('pointercancel', this.up);
  }
  private up = (e: PointerEvent) => { if (!this.ptr.delete(e.pointerId)) return; if (this.ptr.size < 2) this.pinch = null; if (!this.ptr.size) { this.down = null; this.box = null; this.top.style.cursor = ''; this.dirty = true; } };

  // ------------------------------------------------------------------ Bildaufbau
  private step(t: number) {
    const dt = Math.min(100, t - this.last); this.last = t; this.frame?.(dt);
    if (this.anim) { const q = clamp((performance.now() - this.anim.t) / this.anim.d, 0, 1), e = q < .5 ? 4 * q ** 3 : 1 - (-2 * q + 2) ** 3 / 2; const { a, b } = this.anim; this.cam = { x: a[0] + (b[0] - a[0]) * e, y: a[1] + (b[1] - a[1]) * e, z: Math.exp(a[2] + (b[2] - a[2]) * e) }; if (q >= 1) this.anim = null; this.clampCam(); this.lastMove = performance.now(); this.dirty = true; }
    else if (!this.ptr.size && Math.hypot(this.vel.x, this.vel.y) > .4) { this.cam.x -= this.vel.x / this.cam.z; this.cam.y -= this.vel.y / this.cam.z; this.vel.x *= .9; this.vel.y *= .9; this.clampCam(); this.lastMove = performance.now(); this.dirty = true; }
    if (!this.src) return; if (this.animate) this.dirty = true; if (!this.dirty && this.bufOk()) return; this.dirty = false; this.paint(t);
  }
  private key() { return this.src!.ver(); }
  private bufOk() { const b = this.bufCam; return !!b && !this.baseDirty && b.key === this.key() && Math.abs(b.z / this.cam.z - 1) < .002; }
  private paint(t: number) {
    const b = this.bufCam, c = this.cam; const k = this.key(); let need = !b || this.baseDirty || b.key !== k; const still = performance.now() - this.lastMove > 130;
    if (b) { const r = c.z / b.z; let dx = c.x - b.x; const w = this.geo.w; if (dx > w / 2) dx -= w; else if (dx < -w / 2) dx += w; const mx = (this.vw * b.m / b.z - this.vw / c.z) / 2, my = (this.vh * b.m / b.z - this.vh / c.z) / 2; if (Math.abs(dx) > mx || Math.abs(c.y - b.y) > my + 1 && !this.edge()) need = true; if (still && Math.abs(r - 1) > .002) need = true; if (r > 2.2 || r < .72) need = true; if (!still && Math.abs(r - 1) > .002) this.dirty = true; }
    if (need) { this.renderBase(k); this.baseDirty = false; }
    const g = this.base.getContext('2d')!, q = this.bufCam!, r = c.z / q.z; let dx = q.x - c.x; const w = this.geo.w; if (dx > w / 2) dx -= w; else if (dx < -w / 2) dx += w; g.setTransform(1, 0, 0, 1, 0, 0); if (Math.abs(r - 1) > .01) { g.fillStyle = '#10202f'; g.fillRect(0, 0, this.base.width, this.base.height); } const bw = this.buf.width * r, bh = this.buf.height * r; g.imageSmoothingEnabled = true; g.drawImage(this.buf, (this.vw / 2 + dx * c.z) * this.dpr - bw / 2, (this.vh / 2 + (q.y - c.y) * c.z) * this.dpr - bh / 2, bw, bh);
    this.renderTop(t);
  }
  private edge() { const h = this.vh / 2 / this.cam.z; return this.cam.y - h <= 1 || this.cam.y + h >= this.geo.h - 1; }
  /** Zeichenbefehle für jede sichtbare Wiederholung der Karte ausführen */
  private each(cam: { x: number; y: number; z: number }, w: number, h: number, D: number, g: CanvasRenderingContext2D, f: (view: [number, number, number, number]) => void) { const W0 = this.geo.w, hx = w / 2 / cam.z, hy = h / 2 / cam.z; for (let k = -1; k <= 1; k++) { const x0 = cam.x - hx - k * W0, x1 = cam.x + hx - k * W0; if (x1 < 0 || x0 > W0) continue; g.save(); g.setTransform(cam.z * D, 0, 0, cam.z * D, (w / 2 - (cam.x - k * W0) * cam.z) * D, (h / 2 - cam.y * cam.z) * D); f([x0, cam.y - hy, x1, cam.y + hy]); g.restore(); } }
  private renderBase(key: string) {
    const s = this.src!, m = 1.35, cam = { ...this.cam }, D = this.dpr, w = this.vw * m, h = this.vh * m; this.buf.width = Math.round(w * D); this.buf.height = Math.round(h * D); const g = this.buf.getContext('2d', { alpha: false })!; const z = cam.z, lod = z < .05 ? 2 : z < .16 ? 1 : 0, G = this.geo; g.fillStyle = '#13283a'; g.fillRect(0, 0, this.buf.width, this.buf.height); g.imageSmoothingQuality = 'high';
    const vis = (b: number[], v: number[]) => b[2] >= v[0] && b[0] <= v[2] && b[3] >= v[1] && b[1] <= v[3]; const px = 1 / z; const img = s.terrain ? this.img.natur ?? this.img.relief : this.img.relief ?? this.img.natur;
    this.each(cam, w, h, D, g, v => {
      if (img) g.drawImage(img, 0, 0, G.w, G.h); else { g.fillStyle = '#e4d9b8'; for (let i = 0; i < G.box.length; i++) if (vis(G.box[i], v)) g.fill(provPath(this.W, G, i, lod)); }
      if (s.zoneFill) for (let i = 0; i < G.zbox.length; i++) { if (!vis(G.zbox[i], v)) continue; const f = s.zoneFill(i); if (f) { g.fillStyle = f; g.fill(zonePath(this.W, i, 1)); } }
      // Länderflächen: farbig lasiert, damit Relief und Papier sichtbar bleiben
      const fill = (i: number) => s.fill ? s.fill(i) : s.terrain ? null : s.color(s.prov[i].o);
      g.globalCompositeOperation = 'multiply'; if (z < .05) { if (this.fills?.key !== key + lod) { const mm = new Map<string, Path2D>(); for (let i = 0; i < G.box.length; i++) { const f = fill(i); if (!f) continue; let p = mm.get(f); if (!p) mm.set(f, p = new Path2D()); p.addPath(provPath(this.W, G, i, lod)); } this.fills = { key: key + lod, m: mm }; } for (const [f, p] of this.fills.m) { g.fillStyle = f; g.fill(p); } } else for (let i = 0; i < G.box.length; i++) { if (!vis(G.box[i], v)) continue; const f = fill(i); if (f) { g.fillStyle = f; g.fill(provPath(this.W, G, i, lod)); } }
      g.globalCompositeOperation = 'source-over';
      // Besetzte Gebiete schraffieren
      for (let i = 0; i < G.box.length; i++) { const hc = s.hatch?.(i); if (!hc || !vis(G.box[i], v)) continue; const pt = hatch(g, hc); if (pt) { pt.setTransform(new DOMMatrix().scale(px / D)); g.fillStyle = pt; g.fill(provPath(this.W, G, i, lod)); } }
      // Gewässer
      if (z > .02) { g.strokeStyle = 'rgba(45,84,112,.62)'; g.lineCap = 'round'; for (const r of G.rivers) { if (r.r > (z < .035 ? 2 : z < .06 ? 3 : z < .12 ? 5 : 9) || !vis(r.box, v)) continue; g.lineWidth = px * clamp(2.1 - r.r * .24, .5, 2) * clamp(z / .07, .55, 1.7); g.stroke(r.path); } g.fillStyle = '#2d5470'; for (const l of G.lakes) if (l.size * z > 5) g.fill(l.path); }
      // Grenzen
      const coast = new Path2D(), inner = new Path2D(), outer = new Path2D(), mine = new Path2D(), front = new Path2D(); for (const a of G.arcs) { if (a.a < 0 || !vis(a.box, v)) continue; const p = arcPath(a, lod); if (a.b < 0) { coast.addPath(p); continue; } const A = s.prov[a.a], B = s.prov[a.b]; if (A.o !== B.o) { outer.addPath(p); if (s.player && (A.o === s.player || B.o === s.player)) mine.addPath(p); } else inner.addPath(p); if (A.c !== B.c && (A.c !== A.o || B.c !== B.o)) front.addPath(p); }
      g.lineJoin = 'round'; g.lineCap = 'round'; if (z > .045) { g.strokeStyle = `rgba(62,44,28,${clamp((z - .04) * 5, .12, .42)})`; g.lineWidth = px * .8; g.stroke(inner); }
      g.strokeStyle = 'rgba(20,30,40,.5)'; g.lineWidth = px * clamp(z * 26, .6, 1.5); g.stroke(coast); g.strokeStyle = 'rgba(56,30,16,.26)'; g.lineWidth = px * clamp(z * 70, 2, 5.5); g.stroke(outer); g.strokeStyle = 'rgba(40,20,12,.88)'; g.lineWidth = px * clamp(z * 20, .7, 1.7); g.stroke(outer);
      if (s.player) { g.strokeStyle = 'rgba(226,182,86,.5)'; g.lineWidth = px * clamp(z * 60, 2, 5); g.stroke(mine); g.strokeStyle = 'rgba(92,58,18,.95)'; g.lineWidth = px * clamp(z * 20, .8, 1.6); g.stroke(mine); } g.strokeStyle = 'rgba(158,34,26,.9)'; g.lineWidth = px * 1.7; g.setLineDash([px * 5, px * 4]); g.stroke(front); g.setLineDash([]);
      if (s.zoneFill || z > .09) { g.strokeStyle = 'rgba(190,215,230,.13)'; g.lineWidth = px; for (const a of G.arcs) if (a.a < 0 && vis(a.box, v)) g.stroke(arcPath(a, lod)); }
    });
    if (s.labels !== false) { if (this.labVer !== key.split('#')[0]) { this.labels = buildLabels(this.W, s); this.labVer = key.split('#')[0]; } this.drawText(g, cam, w, h, D); }
    this.bufCam = { ...cam, key, m }; g.setTransform(1, 0, 0, 1, 0, 0);
  }
  private drawText(g: CanvasRenderingContext2D, cam: { x: number; y: number; z: number }, w: number, h: number, D: number) {
    const z = cam.z, W0 = this.geo.w; const boxes: number[][] = []; const free = (x: number, y: number, a: number, b: number) => { for (const q of boxes) if (x < q[2] && x + a > q[0] && y < q[3] && y + b > q[1]) return false; boxes.push([x, y, x + a, y + b]); return true; };
    for (const k of [-1, 0, 1]) {
      const ox = w / 2 - (cam.x - k * W0) * z, oy = h / 2 - cam.y * z; if (ox + W0 * z < 0 || ox > w) continue; const s = this.src!;
      if (z > .028) { g.setTransform(D, 0, 0, D, 0, 0); g.textAlign = 'center'; g.textBaseline = 'middle'; for (const [t, x, y, r, kind] of this.W.raw.labels) { if (r > (z < .04 ? 0 : z < .08 ? 2 : z < .15 ? 4 : 9)) continue; const sx = x * z + ox, sy = y * z + oy; if (sx < -80 || sx > w + 80 || sy < -20 || sy > h + 20) continue; const sea = kind === 'w'; if (!sea && z < .07) continue; const fs = sea ? clamp(17 - r * 1.6, 10.5, 18) : 11; g.font = `italic ${fs}px "Alegreya Variable", serif`; g.fillStyle = sea ? 'rgba(176,205,222,.62)' : 'rgba(66,48,30,.55)'; g.fillText(t, sx, sy); } }
      for (const l of this.labels) { const px = l.size * z; if (px < 8.5) continue; const sx = l.x * z + ox, sy = l.y * z + oy, R = l.w * z / 2 + 40; if (sx < -R || sx > w + R || sy < -R || sy > h + R) continue; const a = (px > 90 ? clamp(1 - (px - 90) / 130, .16, 1) : 1) * .82; drawLabel(g, l, z, ox, oy, a, D); }
      g.setTransform(D, 0, 0, D, 0, 0); if (z < .05) continue; const lim = z < .07 ? 1 : z < .1 ? 2 : z < .15 ? 4 : z < .24 ? 6 : 9; g.textBaseline = 'middle';
      for (const c of this.cities) { const cap = s.capitals ? s.capitals.has(c.p) && c === this.capCity(c.p) : c.cap; if (c.rank > lim && !(cap && z > .055)) continue; const x = c.x * z + ox, y = c.y * z + oy; if (x < -10 || x > w + 10 || y < -10 || y > h + 10) continue; const n = s.cityName ? s.cityName(c.n) : c.n; if (!n) continue; const fs = cap ? 13 : c.rank < 3 ? 12 : 11; g.font = `${cap ? 700 : 500} ${fs}px "Alegreya Sans", sans-serif`; const tw = g.measureText(n).width; const r = cap ? 3.6 : c.rank < 3 ? 2.6 : 1.9; const show = free(x - 3, y - 7, tw + 12, 14); if (!show && !cap) continue; g.beginPath(); if (cap) star(g, x, y, 5.2); else g.arc(x, y, r, 0, 7); g.fillStyle = cap ? '#7c1d17' : '#2b2017'; g.fill(); g.strokeStyle = 'rgba(247,238,215,.95)'; g.lineWidth = 1.1; g.stroke(); if (!show) continue; g.textAlign = 'left'; g.lineWidth = 3; g.strokeStyle = 'rgba(247,238,215,.72)'; g.lineJoin = 'round'; g.strokeText(n, x + 7, y + .5); g.fillStyle = '#21180f'; g.fillText(n, x + 7, y + .5); }
    }
  }
  private capC = new Map<number, City | null>(); capCity(p: number): City | null { let r = this.capC.get(p); if (r === undefined) { const l = this.cities.filter(c => c.p === p).sort((a, b) => a.rank - b.rank || b.pop - a.pop); r = l[0] ?? null; this.capC.set(p, r); } return r; }
  private renderTop(t: number) {
    const g = this.top.getContext('2d')!, D = this.dpr, z = this.cam.z; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.top.width, this.top.height); const s = this.src!; const lod = z < .16 ? 1 : 0;
    this.each(this.cam, this.vw, this.vh, D, g, () => { const px = 1 / z; g.lineJoin = 'round'; if (this.selTag && !s.player || this.selTag && this.selTag !== s.player) { const p = new Path2D(); for (const a of this.geo.arcs) { if (a.a < 0) continue; const x = s.prov[a.a].o === this.selTag, y = a.b >= 0 && s.prov[a.b].o === this.selTag; if (x !== y) p.addPath(arcPath(a, lod)); } g.strokeStyle = 'rgba(255,244,214,.9)'; g.lineWidth = px * 2.2; g.stroke(p); }
      if (this.selZone >= 0) { g.fillStyle = 'rgba(200,225,240,.13)'; g.strokeStyle = 'rgba(222,190,110,.9)'; g.lineWidth = px * 1.6; const p = zonePath(this.W, this.selZone, 1); g.fill(p); g.stroke(p); }
      if (this.hover >= 0 && this.interactive) { const p = provPath(this.W, this.geo, this.hover, lod); g.fillStyle = 'rgba(255,248,225,.16)'; g.fill(p); g.strokeStyle = 'rgba(255,248,225,.55)'; g.lineWidth = px * 1.2; g.stroke(p); } if (this.sel >= 0) { const p = provPath(this.W, this.geo, this.sel, lod); g.fillStyle = 'rgba(255,240,190,.16)'; g.fill(p); g.strokeStyle = '#ffe9ac'; g.lineWidth = px * 2.6; g.stroke(p); g.strokeStyle = 'rgba(60,34,12,.9)'; g.lineWidth = px * .9; g.stroke(p); } });
    g.setTransform(D, 0, 0, D, 0, 0); this.markers?.(g, this, t); if (this.box) { const b = this.box; g.strokeStyle = '#f0d28a'; g.fillStyle = 'rgba(240,210,138,.12)'; g.lineWidth = 1.2; g.setLineDash([5, 4]); g.fillRect(b[0], b[1], b[2] - b[0], b[3] - b[1]); g.strokeRect(b[0], b[1], b[2] - b[0], b[3] - b[1]); g.setLineDash([]); }
  }
}
export function star(g: CanvasRenderingContext2D, x: number, y: number, r: number) { for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .45 : r; if (i) g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); else g.moveTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); }
const hc = new Map<string, CanvasPattern | null>();
function hatch(g: CanvasRenderingContext2D, c: string): CanvasPattern | null { let p = hc.get(c); if (p === undefined) { const k = document.createElement('canvas'); k.width = k.height = 14; const q = k.getContext('2d')!; q.strokeStyle = c; q.lineWidth = 4.4; for (const o of [-14, 0, 14]) { q.beginPath(); q.moveTo(o - 2, 16); q.lineTo(o + 16, -2); q.stroke(); } p = g.createPattern(k, 'repeat'); hc.set(c, p); } return p; }
