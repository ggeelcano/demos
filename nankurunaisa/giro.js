// Modelo que gira con 8 fotos (una cada 45°). Entre foto y foto, la tarjeta gráfica envuelve las dos en un cuerpo elíptico
// con la silueta de cada fila y las hace coincidir, así el giro sale continuo. Sin WebGL, cambia de foto sin más.
(() => {
  const FIL = 500, VS = 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
  const FS = `precision highp float;varying vec2 v;uniform sampler2D A,B,S;uniform float ia,ib,t;const float Q=1.5707963,D=.7853982;
vec2 borde(float i,float y){float f=y*${FIL}.-.5,r=floor(f);vec4 a=texture2D(S,vec2((i+.5)/8.,(r+.5)/${FIL}.)),b=texture2D(S,vec2((i+.5)/8.,(r+1.5)/${FIL}.));return mix(vec2(a.r+a.g/255.,a.b+a.a/255.),vec2(b.r+b.g/255.,b.b+b.a/255.),f-r);}
vec4 foto(sampler2D T,float x){return x<0.||x>1.?vec4(0.):texture2D(T,vec2(x,v.y));}
// giro aparente de un cuerpo de sección elíptica (k = fondo / ancho) entre dos ángulos
float gira(float k,float a,float b){float d=atan(k*sin(b),cos(b))-atan(k*sin(a),cos(a));return d<-.001?d+6.2831853:d;}
void main(){vec2 a=borde(ia,v.y),b=borde(ib,v.y),e=mix(a,b,t),f0=borde(0.,v.y),f9=borde(2.,v.y);
float k=clamp((f9.y-f9.x)/max(f0.y-f0.x,1e-3),.3,1.6),r=max((e.y-e.x)*.5,1e-4),u=(v.x-(e.x+e.y)*.5)/r,ca=(a.x+a.y)*.5,ra=(a.y-a.x)*.5,cb=(b.x+b.y)*.5,rb=(b.y-b.x)*.5,m=smoothstep(.38,.62,t),sa=min(1.,5.*t),sb=min(1.,5.*(1.-t)),al=(ia+t)*D;
if(abs(u)>=1.){gl_FragColor=mix(foto(A,ca+u*ra),foto(B,cb+u*rb),u>0.?max(m,sa):min(m,1.-sb));return;}
float h=asin(u),ta=h+gira(k,ia*D,al),tb=h-gira(k,al,(ia+1.)*D),va=1.-smoothstep(Q-.4*sa,Q+.001,abs(ta)),vb=1.-smoothstep(Q-.4*sb,Q+.001,abs(tb)),wa=va*max(1.-m,1.-vb)+1e-4*(1.-t),wb=vb*max(m,1.-va)+1e-4*t;
gl_FragColor=(foto(A,ca+ra*sin(clamp(ta,-Q,Q)))*wa+foto(B,cb+rb*sin(clamp(tb,-Q,Q)))*wb)/(wa+wb);}`;
  const suave = k => k * k * k * (k * (6 * k - 15) + 10), resto = (a, n) => ((a % n) + n) % n;

  class Giro {
    constructor(caja, { base = '', auto = true, alCambiar } = {}) {
      this.caja = caja; this.base = base; this.alCambiar = alCambiar; this.fotos = caja.querySelector('.giro-fotos');
      this.id = null; this.imgs = []; this.cache = {}; this.ang = 0; this.quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
      this.pausa = this.quieto || !auto; this.espera = 1600; this.mov = null; this.arrastra = false; this.libre = 0; this.visible = true; this.t = 0;
      this.lienzo(); this.gestos();
      if ('IntersectionObserver' in window) new IntersectionObserver(e => { this.visible = e[0].isIntersecting; }, { rootMargin: '80px' }).observe(caja);
      if ('ResizeObserver' in window) new ResizeObserver(() => { this.mide(); this.pinta(); }).observe(this.fotos);
      document.addEventListener('visibilitychange', () => { if (!document.hidden) this.pinta(); });
      requestAnimationFrame(t => this.bucle(t));
    }
    // ---- dibujo ----
    lienzo() {
      const c = document.createElement('canvas'); c.setAttribute('aria-hidden', 'true'); const g = c.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false }); if (!g) return;
      const comp = (k, s) => { const h = g.createShader(k); g.shaderSource(h, s); g.compileShader(h); return h; }, p = g.createProgram(); g.attachShader(p, comp(g.VERTEX_SHADER, VS)); g.attachShader(p, comp(g.FRAGMENT_SHADER, FS)); g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) return;
      g.useProgram(p); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW); const a = g.getAttribLocation(p, 'p'); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0);
      this.u = Object.fromEntries(['A', 'B', 'S', 'ia', 'ib', 't'].map(n => [n, g.getUniformLocation(p, n)])); g.uniform1i(this.u.A, 0); g.uniform1i(this.u.B, 1); g.uniform1i(this.u.S, 2); this.gl = g; this.canvas = c;
      c.addEventListener('webglcontextlost', e => { e.preventDefault(); this.gl = null; this.tex = null; if (this.imgs.length) this.fotos.replaceChildren(...this.imgs); this.pinta(); });
    }
    textura(datos, w, h) {
      const g = this.gl, x = g.createTexture(); g.bindTexture(g.TEXTURE_2D, x); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !w); const f = w ? g.NEAREST : g.LINEAR; if (w) g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, w, h, 0, g.RGBA, g.UNSIGNED_BYTE, datos); else g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, datos);
      g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, f); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, f); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); return x;
    }
    // borde izquierdo y derecho de la figura en cada fila, suavizado en vertical para que nada se desgarre
    siluetas(l) {
      const W = 280, c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }), out = new Uint8Array(8 * FIL * 4); c.width = W; c.height = FIL; const N = 14, G = []; for (let k = -N; k <= N; k++) G.push(Math.exp(-k * k / 26)); const sg = G.reduce((a, b) => a + b);
      l.forEach((im, i) => {
        x.clearRect(0, 0, W, FIL); x.drawImage(im, 0, 0, W, FIL); const d = x.getImageData(0, 0, W, FIL).data, L = new Float32Array(FIL).fill(-1), R = new Float32Array(FIL).fill(-1);
        for (let y = 0; y < FIL; y++) { let a = 0, b = W - 1; const o = y * W * 4 + 3; while (a < W && d[o + a * 4] < 128) a++; if (a >= W) continue; while (d[o + b * 4] < 128) b--; const p = a ? d[o + (a - 1) * 4] / 255 : 0, q = b < W - 1 ? d[o + (b + 1) * 4] / 255 : 0; L[y] = (a - p) / W; R[y] = (b + 1 + q) / W; }
        const y0 = L.findIndex(v => v >= 0); for (let y = 0; y < FIL; y++) if (L[y] < 0) { const k = y < y0 ? y0 : y - 1; L[y] = L[k]; R[y] = R[k]; }
        [L, R].forEach((V, k) => { for (let y = 0; y < FIL; y++) { let s = 0; for (let j = -N; j <= N; j++) s += G[j + N] * V[Math.max(0, Math.min(FIL - 1, y + j))]; const v = Math.max(0, Math.min(.99999, s / sg)) * 255, o = (y * 8 + i) * 4 + k * 2; out[o] = v | 0; out[o + 1] = Math.round((v % 1) * 255); } });
      }); return out;
    }
    mide() { if (!this.gl) return; const c = this.canvas, d = Math.min(2, window.devicePixelRatio || 1), h = Math.round(c.clientHeight * d), w = Math.round(c.clientWidth * d); if (h && (c.width !== w || c.height !== h)) { c.width = w; c.height = h; } }
    pinta() {
      if (!this.imgs.length) return; const a = resto(this.ang, 360) / 45, i = Math.floor(a + 1e-6) % 8, j = (i + 1) % 8; let t = a - Math.floor(a + 1e-6); if (t < .002) t = 0;
      if (this.gl && this.tex) { const g = this.gl; if (!this.canvas.height) return; g.viewport(0, 0, this.canvas.width, this.canvas.height); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, this.tex[i]); g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, this.tex[j]); g.activeTexture(g.TEXTURE2); g.bindTexture(g.TEXTURE_2D, this.tex[8]); g.uniform1f(this.u.ia, i); g.uniform1f(this.u.ib, j); g.uniform1f(this.u.t, t); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); }
      else { const n = t < .5 ? i : j; this.imgs.forEach((im, k) => { im.style.opacity = k === n ? 1 : 0; }); }
      const v = a > 7.4 || a < .6 ? 'delante' : a > 3.4 && a < 4.6 ? 'detras' : ''; if (v !== this.vista) { this.vista = v; this.alCambiar && this.alCambiar(v, this.pausa); }
    }
    // ---- fotos ----
    carga(id) {
      if (this.cache[id]) return this.cache[id];
      return this.cache[id] = Promise.all([0, 45, 90, 135, 180, 225, 270, 315].map(g => new Promise(r => { const im = new Image(); im.decoding = 'async'; im.width = 560; im.height = 1000; im.alt = ''; im.draggable = false; im.onload = () => (im.decode ? im.decode().catch(() => { }) : Promise.resolve()).then(() => r(im)); im.onerror = () => r(null); im.src = `${this.base}img/giro/${id}/${g}.webp`; })));
    }
    async pon(id, { desde } = {}) {
      if (id === this.id) return; const turno = this.turno = (this.turno || 0) + 1, lento = setTimeout(() => this.caja.classList.add('cargando'), 200), l = await this.carga(id); clearTimeout(lento); if (turno !== this.turno) return; this.caja.classList.remove('cargando');
      if (l.some(x => !x)) { delete this.cache[id]; return; } this.id = id; this.imgs = l; if (desde != null) { this.ang = desde; this.mov = null; this.espera = 1600; }
      if (this.gl) { const g = this.gl, viejas = this.tex; this.tex = l.map(im => this.textura(im)); this.tex.push(this.textura(this.siluetas(l), 8, FIL)); if (viejas) viejas.forEach(x => g.deleteTexture(x)); if (this.canvas.parentNode !== this.fotos) this.fotos.replaceChildren(this.canvas); this.mide(); } else this.fotos.replaceChildren(...l);
      this.pinta();
    }
    // ---- movimiento ----
    bucle(ts) {
      const dt = this.t ? Math.min(60, ts - this.t) : 0; this.t = ts;
      if (this.mov) { const k = Math.min(1, (ts - this.mov.t0) / this.mov.dur); this.ang = this.mov.de + (this.mov.a - this.mov.de) * suave(Math.max(0, k)); if (k >= 1) { this.ang = this.mov.a; this.mov = null; this.espera = 1900; } this.pinta(); }
      else if (!this.pausa && !this.arrastra && this.visible && !document.hidden && this.imgs.length && ts > this.libre) { this.espera -= dt; if (this.espera <= 0) { const a = (Math.floor(this.ang / 180 + .01) + 1) * 180; this.ir(a, 700 + (a - this.ang) * 13); } }
      requestAnimationFrame(t => this.bucle(t));
    }
    ir(a, dur) { this.mov = { de: this.ang, a, t0: performance.now(), dur: this.quieto ? 1 : dur }; }
    mira(destino) { const d = resto(destino - this.ang + 180, 360) - 180; this.toque(); if (Math.abs(d) > 1) this.ir(this.ang + (d <= -179 ? 180 : d), 350 + Math.abs(d) * 7); }
    paso(n) { this.toque(); const de = this.mov ? this.mov.a : this.ang; this.ir(Math.round(de / 45) * 45 + n * 45, 480); }
    toque() { this.libre = performance.now() + 3000; this.espera = 0; }
    parar(si) { this.pausa = si; if (si && this.mov) this.ir(Math.round(this.ang / 45) * 45, 250); if (!si) { this.libre = 0; this.espera = 0; } this.alCambiar && this.alCambiar(this.vista, this.pausa); }
    gestos() {
      const c = this.caja; let id = null, x0 = 0, a0 = 0;
      c.addEventListener('pointerdown', e => { if (e.button > 0 || e.target.closest('button,a')) return; id = e.pointerId; x0 = e.clientX; a0 = this.ang; this.arrastra = true; this.mov = null; c.classList.add('arrastrando'); try { c.setPointerCapture(id); } catch { } });
      c.addEventListener('pointermove', e => { if (!this.arrastra || e.pointerId !== id) return; this.ang = a0 - (e.clientX - x0) * (300 / Math.max(280, Math.min(560, c.clientWidth))); this.pinta(); });
      const fin = e => { if (!this.arrastra || (e && e.pointerId !== id)) return; this.arrastra = false; c.classList.remove('arrastrando'); this.toque(); this.ir(Math.round(this.ang / 45) * 45, 260); };
      ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => c.addEventListener(n, fin));
      c.addEventListener('keydown', e => { const n = { ArrowLeft: 1, ArrowRight: -1 }[e.key]; if (n && e.target === c) { e.preventDefault(); this.paso(n); } });
    }
  }
  window.Giro = Giro;
})();
