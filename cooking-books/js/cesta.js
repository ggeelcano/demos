/* Página de la cesta: envío con las tarifas que cobran hoy, bono, datos y pago simulado */
(() => {
const { $, PR, eur, esc, leer, guardar, subtotal, linea, comprobar, digital } = CB, C = $('[data-ces]'), T = $('.ces h1');
let paso = 'cesta', dest = 'es', datos = {}, metodo = 'tarjeta', bono = false, msgBono = '';
const DEST = { es: 'España, con Canarias y Baleares', eu: 'Portugal, Francia, Italia, Alemania o Reino Unido', am: 'Argentina, Chile, Colombia, México o Estados Unidos', ot: 'Otro país' };
const fisico = ls => ls.filter(l => !digital(l.id));
function envio(ls) { const f = fisico(ls); if (!f.length) return { t: 'No hace falta', c: 0 }; if (dest === 'ot') return { t: 'Lo confirmamos por correo', c: null }; const c = dest === 'eu' ? 3600 : dest === 'am' ? 2200 : subtotal(f) >= 1700 ? 0 : 500; return { t: c ? eur(c) : 'Gratis', c }; }
const vale = ls => bono && ls.some(l => l.id === 'az-papel');
const total = ls => subtotal(ls) + (envio(ls).c || 0) - (vale(ls) ? 1300 : 0);
const resumen = (ls, pie, editable) => { const e = envio(ls), f = fisico(ls);
  return `<aside class="resumen"><h2>${editable ? 'Resumen' : 'Tu pedido'}</h2>${editable ? '' : `<dl>${ls.map(l => `<div><dt>${esc(PR[l.id].t)}, ${esc(PR[l.id].n)}${l.n > 1 ? ` (${l.n})` : ''}</dt><dd>${eur(PR[l.id].p * l.n)}</dd></div>`).join('')}</dl>`}
${editable && f.length ? `<div class="campo"><label for="dest">Enviar a</label><select id="dest">${Object.entries(DEST).map(([k, n]) => `<option value="${k}"${k === dest ? ' selected' : ''}>${n}</option>`).join('')}</select></div>` : ''}
${editable ? `<form class="bono" data-bono novalidate><label for="b-c">Código de descuento</label><div><input id="b-c" name="b" autocomplete="off" autocapitalize="characters" value="${vale(ls) ? 'BONO-EBOOK' : ''}"><button type="submit" class="boton s">Aplicar</button></div><p role="status">${msgBono}</p></form>` : ''}
<dl><div><dt>Subtotal</dt><dd>${eur(subtotal(ls))}</dd></div>${vale(ls) ? `<div><dt>Bono por tener el eBook</dt><dd>−${eur(1300)}</dd></div>` : ''}<div><dt>Envío${dest === 'am' && f.length ? ', de 6 a 10 días' : ''}</dt><dd>${e.t}</dd></div><div class="tot"><dt>Total, IVA incluido</dt><dd>${eur(total(ls))}</dd></div></dl>${pie}</aside>`; };
function pinta(foco) {
  const ls = leer(); if (paso === 'fin') return;
  if (!ls.length) { paso = 'cesta'; T.textContent = 'Tu cesta'; C.innerHTML = '<div class="mc-v"><p>Todavía no has añadido ningún libro.</p><a class="boton" href="libros.html">Ver los libros</a></div>'; return; }
  const f = fisico(ls).length;
  if (paso === 'cesta') { T.textContent = 'Tu cesta'; C.innerHTML = `<div class="ces-c"><div class="ces-l">${ls.map(linea).join('')}<p><a class="enl" href="libros.html">Seguir mirando libros</a></p></div>${resumen(ls, '<button type="button" class="boton" data-sigue>Continuar con el pago</button>', true)}</div>`; }
  else { T.textContent = 'Datos y pago'; const v = k => esc(datos[k] || ''), campo = (k, n, a = '', cl = '') => `<div class="campo ${cl}"><label for="p-${k}">${n}</label><input id="p-${k}" name="${k}" value="${v(k)}" required ${a}></div>`;
    C.innerHTML = `<div class="ces-c"><form class="pago" data-pago novalidate><section><h2>Tus datos</h2><div class="dos">${campo('nombre', 'Nombre', 'autocomplete="given-name"')}${campo('apellidos', 'Apellidos', 'autocomplete="family-name"')}${campo('correo', 'Correo electrónico', 'type="email" autocomplete="email"', 'todo')}${ls.some(l => l.id === 'socios') ? campo('asociacion', 'Tu asociación o centro', 'autocomplete="organization"', 'todo') : ''}</div><p>${ls.some(l => digital(l.id) || PR[l.id].r) ? 'Las descargas y las claves llegan a este correo.' : 'Aquí te avisamos del envío.'} No hace falta crear una cuenta.</p></section>
${f ? `<section><h2>Dirección de envío</h2><div class="dos">${campo('direccion', 'Calle, número y piso', 'autocomplete="street-address"', 'todo')}${campo('cp', 'Código postal', dest === 'es' ? 'inputmode="numeric" pattern="[0-9]{5}" data-mal="Son cinco cifras." autocomplete="postal-code"' : 'autocomplete="postal-code"')}${campo('ciudad', 'Población', 'autocomplete="address-level2"')}${dest === 'es' ? '' : campo('pais', 'País', 'autocomplete="country-name"')}${campo('telefono', 'Teléfono para el mensajero', 'type="tel" autocomplete="tel"')}</div></section>` : ''}
<section><h2>Forma de pago</h2><div class="metodos">${[['tarjeta', 'Tarjeta', 'En la pasarela segura del banco. La descarga es inmediata.'], ['transferencia', 'Transferencia bancaria', 'La descarga llega en un máximo de 24 horas desde el ingreso.']].map(([k, n, d]) => `<label><input type="radio" name="metodo" value="${k}"${k === metodo ? ' checked' : ''}><span><b>${n}</b>${d}</span></label>`).join('')}</div></section>
<label class="casilla"><input type="checkbox" name="acepto" required><span>He leído y acepto las <a href="envios-y-devoluciones.html">condiciones de compra</a></span></label><p><button type="button" class="enl" data-vuelve>Volver a la cesta</button></p></form>${resumen(ls, '<button type="button" class="boton" data-paga>Confirmar el pedido</button>', false)}</div>`; }
  if (foco) { T.tabIndex = -1; T.focus({ preventScroll: true }); scrollTo(0, 0); }
}
const recoge = () => { const f = $('[data-pago]'); if (f) for (const c of f.elements) if (c.name && c.type !== 'checkbox' && c.type !== 'radio') datos[c.name] = c.value; };
C.addEventListener('change', ev => { const t = ev.target; if (t.id === 'dest') { dest = t.value; pinta(); $('#dest').focus(); } if (t.name === 'metodo') metodo = t.value; });
C.addEventListener('submit', ev => { ev.preventDefault(); if (!ev.target.matches('[data-bono]')) return paga();
  const c = $('#b-c').value.trim().toUpperCase(), tiene = leer().some(l => l.id === 'az-papel'); bono = false;
  if (!c) msgBono = 'Escribe el código que recibiste.'; else if (c === 'BONO-EBOOK') { if (tiene) { bono = true; msgBono = 'Aplicado: 13 € menos por tener ya el eBook.'; } else msgBono = 'Este bono es para la edición en papel del diccionario.'; }
  else if (c === 'SOMGASTRONOMIA') msgBono = 'Ese descuento ya está en el precio de la Biblioteca virtual.'; else msgBono = 'Este código no existe. Revisa que esté bien escrito.';
  pinta(); $('#b-c').focus(); });
C.addEventListener('click', ev => { if (ev.target.closest('[data-sigue]')) { paso = 'pago'; pinta(true); } if (ev.target.closest('[data-vuelve]')) { recoge(); paso = 'cesta'; pinta(true); } if (ev.target.closest('[data-paga]')) paga(); });
function paga() {
  const f = $('[data-pago]'); if (!f || !comprobar(f)) return; recoge(); const ls = leer(), e = envio(ls), hayF = fisico(ls).length, con = vale(ls), tot = total(ls); paso = 'fin'; guardar([]); T.textContent = `Gracias, ${datos.nombre.trim()}`;
  C.innerHTML = `<div class="fin"><p>Así vería el lector la confirmación de su pedido. Esto es una muestra: no se ha cobrado nada ni se ha enviado ningún dato.</p><ul>${ls.map(l => `<li><span>${esc(PR[l.id].t)}, ${esc(PR[l.id].n)}${l.n > 1 ? ' (' + l.n + ')' : ''}</span><span>${eur(PR[l.id].p * l.n)}</span></li>`).join('')}${con ? `<li><span>Bono por tener el eBook</span><span>−${eur(1300)}</span></li>` : ''}${hayF ? `<li><span>Envío</span><span>${e.t}</span></li>` : ''}<li><b>Total</b><b>${eur(tot)}</b></li></ul>${ls.some(l => digital(l.id) || PR[l.id].r) ? `<p>${metodo === 'tarjeta' ? 'Las descargas llegarían' : 'Cuando entre el ingreso, las descargas llegarían'} a ${esc(datos.correo)}.${ls.some(l => PR[l.id].f === 'clave' || l.id === 'az-papel') ? ' Las claves de lectura en línea, en un máximo de 24 horas.' : ''}</p>` : ''}<a class="boton" href="libros.html">Volver a los libros</a></div>`; T.tabIndex = -1; T.focus({ preventScroll: true }); scrollTo(0, 0);
}
document.addEventListener('cesta', () => { recoge(); pinta(); });
pinta();
})();
