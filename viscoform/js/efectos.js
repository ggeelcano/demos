// Lo propio de la muestra de Viscoform, encima del motor de tienda:
// 1) en la ficha, medida y sensación (o talla) se eligen por separado;
// 2) «Pruébalo en una tienda»: sus distribuidores por provincia, en la portada, en la ficha y en su página;
// 3) opiniones en la ficha, con el formulario para dejar la tuya.
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const pag = document.body.dataset.pag;
  const TIENDAS = window.VF_TIENDAS || {};

  // ---------- 1) opciones en dos grupos ----------
  function dividirOpciones() {
    const grupo = $('.opciones'); if (!grupo) return;
    const bs = $$('button', grupo);
    const partes = bs.map(b => b.textContent.split(' · '));
    if (partes[0].length !== 2) return;
    const SENS = ['Suave', 'Medio firme'];
    const nombre = vals => vals.every(v => SENS.includes(v)) ? 'Sensación' : vals.some(v => /×|cm|^\d/.test(v)) ? 'Medida' : 'Talla';
    const valores = [0, 1].map(k => [...new Set(partes.map(p => p[k]))]);
    const elegido = (bs.find(b => b.getAttribute('aria-pressed') === 'true') || bs[0]).textContent.split(' · ');
    const nuevo = document.createElement('div');
    nuevo.className = 'opciones-2';
    nuevo.innerHTML = valores.map((vals, k) => `<div class="opciones" role="group" aria-labelledby="op2-${k}"><span class="et" id="op2-${k}">${nombre(vals)}</span>
      <div class="ops">${vals.map(v => `<button type="button" data-k="${k}" data-val="${esc(v)}" aria-pressed="${v === elegido[k]}">${esc(v)}</button>`).join('')}</div></div>`).join('');
    grupo.hidden = true;
    grupo.after(nuevo);
    nuevo.addEventListener('click', e => {
      const b = e.target.closest('button[data-k]'); if (!b) return;
      elegido[+b.dataset.k] = b.dataset.val;
      $$(`button[data-k="${b.dataset.k}"]`, nuevo).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      const orig = bs.find(x => x.textContent === elegido.join(' · '));
      if (orig) orig.click();
    });
  }

  // ---------- 2) dónde probarlo ----------
  const mapa = t => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(`${t.n}, ${t.d}, ${t.cp}`);
  let nProbar = 0;
  function probar(caja, modo) {
    const id = 'pb-' + (++nProbar);
    const provs = Object.keys(TIENDAS);
    const total = provs.reduce((n, p) => n + TIENDAS[p].length, 0);
    const corto = modo === 'ficha';
    caja.innerHTML = `${corto ? '<h2 class="pb-tit">¿Quieres probarlo antes?</h2><p class="pb-intro">Está en tiendas de descanso de 15 provincias.</p>' : ''}
      <div class="pb-sel"><label for="${id}">${corto ? 'Busca una tienda cerca de ti' : 'Tu provincia'}</label>
      <select id="${id}"><option value="">${modo === 'todas' ? 'Todas las provincias' : 'Elige tu provincia'}</option>${provs.map(p => `<option>${esc(p)}</option>`).join('')}</select></div>
      <ul class="pb-lista" aria-live="polite"></ul><p class="pb-n"></p>`;
    const sel = $('select', caja), lista = $('.pb-lista', caja), n = $('.pb-n', caja);
    const pintar = () => {
      const p = sel.value;
      const ts = p ? TIENDAS[p].map(t => ({ ...t, p })) : modo === 'todas' ? provs.flatMap(q => TIENDAS[q].map(t => ({ ...t, p: q }))) : [];
      const ver = corto ? ts.slice(0, 4) : ts;
      lista.innerHTML = ver.map(t => `<li><b>${esc(t.n)}</b>${esc(t.d)}<br>${esc(t.cp)}${modo === 'todas' && !p ? ` · ${esc(t.p)}` : ''}<br><a href="${mapa(t)}" target="_blank" rel="noopener">Cómo llegar</a></li>`).join('');
      n.innerHTML = !p && modo !== 'todas' ? `Hay ${total - 1} tiendas, la mayoría en Barcelona, Madrid y Valencia, y también puedes probarlos en nuestra fábrica de La Pobla del Duc.`
        : ts.length > ver.length ? `Y ${ts.length - ver.length} más en ${esc(p)}. <a href="info.html?p=probar">Ver todas</a>` : '';
    };
    sel.onchange = pintar;
    pintar();
  }

  // ---------- 3) opiniones en la ficha ----------
  function opiniones() {
    const desc = $('.f-desc'); if (!desc) return;
    const nom = ($('.f-info h1')?.textContent || '').replace(/^(Colchón|Almohada) /, '');
    const s = document.createElement('section');
    s.className = 'opis-f'; s.setAttribute('aria-labelledby', 'opi-t');
    s.innerHTML = `<h2 class="tit-sec" id="opi-t">Opiniones de clientes</h2>
      <div class="op-caja">
        <div class="op-resumen"><span class="op-est" aria-hidden="true">★★★★★</span><p><b>Todavía no hay opiniones del ${esc(nom)}.</b> Si ya duermes en uno, cuéntanos qué tal.</p>
          <button class="btn bsec op-abrir" type="button" aria-expanded="false" aria-controls="op-form">Escribir una opinión</button></div>
        <form class="op-form" id="op-form" hidden>
          <fieldset class="op-nota"><legend>Tu nota</legend>${[5, 4, 3, 2, 1].map(k => `<input type="radio" name="nota" id="nota${k}" value="${k}" required><label for="nota${k}" title="${k} de 5">★<span class="vh">${k} de 5</span></label>`).join('')}</fieldset>
          <label for="op-t">Tu opinión</label><textarea id="op-t" rows="4" required placeholder="¿Cómo duermes? ¿Qué tal la espalda por la mañana?"></textarea>
          <label for="op-n">Tu nombre</label><input id="op-n" type="text" autocomplete="given-name" required>
          <button class="btn" type="submit">Enviar opinión</button>
        </form>
        <p class="op-ok" hidden role="status">Gracias. La revisamos y la publicamos en unos días.</p>
      </div>
      <p class="op-pie">A los 30 días de recibir tu pedido te escribimos para preguntarte cómo duermes. Solo publicamos opiniones de clientes que lo han comprado.</p>`;
    desc.after(s);
    const abrir = $('.op-abrir', s), form = $('.op-form', s);
    abrir.onclick = () => { form.hidden = !form.hidden; abrir.setAttribute('aria-expanded', String(!form.hidden)); if (!form.hidden) $('#nota5', s).focus(); };
    form.onsubmit = e => { e.preventDefault(); form.hidden = true; abrir.hidden = true; $('.op-ok', s).hidden = false; };
  }

  const css = document.createElement('style');
  css.textContent = `
.opis-f [hidden]{display:none!important}
.opciones-2 .opciones{margin:16px 0}
.f-probar{margin-top:22px;padding:18px;border:1px solid var(--borde);border-radius:8px;background:var(--fondo-2)}
.f-probar .pb-tit{font-size:18px;margin:0 0 2px}
.f-probar .pb-intro{font-size:14px;color:var(--gris);margin:0 0 12px}
.f-probar .pb-lista{grid-template-columns:1fr 1fr}
.f-probar .pb-n{font-size:13px}
.opis-f{padding:10px 0 40px}
.op-caja{border:1px solid var(--borde);border-radius:8px;padding:22px;max-width:820px}
.op-resumen{display:flex;align-items:center;gap:18px;flex-wrap:wrap}
.op-resumen p{margin:0;flex:1;min-width:220px}
.op-est{font-size:26px;letter-spacing:3px;color:#d3d9e2}
.op-form{display:grid;gap:8px;margin-top:20px;max-width:560px}
.op-form label{font-weight:600;font-size:14px}
.op-form textarea,.op-form input[type=text]{border:1px solid #b9c1cc;border-radius:6px;padding:10px 12px;font-size:16px;width:100%}
.op-form .btn{justify-self:start;margin-top:6px}
.op-nota{border:0;padding:0;margin:0;display:flex;flex-direction:row-reverse;justify-content:flex-end;gap:2px}
.op-nota legend{font-weight:600;font-size:14px;margin-bottom:4px;float:left;width:100%}
.op-nota input{position:absolute;opacity:0;width:1px;height:1px}
.op-nota label{font-size:30px;line-height:1;color:#c9d0da;cursor:pointer;padding:2px}
.op-nota input:checked~label,.op-nota label:hover,.op-nota label:hover~label{color:#f2a900}
.op-nota input:focus-visible+label{outline:2px solid var(--foco);outline-offset:1px}
.op-ok{margin:14px 0 0;font-weight:600;color:var(--ok)}
.op-pie{font-size:14px;color:var(--gris);margin-top:12px;max-width:820px}
@media (max-width:600px){.f-probar .pb-lista{grid-template-columns:1fr}.op-caja{padding:16px}}`;
  document.head.appendChild(css);

  if (pag === 'producto') {
    dividirOpciones();
    const info = $('.f-info');
    if (info) { const c = document.createElement('div'); c.className = 'f-probar'; info.appendChild(c); probar(c, 'ficha'); }
    opiniones();
  }
  $$('[data-probar]').forEach(c => probar(c, c.dataset.probar || 'portada'));
})();
