// Cesta: joyas elegidas, su pareja, envío, código, total y fecha de entrega. ayuda.js usa de aquí revisa() y vigila()
import { euros, foto } from './ui.js';
import { JOYAS } from './datos.js';
import { $, $$, busca, cesta, lineas, panel, quieto } from './pp.js';
import { enLetra, limite } from './plazo.js';

// ——— formularios: cada error debajo de su campo y el foco en el primero
function uno(c) {
  const v = c.validity, t = v.valid ? '' : v.valueMissing ? c.dataset.falta : c.dataset.mal || c.dataset.falta, id = c.id + 'Mal'; let p = document.getElementById(id);
  if (!p) { if (!t) return true; p = document.createElement('p'); p.id = id; p.className = 'error'; c.closest('label').after(p); c.setAttribute('aria-describedby', `${id} ${c.getAttribute('aria-describedby') || ''}`.trim()); }
  p.textContent = t; if (t) c.setAttribute('aria-invalid', 'true'); else c.removeAttribute('aria-invalid'); return !t;
}
export function revisa(f) { const mal = [...f.elements].filter(c => c.willValidate && c.dataset.falta).filter(c => { c.value = c.value.trim(); return !uno(c); }); mal[0]?.focus(); return !mal.length; }
export const vigila = f => { f.noValidate = true; f.addEventListener('input', e => { if (e.target.matches('[aria-invalid]')) uno(e.target); }); };

const ces = $('.ces'); if (ces) arranca();
function arranca() {
  const iz = $('.iz', ces), ul = $('.lin', ces), av = $('.av', ces), par = $('.par', ces), f = $('#envio'), res = $('.res', ces), cod = $('.cod', ces), den = $('.den', ces), boton = $('.pag button', ces);
  const cent = n => Math.round(n * 100) / 100, llega = enLetra(limite()), SUAVE = { duration: 460, easing: 'cubic-bezier(.2,.7,.2,1)' };
  const clave = l => l.id + JSON.stringify(l.op || {}), tuya = j => (j.tipo === 'pulseras' ? 'la ' : 'el ') + j.nombre;
  // foto de la joya con la perla que se ha pedido, sola o puesta
  const suya = (l, como = '') => { const j = busca(l.id); return j[(l.op?.perla || '').toLowerCase() + como] || j[como ? 'puesta' : 'foto'] || j.foto; };
  // zona de envío y código, guardados para cuando se vuelve de otra página
  let g = {}; try { g = JSON.parse(localStorage.getItem('pp_envio')) || {}; } catch { }
  const guarda = () => { try { localStorage.setItem('pp_envio', JSON.stringify(g)); } catch { } };
  $('.cu', res).innerHTML = `Si lo pides hoy, calculamos que te llega como muy tarde el <b>${llega}</b>.`;

  // ——— total: la cifra corre de la anterior a la nueva para que se vea que ha cambiado
  let total = null;
  const pon = n => { boton.textContent = `Pagar ${euros(n)}`; const t = $('.to b', res); if (t) t.textContent = euros(n); };
  function sumas(avisa) {
    const joyas = cent(cesta.total), menos = g.codigo ? cent(joyas * .1) : 0, envio = g.lejos ? 14 : 0, n = cent(joyas - menos + envio), de = total ?? n; total = n;
    $('.su', res).innerHTML = `<div class="suma"><span>${cesta.piezas === 1 ? 'Joya' : 'Joyas'}</span><span>${euros(joyas)}</span></div>${menos ? `<div class="suma"><span>10&nbsp;% de BIENVENIDA</span><span>−${euros(menos)}</span></div>` : ''}<div class="suma"><span>Envío</span><span>${envio ? euros(envio) : 'Gratis'}</span></div><div class="suma to"><span>Total</span><b></b></div>`;
    $$('[name=zona]', res).forEach(r => r.checked = !!r.value === !!g.lejos); cod.hidden = !!g.codigo; $('.puesto', res).hidden = !g.codigo; if (avisa) $('#tot').textContent = `Total ${euros(n)}`;
    if (quieto || de === n || !avisa) return pon(n);
    let t0; pon(de); requestAnimationFrame(function paso(t) { if (total !== n) return; const k = Math.min(1, (t - (t0 ??= t)) / 420); pon(k < 1 ? Math.round(de + (n - de) * (1 - (1 - k) ** 3)) : n); if (k < 1) requestAnimationFrame(paso); });
  }

  // ——— pareja: de cada familia que solo tenga una joya en la cesta, otra que no esté y sea de otro tipo
  function parejas(L) {
    const T = [...new Set(L.map(l => busca(l.id)))], pide = j => Object.keys(j.opciones).length, G = T.filter(a => a.familia && T.filter(b => b.familia === a.familia).length === 1).map(a => {
      const C = JOYAS.filter(j => j.familia === a.familia && j !== a && !j.agotado), O = C.filter(j => j.tipo !== a.tipo); return (O.length ? O : C).sort((x, y) => pide(x) - pide(y) || x.precio - y.precio).map(j => ({ j, a }));
    }).filter(x => x.length); return G.length > 1 ? G.slice(0, 2).map(x => x[0]) : (G[0] || []).slice(0, 2);
  }
  function pintaPar(L) {
    const R = parejas(L), igual = R.every(r => r.a === R[0].a); par.hidden = !R.length; if (!R.length) return $('ul', par).replaceChildren();
    $('h2', par).textContent = `${R.length > 1 ? 'Van' : 'Va'} a juego con ${igual ? 'tu ' + R[0].a.nombre : 'lo que has elegido'}`;
    $('ul', par).innerHTML = R.map(({ j, a }) => { const e = j.opciones.talla ? 'Elegir talla' : j.opciones.cordon ? 'Elegir cordón' : ''; return `<li><a class="crece" href="joya.html?id=${j.id}" aria-label="Ver ${j.nombre}">${foto(j, j.foto, { medidas: '(max-width:900px) 32vw,240px', alt: '' })}${foto(j, j.puesta, { clase: 'f2', medidas: '(max-width:900px) 32vw,240px', alt: '' })}</a><div><h3>${j.nombre}</h3><p class="g">${euros(j.precio)}</p>${igual ? '' : `<p class="g">Con tu ${a.nombre}</p>`}${e ? `<a class="b w" href="joya.html?id=${j.id}" aria-label="${e} para ${j.nombre}">${e}</a>` : `<button class="b w" type="button" data-mete="${j.id}" aria-label="Añadir a la cesta ${j.nombre}">Añadir a la cesta</button>`}</div></li>`; }).join('');
  }
  par.addEventListener('click', e => {
    const b = e.target.closest('[data-mete]'); if (!b) return; const de = $('img', b.closest('li')).getBoundingClientRect(); cesta.guarda([...cesta.lista, { id: b.dataset.mete, op: {}, n: 1 }]);
    const li = $$('li', ul).at(-1), im = $('img', li), r = im.getBoundingClientRect(); $('a', li).focus({ preventScroll: true });
    // su foto sube hasta su sitio en la lista
    if (!quieto) { li.style.zIndex = 2; im.animate([{ transformOrigin: '0 0', transform: `translate(${de.left - r.left}px,${de.top - r.top}px) scale(${de.width / r.width},${de.height / r.height})` }, { transformOrigin: '0 0', transform: 'none' }], { ...SUAVE, duration: 620 }).finished.then(() => li.style.zIndex = '', () => { }); }
    if (r.top < 80) li.scrollIntoView({ block: 'center', behavior: quieto ? 'auto' : 'smooth' });
  });

  // ——— pintar todo. Al quitar una joya, su foto se va y lo de debajo sube en vez de saltar
  let previa = cesta.lista, antes = null;
  function pinta(e) {
    const L = cesta.lista, K = L.map(clave), mueve = e && !quieto, resto = [par, f, res].filter(x => x.offsetParent), sitio = new Map(), fuera = L.length < previa.length && previa.find(l => !K.includes(clave(l)));
    if (mueve) { $$('li', ul).forEach(x => sitio.set(x.dataset.k, x.getBoundingClientRect().top)); resto.forEach(x => sitio.set(x, x.getBoundingClientRect().top)); }
    const ida = mueve && fuera && L.length && $$('li', ul).find(x => x.dataset.k === clave(fuera))?.querySelector('img'), r = ida && ida.getBoundingClientRect(), z = iz.getBoundingClientRect();
    if (fuera) { antes = previa; av.innerHTML = `Has quitado ${tuya(busca(fuera.id))}. <button class="li" type="button">Deshacer</button>`; } else if (JSON.stringify(L) !== JSON.stringify(previa)) av.replaceChildren(); previa = L;
    document.documentElement.classList.toggle('sin', !L.length); ul.innerHTML = lineas(); $$('li', ul).forEach((x, i) => { x.dataset.k = K[i]; if (L[i].op?.perla) $('img', x).outerHTML = foto(busca(L[i].id), suya(L[i]), { medidas: '240px', alt: '' }); if (L[i].n > 8) $('[data-n="1"]', x).setAttribute('aria-disabled', 'true'); }); pintaPar(L); sumas(!!e);
    if (mueve) for (const x of [...$$('li', ul), ...resto]) { const d = sitio.get(x.dataset.k || x) - x.getBoundingClientRect().top; if (Math.abs(d) > 1 && x.offsetParent) x.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], SUAVE); }
    if (mueve && fuera) av.animate([{ opacity: 0 }, { opacity: 0, offset: .55 }, { opacity: 1 }], SUAVE);
    if (ida) { ida.className = 'ida'; ida.style.cssText += `;left:${r.left - z.left}px;top:${r.top - z.top}px;width:${r.width}px;height:${r.height}px`; iz.append(ida); const fin = () => ida.remove(); ida.animate([{ opacity: 1 }, { opacity: 0 }], 260).finished.then(fin, fin); }
  }
  av.addEventListener('click', e => { if (!e.target.closest('button') || !antes) return; const v = previa.map(clave), k = antes.findIndex(l => !v.includes(clave(l))); cesta.guarda(antes); $(`.lin [data-i="${k}"]`, ces)?.focus({ preventScroll: true }); });
  document.addEventListener('cesta', pinta); pinta();
  // el resumen se queda a la vista; si no cabe entero, se para al llegar a su final
  new ResizeObserver(() => ces.style.setProperty('--h', den.offsetHeight + 'px')).observe(den);

  // ——— código de descuento
  const cE = $('#codE'), cI = $('#cod');
  cod.addEventListener('submit', e => { e.preventDefault(); const t = cI.value.trim(), ok = t.toUpperCase() === 'BIENVENIDA'; cE.textContent = ok ? '' : t ? `No tenemos ningún código «${t.slice(0, 24)}». Mira si está bien escrito.` : 'Escribe el código y luego pulsa Aplicar.'; if (!ok) { cI.setAttribute('aria-invalid', 'true'); return cI.focus(); } g.codigo = 1; guarda(); sumas(1); $('.puesto button', res).focus({ preventScroll: true }); });
  cI.addEventListener('input', () => { cE.textContent = ''; cI.removeAttribute('aria-invalid'); });
  $('.puesto button', res).addEventListener('click', () => { g.codigo = 0; guarda(); cI.value = ''; sumas(1); cI.focus({ preventScroll: true }); });

  // ——— zona de envío: se elige a mano o la dice el código postal
  const cp = $('#cp'), cZ = $('#cpZ'), LEJOS = { '07': 'Baleares', 35: 'Canarias', 38: 'Canarias', 51: 'Ceuta', 52: 'Melilla' }, zona = () => cp.validity.valid ? LEJOS[cp.value.slice(0, 2)] || 'la Península' : '';
  const segunCP = () => { const z = zona(); if (!z) return cZ.textContent = ''; const l = z === 'la Península' ? 0 : 1, cambia = l !== +!!g.lejos; g.lejos = l; guarda(); cZ.textContent = l ? `El envío a ${z} cuesta 14 € y ya está sumado.` : cambia || cZ.textContent ? 'El envío a la Península es gratis.' : ''; if (cambia) sumas(1); };
  cp.addEventListener('input', segunCP);
  $('.adonde', res).addEventListener('change', e => { g.lejos = e.target.value ? 1 : 0; guarda(); const z = zona(); if (z && (z !== 'la Península') !== !!g.lejos) { segunCP(); cZ.textContent = `Con el código postal ${cp.value} el envío va a ${z}.`; } sumas(1); });

  // ——— pagar
  vigila(f);
  f.addEventListener('submit', e => {
    e.preventDefault(); const vacio = $$('input', f).every(c => !c.value), r = f.getBoundingClientRect();
    // desde arriba, el botón primero lleva a los datos, sin errores en rojo
    if (vacio && r.top > innerHeight * .6) { f.scrollIntoView({ block: 'start', behavior: quieto ? 'auto' : 'smooth' }); return $('input', f).focus({ preventScroll: true }); }
    if (!revisa(f)) return;
    const F = cesta.lista.slice(0, 3), d = panel('pago', '', 'Aquí iría el pago', `<div class="tira">${F.map(l => foto(busca(l.id), suya(l, F.length > 1 ? '' : 'Puesta'), { medidas: Math.ceil(460 / F.length) + 'px', alt: '', ya: 1 })).join('')}</div><p class="gr">Esto es una muestra de la tienda. No se cobra nada y tus datos no se han guardado.</p><p>En la tienda de verdad, ahora pagarías ${euros(total)} con tarjeta o con Bizum.</p><p>Te llegaría a <span></span>, como muy tarde el ${llega}.</p><button class="b an" type="button" data-cierra>Volver a la cesta</button>`);
    $('.pm span', d).textContent = `${f.calle.value}, ${f.cp.value} ${f.pueblo.value}`; $('.pm', d).id = 'pagoD'; d.setAttribute('aria-describedby', 'pagoD'); d.abre();
  });
}
