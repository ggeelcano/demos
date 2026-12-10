/* Renuevo Torrelodones · probador virtual
   Una modelo y un modelo se ponen piezas reales de la tienda por capas: vestido o jersey, zapatos, abrigo y bolso.
   app.js llama a montarProbador(elemento, utilidades, pieza) cada vez que pinta una página que lo lleva. */
(() => {
  'use strict';
  const CARPETA = 'img/pr/';
  // ids de datos.js; la capa de cada pieza es img/pr/<prefijo>-<id>.webp
  const GENTE = {
    mujer: {
      base: 'base', nombre: 'Mujer',
      zonas: {
        ropa: { n: 'Vestido', pre: 'v', ids: [7201, 6802, 8990, 7191, 7166, 7203, 6787, 6818] },
        abrigo: { n: 'Abrigo', pre: 'a', ids: [8851, 6797, 6376, 8856, 6579, 8853, 6809, 7193] },
        zapatos: { n: 'Zapatos', pre: 'z', ids: [7950, 7954, 7952, 7947, 9093, 9091, 7943, 7958] },
        bolso: { n: 'Bolso', pre: 'b', ids: [8693, 9068, 8695, 8679, 8683, 8686, 8681] }
      },
      looks: [
        ['De diario', { ropa: 7201, zapatos: 7950, abrigo: 8851, bolso: 8693 }],
        ['De invierno', { ropa: 8990, zapatos: 7954, abrigo: 6797, bolso: 9068 }],
        ['De cena', { ropa: 6802, zapatos: 7952, bolso: 8695 }],
        ['De viaje', { abrigo: 6809, zapatos: 7947, bolso: 8683 }]
      ],
      aparte: 'La camiseta, los vaqueros y los zapatos negros lisos son solo para la foto.'
    },
    hombre: {
      base: 'hbase', nombre: 'Hombre',
      zonas: {
        ropa: { n: 'Jersey', pre: 'hv', ids: [6425] },
        abrigo: { n: 'Abrigo', pre: 'ha', ids: [8671, 8674, 8676, 8678, 8960, 8962] },
        zapatos: { n: 'Zapatos', pre: 'hz', ids: [7937, 7939, 7938, 7940] },
        bolso: { n: 'Bolso', pre: 'hb', ids: [9060, 8690] }
      },
      looks: [
        ['De oficina', { abrigo: 8674, ropa: 6425, zapatos: 7937, bolso: 9060 }],
        ['De fin de semana', { abrigo: 8960, ropa: 6425, zapatos: 7939 }],
        ['De frío', { abrigo: 8676, ropa: 6425, zapatos: 7940, bolso: 8690 }]
      ],
      aparte: 'La camiseta, el pantalón y los zapatos negros lisos son solo para la foto.'
    }
  };
  const ZONAS = ['ropa', 'abrigo', 'zapatos', 'bolso'];
  const ORDEN = ['zapatos', 'abrigo', 'bolso']; // de abajo arriba, encima de la ropa
  // dónde cae cada mano respecto a la foto base (px de 820x1230: izquierda x,y · derecha x,y), para que el bolso case con la mano
  const MANOS = { 'a-6376': [-14, 12, 12, 8], 'a-6797': [-8, -2, 4, -4], 'a-8856': [-12, 2, 0, -4], 'ha-8671': [2, -14, -6, -12], 'ha-8674': [4, -12, 4, -12], 'ha-8676': [-10, -2, 8, 2], 'hv-6425': [2, 14, -4, 12], 'v-6787': [-8, 20, 12, 22], 'v-6802': [0, 6, -4, 6], 'v-6818': [-6, -8, -10, -4], 'v-7166': [-10, 22, 6, 18], 'v-7191': [-4, -16, -6, -14], 'v-7201': [4, 14, -4, 10], 'v-7203': [0, 14, -6, 8], 'v-8990': [-4, -4, 4, -6] };
  const BOLSOS = { 'b-8679': [0, -6, 3], 'b-8681': [0, -4, 12], 'b-8686': [0, -13, 8], 'b-8693': [0, -15, 6], 'hb-8690': [0, -8, -6], 'hb-9060': [0, -4, 3], 'b-8683': [1, 5, 8], 'b-8695': [1, 5, 4], 'b-9068': [1, 8, 15] }; // lado (0 izquierda, 1 derecha) y posición de la mano en la foto del bolso
  const DONDE = {}; // id de pieza -> [quién, zona]
  for (const [q, g] of Object.entries(GENTE)) for (const z of ZONAS) for (const id of g.zonas[z].ids) DONDE[id] = [q, z];

  window.enProbador = id => !!DONDE[id];

  window.montarProbador = (raiz, U, piezaInicial) => {
    const { esc, eur, porId, wa, ICON } = U;
    const st = { quien: 'mujer', zona: 'ropa', sel: {}, look: -1, turno: 0, cara: 0 };
    const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const g = () => GENTE[st.quien];
    const capa = (z, id) => `${CARPETA}${g().zonas[z].pre}-${id}.webp`;
    const foto = p => p.img[0].g || p.img[0].m;

    const cab = raiz.innerHTML; // el titular viene en el HTML de la página
    raiz.innerHTML = `
      <div class="pb">
        <div class="pb-foto" role="img" aria-label="">
          <img class="pb-cuerpo on" src="${CARPETA}base.webp" alt="" width="820" height="1230">
          <img class="pb-cuerpo" alt="" width="820" height="1230">
          ${ORDEN.map(z => `<img class="pb-capa" data-capa="${z}" alt="" width="820" height="1230">`).join('')}
        </div>
        <div class="pb-panel">
          <div class="pb-cab">${cab}</div>
          <div class="pb-arriba">
            <div class="pb-quien" role="group" aria-label="Modelo">${Object.entries(GENTE).map(([q, x]) => `<button type="button" data-quien="${q}" aria-pressed="false">${x.nombre}</button>`).join('')}</div>
            <div class="pb-looks" role="group" aria-label="Conjuntos hechos"></div>
          </div>
          <div class="pb-zonas" role="tablist" aria-label="Qué quieres probar"></div>
          <ul class="pb-piezas" role="tabpanel"></ul>
          <div class="pb-total"></div>
        </div>
      </div>`;
    const $ = s => raiz.querySelector(s), $$ = s => [...raiz.querySelectorAll(s)];
    const cuerpos = $$('.pb-cuerpo'), escena = $('.pb-foto');

    const cargar = src => new Promise(r => { const i = new Image(); i.onload = i.onerror = r; i.src = src; if (i.decode) i.decode().then(r, r); });
    const elegidas = () => ZONAS.filter(z => st.sel[z]).map(z => porId(st.sel[z])).filter(Boolean);

    async function vestir() {
      const turno = ++st.turno;
      const cuerpo = st.sel.ropa ? capa('ropa', st.sel.ropa) : `${CARPETA}${g().base}.webp`;
      const capas = ORDEN.map(z => st.sel[z] ? capa(z, st.sel[z]) : '');
      await Promise.all([cuerpo, ...capas].filter(Boolean).map(cargar));
      if (turno !== st.turno || !raiz.isConnected) return;
      const ahora = cuerpos[st.cara];
      if (ahora.getAttribute('src') !== cuerpo) {
        st.cara = 1 - st.cara; const sig = cuerpos[st.cara];
        sig.src = cuerpo; sig.style.zIndex = 1; ahora.style.zIndex = 0;
        sig.classList.add('on'); setTimeout(() => { if (cuerpos[st.cara] === sig) ahora.classList.remove('on'); }, quieto ? 0 : 420);
      }
      ORDEN.forEach((z, i) => {
        const el = $(`[data-capa="${z}"]`);
        if (!capas[i]) { el.classList.remove('on'); return; }
        if (el.getAttribute('src') === capas[i]) { el.classList.add('on'); return; }
        el.classList.add('salto'); el.classList.remove('on'); el.src = capas[i]; void el.offsetWidth; el.classList.remove('salto'); el.classList.add('on');
      });
      if (st.sel.bolso) {
        const z = g().zonas, n = (k) => st.sel[k] ? `${z[k].pre}-${st.sel[k]}` : '';
        const mano = MANOS[n('abrigo')] || MANOS[n('ropa')] || [0, 0, 0, 0], [lado, bx, by] = BOLSOS[n('bolso')] || [0, 0, 0];
        $('[data-capa="bolso"]').style.transform = `translate(${((mano[lado * 2] - bx) / 8.2).toFixed(2)}%, ${((mano[lado * 2 + 1] - by) / 12.3).toFixed(2)}%)`;
      }
      const l = elegidas();
      escena.setAttribute('aria-label', `${st.quien === 'mujer' ? 'Modelo' : 'Modelo de hombre'} ${l.length ? 'con ' + l.map(p => p.completo).join(', ') : 'con ropa básica'}`);
    }

    function pintarArriba() {
      $$('[data-quien]').forEach(b => b.setAttribute('aria-pressed', b.dataset.quien === st.quien));
      $('.pb-looks').innerHTML = g().looks.map(([n], i) => `<button type="button" data-look="${i}" aria-pressed="${st.look === i}">${n}</button>`).join('') + '<button type="button" data-look="-1" class="pb-quitar">Quitar todo</button>';
    }
    function pintarZonas() {
      $('.pb-zonas').innerHTML = ZONAS.map(z => `<button type="button" role="tab" data-zona="${z}" aria-selected="${z === st.zona}" tabindex="${z === st.zona ? 0 : -1}">${g().zonas[z].n}${st.sel[z] ? '<i aria-hidden="true"></i><span class="sr">, elegido</span>' : ''}</button>`).join('');
    }
    function pintarPiezas(alPrincipio) {
      const ul = $('.pb-piezas'), x = ul.scrollLeft;
      ul.setAttribute('aria-label', g().zonas[st.zona].n);
      ul.innerHTML = g().zonas[st.zona].ids.map(porId).filter(Boolean).map(p => {
        const on = st.sel[st.zona] === p.id;
        return `<li><button type="button" data-pieza="${p.id}" aria-pressed="${on}"><span class="pb-mini"><img src="${foto(p)}" alt="" width="470" height="588" loading="lazy" decoding="async"></span><span class="marca">${esc(p.marca)}</span><span class="pb-nom">${esc(p.nombre)}</span><span class="precio">${eur(p.precio)}</span></button></li>`;
      }).join('');
      ul.scrollLeft = alPrincipio ? 0 : x;
      if (alPrincipio && st.sel[st.zona]) { const b = ul.querySelector('[aria-pressed="true"]'); if (b) ul.scrollLeft = Math.max(0, b.offsetLeft - ul.clientWidth / 2 + b.offsetWidth / 2); }
    }
    function pintarTotal() {
      const l = elegidas(), tot = l.reduce((s, p) => s + p.precio, 0), faltan = l.filter(p => !U.enCesta(p.id));
      const txt = ['Hola, me gusta este conjunto que he montado en el probador de la web:', ...l.map(p => `· ${p.completo} (${eur(p.precio)})`), `Total: ${eur(tot)}`, '¿Seguís teniendo las piezas? ¿Qué tallas son?'].join('\n');
      $('.pb-total').innerHTML = l.length ? `
        <ul class="pb-lineas">${ZONAS.filter(z => st.sel[z]).map(z => { const p = porId(st.sel[z]); return `<li><a href="#/pieza/${p.slug}"><b>${esc(p.marca)}</b> ${esc(p.nombre)}</a><span>${eur(p.precio)}</span><button type="button" data-fuera="${z}" aria-label="Quitar ${esc(p.completo)}">×</button></li>`; }).join('')}</ul>
        <p class="pb-suma"><span>Conjunto completo</span><b>${tot.toLocaleString('es-ES', { useGrouping: 'always' })} €</b></p>
        <div class="pb-botones"><button type="button" class="btn" data-todo${faltan.length ? '' : ' disabled'}>${faltan.length ? 'Añadir a la cesta' : 'Ya está en tu cesta'}</button><a class="btn btn-linea" href="${wa(txt)}" target="_blank" rel="noopener">${ICON.wa}Preguntar</a></div>
        <p class="pb-nota">Imagen hecha con IA a partir de las fotos de cada pieza, para que veas cómo combinan. ${g().aparte}</p>`
        : `<p class="pb-vacio">Toca una pieza y se la pone ${st.quien === 'mujer' ? 'la' : 'el'} modelo.</p>`;
    }
    const pintar = alPrincipio => { pintarArriba(); pintarZonas(); pintarPiezas(alPrincipio); pintarTotal(); vestir(); };

    function verLook(i) {
      animando = 0; st.look = i; st.sel = i >= 0 ? { ...g().looks[i][1] } : {}; if (i < 0) st.zona = 'ropa'; pintar(true);
    }
    let animando = 0;
    async function estrenar() { // la primera vez, se va vistiendo sola
      const yo = ++animando, look = g().looks[0][1];
      for (const z of ['ropa', 'zapatos', 'abrigo', 'bolso']) {
        if (!look[z]) continue;
        await new Promise(r => setTimeout(r, z === 'ropa' ? 500 : 750));
        if (animando !== yo || !raiz.isConnected) return;
        st.sel[z] = look[z]; st.look = -1; pintarZonas(); pintarPiezas(); pintarTotal(); await vestir();
      }
      if (animando === yo) { st.look = 0; pintarArriba(); }
    }

    raiz.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b || !raiz.contains(b)) return;
      const d = b.dataset;
      if (d.quien) { if (d.quien !== st.quien) { st.quien = d.quien; st.zona = st.quien === 'hombre' ? 'abrigo' : 'ropa'; verLook(0); } }
      else if (d.look) { verLook(+d.look); const n = $(`[data-look="${d.look}"]`); n && n.focus({ preventScroll: true }); }
      else if (d.zona) { animando = 0; st.zona = d.zona; pintarZonas(); pintarPiezas(true); $(`[data-zona="${d.zona}"]`).focus({ preventScroll: true }); }
      else if (d.pieza) {
        animando = 0; const id = +d.pieza; st.look = -1;
        if (st.sel[st.zona] === id) delete st.sel[st.zona]; else st.sel[st.zona] = id;
        pintar(false); const n = $(`[data-pieza="${id}"]`); n && n.focus({ preventScroll: true });
      }
      else if (d.fuera) { animando = 0; delete st.sel[d.fuera]; st.look = -1; pintar(false); }
      else if ('todo' in d) { U.alCesta(elegidas().map(p => p.id)); pintarTotal(); }
    });
    raiz.querySelector('.pb-zonas').addEventListener('keydown', e => {
      const paso = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!paso) return; e.preventDefault();
      st.zona = ZONAS[(ZONAS.indexOf(st.zona) + paso + ZONAS.length) % ZONAS.length]; pintarZonas(); pintarPiezas(true); $(`[data-zona="${st.zona}"]`).focus({ preventScroll: true });
    });

    const pide = piezaInicial && DONDE[piezaInicial];
    if (pide) { st.quien = pide[0]; st.zona = pide[1]; st.sel[pide[1]] = piezaInicial; pintar(true); }
    else if (quieto || !('IntersectionObserver' in window)) verLook(0);
    else {
      pintar(true);
      const io = new IntersectionObserver(es => { if (es.some(x => x.isIntersecting)) { io.disconnect(); if (!elegidas().length && st.quien === 'mujer') estrenar(); } }, { threshold: .35 });
      io.observe(escena);
      Object.entries(g().looks[0][1]).forEach(([z, id]) => cargar(capa(z, id)));
    }
  };
})();
