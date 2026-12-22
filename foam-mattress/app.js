// Menú, fotos, hoja de pedido y peticiones por WhatsApp o correo. No manda nada a ningún servidor.
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const WA = '34693001428', CORREO = 'pedidos@foammattress.es', CLAVE = 'fm-hoja';
  const leer = () => { try { return Object.assign({ colchones: {}, piezas: [] }, JSON.parse(localStorage.getItem(CLAVE))); } catch { return { colchones: {}, piezas: [] }; } };
  let hoja = leer();
  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(hoja)); } catch { /* sin almacenamiento: vale para esta visita */ } cuenta(); };
  const uds = () => Object.values(hoja.colchones).reduce((a, b) => a + b, 0) + hoja.piezas.reduce((a, p) => a + p.n, 0);
  const cuenta = () => $$('[data-cuenta]').forEach(b => { const n = uds(); b.textContent = n; b.hidden = !n; });
  const abrirWa = t => window.open(`https://wa.me/${WA}?text=${encodeURIComponent(t)}`, '_blank', 'noopener');
  const plural = (n, s, p) => `${n} ${n === 1 ? s : p}`;
  const entero = (v, min) => Math.min(999, Math.max(min, Math.round(Number(v)) || min));

  let reloj;
  const avisar = html => { const a = $('.aviso'); a.innerHTML = html; a.classList.add('ver'); clearTimeout(reloj); reloj = setTimeout(() => a.classList.remove('ver'), 4500); };

  // menú del móvil
  const cab = $('.cab'), hamb = $('.hamb');
  const menu = ab => { cab.classList.toggle('abierta', ab); hamb.setAttribute('aria-expanded', ab); hamb.setAttribute('aria-label', ab ? 'Cerrar el menú' : 'Abrir el menú'); };
  hamb.addEventListener('click', () => menu(!cab.classList.contains('abierta')));
  $$('#menu a').forEach(a => a.addEventListener('click', () => menu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape' && cab.classList.contains('abierta')) { menu(false); hamb.focus(); } });

  // botones − y + (sirven en toda la web)
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-menos],[data-mas]'); if (!b) return;
    const i = $('input', b.parentElement), min = Number(i.min) || 0;
    i.value = entero(Number(i.value) + (b.hasAttribute('data-mas') ? 1 : -1), min);
    i.dispatchEvent(new Event('input', { bubbles: true }));
  });

  // colchones: pedir precio o añadir a la hoja
  $$('[data-prod]').forEach(p => {
    const n = p.dataset.prod, med = () => $('.medidas input:checked', p).value, cu = () => { const i = $('[data-unidades]', p); return i ? entero(i.value, 1) : 1; };
    $('[data-pedir]', p).addEventListener('click', () => abrirWa(`Hola, quiero precio del colchón ${n} de ${med()} cm${cu() > 1 ? `, ${cu()} unidades` : ''}.`));
    const h = $('[data-a-hoja]', p);
    if (h) h.addEventListener('click', () => {
      const k = `${n}|${med()}`; hoja.colchones[k] = entero((hoja.colchones[k] || 0) + cu(), 1); guardar();
      avisar(`Añadido: ${cu()} × ${n} de ${med()}. <a href="pedido.html">Ver la hoja</a>`);
    });
  });

  // espuma a medida
  const f = $('[data-espuma]');
  if (f) {
    const lado = k => $(`[data-lado=${k}]`, f), num = k => $('.num input', lado(k)), barra = k => $('[type=range]', lado(k));
    const valor = k => { const i = num(k), v = Number(String(i.value).replace(',', '.')); return Math.min(Number(i.max), Math.max(Number(i.min), v || Number(i.min))); };
    const cm = v => String(Math.round(v * 10) / 10).replace('.', ',');
    const datos = () => ({ forma: f.forma.value, firmeza: f.firmeza.value, largo: valor('largo'), ancho: valor('ancho'), grosor: valor('grosor'), n: entero($('[data-piezas]', f).value, 1) });
    const texto = d => `${d.forma === 'redonda' ? `redonda de ${cm(d.largo)} cm de diámetro y ${cm(d.grosor)} cm de grosor` : `${d.forma === 'esquina' ? 'con una esquina cortada' : 'rectangular'} de ${cm(d.largo)} × ${cm(d.ancho)} × ${cm(d.grosor)} cm`}${d.firmeza ? `, firmeza ${d.firmeza}` : ''}`;
    const pinta = () => {
      const d = datos();
      lado('ancho').hidden = d.forma === 'redonda'; $('label', lado('largo')).textContent = d.forma === 'redonda' ? 'Diámetro' : 'Largo';
      $('[data-resumen]').textContent = `${plural(d.n, 'pieza', 'piezas')} ${texto(d)}`;
      dispatchEvent(new CustomEvent('espuma', { detail: d })); window.__espuma = d;
    };
    ['largo', 'ancho', 'grosor'].forEach(k => {
      num(k).addEventListener('input', () => { barra(k).value = valor(k); pinta(); });
      num(k).addEventListener('change', () => { num(k).value = Math.round(valor(k) * 10) / 10; pinta(); });
      barra(k).addEventListener('input', () => { num(k).value = barra(k).value; pinta(); });
    });
    f.addEventListener('change', pinta); $('[data-piezas]', f).addEventListener('input', pinta);
    f.addEventListener('submit', e => { e.preventDefault(); const d = datos(); abrirWa(`Hola, quiero precio de espuma a medida: ${plural(d.n, 'pieza', 'piezas')} ${texto(d)}.${d.firmeza ? '' : ' No sé qué firmeza me conviene.'}`); });
    $('[data-a-hoja]', f).addEventListener('click', () => { const d = datos(); hoja.piezas.push({ n: d.n, t: texto(d) }); guardar(); avisar('Pieza añadida. <a href="pedido.html">Ver la hoja</a>'); });
    const USOS = { palet: [120, 80, 12], colchon: [190, 135, 20], asiento: [50, 50, 8] };
    const usar = u => { if (!USOS[u]) return; f.forma.value = 'rectangular'; ['largo', 'ancho', 'grosor'].forEach((k, i) => { num(k).value = barra(k).value = USOS[u][i]; }); pinta(); };
    $$('[data-uso]').forEach(a => a.addEventListener('click', () => usar(a.dataset.uso)));
    usar(new URLSearchParams(location.search).get('uso')); pinta();
  }

  // hoja de pedido
  const h = $('[data-hoja]');
  if (h) {
    const lista = $('[data-piezas-lista]'), total = $('[data-total]');
    const pintaPiezas = () => {
      lista.replaceChildren(...(hoja.piezas.length ? hoja.piezas.map((p, i) => {
        const li = document.createElement('li'), s = document.createElement('span'), b = document.createElement('button');
        s.textContent = `${plural(p.n, 'pieza', 'piezas')} ${p.t}`; b.type = 'button'; b.textContent = 'Quitar'; b.setAttribute('aria-label', `Quitar ${s.textContent}`);
        b.addEventListener('click', () => { hoja.piezas.splice(i, 1); guardar(); todo(); }); li.append(s, b); return li;
      }) : [Object.assign(document.createElement('li'), { textContent: 'Todavía no hay ninguna pieza.' })]));
    };
    const pintaTotal = () => {
      const c = Object.values(hoja.colchones).reduce((a, b) => a + b, 0), p = hoja.piezas.reduce((a, x) => a + x.n, 0);
      total.textContent = c + p ? [c && plural(c, 'colchón', 'colchones'), p && plural(p, 'pieza de espuma', 'piezas de espuma')].filter(Boolean).join(' y ') : 'La hoja está vacía.';
    };
    const todo = () => { $$('[data-linea]').forEach(i => { i.value = hoja.colchones[i.dataset.linea] || 0; }); pintaPiezas(); pintaTotal(); };
    $$('[data-linea]').forEach(i => i.addEventListener('input', () => {
      const n = entero(i.value, 0); if (n) hoja.colchones[i.dataset.linea] = n; else delete hoja.colchones[i.dataset.linea];
      guardar(); pintaTotal();
    }));
    $('[data-vaciar]').addEventListener('click', () => { hoja = { colchones: {}, piezas: [] }; guardar(); todo(); });
    h.addEventListener('submit', e => {
      e.preventDefault();
      if (!uds()) { avisar('Pon al menos una unidad antes de enviarla.'); return; }
      const d = new FormData(h), l = [`Pedido de ${d.get('nombre')}`, ''];
      $$('[data-linea]').forEach(i => { const n = hoja.colchones[i.dataset.linea]; if (n) l.push(`${n} × ${i.dataset.linea.replace('|', ' ')}`); });
      hoja.piezas.forEach(p => l.push(`${plural(p.n, 'pieza', 'piezas')} de espuma ${p.t}`));
      l.push('', `Teléfono: ${d.get('telefono')}`); if (d.get('poblacion')) l.push(`Población: ${d.get('poblacion')}`); if (d.get('notas')) l.push(`Observaciones: ${d.get('notas')}`);
      if (e.submitter && e.submitter.value === 'correo') location.href = `mailto:${CORREO}?subject=${encodeURIComponent(l[0])}&body=${encodeURIComponent(l.join('\r\n'))}`;
      else abrirWa(l.join('\n'));
    });
    todo();
  }

  cuenta();
})();
