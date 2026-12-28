/** Innenpolitik: Agenda, Ereignisse, Entscheidungen, Wahlen, Meinungsdrift, Umstürze und Forschung. */
import type { Country, GameState, Ideo, Tag } from './types';
import { IDEOS } from './types';
import { C, RT, alive, atWar, enemies, factionOf, isMajor, log, mod, name, nid, opinion, year } from './core';
import { check, runFx } from './effects';
import { clamp, rnd, toDay } from './util';
import { LAWS, IDEO_N } from '../data/rules';
import { TECH, TECHS, techDays, type Tech } from '../data/techs';
import { genericAgenda } from '../data/agendaGeneric';
import { GENERIC_DECISIONS, GENERIC_EVENTS } from '../data/genericContent';
import type { DecisionDef, EventDef, FocusDef } from '../scenarios/types';
import { normPop, setIdeo } from './diplomacy';

export interface Content { agenda: Record<Tag, FocusDef[]>; events: Record<string, EventDef>; evList: EventDef[]; decisions: DecisionDef[] }
export let CT: Content = { agenda: {}, events: {}, evList: [], decisions: [] };
export function loadContent(agenda: Record<Tag, FocusDef[]> = {}, events: EventDef[] = [], decisions: DecisionDef[] = []) { const l = [...events, ...GENERIC_EVENTS]; CT = { agenda, events: Object.fromEntries(l.map(e => [e.id, e])), evList: l, decisions: [...decisions, ...GENERIC_DECISIONS] }; }
export function agendaOf(s: GameState, t: Tag): FocusDef[] { return CT.agenda[t] ?? genericAgenda(year(s)); }

// ---------------------------------------------------------------- Agenda
export function focusState(s: GameState, t: Tag, f: FocusDef): 'fertig' | 'aktiv' | 'frei' | 'gesperrt' | 'ausgeschlossen' {
  const c = C(s, t); if (c.agenda.includes(f.id)) return 'fertig'; if (c.cur?.id === f.id) return 'aktiv'; if (f.ex?.some(x => c.agenda.includes(x) || c.cur?.id === x)) return 'ausgeschlossen';
  if (f.req?.some(x => !c.agenda.includes(x))) return 'gesperrt'; if (f.any && !f.any.some(x => c.agenda.includes(x))) return 'gesperrt'; return check(s, t, f.if) ? 'frei' : 'gesperrt';
}
export function startFocus(s: GameState, t: Tag, id: string): string | null { const f = agendaOf(s, t).find(x => x.id === id); if (!f) return 'Unbekannt'; if (focusState(s, t, f) !== 'frei') return 'Voraussetzungen nicht erfüllt.'; C(s, t).cur = { id, left: f.d }; return null; }
export function dailyAgenda(s: GameState, c: Country) { if (!c.cur) return; c.cur.left--; if (c.cur.left > 0) return; const f = agendaOf(s, c.tag).find(x => x.id === c.cur!.id); c.cur = null; if (!f) return; c.agenda.push(f.id); runFx(s, c.tag, f.fx); if (isMajor(s, c.tag) || c.tag === s.player) log(s, 'politik', `${c.name}: Agenda „${f.n}“ abgeschlossen.`, [c.tag], c.tag === s.player ? 1 : 0); if (c.tag === s.player) s.popups.push({ id: nid(s), kind: 'info', tag: c.tag, title: `Agenda abgeschlossen: ${f.n}`, text: f.txt, options: ['Weiter'], day: s.day }); }

// ---------------------------------------------------------------- Ereignisse
export function fireEvent(s: GameState, id: string, t: Tag) {
  const e = CT.events[id]; if (!e || !alive(s, t)) return; if (!e.call) s.fired[id] = s.day; const opts = e.opts.filter(o => check(s, t, o.if)); if (!opts.length) return;
  if (t === s.player) { s.popups.push({ id: nid(s), kind: 'event', ev: id, tag: t, title: e.title, text: e.text, options: opts.map(o => o.n), day: s.day, hist: opts.some(o => o.hist) }); return; }
  let o = opts[0]; if (s.historical && opts.some(q => q.hist)) o = opts.find(q => q.hist)!; else { let sum = opts.reduce((a, q) => a + (q.ai ?? 1), 0) * rnd(s); for (const q of opts) { sum -= q.ai ?? 1; if (sum <= 0) { o = q; break; } } } resolveEvent(s, e, t, e.opts.indexOf(o));
}
export function resolveEvent(s: GameState, e: EventDef, t: Tag, idx: number) {
  const o = e.opts[idx]; if (!o) return; const h = e.opts.some(q => q.hist); if (h && !o.hist) { s.diverge += e.w ?? 3; log(s, 'abweichung', `Anders als in der Geschichte: ${name(s, t)} – „${e.title}“: ${o.n}.`, [t], 2); } else if (h) log(s, 'ereignis', `${e.title}: ${o.n}.`, [t], 1); runFx(s, t, o.fx);
  if (e.news && t !== s.player) s.popups.push({ id: nid(s), kind: 'news', tag: t, title: e.title, text: h && !o.hist ? `${name(s, t)} hat sich entschieden: ${o.n}.` : e.news, options: ['Zur Kenntnis genommen'], day: s.day });
}
export function answerEvent(s: GameState, pid: number, choice: number) { const i = s.popups.findIndex(p => p.id === pid); if (i < 0) return; const p = s.popups[i]; s.popups.splice(i, 1); if (p.kind === 'event' && p.ev) { const e = CT.events[p.ev]; if (!e) return; const o = e.opts.find(q => q.n === p.options[choice]); if (o) resolveEvent(s, e, p.tag, e.opts.indexOf(o)); } }
export function dailyEvents(s: GameState) {
  for (let i = s.sched.length - 1; i >= 0; i--) if (s.sched[i].day <= s.day) { const q = s.sched.splice(i, 1)[0]; fireEvent(s, q.ev, q.tag); }
  for (const e of CT.evList) {
    if (e.call || !e.from || s.fired[e.id] !== undefined) continue; const f = toDay(e.from); if (s.day < f) continue; const end = e.to ? toDay(e.to) : f + 60;
    if (s.day > end) { s.fired[e.id] = -1; if (e.tag && e.opts.some(o => o.hist) && s.day < end + 400) { s.diverge += (e.w ?? 3) * .7; log(s, 'abweichung', `Nicht eingetreten: ${e.title}.`, [e.tag], 1); } continue; }
    const t = e.tag ?? s.player; if (!alive(s, t) || !check(s, t, e.when)) continue; if (e.mtth && rnd(s) > 1 / e.mtth) continue; fireEvent(s, e.id, t);
  }
}
/** Allgemeine, wiederkehrende Ereignisse (monatlich je Staat) */
export function monthlyRandom(s: GameState, t: Tag) { for (const e of GENERIC_EVENTS) { if (!e.mtth || e.from) continue; const k = `${e.id}:${t}`; if (s.fired[k] !== undefined && s.day - s.fired[k] < 540) continue; if (rnd(s) > 30 / e.mtth || !check(s, t, e.when)) continue; s.fired[k] = s.day; fireEvent(s, e.id, t); return; } }

// ---------------------------------------------------------------- Entscheidungen und Gesetze
export function decisionState(s: GameState, t: Tag, d: DecisionDef): { show: boolean; ok: boolean; wait: number } { const c = C(s, t); if (d.tag && d.tag !== t) return { show: false, ok: false, wait: 0 }; const last = c.flags['d:' + d.id]; if (d.once && last !== undefined) return { show: false, ok: false, wait: 0 }; const wait = last !== undefined ? Math.max(0, last + (d.cd ?? 180) - s.day) : 0; const show = check(s, t, d.show); return { show, ok: show && !wait && c.pp >= d.cost && check(s, t, d.req), wait }; }
export function decide(s: GameState, t: Tag, id: string): string | null { const d = CT.decisions.find(x => x.id === id); if (!d) return 'Unbekannt'; if (!decisionState(s, t, d).ok) return 'Voraussetzungen nicht erfüllt.'; const c = C(s, t); c.pp -= d.cost; c.flags['d:' + id] = s.day; runFx(s, t, d.fx); if (t !== s.player && (d.once || isMajor(s, t))) log(s, 'politik', `${c.name}: ${d.n}.`, [t], d.once ? 2 : 0); return null; }
export function lawOk(s: GameState, t: Tag, k: string, i: number): string | null { const c = C(s, t), l = LAWS[k].opts[i], r = l.req; if (c.laws[k] === i) return 'Bereits in Kraft.'; if (r?.ws && c.ws < r.ws) return `Kriegsunterstützung mindestens ${r.ws} % nötig.`; if (r?.war && !enemies(s, t).size) return 'Nur im Krieg.'; if (r?.ideo && !r.ideo.includes(c.ideo)) return `Nur: ${r.ideo.map(x => IDEO_N[x]).join(', ')}.`; if (r?.notIdeo?.includes(c.ideo)) return `Mit der Staatsform „${IDEO_N[c.ideo]}“ nicht vereinbar.`; if (c.pp < l.cost) return `${l.cost} politische Macht nötig.`; return null; }
export function setLaw(s: GameState, t: Tag, k: string, i: number): string | null { const e = lawOk(s, t, k, i); if (e) return e; const c = C(s, t); c.pp -= LAWS[k].opts[i].cost; c.laws[k] = i; return null; }

// ---------------------------------------------------------------- Monatliche Innenpolitik
export function monthlyPolitics(s: GameState, c: Country) {
  const war = enemies(s, c.tag).size > 0; const goal = clamp(52 + mod(c, 'stab') + (c.pop[c.ideo] - 40) * .3 - (war ? 4 : 0), 0, 100); c.stab += clamp(goal - c.stab, -2.2, 1.6);
  let wsG = (war ? 42 : 22) + mod(c, 'ws') + s.tension * .22; if (war) { const w = s.wars.find(x => x.att.includes(c.tag) || x.def.includes(c.tag))!; const yrs = (s.day - w.start) / 365; wsG += (w.def.includes(c.tag) ? 18 : 0) - yrs * 3 - Math.min(35, (w.loss[c.tag] ?? 0) / Math.max(1, c.d.popM * 1000) * 900); } c.ws += clamp(clamp(wsG, 0, 100) - c.ws, -1.8, 1.5);
  // Meinungsdrift
  const p = c.pop; for (const i of IDEOS) p[i] += (rnd(s) - .5) * .8; p[c.ideo] += c.stab > 55 ? .3 : -.4; if (c.stab < 40) { p.kommunismus += .25; p.faschismus += year(s) > 1919 && year(s) < 1950 ? .3 : 0; } if (year(s) < 1917) { p.faschismus = 0; } for (const i of IDEOS) p[i] = clamp(p[i], 0, 100); normPop(p);
  // Umsturz
  if (c.stab < 22 && !c.overlord) { const o = IDEOS.filter(i => i !== c.ideo).sort((a, b) => p[b] - p[a])[0]; if (p[o] > 25 && rnd(s) < (22 - c.stab) / 260) { if (c.tag === s.player) s.sched.push({ ev: 'umsturz', tag: c.tag, day: s.day + 1 }), c.flags['umsturz:' + o] = s.day; else overthrow(s, c, o); } }
  // Wahlen
  if (c.ideo === 'demokratie' && c.elections && s.day >= c.elections && !war) { c.elections = s.day + 1461; if (c.tag === s.player) s.sched.push({ ev: 'wahl', tag: c.tag, day: s.day + 1 }); else c.stab = clamp(c.stab + 2, 0, 100); }
  c.timed = c.timed.filter(m => m.until > s.day); c.goals = c.goals.filter(g => !g.ready || g.until > s.day);
  for (const k in c.rel) { c.rel[k] *= .985; if (Math.abs(c.rel[k]) < .3) delete c.rel[k]; }
}
export function overthrow(s: GameState, c: Country, o: Ideo) { setIdeo(s, c.tag, o); c.stab = 45; c.timed.push({ id: 'umbruch', name: 'Politischer Umbruch', mods: { fabrik: -.08, org: -.1, pp: -.1 }, until: s.day + 365 }); s.diverge += isMajor(s, c.tag) ? 6 : 2; log(s, 'politik', `Umsturz in ${c.name}: Neue Staatsform „${c.gov}“.`, [c.tag], isMajor(s, c.tag) ? 3 : 2); const f = factionOf(s, c.tag); if (f && f.ideo && f.ideo !== o && f.leader !== c.tag && opinion(s, c.tag, f.leader) < 20) f.members = f.members.filter(x => x !== c.tag); }

// ---------------------------------------------------------------- Forschung
export const techFree = (c: Country, x: Tech) => !c.techs[x.id] && x.req.every(r => c.techs[r]) && !c.research.some(r => r?.tech === x.id);
export function availableTechs(s: GameState, c: Country) { return TECHS.filter(x => techFree(c, x) && x.y <= year(s) + 12); }
export function startResearch(s: GameState, c: Country, slot: number, id: string): string | null { const x = TECH[id]; if (!x || !techFree(c, x)) return 'Nicht verfügbar.'; c.research[slot] = { tech: id, prog: 0 }; void s; return null; }
export const researchSpeed = (c: Country) => (1 + mod(c, 'forschung')) * clamp(.45 + c.gdppc / 9000, .5, 1.25) * (c.stab < 30 ? .85 : 1);
export function dailyResearch(s: GameState, c: Country) {
  const sp = researchSpeed(c); for (let i = 0; i < c.research.length; i++) { const r = c.research[i]; if (!r) continue; const x = TECH[r.tech]; let v = sp; if (sharedTech(s, c, r.tech)) v *= 1.25; r.prog += v; if (r.prog >= techDays(x, year(s))) { c.techs[x.id] = 1; c.research[i] = null; if (c.tag === s.player) { log(s, 'forschung', `Forschung abgeschlossen: ${x.n}.`, [c.tag], 1); } } }
  if (c.techs.atombombe && c.laws.bildung >= 0 && (c.flags.kern !== undefined)) { c.nukeProg += .004 * (1 + mod(c, 'kern')) * clamp(c.d.gdp / 60000, .3, 4); if (c.nukeProg >= 1) { c.nukeProg = 0; c.nukes++; } }
}
const shared = new Map<string, boolean>(); let sharedDay = -1;
/** Technologieaustausch: Kennt ein Bündnispartner die Technik bereits, geht es schneller. */
function sharedTech(s: GameState, c: Country, id: string) { if (Math.abs(s.day - sharedDay) > 30) { shared.clear(); sharedDay = s.day; } const k = c.tag + id; let v = shared.get(k); if (v === undefined) { v = !!factionOf(s, c.tag)?.members.some(m => m !== c.tag && C(s, m)?.techs[id]) || (!!c.overlord && !!C(s, c.overlord)?.techs[id]); shared.set(k, v); } return v; }
export function influence(s: GameState, a: Tag, b: Tag): string | null { const A = C(s, a), B = C(s, b); if (A.pp < 30) return '30 politische Macht nötig.'; if (atWar(s, a, b)) return 'Im Krieg nicht möglich.'; A.pp -= 30; const v = 4 * (1 + mod(A, 'einfluss')) * (isMajor(s, b) ? .5 : 1); B.pop[A.ideo] += v; normPop(B.pop); if (A.ideo !== B.ideo) { B.stab = clamp(B.stab - v * .5, 0, 100); s.countries[b].rel[a] = clamp((B.rel[a] ?? 0) - 6, -100, 100); if (B.pop[A.ideo] > 52 && B.stab < 50 && !isMajor(s, b)) overthrow(s, B, A.ideo); } return null; }
void RT;
