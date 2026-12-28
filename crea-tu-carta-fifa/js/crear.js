import { pared } from './pared.js';
const C = window.CARTA, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], Q = new URLSearchParams(location.search);
let c = C.carta(), V = null, turno = 0, ultimo = null; const lienzo = document.createElement('canvas');
if (Q.get('editar')) { const e = C.cesta().find(x => x.id === Q.get('editar')); if (e) { c = { ...C.NUEVA, ...e }; delete c.mini; $('#meter').textContent = 'Guardar cambios'; } } else delete c.id;
if (C.MODELOS.some(m => m.id === Q.get('modelo'))) c.modelo = Q.get('modelo'); if (C.TAMANOS[Q.get('tam')]) c.tam = Q.get('tam');

async function pinta(gira) {
  const t = ++turno, l = await C.dibuja(c, 1000); if (t !== turno) return; ultimo = l; if (!c.id) C.ponCarta(c);
  const pon = () => { lienzo.width = l.width; lienzo.height = l.height; lienzo.getContext('2d').drawImage(l, 0, 0); if (V) { V.pon({ cont: C.mod(c.modelo).c, mat: c.acabado, tam: c.tam }); V.textura(lienzo); } };
  gira && V ? V.vuelta(pon) : pon(); if (!$('#muro').hidden || !V) muro();
}
function muro() { if (!ultimo) return; const k = document.createElement('canvas'); k.width = 420; k.height = 672; k.getContext('2d').drawImage(ultimo, 0, 0, 420, 672); $('#muro').innerHTML = pared(k.toDataURL('image/webp', .85), { solo: c.tam }); }
const cambia = (gira, ms) => { V && !gira && V.frente(ms); resumen(); pinta(gira); };

function stats() { const S = C.STATS[c.tipo]; $('#stats').innerHTML = S.map(([a, n], i) => `<label>${n}<output>${c.st[i]}</output><input type="range" min="1" max="99" value="${c.st[i]}" data-s="${i}" aria-label="${n}"></label>`).join(''); $('#cajaPos').hidden = c.tipo === 'P'; }
function resumen() {
  $('.taller').style.setProperty('--fondo', C.mod(c.modelo).f); $$('#modelos button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === c.modelo));
  $$('[data-pt]').forEach(e => e.textContent = C.eur(C.PRECIO[c.acabado][e.dataset.pt])); $$('[data-pa]').forEach(e => e.textContent = C.eur(C.PRECIO[e.dataset.pa][c.tam])); $('#penv').textContent = C.eur(C.ENVIO[c.tam]);
  const p = C.precio(c) * c.cant, e = C.envio(c) * c.cant; $('#total').textContent = C.eur(p + e); $('#detalle').textContent = e ? `Carta ${C.eur(p)} + envío ${C.eur(e)}` : 'Recogida en Vigo'; $('#cant').textContent = c.cant;
  $('#ajustes').hidden = !c.foto; $('#cajaFundir').hidden = c.alfa; $('#fotoBt').textContent = c.foto ? 'Cambiar foto' : 'Subir foto';
  const q = C.calidad(c, c.tam), K = $('#calidad'); if (!q) { K.innerHTML = ''; return; }
  const bien = ['G', 'M', 'P'].find(t => C.calidad(c, t).nivel === 'bien'), T = C.TAMANOS, n = T[c.tam].n.toLowerCase();
  K.className = 'cal ' + q.nivel; K.textContent = q.nivel === 'bien' ? `La foto tiene calidad de sobra para el tamaño ${n}.` : q.nivel === 'justa' ? `En tamaño ${n} la foto va justa de calidad.` + (bien ? ` En ${T[bien].n.toLowerCase()} se verá bien.` : ' Si tienes la original, súbela.') : `En tamaño ${n} esta foto se verá pixelada.` + (bien ? ` En ${T[bien].n.toLowerCase()} se verá bien.` : ' Busca la original: las capturas y las fotos de redes no valen.');
}
function carga() {
  $('#nombre').value = c.nombre; $('#media').value = c.media; $('#pos').value = c.pos; $('#bandera').innerHTML = window.BANDERAS.map(b => `<option>${C.esc(b)}</option>`).join(''); $('#bandera').value = c.bandera;
  for (const n of ['tipo', 'tam', 'acabado', 'envio']) { const r = $(`[name=${n}][value="${c[n]}"]`); if (r) r.checked = true; } for (const k of ['fz', 'fx', 'fy']) $('#' + k).value = c[k]; $('#fundir').checked = c.fundir; $('#regalo').checked = c.regalo; stats(); resumen();
}
carga();
const falla = (t, extra) => { const e = $('#err'); e.textContent = t; if (extra) { const b = document.createElement('button'); b.type = 'button'; b.className = 'enl'; b.textContent = extra[0]; b.onclick = extra[1]; e.append(document.createElement('br'), b); } e.hidden = !t; };
$('#modelos').onclick = e => { const b = e.target.closest('button'); if (b && b.dataset.m !== c.modelo) { c.modelo = b.dataset.m; cambia(true); } };
$('#form').addEventListener('input', e => {
  const t = e.target; if (t.type === 'file') return; falla('');
  if (t.name === 'tipo') { c.tipo = t.value; stats(); } else if (t.name === 'tam' || t.name === 'envio') c[t.name] = t.value; else if (t.name === 'acabado') { c.acabado = t.value; return cambia(true); }
  else if (t.dataset.s) { c.st[+t.dataset.s] = +t.value; t.parentNode.querySelector('output').textContent = t.value; }
  else if (t.id === 'media') c.media = t.value = t.value.replace(/\D/g, ''); else if (['fz', 'fx', 'fy'].includes(t.id)) c[t.id] = +t.value; else if (t.type === 'checkbox') c[t.id] = t.checked; else if (t.id in c) c[t.id] = t.value;
  cambia(false);
});
async function foto(f) { if (!f) return; falla(''); try { Object.assign(c, await C.leeFoto(f), { fz: 1, fx: 0, fy: 0 }); carga(); cambia(false, 5000); } catch (x) { falla(x.message); $('#err').scrollIntoView({ block: 'center' }); } }
$('#foto').onchange = e => { foto(e.target.files[0]); e.target.value = ''; };
$('#escudo').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { c.escudo = (await C.leeFoto(f, 320)).foto; cambia(false); } catch (x) { falla(x.message); } };
const Z = $('#zona'); for (const n of ['dragover', 'dragleave', 'drop']) Z.addEventListener(n, e => { e.preventDefault(); Z.classList.toggle('encima', n === 'dragover'); if (n === 'drop') foto(e.dataTransfer.files[0]); });
$('.cant').onclick = e => { const b = e.target.closest('button'); if (b) { c.cant = Math.max(1, Math.min(50, c.cant + +b.dataset.c)); resumen(); if (!c.id) C.ponCarta(c); } };
$('.vista').onclick = e => { const b = e.target.closest('button'); if (!b) return; const m = b.dataset.v === 'muro'; $('#muro').hidden = !m; $('#v3d').hidden = m; $$('.vista button').forEach(x => x.setAttribute('aria-pressed', x === b)); m && muro(); };
const mete = async () => { const b = $('#meter'); b.disabled = true; try { await C.mete(c); C.guarda('ctcf_carta', { modelo: c.modelo, acabado: c.acabado, tam: c.tam }); location.href = 'cesta.html'; } catch (x) { falla(x.message); b.disabled = false; } };
$('#form').onsubmit = e => {
  e.preventDefault(); falla('');
  if (!c.nombre.trim()) { falla('Falta el nombre que va en la carta.'); $('#nombre').focus(); return; }
  if (!c.foto) { falla('Falta la foto del jugador.', ['Seguir con la foto de ejemplo', mete]); $('#err').scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }
  mete();
};
await pinta();
try { const { visor } = await import('./carta3d.js'); V = visor($('#carta3d'), window.CONTORNOS); V.pon({ cont: C.mod(c.modelo).c, mat: c.acabado, tam: c.tam }); V.textura(lienzo); }
catch (x) { console.warn('Sin 3D:', x.message); $('#v3d').hidden = true; $('#muro').hidden = false; $('.vista').hidden = true; muro(); }
