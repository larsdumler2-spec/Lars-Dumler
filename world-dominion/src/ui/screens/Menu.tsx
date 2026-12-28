import { useEffect, useRef, useState } from 'react';
import { Shell } from './Setup';
import { Btn } from '../kit';
import { Book } from '../handbuch';
import { startCourse } from '../game/tutorial';
import { app, useApp, type Screen } from '../store';
import { MapView, type MapSource } from '../../map/view';
import { W } from '../../engine/world';
import { SCENARIOS } from '../../scenarios';
import { parseOwners } from '../../engine/create';
import { capitalOf, seatOf } from '../../data/capitals';
import { COUNTRIES } from '../../data/countries';
import { t, type Key } from '../../i18n';
import { getSave, listSaves, type SaveMeta } from '../../save/db';
import { settings } from '../../save/settings';
import { fmtDate } from '../../engine/util';
import type { ScenarioDef } from '../../scenarios/types';

/** Nur Eigentümer, Namen und Farben eines Szenarios, ohne Simulation */
export function staticSource(def: ScenarioDef, labels = true): MapSource {
  const own = parseOwners(def.owners), cd = Object.fromEntries(def.c.map(c => [c.tag, c])); const caps = new Set<number>(); for (const t of new Set(own)) { const k = W.ix[cd[t!]?.cap ?? capitalOf(t!, def.year)]; if (k !== undefined) caps.add(k); } const prov = own.map(o => ({ o: o!, c: o! }));
  return { prov, ver: () => def.id + '#', labels, capitals: caps, seat: p => seatOf(W.P[p].key, def.year), color: k => cd[k]?.color ?? COUNTRIES[k]?.color ?? '#999', name: k => cd[k]?.name ?? COUNTRIES[k]?.name ?? k, adj: k => cd[k]?.adj ?? COUNTRIES[k]?.adj ?? '', cap: k => W.ix[cd[k]?.cap ?? capitalOf(k, def.year)] ?? 0 };
}
const SPOTS: [number, number][] = []; const PLACES = ['London', 'Berlin', 'Moskau', 'Konstantinopel', 'Istanbul', 'Kairo', 'Neu-Delhi', 'Tokio', 'Washington, D.C.', 'Rio de Janeiro', 'Kapstadt', 'Peking', 'Paris', 'Rom', 'Singapur', 'New York City', 'Madrid', 'Warschau', 'Wien'];
/** Lebender Kartenhintergrund: Grenzen wechseln durch die Epochen, Nachrichtenlinien und Marker pulsieren. */
export function Backdrop() {
  const ref = useRef<HTMLDivElement>(null); const [ep, setEp] = useState(0); const list = SCENARIOS.filter(s => s.status !== 'editor');
  useEffect(() => { const v = new MapView(ref.current!, W, app.geo!); v.interactive = false; v.img = app.img; v.top.style.pointerEvents = 'none'; const still = !settings.motion || matchMedia('(prefers-reduced-motion: reduce)').matches; v.cam = { x: 38200, y: 10600, z: Math.max(.042, innerWidth / 26000) }; let i = Math.max(0, list.findIndex(s => s.id === '1936')); const srcs = new Map<string, MapSource>(); const set = () => { const d = list[i]; let q = srcs.get(d.id); if (!q) srcs.set(d.id, q = staticSource(d)); v.setSource(q); setEp(i); }; set();
    SPOTS.length = 0; for (const n of PLACES) { const c = v.cities.find(c => c.n === n); if (c) SPOTS.push([c.x, c.y]); } v.animate = !still; if (!still) v.frame = dt => { v.cam.x += dt * .22; v.cam.y = 10800 + Math.sin(performance.now() / 38000) * 900; };
    v.markers = (g, w, T) => { const col = 'rgba(122,30,22,'; for (let k = 0; k < SPOTS.length; k++) { const [x, y] = w.toScreen(...SPOTS[k]); if (x < -60 || x > w.vw + 60) continue; const q = ((T / 2600 + k * .37) % 1); g.beginPath(); g.arc(x, y, 3 + q * 15, 0, 7); g.strokeStyle = col + (1 - q) * .6 + ')'; g.lineWidth = 1.4; g.stroke(); } for (let k = 0; k + 1 < SPOTS.length; k += 2) { const a = w.toScreen(...SPOTS[k]), b = w.toScreen(...SPOTS[(k * 5 + 3) % SPOTS.length]); const L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 60 || L > w.vw) continue; g.beginPath(); g.moveTo(...a); g.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - L * .22, ...b); g.setLineDash([7, 8]); g.lineDashOffset = -T / 55; g.strokeStyle = 'rgba(96,32,20,.5)'; g.lineWidth = 1.4; g.stroke(); g.setLineDash([]); } };
    const iv = list.length > 1 ? setInterval(() => { const el = ref.current; if (!el) return; el.style.opacity = '.0'; setTimeout(() => { i = (i + 1) % list.length; set(); setTimeout(() => { if (ref.current) ref.current.style.opacity = '1'; }, 120); }, 900); }, 14000) : 0; return () => { clearInterval(iv); v.destroy(); }; }, []);
  return <div className="backdrop" aria-hidden><div className="bmap" ref={ref} />{settings.clouds && <Clouds />}<div className="vign" /><Rose /><div className="epoch">{list[ep]?.year}</div></div>;
}
function Clouds() {
  const r = useRef<HTMLCanvasElement>(null); useEffect(() => { const c = r.current!; const N = 512; c.width = N * 2; c.height = N; const g = c.getContext('2d')!; const im = g.createImageData(N * 2, N); const L: Float32Array[] = []; const O = 7; for (let o = 0; o < O; o++) { const n = 3 << o, a = new Float32Array(n * n * 2); for (let i = 0; i < a.length; i++) a[i] = Math.random(); L.push(a); } const sm = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
    const no = (x: number, y: number, o0: number, o1: number) => { let v = 0, a = .5, q = 0; for (let o = o0; o < o1; o++) { const n = 3 << o; let fx = x * n, fy = y * n; fx = ((fx % (2 * n)) + 2 * n) % (2 * n); fy = ((fy % n) + n) % n; const x0 = fx | 0, y0 = fy | 0, tx = sm(fx - x0), ty = sm(fy - y0), A = L[o], x1 = (x0 + 1) % (2 * n), y1 = (y0 + 1) % n, w = 2 * n; v += a * ((A[y0 * w + x0] * (1 - tx) + A[y0 * w + x1] * tx) * (1 - ty) + (A[y1 * w + x0] * (1 - tx) + A[y1 * w + x1] * tx) * ty); q += a; a *= .56; } return v / q; };
    for (let y = 0; y < N; y++) for (let x = 0; x < N * 2; x++) { const u = x / N, v = y / N; const wx = no(u + .31, v + .17, 1, 4) - .5, wy = no(u + .73, v + .52, 1, 4) - .5; const c = no(u + wx * .34, v + wy * .2, 0, O); const d = Math.max(0, Math.min(1, (c - .53) * 5)); const i = (y * N * 2 + x) * 4; const e = d * d * (3 - 2 * d); im.data[i] = 226 + 26 * e; im.data[i + 1] = 226 + 22 * e; im.data[i + 2] = 224 + 12 * e; im.data[i + 3] = e * 205; } g.putImageData(im, 0, 0); const u = c.toDataURL(); const p = c.parentElement!; p.style.setProperty('--cl', `url(${u})`); }, []);
  return <div className="clouds"><canvas ref={r} hidden /><i /><i /></div>;
}
function Rose() { return <svg className="rose" viewBox="-100 -100 200 200"><g fill="none" stroke="currentColor"><circle r="92" strokeWidth=".7" /><circle r="86" strokeWidth="2" /><circle r="56" strokeWidth=".7" />{Array.from({ length: 72 }, (_, i) => <line key={i} x1="0" y1={i % 6 ? -83 : -79} x2="0" y2="-86" transform={`rotate(${i * 5})`} strokeWidth=".8" />)}</g>{Array.from({ length: 8 }, (_, i) => <g key={i} transform={`rotate(${i * 45})`}><path d={i % 2 ? 'M0 -54L6 -8L0 0Z' : 'M0 -78L10 -12L0 0Z'} fill="currentColor" /><path d={i % 2 ? 'M0 -54L-6 -8L0 0Z' : 'M0 -78L-10 -12L0 0Z'} fill="none" stroke="currentColor" strokeWidth=".9" /></g>)}</svg>; }
const ITEMS: [Key, Screen][] = [['menu.new', 'neu'], ['menu.continue', 'spiel'], ['menu.load', 'spielstaende'], ['menu.scenarios', 'szenarien'], ['menu.editor', 'editor'], ['menu.countries', 'laender'], ['menu.tutorial', 'tutorial'], ['menu.stats', 'statistik'], ['menu.settings', 'einstellungen'], ['menu.credits', 'mitwirkende']];
export function Menu() {
  useApp(); const [last, setLast] = useState<SaveMeta | null>(null); const [err, setErr] = useState(''); useEffect(() => { void listSaves().then(l => setLast(l[0] ?? null)).catch(() => undefined); }, []);
  const go = async (s: Screen) => { setErr(''); if (s === 'spiel') { if (app.s && !app.s.over) { app.resume(); return; } if (!last) return; try { const g = await getSave(last.id); const e = g ? app.loadGame(g) : 'Der Spielstand fehlt.'; if (e) setErr(e); } catch (e) { setErr((e as Error).message); } return; } if (s === 'neu') { app.pickScenario = '1936'; app.pickTag = null; } if (s === 'szenarien') app.pickScenario = null; app.go(s); };
  const can = !!(app.s && !app.s.over) || !!last; const sub = app.s && !app.s.over ? `${app.s.countries[app.s.player].name}, ${fmtDate(app.s.day)}` : last ? `${last.country}, ${fmtDate(last.day)}` : t('menu.nosave');
  return <main className="menu"><Backdrop /><div className="mwrap"><h1><span>World</span><span>Dominion</span><small>{t('subtitle')}</small></h1><p className="claim">{t('claim')}</p><nav aria-label="Hauptmenü"><ul>{ITEMS.map(([k, s], i) => <li key={k} className={i < 2 ? 'lead' : ''}><button onClick={() => void go(s)} aria-disabled={s === 'spiel' && !can}><b>{t(k)}</b>{s === 'spiel' && <small>{sub}</small>}</button></li>)}</ul></nav>{err && <p className="err" role="alert">{err}</p>}</div><footer className="mfoot">Eigene Kartendaten auf Grundlage von Natural Earth. Historische Diktaturen und Verbrechen werden sachlich dargestellt.</footer></main>;
}
export function Tutorial() {
  useApp(); return <Shell title={t('menu.tutorial')} sub="Zwei geführte Übungen im laufenden Spiel und ein Handbuch zum Nachschlagen"><div className="courses">
    <section><small>Teil 1, etwa 10 Minuten</small><h3>Einweisung</h3><p>Karte, Agenda, Bauen, Forschen, Rüsten und der erste Marschbefehl. Du regierst die Türkei des Jahres 1936.</p><Btn k="pri" on={() => startCourse('einweisung')}>Einweisung beginnen</Btn></section>
    <section><small>Teil 2, etwa 15 Minuten</small><h3>Feldzug</h3><p>Ein ganzer Krieg Schritt für Schritt: Kriegsgrund, Mobilmachung, Aufmarsch an der Grenze, Angriff, Kapitulation und Frieden. Preußen gegen die Hessischen Staaten, 1860.</p><Btn k="pri" on={() => startCourse('feldzug')}>Feldzug beginnen</Btn></section>
  </div><h2 className="bookh">Kriegshandbuch</h2><Book open={-1} /></Shell>;
}
