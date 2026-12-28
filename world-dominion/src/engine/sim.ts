/** Tagesablauf der Simulation. Jeder Aufruf von tick() rückt den Spielzustand um genau einen Tag vor. */
import type { GameState, Popup, Tag } from './types';
import { C, RT, addRel, alive, enemies, factionOf, isMajor, log, mod, name, reindex, touch, atWar } from './core';
import { clamp, rnd, ymd } from './util';
import { dailyBuild, dailyProduction, derive, monthly, raids, runTrade } from './economy';
import { capitulate, checkCapitulation, dailyMilitary, dailyTraining, reinforce, runSupply, weeklyOccupation } from './military';
import { dailyAir, dailyNavy, wingsFromStock } from './navy';
import { answerEvent, dailyAgenda, dailyEvents, dailyResearch, monthlyPolitics, monthlyRandom } from './politics';
import { aiAir, aiArmy, aiBuild, aiDiplomacy, aiDocks, aiNavy, aiProduction, aiResearch, aiWeekly, runFront } from './ai';
import { applyProposal, checkWarEnd, declareWar, joinWar, leaveFaction, type Proposal } from './diplomacy';
import { WS } from '../data/rules';

export function tick(s: GameState) {
  if (s.over || s.peace) return; s.day++; s.stats.days++; const [, mo, day] = ymd(s.day); if (RT.dirty) reindex(s); dailyEvents(s); if (s.over) return;
  const tags = Object.keys(s.countries).filter(t => alive(s, t)), wk = s.day % 7;
  for (let k = 0; k < tags.length; k++) {
    const c = C(s, tags[k]), me = c.tag === s.player, own = k % 7 === wk; if (!RT.owned[c.tag]?.length) continue;
    if (!c.cap0) { c.pp = Math.min(600, c.pp + (.9 + c.stab * .006) * (1 + mod(c, 'pp')) * (c.overlord ? .5 : 1)); dailyAgenda(s, c); dailyResearch(s, c); dailyBuild(s, c); dailyProduction(s, c); dailyTraining(s, c); }
    for (const g of c.goals) if (!g.ready && --g.days <= 0) { g.ready = true; g.until = s.day + 540; if (me) log(s, 'diplomatie', `Der Kriegsgrund gegen ${name(s, g.target)} ist vorbereitet.`, [c.tag], 1); }
    if (own) { derive(s, c.tag); reinforce(s, c); wingsFromStock(s, c.tag); if (!c.cap0) { if (!me) { aiResearch(s, c); aiWeekly(s, c); } else { if (c.autoResearch) aiResearch(s, c); if (c.autoProd) { aiProduction(s, c); aiDocks(s, c); } if (c.autoBuild) aiBuild(s, c); if (c.autoNavy) aiNavy(s, c.tag); if (c.autoAir) aiAir(s, c.tag); } } }
  }
  if (RT.dirty) reindex(s);
  // Heeresführung
  for (let k = 0; k < tags.length; k++) { const t = tags[k], c = s.countries[t]; if (!c || c.cap0 || !alive(s, t)) continue; if (t !== s.player) { if ((s.day + k) % (enemies(s, t).size ? 2 : 7) === 0) aiArmy(s, c); } else if (s.day % 2 === 0) for (const a of Object.values(s.armies)) if (a.o === t && a.auto) runFront(s, t, (RT.divs[t] ?? []).filter(d => d.army === a.id), { stance: a.stance, only: a.front }); }
  dailyNavy(s); dailyAir(s); if (s.day % 3 === 0) runSupply(s); dailyMilitary(s);
  if (wk === 0) weeklyOccupation(s); if (wk === 3 && s.wars.length) raids(s);
  // Kapitulationen und Friedensschlüsse
  if (s.wars.length) { for (const t of checkCapitulation(s)) { capitulate(s, t); s.sched.push({ ev: 'kapitulation_' + t, tag: s.player, day: s.day + 1 }); if (t === s.player) s.popups.push({ id: s.nextId++, kind: 'info', tag: t, title: 'Kapitulation', text: 'Unsere Streitkräfte haben die Waffen niedergelegt. Eine Exilregierung hält den Anspruch auf das Land aufrecht, solange Verbündete weiterkämpfen.', options: ['Wir geben nicht auf'], day: s.day }); } if (RT.dirty) reindex(s); checkWarEnd(s); }
  if (day === 1) {
    runTrade(s); for (const t of tags) { if (!alive(s, t)) continue; const c = C(s, t); monthly(s, c); monthlyPolitics(s, c); monthlyRandom(s, t); if (t !== s.player && !c.cap0) aiDiplomacy(s, c); }
    s.pacts = s.pacts.filter(p => p.until > s.day); touch(); const war = s.wars.some(w => w.att.some(t => isMajor(s, t)) && w.def.some(t => isMajor(s, t))); s.tension = clamp(s.tension + (war ? 1.2 : s.wars.length ? .1 : -.45), 0, 100); s.esk = clamp(s.esk - .7, 0, 100); if (mo % 3 === 1) record(s);
  }
  if (RT.dirty) reindex(s); if (s.day >= s.end && !s.over) s.over = 'ende'; void WS; void rnd;
}
export function record(s: GameState) { const v: Record<Tag, number[]> = {}; const l = Object.values(s.countries).filter(c => alive(s, c.tag)).sort((a, b) => b.d.gdp - a.d.gdp).slice(0, 16).map(c => c.tag); if (!l.includes(s.player)) l.push(s.player); for (const t of l) { const c = C(s, t); v[t] = [Math.round(c.d.gdp), Math.round(c.d.civ + c.d.mil + c.d.dock), RT.divs[t]?.length ?? 0, RT.owned[t]?.length ?? 0]; } s.hist.push({ day: s.day, v }); }

/** Antwort des Spielers auf eine Meldung */
export function answer(s: GameState, id: number, choice: number) {
  const p = s.popups.find(q => q.id === id); if (!p) return; if (p.kind === 'event') { answerEvent(s, id, choice); return; } s.popups = s.popups.filter(q => q.id !== id); if (p.kind === 'diplo' && p.diplo) diplo(s, p, choice); if (RT.dirty) reindex(s);
}
function diplo(s: GameState, p: Popup, choice: number) {
  const { type, from, data } = p.diplo!, me = p.tag; if (type === 'beistand' || type === 'kriegsruf') {
    const w = s.wars.find(x => x.id === data) ?? s.wars.find(x => type === 'beistand' ? x.def.includes(from) : x.att.includes(from)); if (choice === 0) { if (w) joinWar(s, w, me, type === 'beistand' ? 'def' : 'att'); return; } if (type === 'beistand') { addRel(s, me, from, -40); C(s, me).stab = clamp(C(s, me).stab - 4, 0, 100); s.pacts = s.pacts.filter(q => !(q.t === 'garantie' && q.a === me && q.b === from)); if (factionOf(s, me)?.members.includes(from)) leaveFaction(s, me); log(s, 'diplomatie', `${name(s, me)} verweigert ${name(s, from)} den Beistand.`, [me, from], 2); } else addRel(s, me, from, -10); return; }
  if (choice === 0) { if (alive(s, from) && !(type !== 'frieden' && atWar(s, me, from))) applyProposal(s, from, me, type as Proposal); } else addRel(s, me, from, -4);
}
void declareWar;
