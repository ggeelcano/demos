const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const WA = '34659942312', eur = n => Math.round(n).toLocaleString('es-ES', { useGrouping: 'always' }) + ' €', num = n => n.toLocaleString('es-ES');
const CASAS = CH.casas, OFI = Object.fromEntries(CH.ofi.map(o => [o.k, o])), tel = t => 'tel:+34' + t.replace(/\s/g, '');
const wa = t => `https://wa.me/${WA}?text=${encodeURIComponent(t)}`;
const ir = e => e.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
let mapa = null;

/* ---------- menú ---------- */
const bm = $('.cab__menu');
bm.addEventListener('click', () => { const a = bm.getAttribute('aria-expanded') !== 'true'; bm.setAttribute('aria-expanded', a); $('.cab').classList.toggle('abierto', a); });
$$('.nav a').forEach(a => a.addEventListener('click', () => { bm.setAttribute('aria-expanded', 'false'); $('.cab').classList.remove('abierto'); }));

/* ---------- textos de una casa ---------- */
const nombre = c => c.cat + (c.calle ? ' en ' + c.calle : '');
const datos = c => [c.d ? `${c.d} dorm.` : '', c.b ? `${c.b} ${c.b === 1 ? 'baño' : 'baños'}` : '', c.m2 ? `${num(c.m2)} m²` : ''].filter(Boolean);
const tarjeta = c => `<article class="cas"><button type="button" class="cas__b" data-casa="${c.id}"><span class="cas__f"><img src="img/casas/${c.id}.webp" width="640" height="427" alt="${nombre(c)}, ${c.pob}" loading="lazy">${c.r ? '<em>Reservado</em>' : ''}</span><b class="cas__p">${eur(c.p)}</b><span class="cas__t">${nombre(c)}</span><span class="cas__l">${c.pob}</span><span class="cas__d">${datos(c).map(x => `<i>${x}</i>`).join('')}</span></button></article>`;

/* ---------- listado y buscador ---------- */
const lista = $('#lista'); const TANDA = innerWidth < 641 ? 4 : 9; let ver = TANDA, filtradas = CASAS;
const fp = $('#f-pob'), ft = $('#f-tipo'), fe = $('#f-pre'), fd = $('#f-dor');
const pueblos = [...new Set(CASAS.map(c => c.pob))].sort((a, b) => a.localeCompare(b, 'es'));
const cuantas = {}; CASAS.forEach(c => { cuantas[c.pob] = (cuantas[c.pob] || 0) + 1; });
const orden = [...CASAS].sort((a, b) => a.r - b.r);
function filtrar() {
  filtradas = orden.filter(c => (!fp.value || (fp.value.startsWith('o:') ? c.of === fp.value.slice(2) : c.pob === fp.value)) && (!ft.value || c.fam === ft.value) && (!fe.value || c.p <= +fe.value) && (!fd.value || c.d >= +fd.value));
  const n = filtradas.length; $('#f-btn').textContent = n ? `Ver ${n} ${n === 1 ? 'casa' : 'casas'}` : 'Ninguna casa así'; $('#f-btn').disabled = !n;
  const hay = fp.value || ft.value || fe.value || fd.value, donde = fp.value ? (fp.value.startsWith('o:') ? 'en la zona de ' + OFI[fp.value.slice(2)].n : 'en ' + fp.value) : '';
  $('#casas-tit').textContent = hay ? (donde ? `Casas ${donde}` : 'Casas que encajan') : 'Nuevas propiedades';
  $('#casas-num').innerHTML = hay ? `${n} de ${CASAS.length} <button type="button" class="enl" id="quitar">Quitar filtros</button>` : `${n} casas en venta`;
  ver = TANDA; pintar(); if (mapa) mapa.filtrar(hay ? new Set(filtradas.map(c => c.id)) : null);
}
function pintar() { lista.innerHTML = filtradas.slice(0, ver).map(tarjeta).join('') || '<p class="vacio">No tenemos ahora ninguna casa así. Dinos qué buscas por WhatsApp y te avisamos cuando entre.</p>'; $('#mas').hidden = filtradas.length <= ver; }
if (lista) {
  fp.innerHTML = '<option value="">Todos los pueblos</option><optgroup label="Por oficina">' + CH.ofi.filter(o => CASAS.some(c => c.of === o.k)).map(o => `<option value="o:${o.k}">Zona de ${o.n}</option>`).join('') + '</optgroup><optgroup label="Por municipio">' + pueblos.map(p => `<option value="${p}">${p} (${cuantas[p]})</option>`).join('') + '</optgroup>';
  for (const s of [fp, ft, fe, fd]) s.addEventListener('change', () => { filtrar(); if (s === fp && mapa) { const k = fp.value.startsWith('o:') ? fp.value.slice(2) : (CH.ofi.find(o => o.n === fp.value) || {}).k; if (!fp.value) mapa.elegir(null); else if (k) mapa.elegir(k); } });
  $('#busca').addEventListener('submit', e => { e.preventDefault(); ir($('#casas')); });
  $('#mas').addEventListener('click', () => { const d = ver; ver += 12; pintar(); const b = $$('.cas__b', lista)[d]; if (b) b.focus({ preventScroll: true }); });
  $('#casas').addEventListener('click', e => { if (e.target.id === 'quitar') { [fp, ft, fe, fd].forEach(s => { s.value = ''; }); if (mapa) mapa.elegir(null); filtrar(); } });
  filtrar();
}

/* ---------- ficha de la casa ---------- */
const dlg = $('#ficha');
const cuota = (p, e = 20, a = 30, i = 2.75) => { const c = p * (1 - e / 100), r = i / 1200, n = a * 12; return c * r / (1 - Math.pow(1 + r, -n)); };
function abrirFicha(c) {
  const o = OFI[c.of], enl = 'https://capitalhome.es/property/' + c.u + '/';
  dlg.innerHTML = `<button class="ficha__x" type="button" aria-label="Cerrar">×</button>
  <div class="ficha__g" tabindex="0" aria-label="Fotos">${c.g.map((g, i) => `<img src="${i ? CH.up + g : 'img/casas/' + c.id + '.webp'}" ${i ? '' : `data-g="${CH.up + g}"`} alt="${nombre(c)}, foto ${i + 1}" ${i ? 'loading="lazy"' : ''} onerror="this.remove()">`).join('')}</div>
  <div class="ficha__c"><div><p class="ficha__p">${eur(c.p)}${c.r ? ' <em>Reservado</em>' : ''}</p><h2>${nombre(c)}</h2><p class="ficha__l">${c.pob}</p>
  <ul class="ficha__d">${[...datos(c), c.e, c.a > 1900 ? 'Construida en ' + c.a : ''].filter(Boolean).map(x => `<li>${x}</li>`).join('')}</ul><p>${c.dsc}</p></div>
  <aside><p><b>Oficina de ${o.n}</b><br>${o.dir}<br>${o.h}</p><a class="bt bt--azul" href="${wa(`Hola, me interesa esta casa: ${nombre(c)}, ${c.pob}, ${eur(c.p)}. ${enl}`)}" target="_blank" rel="noopener">Preguntar por WhatsApp</a><a class="bt bt--linea" href="${tel(o.tel)}">Llamar al ${o.tel}</a>${c.fam === 'parcela' ? '' : `<p class="nota">Con un 20 % de entrada pagarías unos ${eur(cuota(c.p))} al mes (30 años, 2,75 % fijo). <button type="button" class="enl" data-hipo="${c.p}">Calcular</button></p>`}</aside></div>`;
  dlg.showModal(); dlg.scrollTop = 0; document.documentElement.classList.add('quieto');
  const i0 = $('.ficha__g img', dlg), g = new Image(); g.onload = () => { i0.src = g.src; }; g.src = i0.dataset.g;
}
dlg.addEventListener('close', () => { document.documentElement.classList.remove('quieto'); dlg.innerHTML = ''; });
dlg.addEventListener('click', e => {
  if (e.target === dlg || e.target.closest('.ficha__x')) return dlg.close();
  const h = e.target.closest('[data-hipo]'); if (h) { dlg.close(); const s = $('#h-p'); if (s) { s.value = h.dataset.hipo; calcular(); ir($('#hipoteca')); } else location.href = 'index.html#hipoteca'; }
});
document.addEventListener('click', e => { const b = e.target.closest('[data-casa]'); if (b) abrirFicha(CASAS.find(c => c.id === b.dataset.casa)); });

/* ---------- oficinas ---------- */
$('#ofis').innerHTML = CH.ofi.map(o => { const n = CASAS.filter(c => c.of === o.k).length; return `<li><h3>${o.n}</h3><p>${o.dir}<br>${o.cp}<br>${o.h}<br>Sábados 10:00-14:00</p><p><a href="${tel(o.tel)}">${o.tel}</a><br><a href="mailto:${o.mail}">${o.mail}</a></p><button type="button" class="enl" data-ofi="${o.k}">${n ? `Ver ${n === 1 ? 'su casa' : `sus ${n} casas`} en el mapa` : 'Ver en el mapa'}</button></li>`; }).join('');
document.addEventListener('click', e => { const b = e.target.closest('[data-ofi]'); if (b && mapa) { mapa.elegir(b.dataset.ofi); ir($('#mapa3d').closest('section')); } });

/* ---------- mapa 3D ---------- */
const panel = $('#panel'), cm = $('#mapa3d'), txt = $('.portada__txt');
function verOficina(o) {
  const b = $('#busca'); if (b) b.hidden = !!o; panel.hidden = !o; cm.closest('.portada').classList.toggle('con-panel', !!o);
  $('#mapa-ayuda').textContent = o ? 'Toca una casa para verla.' : 'Toca un pueblo para ver sus casas. Arrastra para girar.'; if (!o) { panel.innerHTML = ''; return; }
  const l = CASAS.filter(c => c.of === o.k).sort((a, c) => a.r - c.r);
  panel.innerHTML = `<div class="panel__c"><h2>${o.n}</h2><button type="button" class="enl" id="volver">Ver todo el mapa</button></div><p>${o.dir}. ${o.h}. <a href="${tel(o.tel)}">${o.tel}</a></p>${l.length ? `<div class="panel__l">${l.slice(0, 12).map(c => `<button type="button" data-casa="${c.id}"><img src="img/casas/${c.id}.webp" alt="" width="84" height="56" loading="lazy"><span><b>${eur(c.p)}</b>${c.cat}${c.m2 ? ', ' + num(c.m2) + ' m²' : ''}${c.pob !== o.n ? ', ' + c.pob : ''}</span></button>`).join('')}</div>${lista ? `<button type="button" class="bt bt--cielo" id="ver-of">${l.length === 1 ? 'Ver la casa' : `Ver las ${l.length} casas`}</button>` : ''}` : `<p>Llámanos y te contamos qué hay en ${o.n}.</p>`}`;
}
if (panel) panel.addEventListener('click', e => {
  if (e.target.id === 'volver') { if (fp) { fp.value = ''; filtrar(); } mapa.elegir(null); }
  if (e.target.id === 'ver-of') { fp.value = 'o:' + mapa.seleccion; ft.value = fe.value = fd.value = ''; filtrar(); ir($('#casas')); }
});
const webgl = (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; } })();
if (cm && webgl) import('./mapa3d.js').then(m => m.crearMapa(cm, { alElegir: verOficina, alTocarCasa: abrirFicha })).then(m => {
  mapa = m; window.__mapa = m;
  m.hueco = (W, H) => W > 999 ? { x: txt.getBoundingClientRect().right - cm.getBoundingClientRect().left, y: 20, w: W - (txt.getBoundingClientRect().right - cm.getBoundingClientRect().left) - 10, h: H - 60 } : { x: 0, y: 14, w: W, h: H - 20 };
  m.arrancar();
}).catch(e => { console.warn(e); cm.classList.add('sin3d'); });
else if (cm) cm.classList.add('sin3d');

/* ---------- monta tu casa ---------- */
const mf = $('#monta');
if (mf) {
  const cfg = { tipo: 'chalet', m2: 180, dorm: 4, ban: 3, plantas: 2, altura: 2, fachada: 'ladrillo', tejado: 'teja', extras: { garaje: true, jardin: true, piscina: true } };
  const LIM = { dorm: [1, 7], ban: [1, 5], plantas: [1, 3], altura: [0, 8] }; let visor = null, tocoFach = false, espera = 0;
  const SIERRA = ['Guadarrama', 'Alpedrete', 'Torrelodones', 'Galapagar', 'Valdemorillo'];
  const pobs = [...new Set([...CH.ofi.map(o => o.n), ...pueblos.filter(p => !['Alcabón', 'Madrid'].includes(p))])].sort((a, b) => a.localeCompare(b, 'es')), mp = $('#m-pob');
  mp.innerHTML = pobs.map(p => `<option${p === 'Arroyomolinos' ? ' selected' : ''}>${p}</option>`).join('') + '<option>Otro municipio</option>';
  const oficina = () => CH.ofi.find(o => o.n === mp.value) || OFI[(CASAS.find(c => c.pob === mp.value) || {}).of] || null;
  const NOMT = { piso: 'Piso', adosado: 'Chalet adosado', pareado: 'Chalet pareado', chalet: 'Chalet independiente' };
  const alto = n => n === 0 ? 'Bajo' : n + 'ª';
  function poner() {
    const p = cfg.tipo === 'piso', np = $('[data-num="plantas"], [data-num="altura"]'); np.dataset.num = p ? 'altura' : 'plantas'; $('#l-plantas').textContent = p ? 'Altura' : 'Plantas';
    $$('.num').forEach(n => { const k = n.dataset.num, v = cfg[k], [a, b] = LIM[k]; $('output', n).textContent = k === 'altura' ? alto(v) : v; $('[data-d="-1"]', n).disabled = v <= a; $('[data-d="1"]', n).disabled = v >= b; });
    $('#m-m2o').textContent = num(cfg.m2) + ' m²'; $('#m-m2').value = cfg.m2; $('#g-tejado').hidden = p; $$('[data-solo]').forEach(l => { l.hidden = (l.dataset.solo === 'piso') !== p; });
    $(`[name=fachada][value=${cfg.fachada}]`).checked = true; $(`[name=tejado][value=${cfg.tejado}]`).checked = true;
    const o = oficina(); $('#m-ofi').textContent = o ? `Lo recibe la oficina de ${o.n}, en ${o.dir}.` : 'Lo recibe la oficina más cercana a tu casa.'; parecidas();
    if (visor) { clearTimeout(espera); espera = setTimeout(() => visor.poner(cfg), 60); }
  }
  function parecidas() {
    const fams = cfg.tipo === 'adosado' || cfg.tipo === 'pareado' ? ['adosado', 'pareado'] : [cfg.tipo], o = oficina();
    const nota = c => (c.pob === mp.value ? 0 : o && c.of === o.k ? 60 : 400) + (c.m2 ? Math.abs(c.m2 - cfg.m2) : 120) + Math.abs(c.d - cfg.dorm) * 12 + c.r * 25;
    const l = CASAS.filter(c => fams.includes(c.fam)).sort((a, b) => nota(a) - nota(b)).slice(0, 3); $('#parec').innerHTML = l.map(tarjeta).join('');
    $('#parec-tit').textContent = l.every(c => c.pob === mp.value) ? `Casas parecidas que vendemos en ${mp.value}` : 'Casas parecidas que vendemos ahora';
  }
  const M2 = { piso: 95, adosado: 170, pareado: 200, chalet: 240 };
  mf.addEventListener('change', e => {
    const t = e.target; if (t.name === 'tipo') { const p = cfg.tipo === 'piso'; cfg.tipo = t.value; cfg.m2 = M2[t.value]; if (t.value === 'piso') { cfg.dorm = Math.min(cfg.dorm, 3); cfg.ban = Math.min(cfg.ban, 2); cfg.extras.piscina = false; } else if (p) { cfg.dorm = 4; cfg.ban = 3; } if (t.value === 'adosado') cfg.extras.piscina = false; $$('#m-ext input').forEach(i => { i.checked = !!cfg.extras[i.value]; }); }
    if (t.name === 'fachada') { cfg.fachada = t.value; tocoFach = true; } if (t.name === 'tejado') { cfg.tejado = t.value; tocoFach = true; }
    if (t === mp && !tocoFach) { const s = SIERRA.includes(mp.value); cfg.fachada = s ? 'piedra' : 'ladrillo'; cfg.tejado = s ? 'pizarra' : 'teja'; }
    if (t.closest('#m-ext')) cfg.extras[t.value] = t.checked; if (['text', 'tel'].includes(t.type) || t.id === 'm-est') return; poner();
  });
  $('#m-m2').addEventListener('input', e => { cfg.m2 = +e.target.value; $('#m-m2o').textContent = num(cfg.m2) + ' m²'; if (visor) { clearTimeout(espera); espera = setTimeout(() => visor.poner(cfg, false), 40); } });
  mf.addEventListener('click', e => { const b = e.target.closest('[data-d]'); if (!b) return; const k = b.closest('.num').dataset.num; cfg[k] = Math.min(LIM[k][1], Math.max(LIM[k][0], cfg[k] + +b.dataset.d)); poner(); });
  const ab = $('#abrir'); ab.addEventListener('click', () => { if (!visor) return; const v = !visor.abierta; visor.abrir(v); ab.textContent = v ? 'Ver por fuera' : 'Ver por dentro'; ab.setAttribute('aria-pressed', v); });
  mf.addEventListener('submit', e => {
    e.preventDefault(); const p = cfg.tipo === 'piso', ex = { garaje: 'garaje', jardin: p ? 'zonas verdes' : 'jardín', piscina: 'piscina', terraza: p ? 'terraza' : 'porche', solar: 'placas solares', trastero: 'trastero', ascensor: 'ascensor' };
    const t = Object.keys(ex).filter(k => cfg.extras[k] && !(p && k === 'solar') && !(!p && k === 'ascensor')).map(k => ex[k]), y = t.length > 1 ? t.slice(0, -1).join(', ') + ' y ' + t.at(-1) : t[0];
    const nom = $('#m-nom').value.trim(), te = $('#m-tel').value.trim(), o = oficina();
    open(wa(`Hola, quiero saber cuánto vale mi casa en ${mp.value === 'Otro municipio' ? 'otro municipio' : mp.value}.\n${NOMT[cfg.tipo]} de ${num(cfg.m2)} m², ${cfg.dorm} ${cfg.dorm === 1 ? 'dormitorio' : 'dormitorios'}, ${cfg.ban} ${cfg.ban === 1 ? 'baño' : 'baños'}, ${p ? (cfg.altura ? cfg.altura + 'ª planta' : 'bajo') : cfg.plantas + (cfg.plantas === 1 ? ' planta' : ' plantas')}.\nFachada: ${{ ladrillo: 'ladrillo', blanca: 'blanca', piedra: 'piedra' }[cfg.fachada]}.${y ? ' Tiene ' + y + '.' : ''}\nEstado: ${$('#m-est').value.toLowerCase()}.${o ? '\nOficina: ' + o.n + '.' : ''}${nom || te ? `\nSoy ${[nom, te].filter(Boolean).join(', ')}.` : ''}`), '_blank', 'noopener');
  });
  poner();
  const cc = $('#casa3d');
  if (webgl) new IntersectionObserver((es, ob) => { if (!es[0].isIntersecting) return; ob.disconnect(); import('./casa3d.js').then(async m => { if (document.fonts) await document.fonts.load('600 40px "Hanken Grotesk"').catch(() => { }); visor = m.crearCasa(cc, cfg); window.__casa = visor; cc.classList.add('listo'); }).catch(e => { console.warn(e); $('.monta').classList.add('sin3d'); }); }, { rootMargin: '700px' }).observe(cc);
  else $('.monta').classList.add('sin3d');
}

/* ---------- hipoteca ---------- */
function calcular() { const p = +$('#h-p').value, e = +$('#h-e').value, i = Math.max(.1, +$('#h-i').value || 2.75); $('#h-po').textContent = eur(p); $('#h-eo').textContent = `${e} %, ${eur(p * e / 100)}`; $('#h-r').textContent = eur(cuota(p, e, +$('#h-a').value, i)); $('#h-n').textContent = `Cálculo orientativo. Para comprar necesitas la entrada y unos ${eur(p * .06)} más de impuestos (ITP del 6 % en Madrid, segunda mano), además de notaría y registro.`; }
if ($('#calc')) { $('#calc').addEventListener('input', calcular); $('#calc').addEventListener('submit', e => e.preventDefault()); calcular(); }

/* ---------- trabaja con nosotros ---------- */
if ($('#cv')) { $('#cv-o').innerHTML = CH.ofi.map(o => `<option value="${o.k}">${o.n}</option>`).join(''); $('#cv').addEventListener('submit', e => { e.preventDefault(); const o = OFI[$('#cv-o').value]; location.href = `mailto:${o.mail}?subject=${encodeURIComponent('CV de ' + $('#cv-n').value)}&body=${encodeURIComponent('Hola, me gustaría trabajar en la oficina de ' + o.n + '. Os adjunto mi CV.')}`; }); }

/* ---------- pie ---------- */
const ini = $('#lista') ? '' : 'index.html';
$('#pie').innerHTML = `<div class="ancho pie__f"><div><img src="img/logo.svg" alt="Capital Home" width="212" height="28"><p>Cuidando los nuevos comienzos</p></div><ul>${CH.ofi.map(o => `<li><a href="${tel(o.tel)}">${o.n}<span>${o.tel}</span></a></li>`).join('')}</ul><div class="pie__n"><a href="${ini}#casas">Comprar</a><a href="${ini}#vender">Vender</a><a href="${ini}#hipoteca">Hipotecas Capital</a><a href="quienes-somos.html">Quiénes somos</a><a href="https://capitalhome.es/aviso-legal/">Aviso legal</a><a href="https://capitalhome.es/politica-de-privacidad/">Privacidad</a><a href="https://capitalhome.es/cookies/">Cookies</a></div></div>`;
