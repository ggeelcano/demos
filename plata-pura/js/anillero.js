// Medidor de tallas. anillero(caja, { alElegir }) lo monta dentro de la caja y devuelve { destruye() }.
// Primero se iguala una tarjeta (o una moneda) dibujada con la de verdad: así se sabe cuántos píxeles ocupa un milímetro en esa pantalla.
// Después se apoya un anillo encima y se agranda el círculo hasta llenar el hueco. Del contorno sale la talla española.
import { $, $$, quieto } from './pp.js';

// ——— cuentas: talla = contorno interior en mm menos 40. Solo hay pares del 12 al 24 y, entre dos, se elige la mayor
export const TALLAS = [12, 14, 16, 18, 20, 22, 24];
const PI = Math.PI, HOLGURA = .32; // una décima de milímetro de diámetro de más se da por buena: en una pantalla no se distingue
export function tallaDe(mm) {
  const t = 2 * Math.ceil((mm - 40 - HOLGURA) / 2);
  return { talla: t >= 12 && t <= 24 ? String(t) : '', lado: t < 12 ? -1 : t > 24 ? 1 : 0, justa: Math.abs(mm - t - 40) <= HOLGURA };
}
const NF = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 1 }), nf = n => NF.format(n), topa = (v, a, b) => Math.min(b, Math.max(a, v)), suave = (a, b, x) => { x = topa((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const lee = k => { try { return localStorage.getItem(k); } catch { return null; } }, guarda = (k, v) => { try { localStorage.setItem(k, v); } catch { } };
export const tallaGuardada = () => TALLAS.includes(+lee('pp_talla')) ? lee('pp_talla') : '', guardaTalla = t => guarda('pp_talla', t);
// «Tu anillo mide 57,1 mm por dentro, entre la 16 y la 18. En ese caso va mejor la mayor.»
const especial = mm => `ayuda.html?medida=${String(Math.round(mm * 10) / 10).replace('.', ',')}#contacto`;
const porQue = (mm, quien) => { const t = tallaDe(mm), a = `${quien} mide ${nf(mm)} mm${quien === 'Tu anillo' ? ' por dentro' : ''}`; return t.lado ? `${a} y la ${t.lado < 0 ? '12, que es la más pequeña, mide 52' : '24, que es la más grande, mide 64'}.` : t.justa ? a + '.' : t.talla === '12' ? a + ', un poco menos que la 12.' : `${a}, entre la ${t.talla - 2} y la ${t.talla}. En ese caso va mejor la mayor.`; };

// ——— medidas de verdad, en milímetros
const LARGO = 85.6, ANCHO = 53.98, ESQUINA = 3.18, EURO = 23.25, BANDA = 2.3, MIN = 49, MAX = 67;
// densidad de la pantalla. En el iPhone el zoom de la página no cambia devicePixelRatio, pero sí lo que ocupa la página
const densidad = () => devicePixelRatio * (/iPhone/.test(navigator.userAgent) && innerHeight > innerWidth ? screen.width / document.documentElement.clientWidth : 1);
// píxeles por milímetro para empezar: en los aparatos de Apple se sabe, en el resto se calcula con lo que suele medir la pantalla
function tanteo() {
  const w = Math.min(screen.width, screen.height), a = navigator.userAgent, tacto = navigator.maxTouchPoints > 1, z = densidad() / devicePixelRatio;
  if (/iPhone/.test(a)) return z * (devicePixelRatio > 2.5 ? (w < 370 ? 4.95 : 6.04) : 6.42);
  if (/iPad|Macintosh/.test(a)) return tacto ? (w > 743 && w < 746 ? 6.42 : 5.2) : screen.width < 1760 ? 5.03 : 4.29;
  return tacto && w < 600 ? topa(w / 67, 5, 6.6) : screen.width < 1700 ? 4.4 : 3.78;
}
const escalaGuardada = () => { try { const g = JSON.parse(lee('pp_escala')); return g.escala > 1.5 && g.escala < 12 && g.dpr > 0 ? g : null; } catch { return null; } }, vale = g => !!g && Math.abs(g.dpr - densidad()) < .01;
function hoja() { let l = $('link[href*="anillero.css"]'); if (!l) { l = document.createElement('link'); l.rel = 'stylesheet'; l.href = new URL('../css/anillero.css', import.meta.url); document.head.append(l); } return l; }

// ——— el aro: plata martillada vista desde arriba. Cada golpe inclina un poco la superficie y refleja otro trozo del estudio.
// Se calcula aquí punto a punto, sin imágenes, y gira al agrandar el círculo
const NT = 1024, NU = 32, NM = 256; let tira, reflejo; // en potencias de dos, que es como sale rápido
function forja() {
  let s = 7; const azar = () => (s = s * 1664525 + 1013904223 >>> 0) / 4294967296, VUELTA = 65.3, n = 37, B = BANDA / 2, C = [], S = new Float64Array(NU * 3);
  const alto = Array.from({ length: NU }, (_, j) => (j + .5) / NU * 2 - 1), perfil = alto.map(v => .5 * Math.sign(v) * Math.abs(v) ** 1.4 * Math.max(.02, 1 - Math.abs(v) ** 2.4) ** (1 / 2.4 - 1));
  for (let f = 0; f < 2; f++) for (let i = 0; i < n; i++) { const p = (i + f / 2 + (azar() - .5) * .68) / n * VUELTA, q = (f * 2 - 1) * B * .72 + (azar() - .5) * .41, g = .75 + azar() * .5; C.push({ p, g, e: alto.map(v => v * B - q), w: alto.map(v => Math.exp(-5 * (v * B - q) ** 2) * g) }); }
  tira = new Float32Array(NT * NU * 2); // la banda desenrollada: de dos en dos, cuánto se inclina a lo largo y a lo ancho
  for (let i = 0; i < NT; i++) {
    const a = i / NT * VUELTA, col = Math.round(a / VUELTA * n); S.fill(0);
    for (let f = 0; f < 2; f++) for (let k = -2; k < 3; k++) { const c = C[f * n + (col + k + n) % n]; let d = a - c.p; d -= Math.round(d / VUELTA) * VUELTA; const h = Math.exp(-5 * d * d); for (let j = 0, o = 0; j < NU; j++, o += 3) { const w = h * c.w[j]; S[o] += w; S[o + 1] += w * d * c.g; S[o + 2] += w * c.e[j] * c.g; } }
    for (let j = 0; j < NU; j++) { const W = S[j * 3] + 1e-6, x = -.42 * S[j * 3 + 1] / W, y = perfil[j] - .42 * S[j * 3 + 2] / W * (1 - alto[j] ** 4), L = Math.sqrt(1 + x * x + y * y), o = (i * NU + j) * 2; tira[o] = x / L; tira[o + 1] = y / L; }
  }
  // qué se refleja según hacia dónde mira cada punto: ventana grande arriba a la izquierda, una tira de luz a la derecha, la cámara oscura en medio y la mesa clara por abajo
  reflejo = new Uint8Array(NM * NM);
  for (let i = 0; i < NM; i++) for (let j = 0; j < NM; j++) {
    let x = (i + .5) / NM * 2 - 1, y = (j + .5) / NM * 2 - 1, q = x * x + y * y; if (q > 1.03) continue; if (q > .985) { const k = Math.sqrt(.985 / q); x *= k; y *= k; q = .985; }
    const z = Math.sqrt(1 - q), X = 2 * z * x, Y = 2 * z * y, Z = 2 * z * z - 1, luz = .5 - X * .275 - Y * .36;
    let L = .9 * (.4 + .6 * suave(.05, .85, luz)) * (1 - .62 * (1 - suave(.16, .42, Math.sqrt((X - .16) ** 2 + (Y - .2) ** 2)))) + .28 * suave(.86, .97, Z * .6 - X * .5 - Y * .62) + .5 * suave(.93, .975, X * .78 + Y * .1 + Z * .62);
    L *= 1 - .7 * Math.exp(-((Z - .08) ** 2) / .02); if (Z < 0) L = .72 + .2 * luz + Z * .35; reflejo[j * NM + i] = 254 * topa(L, .05, 1) ** .92; // hasta 254, porque al rojo se le suma uno
  }
}
function plata(cv) {
  if (!tira) forja();
  const g = cv.getContext('2d'), lienzo = l => { const c = document.createElement('canvas'); c.width = c.height = l; return c; }; let D = 0, L = 0, fina = 2, V = {}, ult = 0;
  // el aro a una densidad: qué puntos ocupa y de qué trozo de la banda sale cada uno. d: diámetro del hueco en píxeles de CSS
  function monta(d, r) {
    const R = d / 2 * r, b = d * BANDA / 18.5 * r, F = R + b, lado = Math.round(L * r); let n = 0, l = Math.ceil(F * 2 + 4); l += lado - l & 1; // los dos lienzos, pares o impares a la vez: así comparten el centro
    const m = l / 2, T = Math.ceil(PI * (F + 2) ** 2 - PI * (R - 3) ** 2) + 400, capa = lienzo(l), som = lienzo(lado), gc = capa.getContext('2d'), gs = som.getContext('2d'), im = gc.createImageData(l, l), ix = new Int32Array(T), al = new Int32Array(T), [ti, uj, co, se, br, to] = [0, 0, 0, 0, 0, 0].map(() => new Float32Array(T));
    for (let y = 0; y < l; y++) for (let x = 0; x < l; x++) {
      const X = x + .5 - m, Y = y + .5 - m, q = Math.sqrt(X * X + Y * Y); if (q < R - 1.5 || q > F + .5 || n >= T) continue;
      ix[n] = y * l + x; al[n] = Math.round(255 * Math.min(1, F - q + .5, q - R + 1.5)) << 24; co[n] = X / q; se[n] = Y / q; ti[n] = (Math.atan2(Y, X) / (2 * PI) + 1) * NT; uj[n] = topa((q - R) / b * NU - .5, 0, NU - 1.001 - Math.min(3.4, 75 / b)); 
      // los dos cantos, con un tono fijo: el interior pulido, para que el círculo negro se recorte bien, y el exterior oscuro.
      // en pequeño, el reflejo de ese borde mediría menos de un píxel y saldría a puntos: por eso uj se queda antes
      const p = topa(1 - (q - R) / (b * .13), 0, 1) * .85, z = topa((q - F) / 1.5 + 1, 0, 1) * .8; br[n] = p + z; to[n] = 250 * p + 112 * z; n++;
    }
    // sombra sobre la mesa: una ancha y otra pegada al metal
    const c = lado / 2, u = b / BANDA; for (const [x, y, z, o] of [[.9, 1.3, 3, .3], [.25, .35, 1, .36]]) { gs.save(); gs.shadowColor = `rgb(58 49 40/${o})`; gs.shadowBlur = z * u; gs.shadowOffsetX = x * u + 4000; gs.shadowOffsetY = y * u; gs.lineWidth = b; gs.beginPath(); gs.arc(c - 4000, c, R + b / 2, 0, 7); gs.stroke(); gs.restore(); }
    return { n, l, lado, capa, som, gc, im, K: [new Int32Array(im.data.buffer), ix, al, ti, uj, co, se, br, to] };
  }
  return {
    get D() { return D; }, get lado() { return L; },
    prepara(d) { D = d; L = Math.ceil(d * 1.66); fina = d > 180 ? 2 : topa(devicePixelRatio, 2, 3); V = { 2: monta(d, 2) }; V[fina] ||= monta(d, fina); cv.style.width = cv.style.height = L + 'px'; this.pinta(ult); },
    // en movimiento basta con densidad doble, que cuesta la mitad; devuelve true si falta repasarlo a la de la pantalla
    pinta(giro, r = fina) {
      ult = giro; const { n, l, lado, capa, som, gc, im, K } = V[r], [px, ix, al, ti, uj, co, se, br, to] = K, A = tira, M = reflejo, v = (giro / (2 * PI) % 1 + 1) * NT, m = NT - 1;
      for (let k = 0; k < n; k++) {
        const a = ti[k] + v, i = a | 0, f = a - i, w = uj[k], j = w | 0, h = w - j, o = ((i & m) * NU + j) * 2, q = ((i + 1 & m) * NU + j) * 2, c = co[k], s = se[k];
        const t0 = A[o] + (A[o + 2] - A[o]) * h, u0 = A[o + 1] + (A[o + 3] - A[o + 1]) * h, t = t0 + (A[q] + (A[q + 2] - A[q]) * h - t0) * f, u = u0 + (A[q + 1] + (A[q + 3] - A[q + 1]) * h - u0) * f;
        const g = M[((s * u + c * t) * .5 + .5) * NM << 8 | ((c * u - s * t) * .5 + .5) * NM], x = g - g * br[k] + to[k] | 0; px[ix[k]] = al[k] | x - 2 << 16 | x << 8 | x + 1; // azul, verde y rojo de una vez
      }
      if (cv.width !== lado) cv.width = cv.height = lado; else g.clearRect(0, 0, lado, lado);
      gc.putImageData(im, 0, 0); g.drawImage(som, 0, 0); g.drawImage(capa, (lado - l) / 2, (lado - l) / 2); return r !== fina;
    }
  };
}

const CHIP = '<path class="chip" d="M1.6 0h9.4a1.6 1.6 0 0 1 1.6 1.6v8.2a1.6 1.6 0 0 1-1.6 1.6H1.6A1.6 1.6 0 0 1 0 9.8V1.6A1.6 1.6 0 0 1 1.6 0z"/><path class="chi" d="M0 3.8h4.2M0 7.6h4.2M12.6 3.8H8.4M12.6 7.6H8.4M4.2 0v11.4M8.4 0v11.4"/>';
const ESTRELLAS = Array.from({ length: 12 }, (_, k) => 'M' + Array.from({ length: 10 }, (_, i) => { const a = i * PI / 5 - PI / 2, q = i % 2 ? .28 : .72, b = k * PI / 6; return `${(10 * Math.sin(b) + q * Math.cos(a)).toFixed(2)} ${(q * Math.sin(a) - 10 * Math.cos(b)).toFixed(2)}`; }).join('L') + 'z').join('');
const MARCO = `<div class="an-r"><div class="an-t"><div></div><p class="an-av" role="status"></p></div><div class="an-p"><canvas class="an-pl" aria-hidden="true"></canvas><svg class="an-d" aria-hidden="true"><g class="an-gu"><path/><text text-anchor="middle"></text><rect width="9" height="9"/></g><circle class="an-dis"/><path class="an-li"/><g class="an-ta"><g class="tum"><rect y="${-ANCHO}" width="${LARGO}" height="${ANCHO}" rx="${ESQUINA}"/><g transform="translate(9.5 ${18 - ANCHO})">${CHIP}</g><text x="9.5" y="-8.5">Apoya aquí tu tarjeta</text></g><g class="pie"><rect y="${-LARGO}" width="${ANCHO}" height="${LARGO}" rx="${ESQUINA}"/><g transform="translate(18 -7) rotate(-90)">${CHIP}</g><text x="${ANCHO / 2}" y="-23.4" text-anchor="middle">Apoya aquí tu tarjeta</text></g></g><g class="an-mo"><circle r="${EURO / 2}"/><circle r="8.4"/><path d="${ESTRELLAS}"/><text text-anchor="middle" y="2.6">1</text><text text-anchor="middle" y="6.1">EURO</text></g><path class="an-es"/></svg><div class="an-n" aria-hidden="true"><span></span><b></b><i><em></em><em></em></i></div><i class="an-asa"></i></div><div class="an-m"><div class="an-z"><button class="an-b" type="button" data-un="-1" aria-label="Un poco más pequeño">−</button><div class="an-s"><div><svg aria-hidden="true"></svg><i></i><input type="range" step="any"></div></div><button class="an-b" type="button" data-un="1" aria-label="Un poco más grande">+</button></div><div class="an-pa"></div><div class="an-a"></div></div></div>`;

export function anillero(caja, { alElegir } = {}) {
  const estilo = hoja();
  const dentro = !!caja.closest('dialog'), h = dentro ? 'h3' : 'h2', corte = new AbortController(), oye = (x, ev, f) => x.addEventListener(ev, f, { signal: corte.signal });
  // si la caja ya trae su cabecera (la página de la talla), se queda dentro
  const previo = $('.anillero', caja), cab = previo && $('.an-h', previo), enPagina = !dentro && $('#papel'), r = document.createElement('div');
  r.className = 'anillero'; r.style.visibility = 'hidden'; r.setAttribute('role', 'group'); r.setAttribute('aria-label', 'Medidor de talla'); r.innerHTML = MARCO; if (cab) r.firstChild.prepend(cab); previo ? previo.replaceWith(r) : caja.append(r);
  const T = $('.an-t>div', r), avisa = $('.an-av', r), P = $('.an-p', r), A = $('.an-a', r), S = $('.an-s>div', r), mando = $('i', S), en = $('input', S), esc = $('svg', S), asa = $('.an-asa', r), N = $('.an-n', r), num = $('b', N), pl = $('.an-pl', r);
  const dis = $('.an-dis', r), [guias, cota, nudo] = $('.an-gu', r).children, ta = $('.an-ta', r), mo = $('.an-mo', r), li = $('.an-li', r), es = $('.an-es', r); let aro = null;

  // ——— estado. e: píxeles por milímetro; c: contorno pedido y cv el que se ve; k: 0 a tamaño real, 1 en grande con el número dentro; bv: lo que le falta a la tarjeta por bajar
  const g0 = escalaGuardada(); const creible = x => { const t = tanteo(); return x > t * .6 && x < t * 1.6 ? x : t; }; let paso = '', ref = 'tarjeta', e = g0 ? (vale(g0) ? g0.escala : creible(g0.escala * densidad() / g0.dpr)) : tanteo(), eMin = 0, eMax = 0;
  let c = +(tallaGuardada() || 12) + 40, cv = c, k = 0, kv = 0, bv = 0, W = 0, H = 0, X = 0, Y = 0, x0 = 0, y0 = 0, pie = false, raf = 0, ant = 0, giro = 9, visto = '', mano = null, fino = false, frase = '', vuelta = 0, vel = 0, pedida = false, wRef = 0, wS = 0, sep = 22, repaso = 0;
  const zoom = () => visualViewport?.scale || 1, pide = () => { raf ||= requestAnimationFrame(pinta); }, cabe = () => W - 18 >= ANCHO * e, lado = () => pie ? ANCHO : LARGO, midiendo = () => /pantalla|anillo/.test(paso);
  const gran = () => Math.min(W * .58, H * .62), nominal = () => k ? gran() : 18.5 * e / zoom();

  function mide() {
    W = 0; if (!getComputedStyle(r).getPropertyValue('--listo')) return; // aún no ha llegado su hoja de estilo
    W = P.clientWidth; H = P.clientHeight; if (!W || !H) return; wS = S.clientWidth;
    const ancho = W > 560, F = (64 / PI / 2 + BANDA) * e; sep = H < 236 ? 12 : 22; X = ancho ? W * .34 : W < 350 ? F + 12 : W * .315; Y = ancho ? H * .52 : Math.max(H * .53, F + sep + 28); pie = W < LARGO * 6 + 40;
    if (paso === 'pantalla') {
      if (!pedida && W !== wRef) { wRef = W; const q = cabe() ? 'tarjeta' : 'moneda'; if (q !== ref) { ref = q; textos(); } }
      const w = lado() * e, base = tanteo(); x0 = pie ? topa((W - w) / 2, 8, 26) : (W - w) / 2; y0 = pie ? H - 64 : Math.min(H - 60, H / 2 + ANCHO * e / 2);
      eMin = Math.min(e * .9, base * (ancho ? .62 : .74)); eMax = Math.max(e * 1.08, base * (ancho ? 1.56 : 1.3)); if (ref === 'tarjeta') eMax = Math.min(eMax, (W - x0 - 6) / lado());
    }
    r.dataset.ref = ref; r.dataset.pie = +pie; regla(); pide();
  }

  // ——— dibujo
  function pinta(ts) {
    raf = 0; if (!W || !paso) return;
    const dt = Math.min(48, ts - (ant || ts - 16)), q = quieto || (mano && !mano.salta) ? 1 : 1 - Math.exp(-dt / 75), q2 = quieto ? 1 : 1 - Math.exp(-dt / 120), u = e / zoom(); ant = ts;
    cv = Math.abs(c - cv) < .004 ? c : cv + (c - cv) * q; kv = Math.abs(k - kv) < .002 ? k : kv + (k - kv) * q2; bv = bv < .002 ? 0 : bv - bv * q2;
    if (paso === 'pantalla') {
      const w = lado() * u, a = (pie ? LARGO : ANCHO) * u, m = EURO / 2 * u, cae = bv * Math.min(y0, a) * .5;
      ta.setAttribute('transform', `translate(${x0} ${y0 - cae}) scale(${u})`); mo.setAttribute('transform', `translate(${W / 2} ${H / 2 - bv * 60}) scale(${u})`);
      if (ref === 'tarjeta') { li.setAttribute('d', `M${x0} 0V${H}M${x0 + w} 0V${H}M0 ${y0}H${W}${pie ? '' : `M0 ${y0 - a}H${W}`}`); es.setAttribute('d', `M${x0 - 1.5} ${y0 - 40}V${y0 + 1.5}H${x0 + 40}`); pon(asa, x0 + w, H - (pie ? 30 : 60), 64); }
      else { li.setAttribute('d', `M${W / 2 - m} 0V${H}M${W / 2 + m} 0V${H}M0 ${H / 2 - m}H${W}M0 ${H / 2 + m}H${W}`); es.setAttribute('d', ''); pon(asa, W / 2 + m, H - (pie ? 30 : 60), 64); }
    } else {
      const d = cv / PI, real = d * u, D = real + (gran() * d / 17.83 - real) * kv, x = X + (W / 2 - X) * kv, y = Y + (H / 2 - Y) * kv, R = real / 2, F = R + BANDA * u, K = y - F - sep; if (!mano) { vuelta += vel; vel = Math.abs(vel) < .0015 ? 0 : vel * .95; } const a = (cv - 56) * .17 + vuelta;
      aro ||= plata(pl); if (!aro.D || (k === kv && Math.abs(aro.D / nominal() - 1) > .01)) aro.prepara(nominal());
      if (Math.abs(a - giro) > .003 && aro.pinta(giro = a, 2)) { clearTimeout(repaso); repaso = setTimeout(() => aro.pinta(giro), 140); }
      pl.style.transform = `translate(${x - aro.lado / 2}px,${y - aro.lado / 2}px) scale(${D / aro.D})`;
      dis.setAttribute('cx', x); dis.setAttribute('cy', y); dis.setAttribute('r', R); pon(asa, x, y, F * 2 + 56);
      guias.setAttribute('d', `M0 ${y}H${x - F - 8}M${x + F + 8} ${y}h${W > 560 ? 26 : 14}M${x} ${y + F + 8}V${H}M${x - R} ${y}V${K - 7}M${x + R} ${y}V${K - 7}M${x - R} ${K}H${x + R}`); nudo.setAttribute('x', x + F + (W > 560 ? 34 : 22)); nudo.setAttribute('y', y - 4.5);
      cota.setAttribute('x', x); cota.setAttribute('y', K - sep * .55); di(cota, nf(d) + ' mm');
      const n = W * (W > 560 ? .7 : W < 350 ? .785 : .765); N.style.transform = `translate(${n + (W / 2 - n) * kv}px,${y}px) translate(-50%,-50%)`; numero();
    }
    ponMando(); if (c !== cv || k !== kv || bv || (vel && !mano)) pide(); else ant = 0;
  }
  const di = (x, s) => { if (x.textContent !== s) x.textContent = s; }, pon = (x, a, b, l) => { x.style.width = x.style.height = l + 'px'; x.style.transform = `translate(${a - l / 2}px,${b - l / 2}px)`; };
  // la talla en grande; al cambiar, el número entra desde el lado hacia el que se mueve
  function numero() {
    const t = tallaDe(cv), s = t.lado < 0 ? '12' : t.lado > 0 ? '24' : t.talla, id = t.lado + s, sube = +s > +num.textContent ? 1 : -1;
    const [i1, i2] = $('i', N).children; di(i1, nf(cv) + ' mm'); di(i2, t.lado || t.justa || t.talla === '12' ? ' de contorno' : `, entre la ${s - 2} y la ${s}`); if (id === visto) return;
    $('span', N).textContent = t.lado ? (t.lado < 0 ? 'Menos de la' : 'Más de la') : 'Talla'; num.textContent = s; N.classList.toggle('fuera', !!t.lado);
    if (visto && !quieto) { num.animate([{ transform: `translateY(${sube * 14}%)`, opacity: .15 }, { transform: 'none', opacity: 1 }], { duration: 180, easing: 'cubic-bezier(.2,.7,.2,1)' }); if (mano?.dedo) navigator.vibrate?.(7); }
    visto = id; fin(); $$('text', esc).forEach(x => x.classList.toggle('on', !t.lado && x.textContent === s));
  }
  // el botón dice siempre la talla que se ve; fuera de la tabla se convierte en pedir una medida especial
  function fin() { const f = $('[data-ir=fin]', A); if (!f) return; const t = tallaDe(c); const z = $('.an-esp', A); f.hidden = !!t.lado; z.hidden = !t.lado; z.href = especial(c); f.textContent = dentro ? `Elegir la talla ${t.talla}` : `Mi talla es la ${t.talla}`; }

  // ——— deslizador
  const tope = () => paso === 'pantalla' ? [eMin, eMax] : [MIN, MAX], valor = () => paso === 'pantalla' ? e : cv;
  function pone(v, corre) { const [a, b] = tope(); v = topa(v, a, b); if (paso === 'pantalla') e = v; else { c = v; if (!corre) cv = v; } pide(); }
  const iman = (v, f) => { const t = 2 * Math.round(v / 2); return paso === 'anillo' && t >= 52 && t <= 64 && Math.abs(v - t) < f ? t : v; }; // en las tallas exactas el mando se para un poco
  const un = s => { fino = true; pone(paso === 'pantalla' ? e + s * (devicePixelRatio > 1 ? .5 : 1) / (ref === 'tarjeta' ? lado() : EURO) : c + s * .1 * PI); }; // medio píxel, o una décima de milímetro de diámetro
  function regla() {
    const junta = wS / (MAX - MIN) < 11; let s = '<line x1="0" x2="100%" y1="28" y2="28"/>'; if (paso === 'anillo') for (let m = MIN; m <= MAX; m++) { const p = (m - MIN) / (MAX - MIN) * 100 + '%', t = TALLAS.includes(m - 40); s += `<line x1="${p}" x2="${p}" y1="${t ? 14 : 21}" y2="28"/>${t && !(junta && m % 4) ? `<text x="${p}" y="60" text-anchor="middle">${m - 40}</text>` : ''}`; }
    esc.innerHTML = s; visto = '';
  }
  function ponMando() {
    const [a, b] = tope(), v = valor(), t = tallaDe(v); mando.style.transform = `translateX(${(v - a) / (b - a) * wS}px)`; en.min = a; en.max = b; en.value = v;
    en.setAttribute('aria-valuetext', paso === 'pantalla' ? `${nf(v * 10)} píxeles por centímetro` : `${t.lado ? (t.lado < 0 ? 'Menos de la talla 12' : 'Más de la talla 24') : 'Talla ' + t.talla}, ${nf(v)} milímetros de contorno`);
  }
  oye(en, 'input', () => pone(+en.value));
  oye(en, 'keydown', ev => { const s = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[ev.key], p = { PageUp: 1, PageDown: -1 }[ev.key]; if (!s && !p) return; ev.preventDefault(); s ? un(s) : paso === 'anillo' ? pone(p > 0 ? 2 * Math.floor(c / 2 + 1.01) : 2 * Math.ceil(c / 2 - 1.01), 1) : un(p * 12); });
  // se arrastra desde cualquier punto de la regla; si se toca lejos del mando, salta hasta ahí
  oye(S.parentNode, 'pointerdown', ev => {
    if (ev.button) return; ev.preventDefault(); const b = S.getBoundingClientRect(), [lo, hi] = tope(), m = b.left + (valor() - lo) / (hi - lo) * b.width, salta = Math.abs(ev.clientX - m) > 30;
    S.parentNode.setPointerCapture(ev.pointerId); fino = true; mano = { b, d: salta ? 0 : m - ev.clientX, salta, dedo: ev.pointerType === 'touch' }; en.focus({ preventScroll: true }); if (salta) pone(iman(lo + (ev.clientX - b.left) / b.width * (hi - lo), .6), 1);
  });
  oye(S.parentNode, 'pointermove', ev => { if (!mano?.b) return; const [lo, hi] = tope(); mano.salta = false; pone(iman(lo + (ev.clientX + mano.d - mano.b.left) / mano.b.width * (hi - lo), .2)); });
  const suelta = () => { mano = null; pide(); }; ['pointerup', 'pointercancel'].forEach(x => oye(S.parentNode, x, suelta));
  // botones finos: un toque, un paso; si se dejan pulsados, siguen
  let reloj = 0; const para = () => clearTimeout(reloj);
  $$('.an-b', r).forEach(b => { let sigue = 0; const s = +b.dataset.un; oye(b, 'pointerdown', ev => { if (ev.button) return; sigue = 0; para(); reloj = setTimeout(function rep() { sigue = 1; un(s); reloj = setTimeout(rep, 70); }, 420); }); ['pointerup', 'pointerleave', 'pointercancel'].forEach(x => oye(b, x, para)); oye(b, 'contextmenu', ev => ev.preventDefault()); oye(b, 'click', () => { if (!sigue) un(s); sigue = 0; }); });

  // ——— el dibujo también se arrastra: el tirador de la tarjeta o el borde del círculo, que además se puede pellizcar.
  // Un anillo de metal sujeto con los dedos cuenta como un toque: después de un ajuste fino, el aro no hace caso de los empujones
  // pequeños, para que la medida no cambie al colocarlo o al quitarlo
  const dedos = new Map(), entre = () => { const [a, b] = [...dedos.values()]; return b ? Math.hypot(a.x - b.x, a.y - b.y) : 0; };
  const radio = ev => { if (paso === 'pantalla') return ev.clientX; const b = P.getBoundingClientRect(); return Math.hypot(ev.clientX - b.left - X, ev.clientY - b.top - Y); }, resta = (d, m) => Math.sign(d) * Math.max(0, Math.abs(d) - m);
  oye(asa, 'pointerdown', ev => {
    if (ev.button || !midiendo()) return; dedos.set(ev.pointerId, { x: ev.clientX, y: ev.clientY }); asa.setPointerCapture(ev.pointerId); const n = nudo.getBoundingClientRect(), dedo = ev.pointerType === 'touch';
    mano = { r0: radio(ev), v0: paso === 'pantalla' ? e : c, l0: entre(), dedo, quieta: dedo && fino && paso === 'anillo' && Math.hypot(ev.clientX - n.left - 4, ev.clientY - n.top - 4) > 24 ? 16 : 0 };
  });
  oye(asa, 'pointermove', ev => {
    if (!dedos.has(ev.pointerId) || mano?.r0 === undefined) return; dedos.set(ev.pointerId, { x: ev.clientX, y: ev.clientY }); if (dedos.size > 1) return pone(mano.v0 * (1 + resta(entre() - mano.l0, mano.quieta) / mano.l0));
    const d = resta(radio(ev) - mano.r0, mano.quieta), z = zoom(); if (!d && mano.quieta) return; pone(paso === 'anillo' ? iman(mano.v0 + d * 2 * z / e * PI, .2) : mano.v0 + d * z * (ref === 'tarjeta' ? 1 / lado() : 2 / EURO));
  });
  // en grande, el aro da vueltas con el dedo
  oye(P, 'pointerdown', ev => { if (ev.button || midiendo()) return; P.setPointerCapture(ev.pointerId); mano = { x: ev.clientX, g: 1 }; vel = 0; });
  oye(P, 'pointermove', ev => { if (!mano?.g) return; vel = topa((ev.clientX - mano.x) * .008, -.2, .2); mano.x = ev.clientX; vuelta += vel; pide(); });
  ['pointerup', 'pointercancel'].forEach(x => oye(P, x, () => { if (mano?.g) { if (quieto) vel = 0; suelta(); } }));
  ['pointerup', 'pointercancel'].forEach(x => oye(asa, x, ev => { dedos.delete(ev.pointerId); suelta(); }));

  // ——— pasos
  const li2 = (ir, t) => `<button class="li" type="button" data-ir="${ir}">${t}</button>`, sin = () => enPagina ? '<a class="li" href="#papel">No tengo ningún anillo</a>' : li2('papel', 'No tengo anillo');
  const PASOS = {
    inicio: () => ['', '', `<button class="b" type="button" data-ir="medir">Medir mi anillo</button>${sin()}<p class="an-no g">En el móvil es más cómodo, porque lo tumbas en la mesa y el anillo no se mueve.</p>`],
    pantalla: () => ['Primero, la pantalla', ref === 'tarjeta' ? 'Pon el DNI o una tarjeta del banco sobre el dibujo, pegada a la esquina marcada. Mueve el control hasta que midan lo mismo.' : 'Pon una moneda de 1 euro sobre la del dibujo. Mueve el control hasta que la tape justo.', `<button class="b" type="button" data-ir="vale">Ya miden lo mismo</button>${ref === 'tarjeta' ? li2('moneda', 'Usar una moneda de 1 euro') : cabe() ? li2('tarjeta', 'Usar una tarjeta') : ''}`],
    anillo: () => ['Ahora, tu anillo', 'Apóyalo en el dibujo y, mirando desde arriba, agranda el círculo negro hasta llenar el hueco. Si aún se ve plata por dentro, le falta un poco.', `<button class="b" type="button" data-ir="fin"></button><a class="b an-esp" href="ayuda.html#contacto" hidden>Pedir una medida especial</a>${li2('pantalla', dentro ? 'Ajustar la pantalla' : 'Volver a ajustar la pantalla')}${dentro ? sin() : ''}`],
    hecho: () => [`Tu talla es la ${tallaDe(c).talla}`, frase || 'La tienes guardada en este navegador.', `${enPagina ? '<a class="b" href="joyas.html?tipo=anillos">Ver los anillos</a>' : ''}${li2('medir', 'Medir otra vez')}`],
    papel: () => ['Con una tira de papel', 'Recorta una tira fina y rodea con ella la base del dedo. Marca a lápiz dónde se juntan los extremos, estírala y mide hasta la marca.', li2('medir', 'Medir con un anillo')]
  };
  function textos() { const [a, b, x] = PASOS[paso](); T.innerHTML = a ? `<${h} tabindex="-1">${a}</${h}><p>${b}</p>` : ''; A.innerHTML = x; fin(); en.setAttribute('aria-label', paso === 'pantalla' ? (ref === 'tarjeta' ? 'Tamaño de la tarjeta' : 'Tamaño de la moneda') : 'Tamaño del círculo'); }
  let pap = null;
  function ve(n, foco = true, aviso = '') {
    const antes = paso; paso = n; r.dataset.paso = n; mano = null; para(); dedos.clear(); k = +/inicio|hecho/.test(n); avisa.textContent = aviso; $('.an-z', r).hidden = !midiendo(); P.hidden = n === 'papel';
    fino = false; if (n === 'pantalla') { bv = quieto ? 0 : 1; setTimeout(() => tira || forja(), 700); } // el aro se prepara mientras se coloca la tarjeta
    if (n === 'anillo' && antes === 'pantalla' && !quieto) kv = .35;
    pap?.destruye(); pap = n === 'papel' ? papel($('.an-pa', r), { alElegir: elige }) : null; textos(); mide(); if (!foco) return;
    if (!quieto) [T, A].forEach(x => x.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260 })); $(h, T)?.focus({ preventScroll: true });
    // si el medidor no se ve entero, se coloca justo debajo de la cabecera
    const b = r.getBoundingClientRect(), t = $('.cab')?.offsetHeight || 0; if (dentro) caja.closest('dialog').scrollTop = 0; else if (b.top < t - 1 || b.bottom > innerHeight + 2) r.scrollIntoView({ block: 'start', behavior: quieto ? 'auto' : 'smooth' });
  }
  function elige(t, mm, quien) { guardaTalla(t); frase = porQue(mm, quien) + ' Si dudas con un anillo ancho, sube una.'; c = +t + 40; ve('hecho'); alElegir?.(t); }
  oye(A, 'click', ev => {
    const x = ev.target.closest('[data-ir]')?.dataset.ir; if (!x) return;
    if (x === 'medir') { c = +(tallaGuardada() || 12) + 40; ve(vale(escalaGuardada()) ? 'anillo' : 'pantalla'); }
    else if (x === 'vale') { guarda('pp_escala', JSON.stringify({ escala: +e.toFixed(4), dpr: +densidad().toFixed(4) })); ve('anillo'); }
    else if (x === 'fin') elige(tallaDe(c).talla, c, 'Tu anillo');
    else if (x === 'moneda' || x === 'tarjeta') { ref = x; pedida = true; bv = quieto ? 0 : 1; textos(); mide(); $('.li', A)?.focus({ preventScroll: true }); }
    else ve(x);
  });
  // si cambia el zoom, un milímetro ya no ocupa lo mismo: se vuelve a pedir la tarjeta, con el tamaño ya corregido
  let den = densidad(); oye(window, 'resize', () => { const d = densidad(); if (Math.abs(d - den) < .01) return; e = creible(e * d / den); den = d; if (paso === 'anillo') ve('pantalla', false, 'Has cambiado el zoom de la página, así que hay que volver a ajustarla.'); else mide(); });
  if (window.visualViewport) oye(visualViewport, 'resize', pide);
  oye(estilo, 'load', mide); const ro = new ResizeObserver(mide); ro.observe(P);
  if (!cab) ve(vale(g0) ? 'anillo' : 'pantalla', false); else if (tallaGuardada()) ve('hecho', false);
  else { c = cv = quieto ? 56 : 52; ve('inicio', false); if (!quieto) reloj = setTimeout(() => { c = 56; pide(); }, 450); }
  return { destruye() { corte.abort(); para(); clearTimeout(repaso); ro.disconnect(); cancelAnimationFrame(raf); pap?.destruye(); r.remove(); }, talla(t) { frase = ''; c = +t + 40; ve('hecho', false); } };
}

// ——— sin anillo: los milímetros de una tira de papel alrededor del dedo. alMedir(talla) avisa mientras se escribe y alElegir(talla, mm, quién) al aceptar
export function papel(caja, { alElegir, alMedir } = {}) {
  hoja();
  const f = document.createElement('form'); f.className = 'an-f ca'; f.noValidate = true;
  let ra = ''; for (let m = 0; m <= 70; m++) ra += `<line x1="${m / .7}%" x2="${m / .7}%" y1="0" y2="${m % 5 ? 8 : m % 10 ? 13 : 18}"/>${m % 10 ? '' : `<text x="${m / .7}%" y="34" text-anchor="middle">${m}</text>`}`;
  f.innerHTML = `<div class="an-fi" aria-hidden="true"><i></i><svg>${ra}</svg></div><label><span>Milímetros hasta la marca</span><input type="text" inputmode="decimal" autocomplete="off" maxlength="5"></label><p role="status"></p><button class="b" hidden></button><a class="b" href="ayuda.html#contacto" hidden>Pedir una medida especial</a>`;
  caja.replaceChildren(f); const q = $('input', f), p = $('p', f), b = $('button', f), a = $('a', f), tira = $('.an-fi i', f); let t = null, mm = 0;
  const mira = () => { mm = parseFloat(q.value.replace(',', '.')); if (mm >= 4 && mm < 9) mm *= 10; t = mm >= 40 && mm <= 85 ? tallaDe(mm) : null; tira.style.setProperty('--mm', t ? Math.min(mm, 67) : 56); p.textContent = t ? `${t.lado ? '' : `Tu talla es la ${t.talla}. `}${porQue(mm, 'Tu dedo')}` : ''; b.hidden = !t?.talla; b.textContent = t ? `Quedarme con la ${t.talla}` : ''; a.hidden = !t?.lado; a.href = especial(mm); alMedir?.(t?.talla || ''); };
  q.addEventListener('input', mira); f.addEventListener('submit', ev => { ev.preventDefault(); mira(); if (t?.talla) alElegir?.(t.talla, mm, 'Tu dedo'); else if (!t) p.textContent = 'Escribe los milímetros que marca la regla. Nuestras tallas van de 52 a 64.'; });
  return { destruye() { f.remove(); } };
}
