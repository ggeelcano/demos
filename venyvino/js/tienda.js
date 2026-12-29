import { TODO, TIPOS, PLATOS, euros } from './datos.js';
import { $, $$, tarjeta } from './vv.js';
const u = new URLSearchParams(location.search), e = { tipo: u.get('tipo') || '', con: u.get('con') || '', precio: u.get('precio') || '', mesa: u.get('mesa') === '1' };
const con = $('#fc'), pre = $('#fp'), ord = $('#fo'), mesa = $('#fm'); con.innerHTML = '<option value="">Cualquier cosa</option>' + PLATOS.map(p => `<option value="${p.id}">${p.nombre}</option>`).join(''); con.value = e.con; pre.value = e.precio; mesa.checked = e.mesa; if (con.value !== e.con) e.con = con.value = '';
function pinta() {
  const pl = PLATOS.find(p => p.id === e.con), max = +e.precio || 1e9; let L = TODO.filter(p => (!e.tipo || p.tipo === e.tipo) && (!pl || pl.vinos.includes(p.id)) && p.precio <= max && !(e.mesa && !p.uva)); if (ord.value) L = [...L].sort((a, b) => (a.precio - b.precio) * (ord.value === 'p' ? 1 : -1));
  $('#rej').innerHTML = L.map(p => tarjeta(p, e.mesa ? 'mesa' : 'llevar')).join(''); $('#cu').textContent = L.length ? `${L.length} ${L.length === 1 ? 'producto' : 'productos'}${pl ? ' para acompañar ' + pl.nombre.toLowerCase() : ''}${e.mesa ? ', con el descorche ya sumado' : ''}` : 'No hay nada con esos filtros.'; $('#limpia').hidden = L.length > 0;
  $$('#tipos button').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === e.tipo)); const q = new URLSearchParams(); for (const k of ['tipo', 'con', 'precio']) if (e[k]) q.set(k, e[k]); if (e.mesa) q.set('mesa', '1'); history.replaceState(null, '', location.pathname + (q.size ? '?' + q : '') + location.hash);
}
$$('#tipos button').forEach(b => b.addEventListener('click', () => { e.tipo = b.dataset.t; pinta(); })); con.addEventListener('change', () => { e.con = con.value; pinta(); }); pre.addEventListener('change', () => { e.precio = pre.value; pinta(); }); ord.addEventListener('change', pinta); mesa.addEventListener('change', () => { e.mesa = mesa.checked; pinta(); });
$('#limpia').addEventListener('click', () => { Object.assign(e, { tipo: '', con: '', precio: '', mesa: false }); con.value = pre.value = ''; mesa.checked = false; pinta(); }); pinta();
