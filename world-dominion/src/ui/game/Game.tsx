/** Spielbildschirm: verbindet Karte, Zustand und Bedienung */
import { useEffect, useRef, useState } from 'react';
import { app, useApp, type Ministry } from '../store';
import { MapView } from '../../map/view';
import { W } from '../../engine/world';
import { C, RT, atWar, enemies, friends, name } from '../../engine/core';
import { gameSource } from '../mapmodes';
import { drawUnits, seen, type Hit } from '../units';
import { cityNames } from '../../data/cityNames';
import { yearOf, clamp } from '../../engine/util';
import { settings } from '../../save/settings';
import { estimate, orderMove, supplyCap } from '../../engine/military';
import { orderFleet } from '../../engine/navy';
import { canBuild } from '../../engine/economy';
import { provCost } from '../../engine/diplomacy';
import { BUILD, DIV, IDEO_N, RES_N, TER } from '../../data/rules';
import { RES } from '../../engine/types';
import { putSave } from '../../save/db';
import { MapBar, MIN, Rail, SearchBox, Selection, Toasts, TopBar, home } from './hud';
import { Side } from './side';
import { Agenda, Forschung, Politik, Ruestung, Wirtschaft } from './innen';
import { Chronik, Diplomatie, Flotte, Heer } from './aussen';
import { claim, ConfirmBox, End, EventDoc, GameMenu, Help, PeacePanel } from './modals';
import { Tutor, tutorialMarks } from './tutorial';
import { sfx } from '../audio';
import { hostile, mapKlang, unitSound } from '../klang';
import { fmt, big } from '../kit';

const PANEL: Record<Ministry, () => React.ReactNode> = { agenda: Agenda, politik: Politik, wirtschaft: Wirtschaft, ruestung: Ruestung, forschung: Forschung, diplomatie: Diplomatie, heer: Heer, flotte: Flotte, chronik: Chronik };
export function Game() {
  useApp(); const host = useRef<HTMLDivElement>(null); const hits = useRef<Hit[]>([]); const [tip, setTip] = useState<{ x: number; y: number; l: [string, string?][] } | null>(null); const s = app.s!;
  useEffect(() => {
    const v = new MapView(host.current!, W, app.geo!); v.img = app.img; app.view = v; v.animate = true; const cap = W.P[C(app.s!, app.s!.player).cap]; v.cam = { x: cap.x, y: cap.y, z: innerWidth < 700 ? .05 : .068 }; let names: Record<string, string> = {}, ny = 0; let key = '';
    const src = () => { const g = app.s!; const y = Math.floor(yearOf(g.day)); if (y !== ny) { ny = y; names = cityNames(y); } const f = app.mode === 'diplomatie' && app.side?.k === 'land' ? app.side.t : g.player; const k = app.mode + f + ny + g.start + g.seed; if (k !== key) { key = k; v.setSource(gameSource(g, app.mode, f, names, app.reg)); } };
    src(); const un = app.sub(() => { if (!app.s) return; src(); v.sel = app.side?.k === 'prov' ? app.side.i : -1; v.selTag = app.side?.k === 'land' ? app.side.t : null; v.selZone = app.side?.k === 'see' ? app.side.z : -1; v.selReg = app.side?.k === 'region' ? app.side.id : -1; v.redraw(); });
    v.frame = dt => app.frame(dt); v.markers = (g, w, t) => { if (!app.s) return; mapKlang(w, app.s, t, !app.paused && !app.blocking() && !app.s.peace && !app.gameMenu, settings.allUnits || app.observer); hits.current = drawUnits(g, w, app.s, app.sel, app.fleet, settings.allUnits || app.observer, app.mode === 'see', t); if (app.tut >= 0) tutorialMarks(g, w, t); if (app.buildMode) buildOverlay(g, w); if (app.s.peace) peaceOverlay(g, w); };
    const at = (x: number, y: number) => { for (let i = hits.current.length - 1; i >= 0; i--) { const h = hits.current[i]; if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h; } return null; };
    v.onClick = p => {
      const g = app.s!; const h = at(p.x, p.y); setTip(null); if (g.peace) { if (p.prov >= 0 && !app.confirm) app.act(() => claim(p.prov)); return; }
      const target = h && h.k !== 'fleet' ? h.p : p.prov; const order = p.button === 2 || app.moveMode; if (order && app.sel.size && target >= 0) { march(target, p.shift); return; }
      if (order && app.fleet) { const z = p.zone >= 0 ? p.zone : h?.k === 'fleet' ? h.p : -1; if (z < 0) { app.toast('Kein Seegebiet', 'Flotten können nur in Seegebiete verlegt werden.', 'fehler'); return; } const f = g.fleets[app.fleet]; app.moveMode = false; sfx('auslaufen'); app.act(() => orderFleet(g, f, z, f.mission === 'hafen' ? 'patrouille' : f.mission)); return; }
      if (p.button === 2) { if (p.prov >= 0) { app.side = { k: 'land', t: g.prov[p.prov].o }; app.bump(); } return; }
      if (app.buildMode && p.prov >= 0) { const b = app.buildMode; app.act(() => { const e = canBuild(g, g.player, b, p.prov); if (e) return e; C(g, g.player).build.push({ b, p: p.prov, prog: 0 }); app.tasks.add('bau'); }); return; }
      if (h?.k === 'div') { if (h.mine) { app.tasks.add('auswahl'); app.select(h.ids, p.shift); return; } app.side = { k: 'prov', i: h.p }; app.bump(); return; }
      if (h?.k === 'fleet') { if (h.mine) { sfx('wahlFlotte'); app.fleet = h.ids[0]; app.sel.clear(); } else app.side = { k: 'see', z: h.p }; app.bump(); return; } if (h?.k === 'battle') { app.side = { k: 'prov', i: h.p }; app.bump(); return; }
      if (p.prov >= 0 || p.zone >= 0) sfx('blatt'); if (p.prov >= 0) { app.tasks.add('provinz'); app.side = app.mode === 'regionen' && !p.shift ? { k: 'region', id: app.reg!.of[p.prov] } : { k: 'prov', i: p.prov }; } else if (p.zone >= 0) app.side = { k: 'see', z: p.zone }; else app.side = null; if (!p.shift && !p.touch) { app.sel.clear(); app.fleet = 0; } app.bump();
    };
    v.onBox = (a, b, add) => { const ids = hits.current.filter(h => h.mine && h.k === 'div' && h.x + h.w / 2 >= a[0] && h.x + h.w / 2 <= b[0] && h.y + h.h / 2 >= a[1] && h.y + h.h / 2 <= b[1]).flatMap(h => h.ids); app.select(ids, add); };
    v.onHover = p => { if (!p || !app.s) { setTip(null); return; } const h = at(p.x, p.y); const l = h && h.k === 'fleet' ? fleetTip(h) : p.prov >= 0 ? provTip(p.prov) : p.zone >= 0 ? [[W.raw.zones[p.zone].n]] as [string][] : null; setTip(l ? { x: p.x, y: p.y, l } : null); };
    return () => { un(); v.destroy(); app.view = null; };
  }, []);
  useEffect(() => { const f = (e: KeyboardEvent) => {
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement || e.target instanceof HTMLTextAreaElement) return; const k = e.key; if ((e.ctrlKey || e.metaKey) && k.toLowerCase() === 's') { e.preventDefault(); void putSave(app.s!, 'Schnellspeicherung', 'quick').then(() => app.toast('Gesichert', 'Schnellspeicherung angelegt.')).catch(() => app.toast('Fehler', 'Speichern fehlgeschlagen.', 'fehler')); return; } if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (k === ' ') { e.preventDefault(); if (document.activeElement instanceof HTMLElement) document.activeElement.blur(); app.toggle(); } else if (/^[1-5]$/.test(k)) app.setSpeed(+k); else if (/^F[1-9]$/.test(k)) { e.preventDefault(); const m = MIN[+k[1] - 1][0]; app.ministry = app.ministry === m ? null : m; app.buildMode = null; app.bump(); } else if (k === 'h') home(); else if (k === '?') { app.help = app.help ? false : 'krieg'; app.bump(); } else if (k === '+') app.view?.zoomAt(1.4); else if (k === '-') app.view?.zoomAt(1 / 1.4); else if (k.startsWith('Arrow') && app.view && !(e.target instanceof HTMLButtonElement)) { const v = app.view, d = 90 / v.cam.z; v.flyTo(v.cam.x + (k === 'ArrowRight' ? d : k === 'ArrowLeft' ? -d : 0), v.cam.y + (k === 'ArrowDown' ? d : k === 'ArrowUp' ? -d : 0), v.cam.z, 180); }
    else if (k === 'Escape') { if (app.confirm) app.confirm = null; else if (app.help) app.help = false; else if (app.gameMenu) app.gameMenu = false; else if (app.moveMode || app.buildMode) { app.moveMode = false; app.buildMode = null; } else if (app.sel.size || app.fleet) { app.sel.clear(); app.fleet = 0; } else if (app.ministry) app.ministry = null; else if (app.side) app.side = null; else app.gameMenu = true; app.bump(); }
  }; addEventListener('keydown', f); return () => removeEventListener('keydown', f); }, []);
  const P = app.ministry ? PANEL[app.ministry] : null; const doc = app.blocking();
  return <div className={'game' + (app.moveMode || app.buildMode ? ' aim' : '') + (app.ministry === 'agenda' ? ' hasw' : '')}><div className="map" ref={host} />{tip && !doc && <div className="mtip" style={{ left: Math.min(tip.x + 16, innerWidth - 250), top: tip.y + 18 }}>{tip.l.map(([a, b], i) => <div key={i} className={b === undefined ? 'h' : ''}>{a}{b !== undefined && <b>{b}</b>}</div>)}</div>}
    <TopBar />{!s.peace && <Rail />}{P && !s.peace && <section className={'panel' + (app.ministry === 'agenda' ? ' w' : '')} key={app.ministry}>{app.ministry === 'agenda' ? <P /> : <PanelScroll><P /></PanelScroll>}</section>}{!s.peace && <Side />}{s.peace && !s.over && <PeacePanel />}<SearchBox /><MapBar />{!s.peace && <Selection />}<Toasts />{app.paused && !doc && !s.peace && <div className="paused" aria-hidden>Pause</div>}<Tutor />
    {doc && !s.over && !s.peace && <EventDoc p={doc} key={doc.id} />}{app.gameMenu && <GameMenu />}{app.help && <Help />}{s.over && <End />}{app.confirm && <ConfirmBox />}</div>;
}
function PanelScroll({ children }: { children: React.ReactNode }) { return <div className="scroll">{children}</div>; }
function march(to: number, append: boolean) { const s = app.s!; let err: string | null = null, ok = 0; for (const i of app.sel) { const d = s.divs[i]; if (!d) continue; const e = orderMove(s, d, to, append); if (e) err = e; else ok++; } app.moveMode = false; app.tasks.add('marsch'); if (ok) { const at = hostile(s, to); unitSound(s, app.sel, at ? 'angriff' : 'marsch'); if (at) app.tasks.add('angriff'); } if (!ok && err) app.toast('Marsch nicht möglich', err, 'fehler'); else if (err) app.toast('Teilweise ausgeführt', `${ok} Verbände marschieren. ${err}`); app.view?.redraw(); app.bump(); }
function provTip(i: number): [string, string?][] {
  const s = app.s!, p = s.prov[i], q = W.P[i], me = s.player; const rg = app.reg!.list[app.reg!.of[i]]; const l: [string, string?][] = [[q.name], ['Eigentümer', name(s, p.o)]]; if (rg.name !== q.name || app.mode === 'regionen') l.push([rg.kind, rg.name]); if (p.c !== p.o) l.push(['Besetzt durch', name(s, p.c)]); const m = app.mode;
  if (m === 'gelaende' || m === 'politisch') l.push(['Gelände', TER[q.t].n]); if (m === 'ideologie') l.push(['Staatsform', IDEO_N[C(s, p.o).ideo]]); if (m === 'industrie') l.push(['Fabriken', `${p.civ} zivil, ${p.mil} Rüstung, ${p.dock} Werft`]); if (m === 'bevoelkerung') l.push(['Einwohner', big(p.pop * 1000)], ['je km²', fmt(p.pop * 1000 / q.km)]); if (m === 'infra') l.push(['Infrastruktur', String(p.infra)]); if (m === 'widerstand') l.push(['Widerstand', fmt(p.wid) + ' %']); if (m === 'rohstoffe') RES.slice(0, 5).forEach((r, k) => { if (p.res[k] >= 1) l.push([RES_N[r], fmt(p.res[k])]); });
  if (m === 'nachschub') { let u = 0; for (const d of RT.at[i]) u += DIV[d.t].sup; l.push(['Nachschub', `${fmt(u)} von ${fmt(supplyCap(s, i))}`]); } const vis = seen(s).has(i); const n: Record<string, number> = {}; for (const d of RT.at[i] ?? []) if (vis || d.o === me || app.observer) n[d.o] = (n[d.o] ?? 0) + 1; for (const t in n) l.push([`Truppen ${name(s, t)}`, String(n[t])]); if (p.fort) l.push(['Befestigung', String(p.fort)]);
  if (app.sel.size && enemies(s, me).size && atWar(s, me, p.c)) { const e = estimate(s, me, [...app.sel].map(k => s.divs[k]).filter(Boolean), i); l.push(['Kräfteverhältnis', (RT.at[i] ?? []).some(d => atWar(s, me, d.o)) ? `${fmt(e.ratio, 2)} : 1` : 'unverteidigt']); } if (s.peace && s.peace.losers.includes(p.o)) l.push(['Kosten', `${provCost(s, i, me)} Punkte`]); return l;
}
function fleetTip(h: Hit): [string, string?][] { const s = app.s!; return [[name(s, h.o)], ...h.ids.slice(0, 5).map(i => [s.fleets[i]?.name ?? '', `${Object.values(s.fleets[i]?.ships ?? {}).reduce((a, b) => a + b, 0)} Schiffe`] as [string, string])]; }
function buildOverlay(g: CanvasRenderingContext2D, v: MapView) { const s = app.s!, b = app.buildMode!; g.font = '700 12px "Alegreya Sans"'; g.textAlign = 'center'; g.textBaseline = 'middle'; for (const i of RT.owned[s.player] ?? []) { const [x, y] = v.toScreen(W.P[i].x, W.P[i].y); if (x < -20 || y < -20 || x > v.vw + 20 || y > v.vh + 20 || v.cam.z < .03) continue; const ok = !canBuild(s, s.player, b, i); g.beginPath(); g.arc(x, y - 16, 9, 0, 7); g.fillStyle = ok ? '#3d6b46' : '#4a4640'; g.fill(); g.strokeStyle = ok ? '#e0b755' : '#77716a'; g.lineWidth = 1.4; g.stroke(); g.fillStyle = '#f5ead0'; g.fillText(String(s.prov[i][b]), x, y - 15.5); } void BUILD; void clamp; void friends; }
function peaceOverlay(g: CanvasRenderingContext2D, v: MapView) { const p = app.s!.peace!; for (const k in p.taken) { const i = +k, [x, y] = v.toScreen(W.P[i].x, W.P[i].y); if (x < -20 || x > v.vw + 20) continue; g.beginPath(); g.arc(x, y, 8, 0, 7); g.fillStyle = C(app.s!, p.taken[k]).color; g.fill(); g.strokeStyle = p.taken[k] === app.s!.player ? '#ffe49a' : '#1b130c'; g.lineWidth = 2; g.stroke(); } }
