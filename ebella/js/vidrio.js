// Vidrio y sérum calculados rayo a rayo: cada píxel sigue la luz, que entra, se dobla en cada cara, pierde color según lo que atraviesa y sale al agua.
// El vial son cuádricas de revolución (js/perfil.js), así que cada corte es exacto. 1 unidad = 2 cm.
import * as T from './vendor/three.module.min.js';
import { Q } from './perfil.js';
export { T, Q };
export const radioQ = (q, y) => { let k = 0; while (k < q.length - 2 && y > q[k + 1][0]) k++; const u = y - q[k][0]; return Math.sqrt(Math.max(0, (q[k][1] * u + q[k][2]) * u + q[k][3])); };
export const RAD = .52, BOCA = 2.27, NIVEL = .9;

export const COMUN = /* glsl */`
precision highp float; precision highp int; precision highp samplerCube;
uniform samplerCube tEnv; uniform sampler2D tA; uniform mat4 uPV; uniform float uZF; uniform int uMu; uniform vec2 uJ; uniform vec4 uBo; uniform vec3 uCam, uPie;
float fres(float c, float n1, float n2) { c = clamp(c, 0., 1.); float s = n1 / n2; s = s * s * (1. - c * c); float k = sqrt(max(0., 1. - s)), a = (n1 * c - n2 * k) / (n1 * c + n2 * k), b = (n1 * k - n2 * c) / (n1 * k + n2 * c); return s >= 1. ? 1. : .5 * (a * a + b * b); }
// lo que ve un rayo que sale del vidrio: el agua, la pared o el resto del estudio
vec3 mundo(vec3 P, vec3 d, float l) {
  float t = 1e5; if (d.y < -.001) t = max(0., -P.y / d.y); float r = length(P.xz + d.xz * min(t, 60.) - uBo.xy); bool pie = t < 9e4 && uBo.w > .5; if (t > 9e4 && d.z < -.02) t = (uZF - P.z) / d.z;
  vec4 h = uPV * vec4(P + d * min(t, 60.), 1.); vec2 u = h.xy / h.w * .5 + .5, e = min(u, 1. - u); float w = t < 9e4 && h.w > 0. ? smoothstep(0., .05, min(e.x, e.y)) : 0.;
  vec3 c = mix(textureLod(tEnv, d, max(0., l - .5)).rgb, textureLod(tA, clamp(u, .002, .998), l).rgb, w); return min(pie ? mix(uPie, c, smoothstep(uBo.z * .9, uBo.z * 1.08, r)) : c, vec3(14.));
}
float az3(vec3 p) { p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float ruido(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(mix(mix(az3(i), az3(i + vec3(1, 0, 0)), f.x), mix(az3(i + vec3(0, 1, 0)), az3(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(az3(i + vec3(0, 0, 1)), az3(i + vec3(1, 0, 1)), f.x), mix(az3(i + vec3(0, 1, 1)), az3(i + vec3(1, 1, 1)), f.x), f.y), f.z); }
`;
// Medios: 0 aire de fuera, 1 vidrio, 2 aire de dentro, 3 sérum. Superficies: 0 por fuera, 2 por dentro.
const FG = COMUN + /* glsl */`
varying vec3 vP, vN; uniform mat4 uM; uniform vec4 uQ[NQ], uL[32]; uniform ivec2 uR[4]; uniform vec4 uPl, uZo; uniform vec3 uCL, uSg, uSl, uGo, uTi; uniform sampler2D tTi; uniform float uTp, uCap, uLA, uY0, uRn, uOnd; uniform int uNP, uNT; uniform bool uBoca;
vec3 normalQ(int k, vec3 p) { vec4 q = uQ[k]; return normalize(vec3(p.x, -(q.y * (p.y - q.x) + .5 * q.z), p.z)); }
// la serigrafía blanca, que también se ve del revés a través del vidrio
float tinta(vec3 p) { float a = atan(p.x, p.z); vec2 u = vec2(a / (2. * uZo.x) + .5, (p.y - uZo.y) / (uZo.z - uZo.y)); return abs(a) < uZo.x && u.y > 0. && u.y < 1. ? textureLod(tTi, u, uZo.w).r : 0.; }
vec3 nivel(vec3 p) { float r = length(p.xz) + 1e-4, s = 1.1 * exp(-max(0., uRn - r) / .03); return normalize(uPl.xyz + vec3(-p.x / r * s, 0., -p.z / r * s)); }
vec3 traza(vec3 o, vec3 d, vec3 N0, vec3 Nr) {
  vec3 col = vec3(0.), thr = vec3(1.), da = d; int med = uBoca ? 2 : 0; mat3 R = mat3(uM);
  for (int i = 0; i < uNP; i++) {
    vec3 n = N0, sw = vec3(0.), sd = d; float t = 0., n1 = 1., n2 = 1.52, sl = .4 + .2 * float(i); int sig = 1; bool fuera = false, pared = true, nada = false;
    if (med > 0) {
      int k = 0, kf = 0; bool ks = false; t = 1e5; float oo = dot(o.xz, o.xz), od = dot(o.xz, d.xz), dd = dot(d.xz, d.xz);
      if (abs(d.y) < 1e-5) d.y = 1e-5; bool up = d.y > 0.;
      int f = med == 1 ? 0 : 2, j = -1; vec4 q, z; bool s = false; // un solo bucle: anidado tarda 20 veces más en compilar
      for (int e = 0; e < uNT; e++) {
        if (j < 0) { if (uR[f].x >= uR[f].y) f++; int g = f * 32 + clamp(int(o.y * 10.) + (up ? 0 : 1), 0, 31); vec4 v = uL[g >> 2]; j = int(v[g & 3]); q = uQ[j]; z = uQ[j + 1]; s = med == 1 ? f == 0 : f == 2; }
        float u = o.y - q.x, A = dd - q.y * d.y * d.y, B = od - (q.y * u + .5 * q.z) * d.y, C = oo - (q.y * u + q.z) * u - q.w, D = B * B - A * C, k1 = -(abs(B) + sqrt(max(D, 0.))), r1 = C / (k1 > -1e-9 ? -1e-9 : k1), r2 = k1 / A, h = B >= 0. ? (s ? r1 : r2) : (s ? -r2 : -r1), y = o.y + h * d.y;
        bool si = D >= 0. && h > -2e-4 && h < t && y >= q.x && y <= z.x; if (si) { t = h; k = j; kf = f; ks = s; }
        bool fin = si || ((up ? z.x : q.x) - o.y) / d.y > t; j += up ? 1 : -1; fin = fin || j < uR[f].x || j >= uR[f].y;
        if (fin) { f++; j = -1; if (f > 2) break; } else if (up) { q = z; z = uQ[j + 1]; } else { z = q; q = uQ[j]; }
      }
      float tp = 1e5; if (med == 1) { if (d.y < 0.) tp = max(0., (uY0 - o.y) / d.y); } else { float f = dot(uPl.xyz, d); if (med == 3 ? f > 1e-5 : f < -1e-5) tp = max(0., (uPl.w - dot(uPl.xyz, o)) / f); }
      if (med > 1 && d.y > 0.) { float g = (uTp - o.y) / d.y; if (g > -1e-3 && g < min(t, tp)) { col += thr * uGo; break; } } // el tapón de goma, por debajo
      pared = t <= tp; t = min(t, tp); nada = t > 9e4; if (nada) t = 0.; thr *= exp(-(med == 1 ? uSg : med == 3 ? uSl : vec3(0.)) * max(t, 0.)); o += d * t; n1 = med == 1 ? 1.52 : med == 3 ? 1.345 : 1.;
      if (pared) { n = normalQ(k, o) * (ks ? -1. : 1.); if (med == 1) { fuera = kf < 2; if (!fuera) { sig = dot(uPl.xyz, o) < uPl.w ? 3 : 2; n2 = sig == 3 ? 1.345 : 1.; } else n2 = 1.; } }
      else if (med == 1) { n = vec3(0., 1., 0.); fuera = true; n2 = 1.; } else { n = nivel(o) * (med == 3 ? -1. : 1.); sig = 5 - med; n2 = med == 3 ? 1. : 1.345; if (dot(n, d) > -.01) n = normalize(n - d * (dot(n, d) + .01)); }
    }
    float c = -dot(d, n), F = fres(c, n1, n2); vec3 rd = reflect(d, n), td = refract(d, n, n1 / n2);
    if (nada) { sw = thr; sl += uLA; thr = vec3(0.); }
    else if (fuera && pared && o.y > uCap) { col += thr * uGo * .5; thr = vec3(0.); }
    else if (med == 0) { sw = thr * fres(-dot(d, Nr), 1., 1.52); sd = reflect(d, Nr); thr *= 1. - F; d = td; med = 1; }
    else if (fuera) { if (pared) { float k = tinta(o); col += thr * k * uTi; thr *= 1. - k; } sw = thr * (1. - F); sd = td; sl += uLA; thr *= F; d = rd; }
    else if (F > .5) { thr *= F; d = rd; }
    else { if (F > .012) { sw = thr * F; sd = med == 1 ? reflect(da, n) : rd; } thr *= 1. - F; d = td; med = sig; if (med == 2) da = d; }
    if (max(sw.r, max(sw.g, sw.b)) > .004) col += sw * mundo((uM * vec4(o, 1.)).xyz + vec3(0., 1e-4, 0.), normalize(R * sd), sl);
    if (max(thr.r, max(thr.g, thr.b)) < .012) break;
  } return col;
}
void main() {
  vec3 dx = dFdx(vP), dy = dFdy(vP), s = vec3(0.), Nm = normalize(vN); bool base = Nm.y < -.96;
  for (int m = 0; m < uMu; m++) { vec2 j = uMu == 1 ? uJ : m == 0 ? vec2(.25) : vec2(-.25);
    vec3 P = vP + dx * j.x + dy * j.y, N = vec3(0., uBoca ? 1. : -1., 0.), Nr = N;
    if (!uBoca && !base) { // el punto se lleva a la superficie exacta, para que no se note la malla
      P.y = clamp(P.y, uY0 + .0005, 2.2695); int k = 0; for (int i = 0; i < uR[0].y; i++) if (P.y >= uQ[i].x) k = i; vec4 q = uQ[k]; float u = P.y - q.x; P.xz *= sqrt(max(1e-6, (q.y * u + q.z) * u + q.w)) / max(1e-4, length(P.xz)); N = Nr = normalQ(k, P);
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
const NMAX = 34;
export const materia = (u, extra) => new T.ShaderMaterial({ uniforms: extra ? { ...u, ...extra } : u, defines: { NQ: NMAX }, vertexShader: VG, fragmentShader: FG });
// gotas y labio: transparentes de una sola pieza. La gota es una bola que dobla la luz al entrar y al salir
const FL = COMUN + /* glsl */`varying vec3 vP, vN; uniform mat4 uW; uniform vec3 uTin; uniform float uBola; void main() { vec3 p = (uW * vec4(vP, 1.)).xyz, d = normalize(p - uCam), n = normalize(mat3(uW) * vN); if (dot(n, d) > 0.) n = -n; float c = max(.03, -dot(d, n)), F = fres(c, 1., uBola > 0. ? 1.345 : 1.52); vec3 t = refract(d, n, uBola > 0. ? .7435 : .658), q = p; if (uBola > 0.) { float l = -2. * dot(n, t); vec3 m = normalize(n + t * l); q = p + t * l * uBola; vec3 e = refract(t, -m, 1.345); t = dot(e, e) > .1 ? e : reflect(t, -m); } gl_FragColor = vec4(F * mundo(p, reflect(d, n), .2) + (1. - F) * mundo(q, t, 1.) * uTin, 1.); }`;
export const fino = (com, m, tin, bola = 0) => new T.ShaderMaterial({ uniforms: { ...com, uW: { value: m }, uTin: { value: new T.Vector3(...tin) }, uBola: { value: bola } }, vertexShader: VG, fragmentShader: FL });

// el vidrio del vial con su sérum, y la boca y el labio que se ven cuando se quita el tapón
export function vidrio(com) {
  const q = [], r = [], L = []; for (const l of [Q.O, null, Q.I, null]) { const a = q.length; if (l) q.push(...l.map(x => new T.Vector4(...x))); r.push(a, l ? q.length - 1 : a); for (let i = 0; i < 32; i++) { let k = 0; if (l) while (k < l.length - 2 && l[k + 1][0] <= i / 10) k++; L.push(a + k); } } while (q.length < NMAX) q.push(new T.Vector4());
  const v = (...a) => ({ value: new T.Vector3(...a) }), u = { ...com, uQ: { value: q }, uL: { value: Array.from({ length: 32 }, (_, i) => new T.Vector4(...L.slice(i * 4, i * 4 + 4))) }, uR: { value: new Int32Array(r) }, uNT: { value: 34 }, uM: { value: new T.Matrix4() }, uCL: v(), uSg: v(3, 14, 42), uSl: v(.03, .03, .05), uPl: { value: new T.Vector4(0, 1, 0, NIVEL) }, uGo: v(.13, .125, .13), uTi: v(.8, .78, .8), tTi: { value: null }, uZo: { value: new T.Vector4(.96, .18, 1.62, 1.6) }, uTp: { value: 1.99 }, uCap: { value: 2.05 }, uLA: { value: .9 }, uY0: { value: .004 }, uRn: { value: .466 }, uOnd: { value: .012 }, uNP: { value: 13 }, uBoca: { value: false } };
  const p = [new T.Vector2(.0005, .004)]; for (let i = 0; i <= 190; i++) { const k = i / 190, y = .004 + 2.266 * (k < .2 ? k / .2 * .06 : k < .5 ? .06 + (k - .2) / .3 * .66 : .72 + (k - .5) / .5 * .28); p.push(new T.Vector2(radioQ(Q.O, y), y)); }
  const G = new T.LatheGeometry(p, 128), N = G.attributes.normal, P = G.attributes.position; for (let i = 0; i < P.count; i++) if (i % p.length === 0) N.setXYZ(i, 0, -1, 0); // la base mira hacia abajo
  const g = new T.Group(), c = new T.Mesh(G, materia(u)), ri = radioQ(Q.I, 2.26), ro = radioQ(Q.O, 2.255), W = new T.Matrix4(), boca = new T.Mesh(new T.CircleGeometry(ri + .002, 72).rotateX(-Math.PI / 2).translate(0, 2.262, 0), materia(u, { uBoca: { value: true } })), lab = new T.Mesh(new T.TorusGeometry((ro + ri) / 2, (ro - ri) / 2 * 1.02, 14, 96).rotateX(Math.PI / 2).translate(0, 2.248, 0), fino(com, W, [.72, .34, .06]));
  for (const m of [c, boca, lab]) { m.layers.set(1); m.frustumCulled = false; g.add(m, copia(m, com, 3)); } c.renderOrder = 1; boca.renderOrder = lab.renderOrder = 2;
  const M = new T.Matrix4(), ar = new T.Vector3(), abre = [boca, lab, g.children[3], g.children[5]];
  return { g, u, set abierto(x) { for (const o of abre) o.visible = x; u.uTp.value = u.uCap.value = x ? 99 : 2.05; if (!x) u.uTp.value = 1.99; },
    // el sérum queda siempre horizontal, aunque el vial se tumbe
    alDia(ojo, niv) { g.updateWorldMatrix(true, false); W.copy(g.matrixWorld); u.uM.value.copy(g.matrixWorld); M.copy(g.matrixWorld).invert(); u.uCL.value.copy(ojo).applyMatrix4(M); const e = g.matrixWorld.elements; ar.set(e[1], e[5], e[9]); u.uPl.value.set(ar.x, ar.y, ar.z, niv - e[13]); u.uRn.value = ar.y > .995 ? radioQ(Q.I, Math.max(.24, niv - e[13])) : 99; } };
}
