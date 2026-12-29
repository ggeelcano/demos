// Elegir por lo que significa: cada palabra renueva las tres joyas de al lado
import { $, $$, busca, quieto } from './pp.js';
import { SIGNOS, foto } from './ui.js';
const S = $('#significado'), caja = $('.sig-palabras', S), fila = $('.sig-fila', S), ver = $('.sig-ver a', S), dice = $('[role=status]', S), R = $$('input', caja), suave = quieto ? 'auto' : 'smooth';
const H = $$('a', fila).map((a, k) => ({ a, k, marco: $('.sig-marco', a), textos: $$('.sig-texto>div', a) }));
let puesta = 0, turno = 0, dedo = 0, lento, aviso;

// las tres fotos de una palabra se bajan una sola vez; al elegirla se ponen copias, ya listas para pintar
const pedidas = [], pide = i => pedidas[i] ||= H.map(({ a, k, textos }) => { const j = busca(textos[i].dataset.id), d = document.createElement('div'); d.innerHTML = foto(j, k ? j.foto : j.puesta, { medidas: a.dataset.medidas, ya: 1 }); return d.firstChild; });
const listas = i => Promise.all(pide(i).map(im => { const c = im.cloneNode(); return c.decode().then(() => c, () => c); }));
// al usar la sección se adelantan las palabras vecinas, de una en una; las lejanas, solo si se eligen
async function vecinas(i) { if (!navigator.connection?.saveData) for (const n of [i + 1, i - 1, i + 2]) if (R[n] && i === puesta) await Promise.all(pide(n).map(im => im.complete || new Promise(r => { im.onload = im.onerror = r; }))); }

async function elige(i, seco = quieto) {
  if (i === puesta) return; const baja = i > puesta, t = ++turno, r = R[i], [num, que] = $$('span', ver);
  puesta = i; r.checked = true; ver.href = 'joyas.html?signo=' + r.value; num.textContent = r.dataset.n; que.textContent = ' que significan ' + SIGNOS[r.value].toLowerCase();
  clearTimeout(lento); lento = setTimeout(() => fila.classList.add('espera'), 250);
  const F = await listas(i); if (t !== turno) return; // mientras llegaban ya se ha elegido otra palabra
  clearTimeout(lento); fila.classList.remove('espera'); if (fila.scrollLeft) fila.scrollTo({ left: 0, behavior: suave });
  // la ola va siempre de izquierda a derecha, esté como esté colocada la fila
  [...H].sort((a, b) => a.a.offsetLeft - b.a.offsetLeft).forEach((h, n) => descubre(h, i, F[h.k], seco ? 0 : n * 110, baja, seco)); vecinas(i);
}
// la foto nueva se descubre encima de la vieja, desde el lado hacia el que se ha ido en la lista; al acabar se quitan las de debajo
function descubre({ a, marco, textos }, i, im, delay, baja, seco) {
  const c = document.createElement('div'), quita = () => { if (c.isConnected) while (marco.firstChild !== c) marco.firstChild.remove(); };
  $$('img', marco).forEach(x => x.alt = ''); c.className = 'sig-capa'; c.append(im); marco.append(c);
  [...marco.children].slice(0, -3).forEach(x => x.getAnimations().forEach(z => z.finish())); // cambiando muy deprisa, las más viejas se dan por acabadas
  a.href = 'joya.html?id=' + textos[i].dataset.id; a.style.setProperty('--ola', delay + 'ms'); textos.forEach((p, n) => p.classList.toggle('on', n === i)); if (seco) return quita();
  const op = { duration: 900, delay, easing: 'cubic-bezier(.25,.7,.2,1)', fill: 'backwards' };
  im.animate({ scale: [1.24, 1.08] }, { ...op, duration: 1200 }); c.animate({ clipPath: [baja ? 'inset(100% 0 0 0)' : 'inset(0 0 100% 0)', 'inset(0 0 0 0)'] }, op).finished.then(quita, () => { });
}
// se dice en voz alta solo la palabra en la que uno se queda
const cambia = i => { elige(i); clearTimeout(aviso); aviso = setTimeout(() => { const N = H.map(h => busca(h.textos[i].dataset.id).nombre); dice.textContent = `${SIGNOS[R[i].value]}, ${R[i].dataset.n} joyas. Aquí tienes ${N[0]}, ${N[1]} y ${N[2]}.`; }, 700); };
const cual = e => { const l = e.target.closest('label'); return l ? R.indexOf($('input', l)) : -1; };
caja.addEventListener('pointerdown', e => { dedo = e.pointerType !== 'mouse'; });
caja.addEventListener('focusin', () => dedo || vecinas(puesta), { once: true });
caja.addEventListener('change', e => { cambia(R.indexOf(e.target)); if (!dedo) return; dedo = 0; const m = H[0].marco.getBoundingClientRect(), falta = m.top + m.height * .8 - innerHeight; if (falta > 0) scrollBy({ top: falta, behavior: suave }); });
// con el ratón basta con parar en la palabra. No cambia si solo se cruza camino de las fotos ni si es la página la que se mueve
let ux, uy, ut = 0, sobre = -1, pausa;
caja.addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse' || (e.clientX === ux && e.clientY === uy)) return;
  const i = cual(e), corre = (e.clientX - ux) / Math.max(1, e.timeStamp - ut) > .2; ux = e.clientX; uy = e.clientY; ut = e.timeStamp;
  if (i === sobre && !corre) return; clearTimeout(pausa); sobre = i; if (i >= 0 && i !== puesta) { pide(i); pausa = setTimeout(cambia, corre ? 220 : 80, i); }
}, { passive: true });
caja.addEventListener('pointerleave', () => { clearTimeout(pausa); sobre = -1; });

// las fotos se mueven un poco dentro de su marco, cada una a su paso
if (!quieto && matchMedia('(hover:hover) and (pointer:fine)').matches) {
  let x = 0, y = 0, X = 0, Y = 0, r = 0;
  const anda = () => { x += (X - x) * .06; y += (Y - y) * .06; S.style.setProperty('--x', x.toFixed(4)); S.style.setProperty('--y', y.toFixed(4)); r = Math.abs(X - x) + Math.abs(Y - y) > .003 ? requestAnimationFrame(anda) : 0; }, va = (a, b) => { X = a; Y = b; r ||= requestAnimationFrame(anda); };
  S.addEventListener('pointermove', e => va(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1), { passive: true }); S.addEventListener('pointerleave', () => va(0, 0));
}
// si el navegador recuerda otra palabra al volver atrás, se pone la suya sin animación
const sinc = () => elige(R.findIndex(r => r.checked), 1); sinc(); addEventListener('pageshow', sinc);
