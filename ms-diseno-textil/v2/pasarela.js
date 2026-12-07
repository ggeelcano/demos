// «PRUÉBATE EL LOOK» — copia de la sección The Runway de los reels de @velvetica.studio y @ngocbuildswebsites:
// modelos de cuerpo entero recortados sobre blanco, tres vistas (anillo 3D, pasarela en fila con fundido, fila clásica),
// puntos numerados en el modelo de delante y panel «En este look» con las prendas y el botón de llevarse el look.
(() => {
  const T = window.MSTienda, esc = document.getElementById('rwEscena');
  if (!T || !esc || !T.MS.runway) return;
  const sec = esc.closest('section');
  const $ = (s, c = sec) => c.querySelector(s), $$ = (s, c = sec) => [...c.querySelectorAll(s)];
  const L = T.MS.runway, n = L.length, euro = T.euro, img = T.img;
  const modelos = $$('.rw-modelo'), panel = $('#rwPanel'), nums = $$('.rw-num'), piezasM = $('#rwPiezasM');
  let i = 0, estilo = 'anillo', abierto = false, talla = 'M', auto = null, tocado = 0;

  // posición de cada modelo según la vista y su distancia al de delante
  function colocar() {
    const W = esc.clientWidth, H = esc.clientHeight, movil = W < 760;
    const hM = H * (movil ? 0.9 : 0.86);                                   // alto del modelo de delante
    modelos.forEach((m, k) => {
      let o = k - i; if (o > n / 2) o -= n; if (o < -n / 2) o += n;        // distancia más corta en el anillo
      const a = Math.abs(o);
      let x = 0, y = 0, s = 1, bl = 0, op = 1, z = 10;
      const q = ((k - i) % n + n) % n;                                      // 0 = delante, 1 = siguiente...
      if (abierto) {                                                        // look elegido: se queda solo, a la izquierda del panel
        x = movil ? 0 : -W * 0.17; s = o === 0 ? 1 : 0.85; op = o === 0 ? 1 : 0; bl = o === 0 ? 0 : 10; z = o === 0 ? 20 : 1;
      } else if (estilo === 'anillo') {                                     // anillo 3D alrededor del que mira: delante, nítido; los vecinos, a los lados y desenfocados; los de los extremos, más cerca y cortados por el borde
        if (a === 1) { x = o * W * (movil ? 0.46 : 0.235); s = 0.86; bl = movil ? 3 : 2.4; z = 15; }
        else if (a === 2) { x = Math.sign(o) * W * (movil ? 0.9 : 0.46); s = 0.94; bl = 6.5; op = movil ? 0 : 0.9; z = 12; }
        else if (a >= 3) { s = 0.7; op = 0; bl = 10; z = 1; }
        else z = 20;
      } else if (estilo === 'pasarela') {                                   // pasarela: fila en perspectiva; el de delante, grande a la derecha; los demás se alejan hacia la izquierda y el que pasa se funde
        const P = movil ? [[0.12, 1], [-0.2, 0.74], [-0.42, 0.58]] : [[0.17, 1], [0.03, 0.74], [-0.09, 0.6], [-0.19, 0.5], [-0.27, 0.42]];
        if (q < P.length) { x = W * P[q][0]; s = P[q][1]; y = -q * H * 0.022; bl = q > 2 ? 1.5 : 0; z = 20 - q; }
        else if (q === n - 1) { x = W * 0.4; s = 1.16; op = 0; bl = 14; z = 21; }
        else { x = -W * 0.36; s = 0.36; op = 0; z = 1; }
      } else {                                                              // fila clásica: el de delante, grande a la izquierda; los demás, en fila a la derecha, más pequeños
        if (q === 0) { x = -W * (movil ? 0.2 : 0.3); z = 20; }
        else { x = -W * (movil ? 0.2 : 0.3) + W * (movil ? 0.36 : 0.2) + (q - 1) * W * (movil ? 0.27 : 0.125); s = movil ? 0.6 : 0.58; y = -H * 0.03; op = x > W * 0.5 ? 0 : 1; z = 20 - q; }
      }
      m.style.height = hM + 'px';
      m.style.transform = `translateX(-50%) translate(${x}px, ${y}px) scale(${s})`;
      m.style.filter = bl ? `blur(${bl.toFixed(1)}px)` : 'none';
      m.style.opacity = op; m.style.zIndex = z;
      const delante = k === i;
      m.classList.toggle('delante', delante);
      m.style.pointerEvents = op < 0.2 ? 'none' : 'auto';
      $$('.rw-pin', m).forEach(p => { p.tabIndex = delante ? 0 : -1; });
      $('.rw-foto', m).tabIndex = delante || op < 0.2 ? -1 : 0;
    });
    esc.classList.toggle('abierto', abierto);
  }
  const filaPieza = (p, k) => {
    const thumb = `<span class="rw-pz${p.foto ? ' foto' : ''}"><img src="${img(p.pz)}" alt="" loading="lazy"></span>`;
    const precio = p.precio ? euro(p.precio) : 'Precio a consultar';
    const accion = p.precio ? `<button type="button" class="rw-mas" data-pieza="${k}" aria-label="Añadir ${T.esc(p.nombre)} a la cesta">+</button>`
      : `<a class="rw-mas wa" href="${T.esc(T.wa(`Hola, he visto «${p.nombre}» en los looks de la web. ¿Me pasáis precio?`))}" target="_blank" rel="noopener" aria-label="Pedir precio de ${T.esc(p.nombre)} por WhatsApp">→</a>`;
    return `<li class="rw-pieza"><b>${k + 1}</b>${thumb}<span class="rw-pt"><small>${T.esc(p.cat)}</small><strong>${T.esc(p.nombre)}</strong><em>${precio}</em></span>${accion}</li>`;
  };
  function pintarPiezas() {
    const lk = L[i], conPrecio = lk.piezas.filter(p => p.precio), total = conPrecio.reduce((s, p) => s + p.precio, 0);
    const cuenta = `${lk.piezas.length} ${lk.piezas.length === 1 ? 'prenda' : 'prendas'}`;
    const tallas = `<div class="rw-tallas" role="radiogroup" aria-label="Talla">${T.MS.tallas.map(t => `<button type="button" role="radio" aria-checked="${t === talla}" class="${t === talla ? 'on' : ''}" data-talla="${t}">${t}</button>`).join('')}</div>`;
    const lista = `<ul class="rw-lista">${lk.piezas.map(filaPieza).join('')}</ul>`;
    const pie = conPrecio.length ? `<div class="rw-completo"><p><strong>Llévate el look</strong><span>${conPrecio.length === 1 ? 'La prenda' : `Las ${conPrecio.length} prendas`} en tu talla · ${euro(total)}</span></p>${tallas}<button type="button" class="rw-todo">Añadir el look a la cesta <span aria-hidden="true">→</span></button></div>` : '';
    panel.innerHTML = `<button type="button" class="rw-cerrar" aria-label="Cerrar el look">×</button><p class="rw-ph"><span>En este look</span><span>${cuenta}</span></p><h3>${T.esc(lk.t)}</h3>${lista}${pie}`;
    piezasM.innerHTML = `<p class="rw-ph"><strong>${T.esc(lk.t)}</strong><span>${cuenta}</span></p>${lista}${pie}`;
    for (const cont of [panel, piezasM]) {
      const g = $('.rw-tallas', cont); if (g) T.radios(g, 'button', b => { talla = b.dataset.talla; $$('.rw-tallas button').forEach(x => { const on = x.dataset.talla === talla; x.classList.toggle('on', on); x.setAttribute('aria-checked', on); }); });
      $$('.rw-mas[data-pieza]', cont).forEach(b => b.addEventListener('click', () => anadir(lk.piezas[+b.dataset.pieza], b)));
      const todo = $('.rw-todo', cont); if (todo) todo.addEventListener('click', () => conPrecio.forEach((p, k) => setTimeout(() => anadir(p, $('.rw-modelo.delante .rw-foto')), k * 260)));
      const x = $('.rw-cerrar', cont); if (x) x.addEventListener('click', () => { abrir(false); $('.rw-modelo.delante .rw-foto').focus(); });
    }
  }
  function anadir(p, origen) {
    const P = T.MS.P[p.id];
    if (p.tipo === 'laboral') { const c = P.colores.find(x => x.id === p.color); T.add({ nombre: P.nombre, det: [c.n, 'Talla ' + talla, 'Logo delante'], unit: P.precio, cant: 1, img: img(p.pz), diseno: true, clave: [P.id, c.id, talla, 'delante', '', ''].join('|') }, origen); }
    else T.add({ nombre: P.nombre, det: ['Camiseta ' + P.base, 'Talla ' + talla], unit: P.precio, cant: 1, img: img(p.pz), diseno: false, clave: [P.id, '', talla, 'delante', '', ''].join('|') }, origen);
  }
  function pie() {
    const lk = L[i];
    $('#rwNombre').textContent = lk.t; $('#rwN').textContent = String(i + 1).padStart(2, '0');
    nums.forEach((b, k) => { b.classList.toggle('on', k === i); b.setAttribute('aria-current', k === i ? 'true' : 'false'); });
    $('.rw-barra i').style.width = ((i + 1) / n * 100) + '%';
  }
  function ir(k, deUsuario) { if (deUsuario) tocado = Date.now(); i = ((k % n) + n) % n; colocar(); pie(); pintarPiezas(); }
  function abrir(v) {
    if (v && esc.clientWidth < 760) { tocado = Date.now(); piezasM.scrollIntoView({ behavior: T.quieto ? 'auto' : 'smooth', block: 'nearest' }); return; } // en móvil las prendas van debajo, como en el vídeo
    abierto = v; panel.hidden = !v; colocar(); if (v) { tocado = Date.now(); $('.rw-cerrar', panel).focus({ preventScroll: true }); }
  }

  modelos.forEach((m, k) => {
    $('.rw-foto', m).addEventListener('click', () => { if (k !== i) { abrir(false); ir(k, true); } else abrir(!abierto); });
    $$('.rw-pin', m).forEach(p => p.addEventListener('click', e => { e.stopPropagation(); if (k !== i) return ir(k, true); abrir(true); const fila = $$('.rw-pieza', panel)[+p.dataset.pieza]; if (fila) { fila.classList.remove('marca'); void fila.offsetWidth; fila.classList.add('marca'); } }));
  });
  $('#rwPrev').addEventListener('click', () => ir(i - 1, true));
  $('#rwNext').addEventListener('click', () => ir(i + 1, true));
  nums.forEach((b, k) => b.addEventListener('click', () => ir(k, true)));
  $$('.rw-estilos button').forEach(b => b.addEventListener('click', () => {
    estilo = b.dataset.estilo; tocado = Date.now(); abrir(false);
    $$('.rw-estilos button').forEach(x => { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
    esc.dataset.estilo = estilo; colocar();
  }));
  const play = $('#rwPlay');
  const marcha = v => { clearInterval(auto); auto = null; play.setAttribute('aria-pressed', v); play.setAttribute('aria-label', v ? 'Parar la pasarela' : 'Poner en marcha la pasarela'); play.textContent = v ? '❚❚' : '▶'; if (v) auto = setInterval(() => { if (!abierto && visible && Date.now() - tocado > 5000) ir(i + 1); }, 3200); };
  play.addEventListener('click', () => marcha(!auto));
  let visible = false;
  if ('IntersectionObserver' in window) new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) colocar(); }, { threshold: 0.3 }).observe(esc);
  // deslizar con el dedo o el ratón
  let x0 = null;
  esc.addEventListener('pointerdown', e => { if (e.target.closest('.rw-panel, .rw-pie, .rw-pin')) return; x0 = e.clientX; });
  esc.addEventListener('pointerup', e => { if (x0 == null) return; const dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 45) { abrir(false); ir(i + (dx < 0 ? 1 : -1), true); esc.dataset.arrastre = '1'; setTimeout(() => delete esc.dataset.arrastre, 60); } });
  esc.addEventListener('click', e => { if (esc.dataset.arrastre) { e.stopPropagation(); e.preventDefault(); } }, true);
  esc.addEventListener('keydown', e => { if (e.key === 'ArrowRight') ir(i + 1, true); else if (e.key === 'ArrowLeft') ir(i - 1, true); else if (e.key === 'Escape' && abierto) { abrir(false); } });
  addEventListener('resize', colocar);
  ir(0); marcha(!T.quieto);
})();
