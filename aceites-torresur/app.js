/* Muestra Aceites Torresur: tienda, pedido automático, panel de la almazara y asistente */
(function () {
  'use strict';
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const eur = n => n.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const guardar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const leer = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } };

  // ---------- Productos (los de torrebujalance.com, con su precio de hoy) ----------
  const P = [
    { id: 'n250', cos: 'n', img: 'p-250.jpg', tam: '250 ml', env: 'Caja de 6 botellas de cristal de 250 ml', l: 1.5, pr: 19 },
    { id: 'n500c', cos: 'n', img: 'p-500-clara.jpg', tam: '500 ml, botella transparente', env: 'Caja de 6 botellas de cristal de 500 ml', l: 3, pr: 39 },
    { id: 'n500n', cos: 'n', img: 'p-500-negra.jpg', tam: '500 ml, botella negra', env: 'Caja de 6 botellas de cristal negro de 500 ml', l: 3, pr: 39 },
    { id: 'n750', cos: 'n', img: 'p-750.jpg', tam: '750 ml', env: 'Caja de 12 botellas de cristal de 750 ml', l: 9, pr: 79 },
    { id: 'n1l', cos: 'n', img: 'p-1l.jpg', tam: '1 litro', env: 'Caja de 9 botellas PET de 1 litro', l: 9, pr: 54 },
    { id: 'n2l', cos: 'n', img: 'p-2l.jpg', tam: '2 litros', env: 'Caja de 4 garrafas PET de 2 litros', l: 8, pr: 48 },
    { id: 'n5l', cos: 'n', img: 'p-5l.jpg', tam: '5 litros', env: 'Caja de 3 garrafas PET de 5 litros', l: 15, pr: 90 },
    { id: 'v250', cos: 'v', img: 'p-250.jpg', tam: '250 ml', env: 'Caja de 6 botellas de cristal de 250 ml', l: 1.5, pr: 18 },
    { id: 'v500c', cos: 'v', img: 'p-500-clara.jpg', tam: '500 ml, botella transparente', env: 'Caja de 6 botellas de cristal de 500 ml', l: 3, pr: 33 },
    { id: 'v500n', cos: 'v', img: 'p-500-negra.jpg', tam: '500 ml, botella negra', env: 'Caja de 6 botellas de cristal negro de 500 ml', l: 3, pr: 33 },
    { id: 'v750', cos: 'v', img: 'p-750.jpg', tam: '750 ml', env: 'Caja de 12 botellas de cristal de 750 ml', l: 9, pr: 84 },
    { id: 'v1l', cos: 'v', img: 'p-1l.jpg', tam: '1 litro', env: 'Caja de 9 botellas PET de 1 litro', l: 9, pr: 45 },
    { id: 'v2l', cos: 'v', img: 'p-2l.jpg', tam: '2 litros', env: 'Caja de 4 garrafas PET de 2 litros', l: 8, pr: 40 },
    { id: 'v5l', cos: 'v', img: 'p-5l.jpg', tam: '5 litros', env: 'Caja de 3 garrafas PET de 5 litros', l: 15, pr: 75 },
  ];
  P.forEach(p => { p.nom = 'Picual ' + (p.cos === 'n' ? 'sin filtrar' : 'filtrado') + ' ' + p.tam; p.camp = p.cos === 'n' ? 'Campaña 2026/27' : 'Campaña 2025/26'; });
  P.forEach(p => { p.uds = +p.env.match(/\d+/)[0]; p.vidrio = /cristal negro/.test(p.env) ? 'Cristal negro' : /cristal/.test(p.env) ? 'Cristal' : 'PET'; });
  const prod = id => P.find(p => p.id === id);
  const NOTA = {
    n: 'Aceite de esta campaña, embotellado sin filtrar: más turbio y con más cuerpo. Mejor gastarlo en los primeros meses.',
    v: 'Aceite de la campaña anterior, filtrado: más limpio y aguanta más tiempo.',
  };

  // ---------- Fechas ----------
  const HOY = new Date();
  const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const masDias = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const fechaLarga = d => DIAS[d.getDay()] + ' ' + d.getDate() + ' de ' + MESES[d.getMonth()];
  const fechaCorta = d => d.getDate() + '/' + (d.getMonth() + 1);
  const invierno = HOY.getMonth() >= 9 || HOY.getMonth() <= 2;
  const HORARIO = invierno ? 'de 8:30 a 14:00 y de 15:30 a 18:00' : 'de 7:30 a 14:30';

  // ---------- Pedidos ----------
  const EJEMPLO = [
    { n: 1052, nom: 'Javier Moreno Gil', ciudad: 'Valencia', cp: '46010', lineas: [['n5l', 1]], estado: 'prep', hace: 0, hora: '08:12' },
    { n: 1051, nom: 'Ana Belén Etxeberria', ciudad: 'Bilbao', cp: '48007', lineas: [['n500n', 2]], estado: 'prep', hace: 0, hora: '01:47' },
    { n: 1050, nom: 'Marta Gil Sanz', ciudad: 'Zaragoza', cp: '50004', lineas: [['n750', 1]], estado: 'cam', hace: 1, hora: '17:30' },
    { n: 1049, nom: 'Luis Navarro Ortega', ciudad: 'Getafe', cp: '28901', lineas: [['v1l', 1], ['n250', 1]], estado: 'cam', hace: 1, hora: '10:05' },
    { n: 1048, nom: 'Elena Castro Vidal', ciudad: 'Barcelona', cp: '08013', lineas: [['n2l', 1]], estado: 'ent', hace: 3, hora: '12:40' },
    { n: 1047, nom: 'Rosa Jiménez Prieto', ciudad: 'Sevilla', cp: '41005', lineas: [['v250', 2]], estado: 'ent', hace: 4, hora: '20:18' },
  ];
  const ESTADO_PASO = ['prep', 'cam', 'ent'];
  const misPedidos = () => leer('tsr-pedidos', []);
  const total = lineas => lineas.reduce((s, [id, q]) => s + prod(id).pr * q, 0);
  const cajas = lineas => lineas.reduce((s, [, q]) => s + q, 0);
  const seguimiento = n => '0828 ' + String(n).padStart(4, '0') + ' ' + String((n * 7919) % 10000).padStart(4, '0');
  const PEDIDO_MUESTRA = { n: 1053, nom: 'Carmen Ruiz López', email: 'carmen.ruiz@ejemplo.es', dir: 'Calle de Alcalá 120, 3.º B', cp: '28009', ciudad: 'Madrid', lineas: [['n500n', 1]], pago: 'Tarjeta', factura: false, paso: 0, fecha: HOY.toISOString(), muestra: true };
  function todosPedidos() {
    const mios = misPedidos().map(p => ({ ...p, estado: ESTADO_PASO[p.paso], mio: true, fechaD: new Date(p.fecha) }));
    const ej = EJEMPLO.map(p => ({ ...p, fechaD: masDias(HOY, -p.hace) }));
    return [...mios.reverse(), ...ej];
  }

  // ---------- Cesta ----------
  let cesta = leer('tsr-cesta', {});
  const lineasCesta = () => Object.entries(cesta).filter(([id, q]) => q > 0 && prod(id));
  function pintarCesta() {
    const ls = lineasCesta();
    $('#nCesta').textContent = ls.reduce((s, [, q]) => s + q, 0);
    if (!ls.length) {
      $('#lineasCesta').innerHTML = '<p class="vacia">Tu carrito está vacío.</p>';
      $('#pieCesta').innerHTML = '<a class="btn btn--ancho" href="#/" data-cerrar>Ver productos</a>';
      return;
    }
    $('#lineasCesta').innerHTML = ls.map(([id, q]) => { const p = prod(id); return `
      <div class="linea"><img src="img/${p.img}" alt="" width="64" height="64">
        <div><h3>${esc(p.nom)}</h3><small class="gris">${esc(p.env)} · ${p.camp}</small><br>
          <span class="cant"><button data-menos="${id}" aria-label="Quitar una caja">−</button><span>${q}</span><button data-mas="${id}" aria-label="Añadir una caja">+</button></span></div>
        <span class="linea__p">${eur(p.pr * q)}</span></div>`; }).join('');
    const t = total(ls);
    $('#pieCesta').innerHTML = `<p class="suma"><span>Subtotal</span><span>${eur(t)}</span></p>
      <p class="suma"><span>Envío</span><span>Gratis</span></p>
      <p class="suma suma--total"><span>Total</span><span>${eur(t)}</span></p>
      <a class="btn btn--verde btn--ancho" href="#/caja" data-cerrar>Finalizar compra</a>`;
  }
  function cambiar(id, d) { cesta[id] = Math.max(0, (cesta[id] || 0) + d); if (!cesta[id]) delete cesta[id]; guardar('tsr-cesta', cesta); pintarCesta(); }
  function abrirCesta() { $('#cesta').classList.add('abierta'); $('#cesta').setAttribute('aria-hidden', 'false'); $('#velo').hidden = false; setTimeout(() => $('#cerrarCesta').focus(), 50); }
  function cerrarCesta() { $('#cesta').classList.remove('abierta'); $('#cesta').setAttribute('aria-hidden', 'true'); $('#velo').hidden = true; }
  $('#abrirCesta').onclick = abrirCesta;
  $('#cerrarCesta').onclick = cerrarCesta;
  $('#velo').onclick = () => { cerrarCesta(); };
  $('#cesta').addEventListener('click', e => {
    const m = e.target.closest('[data-mas]'), n = e.target.closest('[data-menos]');
    if (m) cambiar(m.dataset.mas, 1);
    if (n) cambiar(n.dataset.menos, -1);
    if (e.target.closest('[data-cerrar]')) cerrarCesta();
  });

  // ---------- Tienda ----------
  let cos = 'n';
  function pintarTienda() {
    $$('.pestanas button').forEach(b => b.setAttribute('aria-selected', String(b.dataset.cos === cos)));
    $('#notaCos').textContent = NOTA[cos];
    $('#rejilla').innerHTML = P.filter(p => p.cos === cos).map(tarjeta).join('');
  }
  function tarjeta(p) {
    return `
      <article class="prod">
        <a href="#/producto/${p.id}">
          <img src="img/${p.img}" alt="${esc(p.env)}, aceite de oliva virgen extra picual" width="600" height="600" loading="lazy">
          <h3>${esc(p.nom)}</h3>
        </a>
        <p class="prod__env">${esc(p.env)}</p>
        <p class="prod__precio">${eur(p.pr)}</p>
        <p class="prod__unidad">${eur(p.pr / p.l)} el litro</p>
        <button class="btn" data-add="${p.id}">Añadir al carrito</button>
      </article>`;
  }
  $$('.pestanas button').forEach(b => b.onclick = () => { cos = b.dataset.cos; pintarTienda(); });
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-add]'); if (!b) return;
    cambiar(b.dataset.add, 1);
    b.textContent = 'Añadido'; b.classList.add('hecho');
    setTimeout(() => { b.textContent = 'Añadir al carrito'; b.classList.remove('hecho'); }, 1400);
    abrirCesta();
  });

  // ---------- Ficha de producto ----------
  let visor = null, cantFicha = 1;
  function quitarVisor() { if (visor) { visor.parar(); visor = null; } }
  function pintarFicha(id) {
    quitarVisor();
    const p = prod(id);
    if (!p) { location.hash = '#/'; return; }
    cantFicha = 1;
    const tipo = p.cos === 'n' ? 'Sin filtrar' : 'Filtrado';
    const en3d = p.img === 'p-500-negra.jpg';
    const otras = P.filter(x => x.cos === p.cos && x.id !== p.id).slice(0, 4);
    $('#ficha').innerHTML = `
      <nav class="migas" aria-label="Estás en"><a href="#/">Inicio</a> / <a href="#/" data-ir="productos">Tienda</a> / <span>${esc(p.nom)}</span></nav>
      <div class="ficha__cols">
        <div class="ficha__foto">
          <img src="img/${p.img}" alt="${esc(p.env)}, aceite de oliva virgen extra picual" width="600" height="600">
          ${en3d ? '<canvas class="ficha__3d" id="ficha3d" role="img" aria-label="Botella de 500 ml en 3D. Se puede girar arrastrando." hidden></canvas><div class="ficha__ver" id="fichaVer" hidden><button type="button" data-ver="3d" aria-pressed="true">Ver en 3D</button><button type="button" data-ver="foto" aria-pressed="false">Foto</button></div>' : ''}
        </div>
        <div class="ficha__info">
          <h1>${esc(p.nom)}</h1>
          <p class="ficha__env">${esc(p.env)} · ${p.camp}</p>
          <p class="ficha__precio">${eur(p.pr)}<small>IVA incluido · ${eur(p.pr / p.l)} el litro</small></p>
          <p class="ficha__envio">Envío gratis. Entrega en 24-72 h en península.</p>
          <div class="ficha__compra">
            <div class="cant" aria-label="Cantidad de cajas"><button type="button" data-cf="-1" aria-label="Quitar una caja">−</button><span id="cantFicha">1</span><button type="button" data-cf="1" aria-label="Añadir una caja">+</button></div>
            <button class="btn btn--verde" type="button" id="addFicha" data-id="${p.id}">Añadir al carrito</button>
          </div>
          <p class="ficha__desc">Aceite de oliva virgen extra de la variedad picual, ${tipo.toLowerCase()}, de la ${p.camp.toLowerCase()}. ${esc(p.env)}${p.vidrio === 'PET' ? '' : ', con tapón irrellenable'}. ${NOTA[p.cos]}</p>
          <dl class="ficha__datos">
            <dt>Variedad</dt><dd>Picual</dd>
            <dt>Tipo</dt><dd>${tipo}</dd>
            <dt>Campaña</dt><dd>${p.camp.replace('Campaña ', '')}</dd>
            <dt>Envase</dt><dd>${p.vidrio}</dd>
            <dt>La caja trae</dt><dd>${p.uds} unidades, ${String(p.l).replace('.', ',')} litros en total</dd>
            <dt>Origen</dt><dd>Bujalance (Córdoba)</dd>
          </dl>
        </div>
      </div>
      <section class="ficha__mas" aria-labelledby="t-mas">
        <h2 id="t-mas">Otras cajas de la ${p.camp.toLowerCase()}</h2>
        <div class="rejilla">${otras.map(tarjeta).join('')}</div>
      </section>`;
    if (en3d) {
      const monta = () => {
        const c = document.getElementById('ficha3d'); if (!c || visor || !window.tsrBotella) return;
        c.hidden = false; visor = window.tsrBotella.montar(c);
        if (visor) $('#fichaVer').hidden = false; else c.hidden = true;
      };
      if (window.tsrBotella) monta(); else window.addEventListener('tsr-botella-lista', monta, { once: true });
    }
  }
  $('#ficha').addEventListener('click', e => {
    const cf = e.target.closest('[data-cf]');
    if (cf) { cantFicha = Math.max(1, Math.min(20, cantFicha + +cf.dataset.cf)); $('#cantFicha').textContent = cantFicha; return; }
    const add = e.target.closest('#addFicha');
    if (add) { cambiar(add.dataset.id, cantFicha); add.textContent = 'Añadido'; setTimeout(() => { add.textContent = 'Añadir al carrito'; }, 1400); abrirCesta(); return; }
    const ver = e.target.closest('[data-ver]');
    if (ver) { const es3d = ver.dataset.ver === '3d'; $('#ficha3d').hidden = !es3d; $$('#fichaVer button').forEach(b => b.setAttribute('aria-pressed', String(b === ver))); }
  });

  // ---------- Mi cuenta ----------
  function pintarCuenta() {
    const mios = misPedidos().slice().reverse();
    if (!mios.length) { $('#cuenta').innerHTML = '<div class="cuenta__vacia"><p>Todavía no has hecho ningún pedido de prueba.</p><a class="btn btn--verde" href="#/" data-ir="productos">Ir a la tienda</a></div>'; return; }
    const u = mios[0];
    $('#cuenta').innerHTML = `
      <div class="caja-panel"><h2>Mis pedidos</h2>
        <div class="tabla-env"><table class="tabla"><thead><tr><th scope="col">Pedido</th><th scope="col">Fecha</th><th scope="col">Cajas</th><th scope="col">Total</th><th scope="col">Estado</th><th scope="col"></th></tr></thead><tbody>
        ${mios.map(p => { const e = EST_TXT[ESTADO_PASO[p.paso || 0]]; return `<tr><td data-l="Pedido"><strong>${p.n}</strong></td><td data-l="Fecha">${fechaCorta(new Date(p.fecha))}</td><td data-l="Cajas">${cajas(p.lineas)}</td><td data-l="Total">${eur(total(p.lineas))}</td><td data-l="Estado"><span class="est ${e[1]}">${e[0]}</span>${p.paso ? `<br><small class="gris">${seguimiento(p.n)}</small>` : ''}</td><td data-l="Detalle"><a href="#/pedido/${p.n}">Ver el pedido</a></td></tr>`; }).join('')}
        </tbody></table></div>
      </div>
      <div class="caja-panel"><h2>Mis datos</h2><p class="cuenta__datos">${esc(u.nom)}<br>${esc(u.dir)}<br>${esc(u.cp)} ${esc(u.ciudad)}<br>${esc(u.email)}${u.tel ? ' · ' + esc(u.tel) : ''}</p></div>`;
  }

  // ---------- Contacto ----------
  $('#verMapa').onclick = () => { $('#mapa').innerHTML = '<iframe title="Mapa de Aceites Torresur en Bujalance" loading="lazy" referrerpolicy="no-referrer" src="https://www.google.com/maps?q=Aceites+Torresur,+Bujalance,+C%C3%B3rdoba&output=embed"></iframe>'; };
  $('#formContacto').onsubmit = e => {
    e.preventDefault();
    const f = e.target;
    for (const el of f.querySelectorAll('[required]')) if (!el.value.trim()) { el.focus(); return; }
    const l = leer('tsr-consultas', []);
    l.push({ cuando: 'Ahora mismo', tipo: 'Formulario de contacto', txt: `«${f.mensaje.value.trim()}» De ${f.nombre.value.trim()}. Contacto: ${f.contacto.value.trim()}.`, de: 'Formulario de la web (desde esta muestra)' });
    guardar('tsr-consultas', l);
    f.innerHTML = '<h2>Mensaje recibido</h2><p>Gracias. Te contestamos en horario de almazara.</p><p class="contacto__nota">En la web real, a la almazara le llega resumido como consulta. En la muestra puedes verlo en <a href="#/panel">«3. Vuestro panel»</a>.</p>';
  };

  // ---------- Caja ----------
  function pintarCaja() {
    const ls = lineasCesta();
    if (!ls.length) { cesta = { n500n: 1 }; guardar('tsr-cesta', cesta); pintarCesta(); return pintarCaja(); }
    const t = total(lineasCesta());
    $('#resumenCaja').innerHTML = `<table class="c-tabla">${lineasCesta().map(([id, q]) => `<tr><td>${q} × ${esc(prod(id).nom)}<br><small class="gris">${esc(prod(id).env)}</small></td><td>${eur(prod(id).pr * q)}</td></tr>`).join('')}
      <tr><td>Envío</td><td>Gratis</td></tr><tr class="tot"><td>Total</td><td>${eur(t)}</td></tr></table>`;
    $('#btnPagar').textContent = 'Pagar ' + eur(t);
  }
  $('#fFactura').onchange = e => { $('#campoCif').hidden = !e.target.checked; };
  $('#formCaja').onsubmit = e => {
    e.preventDefault();
    const f = e.target;
    for (const el of f.querySelectorAll('[required]')) if (!el.value.trim()) { el.focus(); return; }
    const mios = misPedidos();
    const n = Math.max(1052, ...mios.map(p => p.n)) + 1;
    const ped = {
      n, nom: f.nombre.value.trim(), email: f.email.value.trim(), tel: f.tel.value.trim(), dir: f.dir.value.trim(), cp: f.cp.value.trim(), ciudad: f.ciudad.value.trim(),
      lineas: lineasCesta(), pago: f.pago.value, factura: $('#fFactura').checked, cif: f.cif.value.trim(), paso: 0, fecha: new Date().toISOString(),
    };
    mios.push(ped); guardar('tsr-pedidos', mios);
    cesta = {}; guardar('tsr-cesta', cesta); pintarCesta();
    location.hash = '#/pedido/' + n;
  };

  // ---------- Pedido: correos y almazara ----------
  let pedActual = null, paso = 0;
  const nombrePila = nom => nom.split(' ')[0];
  function tablaLineas(p) {
    return `<table class="c-tabla">${p.lineas.map(([id, q]) => `<tr><td>${q} × ${esc(prod(id).nom)}<br><small class="gris">${esc(prod(id).env)} · ${prod(id).camp}</small></td><td>${eur(prod(id).pr * q)}</td></tr>`).join('')}
      <tr><td>Envío</td><td>Gratis</td></tr><tr class="tot"><td>Total pagado</td><td>${eur(total(p.lineas))}</td></tr></table>`;
  }
  function correo(p, i) {
    const nom = esc(nombrePila(p.nom));
    const asunto = [`Hemos recibido tu pedido nº ${p.n}`, `Tu pedido nº ${p.n} va en camino`, `Tu pedido nº ${p.n} se ha entregado`][i];
    const cuando = ['ahora mismo', 'al día siguiente, cuando la agencia recoge la caja', 'cuando la agencia lo entrega'][i];
    let cuerpo = '';
    if (i === 0) cuerpo = `<h3>Gracias por tu pedido</h3>
      <p>Hola ${nom}: hemos recibido tu pedido y ya lo estamos preparando en la almazara.${p.pago === 'Transferencia' ? ' Te enviamos aparte los datos para la transferencia; en cuanto llegue, sale el pedido.' : ''}</p>
      ${tablaLineas(p)}
      ${p.factura ? `<p class="c-adj">📎 Factura-${p.n}.pdf</p>` : ''}
      <p><strong>Envío a:</strong> ${esc(p.nom)}, ${esc(p.dir)}, ${esc(p.cp)} ${esc(p.ciudad)}</p>
      <p>Te avisaremos cuando salga, con el enlace para seguirlo. Llega en 24-72 horas laborables.</p>`;
    if (i === 1) cuerpo = `<h3>Tu aceite va en camino</h3>
      <p>Hola ${nom}: tu pedido ha salido hoy de la almazara de Bujalance y lo tendrás en 24-72 horas laborables.</p>
      <p class="c-seg">Número de seguimiento: <strong>${seguimiento(p.n)}</strong></p>
      <a class="c-btn" href="#/pedido/${p.n}" onclick="return false">Seguir mi pedido</a>
      <p>Van ${cajas(p.lineas)} ${cajas(p.lineas) === 1 ? 'caja' : 'cajas'} a nombre de ${esc(p.nom)}, ${esc(p.dir)}, ${esc(p.ciudad)}.</p>`;
    if (i === 2) cuerpo = `<h3>Tu pedido ya está en casa</h3>
      <p>Hola ${nom}: la agencia nos confirma que tu pedido nº ${p.n} se ha entregado.</p>
      <p>¿Ha llegado todo bien? Si alguna botella ha sufrido en el viaje, contesta a este correo con una foto y lo solucionamos.</p>
      <p class="estrellas" aria-hidden="true">★★★★★</p>
      <p style="text-align:center">Cuando lo pruebes, nos ayudaría mucho que nos contaras qué te ha parecido.</p>
      <a class="c-btn" href="#/" onclick="return false">Dejar mi opinión</a>`;
    return `<div class="correo">
      <div class="correo__cab"><p><strong>De:</strong> Aceites Torresur &lt;pedidos@torrebujalance.com&gt;</p><p><strong>Para:</strong> ${esc(p.email)}</p><p class="correo__asunto">${asunto}</p><p>Se envía solo, ${cuando}.</p></div>
      <div class="correo__cuerpo"><img class="correo__logo" src="img/logo.jpg" alt="Aceites Torresur, S.L." width="640" height="260">${cuerpo}
        <p class="c-pie">Aceites Torresur, S.L. · Ctra. A-306 km 14,340 · 14650 Bujalance (Córdoba)<br>957 171 220 · 608 400 166</p></div></div>`;
  }
  const item = (ic, t, sub, vos, extra = '') => `<div class="alm__item${vos ? ' alm__item--vos' : ''}"><span class="alm__ic" aria-hidden="true">${ic}</span><div><p>${t}</p>${sub ? `<small>${sub}</small>` : ''}${extra}</div></div>`;
  function almazara(p, i) {
    const resumen = p.lineas.map(([id, q]) => `${q} × ${prod(id).nom} (${prod(id).env.toLowerCase()})`).join(', ');
    if (i === 0) return `<div class="alm">
      ${item('1', 'Os llega un aviso al móvil', '', false, `<div class="movil-aviso"><b>Tienda Torresur · ahora</b>Nuevo pedido ${p.n} · ${eur(total(p.lineas))}<br>${esc(resumen)}<br>Para ${esc(p.ciudad)}</div>`)}
      ${item('2', 'El pedido entra en el panel con la etiqueta de la agencia ya hecha', 'No hay que copiar direcciones ni entrar en la web de la agencia.', false, `<div class="alm__acc"><button class="btn" data-etq="${p.n}">Ver la etiqueta</button><a class="btn" href="#/panel">Ver el panel</a></div>`)}
      ${p.factura ? item('3', 'La factura se hace sola con su CIF y va adjunta al correo', '', false) : ''}
      ${item('✋', 'Lo único que hacéis: preparar la caja y pegar la etiqueta', 'La agencia pasa a recogerla como siempre.', true)}
    </div>`;
    if (i === 1) return `<div class="alm">
      ${item('1', 'La agencia escanea la etiqueta al recoger la caja', 'En ese momento sale solo el correo al cliente con el seguimiento.', false)}
      ${item('2', 'El pedido pasa a «En camino» en el panel', '', false)}
      ${item('3', 'Si el cliente pregunta dónde está su pedido, se lo contesta el asistente', 'Con el número de seguimiento, también de noche o en domingo.', false)}
      ${item('✋', 'Vosotros: nada', '', true)}
    </div>`;
    return `<div class="alm">
      ${item('1', 'La agencia marca la entrega y el pedido se cierra solo', '', false)}
      ${item('2', 'Al cliente le llega el correo de entrega y, días después, se le pide su opinión', '', false)}
      ${item('3', 'Si contesta con un problema, os llega resumido como consulta', 'Por ejemplo: «Pedido 1047: una botella llegó rajada, adjunta foto».', false)}
      ${item('✋', 'Vosotros: nada, salvo que haya una incidencia', '', true)}
    </div>`;
  }
  function pintarPedido(n) {
    const mios = misPedidos();
    pedActual = (n && mios.find(p => p.n === +n)) || mios[mios.length - 1] || PEDIDO_MUESTRA;
    paso = pedActual.paso || 0;
    $('#pedTitulo').textContent = (pedActual.muestra ? 'Pedido de ejemplo nº ' : 'Pedido nº ') + pedActual.n + ' · ' + eur(total(pedActual.lineas));
    $('#tCliente').textContent = 'Lo que recibe ' + nombrePila(pedActual.nom) + ' en su correo';
    pintarPaso();
  }
  function pintarPaso() {
    $$('#pasos button').forEach(b => { const k = +b.dataset.paso; b.classList.toggle('activo', k === paso); b.classList.toggle('hecho', k < paso); b.setAttribute('aria-current', k === paso ? 'step' : 'false'); });
    $('#correo').innerHTML = correo(pedActual, paso);
    $('#almazara').innerHTML = almazara(pedActual, paso);
    $('#pasoAnt').disabled = paso === 0; $('#pasoAnt').style.visibility = paso === 0 ? 'hidden' : 'visible';
    $('#pasoSig').textContent = paso < 2 ? 'Ver el paso siguiente' : 'Ver vuestro panel';
    if (!pedActual.muestra) { const mios = misPedidos(); const p = mios.find(x => x.n === pedActual.n); if (p) { p.paso = paso; guardar('tsr-pedidos', mios); } }
  }
  $('#pasos').onclick = e => { const b = e.target.closest('[data-paso]'); if (b) { paso = +b.dataset.paso; pintarPaso(); } };
  $('#pasoAnt').onclick = () => { if (paso > 0) { paso--; pintarPaso(); } };
  $('#pasoSig').onclick = () => { if (paso < 2) { paso++; pintarPaso(); $('#pasos').scrollIntoView({ block: 'start' }); } else location.hash = '#/panel'; };

  // ---------- Etiqueta ----------
  function etiqueta(p) {
    return `<div class="etq">
      <div class="etq__fila"><b>REMITENTE</b>Aceites Torresur, S.L. · Ctra. A-306 km 14,340 · 14650 Bujalance (Córdoba) · 957 171 220</div>
      <div class="etq__fila"><b>DESTINATARIO</b><span class="etq__dest">${esc(p.nom)}</span><br>${esc(p.dir || 'Dirección del cliente')}<br>${esc(p.cp || '')} ${esc(p.ciudad)}</div>
      <div class="etq__fila etq__dos"><div><b>BULTOS</b>${cajas(p.lineas)}</div><div><b>PEDIDO</b>${p.n}</div></div>
      <div class="etq__fila"><div class="barras" aria-hidden="true"></div><p class="etq__num" style="margin:0">${seguimiento(p.n)}</p></div>
    </div>`;
  }
  function abrirModal(html, titulo) { $('#modalT').textContent = titulo; $('#modalCuerpo').innerHTML = html; $('#modal').hidden = false; $('#cerrarModal').focus(); }
  $('#cerrarModal').onclick = () => { $('#modal').hidden = true; };
  $('#modal').onclick = e => { if (e.target.id === 'modal') $('#modal').hidden = true; };
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-etq]'); if (!b) return;
    const n = +b.dataset.etq;
    const p = todosPedidos().find(x => x.n === n) || (pedActual && pedActual.n === n ? pedActual : PEDIDO_MUESTRA);
    abrirModal(etiqueta(p) + '<p class="gris" style="margin-top:12px">Sale hecha con los datos del pedido, lista para imprimir en la impresora de etiquetas o en un folio.</p>', 'Etiqueta del pedido ' + n);
  });
  document.addEventListener('click', e => {
    if (!e.target.closest('#imprimirTodas')) return;
    const prep = todosPedidos().filter(p => p.estado === 'prep');
    abrirModal(prep.map(etiqueta).join('<div style="height:14px"></div>'), prep.length + ' etiquetas para hoy');
  });

  // ---------- Panel ----------
  const CONSULTAS = [
    { cuando: 'Hoy, 07:58', tipo: 'Pedido grande', txt: 'Restaurante de Sevilla quiere precio por 20 cajas de 5 L sin filtrar al mes, con factura a nombre de la empresa. Pide que le llaméis por la mañana.', de: 'Chat de la web · ha dejado teléfono' },
    { cuando: 'Ayer, 22:15', tipo: 'Incidencia', txt: 'Pedido 1047: una botella de 250 ml llegó rajada. Ha mandado foto. Pide que se la repongáis en el próximo envío.', de: 'Contestó al correo de entrega' },
    { cuando: 'Hace 2 días, 11:40', tipo: 'Envío fuera de España', txt: 'Cliente de Múnich pregunta si enviáis a Alemania y cuánto cuestan los portes de 2 cajas de 750 ml.', de: 'Chat de la web · ha dejado correo' },
  ];
  const IA = [
    ['Hoy, 06:51', '¿Cuánto tarda en llegar a Málaga?', 'Plazo de 24-72 h y envío gratis'],
    ['Ayer, 23:34', '¿Qué diferencia hay entre el sin filtrar y el filtrado?', 'Explicado y recomendada la caja de 5 L'],
    ['Ayer, 19:02', '¿Dónde va mi pedido 1050?', 'Le dio el estado y el número de seguimiento'],
    ['Hace 2 días, 21:47', '¿Puedo pagar por transferencia?', 'Sí, el pedido sale al recibir el pago'],
    ['Hace 3 días, 10:05', '¿Hacéis factura para empresa?', 'Sí, marcando «Necesito factura» al comprar'],
    ['Hace 3 días, 00:12', '¿Abrís el sábado?', 'Le dio el horario de la almazara'],
  ];
  const EST_TXT = { prep: ['Para preparar', 'est--prep'], cam: ['En camino', 'est--cam'], ent: ['Entregado', 'est--ent'] };
  function pintarPanel() {
    const peds = todosPedidos();
    const prep = peds.filter(p => p.estado === 'prep'), cam = peds.filter(p => p.estado === 'cam'), ent = peds.filter(p => p.estado === 'ent');
    const misCons = leer('tsr-consultas', []);
    $('#panelFecha').textContent = 'Hoy, ' + fechaLarga(HOY);
    $('#cifras').innerHTML = [[prep.length, 'para preparar'], [cam.length, 'en camino'], [ent.length, 'entregados esta semana'], [CONSULTAS.length + misCons.length, 'consultas para vosotros']]
      .map(([n, t]) => `<div class="cifra"><b>${n}</b><span>${t}</span></div>`).join('');
    const suma = {};
    prep.forEach(p => p.lineas.forEach(([id, q]) => { suma[id] = (suma[id] || 0) + q; }));
    $('#preparar').innerHTML = prep.length ? `<ul class="prep">${Object.entries(suma).map(([id, q]) => `<li><span>${esc(prod(id).env)}<br><small class="gris">${esc(prod(id).nom)} · ${prod(id).camp}</small></span><b>${q} ${q === 1 ? 'caja' : 'cajas'}</b></li>`).join('')}</ul>
      <button class="btn btn--verde" id="imprimirTodas">Imprimir las ${prep.length} etiquetas</button>` : '<p class="gris">Nada pendiente.</p>';
    $('#consultas').innerHTML = [...misCons.slice().reverse().map(c => ({ ...c, nueva: true })), ...CONSULTAS].map(c => `
      <div class="consulta${c.nueva ? ' consulta--nueva' : ''}"><p><strong>${esc(c.tipo)}</strong> · ${esc(c.txt)}</p><small>${esc(c.cuando)} · ${esc(c.de)}</small></div>`).join('');
    $('#tablaPedidos').innerHTML = `<thead><tr><th scope="col">Pedido</th><th scope="col">Fecha</th><th scope="col">Cliente</th><th scope="col">Destino</th><th scope="col">Cajas</th><th scope="col">Total</th><th scope="col">Estado</th><th scope="col">Etiqueta</th></tr></thead><tbody>` +
      peds.map(p => `<tr class="${p.mio ? 'nuevo' : ''}"><td data-l="Pedido"><strong>${p.n}</strong>${p.mio ? '<br><small class="gris">el tuyo</small>' : ''}</td><td data-l="Fecha">${fechaCorta(p.fechaD)} ${p.hora || ''}</td><td data-l="Cliente">${esc(p.nom)}</td><td data-l="Destino">${esc(p.ciudad)}</td><td data-l="Cajas">${cajas(p.lineas)}</td><td data-l="Total">${eur(total(p.lineas))}</td>
        <td data-l="Estado"><span class="est ${EST_TXT[p.estado][1]}">${EST_TXT[p.estado][0]}</span>${p.estado !== 'prep' ? `<br><small class="gris">${seguimiento(p.n)}</small>` : ''}</td><td data-l="Etiqueta"><button class="link-btn" data-etq="${p.n}">Ver</button></td></tr>`).join('') + '</tbody>';
    $('#listaIA').innerHTML = IA.map(([t, q, r]) => `<li><time>${t}</time><span>«${esc(q)}»<br><small class="gris">${esc(r)}</small></span></li>`).join('');
  }

  // ---------- Rutas ----------
  const VISTAS = { tienda: '#v-tienda', caja: '#v-caja', pedido: '#v-pedido', panel: '#v-panel', instalaciones: '#v-instalaciones', historia: '#v-historia', productos: '#v-productos', producto: '#v-producto', contacto: '#v-contacto', cuenta: '#v-cuenta' };
  const PESTANA = { pedido: 'pedido', panel: 'panel' };
  const MENU = { caja: 'compra', producto: 'compra', pedido: 'cuenta' };
  function ruta() {
    const h = location.hash.replace(/^#\/?/, '');
    const [r, arg] = h.split('/');
    const v = VISTAS[r] ? r : 'tienda';
    Object.entries(VISTAS).forEach(([k, sel]) => { $(sel).hidden = k !== v; });
    $$('.muestra__tabs a').forEach(a => a.classList.toggle('activo', a.dataset.tab === (PESTANA[v] || 'tienda')));
    $$('#menu a').forEach(a => a.classList.toggle('activo', a.dataset.menu === (MENU[v] || v)));
    if (v !== 'producto') quitarVisor();
    $('#menu').classList.remove('abierto'); $('#hamb').setAttribute('aria-expanded', 'false');
    if (v === 'tienda') pintarTienda();
    if (v === 'caja') pintarCaja();
    if (v === 'pedido') pintarPedido(arg);
    if (v === 'panel') pintarPanel();
    if (v === 'producto') pintarFicha(arg);
    if (v === 'cuenta') pintarCuenta();
    if (!ir) window.scrollTo(0, 0);
  }
  let ir = null;
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-ir]'); if (!a) return;
    e.preventDefault(); ir = a.dataset.ir;
    if (location.hash !== '#/' && location.hash !== '') { location.hash = '#/'; } else { ruta(); }
    setTimeout(() => { const t = document.getElementById(ir); if (t) t.scrollIntoView({ behavior: 'smooth' }); ir = null; }, 60);
  });
  $('#hamb').onclick = () => { const m = $('#menu'); m.classList.toggle('abierto'); $('#hamb').setAttribute('aria-expanded', String(m.classList.contains('abierto'))); };
  window.addEventListener('hashchange', ruta);

  // ---------- Asistente ----------
  const chat = $('#chat'), fab = $('#chatFab'), msgs = $('#chatMsgs'), entrada = $('#chatIn');
  let abierto = false, saludado = false, esperando = null, esperandoPedido = false, reintento = 0;
  const CHIPS = ['¿Cuánto tarda el envío?', '¿Sin filtrar o filtrado?', '¿Dónde está mi pedido?', '¿Hacéis factura?', 'Quiero 20 cajas para mi restaurante', 'Me llegó una botella rota'];
  $('#chatChips').innerHTML = CHIPS.map(c => `<button type="button">${c}</button>`).join('');
  function burbuja(html, quien, extra = '') { const d = document.createElement('div'); d.className = 'msg msg--' + quien + (extra ? ' ' + extra : ''); d.innerHTML = html; msgs.appendChild(d); msgs.scrollTop = msgs.scrollHeight; }
  function bot(html, extra) {
    return new Promise(res => {
      const t = document.createElement('div'); t.className = 'msg msg--bot escribiendo'; t.innerHTML = '<i></i><i></i><i></i>'; msgs.appendChild(t); msgs.scrollTop = msgs.scrollHeight;
      setTimeout(() => { t.remove(); burbuja(html, 'bot', extra); res(); }, 650 + Math.min(900, html.length * 4));
    });
  }
  function abrirChat() {
    abierto = true; chat.hidden = false; fab.hidden = true; $('#chatN').hidden = true; entrada.focus();
    if (!saludado) { saludado = true; bot('Hola, soy el asistente de Aceites Torresur.').then(() => bot('Te ayudo con pedidos, envíos, formas de pago o qué aceite elegir. Si hace falta alguien de la almazara, se lo paso con tu pregunta.')); }
  }
  function cerrarChat() { abierto = false; chat.hidden = true; fab.hidden = false; fab.focus(); }
  fab.onclick = abrirChat; $('#chatCerrar').onclick = cerrarChat;
  msgs.addEventListener('click', e => { const a = e.target.closest('a[href^="#/"]'); if (!a) return; if (window.innerWidth <= 700) cerrarChat(); if (location.hash === a.getAttribute('href')) { e.preventDefault(); ruta(); } });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { if (abierto) cerrarChat(); if (!$('#modal').hidden) $('#modal').hidden = true; cerrarCesta(); } });
  $('#chatChips').onclick = e => { const b = e.target.closest('button'); if (b) enviar(b.textContent); };
  $('#chatForm').onsubmit = e => { e.preventDefault(); enviar(entrada.value); };
  entrada.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); enviar(entrada.value); } });
  entrada.addEventListener('input', () => { entrada.style.height = 'auto'; entrada.style.height = Math.min(100, entrada.scrollHeight) + 'px'; });
  setTimeout(() => { fab.classList.add('ensena'); setTimeout(() => fab.classList.remove('ensena'), 5000); }, 1500);

  const tiene = (t, lista) => lista.some(w => t.includes(w));
  function estadoPedido(n) {
    const p = todosPedidos().find(x => x.n === n);
    if (!p) return `No encuentro el pedido ${n}. Revisa el número en el correo de confirmación o dime el correo con el que compraste.`;
    const f = p.fechaD ? fechaLarga(p.fechaD) : 'hoy';
    if (p.estado === 'prep') return `Tu pedido ${n} está pagado y lo están preparando en la almazara. Cuando salga te llega un correo con el seguimiento; suele tardar 24-72 horas laborables en llegar.`;
    if (p.estado === 'cam') return `Tu pedido ${n} va en camino con la agencia. Número de seguimiento: <strong>${seguimiento(n)}</strong>. Debería llegarte entre mañana y pasado.`;
    return `Tu pedido ${n} se entregó (pedido del ${f}). ¿Ha llegado todo bien? Si algo vino mal, cuéntamelo y se lo paso a la almazara.`;
  }
  function pasarAPersona(texto, tipo) {
    esperando = { texto, tipo }; reintento = 0;
    return bot('Esto prefiero que te lo conteste alguien de la almazara. Se lo paso ahora mismo con tu pregunta. ¿Me dejas un teléfono o un correo para que te contesten?');
  }
  async function cerrarConsulta(contacto) {
    const c = { cuando: 'Ahora mismo', tipo: esperando.tipo, txt: `«${esperando.texto}»${contacto ? ' Contacto: ' + contacto + '.' : ''}`, de: 'Chat de la web (desde esta muestra)' };
    const l = leer('tsr-consultas', []); l.push(c); guardar('tsr-consultas', l);
    if (location.hash.startsWith('#/panel')) pintarPanel();
    esperando = null;
    await bot(`Hecho. Ya les ha llegado tu consulta${contacto ? ' con tu contacto' : ''}. Te contestan en horario de almazara (hoy, ${HORARIO}).`);
    await bot('En la muestra puedes ver cómo les llega en <a href="#/panel">«3. Vuestro panel»</a>.', 'msg--pasa');
  }
  async function enviar(txt) {
    txt = (txt || '').trim(); if (!txt) return;
    burbuja(esc(txt), 'yo'); entrada.value = ''; entrada.style.height = 'auto';
    const t = norm(txt);
    const num = (t.match(/\b(10\d{2})\b/) || [])[1];
    const contacto = (txt.match(/[^\s@]+@[^\s@]+\.[a-z]{2,}/i) || [])[0] || ((txt.replace(/\D/g, '').length >= 9) ? txt.match(/[\d\s+]{9,}/)[0].trim() : '');

    if (esperando) {
      if (contacto) return cerrarConsulta(contacto);
      if (tiene(t, ['no ', 'prefiero no', 'mejor no']) || t === 'no') { esperando = null; return bot(`Sin problema. Puedes llamar al 957 171 220 o al 608 400 166, ${HORARIO}.`); }
      if (reintento++ === 0) return bot('Para que te contesten necesito un teléfono o un correo. ¿Me lo escribes?');
      return cerrarConsulta('');
    }
    if (esperandoPedido && num) { esperandoPedido = false; return bot(estadoPedido(+num)); }
    if (num && tiene(t, ['pedido', 'donde', 'llega', 'seguimiento', 'estado', 'va'])) return bot(estadoPedido(+num));
    if (tiene(t, ['donde esta mi pedido', 'mi pedido', 'seguimiento', 'no me ha llegado', 'no ha llegado', 'cuando llega mi', 'donde va'])) {
      const mios = misPedidos();
      if (mios.length) return bot(estadoPedido(mios[mios.length - 1].n));
      esperandoPedido = true; return bot('Dime el número de pedido (viene en el correo de confirmación, por ejemplo 1050) y te digo por dónde va.');
    }
    if (esperandoPedido && /\d/.test(t)) { esperandoPedido = false; return bot(estadoPedido(+t.replace(/\D/g, ''))); }
    if (tiene(t, ['roto', 'rota', 'rajad', 'golpe', 'llego mal', 'ha llegado mal', 'derram', 'defect', 'reclam', 'incidencia', 'falta una', 'me falta'])) return pasarAPersona(txt, 'Incidencia');
    if (tiene(t, ['restaurante', 'mayorista', 'al por mayor', 'distribu', 'palet', 'hotel', 'bar ', 'revend', 'tienda propia', 'cada mes', 'al mes', 'cestas', 'regalo de empresa', 'lote']) || /\b([2-9]\d|1\d\d)\s*(cajas|garrafas|botellas)/.test(t)) return pasarAPersona(txt, 'Pedido grande');
    if (tiene(t, ['acidez', 'analitica', 'polifenol', 'premio', 'ecologic', 'bio '])) return pasarAPersona(txt, 'Pregunta técnica');
    if (tiene(t, ['sin filtrar', 'filtrad', 'diferencia', 'cual me recomiendas', 'cual es mejor', 'que aceite'])) return bot('El <strong>sin filtrar</strong> es de esta campaña, la 2026/27: se embotella tal cual sale de la almazara, por eso es más turbio y tiene más cuerpo. Lo mejor es gastarlo en los primeros meses.<br><br>El <strong>filtrado</strong> es de la campaña 2025/26: más limpio y aguanta más tiempo. Los dos son virgen extra de picual.');
    if (tiene(t, ['canarias', 'baleares', 'mallorca', 'ibiza', 'tenerife', 'ceuta', 'melilla', 'extranjero', 'francia', 'alemania', 'portugal', 'europa', 'italia', 'reino unido', 'fuera de espana'])) return bot('Sí. A Baleares, Canarias, Ceuta y Melilla tarda unos 7 días hábiles, y fuera de España entre 7 y 10. Si quieres saber los portes exactos de tu pedido, te lo confirma la almazara.');
    if (tiene(t, ['envio', 'enviais', 'tarda', 'llega', 'plazo', 'portes', 'gastos de envio', 'cuando llega', 'entrega'])) return bot('A península llega en 24-72 horas laborables y el envío es gratis. Cuando sale el pedido te llega un correo con el número de seguimiento.');
    if (tiene(t, ['factura', 'cif', 'nif'])) return bot('Sí. Al finalizar la compra marca «Necesito factura» y pon el CIF o NIF; la factura te llega adjunta en el correo del pedido.');
    if (tiene(t, ['bizum'])) return bot('Bizum ahora mismo no, pero puedes pagar con tarjeta, PayPal o transferencia.');
    if (tiene(t, ['pago', 'pagar', 'tarjeta', 'paypal', 'transferencia'])) return bot('Puedes pagar con tarjeta, PayPal o transferencia. Con tarjeta o PayPal el pedido sale enseguida; con transferencia, en cuanto llega el pago.');
    if (tiene(t, ['horario', 'abris', 'abierto', 'abre', 'cierra', 'visitar', 'ir a la almazara', 'direccion', 'donde estais', 'ubicacion', 'como llego', 'sabado', 'domingo'])) return bot(`La almazara está en la Ctra. A-306 (El Carpio-Torredonjimeno), km 14,340, en Bujalance (Córdoba). Del 1 de octubre al 31 de marzo abre de 8:30 a 14:00 y de 15:30 a 18:00; del 1 de abril al 30 de septiembre, de 7:30 a 14:30.`);
    if (tiene(t, ['telefono', 'llamar', 'hablar con', 'persona', 'whatsapp', 'movil'])) return bot(`Puedes llamar al 957 171 220 o al móvil 608 400 166, ${HORARIO}. Si prefieres, dime qué necesitas y se lo paso para que te llamen ellos.`);
    if (tiene(t, ['devol', 'desist', 'devuelvo', 'cambiar el pedido', 'cancelar'])) return bot('Tienes 14 días desde que lo recibes para devolverlo, siempre que el producto no esté usado. Los portes de la devolución corren de tu cuenta. Si quieres cancelar un pedido que aún no ha salido, dime el número y se lo paso a la almazara.');
    if (tiene(t, ['conserv', 'guardar', 'guardo', 'caduc', 'dura', 'aguanta'])) return bot('Guárdalo en un sitio fresco y oscuro, bien cerrado y lejos de la cocina. El filtrado aguanta más tiempo; el sin filtrar, mejor gastarlo en los primeros meses.');
    if (tiene(t, ['suelta', 'suelto', 'una botella', 'una garrafa', 'por unidades', 'unidad', 'solo una', 'solo 1'])) return bot('En la tienda online vendemos por cajas: de 3 garrafas de 5 litros a 12 botellas de 750 ml. Si buscas otra cantidad, dímelo y se lo paso a la almazara.');
    if (tiene(t, ['precio', 'cuesta', 'cuanto vale', 'barato', 'economic', 'litro', 'oferta', 'descuento'])) return bot('Lo que sale más barato por litro es la caja de 3 garrafas de 5 litros: 75 € la filtrada (5 € el litro) y 90 € la sin filtrar (6 € el litro). Todos los precios llevan el IVA y el envío es gratis.');
    if (tiene(t, ['picual', 'variedad', 'aceituna', 'sabor', 'de donde', 'origen'])) return bot('Todo nuestro aceite es picual, la única aceituna que trabajamos, de olivares de Bujalance. Somos de las almazaras pioneras de la zona en separar la aceituna de suelo y la de vuelo.');
    if (tiene(t, ['gracias', 'genial', 'perfecto', 'vale'])) return bot('A ti. Si necesitas algo más, aquí estoy.');
    if (tiene(t, ['hola', 'buenas', 'buenos dias', 'buenas tardes'])) return bot('Hola. Pregúntame lo que quieras sobre el aceite, los envíos o tu pedido.');
    return pasarAPersona(txt, 'Pregunta sin respuesta en la web');
  }

  // ---------- Arranque ----------
  pintarCesta();
  ruta();
})();
