// Pedido rápido por referencia (info.html?p=pedido): escribir o pegar referencias y cantidades y pasarlo todo a la cesta.
// Usa el catálogo real (window.PRODUCTOS): 920 de sus 1.057 artículos tienen referencia.
(function () {
  const raiz = document.getElementById('pedido-rapido');
  if (!raiz) return;
  const P = window.PRODUCTOS || [], T = window.TIENDA || {};
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/(\d)\s+(w|v|mm|m)\b/g, '$1$2');
  const eur = n => n.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
  const porRef = new Map(P.filter(p => p.sku).map(p => [norm(p.sku), p]));
  const textoBusca = new Map(P.map(p => [p.id, norm(p.n + ' ' + (p.sku || '') + ' ' + (p.cd || ''))]));
  const SINON = { bombilla: 'lampara', bombillas: 'lampara', magneto: 'magnetotermico', enchufe: 'base' };
  const etiqueta = p => (p.sku ? p.sku + ' · ' : '') + p.n;
  const porEtiqueta = new Map(P.map(p => [norm(etiqueta(p)), p]));

  raiz.innerHTML = `
    <div class="pr-pegar">
      <label for="pr-lista">Pega tu lista</label>
      <textarea id="pr-lista" rows="4" placeholder="01AZ0001 4&#10;0472103 12&#10;magnetotermico 2p 16a 3"></textarea>
      <div class="pr-pegar-pie"><p>Una línea por artículo: la referencia o el nombre, y la cantidad. Vale copiar y pegar desde un Excel o un correo.</p>
      <button class="btn bsec" type="button" id="pr-leer">Pasar a la tabla</button></div>
    </div>
    <div class="pr-cab" aria-hidden="true"><span>Referencia o producto</span><span>Cantidad</span><span>Total</span><span></span></div>
    <ol class="pr-filas" aria-label="Líneas del pedido"></ol>
    <button type="button" class="pr-mas">Añadir otra línea</button>
    <div class="pr-pie"><p>Total <b id="pr-total">0,00 €</b> <small>IVA incl.</small><span id="pr-cuenta"></span></p><button class="btn" type="button" id="pr-cesta" disabled>Añadir todo a la cesta</button></div>
    <datalist id="pr-dl">${P.filter(p => p.st !== 'ago').map(p => `<option value="${esc(etiqueta(p))}"></option>`).join('')}</datalist>`;
  const filas = raiz.querySelector('.pr-filas');
  let n = 0;

  function buscar(txt) {
    const t = norm(txt).trim(); if (!t) return { p: null, opciones: [] };
    const exacta = porEtiqueta.get(t) || porRef.get(t) || porRef.get(t.split(/\s+/)[0]);
    if (exacta) return { p: exacta, opciones: [] };
    const ks = t.split(/[\s,;·]+/).filter(Boolean).map(k => SINON[k] || k);
    const ok = P.filter(p => ks.every(k => textoBusca.get(p.id).includes(k))).sort((a, b) => (a.st === 'ago') - (b.st === 'ago') || a.n.length - b.n.length);
    return ok.length === 1 ? { p: ok[0], opciones: [] } : { p: null, opciones: ok.slice(0, 4), total: ok.length };
  }

  function fila(texto = '', q = 1) {
    const i = ++n, li = document.createElement('li');
    li.className = 'pr-fila';
    li.innerHTML = `<div class="pr-art"><label class="vh" for="pr-r${i}">Referencia o producto, línea ${i}</label>
        <input id="pr-r${i}" class="pr-ref" list="pr-dl" autocomplete="off" placeholder="Referencia o nombre" value="${esc(texto)}"><div class="pr-info" aria-live="polite"></div></div>
      <div class="pr-q"><label class="vh" for="pr-q${i}">Cantidad, línea ${i}</label><button type="button" class="pr-menos" aria-label="Una menos">−</button><input id="pr-q${i}" type="number" inputmode="numeric" min="1" value="${q}"><button type="button" class="pr-uno" aria-label="Una más">+</button></div>
      <div class="pr-tot"></div>
      <button type="button" class="pr-quitar" aria-label="Quitar la línea ${i}">×</button>`;
    filas.appendChild(li);
    resolver(li);
    return li;
  }

  function resolver(li) {
    const inp = li.querySelector('.pr-ref'), info = li.querySelector('.pr-info');
    const r = buscar(inp.value);
    li._p = r.p; li._v = 0;
    if (!inp.value.trim()) { info.innerHTML = ''; li.className = 'pr-fila'; }
    else if (r.p) {
      const p = r.p, vs = p.v || [];
      li._v = vs[0]?.id || 0;
      info.innerHTML = `<img src="${esc(p.i[0])}" alt="" width="44" height="44"><div><a href="producto.html?p=${encodeURIComponent(p.s)}" target="_blank" rel="noopener">${esc(p.n)}</a>
        ${p.sku ? `<small>Ref. ${esc(p.sku)}</small>` : ''}<small class="disp ${p.st}">${p.st === 'ago' ? 'Agotado' : 'En stock'}</small>
        ${vs.length > 1 ? `<select class="pr-var" aria-label="${esc(T.textoElegir || 'Elegir opción')}">${vs.map(v => `<option value="${v.id}"${v.st === 'ago' ? ' disabled' : ''}>${esc(v.a)} · ${eur(v.p)}${v.st === 'ago' ? ' (agotado)' : ''}</option>`).join('')}</select>` : ''}</div>`;
      const pv = vs.find(v => v.st !== 'ago'); if (pv) { li._v = pv.id; const s = info.querySelector('.pr-var'); if (s) s.value = pv.id; }
      li.className = 'pr-fila ' + (p.st === 'ago' ? 'mal' : 'bien');
    } else if (r.opciones.length) {
      info.innerHTML = `<p>${r.total > 4 ? `${r.total} artículos coinciden; afina más o elige uno:` : '¿Cuál de estos?'}</p>${r.opciones.map(p => `<button type="button" class="pr-opc" data-et="${esc(etiqueta(p))}">${esc(p.n)} <small>${eur(p.p)}</small></button>`).join('')}`;
      li.className = 'pr-fila duda';
    } else { info.innerHTML = '<p>No encontramos ningún artículo así. Revisa la referencia o llámanos al <a href="tel:+34954519521">954 51 95 21</a>.</p>'; li.className = 'pr-fila mal'; }
    total();
  }

  function precio(li) { const p = li._p; if (!p) return 0; const v = (p.v || []).find(x => x.id === li._v); return v ? v.p : p.p; }
  function total() {
    let t = 0, k = 0;
    filas.querySelectorAll('.pr-fila').forEach(li => {
      const q = Math.max(1, parseInt(li.querySelector('[type=number]').value) || 1), u = precio(li);
      const vale = li._p && li._p.st !== 'ago';
      li.querySelector('.pr-tot').innerHTML = li._p ? `${eur(u * q)}${q > 1 ? `<small>${eur(u)} / ud.</small>` : ''}` : '';
      if (vale) { t += u * q; k++; }
    });
    raiz.querySelector('#pr-total').textContent = eur(t);
    raiz.querySelector('#pr-cuenta').textContent = k ? ` · ${k} ${k === 1 ? 'artículo' : 'artículos'}` : '';
    raiz.querySelector('#pr-cesta').disabled = !k;
  }

  raiz.addEventListener('change', e => {
    const li = e.target.closest('.pr-fila'); if (!li) return;
    if (e.target.matches('.pr-ref')) resolver(li);
    else if (e.target.matches('.pr-var')) { li._v = +e.target.value; total(); }
    else total();
  });
  raiz.addEventListener('input', e => {
    const li = e.target.closest('.pr-fila');
    if (li && e.target.matches('.pr-ref') && porEtiqueta.has(norm(e.target.value))) resolver(li); // elegido de la lista
    if (li && e.target.matches('[type=number]')) total();
  });
  raiz.addEventListener('keydown', e => {
    if (e.key === 'Enter' && e.target.matches('.pr-ref')) {
      e.preventDefault(); const li = e.target.closest('.pr-fila'); resolver(li);
      if (li._p) { const sig = li.nextElementSibling || fila(); sig.querySelector('.pr-ref').focus(); }
    }
  });
  raiz.addEventListener('click', e => {
    const li = e.target.closest('.pr-fila');
    if (e.target.closest('.pr-opc')) { li.querySelector('.pr-ref').value = e.target.closest('.pr-opc').dataset.et; resolver(li); li.querySelector('[type=number]').focus(); return; }
    if (e.target.closest('.pr-quitar')) { li.remove(); if (!filas.children.length) fila(); total(); return; }
    if (e.target.closest('.pr-menos, .pr-uno')) { const q = li.querySelector('[type=number]'); q.value = Math.max(1, (parseInt(q.value) || 1) + (e.target.closest('.pr-uno') ? 1 : -1)); total(); return; }
    if (e.target.closest('.pr-mas')) { fila().querySelector('.pr-ref').focus(); return; }
    if (e.target.closest('#pr-leer')) { leerLista(); return; }
    if (e.target.closest('#pr-cesta')) aCesta();
  });

  function leerLista() {
    const ta = raiz.querySelector('#pr-lista');
    const lineas = ta.value.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
    if (!lineas.length) { ta.focus(); return; }
    // quitar las líneas vacías que haya en la tabla
    filas.querySelectorAll('.pr-fila').forEach(li => { if (!li.querySelector('.pr-ref').value.trim()) li.remove(); });
    for (const l of lineas) {
      let m = l.match(/^(\d{1,4})\s*(?:x|uds?\.?|unidades)\s+(.+)$/i), txt = l, q = 1;
      if (m) { q = +m[1]; txt = m[2]; }
      else if ((m = l.match(/^(.+?)[\s;,\t]+(?:x\s*)?(\d{1,4})\s*(?:uds?\.?|unidades)?$/i))) { txt = m[1]; q = +m[2]; }
      // una referencia de solo números no es una cantidad
      if (porRef.has(norm(l))) { txt = l; q = 1; }
      fila(txt.trim(), Math.max(1, q));
    }
    ta.value = '';
    filas.lastElementChild.scrollIntoView({ block: 'nearest' });
  }

  function aCesta() {
    const clave = 'cesta-' + T.slug;
    let c = []; try { c = JSON.parse(localStorage.getItem(clave)) || []; } catch { }
    filas.querySelectorAll('.pr-fila').forEach(li => {
      if (!li._p || li._p.st === 'ago') return;
      const q = Math.max(1, parseInt(li.querySelector('[type=number]').value) || 1);
      const l = c.find(x => x.id === li._p.id && x.v === li._v);
      if (l) l.q += q; else c.push({ id: li._p.id, v: li._v, q });
    });
    localStorage.setItem(clave, JSON.stringify(c));
    location.href = 'cesta.html';
  }

  for (let k = 0; k < 3; k++) fila();
})();
