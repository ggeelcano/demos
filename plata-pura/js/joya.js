// Ficha de una joya: joya.html?id=anillo-trenzado. Se pinta entera desde js/datos.js antes del primer dibujo
import { JOYAS } from './datos.js';
import { SIGNOS, euros, foco, foto, ruta, tarjeta } from './ui.js';
import { $, $$, busca, cesta, muestra, panel, quieto } from './pp.js';
import { enLetra, limite } from './plazo.js';

const sitio = $('#ficha'), j = busca(new URLSearchParams(location.search).get('id'));
const tope = (v, a, b) => Math.min(b, Math.max(a, v)), may = t => t[0].toUpperCase() + t.slice(1), min = t => t[0].toLowerCase() + t.slice(1);
const de = s => min(SIGNOS[s]).replace(/^el /, 'del ').replace(/^(la|un) /, 'de $1 '), yes = L => L.length > 1 ? L.slice(0, -1).join(', ') + ' y ' + L.at(-1) : L[0];
const guarda = v => { try { if (v) localStorage.setItem('pp_talla', v); return localStorage.getItem('pp_talla'); } catch { return null; } };

// fila de joyas: con tres o menos, el título ocupa el hueco de la izquierda
const fila = (id, titulo, enlace, L) => L.length ? `<section class="s fila n${Math.min(4, L.length)}" aria-labelledby="${id}"><div class="c tt"><h2 id="${id}">${titulo}</h2>${enlace}</div><ul class="jos${L.length > 2 ? ' tira' : ''}">${L.map(x => tarjeta(x, { medidas: L.length > 2 ? '(max-width:899px) 44vw,25vw' : '(max-width:899px) 50vw,38vw' })).join('')}</ul></section>` : '';

j ? ficha() : nada();

function nada() {
  document.title = 'No encontramos esa joya, Plata Pura';
  sitio.innerHTML = `<section class="c s nada"><h1>No encontramos esa joya</h1><p>Puede que el enlace esté mal escrito o que ya no la tengamos. En el catálogo están las ${JOYAS.length} de ahora.</p><a class="b" href="joyas.html">Ver todas las joyas</a></section>${fila('otras', 'Iconos de Plata Pura', '', ['anillo-entrelazo', 'colgante-origen', 'pulsera-trenza', 'pendiente-circulo'].map(busca).filter(Boolean))}`;
  $('.fila', sitio).style.paddingTop = 0;
}

function ficha() {
  const o = j.opciones || {}, op = {}, n3 = j.familia === 'trenza' ? { anillos: 0, pulseras: 1, pendientes: 2 }[j.tipo] : undefined;
  const PIDE = { talla: 'Elige tu talla antes de añadirlo.', cordon: 'Elige el largo del cordón antes de añadirlo.' };
  // la perla de la foto principal viene elegida; la talla, la última que se eligió
  if (o.perla?.length) op.perla = o.perla.find(p => j[min(p)] === j.foto) || o.perla[0];
  const deAntes = o.talla?.includes(guarda()) ? guarda() : ''; if (deAntes) op.talla = deAntes;

  // ——— fotos: sola, puesta y las demás; con perla, solo las de ese color
  let L = [], ahora = 0;
  function lista() {
    const T = [...new Set([j.foto, j.puesta, ...(j.otras || [])].filter(Boolean))]; if (!op.perla) return T;
    const c = min(op.perla), color = f => (j.alts?.[f]?.match(/perla (gris|blanca)/i) || [])[1]?.toLowerCase(), primero = [j[c], j[c + 'Puesta']].filter(Boolean);
    return [...new Set([...primero, ...T.filter(f => !color(f) || color(f) === c)])];
  }
  const pon = (i, suave) => { const F = $('.fotos', sitio); F.scrollTo({ left: F.children[i].offsetLeft, behavior: suave && !quieto ? 'smooth' : 'instant' }); };
  const nombra = () => $$('.am img', sitio).forEach((im, i) => im.style.viewTransitionName = i === ahora ? 'joya' : '');
  function cuenta() { const c = $('.cu', sitio); if (!c) return; c.hidden = L.length < 2; c.textContent = `${ahora + 1} de ${L.length}`; c.setAttribute('aria-label', `Foto ${ahora + 1} de ${L.length}, ver la siguiente`); }
  const pulsada = (() => { try { const f = sessionStorage.getItem('pp_foto'); sessionStorage.removeItem('pp_foto'); return f; } catch { } })();
  function pintaFotos(primera) {
    L = lista(); ahora = innerWidth < 900 ? Math.max(0, L.indexOf(primera)) : 0;
    $('.fotos', sitio).innerHTML = L.map((f, i) => `<div class="ft"><button class="am" type="button" data-i="${i}" aria-haspopup="dialog" aria-label="Ampliar foto ${i + 1} de ${L.length}: ${j.alts?.[f] || j.nombre}">${foto(j, f, { ya: i < 2, alt: '', medidas: `(max-width:899px) 100vw,${i % 2 ? 37 : 63}vw` }).replace('<img', i ? '<img' : '<img fetchpriority="high"').replace('style="', `style="background:url(${ruta(f)}) ${foco(j, f)}/cover;`)}</button>${!i && n3 !== undefined ? '<button class="tr" type="button">Verla en 3D</button>' : ''}</div>`).join('');
    $('.fi', sitio).className = `fi n${L.length}f`; $('.fotos', sitio).scrollLeft = 0; if (ahora) pon(ahora); nombra(); cuenta();
  }

  // ——— textos
  const signos = j.significado || [], frases = (j.texto.match(/[^.]+\./g) || [j.texto]).map(s => s.trim()), otra = frases.filter(s => !s.includes(j.frase)).join(' ');
  // la frase viene de «… es una pieza inspirada en»; debajo de «Anillo Nudo» tiene que decir «Inspirado en»
  const lema = may(j.tipo === 'pulseras' || /pieza/.test(j.frase) ? j.frase : j.frase.replace(/\b(inspirad|cread|pensad)as?\b/g, '$1o'));
  const dosPerlas = o.perla?.every(v => j[min(v)]), pendientes = j.tipo === 'pendientes', mat = (j.materiales || []).join(', ');
  const radios = (k, L, dentro = v => v) => L.map(v => `<label><input type="radio" name="${k}" value="${v}"${op[k] === v ? ' checked' : ''}><span>${dentro(v)}</span></label>`).join('');
  const mas = [['Materiales y cuidado', `${j.materiales?.length ? `<ul>${j.materiales.map(m => `<li>${may(m)}</li>`).join('')}</ul>` : ''}${j.nota ? `<p>${j.nota}</p>` : ''}<p>${/electroformada/i.test(mat) ? 'La plata pura es de 999 milésimas y se deposita capa a capa sobre la forma, por eso la joya tiene volumen y pesa poco.' : mat ? 'La plata de ley es de 925 milésimas.' : 'Todas nuestras joyas son de plata. La mayoría, de plata pura de 999 milésimas que se deposita capa a capa sobre la forma.'}${pendientes ? ' Los palillos y los cierres suelen ser de plata de ley de 925, que aguanta más.' : ''} ${mat ? 'Lleva' : 'Todas llevan'} el contraste de un laboratorio oficial.</p><p>Para limpiarla basta un paño suave y seco, no la metas en ningún líquido. Quítatela para ducharte o ir a la piscina, y ponte la crema y el perfume antes que la joya.</p><p>Si se oscurece no es un defecto. La plata reacciona con el aire y con la piel, y se arregla limpiándola.</p><p><a href="ayuda.html#cuidado">Cómo cuidar la plata</a></p>`],
  o.talla && ['Acertar con la talla', `<table><tr><th scope="row">Talla</th>${o.talla.map(t => `<td>${t}</td>`).join('')}</tr><tr><th scope="row">mm</th>${o.talla.map(t => `<td>${+t + 40}</td>`).join('')}</tr></table><p>Los milímetros son los del contorno del anillo por dentro. Mide el dedo al final del día, que es cuando está más hinchado.</p><p>Si tienes el nudillo ancho, coge una talla más. Con los anillos anchos pasa lo mismo, porque abrazan más el dedo.</p><p><a href="talla.html">Guía de tallas</a></p>`],
  ['Envío y devolución', `<p>El envío es gratis a toda la Península. A Canarias, Baleares, Ceuta y Melilla cuesta 14 €.</p><p>El plazo estimado es de hasta 7 días hábiles desde que confirmas el pedido, y ya cuenta el tiempo de hacer la joya.</p><p>Si no te convence, tienes 14 días naturales desde que la recibes para devolverla. Las piezas personalizadas pueden quedar fuera.</p><p>Si llega rota o con un defecto, escríbenos en los 7 días naturales siguientes y buscamos una solución.</p><p><a href="ayuda.html#envios">Envíos y devoluciones</a></p>`]].filter(Boolean);

  document.title = `${j.nombre}, Plata Pura`; $('meta[name=description]')?.setAttribute('content', `${j.nombre}, ${euros(j.precio)}. ${j.texto}`);
  $$('.cab nav a').find(a => a.search === '?tipo=' + j.tipo)?.setAttribute('aria-current', 'true');

  const familia = j.familia ? JOYAS.filter(x => x.familia === j.familia && x !== j) : [];
  sitio.innerHTML = `<div class="fi"><div class="gal"><div class="fotos" role="group" aria-label="Fotos de ${j.nombre}"></div><button class="cu" type="button"></button></div>
<div class="compra"><h1>${j.nombre}</h1><p class="precio">${euros(j.precio)}</p><p class="frase">${lema}.</p>
${j.agotado ? `<button class="b an" type="button" disabled>Agotado</button><form class="ca avisa" data-muestra="Hecho, te escribimos en cuanto vuelva. Esto es una muestra: no hemos guardado tu correo."><h2>Avísame cuando vuelva</h2><label><span>Tu correo</span><input type="email" name="correo" required autocomplete="email"></label><button class="b w an">Avisarme</button></form>`
    : `<form class="elige" novalidate>${o.perla ? `<fieldset class="op${dosPerlas ? ' per' : ''}"><legend>Color de la perla</legend><div class="ra" style="--c:${o.perla.length}">${radios('perla', o.perla, v => dosPerlas ? `<i>${foto(j, j[min(v)], { ya: 1, alt: '', medidas: '190px' })}</i>${v}` : v)}</div></fieldset>` : ''}${o.talla ? `<fieldset class="op" data-op="talla"><legend>Talla</legend><button class="li medir" type="button">Saber mi talla</button><div class="ra lar" style="--c:${o.talla.length}">${radios('talla', o.talla)}</div><p class="pi" role="status"></p></fieldset>` : ''}${o.cordon ? `<fieldset class="op" data-op="cordon"><legend>Largo del cordón</legend><div class="ra" style="--c:${o.cordon.length}">${radios('cordon', o.cordon)}</div><p class="pi" role="status"></p></fieldset>` : ''}<button class="b an">Añadir a la cesta</button></form><p class="envio"><span>Envío gratis a toda la Península.</span> <span>Si lo pides hoy, calculamos que te llega como muy tarde el ${enLetra(limite()).replace(/ (\S+)$/, '\u00a0$1')}.</span></p>`}
<div class="mas">${mas.map(([t, d]) => `<details name="mas"><summary>${t}</summary><div class="tx">${d}</div></details>`).join('')}</div></div>
<div class="relato">${signos.length ? `<h2>Habla ${yes(signos.map(s => de(s).replace(/^(del|de) (.+)$/, (t, a, b) => `${a}\u00a0<a href="joyas.html?signo=${s}">${b.replace(' ', '\u00a0')}</a>`)))}</h2>` : ''}<p>${otra || j.texto}</p></div></div>
${fila('juego', 'A juego', familia.length > 1 ? `<a href="joyas.html?familia=${j.familia}">Ver las ${{ 3: 'tres', 4: 'cuatro', 5: 'cinco' }[familia.length + 1] || familia.length + 1} juntas</a>` : '', familia)}${tambien()}`;
  pintaFotos(pulsada);

  // otras joyas que dicen lo mismo, mezclando anillos, pulseras, pendientes y colgantes
  function tambien() {
    const vale = s => JOYAS.filter(x => x !== j && !familia.includes(x) && !x.agotado && x.significado?.includes(s)), s = signos.find(s => vale(s).length > 3) || signos[0]; if (!s) return '';
    const M = vale(s), R = [], v = { [j.tipo]: .5 }, vale2 = x => x.significado.filter(q => signos.includes(q)).length * .8 - (v[x.tipo] || 0);
    while (M.length && R.length < 4) { M.sort((a, b) => vale2(b) - vale2(a)); const x = M.shift(); v[x.tipo] = (v[x.tipo] || 0) + 1; R.push(x); }
    return fila('mismo', `También hablan ${de(s)}`, `<a href="joyas.html?signo=${s}">Ver todas</a>`, R);
  }

  // ——— opciones
  const form = $('.elige', sitio), pista = {
    talla: (v, rec) => v ? `${rec ? `Te hemos marcado la ${v}, la última que elegiste. Mide` : `La ${v} mide`}\u00a0${+v + 40}\u00a0mm de contorno por dentro.` : 'Si estás entre dos tallas, elige la mayor.',
    cordon: v => v ? `Colgante con cordón de ${v}.` : /cuero/i.test(mat) ? 'El cordón es de hilo de cuero natural.' : ''
  };
  const di = (k, rec) => { const p = $(`[data-op=${k}] .pi`, sitio); if (p) p.textContent = pista[k](op[k], rec); };
  const falta = () => ['talla', 'cordon'].find(k => o[k] && !op[k]);
  function rotula() { const b = $('.barra button', sitio); if (b) b.firstChild.textContent = { talla: 'Elegir talla', cordon: 'Elegir el largo' }[falta()] || 'Añadir a la cesta'; }
  function elige(k, v) {
    op[k] = v; const r = $(`input[name=${k}][value="${v}"]`, sitio); if (r) r.checked = true;
    if (k === 'talla') guarda(v); if (k !== 'perla') { const f = r?.closest('.op'); f?.classList.remove('mal'); $('.error', f)?.remove(); di(k); } rotula();
  }
  function falla(k) {
    const f = $(`[data-op=${k}]`, sitio); let p = $('.error', f); p?.remove(); p = document.createElement('p'); p.className = 'error'; p.id = 'e' + k; p.setAttribute('role', 'alert'); p.textContent = PIDE[k];
    f.classList.add('mal'); $('.ra', f).after(p); f.setAttribute('aria-describedby', p.id); const r = $('input', f); r.focus({ preventScroll: true }); f.scrollIntoView({ block: 'center', behavior: quieto ? 'auto' : 'smooth' });
  }
  function anade() { const k = falta(); if (k) return falla(k); cesta.mete(j.id, { talla: op.talla, perla: op.perla, cordon: op.cordon }); }
  if (form) {
    form.addEventListener('submit', e => { e.preventDefault(); anade(); });
    form.addEventListener('change', e => { const { name, value } = e.target; elige(name, value); if (name === 'perla') cambiaPerla(); });
    if (o.talla) di('talla', !!deAntes); if (o.cordon) di('cordon'); $('.medir', form)?.addEventListener('click', mide);
  }
  $$('form[data-muestra]', sitio).forEach(muestra);

  // al cambiar de perla, las fotos nuevas se cargan antes de fundirse con las viejas
  async function cambiaPerla() {
    const p = op.perla, N = lista().slice(0, 2); await Promise.race([Promise.all(N.map(f => { const i = new Image(); i.src = ruta(f, 1); return i.decode().catch(() => { }); })), new Promise(r => setTimeout(r, 700))]); if (p !== op.perla) return;
    if (document.startViewTransition && !quieto) { const v = document.startViewTransition(() => pintaFotos()); v.ready.catch(() => { }); v.finished.catch(() => { }); } else pintaFotos();
  }

  // medidor de talla en un panel; si no carga, a su página
  async function mide() {
    const d = panel('medidor', '', 'Saber mi talla', '<div class="anl"><p class="g" role="status">Abriendo el medidor</p></div>'), caja = $('.anl', d); d.abre();
    let M; try { M = await import('./anillero.js'); if (!M.anillero) throw 0; } catch { location.href = 'talla.html'; return; } if (!d.open || !caja.isConnected) return; caja.textContent = '';
    const elegida = t => {
      const f = $('[data-op=talla]', sitio); t = String(t); d.close(); if (!o.talla.includes(t)) { $('.pi', f).textContent = `De la talla ${t} no hacemos este anillo. Escríbenos y lo vemos.`; return; }
      elige('talla', t); $('.pi', f).textContent = `Te hemos marcado la ${t}. Mide\u00a0${+t + 40}\u00a0mm de contorno por dentro.`; $('input:checked', f).focus({ preventScroll: true }); f.scrollIntoView({ block: 'nearest', behavior: quieto ? 'auto' : 'smooth' });
    };
    try { const A = await M.anillero(caja, { alElegir: elegida }); d.addEventListener('close', () => A?.destruye?.(), { once: true }); } catch (e) { console.warn(e); location.href = 'talla.html'; }
  }

  // ——— barra de compra del móvil
  if (form) {
    const b = document.createElement('div'); b.className = 'barra'; b.inert = true; b.innerHTML = `<button type="button"><span></span> <span>${euros(j.precio)}</span></button>`; sitio.append(b); rotula(); let boton = true, pie = false;
    const mira = () => { const on = !boton && !pie; if (!on && b.contains(document.activeElement)) $('.b', form).focus({ preventScroll: true }); b.classList.toggle('on', on); b.inert = !on; };
    new IntersectionObserver(l => { boton = l.at(-1).isIntersecting; mira(); }).observe($('.b', form)); new IntersectionObserver(l => { pie = l.at(-1).isIntersecting; mira(); }).observe($('.pie'));
    $('button', b).addEventListener('click', anade);
  }

  // ——— carrusel del móvil
  const F = $('.fotos', sitio);
  F.addEventListener('scroll', () => { const i = tope(Math.round(F.scrollLeft / (F.children[1]?.offsetLeft || 1)), 0, L.length - 1); if (i !== ahora) { ahora = i; cuenta(); nombra(); } }, { passive: true });
  $('.cu', sitio).addEventListener('click', () => pon((ahora + 1) % L.length, true));
  addEventListener('pageshow', e => { if (e.persisted) setTimeout(() => { $$('.jo img').forEach(x => x.style.viewTransitionName = ''); nombra(); }, 900); });

  // ——— columna pegada: si no cabe en la ventana, se pega por abajo
  const co = $('.compra', sitio), cab = $('.cab'), ajusta = () => { co.style.top = innerWidth < 900 ? '' : Math.min(cab.offsetHeight, innerHeight - co.offsetHeight) + 'px'; };
  new ResizeObserver(ajusta).observe(co); addEventListener('resize', ajusta);

  // ——— ampliar: con ratón, la foto se acerca donde está y sigue al puntero; con el dedo o el teclado, a pantalla completa
  let raton = false;
  F.addEventListener('pointerdown', e => { raton = e.pointerType === 'mouse'; });
  F.addEventListener('click', e => { const b = e.target.closest('.am'); if (e.target.closest('.tr')) return tresD(e.target.closest('.tr')); if (b) raton && e.detail ? lupa(b, e) : visor(+b.dataset.i, b); });
  const sigue = (b, e) => { const r = b.getBoundingClientRect(), p = (v, a, t) => tope(((v - a) / t - .5) * 1.25 + .5, 0, 1) * 100; $('img', b).style.transformOrigin = `${p(e.clientX, r.left, r.width)}% ${p(e.clientY, r.top, r.height)}%`; };
  function lupa(b, e) {
    if (b.classList.contains('z')) return b.classList.remove('z'); const im = $('img', b), g = new Image(); sigue(b, e); b.style.setProperty('--z', 2); b.classList.add('z');
    g.src = ruta(L[+b.dataset.i], 1); g.decode().then(() => { im.srcset = ''; im.src = g.src; b.style.setProperty('--z', tope(1.7 * g.naturalWidth / b.offsetWidth, 1.7, 2.6)); }).catch(() => { });
    const m = q => sigue(b, q), fin = () => { b.classList.remove('z'); b.removeEventListener('pointermove', m); }; b.addEventListener('pointermove', m); b.addEventListener('pointerleave', fin, { once: true });
  }

  // ——— la trenza en 3D, en el sitio de la foto principal. esVertical: joya centrada y de cerca, como en el móvil de la portada
  let S;
  async function tresD(b) {
    const caja = b.parentElement, foto1 = $('.am', caja); let c = $('canvas', caja);
    if (!c) {
      b.setAttribute('aria-busy', 'true'); b.textContent = 'Preparando el 3D'; c = document.createElement('canvas'); c.setAttribute('role', 'img'); c.setAttribute('aria-label', `${j.nombre} en 3D`); caja.append(c);
      try {
        const M = await import('./trenza3d.js'); S = await M.plato(c, { intro: false, quieto, toque: caja, esVertical: () => true, hueco: caja.offsetWidth > caja.offsetHeight ? [.95, .92, 0][n3] : 0 }); S.salta(n3);
        const p = document.createElement('p'); p.className = 'pis'; p.setAttribute('aria-hidden', 'true'); p.textContent = matchMedia('(hover:hover) and (pointer:fine)').matches ? 'Arrástrala para girarla' : 'Gírala con el dedo'; caja.append(p); caja.addEventListener('pointermove', e => { if (e.buttons && caja.classList.contains('vivo')) caja.classList.add('tocado'); }, { passive: true });
      } catch (e) { c.remove(); caja.style.touchAction = ''; if (document.activeElement === b) foto1.focus({ preventScroll: true }); b.remove(); return; }
      b.removeAttribute('aria-busy');
    }
    const on = caja.classList.toggle('vivo'); foto1.inert = on; on ? S.sigue() : S.foto(); caja.style.touchAction = on ? 'pan-y' : ''; b.textContent = on ? 'Ver la foto' : 'Verla en 3D';
    if (on) { caja.tabIndex = 0; caja.setAttribute('role', 'group'); caja.setAttribute('aria-label', `${j.nombre} en 3D. Con las flechas izquierda y derecha lo giras`); } else for (const a of ['tabindex', 'role', 'aria-label']) caja.removeAttribute(a);
  }

  // ——— foto a pantalla completa: pellizcar, mover, doble toque, botones y teclado
  let V;
  function visor(k, b) { V ||= haceVisor(); V.abre(k, $('img', b)); }
  function haceVisor() {
    const d = document.createElement('dialog'); d.className = 'visor'; d.setAttribute('aria-label', `Fotos de ${j.nombre}`);
    d.innerHTML = `<div class="esc"></div><button class="ic ce" type="button" aria-label="Cerrar"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button><div class="vp"><ul></ul><div class="zz"><button type="button" data-z="-1" aria-label="Alejar">−</button><button type="button" data-z="1" aria-label="Acercar">+</button></div></div>`; document.body.append(d);
    // W y H, la pantalla; bw y bh, la foto a escala 1 (justo el ancho de la pantalla); s, x, y, cómo está puesta ahora
    const E = $('.esc', d), P = new Map(); let im, W = 1, H = 1, bw = 1, bh = 1, ar = 1, s = 1, x = 0, y = 0, menor = 1, lleno = 1, mayor = 4, n = -1, pinza = false, anda = 0, t0 = 0, vx = 0, vy = 0, tv = 0, ultimo = 0, u = 0, v = 0;
    const lim = (p, hueco, tam) => tam <= hueco + .5 ? (hueco - tam) / 2 : tope(p, hueco - tam, 0);
    const dibuja = suave => { im.style.transition = suave && !quieto ? 'transform .36s cubic-bezier(.2,.7,.2,1)' : 'none'; im.style.transform = `translate(${x}px,${y}px) scale(${s})`; };
    const encaja = suave => { s = tope(s, menor, mayor); x = lim(x, W, bw * s); y = lim(y, H, bh * s); dibuja(suave); $('[data-z="-1"]', d).setAttribute('aria-disabled', s <= menor + .01); $('[data-z="1"]', d).setAttribute('aria-disabled', s >= mayor - .01); };
    const acerca = (s2, px, py, suave) => { s2 = tope(s2, menor, mayor); x = px - (px - x) * s2 / s; y = py - (py - y) * s2 / s; s = s2; encaja(suave); };
    const mideV = () => { W = E.clientWidth; H = E.clientHeight; bw = W; bh = W / ar; im.style.height = bh + 'px'; menor = Math.min(1, H / bh); lleno = tope(Math.max(1, H / bh), menor, 2.4); mayor = Math.max(lleno * 2, 1.7 * (im.naturalWidth || 1280) / W); };
    function cambia(k, desde) { // al abrir, la foto sale de su sitio en la ficha; después, cada una entra por su lado
      const f = L[k]; if (!f || (k === n && !desde)) return encaja(true); const q = $$('.am img', sitio)[k], vieja = im, lado = Math.sign(k - n), c = j.focos?.[f] || [.5, .5]; n = k;
      im = new Image(); im.alt = j.alts?.[f] || j.nombre; im.draggable = false; im.style.background = `url(${ruta(f)}) 0 0/100% 100%`; ar = q?.naturalWidth / q?.naturalHeight || 1; const esta = im; im.onload = () => { if (im === esta) { mideV(); encaja(false); } }; im.src = ruta(f, 1); E.append(im);
      mideV(); s = lleno; x = W / 2 - c[0] * bw * s; y = H / 2 - c[1] * bh * s; encaja(false); $$('ul button', d).forEach((b, i) => i === k ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
      if (quieto || !vieja && !desde) return vieja?.remove(); const op = { duration: desde ? 420 : 340, easing: 'cubic-bezier(.2,.7,.2,1)' };
      if (desde) { vieja?.remove(); const r = desde.getBoundingClientRect(), e = Math.max(r.width / bw, r.height / bh); im.animate([{ transform: `translate(${r.left + c[0] * (r.width - bw * e)}px,${r.top + c[1] * (r.height - bh * e)}px) scale(${e})` }, { transform: im.style.transform }], op); }
      else { im.animate([{ translate: `${lado * W}px 0` }, { translate: '0 0' }], op); vieja.animate([{ translate: '0 0' }, { translate: `${-lado * W}px 0` }], op).onfinish = () => vieja.remove(); }
    }
    const cierra = () => { if (quieto) return d.close(); const a = d.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 170 }); a.onfinish = () => d.close(); };
    // en el móvil el carrusel se queda en la foto que se estaba viendo; en el ordenador el foco vuelve solo a la que se abrió
    d.addEventListener('close', () => { if (n !== ahora && innerWidth < 900) { pon(n); $$('.am', sitio)[n]?.focus({ preventScroll: true }); } im?.remove(); im = undefined; n = -1; P.clear(); });
    d.addEventListener('click', e => { const z = e.target.closest('[data-z]'), m = e.target.closest('[data-k]'); if (e.target.closest('.ce')) cierra(); if (m) cambia(+m.dataset.k); if (z) acerca(s * (z.dataset.z > 0 ? 1.6 : 1 / 1.6), W / 2, H / 2, true); });
    d.addEventListener('keydown', e => {
      const m = { ArrowLeft: [110, 0], ArrowRight: [-110, 0], ArrowUp: [0, 110], ArrowDown: [0, -110] }[e.key]; if (m) { e.preventDefault(); const a = x, b = y; x += m[0]; y += m[1]; encaja(true); if (m[0] && Math.abs(a - x) < 1) cambia(tope(n + (m[0] < 0 ? 1 : -1), 0, L.length - 1)); }
      if (e.key === '+' || e.key === '-') acerca(s * (e.key === '+' ? 1.6 : 1 / 1.6), W / 2, H / 2, true);
    });
    E.addEventListener('pointerdown', e => { if (e.button) return; E.setPointerCapture(e.pointerId); P.set(e.pointerId, [e.clientX, e.clientY]); if (P.size > 1) { pinza = true; return; } pinza = false; anda = vx = vy = 0; t0 = tv = e.timeStamp; dibuja(false); });
    E.addEventListener('pointermove', e => {
      const a = P.get(e.pointerId); if (!a) return; const b = [e.clientX, e.clientY], dx = b[0] - a[0], dy = b[1] - a[1]; P.set(e.pointerId, b);
      if (P.size === 1) { const dt = Math.max(1, e.timeStamp - tv); tv = e.timeStamp; anda += Math.hypot(dx, dy); vx = vx * .6 + dx / dt * .4; vy = vy * .6 + dy / dt * .4; x += dx * (Math.abs(x - lim(x, W, bw * s)) > .5 ? .5 : 1); y += dy * (Math.abs(y - lim(y, H, bh * s)) > .5 ? .5 : 1); dibuja(false); }
      else if (P.size === 2) { const q = [...P].find(([i]) => i !== e.pointerId)[1], d0 = Math.hypot(a[0] - q[0], a[1] - q[1]) || 1, d1 = Math.hypot(b[0] - q[0], b[1] - q[1]), k = tope(s * d1 / d0, menor * .8, mayor * 1.2) / s, mx = (a[0] + q[0]) / 2, my = (a[1] + q[1]) / 2; x = (b[0] + q[0]) / 2 - (mx - x) * k; y = (b[1] + q[1]) / 2 - (my - y) * k; s *= k; dibuja(false); }
    });
    const suelta = e => {
      if (!P.delete(e.pointerId) || P.size) return; if (pinza) { s = tope(s, menor, mayor); return encaja(true); } const sx = x - lim(x, W, bw * s), sy = y - lim(y, H, bh * s);
      if (e.type === 'pointerup' && anda < 10 && e.timeStamp - t0 < 400) { // un toque centra ese punto; dos, acercan o alejan
        if (e.timeStamp - ultimo < 340) { ultimo = 0; s = s > lleno * 1.15 ? lleno : Math.min(mayor, lleno * 2); } else { ultimo = e.timeStamp; u = (e.clientX - x) / s; v = (e.clientY - y) / s; } x = W / 2 - u * s; y = H / 2 - v * s; return encaja(true);
      }
      if (Math.abs(sx) > 42 && Math.abs(sx) > Math.abs(sy) && L[n + (sx < 0 ? 1 : -1)]) return cambia(n + (sx < 0 ? 1 : -1)); if (sy > 60 && sy > Math.abs(sx)) return cierra(); if (e.timeStamp - tv < 60) { x += vx * 170; y += vy * 170; } encaja(true);
    };
    E.addEventListener('pointerup', suelta); E.addEventListener('pointercancel', suelta); E.addEventListener('wheel', e => { e.preventDefault(); acerca(s * Math.exp(-e.deltaY * .0016), e.clientX, e.clientY, false); }, { passive: false });
    // al girar el móvil, lo que estaba en el centro sigue en el centro
    addEventListener('resize', () => {
      if (!d.open || !im) return; const entera = Math.abs(s - lleno) < .02, a = (W / 2 - x) / (bw * s), b = (H / 2 - y) / (bh * s), k = s / lleno;
      mideV(); s = tope(entera ? lleno : lleno * k, menor, mayor); x = W / 2 - a * bw * s; y = H / 2 - b * bh * s; encaja(false);
    });
    return { abre(k, desde) { $('ul', d).innerHTML = L.length > 1 ? L.map((f, i) => `<li><button type="button" data-k="${i}" aria-label="Foto ${i + 1} de ${L.length}">${foto(j, f, { ya: 1, alt: '', medidas: '56px' })}</button></li>`).join('') : ''; d.showModal(); $('.ce', d).focus({ preventScroll: true }); cambia(k, desde); } };
  }
}
