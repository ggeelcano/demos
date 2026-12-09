// Harizki · portada: carrusel, menú, galería de trabajos, Instagram y formulario
(() => {
  const WA = '34637436500';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* Menú del móvil */
  const menu = $('#menu'), ham = $('#hamburguesa');
  ham.addEventListener('click', () => { const a = menu.classList.toggle('abierto'); ham.setAttribute('aria-expanded', a); });
  $$('#menu a').forEach(a => a.addEventListener('click', () => { menu.classList.remove('abierto'); ham.setAttribute('aria-expanded', false); }));

  /* Carrusel */
  const diapos = $$('#carrusel .diapo'), puntos = $('#carrusel .puntos');
  let actual = 0, temporizador;
  diapos.forEach((_, i) => { const b = document.createElement('button'); b.setAttribute('aria-label', 'Ir a la foto ' + (i + 1)); b.addEventListener('click', () => ir(i, true)); puntos.appendChild(b); });
  function ir(i, manual) {
    diapos[actual].classList.remove('activa'); puntos.children[actual].classList.remove('activo');
    actual = (i + diapos.length) % diapos.length;
    diapos[actual].classList.add('activa'); puntos.children[actual].classList.add('activo');
    diapos[actual].querySelectorAll('img').forEach(im => im.loading = 'eager');
    if (manual) reiniciar();
  }
  function reiniciar() { clearInterval(temporizador); if (!matchMedia('(prefers-reduced-motion: reduce)').matches) temporizador = setInterval(() => ir(actual + 1), 6500); }
  $('#carrusel .ant').addEventListener('click', () => ir(actual - 1, true));
  $('#carrusel .sig').addEventListener('click', () => ir(actual + 1, true));
  let x0 = null;
  $('#carrusel').addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
  $('#carrusel').addEventListener('touchend', e => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 45) ir(actual + (dx < 0 ? 1 : -1), true); x0 = null; });
  puntos.children[0].classList.add('activo'); reiniciar();

  /* Publicaciones de Instagram (@harizkimuebles) */
  const POSTS = [
    { c: 'Dghi5n8DunV', f: '4 de diciembre de 2026', t: 'Acabando proyectos', i: ['gris-1', 'gris-2', 'gris-3', 'gris-isla'] },
    { c: 'Dgf7oDVkZQr', f: '3 de diciembre de 2026', t: 'Gabonak hasten dira. El escaparate de la tienda ya está de Navidad.', i: ['tienda', 'tienda-2'] },
    { c: 'Df2sW9yDjjO', f: '17 de noviembre de 2026', t: 'Gran equipo para poder instalar esta pieza de grandes dimensiones. @marmolesyencimeras_roma', i: ['obra-1', 'obra-2'] },
    { c: 'DblQ9isjBas', f: '3 de agosto de 2026', t: 'Acabando otro proyecto. Falta poco para vacaciones. #cocinas #cocinasybaños #antzuola', i: ['agosto-1', 'agosto-2', 'agosto-3'] },
    { c: 'DbX2VOkDqAO', f: '29 de julio de 2026', t: 'Acabando trabajos, un proyecto de @mariajakaestudio', i: ['jaka-1', 'jaka-2'] },
    { c: 'DbENNCVjgVK', f: '21 de julio de 2026', t: 'Muebles en lacado y madera de roble con encimera y toda la pared forrada de porcelánico. #antzuola #cocinas', i: ['verde-4', 'verde-1', 'verde-2', 'verde-3'] },
    { c: 'Da5vy0fDXeB', f: '17 de julio de 2026', t: 'Acabamos el último proyecto para @nai_arkitektura_barnediseinua', i: ['nai-1', 'nai-2'] },
    { c: 'Da2trZ_jO5S', f: '16 de julio de 2026', t: 'Mes de JULIO montajes montajes y más montajes', i: ['julio-1', 'julio-2', 'julio-3', 'julio-4'] },
    { c: 'DakGWGKDpSD', f: '9 de julio de 2026', t: 'Colocación de la encimera de Solid con doble lavabo', i: ['bano-1', 'bano-2'] },
    { c: 'DZu_1GoDIMx', f: '18 de junio de 2026', t: 'Acabando el último trabajo para @arira.arkitektura', i: ['blanca-1', 'blanca-2', 'blanca-3'] },
  ];
  const corto = f => f.replace(/ de 2026$/, '');
  const icoVarias = '<svg class="varias" viewBox="0 0 24 24"><path d="M19 2H8a3 3 0 0 0-3 3v1H5a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3v-1a3 3 0 0 0 3-3V5a3 3 0 0 0-2-3zm-3 17a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1z"/></svg>';
  $('#feed').innerHTML = POSTS.map((p, k) => `<button class="post" data-k="${k}" aria-label="Publicación del ${p.f}"><img src="img/${p.i[0]}-s.webp" alt="${p.t.replace(/"/g, '')}" loading="lazy">${p.i.length > 1 ? icoVarias : ''}<span class="capa"><time>${corto(p.f)}</time><span>${p.t}</span></span></button>`).join('');

  /* Galería de trabajos */
  const FOTOS = [
    ['verde-4', 'cocina', 'Cocina lacada en verde y roble'], ['gris-isla', 'cocina', 'Barra de roble con taburetes'], ['blanca-1', 'cocina', 'Cocina blanca con estantes de roble'],
    ['bano-2', 'bano', 'Baño con encimera de Solid y doble lavabo'], ['verde-1', 'cocina', 'Cocina en L verde y roble'], ['agosto-2', 'cocina', 'Cocina gris con columnas y cerramiento de vidrio'],
    ['julio-2', 'encimera', 'Pared y encimera de porcelánico veteado'], ['jaka-1', 'cocina', 'Cocina blanca con columna de horno'], ['gris-1', 'cocina', 'Cocina gris claro sin tiradores'],
    ['nai-2', 'cocina', 'Cocina con isla y taburetes'], ['blanca-3', 'cocina', 'Huecos de roble iluminados'], ['agosto-1', 'cocina', 'Cocina en U con hueco de roble'],
    ['julio-3', 'encimera', 'Encimera de porcelánico con placa'], ['verde-2', 'cocina', 'Campana forrada de roble'], ['bano-1', 'bano', 'Mueble de baño suspendido'],
    ['gris-3', 'cocina', 'Cocina gris con columnas'], ['jaka-2', 'cocina', 'Estante de roble y papel pintado'], ['blanca-2', 'cocina', 'Columna con horno y micro'],
    ['agosto-3', 'cocina', 'Cocina abierta al salón con vidrio'], ['verde-3', 'cocina', 'Fregadero bajo encimera y grifo cobre'], ['nai-1', 'cocina', 'Cocina blanca con papel pintado'],
    ['gris-2', 'cocina', 'Cocina gris con barra'], ['julio-4', 'cocina', 'Columnas blancas a medida'], ['julio-1', 'encimera', 'Campana de roble y porcelánico'],
    ['obra-1', 'obra', 'Encimera recién colocada'], ['medicion', 'obra', 'Medición de encimera y frente'], ['obra-2', 'obra', 'Península en obra'],
  ];
  $('#galeria').innerHTML = FOTOS.map(([id, cat, alt], k) => `<button data-cat="${cat}" data-g="${k}" aria-label="${alt}"><img src="img/${id}-s.webp" alt="${alt}" width="600" height="800" loading="lazy"></button>`).join('');
  const INICIAL = 12; let todos = false;
  function filtrar(f) {
    $$('#filtros button').forEach(b => b.classList.toggle('activo', b.dataset.f === f));
    let n = 0;
    $$('#galeria button').forEach(b => { const entra = f === 'todo' || b.dataset.cat === f; b.hidden = !entra || (!todos && f === 'todo' && n >= INICIAL); if (entra) n++; });
    $('#mas-trabajos').parentNode.hidden = todos || f !== 'todo';
  }
  $('#mas-trabajos').textContent = 'Ver todos los trabajos (' + FOTOS.length + ')';
  $('#mas-trabajos').addEventListener('click', () => { todos = true; filtrar('todo'); });
  filtrar('todo');
  $$('#filtros button').forEach(b => b.addEventListener('click', () => filtrar(b.dataset.f)));
  $$('.categoria').forEach(a => a.addEventListener('click', () => filtrar(a.dataset.filtro)));

  /* Visor de fotos */
  const visor = $('#visor'), vImg = $('.foto img', visor), vInfo = $('.info', visor), vCont = $('.contador', visor);
  let lista = [], pos = 0, ultimoFoco = null, infoDe = () => '';
  const enlaces = t => t.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]))
    .replace(/@([\w.]+[\w])/g, '<a href="https://www.instagram.com/$1/" target="_blank" rel="noopener">@$1</a>')
    .replace(/#(\p{L}+)/gu, '<a href="https://www.instagram.com/explore/tags/$1/" target="_blank" rel="noopener">#$1</a>');
  function abrir(fotos, i, info) {
    lista = fotos; pos = i; ultimoFoco = document.activeElement;
    infoDe = typeof info === 'function' ? info : () => info; mostrar();
    visor.classList.add('abierto'); document.body.style.overflow = 'hidden';
    $('.cerrar', visor).focus();
  }
  function mostrar() {
    vImg.src = 'img/' + lista[pos] + '.webp';
    vInfo.innerHTML = infoDe(pos);
    $('.nav.ant', visor).hidden = $('.nav.sig', visor).hidden = lista.length < 2;
    vCont.textContent = lista.length > 1 ? (pos + 1) + ' / ' + lista.length : '';
  }
  function cerrar() { visor.classList.remove('abierto'); document.body.style.overflow = ''; vImg.removeAttribute('src'); if (ultimoFoco) ultimoFoco.focus(); }
  $('.nav.ant', visor).addEventListener('click', () => { pos = (pos - 1 + lista.length) % lista.length; mostrar(); });
  $('.nav.sig', visor).addEventListener('click', () => { pos = (pos + 1) % lista.length; mostrar(); });
  $('.cerrar', visor).addEventListener('click', cerrar);
  visor.addEventListener('click', e => { if (e.target === visor || e.target.classList.contains('foto')) cerrar(); });
  document.addEventListener('keydown', e => {
    if (!visor.classList.contains('abierto')) return;
    if (e.key === 'Escape') cerrar();
    if (e.key === 'ArrowLeft') $('.nav.ant', visor).click();
    if (e.key === 'ArrowRight') $('.nav.sig', visor).click();
  });
  let vx = null;
  visor.addEventListener('touchstart', e => { vx = e.touches[0].clientX; }, { passive: true });
  visor.addEventListener('touchend', e => { if (vx === null || lista.length < 2) return; const dx = e.changedTouches[0].clientX - vx; if (Math.abs(dx) > 45) $(dx < 0 ? '.nav.sig' : '.nav.ant', visor).click(); vx = null; });

  $$('#feed .post').forEach(b => b.addEventListener('click', () => {
    const p = POSTS[b.dataset.k];
    abrir(p.i, 0, `<div class="quien"><img src="img/avatar.webp" alt="">harizkimuebles</div><time>${p.f}</time><p class="texto">${enlaces(p.t)}</p><a class="boton claro" href="https://www.instagram.com/p/${p.c}/" target="_blank" rel="noopener">Ver en Instagram</a><p class="cuenta">Fotos de Instagram de @harizkimuebles</p>`);
  }));
  $$('#galeria button').forEach(b => b.addEventListener('click', () => {
    const vis = $$('#galeria button').filter(x => !x.hidden);
    const ids = vis.map(x => FOTOS[x.dataset.g][0]);
    const k = vis.indexOf(b);
    const pies = vis.map(x => FOTOS[x.dataset.g][2]);
    abrir(ids, k, n => `<p class="texto"><b>${pies[n]}</b></p><p class="cuenta">¿Quieres una parecida? Pruébala en el diseñador 3D o escríbenos.</p><a class="boton roble" href="cocina-3d.html">Diseñar en 3D</a><a class="boton claro" href="https://wa.me/${WA}?text=${encodeURIComponent('Hola Alicia, he visto vuestros trabajos en la web y me gustaría pedir cita.')}" target="_blank" rel="noopener">Pedir cita por WhatsApp</a>`);
  }));

  /* Formulario → WhatsApp */
  $('#formulario').addEventListener('submit', e => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.target));
    const txt = `Hola Alicia, soy ${d.nombre.trim()}${d.pueblo.trim() ? ' (' + d.pueblo.trim() + ')' : ''}.\nNecesito: ${d.tipo}.\n${d.msg.trim() ? d.msg.trim() + '\n' : ''}Mi teléfono: ${d.tel.trim()}`;
    window.open(`https://wa.me/${WA}?text=${encodeURIComponent(txt)}`, '_blank', 'noopener');
  });
})();
