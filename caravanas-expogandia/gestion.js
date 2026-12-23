/* Datos que cambian desde el panel: vehículos, alquiler y reservas.
   En esta demo se guardan en el navegador; en la web definitiva van a una base de datos. */
window.GG = (function () {
  const K = 'expogandia-panel', RAIZ = document.documentElement.dataset.raiz || '';
  const MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const p2 = n => String(n).padStart(2, '0');
  const num = s => { const [a, b, c] = s.split('-'); return Date.UTC(+a, b - 1, +c) / 864e5; };
  const iso = n => { const d = new Date(n * 864e5); return `${d.getUTCFullYear()}-${p2(d.getUTCMonth() + 1)}-${p2(d.getUTCDate())}`; };
  const hoy = () => { const d = new Date(); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`; };
  const mas = (s, n) => iso(num(s) + n), dias = (a, b) => num(b) - num(a) + 1;
  const semana = s => (new Date(num(s) * 864e5).getUTCDay() + 6) % 7; /* 0 = lunes */
  const dia = s => { const [a, b, c] = s.split('-'); return `${+c} de ${MES[b - 1]}` + (num(s) - num(hoy()) > 330 ? ` de ${a}` : ''); };
  const rango = (a, b) => {
    if (a === b) return 'el ' + dia(a);
    const [ya, ma, da] = a.split('-'), [yb, mb] = b.split('-');
    return ya === yb && ma === mb ? `del ${+da} al ${dia(b)}` : ya === yb ? `del ${+da} de ${MES[ma - 1]} al ${dia(b)}` : `del ${dia(a)} al ${dia(b)}`;
  };
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const eur = n => n.toLocaleString('es-ES', { useGrouping: 'always' }) + ' €';
  const mt = cm => (cm / 100).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' m';

  /* reservas de ejemplo, siempre a partir de hoy */
  function ejemplo() {
    const h = hoy(); let n = 0;
    const r = (veh, a, b, estado, mas2) => ({ id: 'e' + ++n, veh, de: mas(h, a), a: mas(h, b), estado, nombre: 'Reserva de ejemplo', tel: '', personas: 2, nota: '', ej: 1, ...mas2 });
    return {
      cambios: { 400: { alquiler: true }, 410: { alquiler: true }, 391: { alquiler: true }, 424: { alquiler: true } }, nuevos: [],
      reservas: [
        r(400, 6, 12, 'confirmada'), r(400, 27, 33, 'confirmada'), r(400, 60, 69, 'confirmada'),
        r(410, 3, 9, 'confirmada'), r(410, 38, 44, 'confirmada'),
        r(391, 14, 23, 'confirmada'), r(391, 34, 36, 'bloqueo', { nombre: 'Taller' }),
        r(424, 9, 13, 'confirmada'), r(424, 45, 55, 'confirmada'),
        r(410, 16, 22, 'pendiente', { nombre: 'Cliente de ejemplo', nota: '¿Lleva portabicicletas?' }),
        r(400, 40, 47, 'pendiente', { nombre: 'Cliente de ejemplo', personas: 5, nota: 'Vamos con tres niños.' })
      ]
    };
  }
  let d;
  const lee = () => { try { d = JSON.parse(localStorage.getItem(K)) || ejemplo(); } catch (e) { d = ejemplo(); } };
  lee();
  const BASE = window.VEH || [];
  /* todos los vehículos con los cambios del panel puestos */
  const todos = () => [...d.nuevos, ...BASE].map(v => ({ venta: true, alquiler: false, ...v, ...(d.cambios[v.id] || {}) }));
  const foto = v => v.foto || `${RAIZ}img/e/${v.id}.webp`;
  const url = v => v.nuevo ? `${RAIZ}v/ficha.html?id=${v.id}` : `${RAIZ}v/${v.slug}.html`;
  const nom = v => v.marca + ' ' + v.modelo;
  const firmes = veh => d.reservas.filter(r => r.veh === veh && r.estado !== 'pendiente');
  const G = {
    RAIZ, MES, num, iso, hoy, mas, dias, semana, dia, rango, esc, eur, mt, foto, url, nom, todos,
    get d() { return d; },
    alquiler: () => todos().filter(v => v.alquiler && !v.fuera),
    ocupada: (veh, s) => firmes(veh).find(r => r.de <= s && s <= r.a),
    choque: (veh, de, a, sin) => firmes(veh).filter(r => r.id !== sin && r.de <= a && de <= r.a).sort((x, y) => x.de < y.de ? -1 : 1)[0],
    cambia(id, c) { d.cambios[id] = { ...(d.cambios[id] || {}), ...c }; return G.guarda(); },
    guarda() { try { localStorage.setItem(K, JSON.stringify(d)); return true; } catch (e) { lee(); return false; } },
    reinicia() { localStorage.removeItem(K); lee(); },
    alCambiar(f) { window.addEventListener('storage', e => { if (e.key === K || e.key === null) { lee(); f(); } }); }
  };

  /* lo que ve el público: sin los quitados, con sus precios y con los nuevos */
  const vis = todos().filter(v => v.venta && !v.fuera); window.VEH = vis;
  const por = new Map(todos().map(v => [v.id, v]));
  const SEL = v => v.estado === 'vendida' ? ['gr', 'Vendida'] : v.estado === 'proxima' ? ['az', 'Próximamente'] : v.estado === 'ocasion' ? ['az', 'Ocasión' + (v.ano ? ' ' + v.ano : '')] : v.estado === 'km0' ? ['', 'Km 0'] : null;
  const precio = v => v.estado === 'vendida' ? '<b>Vendida</b>' : v.precio ? `<b>${eur(v.precio)}</b>` : '<b>Precio a consultar</b>';
  const datos = v => [[v.L ? mt(v.L) : '', 'de largo'], v.estado === 'ocasion' && v.km ? [v.km.toLocaleString('es-ES', { useGrouping: 'always' }) + ' km', 'de uso'] : [v.viaje ? v.viaje + ' plazas' : '', 'para viajar'], [v.noche || '', 'para dormir']].filter(x => x[0]);
  G.datos = datos;
  document.querySelectorAll('.v[data-id]').forEach(c => {
    const v = por.get(+c.dataset.id), x = d.cambios[c.dataset.id]; if (!v) return;
    if (v.fuera || !v.venta) { c.remove(); return; }
    if (!x || (x.precio === undefined && x.estado === undefined)) return;
    c.querySelector('.v-p').innerHTML = precio(v); c.classList.toggle('vend', v.estado === 'vendida');
    if (x.estado !== undefined) { const s = c.querySelector('.sello'), n = SEL(v); if (s) s.remove(); if (n) c.querySelector('.v-f').insertAdjacentHTML('beforeend', `<span class="sello ${n[0]}">${n[1]}</span>`); }
  });
  const lista = document.querySelector('#lista');
  if (lista) lista.insertAdjacentHTML('afterbegin', vis.filter(v => v.nuevo).map(v => {
    const s = SEL(v); return `<article class="v${v.estado === 'vendida' ? ' vend' : ''}" data-id="${v.id}"><div class="v-f"><img src="${foto(v)}" alt="${esc(nom(v))}">${s ? `<span class="sello ${s[0]}">${s[1]}</span>` : ''}</div><div class="v-d"><h2><a href="${url(v)}">${esc(nom(v))}</a></h2><p class="v-var">${esc(v.variante)}</p><dl class="v-m">${datos(v).map(x => `<div><dt>${x[1]}</dt><dd>${esc(x[0])}</dd></div>`).join('')}</dl><p class="v-p" style="margin-bottom:0">${precio(v)}</p><label class="cmp"><input type="checkbox" value="${v.id}"> Comparar</label></div></article>`;
  }).join(''));

  /* ficha de un vehículo de la casa con el precio o el estado cambiados */
  const slug = (location.pathname.match(/\/v\/([^/]+)\.html$/) || [])[1];
  if (slug && slug !== 'ficha') {
    const b = BASE.find(x => x.slug === slug), v = b && por.get(b.id), x = b && d.cambios[b.id], pre = document.querySelector('.caja .pre');
    if (x && pre && (x.precio !== undefined || x.estado === 'vendida')) { pre.textContent = v.estado === 'vendida' ? 'Vendida' : v.precio ? eur(v.precio) : 'Precio a consultar'; document.querySelectorAll('.caja .des').forEach(t => t.remove()); }
    if (v && (v.fuera || !v.venta) && pre) pre.textContent = 'Ya no está a la venta';
  }
  /* ficha de un vehículo subido desde el panel */
  const caja = document.querySelector('#nueva');
  if (caja) {
    const v = vis.find(x => x.nuevo && x.id === +new URLSearchParams(location.search).get('id'));
    if (!v) caja.innerHTML = '<div class="vacio" style="margin:40px 0 112px"><h1 style="font-size:30px;margin-bottom:12px">Este vehículo ya no está</h1><p>Se ha vendido o lo hemos quitado de la web.</p><a class="b b-azul" href="../vehiculos.html">Ver los que hay ahora</a></div>';
    else {
      const T = { autocaravana: 'Autocaravana', camper: 'Camper', caravana: 'Caravana' }[v.tipo], fs = v.fotos && v.fotos.length ? v.fotos : [foto(v)];
      const f = [['Tipo', T], ['Año', v.ano], ['Kilómetros', v.km ? v.km.toLocaleString('es-ES', { useGrouping: 'always' }) + ' km' : ''], ['Cambio', v.cambio], ['Plazas para viajar', v.viaje], ['Plazas para dormir', v.noche], ['Largo', v.L ? mt(v.L) : ''], ['Alto', v.H ? mt(v.H) : '']].filter(x => x[1]);
      document.title = nom(v) + ' | Caravanas Expo-Gandia'; const s = SEL(v);
      caja.innerHTML = `<p class="miga"><a href="../index.html">Inicio</a> / <a href="../vehiculos.html">Vehículos</a> / ${esc(nom(v))}</p>
<div class="fic" style="padding-bottom:112px"><div><div class="esc"><img src="${fs[0]}" alt="${esc(nom(v))}">${s ? `<span class="sello ${s[0]}">${s[1]}</span>` : ''}</div><div class="gal">${fs.map((x, i) => `<button type="button" style="--p:1.333" aria-label="Ampliar foto ${i + 1}"><img src="${x}" alt="${esc(nom(v))}, foto ${i + 1}"></button>`).join('')}</div>${v.texto ? `<p style="font-size:21px;font-weight:300;line-height:1.55;max-width:56ch;margin:44px 0 0;white-space:pre-line">${esc(v.texto)}</p>` : ''}</div>
<aside class="caja"><h1>${esc(nom(v))}</h1><p class="v-var">${esc(v.variante)}</p><p class="pre">${v.estado === 'vendida' ? 'Vendida' : v.precio ? eur(v.precio) : 'Precio a consultar'}</p>
<a class="b b-ama b-ancho" target="_blank" rel="noopener" href="https://wa.me/34637117525?text=${encodeURIComponent(`Hola, me interesa la ${nom(v)}${v.precio ? ', de ' + eur(v.precio) : ''}. ¿Sigue disponible?`)}">Preguntar por WhatsApp</a><a class="b b-lin b-ancho" href="${v.alquiler ? '../alquiler.html' : 'tel:+34962877780'}">${v.alquiler ? 'Ver los días de alquiler' : '96 287 77 80'}</a>
<dl class="cla">${f.map(x => `<div><dt>${x[0]}</dt><dd>${esc(x[1])}</dd></div>`).join('')}</dl><label class="cmp cmp-f"><input type="checkbox" value="${v.id}"> Añadir al comparador</label></aside></div>`;
    }
  }
  return G;
})();
