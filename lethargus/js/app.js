const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const raiz = document.documentElement, cuerpo = document.body, BASE = new URL('.', location.href).href;
const CAN = [{"id":"btb-1","d":"btb","t":"Back to Black","a":"https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/39/c1/42/39c142d5-f150-b17f-fb85-ceddcee0d457/mzaf_6177475165465930203.plus.aac.p.m4a"},{"id":"eclectia-1","d":"eclectia","t":"Destino Cruel","a":"https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview115/v4/03/ee/72/03ee7228-839a-ca12-6bf1-b9bb2ff485a3/mzaf_1785999990768002724.plus.aac.p.m4a"},{"id":"eclectia-2","d":"eclectia","t":"A Vida o Muerte","a":"https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview115/v4/e1/76/29/e17629b4-ce3f-ee7d-709b-cdc0e378fbd1/mzaf_16364445124165851833.plus.aac.p.m4a"},{"id":"eclectia-3","d":"eclectia","t":"Quiero Odiarte","a":"https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview115/v4/da/1d/3f/da1d3ffe-9fc6-fd21-63b1-cec3ba3e5f13/mzaf_3061290488192650985.plus.aac.p.m4a"},{"id":"eclectia-4","d":"eclectia","t":"Estrella Fugaz","a":"https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview125/v4/95/a8/a0/95a8a09f-75a5-060c-be04-b7ab7ae2612c/mzaf_4210165727128732258.plus.aac.p.m4a"},{"id":"eclectia-5","d":"eclectia","t":"La Noche Más Oscura","a":"https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview115/v4/bf/b5/16/bfb51674-3d22-153f-085a-98734db075cd/mzaf_15170946510493496680.plus.aac.p.m4a"},{"id":"eclectia-6","d":"eclectia","t":"Marioneta de un Dios","a":"https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview115/v4/12/2b/eb/122beb5f-124e-4ad6-e8d9-96d85f7e1b7c/mzaf_15064427214146773679.plus.aac.p.m4a"},{"id":"eclectia-7","d":"eclectia","t":"Hacia Ningún Lugar","a":"https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview125/v4/a0/e7/e8/a0e7e8a9-b5a1-02dd-6744-afbae926b20c/mzaf_3364292453146638475.plus.aac.p.m4a"},{"id":"eclectia-8","d":"eclectia","t":"Más de Mil Años","a":"https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview115/v4/f3/9f/24/f39f24e9-1a97-497d-62ab-1d86f5d74a3d/mzaf_8463597799446060843.plus.aac.p.m4a"},{"id":"eclectia-9","d":"eclectia","t":"Vivir un Sueño","a":"https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview115/v4/9e/e5/78/9ee57836-d98f-3e82-1bc1-2a75ad0688f1/mzaf_13612961781683248137.plus.aac.p.m4a"},{"id":"origen-1","d":"origen","t":"Despertar","a":"https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/e8/84/9e/e8849e97-b86e-2f40-22c8-e45b33a45672/mzaf_5031036038335892812.plus.aac.p.m4a"},{"id":"origen-2","d":"origen","t":"Última Voluntad","a":"https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/ec/b4/f3/ecb4f359-34cc-ebf6-8080-0845f628b2e0/mzaf_3713208510118513885.plus.aac.p.m4a"},{"id":"origen-3","d":"origen","t":"Alas de Mimbre","a":"https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/3e/bb/13/3ebb13c4-34a0-0b2e-6bdc-b601d29c00db/mzaf_13721013839327967918.plus.aac.p.m4a"},{"id":"origen-4","d":"origen","t":"Triste Mortal","a":"https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/cb/6c/3a/cb6c3a5a-13e4-7083-7c28-fd9d430223d7/mzaf_3559985144322968605.plus.aac.p.m4a"},{"id":"origen-5","d":"origen","t":"Corazón Delator","a":"https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/ea/f5/de/eaf5dedc-9779-b714-e12e-c02aa2006986/mzaf_14396296086260232710.plus.aac.p.m4a"},{"id":"origen-6","d":"origen","t":"Perdido","a":"https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/ea/df/5f/eadf5fb5-db25-1e13-74ff-4eac8edf8e4d/mzaf_17254485966817621742.plus.aac.p.m4a"},{"id":"origen-7","d":"origen","t":"Letargo","a":"https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/9e/f7/0b/9ef70b15-ac08-44ce-c32e-923e3b5fa843/mzaf_3465542643773111428.plus.aac.p.m4a"},{"id":"origen-8","d":"origen","t":"Sin Perdón","a":"https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/71/39/c0/7139c050-4997-ee6f-8892-adb7e82dad60/mzaf_7232346504246002524.plus.aac.p.m4a"}], PROD = [{"id":"camiseta-simbolo","n":"Camiseta símbolo","p":10,"f":"tienda/simbolo-negra"},{"id":"camiseta-eclectia","n":"Camiseta Eclectia","p":10,"f":"tienda/exclusiva"},{"id":"eclectia-digipack","n":"Eclectia, digipack","p":10,"f":"discos/eclectia"},{"id":"eclectia-usb","n":"Eclectia, USB","p":10,"f":"tienda/usb"},{"id":"camiseta-origen-negra","n":"Camiseta Caos","p":8,"f":"tienda/origen-negra"},{"id":"camiseta-origen-morada","n":"Camiseta Orden","p":8,"f":"tienda/origen-morada"},{"id":"origen-cd","n":"Origen, CD","p":7,"f":"tienda/origen-cd"}], BOL = [["2019-05-10","Madrid","Sala Sound Stage","","Last Days of Eden"],["2019-11-23","Vitoria-Gasteiz","Urban Rock Concept","November Metal Fest","Brainstorm, Unbound, Arcánima"],["2020-01-11","Donostia","C.C. Larratxo","VIII Gabonak in Hell Fest","Leize, Débler, Wurdalak"],["2020-02-01","Segovia","","","Abismo"],["2020-02-22","Madrid","","","Anima Aeterna, Eternal Dream"],["2020-03-07","Puertollano","Sala Krater","","Celtian"],["2021-12-11","Granada","","Jack Metal Fest","Serpengoria, Anima Aeterna"],["2022-02-12","Mérida","Asociación Acero","","Hijos de Overón"],["2022-04-22","Toledo","Sala Next Level","","Vhäldemar"],["2022-04-23","Madrid","Sala Story","","Dunkelmind"],["2022-05-21","Valencia","","","Night Hearth"],["2022-05-28","Oviedo","Sala Sir Laurens","Desván Fest III","Dünedain, Monasthyr, Valkyria"],["2022-06-02","Madrid","RTVE","Los Conciertos de Radio 3",""],["2022-06-03","Alicante","","RadioWeek Summer Fest",""],["2022-09-17","León","Sala Black Bourbon","","Huérfanos del Sol"],["2022-09-24","Málaga","","","Eternal Dream"],["2022-10-14","Madrid","","","Labyrinth, Mandrágora Negra"],["2022-10-22","Córdoba","Sala 100m","4You Metal Fest","Kaelis, Balsa de Piedra, Crusade of Bards"],["2022-12-10","Vigo","Pub Transilvania","","Terader"],["2023-02-04","Tarragona","Sala Zero","","Astral Experience, Inmoonere"],["2023-02-24","Madrid","","","Serious Black, Ethernal"],["2023-02-25","Donostia","","Heavy Jaia","Serious Black"],["2023-03-11","Mérida","","",""],["2023-09-15","Valencia","","","Astral Experience, Inmoonere"],["2023-10-07","Madrid","Asociación de Músicos de Móstoles","","Astral Experience, Inmoonere"],["2024-03-15","Barcelona","Sala Bóveda","Gira con Bloodbound","Bloodbound"],["2024-03-16","Donostia","","Euskal Metal Fest","Bloodbound"],["2024-03-17","Madrid","Revi Live","Gira con Bloodbound","Bloodbound"],["2024-06-08","Mérida","La Forja","Cierre de la gira Eclectia","Leyenda"],["2024-06-12","Madrid","Ávalon Café","Z Live Pro",""],["2024-07-20","Carabaña","Calle Chávarri","Carabaña Rock","Tierra Santa, Invaders, Animaleitors"],["2024-08-10","Cortes de Baza","","Alcaparock","La Taberna de Judas, TGF"],["2024-09-15","Madrid","","Horrorcon Spain",""]];
const ico = n => `<svg aria-hidden="true"><use href="img/iconos.svg#${n}"/></svg>`;
const eur = n => n.toFixed(2).replace('.', ',') + ' €';
const DIS = { btb: 'Back to Black', eclectia: 'Eclectia', origen: 'Origen' };

/* ---------- reproductor: vive fuera de <main>, así la música no se corta al cambiar de página ---------- */
const audio = new Audio(); audio.preload = 'none'; let act = null, ondas = null;
const rep = $('.rep');
const ritmo = async () => { if (!ondas) ondas = fetch('datos/ondas.json').then(r => r.json()).then(j => { for (const k in j) for (const q of ['g', 'p']) j[k][q] = Uint8Array.from(atob(j[k][q]), c => c.charCodeAt(0)); return ondas.v = j; }).catch(() => ondas = null); return ondas; };
const golpe = () => { if (!act || audio.paused || !ondas?.v) return 0; const g = ondas.v[act.id].g, f = audio.currentTime * 25, i = Math.floor(f); return ((g[i] || 0) * (1 - f + i) + (g[i + 1] || 0) * (f - i)) / 255; };
function toca(id) {
  const c = CAN.find(c => c.id === id); if (!c) return;
  if (act?.id === id) { audio.paused ? audio.play().catch(() => {}) : audio.pause(); return; }
  act = c; audio.src = c.a; audio.play().catch(() => {}); ritmo().then(pintaOnda);
  $('.cv', rep).src = `img/discos/${c.d}-p.webp`; $('b', rep).textContent = c.t; $('small', rep).textContent = DIS[c.d];
  rep.classList.add('on'); rep.inert = false; cuerpo.classList.add('con-rep');
  if ('mediaSession' in navigator) { navigator.mediaSession.metadata = new MediaMetadata({ title: c.t, artist: 'Lethargus', album: DIS[c.d], artwork: [{ src: BASE + `img/discos/${c.d}.webp`, sizes: '900x900', type: 'image/webp' }] }); navigator.mediaSession.setActionHandler('nexttrack', () => salta(1)); navigator.mediaSession.setActionHandler('previoustrack', () => salta(-1)); }
}
const salta = n => { const i = CAN.findIndex(c => c.id === act?.id); toca(CAN[(i + n + CAN.length) % CAN.length].id); };
function marca() {
  const son = !!act && !audio.paused; $('.pp', rep).innerHTML = ico(son ? 'pausa' : 'play'); $('.pp', rep).setAttribute('aria-label', son ? 'Pausar' : 'Reproducir');
  $$('[data-toca]').forEach(b => { const y = b.dataset.toca === act?.id; b.classList.toggle('on', y); b.setAttribute('aria-pressed', y && son); const t = $('.tr', b); if (t) t.innerHTML = ico(y && son ? 'pausa' : 'play'); });
  $$('[data-disco]').forEach(d => d.classList.toggle('sonando', son && d.dataset.disco === act.d));
}
function pintaOnda() {
  const c = $('.onda canvas', rep), p = ondas?.v?.[act?.id]?.p; if (!p || !c.clientWidth) return; const d = Math.min(2, devicePixelRatio || 1), w = c.width = c.clientWidth * d, h = c.height = c.clientHeight * d, x = c.getContext('2d'), n = p.length, pr = (audio.currentTime / (audio.duration || 30)) || 0;
  for (let i = 0; i < n; i++) { const a = Math.max(2 * d, p[i] / 255 * h * .86); x.fillStyle = i / n < pr ? '#e2b866' : '#5e4a92'; x.fillRect(i * w / n, (h - a) / 2, w / n * .62, a); }
}
audio.addEventListener('play', marca); audio.addEventListener('pause', marca); audio.addEventListener('ended', () => salta(1));
audio.addEventListener('error', () => { if (act) $('small', rep).textContent = 'No se ha podido cargar la canción'; });
audio.addEventListener('timeupdate', () => { const p = audio.currentTime / (audio.duration || 30); $('.onda', rep).style.setProperty('--pr', p); $('.onda', rep).setAttribute('aria-valuenow', Math.round(audio.currentTime)); $$('.pista.on').forEach(b => b.style.setProperty('--pr', p)); pintaOnda(); });
{ const o = $('.onda', rep); const va = e => { const r = o.getBoundingClientRect(); if (audio.duration) audio.currentTime = Math.max(0, Math.min(.995, (e.clientX - r.left) / r.width)) * audio.duration; };
  o.addEventListener('pointerdown', e => { o.setPointerCapture(e.pointerId); va(e); o.onpointermove = va; }); for (const n of ['pointerup', 'pointercancel']) o.addEventListener(n, () => o.onpointermove = null);
  o.addEventListener('keydown', e => { const k = { ArrowRight: 2, ArrowLeft: -2 }[e.key]; if (k) { audio.currentTime = Math.max(0, Math.min(29, audio.currentTime + k)); e.preventDefault(); } }); }
addEventListener('resize', pintaOnda);

/* ---------- cesta ---------- */
let cesta = []; try { cesta = JSON.parse(localStorage.getItem('lethargus-cesta') || '[]').filter(l => PROD.some(p => p.id === l.id)); } catch {}
const guarda = () => { try { localStorage.setItem('lethargus-cesta', JSON.stringify(cesta)); } catch {} pintaCesta(); };
const caja = $('.cesta'), velo = $('.velo'); let foco = null;
const suma = () => cesta.reduce((s, l) => s + l.n * PROD.find(p => p.id === l.id).p, 0);
function pintaCesta(paso) {
  const n = cesta.reduce((s, l) => s + l.n, 0); $('.ces b').textContent = n || ''; $('.ces').setAttribute('aria-label', n ? `Abrir la cesta, ${n} artículos` : 'Abrir la cesta, vacía');
  const cu = $('.cu', caja), pi = $('.cp', caja);
  if (paso === 'datos') { cu.innerHTML = `<form class="f" novalidate><label>Nombre y apellidos<input name="nombre" autocomplete="name" required></label><label>Correo<input name="correo" type="email" autocomplete="email" required></label><label>Dirección<input name="dir" autocomplete="street-address" required></label><div class="d2"><label>Código postal<input name="cp" inputmode="numeric" autocomplete="postal-code" pattern="[0-9]{5}" required></label><label>Ciudad<input name="ciudad" autocomplete="address-level2" required></label></div><p class="falta" role="alert"></p></form>`; pi.innerHTML = `<div class="tot"><span>Total</span><span>${eur(suma())}</span></div><button class="bot" data-fin>Hacer el pedido</button>`; $('input', cu).focus(); return; }
  if (paso === 'hecho') { cu.innerHTML = `<h3 style="margin:20px 0 12px">Pedido recibido</h3><p>Así se confirmaría la compra. Esto es una muestra de la web: no se ha cobrado nada ni se ha enviado ningún dato.</p>`; pi.innerHTML = `<button class="bot" data-cierra>Seguir en la web</button>`; return; }
  if (!cesta.length) { cu.innerHTML = '<p style="margin-top:16px">Todavía no has metido nada.</p>'; pi.innerHTML = '<a class="bot" href="tienda.html">Ver la tienda</a>'; return; }
  cu.innerHTML = cesta.map((l, i) => { const p = PROD.find(p => p.id === l.id); return `<div class="lin1"><img src="img/${l.f || p.f}.webp" alt=""><div><b>${p.n}</b>${l.o ? `<small>${l.o}</small>` : ''}<div class="can"><button data-menos="${i}" aria-label="Quitar uno">−</button><span>${l.n}</span><button data-mas="${i}" aria-label="Añadir uno">+</button></div></div><strong>${eur(p.p * l.n)}</strong></div>`; }).join('');
  pi.innerHTML = `<div class="tot"><span>Total</span><span>${eur(suma())}</span></div><p class="nota">Los gastos de envío se añaden según el destino.</p><button class="bot" data-datos>Tramitar el pedido</button>`;
}
const abreCesta = si => { caja.classList.toggle('on', si); velo.classList.toggle('on', si); caja.inert = !si; cuerpo.classList.toggle('quieto', si); if (si) { foco = document.activeElement; pintaCesta(); $('.x', caja).focus(); } else foco?.focus?.(); };

/* ---------- menú ---------- */
const menu = si => { cuerpo.classList.toggle('abre', si); cuerpo.classList.toggle('quieto', si); const h = $('.ham'); h.setAttribute('aria-expanded', si); h.setAttribute('aria-label', si ? 'Cerrar el menú' : 'Abrir el menú'); h.innerHTML = ico(si ? 'cierra' : 'menu'); };

/* ---------- lo que tiene cada página ---------- */
let ojo = null, primera = true;
async function portada() {
  const p = $('.portada'); if (!p) return; const c = $('.ojo', p);
  const reserva = () => { p.classList.remove('duerme'); if (!$('.ojofijo', p)) { const i = new Image(); i.src = 'img/ojo/fijo.webp'; i.alt = ''; i.className = 'ojofijo'; c.replaceWith(i); } };
  try {
    const { crear } = await import('./ojo.js'); if (!c.isConnected) return;
    const o = await crear(c, { base: '', medio: 2.3, centro: .262, golpe, alPerder: reserva }); if (!c.isConnected) return o?.fin(); if (!o) return reserva();
    ojo = o; setTimeout(() => p.classList.remove('duerme'), 60);
  } catch (e) { console.warn(e); reserva(); }
}
function discos() {
  const s = $('.musica'); if (!s) return;
  $$('[role=tab]', s).forEach((t, i, T) => { t.onclick = () => { s.dataset.disco = t.dataset.d; T.forEach(q => { q.setAttribute('aria-selected', q === t); q.tabIndex = q === t ? 0 : -1; }); $$('.disco', s).forEach(d => d.hidden = d.dataset.disc !== t.dataset.d); const im = $('.port', s); im.src = `img/discos/${t.dataset.d}.webp`; im.alt = t.dataset.alt; marca(); };
    t.onkeydown = e => { const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (k) { const n = T[(i + k + T.length) % T.length]; n.click(); n.focus(); } }; });
}
function mapa() {
  const m = $('.mapa'); if (!m) return; const L = $('.bolos', m), ru = $('.ruta', m), q = $('.quita', m); let ano = m.dataset.ano || '', ciu = '';
  const mes = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  const pinta = () => {
    const A = BOL.filter(b => !ano || b[0].startsWith(ano)), V = A.filter(b => !ciu || b[1] === ciu);
    L.innerHTML = V.slice().reverse().map(b => { const [y, me, d] = b[0].split('-'); return `<li><time datetime="${b[0]}">${+d} ${mes[me - 1]}<br>${y}</time><div><b>${b[1]}</b><span>${[b[3], b[2]].filter(Boolean).join(', ')}${b[4] ? `${b[3] || b[2] ? '<br>' : ''}Con ${b[4]}` : ''}</span></div></li>`; }).join(''); L.scrollTop = 0;
    $$('.ciu', m).forEach(c => { const n = A.filter(b => b[1] === c.dataset.c).length; c.classList.toggle('no', !n); c.classList.toggle('on', c.dataset.c === ciu); c.setAttribute('aria-pressed', c.dataset.c === ciu); $('circle', c).setAttribute('r', n ? 7 + Math.sqrt(n) * 4.6 : 6); });
    $$('.anos button', m).forEach(b => b.setAttribute('aria-pressed', b.dataset.a === ano)); q.hidden = !ciu;
    if (ano) { const P = A.map(b => $(`.ciu[data-c="${b[1]}"]`, m).dataset.p.split(',')); ru.setAttribute('d', P.length > 1 ? 'M' + P.map(p => p.join(' ')).join('L') : ''); if (P.length > 1 && !matchMedia('(prefers-reduced-motion: reduce)').matches) { const n = ru.getTotalLength(); ru.style.strokeDasharray = n; ru.animate([{ strokeDashoffset: n }, { strokeDashoffset: 0 }], { duration: 1600, easing: 'ease-in-out' }); } } else ru.setAttribute('d', '');
  };
  $$('.anos button', m).forEach(b => b.onclick = () => { ano = b.dataset.a; ciu = ''; pinta(); });
  $$('.ciu', m).forEach(c => { const f = () => { ciu = ciu === c.dataset.c ? '' : c.dataset.c; if (ciu && !BOL.some(b => b[1] === ciu && (!ano || b[0].startsWith(ano)))) ano = ''; pinta(); }; c.onclick = f; c.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } }; });
  q.onclick = () => { ciu = ''; pinta(); }; pinta();
}
function tienda() {
  $$('.filt button').forEach((b, i, B) => b.onclick = () => { B.forEach(q => q.setAttribute('aria-pressed', q === b)); $$('.prod').forEach(p => p.hidden = !!b.dataset.c && p.dataset.c !== b.dataset.c); });
  const f = $('.compra'); if (!f) return;
  const fotos = () => { const c = f.color?.value; if (c) $$('.gal .g').forEach(g => g.hidden = !g.dataset.f.startsWith(c)); }; f.addEventListener('change', () => { fotos(); $('.falta', f).textContent = ''; }); fotos();
  f.onsubmit = e => { e.preventDefault(); const p = PROD.find(p => p.id === f.dataset.id); if (f.elements.talla && !f.elements.talla.value) { $('.falta', f).textContent = 'Elige una talla.'; $('input[name=talla]', f).focus(); return; }
    const c = f.elements.color?.value, cn = c && $('input[name=color]:checked', f).dataset.n, o = [cn, f.elements.talla?.value && 'Talla ' + f.elements.talla.value].filter(Boolean).join(', '), l = cesta.find(l => l.id === p.id && l.o === o); l ? l.n++ : cesta.push({ id: p.id, o, n: 1, f: c ? 'tienda/' + c : '' }); guarda(); abreCesta(true); };
}
function inicia() {
  ojo?.fin(); ojo = null; const on = $('main').dataset.pag; cuerpo.classList.toggle('inicio', on === 'inicio'); cab();
  $$('.cab nav a').forEach(a => a.getAttribute('href') === ($('main').dataset.sec || '') ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  const resto = () => { discos(); mapa(); tienda(); marca(); };
  if (!primera) { resto(); return portada(); }
  primera = false; const im = $('.portada .fondo img');
  requestAnimationFrame(() => setTimeout(async () => { resto(); if (!im) return; try { await im.decode(); } catch {} await new Promise(r => requestAnimationFrame(() => setTimeout(r, 60))); (window.requestIdleCallback || (f => setTimeout(f, 200)))(portada, { timeout: 900 }); }, 0));
  setTimeout(() => (window.requestIdleCallback || setTimeout)(() => cuerpo.classList.remove('primera')), 3500);
}
const cab = () => { const c = $('.cab').classList; c.toggle('fija', scrollY > (cuerpo.classList.contains('inicio') ? 90 : 20)); c.toggle('lg', scrollY > innerHeight * .55); }; addEventListener('scroll', cab, { passive: true });

/* ---------- clics ---------- */
document.addEventListener('click', e => {
  const t = e.target.closest('button,a,.velo'); if (!t) return;
  if (t.matches('[data-toca]')) return toca(t.dataset.toca);
  if (t.matches('.pp')) return act && toca(act.id); if (t.matches('.ant')) return salta(-1); if (t.matches('.sig')) return salta(1);
  if (t.matches('.cr')) { audio.pause(); rep.classList.remove('on'); rep.inert = true; cuerpo.classList.remove('con-rep'); return; }
  if (t.matches('.vid')) { audio.pause(); const f = document.createElement('iframe'); f.src = `https://www.youtube-nocookie.com/embed/${t.dataset.y}?autoplay=1&rel=0`; f.title = t.getAttribute('aria-label'); f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true; const d = document.createElement('div'); d.className = 'vid'; d.append(f); t.replaceWith(d); return; }
  if (t.matches('.ham')) return menu(!cuerpo.classList.contains('abre'));
  if (t.matches('.ces')) return abreCesta(true); if (t.matches('.velo,.cesta .x,[data-cierra]')) return abreCesta(false);
  if (t.dataset.mas || t.dataset.menos) { const i = +(t.dataset.mas ?? t.dataset.menos); cesta[i].n += t.dataset.mas ? 1 : -1; if (!cesta[i].n) cesta.splice(i, 1); return guarda(); }
  if (t.matches('[data-datos]')) return pintaCesta('datos');
  if (t.matches('[data-fin]')) { const f = $('.cesta form'), m = $$('input', f).find(i => !i.checkValidity()); if (m) { $('.falta', f).textContent = m.name === 'correo' ? 'Revisa el correo.' : m.name === 'cp' ? 'El código postal tiene cinco cifras.' : 'Falta por rellenar: ' + m.closest('label').firstChild.textContent.toLowerCase() + '.'; m.focus(); return; } cesta = []; guarda(); return pintaCesta('hecho'); }
  if (t.dataset.lupa) { const d = $('.lup'); $('img', d).src = t.dataset.lupa; $('img', d).alt = $('img', t)?.alt || ''; return d.showModal(); } if (t.matches('.lup button')) return $('.lup').close();
  if (t.tagName === 'A' && !e.defaultPrevented && !e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0 && !t.target && !t.hasAttribute('download')) {
    const u = new URL(t.href, location.href); if (u.origin !== location.origin || !u.href.startsWith(BASE) || !/(\/|\.html)$/.test(u.pathname)) return;
    if (caja.classList.contains('on')) abreCesta(false);
    if (u.pathname === location.pathname && u.hash) { menu(false); return; }
    e.preventDefault(); va(u.href, true);
  }
});
document.addEventListener('submit', e => { const f = e.target; if (!f.matches('[data-form]')) return; e.preventDefault(); const m = $$('input,textarea', f).find(i => !i.checkValidity()), o = $('.ok', f); if (m) { m.focus(); m.reportValidity(); return; } o.textContent = f.dataset.form; f.reset(); });
$('.lup').addEventListener('click', e => { if (e.target === e.currentTarget) e.currentTarget.close(); });
addEventListener('keydown', e => { if (e.key === 'Escape') { if (caja.classList.contains('on')) abreCesta(false); else if (cuerpo.classList.contains('abre')) { menu(false); $('.ham').focus(); } } });

/* ---------- cambio de página sin recargar ---------- */
const cache = new Map(); const trae = u => { u = u.split('#')[0]; if (!cache.has(u)) cache.set(u, fetch(u).then(r => { if (!r.ok) throw 0; return r.text(); }).catch(e => { cache.delete(u); throw e; })); return cache.get(u); };
document.addEventListener('pointerover', e => { const a = e.target.closest?.('a[href$=".html"]'); if (a && e.pointerType === 'mouse' && a.href.startsWith(BASE)) trae(a.href).catch(() => {}); }, { passive: true });
let vez = 0; async function va(u, nueva, y = 0) {
  const v = ++vez; let h; try { h = await trae(u); } catch { location.href = u; return; } if (v !== vez) return;
  const d = new DOMParser().parseFromString(h, 'text/html'); if (nueva) { history.replaceState({ y: scrollY }, ''); history.pushState({ y: 0 }, '', u); }
  const cambia = () => { cuerpo.classList.remove('primera'); menu(false); document.title = d.title; $('main').replaceWith(document.adoptNode($('main', d))); const id = new URL(u).hash.slice(1); inicia(); const el = id && document.getElementById(id); el ? el.scrollIntoView() : scrollTo(0, y); $('main').focus({ preventScroll: true }); };
  document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches ? document.startViewTransition(cambia) : cambia();
  const s = $('script[data-demo]'); if (s) { dispatchEvent(new Event('pagehide')); window.__ggvis = 0; const n = document.createElement('script'); n.async = true; n.src = s.src; n.dataset.demo = s.dataset.demo; s.replaceWith(n); }
}
history.scrollRestoration = 'manual'; addEventListener('popstate', e => va(location.href, false, e.state?.y || 0));
pintaCesta(); caja.inert = true; rep.inert = true; inicia();
