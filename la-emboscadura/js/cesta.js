/* Página de la cesta: envío con sus tarifas publicadas, datos y pago simulado */
(() => {
const { $, $$, PR, eur, esc, leer, guardar, unidades, subtotal, que, lema, linea, comprobar } = Emb, C = $('[data-ces]'), T = $('.ces h1');
let paso = 'cesta', dest = 'es', modo = 'cert', datos = {}, metodo = 'tarjeta';
const DEST = { es: 'España (Península y Baleares)', ca: 'Canarias', eu: 'Otro país de Europa', sa: 'Sudamérica' }, REG = { p: 250, m: 300, g: 350 };
function envio(ls) { // devuelve las opciones reales de su tabla
  const q = que(ls); if (!q.libros && !q.otros) return { tipo: 'digital', c: 0, ops: [] };
  if (!q.libros) return { tipo: 'pendiente', c: null, ops: [] };
  const n = { es: 495, ca: 990, eu: 1500, sa: 1500 }[dest], ops = [['cert', dest === 'es' || dest === 'ca' ? 'Certificado, con seguimiento' : 'Envío internacional', n]];
  const lib = ls.filter(l => PR[l.id].f === 'papel'), tam = lib.length === 1 && lib[0].n === 1 && !q.otros ? PR[lib[0].id].tam : null; if (dest === 'es' && tam) ops.push(['reg', 'Correo regular, sin certificar', REG[tam]]);
  const op = ops.find(o => o[0] === modo) || ops[0]; return { tipo: 'libros', c: op[2], ops, op };
}
const resumen = (ls, pie, editable) => { const e = envio(ls), s = subtotal(ls), m = lema(ls);
  return `<aside class="resumen"><h2>${editable ? 'Resumen' : 'Tu pedido'}</h2>${editable ? '' : `<dl>${ls.map(l => `<div><dt>${esc(PR[l.id].t)}, ${esc(PR[l.id].n.toLowerCase().replace('ebook', 'eBook'))}${l.talla ? ', talla ' + l.talla : ''}${l.n > 1 ? ` (${l.n})` : ''}</dt><dd>${eur(PR[l.id].p * l.n)}</dd></div>`).join('')}</dl>`}
${editable && e.tipo !== 'digital' ? `<div class="campo"><label for="dest">Enviar a</label><select id="dest">${Object.entries(DEST).map(([k, n]) => `<option value="${k}"${k === dest ? ' selected' : ''}>${n}</option>`).join('')}</select></div>` : ''}
${editable && e.ops.length > 1 ? `<div class="env-op" role="radiogroup" aria-label="Tipo de envío">${e.ops.map(o => `<label><input type="radio" name="modo" value="${o[0]}"${o === e.op ? ' checked' : ''}><span>${o[1]}</span><span>${eur(o[2])}</span></label>`).join('')}</div>` : ''}
<dl><div><dt>Subtotal</dt><dd>${eur(s)}</dd></div><div><dt>${e.tipo === 'libros' ? `Un solo envío${editable ? '' : ', ' + e.op[1].toLowerCase()}` : 'Envío'}</dt><dd>${e.tipo === 'digital' ? 'Sin envío, es descarga' : e.tipo === 'pendiente' ? 'Se calcula al confirmar' : eur(e.c)}</dd></div><div class="tot"><dt>Total, IVA incluido</dt><dd>${eur(s + (e.c || 0))}</dd></div></dl>
${m ? `<p class="mc-env">${m}</p>` : ''}${e.tipo === 'pendiente' ? '<p class="mc-env">El envío de camisetas y papeles se calcula según el pedido y se muestra antes de confirmar la compra.</p>' : ''}${pie}</aside>`; };
function pinta(foco) {
  const ls = leer();
  if (paso === 'fin') return; if (!ls.length) { paso = 'cesta'; T.textContent = 'Tu cesta'; C.innerHTML = '<div class="mc-v"><p>Todavía no has añadido ningún libro.</p><a class="boton" href="catalogo.html">Ver el catálogo</a></div>'; return; }
  const q = que(ls), fisico = q.libros || q.otros;
  if (paso === 'cesta') { T.textContent = 'Tu cesta'; C.innerHTML = `<div class="ces-c"><div class="ces-l">${ls.map(linea).join('')}<p style="margin-top:22px"><a class="enl" href="catalogo.html">Seguir mirando libros</a></p></div>${resumen(ls, '<button type="button" class="boton" data-sigue>Continuar con el pago</button>', true)}</div>`; }
  else { T.textContent = 'Datos y pago'; const v = k => esc(datos[k] || '');
    const campo = (k, n, a = '', cl = '') => `<div class="campo ${cl}"><label for="p-${k}">${n}</label><input id="p-${k}" name="${k}" value="${v(k)}" required ${a}></div>`;
    C.innerHTML = `<div class="ces-c"><form class="pago" data-pago novalidate><section><h2>Tus datos</h2><div class="dos">${campo('nombre', 'Nombre', 'autocomplete="given-name"')}${campo('apellidos', 'Apellidos', 'autocomplete="family-name"')}${campo('correo', 'Correo electrónico', 'type="email" autocomplete="email"', 'todo')}</div><p style="margin-top:12px">No necesitas crear una cuenta. ${q.digitales ? 'El enlace de descarga llega a este correo.' : 'Usamos el correo para avisarte del envío.'}</p></section>
${fisico ? `<section><h2>Dirección de envío</h2><div class="dos">${campo('direccion', 'Calle, número y piso', 'autocomplete="street-address"', 'todo')}${campo('cp', 'Código postal', dest === 'es' || dest === 'ca' ? 'inputmode="numeric" pattern="[0-9]{5}" data-mal="Son cinco cifras." autocomplete="postal-code"' : 'autocomplete="postal-code"')}${campo('ciudad', 'Población', 'autocomplete="address-level2"')}${dest === 'es' || dest === 'ca' ? '' : campo('pais', 'País', 'autocomplete="country-name"')}${campo('telefono', 'Teléfono', 'type="tel" autocomplete="tel"')}</div></section>` : ''}
<section><h2>Forma de pago</h2><div class="metodos">${[['tarjeta', 'Tarjeta', 'Visa, MasterCard o American Express'], ['paypal', 'PayPal', 'Con tu cuenta de PayPal'], ['cripto', 'Criptomonedas', ''], ['transferencia', 'Transferencia bancaria', 'El pedido sale cuando llega el ingreso']].map(([k, n, d]) => `<label><input type="radio" name="metodo" value="${k}"${k === metodo ? ' checked' : ''}><span>${n}${d ? `<span>${d}</span>` : ''}</span></label>`).join('')}</div></section>
<label class="casilla"><input type="checkbox" name="acepto" required><span>He leído y acepto los <a href="condiciones-de-venta.html">términos y condiciones de venta</a></span></label><p><button type="button" class="enl" data-vuelve>Volver a la cesta</button></p></form>${resumen(ls, '<button type="button" class="boton" data-paga>Confirmar el pedido</button>', false)}</div>`; }
  if (foco) { T.tabIndex = -1; T.focus({ preventScroll: true }); scrollTo(0, 0); }
}
const recoge = () => { const f = $('[data-pago]'); if (f) for (const c of f.elements) if (c.name && c.type !== 'checkbox' && c.type !== 'radio') datos[c.name] = c.value; };
C.addEventListener('change', ev => { const t = ev.target; if (t.id === 'dest') { dest = t.value; pinta(); $('#dest').focus(); } if (t.name === 'modo') { modo = t.value; pinta(); $(`[name=modo][value=${modo}]`).focus(); } if (t.name === 'metodo') metodo = t.value; });
C.addEventListener('submit', ev => { ev.preventDefault(); paga(); });
C.addEventListener('click', ev => { if (ev.target.closest('[data-sigue]')) { paso = 'pago'; pinta(true); } if (ev.target.closest('[data-vuelve]')) { recoge(); paso = 'cesta'; pinta(true); } if (ev.target.closest('[data-paga]')) paga(); });
function paga() {
  const f = $('[data-pago]'); if (!comprobar(f)) return; recoge(); const ls = leer(), e = envio(ls), q = que(ls), tot = subtotal(ls) + (e.c || 0); paso = 'fin'; guardar([]); T.textContent = `Gracias, ${datos.nombre.trim()}`;
  C.innerHTML = `<div class="fin"><p>Así vería el lector la confirmación de su pedido. Esto es una muestra: no se ha cobrado nada ni se ha enviado ningún dato.</p><ul>${ls.map(l => `<li><span>${esc(PR[l.id].t)}, ${esc(PR[l.id].n)}${l.talla ? ', talla ' + l.talla : ''}${l.n > 1 ? ' (' + l.n + ')' : ''}</span><span>${eur(PR[l.id].p * l.n)}</span></li>`).join('')}${e.tipo === 'libros' ? `<li><span>Un solo envío</span><span>${eur(e.c)}</span></li>` : ''}<li><b>Total</b><b>${eur(tot)}</b></li></ul>${q.libros || q.otros ? '<p>El paquete tarda de 3 a 7 días laborables en envíos a la Península.</p>' : ''}${q.digitales ? `<p>El enlace de descarga llegaría a ${esc(datos.correo)}, con tres descargas durante un mes.</p>` : ''}<a class="boton" href="catalogo.html">Volver al catálogo</a></div>`; T.tabIndex = -1; T.focus({ preventScroll: true }); scrollTo(0, 0);
}
document.addEventListener('cesta', () => { recoge(); pinta(); });
$('[data-minicesta]').closest('dialog').addEventListener('close', () => paso !== 'fin' && pinta());
pinta();
})();
