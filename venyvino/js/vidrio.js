// Vidrio y vino calculados rayo a rayo. Cada píxel sigue la luz: entra, se dobla en cada cara, pierde color según lo que atraviesa y sale
// hacia el bar. Copa y botella son cuádricas de revolución (js/perfiles.js), así que cada corte es exacto. 1 unidad = 10 cm.
import * as T from './vendor/three.module.min.js';
import { Q } from './perfiles.js';
export { T, Q };
export const radioQ = (q, y) => { let k = 0; while (k < q.length - 2 && y > q[k + 1][0]) k++; const u = y - q[k][0]; return Math.sqrt(Math.max(0, (q[k][1] * u + q[k][2]) * u + q[k][3])); };

export const COMUN = /* glsl */`
precision highp float; precision highp int; precision highp samplerCube;
uniform samplerCube tEnv; uniform sampler2D tA; uniform mat4 uPV; uniform float uZF; uniform int uMu; uniform vec2 uJ; uniform vec4 uBo; uniform vec3 uCam;
float fres(float c, float n1, float n2) { c = clamp(c, 0., 1.); float s = n1 / n2; s = s * s * (1. - c * c); float k = sqrt(max(0., 1. - s)), a = (n1 * c - n2 * k) / (n1 * c + n2 * k), b = (n1 * k - n2 * c) / (n1 * k + n2 * c); return s >= 1. ? 1. : .5 * (a * a + b * b); }
// lo que ve un rayo que sale al bar: la botella, la barra, el fondo o el resto del local
vec3 mundo(vec3 P, vec3 d, float l) {
  float t = 1e5; vec2 o = P.xz - uBo.xy; float a = dot(d.xz, d.xz) + 1e-9, b = dot(o, d.xz), c = dot(o, o);
  if (uBo.w > .5 && b < 0.) { float D = b * b - a * (c - uBo.z * uBo.z), q = (-b - sqrt(max(D, 0.))) / a, y = P.y + d.y * q; if (D > 0. && q > 0. && y > 0. && y < 1.95) t = q; D = b * b - a * (c - .0256); q = (-b - sqrt(max(D, 0.))) / a; y = P.y + d.y * q; if (D > 0. && q > 0. && y >= 1.95 && y < 3.) t = min(t, q); }
  float q = -P.y / d.y; if (d.y < -.001 && (uBo.w < -.5 || P.z + d.z * q > -2.6)) t = min(t, max(q, 0.)); bool pie = uBo.w < -.5 && t < 9e4 && length(o + d.xz * t) < uBo.z; if (t > 9e4 && d.z < -.02) t = (uZF - P.z) / d.z;
  vec4 h = uPV * vec4(P + d * min(t, 60.), 1.); vec2 u = h.xy / h.w * .5 + .5, e = min(u, 1. - u); float w = t < 9e4 && h.w > 0. && !pie ? smoothstep(0., .05, min(e.x, e.y)) : 0.;
  return min(mix(textureLod(tEnv, d, max(0., l - .5)).rgb, textureLod(tA, clamp(u, .002, .998), l).rgb, w), vec3(14.));
}
float az3(vec3 p) { p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float ruido(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(mix(mix(az3(i), az3(i + vec3(1, 0, 0)), f.x), mix(az3(i + vec3(0, 1, 0)), az3(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(az3(i + vec3(0, 0, 1)), az3(i + vec3(1, 0, 1)), f.x), mix(az3(i + vec3(0, 1, 1)), az3(i + vec3(1, 1, 1)), f.x), f.y), f.z); }
`;
// Un solo programa para la copa y la botella. Medios: 0 aire de fuera, 1 vidrio, 2 aire de dentro, 3 vino.
// Superficies, en este orden: 0 por fuera, 2 hueco del culo por fuera, 1 por dentro, 3 hueco del culo por dentro.
const FG = COMUN + /* glsl */`
varying vec3 vP, vN; uniform mat4 uM; uniform vec4 uQ[NQ], uL[32]; uniform ivec2 uR[4]; uniform vec4 uPl, uE1, uE2; uniform vec3 uCL, uSg, uSl, uPap, uCh, uChC; uniform float uCap, uCa2, uPa, uLA, uYt, uY0, uOn, uT, uRn, uOnd; uniform int uNP, uNT, uNF; uniform bool uBoca;
vec3 normalQ(int k, vec3 p) { vec4 q = uQ[k]; return normalize(vec3(p.x, -(q.y * (p.y - q.x) + .5 * q.z), p.z)); }
bool tapa(vec3 p) { float a = atan(p.x, p.z), b = abs(abs(a) - 3.14159265); return p.y > uCap && p.y < uCa2 || abs(a) < uE1.y && p.y > uE1.z && p.y < uE1.w || b < uE2.y && p.y > uE2.z && p.y < uE2.w; }
vec3 nvino(vec3 p) { float r = length(p.xz) + 1e-4, s = .95 * exp(-max(0., uRn - r) / .014); vec2 q = p.xz - uCh.xy - uChC.xy * (p.y - 2.25); float c = length(q) + 1e-3, w = uOn * .16 * (cos(c * 46. - uT * 26.) * exp(-c * 4.5) + .35 * cos(p.x * 19. + p.z * 13. - uT * 15.) * exp(-c * 1.5)); return normalize(uPl.xyz + vec3(-p.x / r * s - q.x / c * w, 0., -p.z / r * s - q.y / c * w)); }
vec3 traza(vec3 o, vec3 d, vec3 N0, vec3 Nr) {
  vec3 col = vec3(0.), thr = vec3(1.), da = d; int med = uBoca ? 2 : 0; bool ya = uCh.z <= 0.; mat3 R = mat3(uM);
  for (int i = 0; i < uNP; i++) {
    vec3 n = N0, sw = vec3(0.), sd = d; float t = 0., n1 = 1., n2 = 1.52, sl = .5 + .22 * float(i); int sig = 1; bool fuera = false, pared = true, nada = false, cho = false;
    if (med > 0) {
      int k = 0, kf = 0; bool ks = false; t = 1e5; float oo = dot(o.xz, o.xz), od = dot(o.xz, d.xz), dd = dot(d.xz, d.xz);
      if (abs(d.y) < 1e-5) d.y = 1e-5; bool up = d.y > 0.;
      int f = med == 1 ? 0 : 2, j = -1; vec4 q, z; bool s = false; // superficies: 0 por fuera, 1 culo por fuera, 2 por dentro, 3 culo por dentro. Un solo bucle: anidado tarda 20 veces más en compilar
      for (int e = 0; e < uNT; e++) {
        if (j < 0) { if (uR[f].x >= uR[f].y) f++; int g = f * 32 + clamp(int(o.y * 10.) + (up ? 0 : 1), 0, 31); vec4 v = uL[g >> 2]; j = int(v[g & 3]); q = uQ[j]; z = uQ[j + 1]; s = med == 1 ? f == 0 || f == 3 : f == 2; }
        float u = o.y - q.x, A = dd - q.y * d.y * d.y, B = od - (q.y * u + .5 * q.z) * d.y, C = oo - (q.y * u + q.z) * u - q.w, D = B * B - A * C, k1 = -(abs(B) + sqrt(max(D, 0.))), r1 = C / (k1 > -1e-9 ? -1e-9 : k1), r2 = k1 / A, h = B >= 0. ? (s ? r1 : r2) : (s ? -r2 : -r1), y = o.y + h * d.y;
        bool si = D >= 0. && h > -2e-4 && h < t && y >= q.x && y <= z.x; if (si) { t = h; k = j; kf = f; ks = s; }
        bool fin = si || ((up ? z.x : q.x) - o.y) / d.y > t; j += up ? 1 : -1; fin = fin || j < uR[f].x || j >= uR[f].y;
        if (fin) { f++; j = -1; if (f > uNF) break; } else if (up) { q = z; z = uQ[j + 1]; } else { z = q; q = uQ[j]; }
      }
      float tp = 1e5; if (med == 1) { if (d.y < 0.) tp = max(0., (uY0 - o.y) / d.y); } else { float f = dot(uPl.xyz, d); if (med == 3 ? f > 1e-5 : f < -1e-5) tp = max(0., (uPl.w - dot(uPl.xyz, o)) / f); }
      if (!ya && med == 2) { vec2 q = o.xz - uCh.xy - uChC.xy * (o.y - 2.25), e = d.xz - uChC.xy * d.y; float r0 = uCh.z + uChC.z * (o.y - 2.25), r1 = uChC.z * d.y, a = dot(e, e) - r1 * r1, b = dot(q, e) - r0 * r1, D = b * b - a * (dot(q, q) - r0 * r0), s = (-b - sqrt(max(D, 0.))) / a; if (D > 0. && s > 0. && s < min(t, tp)) { cho = true; t = s; tp = 1e5; } }
      pared = t <= tp; t = min(t, tp); nada = t > 9e4; if (nada) t = 0.; thr *= exp(-(med == 1 ? uSg : med == 3 ? uSl : vec3(0.)) * max(t, 0.)); o += d * t; n1 = med == 1 ? 1.52 : med == 3 ? 1.345 : 1.;
      if (cho) { vec2 q = o.xz - uCh.xy - uChC.xy * (o.y - 2.25); n = normalize(vec3(q.x, .05 * uCh.z * (sin(o.y * 23. + uT * 37.) + sin(o.y * 9.7 + uT * 21.)), q.y)); n2 = 1.345; sig = 2; }
      else if (pared) { n = normalQ(k, o) * (ks ? -1. : 1.); if (med == 1) { fuera = kf < 2; if (!fuera) { sig = dot(uPl.xyz, o) < uPl.w ? 3 : 2; n2 = sig == 3 ? 1.345 : 1.; } else n2 = 1.; } }
      else if (med == 1) { n = vec3(0., 1., 0.); fuera = true; n2 = 1.; } else { n = nvino(o) * (med == 3 ? -1. : 1.); sig = 5 - med; n2 = med == 3 ? 1. : 1.345; if (dot(n, d) > -.01) n = normalize(n - d * (dot(n, d) + .01)); }
    }
    float c = -dot(d, n), F = fres(c, n1, n2); vec3 rd = reflect(d, n), td = refract(d, n, n1 / n2);
    if (nada) { sw = thr; sl += uLA; thr = vec3(0.); }
    else if (fuera && pared && tapa(o)) { vec3 h = normalize(R * vec3(o.x, 0., o.z)); col += thr * uPap * (o.y > uCap ? .05 : mix(pow(.5 + .5 * dot(h, vec3(-.86, 0., .5)), 1.6), 1., uPa) * (.86 + .14 * sin(o.y * 3.1 - .6)) * (.96 + .08 * ruido(o * vec3(38., 22., 38.)))); thr = vec3(0.); }
    else if (med == 0) { sw = thr * fres(-dot(d, Nr), 1., 1.52); sd = reflect(d, Nr); thr *= 1. - F; d = td; med = 1; }
    else if (fuera) { sw = thr * (1. - F); sd = td; sl += uLA; thr *= F; d = rd; }
    else if (cho) { sw = thr * F; sd = rd; thr *= (1. - F) * exp(-uSl * 1.7 * uCh.z * max(c, .03)); d = td; o += d * 1.6 * uCh.z * max(c, .03); ya = true; }
    else if (F > .5) { thr *= F; d = rd; }
    else { if (F > .012) { sw = thr * F; sd = med == 1 ? reflect(da, n) : rd; } thr *= 1. - F; d = td; med = sig; if (med == 2) da = d; }
    if (max(sw.r, max(sw.g, sw.b)) > .004) col += sw * mundo((uM * vec4(o, 1.)).xyz + vec3(0., 1e-4, 0.), normalize(R * sd), sl);
    if (max(thr.r, max(thr.g, thr.b)) < .012) break;
  } return col;
}
void main() {
  vec3 dx = dFdx(vP), dy = dFdy(vP), s = vec3(0.), Nm = normalize(vN);
  for (int m = 0; m < uMu; m++) { vec2 j = uMu == 1 ? uJ : m == 0 ? vec2(.25) : vec2(-.25);
    vec3 P = vP + dx * j.x + dy * j.y, N = vec3(0., 1., 0.), Nr = N;
    if (!uBoca) { // el punto se lleva a la superficie exacta, para que no se note la malla
      if (P.y < uYt) { P.y = max(P.y, uY0 + .0005); int k = 0; for (int i = 0; i < uR[0].y; i++) if (P.y >= uQ[i].x) k = i; vec4 q = uQ[k]; float u = P.y - q.x; P.xz *= sqrt(max(1e-6, (q.y * u + q.z) * u + q.w)) / max(1e-4, length(P.xz)); N = Nr = normalQ(k, P); } else { N = normalize(vec3(P.x, 0., P.z)); P.xz = N.xz * .1465; Nr = Nm; }
      if (uOnd > 0.) { vec3 w = vec3(ruido(vec3(P.xz * 5., P.y * 2.1)), ruido(vec3(P.xz * 4.3 + 7., P.y * 2.9)), ruido(P * 5.7 + 3.)) - .5; Nr = normalize(Nr + w * uOnd); } }
    vec3 d = normalize(P - uCL); float c = dot(N, d); if (c > -.02) N = normalize(N - d * (c + .02)); c = dot(Nr, d); if (c > -.02) Nr = normalize(Nr - d * (c + .02));
    s += min(traza(P, d, N, Nr), vec3(14.)); }
  gl_FragColor = vec4(s / float(uMu), 1.);
}`;
// el contorno se engorda píxel y medio: la imagen buena recorta con el suyo, y así no quedan bordes sin calcular
const VG = 'varying vec3 vP,vN;uniform vec2 uPx;void main(){vP=position;vN=normal;vec4 c=projectionMatrix*modelViewMatrix*vec4(position,1.);vec2 n=(projectionMatrix*vec4(normalMatrix*normal,0.)).xy;c.xy+=n/max(length(n),1e-5)*uPx*c.w;gl_Position=c;}';
const VC = 'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', FC = 'uniform sampler2D tC;uniform vec2 uTa;uniform float uKs;void main(){vec4 c=texture2D(tC,gl_FragCoord.xy/uTa*uKs);gl_FragColor=vec4(c.rgb/max(c.a,.001),1.);}';
// la pieza que se ve: misma malla, pero solo copia lo ya calculado
export const copia = (m, com, capa) => { const k = new T.Mesh(m.geometry, new T.ShaderMaterial({ side: m.material.side, uniforms: { tC: com.tC, uTa: com.uTa, uKs: com.uKs }, vertexShader: VC, fragmentShader: FC })); k.frustumCulled = false; k.layers.set(capa); return k; };
const NMAX = 44; let base = null;
// prepara las tablas y los datos de una pieza; todas comparten el mismo programa
export function vidrio(comun, sup, datos) { // sup: [por fuera, culo por fuera, por dentro, culo por dentro]
  const q = [], r = [], L = []; for (const l of sup) { const a = q.length; if (l) q.push(...l.map(x => new T.Vector4(...x))); r.push(a, l ? q.length - 1 : a); for (let i = 0; i < 32; i++) { let k = 0; if (l) while (k < l.length - 2 && l[k + 1][0] <= i / 10) k++; L.push(a + k); } } while (q.length < NMAX) q.push(new T.Vector4());
  const u = { ...comun, uQ: { value: q }, uL: { value: Array.from({ length: 32 }, (_, i) => new T.Vector4(...L.slice(i * 4, i * 4 + 4))) }, uR: { value: new Int32Array(r) }, uNT: { value: 44 }, uNF: { value: sup[3] ? 3 : 2 }, uM: { value: new T.Matrix4() }, uCL: { value: new T.Vector3() }, uSg: { value: new T.Vector3() }, uSl: { value: new T.Vector3() }, uPl: { value: new T.Vector4(0, 1, 0, -9) }, uE1: { value: new T.Vector4(0, -1, 0, 0) }, uE2: { value: new T.Vector4(0, -1, 0, 0) }, uPap: { value: new T.Vector3(.34, .3, .22) }, uPa: { value: .16 }, uCh: { value: new T.Vector3() }, uChC: { value: new T.Vector3() }, uCap: { value: 99 }, uCa2: { value: 99 }, uLA: { value: 1 }, uYt: { value: 99 }, uY0: { value: 0 }, uOn: { value: 0 }, uT: { value: 0 }, uRn: { value: 99 }, uOnd: { value: 0 }, uNP: { value: 14 }, uBoca: { value: false } };
  for (const k in datos) { const v = datos[k]; Array.isArray(v) ? u[k].value.set(...v) : u[k].value = v; } return u;
}
export const materia = (u, extra) => new T.ShaderMaterial({ uniforms: extra ? { ...u, ...extra } : u, defines: { NQ: NMAX }, vertexShader: VG, fragmentShader: FG });

export const VINOS3D = { tinto: [3.2, 31, 23], blanco: [.07, .15, .85], rosado: [.13, 1.2, 1.05], espumoso: [.1, .24, 1.1], vermut: [2.2, 9, 24] };
export const ALTO = 2.25, FONDO = .957;
export const dentro = y => radioQ(Q.copaI, y);
const malla = (q, n = 160, m = 190) => { const p = [], y0 = q[0][0], y1 = q.at(-1)[0]; for (let i = 0; i <= m; i++) { const k = i / m, y = y0 + (y1 - y0) * (k < .3 ? k / .3 * .12 : .12 + (k - .3) / .7 * .88); p.push(new T.Vector2(radioQ(q, y), y)); } return new T.LatheGeometry(p, n); };
// lo que no es ni copa ni botella pero también es transparente: el labio de la copa y el chorro
const FL = COMUN + /* glsl */`varying vec3 vP, vN; uniform vec3 uPos, uSl; uniform vec4 uL; void main() { vec3 p = vP + uPos, d = normalize(p - uCam), n = normalize(vN); if (dot(n, d) > 0.) n = -n; n = normalize(n + vec3(0., uL.w * (sin(vP.y * 17.) + .6 * sin(vP.y * 43. + vP.x * 20.)), 0.)); float c = max(.03, -dot(d, n)), F = fres(c, 1., uL.x); gl_FragColor = vec4(F * mundo(p, reflect(d, n), .3) + (1. - F) * mundo(p, refract(d, n, uL.y), 1.6) * exp(-uSl * uL.z * c), 1.); }`;
export const fino = (comun, extra) => new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { ...comun, ...extra }, vertexShader: VG, fragmentShader: FL });
export function copaVidrio(comun) {
  const g = new T.Group(), u = vidrio(comun, [Q.copaO, null, Q.copaI, null], { uSg: [.42, .16, .30], uSl: VINOS3D.tinto, uNP: 13, uLA: .7 });
  const c = new T.Mesh(malla(Q.copaO), materia(u)), d = new T.Mesh(new T.CircleGeometry(dentro(ALTO) + .001, 96).rotateX(-Math.PI / 2).translate(0, ALTO, 0), materia(u, { uBoca: { value: true } })), ro = radioQ(Q.copaO, ALTO), ri = dentro(ALTO);
  const lab = new T.Mesh(new T.TorusGeometry((ro + ri) / 2, (ro - ri) / 2 * 1.04, 12, 160).rotateX(Math.PI / 2).translate(0, ALTO, 0), fino(comun, { uPos: { value: g.position }, uSl: { value: new T.Vector3(.4, .2, .3) }, uL: { value: new T.Vector4(1.52, .62, .1, 0) } }));
  for (const m of [c, d, lab]) { m.layers.set(2); m.frustumCulled = false; g.add(m, copia(m, comun, 4)); } c.renderOrder = 1; d.renderOrder = 2; return { g, u, niv: FONDO, tipo(t) { u.uSl.value.set(...VINOS3D[t]); },
    pon(y, tx = 0, tz = 0) { this.niv = y; const l = 1 / Math.hypot(tx, 1, tz); u.uPl.value.set(-tx * l, l, -tz * l, y > .972 ? y * l : -9); u.uRn.value = dentro(Math.max(FONDO + .001, y)); },
    mira(cam) { u.uM.value.makeTranslation(g.position.x, g.position.y, g.position.z); u.uCL.value.copy(cam.position).sub(g.position); } };
}
