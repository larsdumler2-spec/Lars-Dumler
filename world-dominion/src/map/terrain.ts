/**
 * Geländedarstellung: Weltübersicht, nachgeladene Nahkacheln und ein WebGL-Schritt, der Gelände, Staatsfarben,
 * Grenzsaum und Meer zu einem Bild verrechnet. Ohne WebGL übernimmt view.ts eine einfachere Mischung.
 */
const URLS = import.meta.glob<string>('../assets/map/k*.webp', { eager: true, query: '?url', import: 'default' });
const NX = 8, NY = 4;
interface Tile { x: number; y: number; url: string; img: HTMLImageElement | null; ok: boolean; bad: boolean }
const TILES: Tile[] = Object.entries(URLS).map(([k, url]) => { const m = k.match(/k(\d)(\d)\.webp$/)!; return { x: +m[1], y: +m[2], url, img: null, ok: false, bad: false }; });
/** Bilder fremder Herkunft würden die Zeichenfläche für WebGL sperren */
export function clean(i: CanvasImageSource): boolean { try { const c = document.createElement('canvas'); c.width = c.height = 1; const g = c.getContext('2d', { willReadFrequently: true })!; g.drawImage(i, 0, 0, 1, 1); g.getImageData(0, 0, 1, 1); return true; } catch { return false; } }
const waiting = new Set<() => void>();
/** Sichtbare Nahkacheln zeichnen; fehlende werden geladen und lösen danach ein neues Bild aus. */
export function drawTiles(g: CanvasRenderingContext2D, w: number, h: number, v: [number, number, number, number], onLoad: () => void) {
  waiting.add(onLoad); for (const t of TILES) { const x0 = Math.floor(t.x * 12288 / NX) / 12288 * w, x1 = (t.x + 1) / NX * w, y0 = t.y / NY * h, y1 = (t.y + 1) / NY * h; if (x1 < v[0] || x0 > v[2] || y1 < v[1] || y0 > v[3] || t.bad) continue; if (t.ok) { g.drawImage(t.img!, x0, y0, x1 - x0, y1 - y0); continue; } if (t.img) continue; const i = t.img = new Image(); i.decoding = 'async'; i.onload = () => { if (clean(i)) { t.ok = true; for (const f of waiting) f(); } else t.bad = true; }; i.onerror = () => { t.bad = true; }; i.src = t.url; }
}
export function dropListener(f: () => void) { waiting.delete(f); }

const VS = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
const FS = `precision highp float;varying vec2 v;uniform sampler2D T,P,M;uniform vec2 R,C;uniform float Z,D,A,E,G;
float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
float df(vec4 a,vec4 b){vec2 d=abs(a.gb/max(a.r,.01)-b.gb/max(b.r,.01));return step(.5,a.r)*step(.03,d.x+d.y);}
void main(){
 vec2 px=1./R;vec3 t=texture2D(T,v).rgb;vec4 p=texture2D(P,v);vec4 m=texture2D(M,v);
 vec2 w=C+vec2(v.x-.5,.5-v.y)*R/Z;float land=m.r;
 float e=0.,s=0.,sf=0.;
 for(int i=0;i<12;i++){float a=float(i)*.5236;vec2 d=vec2(cos(a),sin(a))*px*D;
  vec4 q1=texture2D(M,v+d*3.),q2=texture2D(M,v+d*7.*E),q3=texture2D(M,v+d*13.*E);
  e+=df(q1,m)+df(q2,m)+df(q3,m);
  s+=q1.r+q2.r;sf+=q2.r+q3.r;}
 e/=36.;s/=24.;sf/=24.;
 float det=clamp((Z/D-.07)*7.,0.,1.);
 float lum=dot(t,vec3(.3,.59,.11));
 vec3 c;
 if(land>.004){
  float g=clamp((t.g-max(t.r,t.b))*9.+.15,0.,1.);
  float f1=fb(w*.055),f2=n(w*.21);
  vec3 tt=t*(1.+det*((f1-.47)*.34+(f2-.5)*(.1+.2*g)));
  float l2=dot(tt,vec3(.3,.59,.11));
  float a=p.a*clamp(A+e*1.35*G,0.,.95);
  vec3 pc=p.rgb/max(p.a,.001);
  vec3 q=pc*(.3+1.28*l2);
  q=mix(q,q*q*1.25+q*.14,e*.75*G);
  c=mix(tt,q,a);
  c*=1.-.2*smoothstep(0.,.5,1.-s)*step(e,.02);
 }else c=t;
 if(land<.996){
  float wv=fb(w*vec2(.018,.034)*max(1.,.1/max(Z/D,.02)))-.47;float fine=n(w*vec2(.09,.16))-.5;
  vec3 k=t*(1.+wv*.2+fine*.07*det);
  k=mix(k,p.rgb/max(p.a,.001),p.a*.8);
  float ring=smoothstep(.05,.42,s)*(1.-smoothstep(.62,.9,s));
  k+=vec3(.16,.21,.21)*ring*(.4+.6*n(w*.12))*(.35+.5*det);
  k+=vec3(.05,.085,.09)*smoothstep(0.,.5,sf);
  c=mix(k,c,land);
 }
 gl_FragColor=vec4(c,1.);
}`;
/** Ein gemeinsamer WebGL-Kontext für alle Kartenansichten */
class Mixer {
  cv = document.createElement('canvas'); gl: WebGLRenderingContext | null = null; dead = false; max = 4096; private pr: WebGLProgram | null = null; private tex: WebGLTexture[] = []; private u: Record<string, WebGLUniformLocation | null> = {};
  private init(): boolean {
    if (this.gl) return true; if (this.dead) return false; try {
      const g = this.cv.getContext('webgl', { alpha: false, antialias: false, depth: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' }); if (!g) throw new Error('kein WebGL'); const sh = (t: number, s: string) => { const o = g.createShader(t)!; g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(o) ?? 'Shader'); return o; };
      const p = g.createProgram()!; g.attachShader(p, sh(g.VERTEX_SHADER, VS)); g.attachShader(p, sh(g.FRAGMENT_SHADER, FS)); g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error('Programm'); g.useProgram(p); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); const a = g.getAttribLocation(p, 'p'); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0);
      for (const n of ['T', 'P', 'M', 'R', 'C', 'Z', 'D', 'A', 'E', 'G']) this.u[n] = g.getUniformLocation(p, n); for (let i = 0; i < 3; i++) { const t = g.createTexture()!; g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, t); const f = i === 2 ? g.NEAREST : g.LINEAR; g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, f); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, f); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); this.tex.push(t); }
      g.uniform1i(this.u.T, 0); g.uniform1i(this.u.P, 1); g.uniform1i(this.u.M, 2); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, 1); this.max = g.getParameter(g.MAX_TEXTURE_SIZE) as number; this.pr = p; this.gl = g; this.cv.addEventListener('webglcontextlost', e => { e.preventDefault(); this.gl = null; this.tex = []; this.pr = null; this.dead = true; }); return true;
    } catch { this.dead = true; return false; }
  }
  /** Zeichnet das fertige Bild; liefert null, wenn die Grafikschnittstelle fehlt */
  mix(ter: HTMLCanvasElement, pol: HTMLCanvasElement, msk: HTMLCanvasElement, o: { x: number; y: number; z: number; d: number; a: number; e: number; g: number }): HTMLCanvasElement | null {
    if (!this.init()) return null; const g = this.gl!, w = ter.width, h = ter.height; if (w > this.max || h > this.max) return null; try {
      if (this.cv.width !== w || this.cv.height !== h) { this.cv.width = w; this.cv.height = h; } g.viewport(0, 0, w, h); [ter, pol, msk].forEach((c, i) => { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, this.tex[i]); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, i === 1 ? 1 : 0); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, c); });
      g.uniform2f(this.u.R, w, h); g.uniform2f(this.u.C, o.x, o.y); g.uniform1f(this.u.Z, o.z * o.d); g.uniform1f(this.u.D, o.d); g.uniform1f(this.u.A, o.a); g.uniform1f(this.u.E, o.e); g.uniform1f(this.u.G, o.g); g.drawArrays(g.TRIANGLES, 0, 3); return g.isContextLost() ? null : this.cv;
    } catch { this.dead = true; return null; }
  }
}
export const mixer = new Mixer();
