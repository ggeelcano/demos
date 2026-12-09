// Genera index.html de la muestra de Topalín (topalin.shop, Málaga), 9-dic-2026.
// Tienda de ropa de bebé y niño con SUS productos, precios, tallas, fotos, textos y condiciones de envío,
// y el probador «Vístelo» (bebé niña / niño con capas: cabeza, conjunto, abrigo, pies hechas con IA a partir de sus fotos).
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const { ROOT, P, LISTAS, PROBADOR } = require('./datos.js');
const BASE_URL = 'https://ggeelcano.github.io/demos/topalin/';
const WA = '34661216909';
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const euro = n => n.toFixed(2).replace('.', ',') + ' €';
const ver = f => f + '?v=' + crypto.createHash('md5').update(fs.readFileSync(path.join(ROOT, f))).digest('hex').slice(0, 8);
const meta = JSON.parse(fs.readFileSync(path.join(ROOT, '_src', 'meta.json'), 'utf8'));
const dim = n => meta[n] ? `width="${meta[n][0]}" height="${meta[n][1]}"` : '';
const img = (id, k = 1) => `img/p/${id}-${k}.webp`;
const fotos = id => [1, 2, 3].filter(k => meta[`${id}-${k}`]);
const NUEVOS = new Set(LISTAS.novedades.map(String));
const pct = p => p.antes ? Math.round((1 - p.precio / p.antes) * 100) : 0;
const procesado = JSON.parse(fs.readFileSync(path.join(ROOT, '_src', 'ia-guiones', 'procesado.json'), 'utf8'));

// qué productos están en el probador (para el botón «Pruébaselo»)
const EN_PROB = {};
for (const [quien, d] of Object.entries(PROBADOR)) for (const z of ['ropa', 'abrigo', 'cabeza', 'pies']) for (const id of d[z]) if (!EN_PROB[id]) EN_PROB[id] = `${quien}:${z}`;

// ---------- piezas ----------
const swatches = (p, max = 5) => p.colores.length > 1 ? `<div class="card-col" aria-label="${p.colores.length} colores">${p.colores.slice(0, max).map(c => `<i style="--c:${c.hex}" title="${esc(c.n)}"></i>`).join('')}${p.colores.length > max ? `<span>+${p.colores.length - max}</span>` : ''}</div>` : '';
function card(id, { lazy = true } = {}) {
  const p = P[id]; if (!p) throw new Error('sin producto ' + id);
  const f = fotos(id), d = pct(p);
  const badge = d >= 5 ? `<span class="badge oferta">−${d} %</span>` : NUEVOS.has(String(id)) ? '<span class="badge">Nuevo</span>' : '';
  return `<article class="card">
      <button type="button" class="card-img" data-ficha="${id}" aria-label="Ver ${esc(p.nombre)}">
        <img src="${img(id, f[0])}" alt="${esc(p.nombre)}${p.marca ? ', de ' + esc(p.marca) : ''}" ${dim(id + '-' + f[0])}${lazy ? ' loading="lazy"' : ''}>
        ${f[1] ? `<img class="alt" src="${img(id, f[1])}" alt="" ${dim(id + '-' + f[1])} loading="lazy">` : ''}
        ${badge}
      </button>
      ${EN_PROB[id] ? `<button type="button" class="card-probar" data-probar="${EN_PROB[id]}:${id}">Pruébaselo</button>` : ''}
      <div class="card-txt">
        <p class="card-marca">${esc([p.marca, p.edad].filter(Boolean).join(' · ') || ' ')}</p>
        <h3 class="card-nom"><button type="button" data-ficha="${id}">${esc(p.nombre)}</button></h3>
        <p class="card-pr">${p.antes ? `<s>${euro(p.antes)}</s> ` : ''}<b${p.antes ? ' class="rebaja"' : ''}>${euro(p.precio)}</b></p>
        ${swatches(p)}
      </div>
    </article>`;
}
const grid = (ids, cls = '') => `<div class="grid ${cls}">${ids.map(id => card(id)).join('\n')}</div>`;
const rail = (ids, id) => `<div class="rail-wrap"><button type="button" class="rail-btn prev" data-rail="${id}" data-dir="-1" aria-label="Anteriores"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><div class="rail" id="${id}" tabindex="-1">${ids.map(i => card(i)).join('\n')}</div><button type="button" class="rail-btn next" data-rail="${id}" data-dir="1" aria-label="Siguientes"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button></div>`;
const titulo = (t, extra = '') => `<div class="sec-tit"><h2>${t}</h2>${extra}</div>`;
const ICO = {
  buscar: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg>',
  tel: '<svg viewBox="0 0 24 24"><path d="M6.6 3.5h2.6l1.5 4-2 1.3a11 11 0 0 0 5.5 5.5l1.3-2 4 1.5v2.6a2 2 0 0 1-2.2 2A16 16 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2Z"/></svg>',
  wa: '<svg viewBox="0 0 24 24" class="wa"><path d="M12 3.2a8.7 8.7 0 0 0-7.5 13.2L3.3 20.8l4.5-1.2A8.7 8.7 0 1 0 12 3.2Z"/><path d="M9.1 7.9c.2-.4.4-.4.7-.4h.5c.2 0 .4 0 .6.5l.8 1.9c.1.2.1.4 0 .6l-.5.7c-.1.2-.2.3 0 .6a6.6 6.6 0 0 0 3.1 2.7c.3.1.4.1.6-.1l.7-.8c.2-.3.4-.2.6-.1l1.8.9c.3.1.4.2.4.4 0 .3 0 1-.5 1.5-.4.5-1.3 1-2.3.9-1-.1-3.3-.9-5.2-3a8 8 0 0 1-2-3.7c-.2-1.1.3-2 .6-2.4Z" class="rell"/></svg>',
  cesta: '<svg viewBox="0 0 24 24"><path d="M5 8h14l-1.2 11.2a1.5 1.5 0 0 1-1.5 1.3H7.7a1.5 1.5 0 0 1-1.5-1.3Z"/><path d="M9 10V7a3 3 0 0 1 6 0v3"/></svg>',
  user: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0"/></svg>',
  menu: '<svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
  cerrar: '<svg viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18"/></svg>',
  camion: '<svg viewBox="0 0 32 32"><path d="M3 9h16v13H3zM19 13h6l4 5v4h-10z"/><circle cx="9" cy="23.5" r="2.5" class="b"/><circle cx="23.5" cy="23.5" r="2.5" class="b"/></svg>',
  reloj: '<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="11"/><path d="M16 10v6.5l4 2.5"/></svg>',
  cambio: '<svg viewBox="0 0 32 32"><path d="M7 13a9.5 9.5 0 0 1 17-3.5M25 19a9.5 9.5 0 0 1-17 3.5"/><path d="M24.5 5v5h-5M7.5 27v-5h5"/></svg>',
  corazon: '<svg viewBox="0 0 32 32"><path d="M16 26s-10-6-10-13a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3c0 7-10 13-10 13Z"/></svg>',
};
const waLink = t => `https://wa.me/${WA}?text=${encodeURIComponent(t)}`;

// ---------- menú ----------
const MENU = [
  ['Bebé niña', '#tienda', 'nina'], ['Bebé niño', '#tienda', 'nino'], ['Ceremonia', '#tienda', 'ceremonia'], ['Flamenca', '#flamenca'],
  ['Calzado', '#tienda', 'calzado'], ['Capotas y gorros', '#tienda', 'capotas'], ['Hogar', '#tienda', 'hogar'], ['Ofertas', '#ofertas'], ['Vístelo', '#vistelo', '', 'destacado'],
];
const menuLinks = MENU.map(([t, h, tab, cls]) => `<li><a href="${h}"${tab ? ` data-tab="${tab}"` : ''}${cls ? ` class="${cls}"` : ''}>${t}</a></li>`).join('');

// ---------- portada ----------
const comp = n => fs.existsSync(path.join(ROOT, 'img', n + '.webp'));
const SLIDES = [
  { cls: 'sl-vistelo', kicker: 'Nuevo en Topalín', h: 'Vístelo antes de comprarlo', p: 'Elige capota, conjunto y zapatos y míralos puestos en el bebé. Con sus precios y sus tallas.', btn: ['Probar el vestidor', '#vistelo'],
    imgs: [['img/hero-nina.webp', 'Bebé niña con el vestido Rudolf, gorro de pompón y merceditas de charol rojas'], ['img/hero-nino.webp', 'Bebé niño con el pelele Zarzal, capota Juliana y botas inglesitas']] },
  { cls: 'sl-ceremonia', kicker: 'Ceremonia', h: 'Colección Poema de Lilus', p: 'Vestidos, capas y coronas de flores para bodas, bautizos y comuniones. De 3 meses a 16 años.', btn: ['Ver ceremonia', '#tienda', 'ceremonia'],
    imgs: [[img(18673), 'Niña con el vestido manga francesa Poema'], [img(18677), 'Vestido de bebé Poema'], [img(18675), 'Vestido manga francesa Poema en verde']] },
  { cls: 'sl-flamenca', kicker: 'Moda flamenca', h: 'Vestidos de bata Amanecer y Carmín', p: 'De 6 a 12 años, en ocho colores. Desde 44,99 €.', btn: ['Ver flamenca', '#flamenca'],
    imgs: [[img(19484), 'Niña con vestido de bata Amanecer fresa'], [img(19488), 'Vestido de bata Amanecer verde menta'], [img(19482), 'Vestido de bata Amanecer rojo']] },
];
const slides = SLIDES.map((s, k) => `<div class="slide ${s.cls}" role="group" aria-roledescription="diapositiva" aria-label="${k + 1} de ${SLIDES.length}"${k ? ' aria-hidden="true"' : ''}>
      <div class="wrap slide-in">
        <div class="slide-txt">
          <p class="kicker">${s.kicker}</p>
          <${k ? 'h2' : 'h1'} class="slide-h">${s.h}</${k ? 'h2' : 'h1'}>
          <p>${s.p}</p>
          <a class="btn" href="${s.btn[1]}"${s.btn[2] ? ` data-tab="${s.btn[2]}"` : ''}${k ? ' tabindex="-1"' : ''}>${s.btn[0]}</a>
        </div>
        <div class="slide-fotos n${s.imgs.length}">${s.imgs.map(([src, alt], j) => `<img src="${src}" alt="${esc(alt)}"${k || j > 1 ? ' loading="lazy"' : ' fetchpriority="high"'}>`).join('')}</div>
      </div>
    </div>`).join('\n');

const CATS = [
  ['Bebé niña', 19201, '#tienda', 'nina'], ['Bebé niño', 19101, '#tienda', 'nino'], ['Ceremonia', 18677, '#tienda', 'ceremonia'], ['Flamenca', 19488, '#flamenca'],
  ['Abrigos', 18865, '#tienda', 'nina'], ['Calzado', 19470, '#tienda', 'calzado'], ['Capotas y gorros', 19390, '#tienda', 'capotas'], ['Hogar', 19438, '#tienda', 'hogar'],
];
const cats = CATS.map(([t, id, h, tab]) => `<li><a href="${h}"${tab ? ` data-tab="${tab}"` : ''}><span class="cat-img"><img src="${img(id)}" alt="" loading="lazy" ${dim(id + '-1')}></span><span>${t}</span></a></li>`).join('');

const TABS = [['nina', 'Bebé niña'], ['nino', 'Bebé niño'], ['ceremonia', 'Ceremonia'], ['calzado', 'Calzado y calcetines'], ['capotas', 'Capotas y gorros'], ['basicos', 'Bodys y básicos'], ['hogar', 'Hogar']];
const tabs = `<div class="tabs" role="tablist" aria-label="Secciones de la tienda">${TABS.map(([k, t], i) => `<button type="button" role="tab" id="tab-${k}" aria-controls="panel-${k}" aria-selected="${!i}" tabindex="${i ? -1 : 0}" data-t="${k}">${t}</button>`).join('')}</div>
      ${TABS.map(([k, t], i) => `<div class="tab-panel" role="tabpanel" id="panel-${k}" aria-labelledby="tab-${k}"${i ? ' hidden' : ''}>${grid(LISTAS[k])}</div>`).join('\n')}`;

const BANNERS = [['ban-ceremonia', 'Ceremonia', '#tienda', 'ceremonia', 'Niña con vestido de ceremonia verde agua y lazo en el pelo'], ['ban-abrigos', 'Abrigos y rebecas', '#tienda', 'nina', 'Niña con rebeca rosa de punto y cuello de pelo'], ['ban-ofertas', 'Últimas ofertas', '#ofertas', '', 'Calcetín alto con borla, patucos y jerséis de punto'], ['ban-bodys', 'Bodys de algodón', '#tienda', 'basicos', 'Bodys de bambula en varios colores']];
const banners = BANNERS.map(([f, t, h, tab, alt]) => `<li><a href="${h}"${tab ? ` data-tab="${tab}"` : ''}><img src="img/${f}.webp" alt="${esc(alt)}" loading="lazy" ${dim(f)}><span>${t}</span></a></li>`).join('');

// ---------- probador ----------
const COLOR_FOTO = { 19390: 'Blanco', 6354: 'Rojo', 19470: 'Camel', 14876: 'Rojo', 6353: 'Azul Francia', 19389: 'Azul Francia', 19399: 'Marino', 19472: 'Azul Francia', 19466: 'Celeste', 14786: 'Camel', 14781: 'Marino' };
const PRO = {};
for (const [quien, d] of Object.entries(PROBADOR)) {
  const capa = (z, id) => d.capa[id] || `${quien}-${{ ropa: 'r', abrigo: 'a', cabeza: 'c', pies: 'p' }[z]}-${id}`;
  PRO[quien] = { looks: d.looks.map(([n, s]) => ({ n, s: Object.fromEntries(Object.entries(s).map(([k, v]) => [k, String(v)])) })), zonas: {} };
  for (const z of ['cabeza', 'ropa', 'abrigo', 'pies']) PRO[quien].zonas[z] = d[z].map(id => {
    const c = capa(z, id); if (!comp('pr/' + c)) throw new Error('falta la capa ' + c);
    const o = { id: String(id), capa: c };
    if (COLOR_FOTO[id]) { if (!P[id].colores.some(x => x.n === COLOR_FOTO[id])) throw new Error('color de foto ' + id + ' ' + COLOR_FOTO[id] + ' no está en ' + P[id].colores.map(x => x.n)); o.color = COLOR_FOTO[id]; }
    const pr = procesado[c]; if (pr && pr.pies) o.pies = [+(pr.pies.dx / 832 * 100).toFixed(2), +(pr.pies.dy / 1248 * 100).toFixed(2)];
    return o;
  });
}
const ZN = [['cabeza', 'Cabeza', 'Capotas, gorros y lazos'], ['ropa', 'Conjunto', 'Vestidos, peleles y jesusines'], ['abrigo', 'Abrigo', 'Se pone encima del conjunto'], ['pies', 'Pies', 'Zapatos y calcetines']];
const PIN = { cabeza: [50, 8], ropa: [50, 47], abrigo: [27, 53], pies: [50, 91] };

// ---------- datos para el navegador ----------
const ids = new Set(); for (const l of Object.values(LISTAS)) l.forEach(i => ids.add(String(i))); for (const d of Object.values(PROBADOR)) for (const z of ['ropa', 'abrigo', 'cabeza', 'pies']) d[z].forEach(i => ids.add(String(i)));
const DATA = {
  P: Object.fromEntries([...ids].map(id => { const p = P[id]; return [id, { n: p.nombre, m: p.marca, e: p.edad, pr: p.precio, an: p.antes, c: p.colores, t: p.tallas, f: fotos(id), ref: p.ref, pb: EN_PROB[id] || null }]; })),
  PRO, ZN, PIN, gratis: 120, wa: WA,
};

const html = `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Topalín · Ropa de bebé y niño en Málaga · Ceremonia, punto y flamenca</title>
<meta name="description" content="Tienda online de ropa de bebé y niño desde Málaga: ceremonia, punto, jesusines, peleles, capotas, calzado y flamenca. Envío gratis a península desde 120 € y entrega en 48/72 h.">
<meta name="robots" content="noindex">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Topalín · Moda infantil">
<meta property="og:title" content="Topalín · Ropa de bebé y niño en Málaga">
<meta property="og:description" content="Ceremonia, punto, calzado y flamenca. Prueba la ropa en el bebé antes de comprarla con el probador «Vístelo».">
<meta property="og:url" content="${BASE_URL}">
<meta property="og:image" content="${BASE_URL}img/og.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="theme-color" content="#ffffff">
<link rel="icon" href="img/favicon.png">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Nunito+Sans:opsz,wght@6..12,400;6..12,600;6..12,700;6..12,800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="${ver('estilo.css')}">
</head>
<body>
<a class="skip" href="#contenido">Saltar al contenido</a>
<div class="topbar"><div class="wrap topbar-in">
  <p class="topbar-msg"><span>Envío gratis a península desde 120 €</span><span>Entrega en 48/72 h con Correos</span><span>Cambios en 14 días por WhatsApp</span></p>
  <p class="topbar-dcha"><a href="${waLink('Hola, tengo una consulta sobre la tienda.')}" target="_blank" rel="noopener">WhatsApp 661 216 909</a><span>L-V de 9:00 a 20:00</span></p>
</div></div>
<header class="header">
  <div class="wrap header-in">
    <button type="button" class="ic-btn solo-movil" id="abrirMenu" aria-label="Abrir el menú" aria-expanded="false" aria-controls="menuMovil">${ICO.menu}</button>
    <a href="#inicio" class="logo"><img src="img/logo.webp" alt="Topalín, moda infantil" ${dim('logo')}></a>
    <form class="buscar" role="search" id="buscar" autocomplete="off">
      <label for="q" class="sr">Buscar en la tienda</label>
      <input id="q" type="search" placeholder="¿Qué buscas? Jesusín, capota, merceditas…" aria-controls="sugerencias" aria-autocomplete="list" aria-expanded="false">
      <button type="submit" aria-label="Buscar">${ICO.buscar}</button>
      <ul class="sugerencias" id="sugerencias" role="listbox" hidden></ul>
    </form>
    <nav class="acciones" aria-label="Contacto y cesta">
      <a href="tel:+34952171688" class="acc solo-escritorio">${ICO.tel}<span>952 17 16 88</span></a>
      <a href="${waLink('Hola, tengo una consulta sobre la tienda.')}" class="acc" target="_blank" rel="noopener">${ICO.wa}<span>WhatsApp</span></a>
      <a href="#cuenta" class="acc solo-escritorio" data-aviso="cuenta">${ICO.user}<span>Mi cuenta</span></a>
      <button type="button" class="acc" id="abrirCesta" aria-label="Cesta, 0 productos">${ICO.cesta}<span>Cesta</span><b class="contador" id="contador" hidden>0</b></button>
    </nav>
  </div>
  <nav class="menu" aria-label="Secciones"><div class="wrap"><ul>${menuLinks}</ul></div></nav>
</header>
<div class="velo" id="velo" hidden></div>
<nav class="menu-movil" id="menuMovil" aria-label="Menú" hidden>
  <div class="mm-cab"><img src="img/logo.webp" alt="Topalín" ${dim('logo')}><button type="button" class="ic-btn" id="cerrarMenu" aria-label="Cerrar el menú">${ICO.cerrar}</button></div>
  <ul>${menuLinks}</ul>
  <div class="mm-pie"><a href="tel:+34952171688">${ICO.tel} 952 17 16 88</a><a href="${waLink('Hola, tengo una consulta sobre la tienda.')}" target="_blank" rel="noopener">${ICO.wa} WhatsApp 661 216 909</a><p>L-V de 9:00 a 20:00</p></div>
</nav>

<main id="contenido">
  <section class="hero" id="inicio" aria-roledescription="carrusel" aria-label="Destacados">
    <div class="slides" id="slides">${slides}</div>
    <div class="wrap hero-ctrl">
      <button type="button" class="hero-flecha" data-sl="-1" aria-label="Diapositiva anterior"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button>
      <div class="puntos">${SLIDES.map((s, k) => `<button type="button" data-ir="${k}" aria-label="Ver diapositiva ${k + 1}"${k ? '' : ' aria-current="true"'}></button>`).join('')}</div>
      <button type="button" class="hero-flecha" data-sl="1" aria-label="Diapositiva siguiente"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button>
    </div>
  </section>

  <section class="ventajas" aria-label="Por qué comprar en Topalín"><div class="wrap"><ul>
    <li>${ICO.camion}<p><b>Envío gratis desde 120 €</b><span>Península. Baleares desde 200 €</span></p></li>
    <li>${ICO.reloj}<p><b>Entrega en 48/72 h</b><span>Con Correos, máximo 4 días laborables</span></p></li>
    <li>${ICO.cambio}<p><b>Cambios en 14 días</b><span>Nos escribes por WhatsApp y te lo gestionamos</span></p></li>
    <li>${ICO.corazon}<p><b>Desde Málaga</b><span>Especialistas en ropa de bebé y niño</span></p></li>
  </ul></div></section>

  <section class="categorias" aria-label="Categorías"><div class="wrap"><ul>${cats}</ul></div></section>

  <section class="seccion" id="novedades"><div class="wrap">
    ${titulo('Novedades', '<a class="ver-todo" href="#tienda" data-tab="nina">Ver toda la ropa</a>')}
    ${rail(LISTAS.novedades, 'railNov')}
  </div></section>

  <section class="vistelo" id="vistelo" aria-labelledby="vsTit"><div class="wrap">
    <div class="sec-tit"><h2 id="vsTit">Vístelo antes de comprarlo</h2></div>
    <p class="vs-intro">Elige una capota, un conjunto, un abrigo y unos zapatos y míralos puestos en el bebé. Todo es de la tienda, con su precio y sus tallas. Cuando te guste, lo añades a la cesta de una vez.</p>
    <div class="vs-barra-sup">
      <div class="vs-quien" role="radiogroup" aria-label="Para quién">
        <button type="button" role="radio" aria-checked="true" data-quien="nina" class="on">Niña</button>
        <button type="button" role="radio" aria-checked="false" data-quien="nino">Niño</button>
      </div>
      <div class="vs-looks"><span>Empieza con un look:</span><div id="vsLooks"></div></div>
    </div>
    <div class="vs-grid">
      <div class="vs-escena" id="vsEscena">
        <div class="vs-marco" id="vsMarco">
          <img class="vs-capa vs-cuerpo on" src="img/pr/base-nina.webp" alt="Bebé con el conjunto elegido" width="720" height="1080">
          <img class="vs-capa vs-cuerpo" alt="" width="720" height="1080">
          <img class="vs-capa vs-pies" alt="" width="720" height="1080" hidden>
          <img class="vs-capa vs-cabeza" alt="" width="720" height="1080" hidden>
          ${ZN.map(([k], i) => `<button type="button" class="vs-pin" data-z="${k}" style="left:${PIN[k][0]}%;top:${PIN[k][1]}%" aria-label="${i + 1}. ${ZN[i][1]}">${i + 1}</button>`).join('')}
        </div>
        <div class="vs-lleva"><p class="vs-lleva-t">Lo que lleva</p>${ZN.map(([k, n], i) => `<button type="button" class="vs-tag" data-z="${k}"><span class="vs-tag-img"><img alt="" hidden></span><span class="vs-tag-txt"><b>${i + 1}. ${n}</b><em>Sin elegir</em></span></button>`).join('')}</div>
        <p class="vs-nota">Fotos de muestra hechas con sus prendas. El color puede variar un poco.</p>
      </div>
      <div class="vs-panel">
        <div class="vs-zonas" role="tablist" aria-label="Zonas">${ZN.map(([k, n], i) => `<button type="button" role="tab" data-z="${k}" aria-selected="${k === 'ropa'}" tabindex="${k === 'ropa' ? 0 : -1}"><span class="num">${i + 1}</span>${n}</button>`).join('')}</div>
        <p class="vs-zona-d" id="vsZonaD"></p>
        <ul class="vs-prods" id="vsProds"></ul>
        <div class="vs-det" id="vsDet" aria-live="polite"></div>
        <div class="vs-total">
          <ul class="vs-lineas" id="vsLineas"></ul>
          <p class="vs-suma"><span>Total del conjunto</span><strong id="vsTotal">0,00 €</strong></p>
          <div class="envio-barra" id="vsBarra"><i></i></div>
          <p class="vs-falta" id="vsFalta"></p>
          <div class="vs-btns">
            <button type="button" class="btn" id="vsAdd" disabled>Añadir el conjunto a la cesta</button>
            <a class="btn btn-sec" id="vsWa" href="#" target="_blank" rel="noopener">${ICO.wa} Consultar tallas por WhatsApp</a>
          </div>
        </div>
      </div>
    </div>
  </div></section>

  <section class="banners" aria-label="Colecciones"><div class="wrap"><ul>${banners}</ul></div></section>

  <section class="seccion" id="tienda"><div class="wrap">
    ${titulo('Tienda')}
    ${tabs}
  </div></section>

  <section class="flamenca" id="flamenca"><div class="wrap">
    <div class="fl-txt">
      <p class="kicker">Moda flamenca</p>
      <h2>Vestidos de bata para la feria</h2>
      <p>Modelos Amanecer y Carmín, de 6 a 12 años. En ceremonia y flamenca solo se admite cambio de talla.</p>
    </div>
    ${rail(LISTAS.flamenca, 'railFla')}
  </div></section>

  <section class="seccion" id="ofertas"><div class="wrap">
    ${titulo('Últimas ofertas', '<p class="sec-sub">Ceremonia de Lilus, colección Dulcinea, a mitad de precio</p>')}
    ${grid(LISTAS.ofertas)}
  </div></section>

  <section class="seccion gris" id="vendidos"><div class="wrap">
    ${titulo('Los más vendidos')}
    ${rail(LISTAS.vendidos, 'railMV')}
  </div></section>

  <section class="nosotros" id="nosotros"><div class="wrap nos-in">
    <div class="nos-txt">
      <div class="sec-tit"><h2>Especialistas en moda infantil</h2></div>
      <p>En Topalín trabajamos con cariño y solecito desde Málaga, y estamos especializados en ropa de bebé y niño: punto hecho para el invierno, conjuntos de hilo y algodón para el verano, ceremonia y flamenca.</p>
      <p>Si dudas con una talla o quieres ver una prenda con más detalle, escríbenos por WhatsApp y te mandamos fotos.</p>
      <a class="btn btn-sec" href="${waLink('Hola, quería consultar una talla.')}" target="_blank" rel="noopener">${ICO.wa} Escribir por WhatsApp</a>
    </div>
    <div class="nos-info" id="ayuda">
      <h3>Envíos y cambios</h3>
      <ul>
        <li><b>Envío gratis</b> a península desde 120 € y a Baleares desde 200 €. Canarias, Ceuta y Melilla: 10,50 €.</li>
        <li><b>Entrega con Correos</b> en 48/72 h (pedidos antes de las 15:00), máximo 4 días laborables.</li>
        <li><b>Cambios y devoluciones</b> en 14 días naturales. Para un cambio, añade la etiqueta de devolución (5,50 €) a tu nuevo pedido.</li>
        <li><b>Ceremonia, flamenca y pastorcilla:</b> solo cambio de talla.</li>
      </ul>
      <h3>Dónde estamos</h3>
      <p>Calle Hermanas Bronte 50-52, Pol. Ind. Guadalhorce, 29004 Málaga<br><a href="tel:+34952171688">952 17 16 88</a> · <a href="${waLink('Hola, tengo una consulta.')}" target="_blank" rel="noopener">WhatsApp 661 216 909</a> · <a href="mailto:bebetopalin@gmail.com">bebetopalin@gmail.com</a></p>
    </div>
  </div></section>

  <section class="boletin"><div class="wrap bol-in">
    <div><h2>Novedades y ofertas en tu correo</h2><p>Te avisamos cuando entra colección nueva. Puedes darte de baja cuando quieras.</p></div>
    <form id="boletin"><label for="bolEmail" class="sr">Tu correo electrónico</label><input id="bolEmail" type="email" required placeholder="Tu correo electrónico" autocomplete="email"><button class="btn" type="submit">Apuntarme</button></form>
  </div></section>
</main>

<footer class="pie"><div class="wrap pie-in">
  <div class="pie-marca"><img src="img/logo.webp" alt="Topalín, moda infantil" ${dim('logo')} loading="lazy"><p>Ropa de bebé y niño desde Málaga.</p></div>
  <div><h3>Productos</h3><ul><li><a href="#novedades">Novedades</a></li><li><a href="#vendidos">Los más vendidos</a></li><li><a href="#ofertas">Ofertas</a></li><li><a href="#vistelo">Vístelo</a></li></ul></div>
  <div><h3>Nuestra empresa</h3><ul><li><a href="#ayuda">Envío y devoluciones</a></li><li><a href="#nosotros">Sobre nosotros</a></li><li><a href="#legal" data-aviso="legal">Aviso legal</a></li><li><a href="#legal" data-aviso="legal">Términos y condiciones</a></li><li><a href="#legal" data-aviso="legal">Privacidad y cookies</a></li></ul></div>
  <div><h3>Contacto</h3><p>Calle Hermanas Bronte 50-52<br>Pol. Ind. Guadalhorce, 29004 Málaga</p><p><a href="tel:+34952171688">952 17 16 88</a><br><a href="${waLink('Hola, tengo una consulta.')}" target="_blank" rel="noopener">WhatsApp 661 216 909</a><br><a href="mailto:bebetopalin@gmail.com">bebetopalin@gmail.com</a></p></div>
  <div><h3>Pago seguro</h3><p>Tarjeta y PayPal.</p><p class="pagos"><span>VISA</span><span>Mastercard</span><span>PayPal</span></p></div>
</div><div class="wrap pie-legal"><p>© 2026 Topal G.P.C., S.L. Todos los derechos reservados.</p></div></footer>

<div class="cesta" id="cesta" role="dialog" aria-modal="true" aria-labelledby="cestaTit" hidden>
  <div class="cesta-cab"><h2 id="cestaTit">Tu cesta</h2><button type="button" class="ic-btn" id="cerrarCesta" aria-label="Cerrar la cesta">${ICO.cerrar}</button></div>
  <div class="cesta-envio"><p id="cestaEnvio"></p><div class="envio-barra" id="cestaBarra"><i></i></div></div>
  <ul class="cesta-lista" id="cestaLista"></ul>
  <div class="cesta-pie">
    <p class="cesta-sub"><span>Subtotal</span><strong id="cestaSub">0,00 €</strong></p>
    <p class="cesta-nota">IVA incluido. Gastos de envío al finalizar.</p>
    <button type="button" class="btn" id="pagar">Finalizar compra</button>
    <a class="btn btn-sec" id="cestaWa" href="#" target="_blank" rel="noopener">${ICO.wa} Hacer el pedido por WhatsApp</a>
  </div>
</div>

<div class="modal" id="ficha" role="dialog" aria-modal="true" aria-labelledby="fichaNom" hidden>
  <div class="modal-caja">
    <button type="button" class="ic-btn modal-x" id="cerrarFicha" aria-label="Cerrar la ficha">${ICO.cerrar}</button>
    <div class="ficha" id="fichaCuerpo"></div>
  </div>
</div>
<div class="aviso" id="aviso" role="status" aria-live="polite" hidden></div>

<script>window.TOPALIN=${JSON.stringify(DATA)};</script>
<script src="${ver('app.js')}"></script>
<script src="${ver('vistelo.js')}"></script>
<script async src="https://gg-visitas.josugarciandia.workers.dev/v.js" data-demo="topalin"></script>
</body>
</html>
`;
fs.writeFileSync(path.join(ROOT, 'index.html'), html);
console.log('index.html', (html.length / 1024).toFixed(0) + ' KB', 'productos', ids.size);
