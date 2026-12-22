// El emblema de Lethargus en 3D. WebGL2 a pelo, sin librerías: se forma a partir de su propio logotipo.
const U = 1 / 573, CX = 570, CY = 290;
const V = `#version 300 es
precision highp float;
layout(location=0) in vec4 a;      // xyz (z solo en primitivas) + distancia al borde
layout(location=1) in vec4 n;      // normal de primitiva + pieza
uniform mat4 P, M; uniform mat4 Z[9]; uniform float lado;
out vec3 w; out vec3 nr; out vec2 q; out float d; flat out int pz; flat out float sd;
float alt(float d){ return 10.*smoothstep(0.,7.,d) - 5.*smoothstep(8.,14.,d) + 9.*(1.-exp(-max(d-12.,0.)/10.)); }
void main(){
  int k=int(n.w+.5); vec3 p=a.xyz; nr=n.xyz; d=a.w; pz=k; sd=lado;
  if(k<5){ float r=length(p.xy); float c=1.-smoothstep(0.,300.*${U},r); p.z=lado*alt(d)*1.75*${U}+c*62.*${U}; q=a.xy; }
  else q=a.xy;
  mat4 T=M*Z[k]; vec4 g=T*vec4(p,1.); w=g.xyz; nr=mat3(T)*nr; gl_Position=P*g;
}`;
const F = `#version 300 es
precision highp float;
in vec3 w; in vec3 nr; in vec2 q; in float d; flat in int pz; flat in float sd;
uniform mat4 M; uniform mat4 Z[9]; uniform sampler2D nm, piel; uniform vec4 caja; uniform float luz, golpe, brillo, t; uniform vec3 cam;
out vec4 o;
float foco(vec3 r, vec3 L, vec3 T, vec2 m, float s){ vec3 B=cross(L,T); float k=dot(r,L); if(k<=0.) return 0.; vec2 p=vec2(dot(r,T),dot(r,B))/k; vec2 e=smoothstep(m+s,m-s*.4,abs(p)); return e.x*e.y; }
// escenario: dos paneles, contras de color y suelo
vec3 sala(vec3 r, float ru){
  float s=.05+ru*.9;
  vec3 c=mix(vec3(.018,.010,.040),vec3(.085,.055,.170),smoothstep(-.6,.9,r.y));
  c+=vec3(1.,.90,.80)*5.2*foco(r,normalize(vec3(-.55,.62,.62)),normalize(vec3(.75,.0,.665)),vec2(.42,.16),s)*luz;
  c+=vec3(.86,.80,1.)*2.6*foco(r,normalize(vec3(.75,.30,.55)),normalize(vec3(.0,1.,.0)),vec2(.60,.07),s)*luz;
  c+=vec3(1.,.34,.72)*(2.9+golpe*3.)*foco(r,normalize(vec3(-.95,-.10,-.10)),normalize(vec3(.0,1.,.1)),vec2(.8,.22),s);
  c+=vec3(1.,.56,.24)*(3.4+golpe*2.5)*foco(r,normalize(vec3(.92,-.25,-.18)),normalize(vec3(.0,1.,.1)),vec2(.7,.20),s);
  c+=vec3(.50,.26,.62)*.42*smoothstep(-.15,-.8,r.y);
  return c;
}
float dif(vec3 n, vec3 L){ return max(dot(n,L),0.); }
void main(){
  vec3 n; float met; float grieta=0.; vec3 v=normalize(cam-w);
  if(pz<5){
    vec2 u=(q/${U}+vec2(${CX}.,0.)); u=vec2(u.x,${CY}.-q.y/${U}); u=(u-caja.xy)/(caja.zw-caja.xy);
    vec4 e=texture(nm,u); vec2 g=e.xy*sd;
    float r=length(q); float h=300.*${U}; float x=clamp(r/h,0.,1.); vec2 gz= r>1e-4 ? -(62.*${U})*(6.*x*(1.-x)/h)*q/r : vec2(0.);
    n=normalize(vec3(-(g+gz),1.))*sd;
    n=normalize(mat3(M)*mat3(Z[pz])*n);
    met=1.-smoothstep(9.4,12.2,e.z); grieta=texture(piel,(vec2(q.x,-q.y)/${U}+vec2(${CX}.,${CY}.))/vec2(1146.,1100.)).r-.5;
  } else {
    n=normalize(nr); met=d; grieta=texture(piel,q*.9+.5).r-.5;
  }
  if(dot(n,v)<0.) n=-n;
  float nv=clamp(dot(n,v),0.,1.); float aa=min(length(fwidth(n))*.55,.7); vec3 r=reflect(-v,n);
  vec3 k1=normalize(vec3(-.55,.62,.62)), k2=normalize(vec3(.75,.30,.55));
  // canto: oro rosa bruñido
  vec3 f0=vec3(1.,.60,.36); vec3 fm=f0+(1.-f0)*pow(1.-nv,5.);
  float rm=.12+max(-grieta,0.)*1.1+aa;
  vec3 metal=fm*(sala(r,rm)*.92+sala(normalize(r+n*.6),.75)*.42)*(1.12+grieta*1.6);
  // interior: esmalte morado con grietas
  float fr=.045+.955*pow(1.-nv,5.);
  vec3 base=mix(vec3(.010,.003,.048),vec3(.115,.020,.330),clamp(.36+grieta*2.6+n.y*.30,0.,1.));
  vec3 esm=base*(.22+1.9*dif(n,k1)*luz+.9*dif(n,k2)*luz)+vec3(.72,.42,1.)*pow(max(grieta-.05,0.)*2.2,1.6)*1.1*luz;
  esm+=base*vec3(1.1,.6,1.6)*golpe*.9;
  esm+=sala(r,.05+aa+max(-grieta,0.)*.3)*(fr+.035)*1.5;
  vec3 c=mix(esm,metal,met);
  if(pz>6) esm*=mix(.42,1.,pow(1.-nv,1.5)+smoothstep(.8,1.,nv)*0.); c=mix(esm,metal,met);
  if(pz==5){ // pupila: amatista encendida por dentro
    float c0=1.-nv; vec3 den=mix(vec3(1.,.45,.62),vec3(.26,.03,.70),smoothstep(.02,.42,c0));
    float fib=.5+.5*sin(atan(q.y,q.x)*22.+sin(length(q)*90.)*1.4); 
    float ani=smoothstep(.045,.10,c0)*(1.-smoothstep(.22,.80,c0));
    vec3 dentro=den*(.05+ani*(.30+.70*fib*fib))*brillo;
    c=vec3(.012,.004,.04)+dentro*1.25+sala(r,.03)*(fr+.03)*1.6;
  }
  c*=1.15; c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14); c=pow(clamp(c,0.,1.),vec3(1./2.2));
  o=vec4(c,1.);
}`;
const id = () => [1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1];
const mul = (a, b) => { const o = new Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c*4+r] = a[r]*b[c*4] + a[4+r]*b[c*4+1] + a[8+r]*b[c*4+2] + a[12+r]*b[c*4+3]; return o; };
const tr = (x, y, z) => [1,0,0,0, 0,1,0,0, 0,0,1,0, x,y,z,1];
const rx = a => { const c = Math.cos(a), s = Math.sin(a); return [1,0,0,0, 0,c,s,0, 0,-s,c,0, 0,0,0,1]; };
const ry = a => { const c = Math.cos(a), s = Math.sin(a); return [c,0,-s,0, 0,1,0,0, s,0,c,0, 0,0,0,1]; };
const rz = a => { const c = Math.cos(a), s = Math.sin(a); return [c,s,0,0, -s,c,0,0, 0,0,1,0, 0,0,0,1]; };
const es = k => [k,0,0,0, 0,k,0,0, 0,0,k,0, 0,0,0,1];
const ss = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const sal = (x) => x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.pow(2, -10 * x) * Math.cos(x * 5.2);

const imagen = async url => createImageBitmap(await (await fetch(url)).blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
const enHilo = url => new Promise((ok, no) => { const w = new Worker(new URL('./ojo-malla.js', import.meta.url), { type: 'module' }); w.onmessage = e => { w.terminate(); e.data ? ok(e.data) : no(); }; w.onerror = e => { w.terminate(); no(e); }; w.postMessage(url); });
const forma = async url => { try { return await enHilo(url); } catch { return (await import('./ojo-malla.js')).malla(url); } };

export async function crear(lienzo, op) {
  const gl = lienzo.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'low-power', failIfMajorPerformanceCaveat: !op.fijo });
  if (!gl) return null;
  const ruta = f => new URL(op.base + 'img/ojo/' + f, document.baseURI).href;
  const [{ W, H, caja, N, vs, ns, ix, nRel }, piel] = await Promise.all([forma(ruta('forma.webp')), imagen(ruta('piel.webp'))]);
  // --- GL
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; };
  const pr = gl.createProgram(), sv = sh(gl.VERTEX_SHADER, V), sf = sh(gl.FRAGMENT_SHADER, F); gl.attachShader(pr, sv); gl.attachShader(pr, sf); gl.linkProgram(pr);
  const par = gl.getExtension('KHR_parallel_shader_compile'); if (par) while (!gl.getProgramParameter(pr, par.COMPLETION_STATUS_KHR) && !gl.isContextLost()) await new Promise(r => setTimeout(r, 16));
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.warn(gl.getShaderInfoLog(sv), gl.getShaderInfoLog(sf), gl.getProgramInfoLog(pr)); return null; }
  gl.useProgram(pr); const u = n => gl.getUniformLocation(pr, n);
  const buf = (d, i) => { gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 0, 0); };
  buf(vs, 0); buf(ns, 1); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW);
  const tex = (i, f) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); f(); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); };
  tex(0, () => gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, W, H, 0, gl.RGBA, gl.FLOAT, N));
  tex(1, () => gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, piel));
  gl.uniform1i(u('nm'), 0); gl.uniform1i(u('piel'), 1); gl.uniform4f(u('caja'), ...caja);
  gl.enable(gl.DEPTH_TEST); gl.clearColor(0, 0, 0, 0);
  const uP = u('P'), uM = u('M'), uZ = u('Z'), uL = u('lado'), uLuz = u('luz'), uG = u('golpe'), uB = u('brillo'), uT = u('t'), uC = u('cam');

  // --- vida
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let vivo = true, visible = true, raf = 0, ant = 0, yaw = quieto ? 0 : op.yaw || 0, pit = 0, vy = 0, toca = false, px = 0, py = 0, hasta = 0, nace = 0, mx = 0, my = 0, ox = 0, oy = 0, anillo = 0, pul = 0, giro = 1;
  const CAM = 5.2;
  function medir() { const r = lienzo.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, innerWidth < 700 ? 2 : 1.75); const w = Math.max(2, Math.round(r.width * dpr)), h = Math.max(2, Math.round(r.height * dpr)); if (lienzo.width !== w || lienzo.height !== h) { lienzo.width = w; lienzo.height = h; } }
  function pinta(ms) {
    if (!nace) nace = ms; const dt = Math.min(.05, (ms - ant) / 1000 || .016); ant = ms; const t = (ms - nace) / 1000;
    const e = op.fijo || quieto ? 9 : t; const s = (a, b) => sal((e - a) / b);
    const g = op.golpe ? op.golpe() : 0; pul += (g - pul) * (g > pul ? .55 : .12);
    if (!quieto && !op.fijo) {
      if (!toca) { if (ms > hasta) giro += (1 - giro) * Math.min(1, dt * 2); yaw += (vy + giro * .34 * ss(2.1, 4, t)) * dt; vy *= Math.pow(.04, dt); pit += (0 - pit) * dt * 1.6; }
      anillo += dt * (.9 + pul * 5);
    }
    ox += (mx - ox) * .06; oy += (my - oy) * .06;
    const w = lienzo.width, h = lienzo.height; gl.viewport(0, 0, w, h); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const mm = op.medio, f = 2 * CAM / mm, zn = 1, zf = 12; // op.medio: ancho visible en unidades del emblema
    const P = [f, 0, 0, 0, 0, f * w / h, 0, 0, 0, 0, (zf + zn) / (zn - zf), -1, 0, 0, 2 * zf * zn / (zn - zf), 0];
    const cy = op.centro; // altura del ojo dentro del lienzo (0 arriba, 1 abajo)
    P[9] = -(1 - 2 * cy);
    const M = mul(tr(0, 0, -CAM), mul(rx(.05 + pit - oy * .10), ry(yaw + ox * .16)));
    // despertar: cada pieza vuelve a su sitio
    const a1 = 1 - s(.35, 1.9), a2 = 1 - s(.15, 2.0), a3 = 1 - s(.35, 1.9), a4 = 1 - s(0, 2.2), a6 = 1 - s(.5, 2.1), a7 = 1 - s(.2, 2.4), a8 = 1 - s(.7, 1.7);
    const Z = [id(), mul(rx(1.45 * a1), rz(.5 * a1)), mul(ry(2.4 * a2), rz(1.2 * a2)), mul(rx(-1.45 * a3), rz(-.5 * a3)), mul(rx(-1.75 * a4), ry(.9 * a4)),
      mul(tr(0, 0, 58 * U), mul(mul(ry(ox * .5), rx(-oy * .4)), es(1 + pul * .13))),
      mul(tr(0, 0, 54 * U), mul(ry(anillo + 3 * a6), rx(.35 * Math.sin(anillo * .5)))),
      mul(rz(-3.1 * a7), id()), mul(tr(0, 1.1 * a8, 0), id())];
    gl.uniformMatrix4fv(uP, false, P); gl.uniformMatrix4fv(uM, false, M); gl.uniformMatrix4fv(uZ, false, new Float32Array(Z.flat()));
    const luz = op.fijo ? 1 : .06 + .94 * ss(.5, 1.9, e);
    gl.uniform1f(uLuz, luz); gl.uniform1f(uG, pul); gl.uniform1f(uB, (op.fijo ? 1 : ss(.9, 1.6, e)) * (.8 + pul * 1.1)); gl.uniform1f(uT, t);
    const mi = [M[0], M[4], M[8], M[1], M[5], M[9], M[2], M[6], M[10]]; void mi; gl.uniform3f(uC, 0, 0, 0);
    gl.uniform1f(uL, 1); gl.drawElements(gl.TRIANGLES, nRel, gl.UNSIGNED_INT, 0); gl.uniform1f(uL, -1); gl.drawElements(gl.TRIANGLES, nRel, gl.UNSIGNED_INT, 0);
    gl.uniform1f(uL, 1); gl.drawElements(gl.TRIANGLES, ix.length - nRel, gl.UNSIGNED_INT, nRel * 4);
    if (op.alPintar) op.alPintar(luz, pul, t);
  }
  const bucle = ms => { raf = 0; if (!vivo || !visible || document.hidden) return; medir(); pinta(ms); if (!quieto && !op.fijo) raf = requestAnimationFrame(bucle); };
  const sigue = () => { if (!raf && vivo && visible && !document.hidden) { ant = performance.now(); raf = requestAnimationFrame(bucle); } };
  const io = new IntersectionObserver(e => { visible = e[e.length - 1].isIntersecting; sigue(); }); io.observe(lienzo);
  const ro = new ResizeObserver(() => sigue()); ro.observe(lienzo);
  const vis = () => sigue(); document.addEventListener('visibilitychange', vis);
  const mueve = e => { if (e.pointerType === 'mouse') { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; } if (toca) { const dx = e.clientX - px; px = e.clientX; yaw += dx * .0085; vy = dx * .0085 / .016 * .35; if (e.pointerType === 'mouse') { pit = Math.max(-.5, Math.min(.5, pit + (e.clientY - py) * .005)); } py = e.clientY; } };
  const suelta = () => { if (toca) { toca = false; hasta = performance.now() + 3000; lienzo.classList.remove('coge'); } };
  const coge = e => { toca = true; giro = 0; vy = 0; px = e.clientX; py = e.clientY; lienzo.classList.add('coge'); lienzo.setPointerCapture?.(e.pointerId); };
  if (!op.fijo) { addEventListener('pointermove', mueve, { passive: true }); addEventListener('pointerup', suelta); addEventListener('pointercancel', suelta); lienzo.addEventListener('pointerdown', coge); }
  lienzo.addEventListener('webglcontextlost', e => { e.preventDefault(); vivo = false; op.alPerder?.(); });
  medir(); sigue();
  return { tri: ix.length / 3, pinta: ms => { medir(); pinta(ms); }, pose(y, p) { yaw = y; pit = p || 0; }, fin() { vivo = false; cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); document.removeEventListener('visibilitychange', vis); removeEventListener('pointermove', mueve); removeEventListener('pointerup', suelta); removeEventListener('pointercancel', suelta); gl.getExtension('WEBGL_lose_context')?.loseContext(); } };
}
