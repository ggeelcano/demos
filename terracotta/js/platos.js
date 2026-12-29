// Los platos a lo grande: la foto se deshace en la siguiente, como barro al agua
export function platos(caja, urls, quieto) {
  const c = document.createElement('canvas'), g = c.getContext('webgl', { alpha: false, antialias: false }); if (!g) return null;
  const sh = (t, s) => { const x = g.createShader(t); g.shaderSource(x, s); g.compileShader(x); return x; }, p = g.createProgram();
  g.attachShader(p, sh(g.VERTEX_SHADER, 'attribute vec2 a; varying vec2 u; void main(){ u=a*.5+.5; gl_Position=vec4(a,0.,1.); }'));
  g.attachShader(p, sh(g.FRAGMENT_SHADER, `precision highp float; varying vec2 u; uniform sampler2D A,B; uniform float p,t,ap; uniform vec2 m;
    float h(vec2 v){ return fract(sin(dot(v,vec2(127.1,311.7)))*43758.5453); } float n(vec2 v){ vec2 i=floor(v),f=fract(v); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
    float fb(vec2 v){ return .55*n(v)+.28*n(v*2.1+3.)+.17*n(v*4.3+9.); }
    vec3 fina(sampler2D s,vec2 v){ vec2 T=vec2(1000.,667.),o=1./T,P=v*T,c=floor(P-.5)+.5,f=P-c,w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),W=w1+w2,a=(c-1.)*o,b=(c+2.)*o,m=(c+w2/W)*o;
      vec3 r=(texture2D(s,a).rgb*w0.x+texture2D(s,vec2(m.x,a.y)).rgb*W.x+texture2D(s,vec2(b.x,a.y)).rgb*w3.x)*w0.y+(texture2D(s,vec2(a.x,m.y)).rgb*w0.x+texture2D(s,m).rgb*W.x+texture2D(s,vec2(b.x,m.y)).rgb*w3.x)*W.y+(texture2D(s,vec2(a.x,b.y)).rgb*w0.x+texture2D(s,vec2(m.x,b.y)).rgb*W.x+texture2D(s,b).rgb*w3.x)*w3.y;
      vec3 l=.25*(texture2D(s,v+o*vec2(1.,.4)).rgb+texture2D(s,v+o*vec2(-1.,-.4)).rgb+texture2D(s,v+o*vec2(-.4,1.)).rgb+texture2D(s,v+o*vec2(.4,-1.)).rgb); return clamp(r+clamp((r-l)*.5,-.045,.045),0.,1.); }
    vec3 foto(sampler2D s,vec2 q,float z){ float af=1.4993; vec2 k=ap>af?vec2(1.,af/ap):vec2(ap/af,1.); return fina(s,.5+(q-.5+m*.012)*k*z); }
    void main(){ vec2 q=vec2(u.x*ap,u.y); float f=fb(q*2.6+7.), e=smoothstep(p*1.5-.5,p*1.5,1.-(u.y*.55+f*.45)); float k=1.-e; float w=4.*k*(1.-k)*step(.001,p)*step(p,.999); vec2 d=(vec2(fb(q*3.+2.),fb(q*3.+15.))-.5)*w*.20;
      vec3 b=foto(B,u-d*.7,.99-.05*p), a=p<.999?foto(A,u+d,.94-.05*p):b; gl_FragColor=vec4(mix(a,b,k)*(1.-.35*w),1.); }`));
  g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) return null; g.useProgram(p);
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.bindAttribLocation(p, 0, 'a'); g.vertexAttribPointer(g.getAttribLocation(p, 'a'), 2, g.FLOAT, false, 0, 0);
  const U = k => g.getUniformLocation(p, k), uP = U('p'), uAp = U('ap'), uM = U('m'); g.uniform1i(U('A'), 0); g.uniform1i(U('B'), 1);
  const T = urls.map(() => null), trae = i => T[i] ||= new Promise((ok, mal) => { const im = new Image(); im.onload = () => { const x = g.createTexture(); g.activeTexture(g.TEXTURE2); g.bindTexture(g.TEXTURE_2D, x); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, true); g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, im); for (const [a, b] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, a, b); ok(x); }; im.onerror = () => { T[i] = null; mal(new Error(urls[i])); }; im.src = urls[i]; });
  let a = -1, x = 1, ta, tb, ve = false, mx = 0, my = 0, gx = 0, gy = 0, u = 0, cola = null, ocupa = false, pide = true;
  const mide = () => { const d = Math.min(2, devicePixelRatio || 1); c.width = c.clientWidth * d; c.height = c.clientHeight * d; g.viewport(0, 0, c.width, c.height); g.uniform1f(uAp, c.width / Math.max(1, c.height)); pide = true; };
  // Solo cuenta el último plato pedido: los de en medio se saltan
  async function pon(i) {
    if (!tb || ocupa || x < 1) { cola = i; return; }
    cola = null; if (i === a) return;
    ocupa = true; const n = await trae(i).catch(() => null); ocupa = false;
    if (n) { ta = tb; tb = n; a = i; x = quieto ? 1 : 0; pide = true; trae((i + 1) % urls.length).catch(() => {}); }
    turno();
  }
  function turno() { if (cola !== null && tb && !ocupa && x === 1) { const k = cola; cola = null; pon(k); } }
  async function arranca() {
    if (tb || ocupa) return;
    ocupa = true; const i = cola ?? 0, n = await trae(i).catch(() => null); ocupa = false; if (!n) return;
    ta = tb = n; a = i; x = 1; pide = true; caja.classList.add('va'); turno(); trae((i + 1) % urls.length).catch(() => {});
  }
  const pinta = t => { requestAnimationFrame(pinta); const dt = Math.min(.05, (t - u) / 1000); u = t; if (!ve || !tb) return; const antes = gx + gy; gx += (mx - gx) * .08; gy += (my - gy) * .08; if (x < 1) { x = Math.min(1, x + dt / .85); pide = true; if (x === 1) turno(); } if (!pide && Math.abs(antes - gx - gy) < 1e-4) return; pide = false;
    g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, x < 1 ? ta : tb); g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, tb); g.uniform1f(uP, x < 1 ? x * x * (3 - 2 * x) : 1); g.uniform2f(uM, gx, gy); g.drawArrays(g.TRIANGLES, 0, 3); };
  caja.append(c); new ResizeObserver(mide).observe(c); new IntersectionObserver(l => { ve = l.at(-1).isIntersecting; pide = true; if (ve) arranca(); }, { rootMargin: '600px' }).observe(caja);
  if (!quieto) caja.addEventListener('pointermove', e => { const r = caja.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width * 2 - 1; my = 1 - (e.clientY - r.top) / r.height * 2; }); requestAnimationFrame(pinta);
  return { pon, get vista() { return x === 1 && !ocupa && cola === null ? a : -1; } };
}
