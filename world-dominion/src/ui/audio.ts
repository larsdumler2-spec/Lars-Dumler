/** Klänge, Gefechtslärm, Umgebung und Musik entstehen vollständig im Browser (Web Audio); es gibt keine fremden Tondateien. */
import { settings } from '../save/settings';
type Bus = 'fx' | 'battle' | 'amb' | 'mus';
let ctx: AudioContext | null = null, noise: AudioBuffer | null = null, live = false; const bus = {} as Record<Bus, GainNode>; let hall: GainNode, master: GainNode;
const LEVEL: Record<Bus, () => number> = { fx: () => settings.sound ? settings.fxVol : 0, battle: () => settings.sound && settings.battle ? settings.battleVol : 0, amb: () => settings.sound && settings.ambient ? settings.ambVol : 0, mus: () => settings.music ? settings.musicVol : 0 };
function ac(): AudioContext | null {
  if (!ctx) { try {
    const c = ctx = new AudioContext(); const lim = c.createDynamicsCompressor(); lim.threshold.value = -14; lim.knee.value = 10; lim.ratio.value = 7; lim.attack.value = .004; lim.release.value = .22; master = c.createGain(); master.connect(lim).connect(c.destination);
    const n = noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    // Nachhall einer weiten Landschaft
    const ir = c.createBuffer(2, Math.round(c.sampleRate * 2.4), c.sampleRate); for (let k = 0; k < 2; k++) { const x = ir.getChannelData(k); let lp = 0; for (let i = 0; i < x.length; i++) { const t = i / x.length; lp += (Math.random() * 2 - 1 - lp) * (.42 - .34 * t); x[i] = lp * (1 - t) ** 3.2 * (i < 900 ? i / 900 : 1); } } const cv = c.createConvolver(); cv.buffer = ir; hall = c.createGain(); hall.gain.value = 1; hall.connect(cv).connect(master);
    for (const k of ['fx', 'battle', 'amb', 'mus'] as Bus[]) { bus[k] = c.createGain(); bus[k].connect(master); }
  } catch { ctx = null; return null; } }
  levels(); return ctx;
}
/** Regler übernehmen */
export function levels() { if (!ctx) return; const t = ctx.currentTime; master.gain.setTargetAtTime(settings.volume * 1.15, t, .02); for (const k in bus) bus[k as Bus].gain.setTargetAtTime(LEVEL[k as Bus](), t, .05); }
const ready = () => typeof AudioContext !== 'undefined' && live && !!ac();

type Out = { n: AudioNode; t: number };
/** Stimme mit Lautstärke, Stereoposition und Hallanteil; at verschiebt den Beginn */
function voice(b: Bus, v = 1, pan = 0, wet = .12, at = 0): Out { const c = ctx!, g = c.createGain(); g.gain.value = v; let e: AudioNode = g; if (pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan)); g.connect(p); e = p; } e.connect(bus[b]); if (wet) { const w = c.createGain(); w.gain.value = wet * LEVEL[b](); e.connect(w).connect(hall); } return { n: g, t: c.currentTime + .005 + at }; }
function env(g: GainNode, t: number, v: number, a: number, d: number) { g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(.0002, v), t + a); g.gain.exponentialRampToValueAtTime(.0001, t + d); }
function tone(o: Out, f: number, t: number, d: number, v: number, type: OscillatorType = 'sine', to = 0, a = .006, lp = 0) { const c = ctx!, q = c.createOscillator(), g = c.createGain(), T = o.t + t; q.type = type; q.frequency.setValueAtTime(f, T); if (to) q.frequency.exponentialRampToValueAtTime(to, T + d); env(g, T, v, Math.min(a, d * .8), d); if (lp) { const b = c.createBiquadFilter(); b.type = 'lowpass'; b.frequency.value = lp; q.connect(b).connect(g); } else q.connect(g); g.connect(o.n); q.start(T); q.stop(T + d + .02); }
function hiss(o: Out, t: number, d: number, v: number, f: number, q = 1, type: BiquadFilterType = 'bandpass', to = 0, a = .003) { const c = ctx!, s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(), T = o.t + t; s.buffer = noise; s.loop = true; b.type = type; b.frequency.setValueAtTime(f, T); if (to) b.frequency.exponentialRampToValueAtTime(to, T + d); b.Q.value = q; env(g, T, v, Math.min(a, d * .8), d); s.connect(b).connect(g).connect(o.n); s.start(T, Math.random() * 1.8); s.stop(T + d + .02); }
const rnd = (a: number, b: number) => a + Math.random() * (b - a);

/* Bausteine */
const bell = (o: Out, f: number, t: number, v: number, d = 3.4) => { for (const [m, k, l] of [[.5, .5, 1], [1, 1, .9], [1.19, .55, .7], [1.5, .35, .55], [2, .6, .45], [2.74, .28, .3], [4.1, .14, .16]]) tone(o, f * m, t, d * l, v * k, 'sine', 0, .004); hiss(o, t, .03, v * .5, 3200, 2); };
const rifle = (o: Out, t: number, v = 1) => { hiss(o, t, .045, v, 2600, .6, 'highpass'); hiss(o, t, .2, v * .7, 850, .8, 'lowpass', 260); tone(o, 190, t, .07, v * .45, 'sine', 70); };
const boom = (o: Out, t: number, v = 1, far = 0) => { tone(o, 74 - far * 16, t, .9 + far * .5, v, 'sine', 29, .008 + far * .03); hiss(o, t, 1 + far * .6, v * .75, 420 - far * 210, .7, 'lowpass', 70, .006 + far * .04); if (far < .5) { hiss(o, t, .12, v * .6, 1500, .7); hiss(o, t + .06, .7, v * .12, 3200, .6, 'highpass'); } };
const snare = (o: Out, t: number, v = 1) => { hiss(o, t, .11, v, 1900, .7, 'highpass'); tone(o, 185, t, .08, v * .5, 'triangle', 130); };
const timp = (o: Out, f: number, t: number, v = 1) => { tone(o, f * 1.06, t, 1.3, v, 'sine', f, .004); tone(o, f * 1.51, t, .5, v * .3, 'sine', f * 1.48); hiss(o, t, .06, v * .3, 300, .8, 'lowpass'); };
const brass = (o: Out, f: number, t: number, d: number, v = 1, lp = 1500) => { for (const k of [-5, 4]) { const c = ctx!, q = c.createOscillator(), b = c.createBiquadFilter(), g = c.createGain(), T = o.t + t; q.type = 'sawtooth'; q.frequency.value = f; q.detune.value = k; b.type = 'lowpass'; b.Q.value = .8; b.frequency.setValueAtTime(lp * .35, T); b.frequency.linearRampToValueAtTime(lp, T + Math.min(.12, d * .4)); b.frequency.linearRampToValueAtTime(lp * .5, T + d); g.gain.setValueAtTime(0, T); g.gain.linearRampToValueAtTime(v * .3, T + .035); g.gain.setValueAtTime(v * .26, T + d * .72); g.gain.linearRampToValueAtTime(0, T + d); q.connect(b).connect(g).connect(o.n); q.start(T); q.stop(T + d + .02); } };
const engine = (o: Out, t: number, d: number, v: number, f = 44, lp = 260) => { const c = ctx!, T = o.t + t, q = c.createOscillator(), l = c.createOscillator(), m = c.createGain(), b = c.createBiquadFilter(), g = c.createGain(), am = c.createGain(); q.type = 'sawtooth'; q.frequency.setValueAtTime(f * .8, T); q.frequency.linearRampToValueAtTime(f, T + d * .3); q.frequency.linearRampToValueAtTime(f * .9, T + d); l.type = 'square'; l.frequency.value = f / 3.4; m.gain.value = .35; am.gain.value = .65; l.connect(m).connect(am.gain); b.type = 'lowpass'; b.frequency.value = lp; g.gain.setValueAtTime(0, T); g.gain.linearRampToValueAtTime(v, T + d * .25); g.gain.linearRampToValueAtTime(0, T + d); q.connect(b).connect(am).connect(g).connect(o.n); q.start(T); l.start(T); q.stop(T + d); l.stop(T + d); hiss(o, t, d, v * .35, 700, .5, 'bandpass', 0, d * .3); };
const whistle = (o: Out, t: number, v = 1) => { for (let i = 0; i < 9; i++) tone(o, i % 2 ? 2380 : 2230, t + i * .045, .06, v * .3, 'triangle'); };
const steps = (o: Out, t: number, n: number, v = 1, gap = .27) => { for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { hiss(o, t + i * gap + rnd(0, .03), .06, v * rnd(.5, 1), 420, .9, 'lowpass'); hiss(o, t + i * gap + rnd(.01, .04), .035, v * .28, 2400, 1); } };
const hoof = (o: Out, t: number, n: number, v = 1) => { for (let i = 0; i < n; i++) for (const k of [0, .085, .19]) { hiss(o, t + i * .33 + k, .05, v, 900 + k * 1800, 4); tone(o, 210 + k * 300, t + i * .33 + k, .045, v * .5, 'triangle', 130); } };
const paper = (o: Out, t: number, d: number, v = 1) => { hiss(o, t, d, v, 3600, .6, 'bandpass', 1900, d * .3); hiss(o, t + d * .45, d * .6, v * .6, 5200, .8, 'highpass', 0, d * .1); };
const hammer = (o: Out, t: number, v = 1) => { for (const [f, k] of [[910, 1], [1377, .7], [2260, .5], [3480, .25]]) tone(o, f, t, .22, v * k * .35, 'square', 0, .002, 5200); tone(o, 120, t, .1, v * .6, 'sine', 60); hiss(o, t, .03, v * .5, 3000, 1); };

/** Verzeichnis aller Einzelklänge. [Bus, Hall, Mindestabstand in Sekunden, Klang, Bezeichnung für die Klangprobe] */
const FX = {
  klick: ['fx', .02, .05, o => { hiss(o, 0, .03, .28, 2700, 2.4); tone(o, 480, 0, .035, .1, 'triangle', 260); }, 'Taste'],
  lade: ['fx', .06, .1, o => { hiss(o, 0, .17, .26, 420, .9, 'lowpass', 900, .05); tone(o, 150, .14, .07, .3, 'triangle', 80); hiss(o, .14, .03, .2, 1500, 1); }, 'Schublade'],
  zu: ['fx', .06, .1, o => { hiss(o, 0, .12, .2, 800, .9, 'lowpass', 300, .02); tone(o, 120, .09, .08, .3, 'triangle', 66); }, 'Schublade schließen'],
  blatt: ['fx', .04, .1, o => paper(o, 0, .2, .26), 'Blättern'],
  dokument: ['fx', .06, .3, o => { paper(o, 0, .3, .3); paper(o, .2, .22, .2); tone(o, 98, .38, .1, .3, 'sine', 60); }, 'Dokument'],
  siegel: ['fx', .1, .12, o => { tone(o, 132, 0, .18, .75, 'sine', 50); hiss(o, 0, .07, .45, 520, 1, 'lowpass'); hiss(o, .09, .12, .1, 2400, .8); }, 'Siegel'],
  feder: ['fx', .03, .3, o => { for (let i = 0; i < 7; i++) hiss(o, i * .07 + rnd(0, .02), rnd(.04, .08), rnd(.24, .42), rnd(3200, 5200), 1.4); }, 'Unterschrift'],
  fehler: ['fx', .05, .2, o => { tone(o, 165, 0, .13, .22, 'sawtooth', 0, .005, 900); tone(o, 139, .15, .2, .22, 'sawtooth', 0, .005, 800); }, 'Nicht möglich'],
  pause: ['fx', .1, .1, o => { tone(o, 392, 0, .09, .2, 'triangle'); tone(o, 262, .09, .18, .22, 'triangle'); }, 'Pause'],
  weiter: ['fx', .1, .1, o => { tone(o, 262, 0, .09, .2, 'triangle'); tone(o, 392, .09, .18, .22, 'triangle'); hiss(o, .02, .025, .2, 3300, 4); }, 'Zeit läuft'],
  tempo: ['fx', .03, .06, o => { for (const d of [0, .07]) { hiss(o, d, .025, .9, 3600 - d * 9000, 6); tone(o, 1900 - d * 6000, d, .025, .12, 'triangle'); } }, 'Uhrwerk'],
  telegramm: ['fx', .05, .7, o => { for (const [i, d] of [0, .075, .15, .285, .36, .5].entries()) tone(o, 742, d, i === 3 || i === 5 ? .11 : .048, .1, 'square', 0, .003, 2600); hiss(o, 0, .66, .025, 3000, .6); }, 'Telegramm'],
  funk: ['fx', .04, .2, o => { hiss(o, 0, .22, .34, 1700, .8, 'bandpass', 2600); tone(o, 1180, .06, .07, .15, 'sine'); hiss(o, .2, .04, .22, 2200, 1); }, 'Funkspruch'],
  wahl: ['fx', .06, .12, o => { steps(o, 0, 2, .9, .13); hiss(o, .24, .03, .85, 3200, 4); hiss(o, .3, .035, .95, 2300, 4); tone(o, 1650, .3, .05, .12, 'triangle'); }, 'Truppe gewählt'],
  wahlPz: ['fx', .08, .25, o => { engine(o, 0, .95, .42, 52, 300); hiss(o, .05, .05, .3, 1500, 3); }, 'Panzer gewählt'],
  wahlKav: ['fx', .08, .2, o => hoof(o, 0, 2, .4), 'Kavallerie gewählt'],
  wahlFlotte: ['fx', .22, .25, o => { bell(o, 880, 0, .2, 1.3); bell(o, 880, .22, .2, 1.5); hiss(o, 0, .9, .1, 500, .5, 'lowpass', 0, .3); }, 'Flotte gewählt'],
  marsch: ['fx', .1, .35, o => { for (const [t, v] of [[0, .3], [.13, .14], [.19, .16], [.26, .34], [.39, .16], [.52, .36]]) snare(o, t, v); steps(o, .1, 3, .4, .26); }, 'Marschbefehl'],
  fahrt: ['fx', .08, .4, o => { engine(o, 0, 1.5, .36, 47, 340); engine(o, .15, 1.4, .24, 61, 420); }, 'Motorisierter Marsch'],
  reiten: ['fx', .1, .35, o => { hoof(o, 0, 4, .45); }, 'Kavallerie rückt vor'],
  angriff: ['fx', .3, .6, o => { whistle(o, 0, .8); boom(o, .5, .45, .7); boom(o, .82, .4, .9); boom(o, 1.05, .45, .6); for (let i = 0; i < 6; i++) rifle(o, .6 + i * .11 + rnd(0, .05), .14); }, 'Angriffsbefehl'],
  hornsignal: ['fx', .34, .6, o => { for (const [f, t, d] of [[392, 0, .14], [392, .16, .1], [523, .28, .14], [659, .44, .14], [784, .6, .5]]) brass(o, f, t, d, .6, 2600); boom(o, .9, .4, .8); hoof(o, .5, 3, .18); }, 'Hornsignal zum Angriff'],
  auslaufen: ['fx', .3, .6, o => { for (const f of [92, 138, 184]) tone(o, f, 0, 1.5, .24, 'sawtooth', 0, .12, 620); hiss(o, .1, 1.8, .16, 520, .5, 'lowpass', 0, .6); }, 'Flotte läuft aus'],
  gefecht: ['fx', .34, 1.6, o => { boom(o, 0, .5, .8); for (let i = 0; i < 5; i++) rifle(o, .25 + i * .13 + rnd(0, .06), .16); boom(o, .7, .42, .9); }, 'Feindberührung'],
  einnahme: ['fx', .2, .9, o => { for (const [t, v] of [[0, .24], [.09, .16], [.18, .26]]) snare(o, t, v); for (const [f, t, d] of [[392, .2, .16], [523, .38, .16], [659, .56, .42]]) brass(o, f, t, d, .5, 2300); timp(o, 98, .56, .5); }, 'Provinz eingenommen'],
  verlust: ['fx', .24, .9, o => { timp(o, 82, 0, .7); timp(o, 73, .3, .6); for (const [f, t, d] of [[311, .1, .3], [277, .42, .6]]) brass(o, f, t, d, .4, 1100); }, 'Provinz verloren'],
  sieg: ['fx', .3, 2, o => { for (const [f, t, d] of [[392, 0, .18], [392, .2, .09], [523, .3, .3], [659, .62, .18], [784, .82, .9]]) { brass(o, f, t, d, .52, 2600); brass(o, f / 2, t, d, .34, 1500); brass(o, f * .749, t, d, .26, 1700); } for (const t of [.3, .62, .82]) timp(o, 98, t, .7); for (let i = 0; i < 12; i++) snare(o, .84 + i * .045, .06 + i * .012); hiss(o, 1.4, 1.6, .16, 6500, .5, 'highpass'); }, 'Sieg'],
  kapitulation: ['fx', .4, 3, o => { for (const t of [0, .75, 1.5]) timp(o, 65, t, .8); for (const [f, t, d] of [[196, 0, .7], [233, .75, .7], [196, 1.5, .7], [147, 2.2, 1.6]]) { brass(o, f, t, d, .5, 1000); brass(o, f / 2, t, d, .4, 700); } bell(o, 262, 2.2, .26, 4.5); }, 'Kapitulation'],
  niederlage: ['fx', .45, 3, o => { for (const [f, t, d] of [[233, 0, .8], [220, .85, .8], [196, 1.7, .8], [147, 2.5, 2.2]]) { brass(o, f, t, d, .42, 760); brass(o, f / 2, t, d, .36, 520); tone(o, f * 1.5, t, d, .05, 'triangle', 0, .2); } timp(o, 55, 2.5, .9); bell(o, 147, 2.5, .3, 5); }, 'Niederlage'],
  krieg: ['fx', .3, 3, o => { const c = ctx!; for (const [k, v] of [[1, .3], [1.505, .16]]) { const q = c.createOscillator(), b = c.createBiquadFilter(), g = c.createGain(); q.type = 'sawtooth'; b.type = 'lowpass'; b.frequency.value = 1500; q.frequency.setValueAtTime(150 * k, o.t); q.frequency.exponentialRampToValueAtTime(540 * k, o.t + 1.3); q.frequency.setValueAtTime(540 * k, o.t + 1.9); q.frequency.exponentialRampToValueAtTime(230 * k, o.t + 3.1); q.frequency.exponentialRampToValueAtTime(520 * k, o.t + 4.1); q.frequency.exponentialRampToValueAtTime(140 * k, o.t + 5.6); g.gain.setValueAtTime(0, o.t); g.gain.linearRampToValueAtTime(v, o.t + .7); g.gain.setValueAtTime(v, o.t + 4.3); g.gain.linearRampToValueAtTime(0, o.t + 5.6); q.connect(b).connect(g).connect(o.n); q.start(o.t); q.stop(o.t + 5.7); } for (const t of [0, .55, 1.1, 1.65, 2.2, 3.1]) boom(o, t + .1, .6, .5); }, 'Kriegserklärung mit Sirene'],
  sturmglocke: ['fx', .4, 3, o => { for (let i = 0; i < 7; i++) bell(o, i % 2 ? 330 : 294, i * .42, .3, 2.4); for (let i = 0; i < 26; i++) snare(o, .2 + i * .1, .1 + (i % 4 === 0 ? .14 : 0)); for (const t of [.4, 1.7, 2.8]) boom(o, t, .55, .6); }, 'Kriegserklärung mit Sturmglocke'],
  kriegfern: ['fx', .5, 2.5, o => { boom(o, 0, .34, 1); boom(o, .5, .28, 1); boom(o, .8, .32, 1); }, 'Ferner Krieg'],
  frieden: ['fx', .4, 3, o => { for (const [f, t] of [[523, 0], [659, .5], [784, 1], [1047, 1.5], [784, 2.1], [1047, 2.6]]) bell(o, f / 2, t, .24, 3.6); }, 'Friedensglocken'],
  buendnis: ['fx', .25, 1, o => { for (const [f, t] of [[262, 0], [330, .14], [392, .28], [523, .42]]) { tone(o, f, t, 1.1, .16, 'triangle', 0, .02); tone(o, f * 2, t, .7, .05, 'sine', 0, .02); } hiss(o, .1, .3, .1, 3600, 1); }, 'Bündnis'],
  protest: ['fx', .2, 1, o => { tone(o, 110, 0, .4, .5, 'triangle', 92); for (const f of [220, 233, 311]) tone(o, f, .05, .7, .09, 'sawtooth', 0, .02, 900); }, 'Verschlechterte Beziehungen'],
  bau: ['fx', .16, .9, o => { hammer(o, 0, .5); hammer(o, .24, .42); hammer(o, .48, .55); hiss(o, .75, .5, .12, 2600, .5, 'bandpass', 900, .1); }, 'Bau fertig'],
  baubeginn: ['fx', .1, .2, o => { hammer(o, 0, .3); hiss(o, .06, .2, .16, 900, .7, 'lowpass'); }, 'Bauauftrag'],
  forschung: ['fx', .3, .9, o => { for (let i = 0; i < 6; i++) hiss(o, i * .055, .018, .26, 2700 + (i % 3) * 700, 5); for (const [f, t] of [[784, .4], [988, .52], [1175, .64], [1568, .8]]) tone(o, f, t, 1, .12, 'sine', 0, .006); }, 'Forschung abgeschlossen'],
  ausbildung: ['fx', .16, .9, o => { steps(o, 0, 4, .5, .25); hiss(o, 1.02, .04, .4, 2600, 3); steps(o, 1.05, 1, .8); brass(o, 523, .1, .13, .3, 2200); brass(o, 698, .26, .3, .3, 2200); }, 'Division einsatzbereit'],
  werbung: ['fx', .1, .3, o => { for (let i = 0; i < 5; i++) snare(o, i * .07, .09 + i * .04); hiss(o, .4, .05, .3, 2300, 3); }, 'Aushebung'],
  stapellauf: ['fx', .34, 1.2, o => { for (const f of [104, 156, 208]) tone(o, f, 0, 1.3, .2, 'sawtooth', 0, .1, 700); hiss(o, .5, 1.9, .34, 700, .5, 'lowpass', 1600, .5); bell(o, 740, 1.2, .16, 1.6); }, 'Stapellauf'],
  flugzeug: ['fx', .2, .8, o => { for (const [f, v] of [[98, .3], [103, .3], [196, .1]]) tone(o, f, 0, 2.4, v, 'sawtooth', f * .8, 1, 900); }, 'Fliegerstart'],
  agenda: ['fx', .28, .9, o => { for (const [f, t, d] of [[262, 0, .2], [349, .2, .2], [440, .4, .55]]) { brass(o, f, t, d, .36, 1700); tone(o, f * 2, t, d, .05, 'sine'); } timp(o, 87, .4, .45); }, 'Vorhaben vollendet'],
  gesetz: ['fx', .2, .3, o => { for (const t of [0, .26]) { tone(o, 210, t, .09, .6, 'triangle', 120); hiss(o, t, .05, .4, 1100, 1.4); } }, 'Gesetz verabschiedet'],
  muenzen: ['fx', .1, .2, o => { for (let i = 0; i < 5; i++) tone(o, rnd(2600, 4200), i * .05 + rnd(0, .02), .16, .13, 'sine', 0, .002); }, 'Handel'],
  jubel: ['fx', .4, 2, o => { for (const [f, q, v] of [[700, 1.2, .3], [1200, 1.4, .22], [2100, 1.2, .1]]) hiss(o, 0, 2.6, v * 2, f, q, 'bandpass', f * 1.2, .7); }, 'Jubel'],
  unruhe: ['fx', .35, 1.5, o => { for (const [f, v] of [[380, .32], [620, .24]]) hiss(o, 0, 1.9, v, f, 1.6, 'bandpass', f * .8, .4); hiss(o, .7, .12, .3, 4200, 1, 'highpass'); hiss(o, .78, .3, .14, 6000, 2, 'highpass'); }, 'Unruhen'],
  atom: ['fx', .6, 4, o => { hiss(o, 0, .3, .5, 5000, .5, 'highpass'); for (const [f, t, d] of [[46, .3, 6], [31, .4, 7]]) tone(o, f, t, d, 1, 'sine', 20, .25); hiss(o, .3, 6.5, 1, 300, .5, 'lowpass', 50, .3); hiss(o, .8, 5, .3, 900, .4, 'bandpass', 160, 1.2); }, 'Kernwaffe'],
} satisfies Record<string, [Bus, number, number, (o: Out) => void, string]>;
export type Sfx = keyof typeof FX;
export const SFX_LIST = Object.entries(FX).map(([k, e]) => [k as Sfx, e[4] as string] as const);
const lastT: Partial<Record<Sfx, number>> = {};
export function sfx(k: Sfx, pan = 0, force = false) { if (!settings.sound || !ready()) return; const [b, wet, gap, f] = FX[k] as [Bus, number, number, (o: Out) => void, string]; const t = performance.now() / 1000; if (!force && t - (lastT[k] ?? -99) < gap) return; lastT[k] = t; f(voice(b, 1, pan, wet)); }

/* Gefechtslärm: wird mehrmals je Sekunde mit den sichtbaren Gefechten aufgerufen */
export interface Noise { pan: number; vol: number; n: number; pz: boolean; naval?: boolean }
export function battleNoise(l: Noise[], year: number, dt: number) {
  if (!l.length || !settings.sound || !settings.battle || !ready()) return; let budget = 5;
  for (const b of l) { const R = Math.min(3.2, .7 + b.n * .09) * dt; const hit = (p: number) => budget > 0 && Math.random() < p * R && budget--; const near = b.vol > .3, at = rnd(0, dt), P = b.pan + rnd(-.18, .18);
    if (b.naval) { if (hit(.7)) { boom(voice('battle', b.vol * .9, P, .5, at), 0, 1, .35); hiss(voice('battle', b.vol * .4, P, .3, at + 1.1), 0, .9, .5, 1400, .5, 'highpass', 0, .1); } continue; }
    if (hit(.55)) boom(voice('battle', b.vol * rnd(.4, .85), P, near ? .35 : .7, at), 0, 1, near ? rnd(.1, .6) : 1);
    if (near && hit(year < 1885 ? .7 : .3)) { const o = voice('battle', b.vol * .3, P, .3, at); if (year < 1885) for (let i = 0; i < 9; i++) rifle(o, rnd(0, .32), rnd(.4, .9)); else for (let i = 0; i < 3; i++) rifle(o, i * rnd(.16, .3), .9); }
    if (near && year >= 1900 && hit(.4)) { const o = voice('battle', b.vol * .2, P, .22, at), n = Math.floor(rnd(5, 13)), g = year < 1930 ? .115 : .072; for (let i = 0; i < n; i++) rifle(o, i * g, .8); }
    if (near && b.pz && hit(.35)) { const o = voice('battle', b.vol * .6, P, .3, at); hiss(o, 0, .06, .9, 2100, .5, 'highpass'); boom(o, 0, .9, .1); engine(voice('battle', b.vol * .4, P, .1, at), .1, 1.6, .6, 50, 300); }
    if (near && year >= 1870 && hit(.16)) { const o = voice('battle', b.vol * .5, P, .4, at); tone(o, 1500, 0, .95, .07, 'sine', 480, .2); boom(o, .95, 1, .15); }
    if (year >= 1916 && hit(.06)) { const o = voice('battle', b.vol * .5, P, .25, at); for (const f of [96, 101, 194]) tone(o, f, 0, 3.4, .16, 'sawtooth', f * .78, 1.4, 760); }
    if (near && year < 1916 && hit(.07)) { const o = voice('battle', b.vol * .5, P, .5, at); for (const [f, t, d] of [[392, 0, .12], [523, .14, .12], [659, .28, .3]]) brass(o, f, t, d, .4, 2100); } }
}
/** Marschierende Verbände in der Nahansicht */
export function marchNoise(kind: 'fuss' | 'motor' | 'pferd', vol: number, pan: number) { if (!settings.sound || !settings.battle || !ready()) return; const o = voice('battle', vol, pan, .08); if (kind === 'fuss') steps(o, 0, 3, .3, .3); else if (kind === 'motor') engine(o, 0, 1.7, .4, 46, 280); else hoof(o, 0, 3, .22); }

/* Umgebung: Meeresrauschen und Wind, stufenlos nach Kartenausschnitt */
let amb: { sea: GainNode; wind: GainNode } | null = null;
export function ambience(sea: number, wind: number) {
  if (!ready()) return; const c = ctx!; if (!amb) { if (!settings.sound || !settings.ambient) return; const mk = (type: BiquadFilterType, f: number, q: number, lfo: number, depth: number) => { const s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(), l = c.createOscillator(), m = c.createGain(), a = c.createGain(); s.buffer = noise; s.loop = true; b.type = type; b.frequency.value = f; b.Q.value = q; l.frequency.value = lfo; m.gain.value = depth; a.gain.value = 1 - depth; l.connect(m).connect(a.gain); g.gain.value = 0; s.connect(b).connect(a).connect(g).connect(bus.amb); s.start(); l.start(); return g; }; amb = { sea: mk('lowpass', 520, .3, .11, .45), wind: mk('bandpass', 380, 1.3, .07, .5) }; }
  amb.sea.gain.setTargetAtTime(sea * .34, c.currentTime, .8); amb.wind.gain.setTargetAtTime(wind * .3, c.currentTime, 1);
}

/* Musik: Streicherfläche, Zupftöne und im Krieg Pauken, Trommel und Blech. Tonart und Dichte folgen der Lage. */
export type Mood = 'ruhe' | 'spannung' | 'krieg';
let mus: { stop(): void } | null = null, mood: Mood = 'ruhe'; export function setMood(m: Mood) { mood = m; }
const PROG: Record<Mood, number[][]> = { ruhe: [[50, 57, 62, 65], [46, 53, 58, 65], [53, 57, 60, 65], [48, 55, 60, 64], [43, 55, 58, 62], [45, 57, 61, 64]], spannung: [[45, 52, 57, 60], [41, 53, 56, 60], [38, 50, 57, 62], [40, 52, 56, 59]], krieg: [[38, 50, 57, 62], [38, 50, 58, 62], [34, 50, 53, 58], [33, 49, 52, 57], [38, 50, 57, 65], [36, 48, 55, 63]] };
const hz = (m: number) => 440 * 2 ** ((m - 69) / 12);
function pad(o: Out, f: number, t: number, d: number, v: number, lp: number) { const c = ctx!, b = c.createBiquadFilter(), g = c.createGain(), T = o.t + t; b.type = 'lowpass'; b.frequency.setValueAtTime(lp * .6, T); b.frequency.linearRampToValueAtTime(lp, T + d * .5); b.frequency.linearRampToValueAtTime(lp * .6, T + d); g.gain.setValueAtTime(0, T); g.gain.linearRampToValueAtTime(v, T + d * .35); g.gain.setValueAtTime(v, T + d * .7); g.gain.linearRampToValueAtTime(0, T + d); b.connect(g).connect(o.n); for (const k of [-7, 0, 6]) { const q = c.createOscillator(); q.type = 'sawtooth'; q.frequency.value = f; q.detune.value = k + rnd(-2, 2); q.connect(b); q.start(T); q.stop(T + d + .05); } }
export function music(on: boolean) {
  if (!on) { mus?.stop(); mus = null; return; } if (mus || !ready()) return; let run = true, k = 0, note = 2, tid = 0;
  const bar = () => { if (!run) return; const M = mood, ch = PROG[M][k % PROG[M].length], L = M === 'krieg' ? 4.8 : M === 'spannung' ? 6.4 : 7.6, o = voice('mus', 1, 0, .3), p = voice('mus', 1, rnd(-.35, .35), .5); if (document.hidden) { tid = window.setTimeout(bar, 1500); return; }
    ch.forEach((m, i) => pad(o, hz(m), 0, L * 1.35, i ? .034 : .055, M === 'krieg' ? 1000 : 720)); const sc = [...ch, ...ch.map(m => m + 12)]; const st = M === 'krieg' ? .6 : M === 'spannung' ? .8 : .95;
    if (k % 8 !== 7) for (let t = st; t < L - .1; t += st) { if (Math.random() < (M === 'ruhe' ? .42 : .3)) continue; note = Math.max(2, Math.min(sc.length - 1, note + Math.round(rnd(-1.6, 1.6)))); const f = hz(sc[note]); tone(p, f, t, 1.9, .075, 'triangle', 0, .008); tone(p, f * 2, t, .9, .02, 'sine', 0, .008); }
    if (M === 'spannung' && k % 2) { timp(o, hz(33), 0, .22); timp(o, hz(33), L / 2, .16); }
    if (M === 'krieg') { const u = L / 16; for (const [s, v] of [[0, .4], [3, .2], [6, .28], [8, .36], [11, .2], [14, .26]]) timp(o, hz(ch[0] < 36 ? ch[0] + 12 : ch[0]), s * u, v); if (k % 4 > 0) for (let s = 0; s < 16; s++) snare(o, s * u, s % 4 === 0 ? .05 : s % 2 ? .016 : .028); if (k % 4 === 2) for (const [n, s, d] of [[3, 0, 3], [2, 4, 1.4], [3, 6, 6]]) brass(o, hz(ch[n]), s * u, d * u, .17, 1200); }
    k++; tid = window.setTimeout(bar, L * 1000); }; bar(); mus = { stop() { run = false; clearTimeout(tid); if (ctx) { const g = bus.mus; g.gain.setTargetAtTime(0, ctx.currentTime, .3); } } };
}
/** Browser geben Ton erst nach der ersten Eingabe frei; danach laufen Musik und Klänge an. */
export function bootAudio() {
  if (typeof AudioContext === 'undefined') return; const go = () => { if (!navigator.userActivation || navigator.userActivation.hasBeenActive) { live = true; const c = ac(); if (c && c.state === 'suspended') c.resume().catch(() => undefined); if (settings.music) music(true); } }; for (const e of ['pointerup', 'keydown', 'touchend']) addEventListener(e, go, { passive: true });
  document.addEventListener('visibilitychange', () => { if (!ctx || !live) return; if (document.hidden) ctx.suspend().catch(() => undefined); else ctx.resume().catch(() => undefined); });
  // Grundklang aller Schaltflächen; besondere Handlungen spielen zusätzlich ihren eigenen Klang
  document.addEventListener('click', e => { const b = (e.target as Element | null)?.closest?.('button,summary,select,input[type=checkbox]'); if (!b || b.getAttribute('aria-disabled') === 'true' || (b as HTMLButtonElement).disabled) return; const own = b.closest('[data-snd]')?.getAttribute('data-snd'); if (own === 'aus') return; sfx(own && own in FX ? own as Sfx : b.classList.contains('x') ? 'zu' : b.closest('.rail') ? 'lade' : b.closest('.tabs') || b.getAttribute('role') === 'tab' ? 'blatt' : b.classList.contains('pri') ? 'siegel' : 'klick'); });
}
