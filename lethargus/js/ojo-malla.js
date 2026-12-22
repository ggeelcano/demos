// Malla del emblema: se calcula en un hilo aparte para no frenar la página.
const U = 1 / 573, CX = 570, CY = 290;
async function pixeles(url) {
  const b = await (await fetch(url)).blob(), m = await createImageBitmap(b, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
  const c = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(m.width, m.height) : Object.assign(document.createElement('canvas'), { width: m.width, height: m.height });
  const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(m, 0, 0);
  return { d: x.getImageData(0, 0, m.width, m.height).data, w: m.width, h: m.height };
}
export async function malla(url) {
  const forma = await pixeles(url);
  const W = forma.w, H = forma.h, D = forma.d, caja = [100, -8, 1039, 764], k = (caja[2] - caja[0]) / W;
  // distancias
  let S = new Float32Array(W * H); for (let i = 0; i < W * H; i++) S[i] = D[i*4] || D[i*4+1] ? ((D[i*4] << 8) | D[i*4+1]) / 65535 * 56 - 8 : -8;
  const pieza = i => Math.round(D[i*4+2] / 30);
  // relieve (misma curva que el sombreador) y su pendiente
  const ss = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  const alt = d => 1.75 * (10 * ss(0, 7, d) - 5 * ss(8, 14, d) + 9 * (1 - Math.exp(-Math.max(d - 12, 0) / 10)));
  const A = new Float32Array(W * H); for (let i = 0; i < A.length; i++) A[i] = alt(S[i]);
  const N = new Float32Array(W * H * 4);
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; if (S[i] < -4) continue;
    N[i*4] = ((A[i+1] - A[i-1]) * 2 + A[i+1-W] - A[i-1-W] + A[i+1+W] - A[i-1+W]) / (8 * k);
    N[i*4+1] = -((A[i+W] - A[i-W]) * 2 + A[i+W-1] - A[i-W-1] + A[i+W+1] - A[i-W+1]) / (8 * k);
    N[i*4+2] = S[i]; }
  // malla: contorno exacto + interior
  const vs = [], ns = [], ix = [], paso = 2; const mapa = new Map();
  const v3 = (x, y, d, p) => { vs.push((caja[0] + (x + .5) * k - CX) * U, (CY - (caja[1] + (y + .5) * k)) * U, 0, Math.max(0, d)); ns.push(0, 0, 1, p); return vs.length / 4 - 1; };
  const at = (x, y) => S[y * W + x];
  const nodo = (x, y, p) => { const q = y * W + x; let r = mapa.get(q); if (r === undefined) mapa.set(q, r = v3(x, y, at(x, y), p)); return r; };
  const cruce = (x0, y0, x1, y1, p) => { const q = -(Math.min(y0, y1) * W + Math.min(x0, x1)) * 2 - (x0 === x1 ? 1 : 2); let r = mapa.get(q); if (r === undefined) { const a = at(x0, y0), b = at(x1, y1), t = a / (a - b); mapa.set(q, r = v3(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, 0, p)); } return r; };
  for (let y = 2; y < H - 3; y += paso) for (let x = 2; x < W - 3; x += paso) {
    const c = [[x, y], [x + paso, y], [x + paso, y + paso], [x, y + paso]], s = c.map(q => at(q[0], q[1]) > 0); if (!s[0] && !s[1] && !s[2] && !s[3]) continue;
    let p = 0; for (const q of c) p = p || pieza(q[1] * W + q[0]); if (!p) p = 1;
    const pol = []; for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; if (s[i]) pol.push(nodo(c[i][0], c[i][1], p)); if (s[i] !== s[j]) pol.push(cruce(c[i][0], c[i][1], c[j][0], c[j][1], p)); }
    for (let i = 2; i < pol.length; i++) ix.push(pol[0], pol[i], pol[i - 1]);
  }
  const nRel = ix.length;
  // primitivas: esferas engastadas, anillo y varilla
  const P0 = (x, y) => [(x - CX) * U, (CY - y) * U];
  const rejilla = (nu, nv, f) => { const b = vs.length / 4; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const [p, n, m, z] = f(i / nu, j / nv); vs.push(...p, m); ns.push(...n, z); } for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = b + i * (nv + 1) + j; ix.push(a, a + nv + 1, a + 1, a + 1, a + nv + 1, a + nv + 2); } };
  const TAU = Math.PI * 2;
  const bola = (r, z, nu = 48, nv = 24) => rejilla(nu, nv, (u, v) => { const a = u * TAU, b = v * Math.PI, n = [Math.sin(b) * Math.cos(a), Math.cos(b), Math.sin(b) * Math.sin(a)]; return [n.map(q => q * r * U), n, 0, z]; });
  const toro = (R, r, z, ox = 0, oy = 0, nu = 72, nv = 14, plano = 1) => rejilla(nu, nv, (u, v) => { const a = u * TAU, b = v * TAU, c = Math.cos(b), s = Math.sin(b); return [[(R + r * c) * Math.cos(a) * U + ox, (R + r * c) * Math.sin(a) * U + oy, r * s * plano * U], [c * Math.cos(a), c * Math.sin(a), s], 1, z]; });
  bola(50, 5); toro(52, 7, 5, 0, 0, 72, 12, 1.5);
  toro(84.5, 6.5, 6, 0, 0, 84, 12, 1.1);
  const cuenta = (x, y, r, z) => { const [ox, oy] = P0(x, y); const b = vs.length; bola(r - 4, z, 28, 16); for (let i = b; i < vs.length; i += 4) { vs[i] += ox; vs[i+1] += oy; } toro(r - 3, 4.5, z, ox, oy, 40, 10, 1.5); };
  cuenta(570, 847, 31, 8); cuenta(570, 1058, 43, 8);
  const vara = (y0, y1) => rejilla(14, 1, (u, v) => { const a = u * TAU; return [[5.5 * Math.cos(a) * U, (CY - (y0 + (y1 - y0) * v)) * U, 5.5 * Math.sin(a) * U], [Math.cos(a), 0, Math.sin(a)], 1, 8]; });
  vara(586, 712); vara(752, 818); vara(876, 1018);
  cuenta(32, 298, 32, 7); cuenta(1115, 298, 32, 7);
  return { W, H, caja, N, vs: new Float32Array(vs), ns: new Float32Array(ns), ix: new Uint32Array(ix), nRel };
}
if (typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope) self.onmessage = async e => {
  try { const g = await malla(e.data); self.postMessage(g, [g.N.buffer, g.vs.buffer, g.ns.buffer, g.ix.buffer]); } catch (f) { self.postMessage(null); }
};
