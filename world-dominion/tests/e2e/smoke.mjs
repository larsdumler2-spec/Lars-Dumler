/**
 * Durchspieltest im echten Browser: node tests/e2e/smoke.mjs [ablauf …]
 * Voraussetzung: npm run build. Die Abläufe laufen gleichzeitig in getrennten Browserkontexten, Bilder landen in tests/e2e/shots.
 */
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { preview } from 'vite';
const load = async () => { try { return (await import('playwright')).default ?? (await import('playwright')); } catch { return createRequire('/')('playwright'); } };
const { chromium } = await load(); const DIR = new URL('./shots/', import.meta.url).pathname; mkdirSync(DIR, { recursive: true });
const need = (x, m) => { if (!x) throw new Error(m); };

const goMenu = async p => { await p.goto(URL0); await p.waitForSelector('.menu', { timeout: 20000 }); };
const st = (p, f, a) => p.evaluate(f, a);
const at = (p, key) => p.evaluate(k => { const v = __wd.view, q = v.W.P[v.W.ix[k]]; const [x, y] = v.toScreen(q.x, q.y); const r = v.top.getBoundingClientRect(); return { x: x + r.left, y: y + r.top }; }, key);
/** Zeit laufen lassen, Vorlagen mit der ersten Möglichkeit beantworten */
async function advance(p, until, ms = 25000) { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await p.evaluate(until)) return true; const doc = p.locator('.modal.doc .opt button').first(); if (await doc.count()) { await doc.click({ timeout: 2000 }).catch(() => undefined); continue; } if (await p.evaluate(() => __wd.paused && !__wd.s.peace && !__wd.s.over)) await p.keyboard.press('5'); await p.waitForTimeout(120); } return false; }
const startGame = async (p, land) => { await p.click('nav >> text=Neues Spiel'); await p.waitForSelector('.pick'); if (land) { await p.fill('.plist input', land); await p.locator('.pb').first().click(); } await p.click('text=Spiel beginnen'); await p.waitForSelector('.top'); };

const FLOWS = {
  async menue({ p, shot }) {
    for (const [n, sel] of [['Szenario auswählen', '.scen'], ['Eigenes Szenario erstellen', '.tmpl'], ['Länderübersicht', '.ctab'], ['Statistiken', '.statg'], ['Einstellungen', '.set'], ['Mitwirkende', '.credits'], ['Spielstand laden', '.screen']]) { await p.click(`nav >> text=${n}`); await p.waitForSelector(sel); await p.click('.backb'); await p.waitForSelector('.menu'); }
    await p.waitForTimeout(600); await shot('menue'); await p.click('nav >> text=Szenario auswählen'); need(await p.locator('.tl li').count() === 14, 'Vierzehn Einträge erwartet'); need(await p.locator('.tl >> text=Vollständig ausgearbeitet').count() === 1, 'Nur 1936 darf als vollständig gelten'); await p.click('.tl >> text=Fiktive Zukunft'); need(await p.locator('.fict').count() === 1, 'Hinweis auf Fiktion fehlt'); await shot('szenarien');
  },
  async einweisung({ p, shot }) {
    await p.click('nav >> text=Tutorial'); await p.waitForSelector('.tutor'); const next = () => p.click('.tutor .btn.pri'); const step = async n => { await p.waitForSelector(`.tutor >> text=Einweisung ${n} von 11`, { timeout: 8000 }); };
    await step(1); await next(); await step(2); let q = await at(p, 'TUR.konya'); await p.mouse.click(q.x, q.y); await next();
    await step(3); await p.click('.rail >> text=Agenda'); await p.locator('.focus.f-frei').first().click(); await p.click('.detail >> text=Beginnen'); await shot('agenda'); await next();
    await step(4); await p.click('.rail >> text=Wirtschaft'); await p.locator('.pickb').first().click(); q = await at(p, 'TUR.ankara'); await p.mouse.click(q.x + 6, q.y + 18); await p.waitForTimeout(150); need(await st(p, () => __wd.s.countries.TUR.build.length) > 0, 'Bauauftrag fehlt'); await next();
    await step(5); await p.click('.rail >> text=Forschung'); await p.locator('.tech.ok').first().click(); need(await st(p, () => __wd.s.countries.TUR.research.some(Boolean)), 'Forschungsauftrag fehlt'); await next();
    await step(6); await p.click('.rail >> text=Rüstung'); await p.locator('.line button:not([disabled])').first().click(); await next();
    await step(7); await p.click('.rail >> text=Heer'); await p.click('.tabs >> text=Aushebung'); await p.locator('table .btn:not([aria-disabled=true])').first().click(); await shot('aushebung'); await next();
    await step(8); await p.keyboard.press('Escape'); const u = await st(p, () => { const s = __wd.s, d = Object.values(s.divs).find(d => d.o === 'TUR' && d.t !== 'gar'); __wd.select([d.id]); const n = __wd.view.W.P[d.p].adj.find(n => s.prov[n].c === 'TUR'); const q = __wd.view.W.P[n]; __wd.view.cam = { x: q.x, y: q.y, z: .09 }; __wd.view.invalidate(); return [d.id, n]; }); await p.waitForTimeout(300); const c = await st(p, i => { const q = __wd.view.W.P[i], r = __wd.view.top.getBoundingClientRect(), [x, y] = __wd.view.toScreen(q.x, q.y); return { x: x + r.left, y: y + r.top }; }, u[1]); await p.mouse.click(c.x, c.y, { button: 'right' }); await p.waitForTimeout(150); need(await st(p, i => __wd.s.divs[i].path.length, u[0]) > 0, 'Marschbefehl fehlt'); await next();
    await step(9); await p.keyboard.press('5'); need(await advance(p, () => !document.querySelector('.tutor .btn.pri[aria-disabled=true], .tutor .btn.pri[disabled]') && !!document.querySelector('.tutor'), 15000), 'Zeit läuft nicht'); await st(p, () => { __wd.paused = true; __wd.bump(); }); await next(); await step(10); await next(); await step(11); await next(); need(await p.locator('.tutor').count() === 0, 'Einweisung endet nicht');
  },
  async krieg({ p, shot }) {
    await startGame(p, 'Deutsches Reich'); await p.keyboard.press('/'); await p.fill('.search input', 'Luxemburg'); await p.keyboard.press('Enter'); await p.click('text=Kriegsgrund vorbereiten'); need(await advance(p, () => __wd.s.countries.GER.goals.some(g => g.target === 'LUX' && g.ready)), 'Kriegsgrund reift nicht'); await st(p, () => { __wd.paused = true; __wd.side = { k: 'land', t: 'LUX' }; __wd.bump(); });
    await p.click('.actb >> text=Krieg erklären'); await shot('kriegserklaerung'); await p.click('.modal >> text=Krieg erklären >> nth=-1'); need(await st(p, () => __wd.s.wars.some(w => w.att.includes('GER') && w.def.includes('LUX'))), 'Kein Krieg');
    await st(p, () => { const s = __wd.s, i = s.prov.findIndex(q => q.o === 'LUX'), W = __wd.view.W; const l = Object.values(s.divs).filter(d => d.o === 'GER' && d.t !== 'gar').sort((a, b) => W.dist(a.p, i) - W.dist(b.p, i)).slice(0, 6).map(d => d.id); __wd.select(l); const q = W.P[i]; __wd.view.flyTo(q.x, q.y, .12, 1); }); await p.waitForTimeout(300);
    // Angriffsbefehl bei Bedarf erneuern: Zurückgeworfene Verbände müssen sich erst sammeln
    let won = false; for (let k = 0; k < 6 && !won; k++) { await st(p, () => { __wd.paused = true; __wd.bump(); }); await p.waitForTimeout(150); const q = await at(p, 'LUX.luxemburg'); await p.mouse.click(q.x, q.y, { button: 'right' }); await p.waitForTimeout(150); if (!k) await shot('angriff'); const d = await st(p, () => __wd.s.day); won = await advance(p, `!!__wd.s.peace || __wd.s.day > ${d + 25}`, 9000) && await st(p, () => !!__wd.s.peace); } need(won, 'Kein Friedensschluss'); await p.waitForSelector('.peace'); await p.locator('.term.slim').first().click(); await p.waitForTimeout(200); await shot('konferenz'); await p.click('.peace >> text=Unterzeichnen'); await p.click('.modal >> text=Unterzeichnen >> nth=-1'); await p.waitForTimeout(300); need(await st(p, () => { const i = __wd.view.W.ix['LUX.luxemburg']; return __wd.s.prov[i].o === 'GER' && !__wd.s.peace; }), 'Gebiet nicht übergeben');
  },
  async speichern({ p, shot }) {
    await startGame(p, 'Schweden'); await p.keyboard.press('5'); await advance(p, () => __wd.s.day - __wd.s.start > 60); await st(p, () => { __wd.paused = true; __wd.bump(); }); await p.waitForTimeout(200); while (await p.locator('.modal.doc .opt button').count()) await p.locator('.modal.doc .opt button').first().click(); const day = await st(p, () => __wd.s.day); await p.keyboard.press('Escape'); if (!await p.locator('.modal >> text=Spielmenü').count()) { await st(p, () => { __wd.side = null; __wd.ministry = null; __wd.gameMenu = true; __wd.bump(); }); } await p.fill('.modal input', 'Probe Schweden'); await p.click('.modal >> text=Speichern'); await p.waitForSelector('.okmsg'); const [dl] = await Promise.all([p.waitForEvent('download'), p.click('text=Als Datei exportieren')]); const file = await dl.path();
    await p.reload(); await p.waitForSelector('.menu', { timeout: 20000 }); await p.click('nav >> text=Spielstand laden'); await p.waitForSelector('.saves'); await shot('spielstaende'); await p.setInputFiles('input[type=file]', { name: 'import.wdsave.json', mimeType: 'application/json', buffer: (await import('node:fs')).readFileSync(file) }); await p.waitForSelector('text=Spielstand importiert'); await p.locator('.saves li', { hasText: 'Probe Schweden' }).locator('text=Laden').first().click(); await p.waitForSelector('.top'); need(await st(p, () => __wd.s.day) === day, 'Falscher Spieltag nach dem Laden'); await p.keyboard.press('5'); need(await advance(p, `__wd.s.day > ${day + 10}`), 'Geladene Partie läuft nicht');
  },
  async kartenmodi({ p, shot }) {
    await startGame(p, 'Vereinigtes Königreich'); await st(p, () => { __wd.view.cam = { x: 37600, y: 11200, z: .05 }; __wd.view.invalidate(); });
    for (const m of ['Gelände', 'Diplomatie', 'Staatsformen', 'Bündnisse', 'Industrie', 'Bevölkerung', 'Rohstoffe', 'Infrastruktur', 'Nachschub', 'Widerstand', 'Seegebiete', 'Politisch']) { await p.click('[data-tip="Kartenmodus wählen"]'); await p.locator('.mapbar button', { hasText: new RegExp(`^${m}$`) }).last().click(); await p.waitForTimeout(120); if (m === 'Industrie' || m === 'Seegebiete') await shot('modus-' + m.toLowerCase()); }
    await p.click('.rail >> text=Marine'); await p.waitForTimeout(150); await st(p, () => { const f = Object.values(__wd.s.fleets).find(f => f.o === 'ENG'); __wd.ministry = null; __wd.fleet = f.id; __wd.moveMode = true; __wd.view.cam = { x: 36200, y: 10900, z: .05 }; __wd.view.invalidate(); __wd.bump(); }); await p.waitForTimeout(250); const z = await st(p, () => { const v = __wd.view, f = __wd.s.fleets[__wd.fleet]; const n = v.W.zoneNb(f.zone)[0][0]; const q = v.W.raw.zones[n]; const c = q.c; v.cam = { x: c[0], y: c[1], z: .05 }; v.invalidate(); const r = v.top.getBoundingClientRect(), [x, y] = v.toScreen(c[0], c[1]); return { x: x + r.left, y: y + r.top }; }); await p.waitForTimeout(200); await p.mouse.click(z.x, z.y); await p.waitForTimeout(200); need(await st(p, () => { const f = __wd.s.fleets[__wd.fleet]; return f && f.path.length > 0; }), 'Flotte verlegt nicht'); await shot('flotte');
  },
  async editor({ p, shot }) {
    await p.getByRole('button', { name: 'Eigenes Szenario erstellen' }).click(); await p.locator('main button', { hasText: 'Der Weg in den Abgrund' }).click(); await p.waitForSelector('.pick.ed'); await p.waitForTimeout(600);
    const tab = n => p.locator('.edp').getByText(n, { exact: true }).first().click();
    await p.getByLabel('Titel').fill('Probe-Welt'); await shot('editor-welt');
    await tab('Grenzen'); await p.fill('[aria-label="Staat suchen"]', 'Dänemark'); await p.locator('.edp .pb').first().click(); await st(p, () => { const v = __wd.view, q = v.W.P[v.W.ix['DEU.berlin-mitte']]; v.cam = { x: q.x, y: q.y, z: .3 }; v.invalidate(); }); await p.waitForTimeout(300); const q = await at(p, 'DEU.berlin-mitte'); await p.mouse.click(q.x, q.y); await p.waitForTimeout(200); need(await st(p, () => { const v = __wd.view; return v.src.prov[v.W.ix['DEU.berlin-mitte']].o === 'DEN'; }), 'Grenzänderung wirkt nicht'); await shot('editor-grenzen');
    await tab('Staat'); await p.waitForTimeout(200); await shot('editor-staat');
    await tab('Bündnisse'); await p.click('text=Bündnis gründen'); for (const n of ['Dänemark', 'Schweden']) await p.locator('[aria-label="Mitglied"]').last().selectOption({ label: n }); await shot('editor-buendnisse');
    await p.getByRole('button', { name: 'Spielen' }).click(); await p.waitForSelector('text=Spiel beginnen'); need(await p.locator('text=Probe-Welt').count(), 'Eigenes Szenario fehlt in der Länderwahl'); await p.click('text=Spiel beginnen'); await p.waitForSelector('.top');
    need(await st(p, () => { const s = __wd.s, i = __wd.view.W.ix['DEU.berlin-mitte']; return s.prov[i].o === 'DEN' && Object.values(s.factions).some(f => f.members.includes('DEN') && f.members.includes('SWE')); }), 'Editorwelt kommt nicht im Spiel an');
  },
  async handy({ p, shot }) {
    await shot('handy-menue'); await startGame(p, 'Türkei'); await p.waitForTimeout(500); await shot('handy-spiel'); await p.locator('.rail button').nth(2).tap(); await p.waitForTimeout(300); await shot('handy-wirtschaft'); const w = await st(p, () => [document.documentElement.scrollWidth, innerWidth]); need(w[0] <= w[1], `Seite ist breiter als der Bildschirm: ${w}`); await st(p, () => { __wd.ministry = null; __wd.bump(); }); const q = await at(p, 'TUR.ankara'); await p.touchscreen.tap(q.x + 5, q.y + 22); await p.waitForTimeout(300); await shot('handy-provinz');
  },
};

const srv = await preview({ preview: { port: 0, host: '127.0.0.1' }, logLevel: 'silent' }); const URL0 = srv.resolvedUrls.local[0]; const b = await chromium.launch(); const pick = process.argv.slice(2); let bad = 0;
await Promise.all(Object.entries(FLOWS).filter(([k]) => !pick.length || pick.includes(k)).map(async ([k, f]) => {
  const phone = k === 'handy'; const c = await b.newContext(phone ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 } : { viewport: { width: 1440, height: 860 } }); const p = await c.newPage(); p.setDefaultTimeout(9000); const err = []; p.on('pageerror', e => err.push(e.message)); p.on('console', m => { if (m.type() === 'error') err.push(m.text()); }); const t0 = Date.now(); let m = null; const shot = n => p.screenshot({ path: DIR + n + '.png' });
  try { await goMenu(p); await f({ p, shot }); if (err.length) m = 'Konsolenfehler: ' + err.slice(0, 3).join(' | '); } catch (e) { m = e.message.split('\n').slice(0, 6).join(' / ') + (err.length ? ' | ' + err[0] : ''); await shot('fehler-' + k).catch(() => undefined); }
  console.log(`${m ? '✗' : '✓'} ${k} (${((Date.now() - t0) / 1000).toFixed(1)} s)${m ? '\n    ' + m : ''}`); if (m) bad++; await c.close();
}));
await b.close(); await srv.close(); process.exit(bad ? 1 : 0);
