/** Eigene Szenarien: Bearbeitungsmodell, Umwandlung in eine Szenariodefinition, Prüfung und Ablage. */
import type { Tag } from '../engine/types';
import type { CDef, ScenarioDef } from './types';
import { COUNTRIES, type CReg } from '../data/countries';
import { W } from '../engine/world';
import { parseOwners } from '../engine/create';
import { SCEN } from './index';

/** Gespeicherte Form. Ereignisse und Agenden der Vorlage werden nur als Verweis abgelegt. */
export interface CustomDef extends ScenarioDef { base: string; keep: boolean; reg?: CReg[]; fmt: 1 }
export interface Draft { id: string; title: string; text: string; year: number; base: string; keep: boolean; tension: number; own: Tag[]; c: Record<Tag, CDef>; factions: { n: string; m: Tag[]; color?: string }[]; wars: { n: string; att: Tag[]; def: Tag[] }[]; reg: CReg[]; fict: boolean }

export function draftFrom(d: ScenarioDef): Draft {
  const cu = d as Partial<CustomDef>; registerExtra(d); const own = parseOwners(d.owners).map(t => t!);
  return { id: cu.base ? d.id : 'x' + Date.now().toString(36), title: cu.base ? d.title : 'Meine Welt', text: cu.base ? d.text : 'Ein eigenes Szenario.', year: d.year, base: cu.base ?? d.id, keep: cu.keep ?? true, tension: d.tension, own, c: Object.fromEntries(d.c.map(c => [c.tag, structuredClone(c)])), factions: structuredClone(d.factions ?? []), wars: structuredClone(d.wars ?? []), reg: structuredClone(cu.reg ?? []), fict: !!d.fict };
}
export function toDef(m: Draft): CustomDef {
  const tags = [...new Set(m.own)]; const by: Record<Tag, string[]> = {}; m.own.forEach((t, i) => (by[t] ??= []).push(W.P[i].key)); const pop: Record<Tag, number> = {}; m.own.forEach((t, i) => { pop[t] = (pop[t] ?? 0) + W.P[i].w; }); const live = new Set(tags); const b = SCEN[m.base]; const same = b && b.year === m.year;
  return { fmt: 1, id: m.id, year: m.year, start: same ? b.start : `${m.year}-01-01`, end: `${m.year + 40}-01-01`, title: m.title.trim() || 'Eigenes Szenario', sub: 'Eigenes Szenario', text: m.text, points: [`Startjahr ${m.year}`, `${tags.length} Staaten und Gebiete`, m.factions.length ? `Bündnisse: ${m.factions.map(f => f.n).join(', ')}` : 'Keine Bündnisse'], status: 'editor', fict: m.year > 2026 ? 'Diese Ausgangslage liegt in der Zukunft und ist frei erfunden.' : undefined,
    owners: Object.entries(by).map(([t, l]) => `${t}: ${l.join(' ')}`).join('\n'), cores: b?.cores, c: Object.values(m.c).filter(c => live.has(c.tag) || b?.latent?.includes(c.tag)).map(c => c.over && !live.has(c.over) ? { ...c, over: undefined } : c), factions: m.factions.map(f => ({ ...f, m: f.m.filter(t => live.has(t)) })).filter(f => f.m.length > 1), wars: m.wars.map(w => ({ ...w, att: w.att.filter(t => live.has(t)), def: w.def.filter(t => live.has(t)) })).filter(w => w.att.length && w.def.length),
    pacts: m.keep ? b?.pacts?.filter(p => live.has(p[1]) && live.has(p[2])) : undefined, rel: m.keep ? b?.rel?.filter(r => live.has(r[0]) && live.has(r[1])) : undefined, tension: m.tension, picks: tags.filter(t => !m.c[t]?.over).sort((a, z) => pop[z] - pop[a]).slice(0, 10), latent: b?.latent?.filter(t => !live.has(t)), base: m.base, keep: m.keep, reg: m.reg.filter(r => live.has(r.tag)) };
}
/** Eigene Staaten im Länderregister anmelden */
export function registerExtra(d: ScenarioDef) { for (const r of (d as Partial<CustomDef>).reg ?? []) COUNTRIES[r.tag] = { ...r }; }
/** Verweise auf die Vorlage auflösen, damit deren Agenden und Ereignisse gelten */
export function expand(d: CustomDef): CustomDef { registerExtra(d); const b = SCEN[d.base]; return d.keep && b ? { ...d, agenda: b.agenda, events: b.events, decisions: b.decisions } : { ...d, agenda: undefined, events: undefined, decisions: undefined }; }
export function strip(d: ScenarioDef): CustomDef { const { agenda: _a, events: _e, decisions: _d, ...r } = d as CustomDef; return r as CustomDef; }

/** Vollständige Prüfung einer möglicherweise fremden Szenariodatei */
export function parseCustom(text: string): CustomDef {
  let d: CustomDef; try { d = JSON.parse(text); } catch { throw new Error('Die Datei ist kein gültiges Szenario.'); }
  if (!d || typeof d !== 'object' || d.fmt !== 1 || typeof d.owners !== 'string' || !Array.isArray(d.c) || typeof d.year !== 'number' || typeof d.title !== 'string') throw new Error('Die Datei ist kein Szenario von World Dominion.');
  if (d.year < 1815 || d.year > 2100) throw new Error('Das Startjahr muss zwischen 1815 und 2100 liegen.'); if (!SCEN[d.base]) d.base = '1936'; d.reg = (d.reg ?? []).filter(r => /^[A-Z0-9]{3,4}$/.test(r?.tag ?? '') && typeof r.name === 'string' && /^#[0-9a-f]{6}$/i.test(r.color ?? '') && typeof r.flag === 'string').map(r => ({ tag: r.tag, name: r.name.slice(0, 60), adj: String(r.adj ?? '').slice(0, 40), color: r.color, cap: String(r.cap ?? ''), flag: r.flag.replace(/[^\w #*.+]/g, '').slice(0, 80), core: '' }));
  registerExtra(d); for (const c of d.c) { if (!COUNTRIES[c?.tag]) throw new Error('Unbekannter Staat in der Datei: ' + String(c?.tag).slice(0, 8)); if (c.color && !/^#[0-9a-f]{6}$/i.test(c.color)) delete c.color; } let own; try { own = parseOwners(d.owners); } catch { throw new Error('Die Gebietsliste enthält unbekannte Provinzen.'); }
  const miss = own.findIndex(t => !t || !COUNTRIES[t]); if (miss >= 0) throw new Error('Provinz ohne gültigen Eigentümer: ' + W.P[miss].name); d.id = /^x\w+$/.test(d.id ?? '') ? d.id : 'x' + Date.now().toString(36); d.status = 'editor'; d.picks = (d.picks ?? []).filter(t => own.includes(t)); d.points = (d.points ?? []).map(String); d.tension = Math.max(0, Math.min(100, +d.tension || 0)); return d;
}
const KEY = 'wd.szenarien';
export function loadCustoms(): CustomDef[] { try { const l = JSON.parse(localStorage.getItem(KEY) ?? '[]') as unknown[]; return l.flatMap(x => { try { return [expand(parseCustom(JSON.stringify(x)))]; } catch { return []; } }); } catch { return []; } }
export function storeCustoms(l: ScenarioDef[]): boolean { try { localStorage.setItem(KEY, JSON.stringify(l.map(strip))); return true; } catch { return false; } }
