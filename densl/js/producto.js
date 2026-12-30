import { $, $$, F, P, porId, foto, esc, pon, tarjeta } from './web.js';
const id = +new URLSearchParams(location.search).get('id'), p = porId.get(id);
if (!p) { $('#pro').innerHTML = '<div class="nada"><h1>Este producto no está</h1><p>Puede que haya cambiado de nombre. Búscalo arriba o mira el catálogo.</p><a class="bt" href="catalogo.html">Ir al catálogo</a></div>'; $$('.fic,#s-rel,.sec.g').forEach(e => { e.hidden = true; }); }
else {
  const f = F[p[4]], s = f.s.find(x => p[5].includes(x[0])); document.title = `${p[2]} | DENSL`; $('meta[name=description]').content = p[7]; $('#tit').textContent = p[2]; $('#su').textContent = p[3]; $('#su').hidden = !p[3];
  $('#mig').innerHTML = `<li><a href="index.html">Inicio</a></li><li><a href="catalogo.html?f=${f.slug}">${f.n}</a></li>${s ? `<li><a href="catalogo.html?f=${f.slug}&s=${s[0]}">${s[1]}</a></li>` : ''}`; $$('.nav .f')[p[4]]?.setAttribute('aria-current', 'true');
  const gr = $('#gr'), pone = k => { gr.src = foto(p, k); gr.alt = p[2]; $$('#min button').forEach(b => b.setAttribute('aria-current', +b.dataset.k === k)); };
  if (p[6].length > 1) $('#min').innerHTML = p[6].map((k, i) => `<button type="button" data-k="${k}" aria-label="Foto ${i + 1}"><img src="${foto(p, k)}" alt="" width="76" height="76"></button>`).join('');
  $('#min').addEventListener('click', e => { const b = e.target.closest('button'); if (b) pone(+b.dataset.k); }); pone(p[6][0] || 0);
  const u = $('#u'), n = () => Math.max(1, Math.min(99999, Math.round(+u.value || 1))); $('#menos').onclick = () => { u.value = Math.max(1, n() - 1); }; $('#mas1').onclick = () => { u.value = n() + 1; }; u.onchange = () => { u.value = n(); }; $('#anade').onclick = () => pon(id, n());
  const mismo = x => x[0] !== id && (s ? x[5].includes(s[0]) : x[4] === p[4]); const rel = P.filter(mismo).slice(0, 4); $('#rel').innerHTML = rel.map(x => tarjeta(x)).join(''); $('#s-rel').hidden = !rel.length;
  fetch(`fichas/${id}.json`).then(r => r.ok ? r.json() : Promise.reject(r.status)).then(d => {
    $('#co').innerHTML = d.cor.slice(0, 4).map(t => `<p>${esc(t)}</p>`).join('') + ([564, 573, 582, 8841, 8792].includes(id) ? '<p><a class="bt cla" href="index.html#valla3d">Verla en 3D con tu color y tu escudo</a></p>' : '');
    const fila = r => r[1] ? `<tr><th scope="row">${esc(r[0])}</th><td>${esc(r[1])}</td></tr>` : `<tr><th scope="row" colspan="2">${esc(r[0])}</th></tr>`;
    $('#esp').innerHTML = (d.esp.length ? `<table class="tab">${d.esp.map(fila).join('')}</table>` : '') + d.mat.map(m => `<table class="tab" style="margin-top:22px"><thead><tr>${m[0].map(c => `<th scope="col" style="width:auto">${esc(c)}</th>`).join('')}</tr></thead>${m.slice(1).map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</table>`).join('');
    if (!d.esp.length && !d.mat.length) $('#s-esp').innerHTML = '<h2>Características</h2><p>Pídenos la ficha técnica en el 938 613 772.</p>';
    if (d.pdf.length) { $('#pdf').innerHTML = d.pdf.map(x => `<a href="${esc(x[1])}" target="_blank" rel="noopener">${esc(x[0])} <small>(PDF)</small></a>`).join(''); $('#s-pdf').hidden = false; }
    const v = d.vid[0]; if (v) { $('#vid').innerHTML = v.startsWith('yt:') ? `<a class="bt cla" href="https://www.youtube.com/watch?v=${v.slice(3)}" target="_blank" rel="noopener">Ver el vídeo en YouTube</a>` : `<video controls preload="none" playsinline poster="${foto(p, p[6][0] || 0)}" style="width:100%;background:#fff;border-radius:4px" src="${esc(v)}"></video>`; $('#s-vid').hidden = false; }
    let h = '', ul = false; const vis = new Set(d.cor); for (const [t, x] of d.blo) { if (vis.has(x)) continue; vis.add(x); if (t === 'l') { if (!ul) { h += '<ul>'; ul = true; } const m = x.match(/^([^:]{3,44}):\s*(.+)$/); h += m ? `<li><b>${esc(m[1])}:</b> ${esc(m[2])}</li>` : `<li>${esc(x)}</li>`; continue; } if (ul) { h += '</ul>'; ul = false; } h += t === 'h' ? `<h2>${esc(x)}</h2>` : t === 's' ? `<h3>${esc(x)}</h3>` : `<p>${esc(x)}</p>`; } if (ul) h += '</ul>';
    if (h) $('#txt').innerHTML = h; else $('#s-txt').hidden = true;
  }).catch(() => { $('#co').innerHTML = `<p>${esc(p[7])}</p>`; $('#s-esp').hidden = true; $('#s-txt').hidden = true; });
}
