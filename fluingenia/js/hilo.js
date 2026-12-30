/* Hilo aparte: calcula la riada sin frenar el dibujo y manda una foto del agua cada 90 ms. */
import { Motor } from './motor.js';

const RITMO = 90;        // segundos simulados por segundo real, como mucho
const FIN = 3600;        // una hora de tormenta y se para
let m = null, marcha = false, deuda = 0, antes = 0, enviado = 0;

onmessage = ({ data }) => {
  if (data.tipo === 'inicio') {
    m = new Motor(data.z, data.n, data.dx);
    m.fijaEntrada(data.entrada[0], data.entrada[1]);
    ajusta(data);
  } else if (!m) return;
  else if (data.tipo === 'ajuste') ajusta(data);
  else if (data.tipo === 'marcha') { marcha = data.on && m.t < FIN; antes = performance.now(); deuda = 0; if (marcha) gira(); else foto(); }
  else if (data.tipo === 'reinicia') { m.reinicia(); deuda = 0; foto(); }
};

function ajusta(d) {
  if (d.lluvia !== undefined) { m.lluvia = d.lluvia; m.llueve = d.lluvia > 0; }
  if (d.caudal !== undefined) { m.caudal = d.caudal; m.arroyo = d.caudal > 0; }
}

let pendiente = false;
function gira() {
  if (pendiente) return;
  pendiente = true;
  setTimeout(() => {
    pendiente = false;
    if (!marcha) return;
    const ahora = performance.now();
    deuda = Math.min(deuda + (ahora - antes) / 1000 * RITMO, 45);
    antes = ahora;
    let k = 0;
    while (deuda > 0 && performance.now() - ahora < 40) {
      const t = m.t; m.paso(); deuda -= m.t - t;
      if (++k % 4 === 0) m.velocidades();
    }
    if (m.t >= FIN) marcha = false;
    if (ahora - enviado > 90 || !marcha) foto();
    if (marcha) gira();
  }, 4);
}

function foto() {
  enviado = performance.now();
  m.velocidades();
  const N = m.h.length, h = m.h.slice(), v = m.v.slice(), dano = new Uint8Array(N);
  let mojadas = 0, graves = 0, hmax = 0, vmax = 0;
  for (let k = 0; k < N; k++) {
    // zona de graves daños del Reglamento del Dominio Público Hidráulico, art. 9.2
    if (m.hMax[k] > 1 || m.vMax[k] > 1 && m.hMax[k] > 0.1 || m.dMax[k] > 0.5) { dano[k] = 1; graves++; }
    if (h[k] > 0.05) {
      mojadas++;
      if (h[k] > hmax) hmax = h[k];
      if (h[k] > 0.1 && v[k] > vmax) vmax = v[k];
    }
  }
  const a = m.dx * m.dx / 1e4;
  postMessage({ h, v, dano, t: m.t, dt: m.dt, courant: m.courant(), mojada: mojadas * a, graves: graves * a, hmax, vmax, marcha, fin: m.t >= FIN }, [h.buffer, v.buffer, dano.buffer]);
}
