// Tu talla: monta el medidor y la tira de papel, marca la fila de la tabla y enseña cuatro anillos de esa talla
import { $, $$, busca, quieto } from './pp.js';
import { JOYAS } from './datos.js';
import { tarjeta } from './ui.js';
import { anillero, papel, tallaGuardada, guardaTalla } from './anillero.js';

const tuyos = $('#tuyos'), filas = $$('.pt tbody tr'), marca = t => filas.forEach(f => f.classList.toggle('on', f.dataset.t === t));
// uno liso, uno trenzado, uno con perla y uno con piedra; si alguno no está en esa talla, entra otro
const GUSTAN = ['anillo-entrelazo', 'anillo-raiz', 'anillo-abrazo', 'anillo-trenzado'];
function ensena(t, tras) {
  const hay = j => j?.tipo === 'anillos' && !j.agotado && j.opciones.talla?.includes(t), L = [...new Set([...GUSTAN.map(busca), ...JOYAS])].filter(hay).slice(0, 4);
  $('h2', tuyos).textContent = `Anillos que tenemos en la ${t}`; $('ul', tuyos).innerHTML = L.map(j => tarjeta(j)).join(''); tuyos.hidden = false; if (tras) tras.after(tuyos); marca(t);
}

const med = $('#medidor'), pap = $('#papel');
const medidor = anillero(med, { alElegir: t => ensena(t, med) });
papel($('.mm', pap), { alMedir: t => marca(t || tallaGuardada()), alElegir: t => { guardaTalla(t); medidor.talla(t); ensena(t, pap); const h = $('h2', tuyos); h.focus({ preventScroll: true }); tuyos.scrollIntoView({ behavior: quieto ? 'auto' : 'smooth' }); } });
if (tallaGuardada()) ensena(tallaGuardada());
