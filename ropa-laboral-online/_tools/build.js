// Genera index.html de la muestra de Ropa Laboral Online (P&B Uniformes, Sant Boi de Llobregat), 9-dic-2026.
// Estructura de la v2 de MS Diseño Textil / Universal Partner: perchero de portada, sectores, PROBADOR «de la cabeza a los pies»
// (modelo con sus prendas + zonas del cuerpo + total para toda la plantilla), tienda, «Personaliza tu ropa de trabajo»,
// uniformes por sector y calzado en órbita.
// Datos, precios, tallas y colores: los de su web (ropalaboralonline.com, leídos el 9-dic-2026), en _tools/datos.js.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const D = require('./datos.js');
const { ROOT, P, PID, TABS, ZONAS, EQ, TIPOS, PERCHA, RUNWAY, ORBITA_IDS, SECT } = D;
const BASE_URL = 'https://ggeelcano.github.io/demos/ropa-laboral-online/';
const WA = '34640165334';
const wa = t => `https://wa.me/${WA}?text=${encodeURIComponent(t)}`;
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const euro = n => n.toFixed(2).replace('.', ',') + ' €';
const ver = f => f + '?v=' + crypto.createHash('md5').update(fs.readFileSync(path.join(ROOT, f))).digest('hex').slice(0, 8);
const meta = JSON.parse(fs.readFileSync(path.join(ROOT, '_src', 'meta.json'), 'utf8'));
const dims = id => meta[id] ? `width="${meta[id][0]}" height="${meta[id][1]}"` : '';
const IMG = id => `img/${id}.webp`;
const existe = id => fs.existsSync(path.join(ROOT, 'img', id + '.webp'));
const medida = id => { const m = require('child_process').execFileSync(process.execPath, ['-e', `require('C:/Users/josug/workspace/node_modules/sharp')(${JSON.stringify(path.join(ROOT, 'img', id + '.webp'))}).metadata().then(m=>process.stdout.write(m.width+'x'+m.height))`]).toString().split('x'); return [+m[0], +m[1]]; };

// ---------- su envío y sus descuentos (banners de su web) ----------
const ENVIO = 5.9, GRATIS = 300, DESC = [[500, 5], [1000, 10]];

// fotos de cada producto
for (const p of P) p.img = ['a', 'b', 'c'].map(l => `p-${p.id}-${l}`).filter(existe);
const plazo = 'Te damos la fecha de entrega al confirmar el pedido. Con logo, 10-15 días más.';

// ---------- probador: datos que van a la página ----------
const MO = {}; for (const f of fs.readdirSync(path.join(ROOT, 'img'))) if (/^mo-/.test(f)) MO[f.replace('.webp', '')] = 1;
const EQUIPO = {
  zonas: ZONAS.map(z => ({ k: z.k, n: z.n, d: z.d, pin: z.pin, lado: z.lado, subs: z.subs })),
  items: Object.fromEntries(Object.entries(EQ).map(([k, l]) => [k, l.map(([pid, mo, col, sub]) => {
    const p = PID[pid]; if (!p) throw new Error('probador sin producto ' + pid);
    if (mo && !MO['mo-' + mo]) throw new Error('falta la foto del modelo mo-' + mo);
    const color = col && p.colores.find(c => c.n === col) ? col : (p.colores[0] ? p.colores[0].n : null);
    return { pid: p.id, mo: mo ? 'mo-' + mo : null, color, sub };
  })])),
  tipos: TIPOS.map(([n, sel]) => ({ n, sel: Object.fromEntries(Object.entries(sel).map(([k, v]) => [k, String(v)])) })),
  dim: medida('mo-base'),
};
const MO_INI = 'mo-polo-av';

// ---------- pasarela ----------
for (const l of RUNWAY) { const [w, h] = medida(l.img); l.w = w; l.h = h; }
const ORBITA = ORBITA_IDS.map(id => { const p = PID[id]; return { pid: p.id, t: p.nombre, marca: 'Ref. ' + p.ref, img: 'or-' + id, precio: p.precio, tallas: p.tallas }; });
const dosCifras = k => String(k + 1).padStart(2, '0');

// ---------- generador: su camiseta 208 (3,20 €, 26 colores) ----------
const TEE = PID['208'];
const COLORES_TEE = TEE.colores.filter(c => !/Fucsia|Malva|Marrón/.test(c.n));
const TALLAS_TEE = TEE.tallas;
const TEE_INI = COLORES_TEE.find(c => c.n === 'Azul marino') || COLORES_TEE[0];
const swatch = c => `<button type="button" class="sw${c === TEE_INI ? ' on' : ''}" role="radio" aria-checked="${c === TEE_INI}" data-color="${esc(c.n)}" data-hex="${c.hex}" style="--c:${c.hex}" aria-label="${esc(c.n)}"></button>`;
const caraTee = lado => `<div class="cara cara-${lado}" data-lado="${lado}">
          <div class="tee-color"></div>
          <div class="zona" data-lado="${lado}"></div>
          <img class="tee-shade" src="img/tee-shade-${lado}.webp" alt="" width="900" height="900">
          <img class="tee-light" src="img/tee-light-${lado}.webp" alt="" width="900" height="900">
        </div>`;
const POSICIONES = ['Sobre el bolsillo izquierdo (pecho)', 'Sobre el bolsillo derecho', 'Parte frontal (grande)', 'Parte superior de la espalda', 'Espalda (grande)', 'Manga derecha', 'Manga izquierda', 'Cuello'];

const FAQ = [
  ['¿Puedo poner el logo de mi empresa?', 'Sí. Personalizamos con serigrafía, vinilo y bordado, y bajo presupuesto con otras técnicas. Eliges la prenda, la posición (pecho, espalda, manga, cuello…) y nos mandas el logo. Te confirmamos el precio antes de hacerlo.'],
  ['¿Cuánto tarda en llegar mi pedido?', 'Los pedidos se entregan por mensajería en un máximo de 48 horas desde que la mercancía sale de nuestro almacén. Como pedimos al fabricante la mayoría de prendas, al hacer el pedido te enviamos un correo con la fecha aproximada. Si lleva personalización, añade entre 10 y 15 días.'],
  ['¿Cuánto cuesta el envío?', 'Los portes son gratis en compras de más de 300 €. Por debajo, 5,90 € por pedido.'],
  ['¿Hay descuento por volumen?', 'Sí: un 5 % en pedidos de más de 500 € y un 10 % en pedidos de más de 1.000 €. Si vas a vestir a una plantilla grande, llámanos y te preparamos el pedido.'],
  ['¿Los precios llevan IVA?', 'Sí, todos los precios de la tienda llevan el IVA incluido. Con cada pedido te hacemos la factura a nombre de tu empresa.'],
  ['¿Cómo se paga?', 'Con tarjeta por la pasarela segura del Banco Sabadell, con PayPal o por transferencia bancaria.'],
  ['¿Qué hago si no encuentro mi talla o el color?', 'Escríbenos o llámanos al 93 016 18 05 o al 640 165 334: el catálogo de nuestros fabricantes es mucho más amplio que la tienda y te asesoramos sin compromiso.'],
  ['¿Puedo cambiar o devolver un artículo?', 'Escríbenos a info@pbuniformes.cat con el número de pedido y pasamos a recogerlo. Las prendas deben estar sin usar y con su etiqueta. Las prendas personalizadas no se pueden devolver.'],
];

const I = {
  wa: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2c-1.5 0-3-.4-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2c0 1.3.9 2.5 1 2.7.1.2 1.8 2.8 4.5 3.9 1.7.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2l-.4-.3Z"/></svg>',
  search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2"/><path d="m20 20-4-4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  pin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.8" d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>',
  phone: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2Z"/></svg>',
  menu: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  prev: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  next: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  bag: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l-1.2 12.2a1 1 0 0 1-1 .8H7.2a1 1 0 0 1-1-.8L5 8Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M9 10V6.5a3 3 0 0 1 6 0V10" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  upload: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V4m0 0-4.5 4.5M12 4l4.5 4.5M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  text: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 6V4h14v2M12 4v16m-3 0h6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  rot: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.3-5.7M20 4v4h-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  truck: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 6h11v9H2zM13 9h4l3 3v3h-7z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><circle cx="6" cy="17" r="2" fill="#fff" stroke="currentColor" stroke-width="1.8"/><circle cx="17" cy="17" r="2" fill="#fff" stroke="currentColor" stroke-width="1.8"/></svg>',
  pct: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19 19 5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="7" cy="7" r="2.5" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="17" cy="17" r="2.5" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>',
  chat: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H9l-5 4V5Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M8 9h8M8 12h5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  needle: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h14v12H5z" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M8 7h8M8 10h8M8 13h8" stroke="currentColor" stroke-width="1" opacity=".6"/><path d="M3 19h18M12 16v3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
};

const logo = (cls = '') => `<span class="logo${cls ? ' ' + cls : ''}"><i aria-hidden="true"></i><span><b>Ropa<strong>laboral</strong>online</b><small>“Vestimos tu empresa”</small></span></span>`;

// ---------- tarjetas de la tienda ----------
const card = p => {
  const tag = p.tag || (p.colores.length > 9 ? `${p.colores.length} colores` : '');
  const nombre = esc(p.nombre), buscar = esc([p.nombre, p.ref, ...p.colores.map(c => c.n)].join(' ').toLowerCase());
  const cuerpo = `<div class="card-img contain">
      <img src="${IMG(p.img[0])}" alt="${nombre}" loading="lazy" ${dims(p.img[0])}>
      ${p.img[1] ? `<img class="alt" src="${IMG(p.img[1])}" alt="" loading="lazy" ${dims(p.img[1])}>` : ''}
    </div>
    ${tag ? `<span class="tag">${esc(tag)}</span>` : ''}
    <p class="card-marca">Ref. ${esc(p.ref)}</p>
    <h3>${nombre}</h3>
    ${p.colores.length > 1 ? `<p class="card-col"><span class="mini-sw" aria-hidden="true">${p.colores.slice(0, 6).map(c => `<i style="--c:${c.hex};--c2:${c.hex2 || c.hex}"></i>`).join('')}</span>${p.colores.length} colores</p>` : ''}
    <p class="price">${euro(p.precio)}</p>`;
  return `<li class="card" data-tabs="${p.tabs}" data-name="${buscar}">
  <button class="card-main" type="button" data-ficha="${p.id}">${cuerpo}</button>
  <button class="card-cta" type="button" data-ficha="${p.id}">${I.bag}Añadir</button>
</li>`;
};

const DATA = {
  wa: WA, envio: ENVIO, gratis: GRATIS, desc: DESC,
  tee: { id: TEE.id, nombre: TEE.nombre, precio: TEE.precio, tallas: TALLAS_TEE },
  P: Object.fromEntries(P.map(p => [p.id, { id: p.id, nombre: p.nombre, ref: p.ref, precio: p.precio, img: p.img, tallas: p.tallas, colores: p.colores, logo: p.logo, plazo }])),
  equipo: EQUIPO,
  runway: RUNWAY.map(l => ({ t: l.t, piezas: l.piezas })),
  percha: PERCHA,
  orbita: ORBITA,
  posiciones: POSICIONES,
};

// ---------- probador: HTML ----------
const zonaCarta = (z, k) => `<button type="button" class="eq-carta lado-${z.lado}" data-z="${z.k}" aria-label="${k + 1}. ${esc(z.n)}: sin elegir">
          <span class="eq-c-txt"><strong><b>${k + 1}.</b> ${esc(z.n)}</strong><em>Sin elegir</em></span>
          <span class="eq-c-img"><img alt="" hidden><i class="eq-c-mas">${I.plus}</i></span>
        </button>`;
const EQ_HTML = `<section class="sec equipo" id="probador" aria-labelledby="t-eq">
  <div class="wrap">
    <div class="sec-head"><h2 id="t-eq">Viste a tu plantilla de la cabeza a los pies</h2></div>
    <p class="sec-sub">Elige una prenda para cada zona del cuerpo y mírala puesta en el modelo. Lo que eliges sale a su lado con su foto, y abajo tienes el total para toda la plantilla con los portes y el descuento por volumen.</p>
    <div class="eq-tipos" role="group" aria-label="Equipos tipo"><span>Empieza con un equipo tipo:</span>${TIPOS.map(([n], i) => `<button type="button" data-tipo="${i}"${i === 0 ? ' class="on" aria-pressed="true"' : ' aria-pressed="false"'}>${esc(n)}</button>`).join('')}<button type="button" data-tipo="-1" aria-pressed="false">Vaciar</button></div>
    <div class="eq">
      <div class="eq-cuerpo">
        <div class="eq-escena" id="eqEscena">
          <svg class="eq-lineas" aria-hidden="true"></svg>
          <div class="eq-modelo" style="aspect-ratio:${EQUIPO.dim[0]}/${EQUIPO.dim[1]}">
            <img class="on" src="${IMG(MO_INI)}" alt="El modelo con el equipo elegido" width="${EQUIPO.dim[0]}" height="${EQUIPO.dim[1]}" loading="lazy">
            <img alt="" width="${EQUIPO.dim[0]}" height="${EQUIPO.dim[1]}" loading="lazy">
            <span class="eq-barrido" aria-hidden="true"></span>
${ZONAS.map((z, k) => `            <button type="button" class="eq-pin" data-z="${z.k}" style="left:${z.pin[0]}%;top:${z.pin[1]}%" aria-label="Zona ${k + 1}: ${esc(z.n)}"><b>${k + 1}</b></button>`).join('\n')}
          </div>
          <div class="eq-cartas">
        ${ZONAS.map(zonaCarta).join('\n        ')}
          </div>
        </div>
        <div class="eq-barra" id="eqBarra"><p><span id="eqPers">1 persona</span> · <span id="eqFalta"></span></p><b><i></i><s style="left:${GRATIS / 1000 * 100}%"></s><s style="left:${500 / 1000 * 100}%"></s></b></div>
        <p class="eq-nota">Toca una zona del cuerpo o elígela en los pasos. El modelo se pone la prenda que tocas.</p>
      </div>
      <div class="eq-panel">
        <div class="eq-paso">
          <h3><b>1</b>¿Para cuántas personas?</h3>
          <div class="eq-pers"><div class="cant" data-cant="eq"><button type="button" data-d="-1" aria-label="Una persona menos">−</button><input id="eqN" value="1" inputmode="numeric" aria-label="Número de personas"><button type="button" data-d="1" aria-label="Una persona más">+</button></div><p>Una unidad de cada prenda por persona.</p></div>
        </div>
        <div class="eq-paso">
          <h3><b>2</b>De la cabeza a los pies <span class="eq-cuenta" id="eqCuenta"></span></h3>
          <div class="eq-zonas" role="tablist" aria-label="Zona del cuerpo">${ZONAS.map((z, k) => `<button type="button" role="tab" data-z="${z.k}" aria-selected="${k === 1}"${k === 1 ? ' class="on"' : ''}><i>${I.check}</i>${esc(z.n)}</button>`).join('')}</div>
          <div class="eq-subs" role="group" aria-label="Tipo de prenda"></div>
          <ul class="eq-prods" id="eqProds" aria-label="Prendas de esta zona"></ul>
        </div>
        <div class="eq-detalle" id="eqDet" aria-live="polite"></div>
        <div class="eq-res">
          <ul class="eq-lineas-res" id="eqLineas"></ul>
          <p class="eq-tot"><span>Por persona</span><strong id="eqUno">0,00 €</strong></p>
          <p class="eq-tot gran"><span id="eqTotN">Total</span><strong id="eqTotal">0,00 €</strong></p>
          <p class="eq-extra" id="eqExtra"></p>
          <button type="button" class="btn red full" id="eqAdd">${I.bag}Añadir el equipo a la cesta</button>
          <a class="btn outline full" id="eqWa" href="#" target="_blank" rel="noopener">${I.wa}Pedir presupuesto por WhatsApp</a>
          <p class="eq-pie">Precios con IVA. ¿Tallas distintas? Añade el equipo, cambia la talla y vuelve a añadir, o dínoslo por WhatsApp.</p>
        </div>
      </div>
    </div>
  </div>
</section>`;

// ---------- Página ----------
const html = `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Ropa laboral, alta visibilidad y calzado de seguridad | Ropa Laboral Online · P&amp;B Uniformes</title>
<meta name="description" content="Ropa de trabajo para industria, taller, alta visibilidad, hostelería, salud y limpieza, y calzado de seguridad. Personalizamos con tu logo. Portes gratis desde 300 €, 5 % de descuento desde 500 € y 10 % desde 1.000 €.">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#355d9a">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Ropa Laboral Online">
<meta property="og:url" content="${BASE_URL}">
<meta property="og:title" content="Ropa Laboral Online · Vestimos tu empresa">
<meta property="og:description" content="Ropa de trabajo y calzado de seguridad. Viste a tu plantilla de la cabeza a los pies y ponle tu logo.">
<meta property="og:image" content="${BASE_URL}img/og.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='10' fill='%23355d9a'/%3E%3Crect x='14' y='14' width='36' height='36' rx='3' fill='%23fff'/%3E%3Ccircle cx='32' cy='25' r='4.5' fill='%23355d9a'/%3E%3Ccircle cx='32' cy='39' r='4.5' fill='%23355d9a'/%3E%3C/svg%3E">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Barlow:wght@400;500;600;700&family=Barlow+Condensed:wght@600;700;800&family=Instrument+Serif:ital@0;1&family=Marcellus&family=Permanent+Marker&display=swap" rel="stylesheet">
<link rel="preload" as="image" href="img/${PERCHA[0].colores[0].pz}.webp">
<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>
<script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js","three/addons/":"https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/"}}</script>
<link rel="stylesheet" href="${ver('estilo.css')}">
<link rel="stylesheet" href="${ver('videos.css')}">
<link rel="stylesheet" href="${ver('videos2.css')}">
<link rel="stylesheet" href="${ver('rlo.css')}">
<link rel="stylesheet" href="${ver('equipo.css')}">
<script type="application/ld+json">${JSON.stringify({
  '@context': 'https://schema.org', '@type': 'ClothingStore', name: 'Ropa Laboral Online', legalName: 'P&B Uniformes i Publicitat, S.L.U.', url: 'https://www.ropalaboralonline.com',
  description: 'Venta de ropa laboral y calzado de seguridad para empresas de toda España. Empresa familiar con más de tres generaciones dedicadas a los uniformes.',
  telephone: '+34930161805', email: 'info@pbuniformes.cat',
  address: { '@type': 'PostalAddress', streetAddress: 'C/ Bonaventura Calopa, 54, Local 3', postalCode: '08830', addressLocality: 'Sant Boi de Llobregat', addressRegion: 'Barcelona', addressCountry: 'ES' },
})}</script>
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) })}</script>
<script async src="https://gg-visitas.josugarciandia.workers.dev/v.js" data-demo="ropalaboralonline"></script>
</head>
<body>
<a class="skip" href="#main">Saltar al contenido</a>

<div class="topbar" role="region" aria-label="Avisos">
  <p class="topbar-msg"><span class="on"><b>PORTES GRATIS</b>&nbsp;en compras superiores a 300 €</span><span><b>5 % DTO.</b>&nbsp;desde 500 € · <b>10 % DTO.</b>&nbsp;desde 1.000 €</span><span>Precios con IVA incluido</span><span>Personaliza tu equipo: vinilo, serigrafía y bordado</span></p>
</div>

<header class="header" id="arriba">
  <div class="header-row wrap">
    <button class="icon-btn only-m" id="abrirMenu" aria-label="Abrir menú" aria-expanded="false" aria-controls="menu">${I.menu}</button>
    <a href="#arriba" class="brand" aria-label="Ropa Laboral Online, inicio">${logo()}</a>
    <form class="search" role="search" id="buscador">
      <label for="q" class="sr">Buscar en la tienda</label>
      ${I.search}
      <input id="q" type="search" placeholder="¿Qué buscas? Pantalón, polo alta visibilidad, botas…" autocomplete="off">
    </form>
    <nav class="tools" aria-label="Accesos rápidos">
      <a href="tel:+34930161805" class="only-d">${I.phone}<span>93 016 18 05</span></a>
      <a href="${esc(wa('Hola, quería hacer una consulta.'))}" target="_blank" rel="noopener" class="tool-wa" aria-label="WhatsApp">${I.wa}<span>WhatsApp</span></a>
      <button type="button" class="tool-cesta" id="abrirCesta" aria-label="Abrir la cesta" aria-controls="cesta" aria-expanded="false">${I.bag}<span>Cesta</span><b class="cuenta" id="cuenta" hidden>0</b></button>
    </nav>
  </div>
  <div class="velo" id="velo" hidden></div>
  <nav class="menu" id="menu" aria-label="Categorías">
    <div class="menu-head only-m">${logo('sm')}<button class="icon-btn" id="cerrarMenu" aria-label="Cerrar menú">${I.close}</button></div>
    <ul class="wrap">
      <li class="menu-hot"><a href="#probador">Viste a tu plantilla</a></li>
      <li><a href="#tienda" data-go="ind">Industria y taller</a></li>
      <li><a href="#tienda" data-go="av">Alta visibilidad</a></li>
      <li><a href="#tienda" data-go="hos">Hostelería</a></li>
      <li><a href="#tienda" data-go="san">Salud y limpieza</a></li>
      <li><a href="#tienda" data-go="cal">Calzado de seguridad</a></li>
      <li><a href="#personaliza">Personaliza</a></li>
      <li><a href="#pasarela">Uniformes</a></li>
      <li><a href="#presupuesto">Empresas</a></li>
    </ul>
  </nav>
</header>

<main id="main">

<section class="percha" id="perchero" aria-labelledby="t-perchero">
  <h1 id="t-perchero" class="sr">Ropa Laboral Online: ropa de trabajo, alta visibilidad y calzado de seguridad</h1>
  <div class="pc-escena" id="pcEscena" data-modo="rail">
    <div class="pc-area">
      <span class="pc-rod" aria-hidden="true"></span>
      <ul class="pc-prendas">
${PERCHA.map((p, k) => `        <li class="pc-prenda"><button type="button" aria-label="Ver ${esc(p.n)}"><img class="pc-f" src="${IMG(p.colores[0].pz)}" alt="${esc(p.n)} en ${esc(p.colores[0].n.toLowerCase())}, colgada en la percha"${k === 0 ? ' fetchpriority="high"' : ' loading="lazy"'}><img class="pc-b" alt="" loading="lazy"></button></li>`).join('\n')}
      </ul>
      <p class="pc-indice" aria-hidden="true"><b>01</b><i></i></p>
      <div class="pc-ctl">
        <button type="button" class="pc-prev" aria-label="Prenda anterior">←</button>
        <button type="button" class="pc-next" aria-label="Prenda siguiente">→</button>
        <span class="pc-caras" role="group" aria-label="Cara de la prenda" hidden><button type="button" class="on" data-cara="f" aria-pressed="true">Delante</button><button type="button" data-cara="b" aria-pressed="false">Detrás</button></span>
        <span class="pc-pista" aria-hidden="true">o arrastra para pasar de prenda</span>
      </div>
      <button type="button" class="pc-volver" hidden>Volver al perchero ×</button>
    </div>
    <div class="pc-txt">
      <p class="pc-lema">Vestimos tu empresa. <em>De la cabeza a los pies.</em></p>
      <p class="pc-n"><span id="pcN">01</span> / ${dosCifras(PERCHA.length - 1)}<span class="pc-cat"> — ${esc(PERCHA[0].cat)}</span></p>
      <p class="pc-titulo" aria-live="polite"><span id="pcT1">${esc(PERCHA[0].n)}</span> <em id="pcT2">en ${esc(PERCHA[0].colores[0].n.toLowerCase())}</em></p>
      <p class="pc-desc">${esc(PERCHA[0].desc)}</p>
      <p class="pc-precio">${euro(PID[PERCHA[0].colores[0].pid].precio)}</p>
      <button type="button" class="pc-ver">Ver la prenda ↗</button>
      <div class="pc-detalle" hidden>
        <div class="pc-tallas-caja"><p class="pc-et">Talla</p><div class="pc-tallas" role="radiogroup" aria-label="Talla"></div></div>
        <div class="pc-col-caja"><p class="pc-et">Color</p><div class="pc-colores" role="radiogroup" aria-label="Color"></div></div>
        <button type="button" class="pc-add">Añadir a la cesta</button>
        <button type="button" class="pc-mas">Todas las opciones ↗</button>
        <div class="pc-acordeon"></div>
      </div>
    </div>
  </div>
</section>

<section class="sec sectores" id="sectores" aria-labelledby="t-sect">
  <div class="wrap">
    <h2 id="t-sect" class="sec-title">Ropa laboral por sector</h2>
    <ul class="sect">
${SECT.map(([k, im, t, d]) => `      <li><a href="#tienda" data-go="${k}"><img src="${IMG(im)}" alt="" loading="lazy" ${dims(im)}><span><strong>${esc(t)}</strong><em>${esc(d)}</em></span></a></li>`).join('\n')}
      <li><a href="#probador" class="sect-eq"><span><strong>Viste a tu plantilla</strong><em>Elige de la cabeza a los pies y mira el total para todo el equipo.</em></span></a></li>
    </ul>
  </div>
</section>

${EQ_HTML}

<section class="sec" id="tienda" aria-labelledby="t-tienda">
  <div class="wrap">
    <div class="sec-head">
      <h2 id="t-tienda">Tienda</h2>
      <div class="arrows only-d"><button class="arrow" data-dir="-1" aria-label="Productos anteriores">${I.prev}</button><button class="arrow" data-dir="1" aria-label="Más productos">${I.next}</button></div>
    </div>
    <div class="tabs" role="tablist" aria-label="Secciones de la tienda">
      ${TABS.map(([k, t], i) => `<button role="tab" data-tab="${k}" aria-selected="${i === 0}"${i === 0 ? ' class="on"' : ''}>${t}</button>`).join('')}
    </div>
    <p class="search-info" id="searchInfo" role="status" hidden></p>
    <ul class="rail" id="rail">
${P.map(card).join('\n')}
    </ul>
    <p class="note">Precios con IVA incluido. Portes gratis en compras superiores a 300 €.</p>
  </div>
</section>

<section class="sec config" id="personaliza" aria-labelledby="t-dis">
  <div class="wrap">
    <div class="sec-head"><h2 id="t-dis">Personaliza tu ropa de trabajo</h2><p class="config-desde">Camiseta desde <strong>${euro(TEE.precio)}</strong></p></div>
    <p class="sec-sub">Elige el color, sube el logo de tu empresa y colócalo. Lo hacemos en vinilo, serigrafía o bordado, y te confirmamos el precio del logo antes de hacerlo.</p>
    <div class="config-in">
      <div class="stage-col">
        <div class="stage" id="stage">
          <div class="prenda" id="prenda" style="--tee:${TEE_INI.hex}">
            ${caraTee('f')}
            ${caraTee('b')}
          </div>
          <div class="visor3d" id="visor3d" role="img" aria-label="Tu camiseta en 3D: arrástrala para girarla" hidden><span class="pista" aria-hidden="true">${I.rot}Arrastra para girarla</span></div>
          <div class="stage-bar">
            <div class="seg" role="group" aria-label="Ver la camiseta">
              <button type="button" data-ver="3d" aria-pressed="false">${I.rot}3D</button>
              <button type="button" class="on" data-ver="f" aria-pressed="true">Delante</button>
              <button type="button" data-ver="b" aria-pressed="false">Detrás</button>
            </div>
            <span class="stage-lados" id="ladosInfo">Sin logo todavía</span>
          </div>
        </div>
        <p class="stage-ayuda">En «3D», arrastra la camiseta para girarla. En «Delante» y «Detrás», arrastra tu logo para moverlo; en el móvil, pellizca con dos dedos para cambiar el tamaño.</p>
      </div>
      <div class="cfg">
        <p class="cfg-prenda"><img src="${IMG(TEE.img[0])}" alt="" width="56" height="56"><span><strong>${esc(TEE.nombre)}</strong> · Ref. ${esc(TEE.ref)}<br>Cuello redondo doble · ${euro(TEE.precio)} sin personalizar</span></p>
        <div class="paso">
          <h3><b>1</b>Color <span class="paso-val" id="colorNombre">${esc(TEE_INI.n)}</span></h3>
          <div class="swatches" role="radiogroup" aria-label="Color de la camiseta">${COLORES_TEE.map(swatch).join('')}</div>
        </div>
        <div class="paso">
          <h3><b>2</b>Tu logo <span class="paso-val" id="ladoNombre">delante</span></h3>
          <div class="add-btns">
            <label class="btn red sm subir">${I.upload}Subir logo<input type="file" id="subir" accept="image/png,image/jpeg,image/webp,image/svg+xml" class="sr"></label>
            <button type="button" class="btn outline sm" id="addTexto">${I.text}Añadir texto</button>
          </div>
          <button type="button" class="link" id="probarLogo">¿Sin logo a mano? Prueba con el de Ropa Laboral Online</button>
          <p class="cfg-err" id="cfgErr" role="alert" hidden></p>
          <div class="capa-ed" id="capaEd" hidden>
            <div class="texto-ed" id="textoEd" hidden>
              <label class="lbl" for="txtValor">Texto</label>
              <input id="txtValor" class="inp" maxlength="40" autocomplete="off">
              <div class="fila-op">
                <div class="fuentes" role="radiogroup" aria-label="Letra">
                  <button type="button" role="radio" data-font="dep" aria-checked="true" class="on">Rotulación</button>
                  <button type="button" role="radio" data-font="cla" aria-checked="false">Clásica</button>
                  <button type="button" role="radio" data-font="rot" aria-checked="false">A mano</button>
                </div>
                <div class="tcolores" role="radiogroup" aria-label="Color del texto">
                  ${[['Blanco', '#ffffff'], ['Negro', '#111111'], ['Azul', '#355d9a'], ['Rojo', '#c8102e'], ['Amarillo flúor', '#e6f700']].map(([n, h], i) => `<button type="button" role="radio" aria-checked="${i === 0}" class="tc${i === 0 ? ' on' : ''}" data-tc="${h}" style="--c:${h}" aria-label="${n}"></button>`).join('')}
                </div>
              </div>
            </div>
            <label class="rango"><span>Tamaño</span><input type="range" id="rTam" min="8" max="100" value="40"></label>
            <label class="rango"><span>Girar</span><input type="range" id="rGiro" min="-45" max="45" value="0"></label>
            <div class="capa-acc">
              <span class="medida" id="medida"></span>
              <button type="button" class="link" id="centrar">Centrar</button>
              <button type="button" class="link rojo" id="quitar">Quitar</button>
            </div>
          </div>
          <label class="tec-sel">Técnica<select id="cfgTec"><option>Vinilo</option><option>Serigrafía</option><option>Bordado</option><option>Aconsejadme</option></select></label>
        </div>
        <div class="paso">
          <h3><b>3</b>Talla y cantidad</h3>
          <div class="tallas" role="radiogroup" aria-label="Talla">${TALLAS_TEE.map(t => `<button type="button" role="radio" aria-checked="${t === 'M'}" class="${t === 'M' ? 'on' : ''}" data-talla="${t}">${t}</button>`).join('')}</div>
          <div class="cant-fila">
            <div class="cant" data-cant="cfg"><button type="button" data-d="-1" aria-label="Una menos">−</button><input id="cantCfg" value="1" inputmode="numeric" aria-label="Cantidad"><button type="button" data-d="1" aria-label="Una más">+</button></div>
            <div class="cant-rapida" role="group" aria-label="Cantidades habituales">${[10, 25, 50, 100].map(n => `<button type="button" data-n="${n}">${n}</button>`).join('')}</div>
          </div>
          <p class="cant-nota">¿Varias tallas? Añade una, cambia la talla y vuelve a añadir.</p>
        </div>
        <div class="resumen">
          <ul class="res-lineas" id="resLineas"></ul>
          <p class="res-unidad" id="resUnidad"></p>
          <p class="res-total"><span>Total prendas</span><strong id="resTotal">${euro(TEE.precio)}</strong></p>
          <p class="res-tramo" id="resTramo"></p>
          <p class="res-envio">IVA incluido · Portes gratis desde 300 €</p>
          <button type="button" class="btn red full" id="addCfg">${I.bag}Añadir a la cesta</button>
          <a class="btn outline full" id="waCfg" href="#" target="_blank" rel="noopener">${I.wa}Pedir por WhatsApp</a>
          <p class="res-nota">Revisamos tu logo y te confirmamos el precio del marcaje antes de hacerlo. No se cobra hasta que des el visto bueno.</p>
        </div>
      </div>
    </div>
  </div>
</section>

<section class="runway" id="pasarela" aria-labelledby="t-run">
  <div class="wrap rw-top">
    <div>
      <h2 id="t-run">Uniformes de pies a cabeza.</h2>
      <p>Cinco puestos de trabajo vestidos con prendas de la tienda. Toca un punto para ver la prenda.</p>
    </div>
    <div class="rw-estilos" role="group" aria-label="Vista de la pasarela">
      <button type="button" class="on" data-estilo="anillo" aria-pressed="true">Anillo 3D</button>
      <button type="button" data-estilo="pasarela" aria-pressed="false">Pasarela</button>
      <button type="button" data-estilo="fila" aria-pressed="false">Fila</button>
    </div>
  </div>
  <div class="rw-escena" id="rwEscena" data-estilo="anillo">
    <ul class="rw-modelos">
${RUNWAY.map((l, k) => `      <li class="rw-modelo" style="aspect-ratio:${l.w}/${l.h}"><button type="button" class="rw-foto" aria-label="Uniforme ${k + 1}: ${esc(l.t)}"><img src="${IMG(l.img)}" alt="${esc(l.alt)}" width="${l.w}" height="${l.h}" loading="lazy"></button>${l.piezas.map((p, j) => `<button type="button" class="rw-pin" style="left:${p.pin[0]}%;top:${p.pin[1]}%" data-pieza="${j}" aria-label="Ver ${esc(p.nombre)}"><b>${j + 1}</b><span>${esc(p.corto)}</span></button>`).join('')}</li>`).join('\n')}
    </ul>
    <aside class="rw-panel" id="rwPanel" aria-label="Prendas de este uniforme" hidden></aside>
    <div class="rw-pie">
      <p class="rw-idx" aria-live="polite"><span id="rwN">01</span><span id="rwNombre">${esc(RUNWAY[0].t)}</span></p>
      <span class="rw-barra" aria-hidden="true"><i></i></span>
      <span class="rw-nums">${RUNWAY.map((l, k) => `<button type="button" class="rw-num" aria-label="Ir al uniforme ${k + 1}: ${esc(l.t)}">${dosCifras(k)}</button>`).join('')}</span>
      <span class="rw-ctl"><button type="button" id="rwPlay" aria-pressed="false" aria-label="Poner en marcha la pasarela">▶</button><button type="button" id="rwPrev" aria-label="Uniforme anterior">←</button><button type="button" id="rwNext" aria-label="Uniforme siguiente">→</button></span>
    </div>
  </div>
  <div class="wrap rw-piezas-m" id="rwPiezasM"></div>
</section>

<section class="orbita" id="calzado" aria-labelledby="t-orb">
  <div class="ob-escena" id="obEscena" data-modo="orbita" style="--n:${ORBITA.length}">
    <div class="ob-txt">
      <p class="ob-k">Calzado de seguridad</p>
      <p class="ob-n">01 / ${dosCifras(ORBITA.length - 1)}</p>
      <h2 id="t-orb" class="ob-titulo" aria-live="polite">${esc(ORBITA[0].t)}</h2>
      <p class="ob-precio">${esc(ORBITA[0].marca)} · ${euro(ORBITA[0].precio)}</p>
      <button type="button" class="ob-ver">Ver detalles →</button>
    </div>
    <ul class="ob-items">
${ORBITA.map(it => `      <li class="ob-item"><button type="button" aria-label="${esc(it.t)}"><img src="${IMG(it.img)}" alt="${esc(it.t)}" loading="lazy" ${dims(it.img)}></button></li>`).join('\n')}
    </ul>
    <div class="ob-foco" hidden>
      <button type="button" class="ob-cerrar" aria-label="Volver a la órbita">×</button>
      <h3 class="ob-f-titulo">${esc(ORBITA[0].t)}</h3>
      <p class="ob-f-precio">${esc(ORBITA[0].marca)} · ${euro(ORBITA[0].precio)}</p>
      <p class="ob-et">Elige talla</p>
      <div class="ob-tallas" role="group" aria-label="Talla"></div>
      <button type="button" class="ob-add" disabled>Elige una talla</button>
      <button type="button" class="ob-disenar">Ver la ficha →</button>
    </div>
    <div class="ob-pie" hidden>
      <div class="ob-minis">${ORBITA.map(it => `<button type="button" aria-label="${esc(it.t)}"><img src="${IMG(it.img)}" alt="" loading="lazy"></button>`).join('')}</div>
      <div class="ob-nav"><button type="button" class="ob-prev" aria-label="Anterior">←</button><span class="ob-cuenta">01 / ${dosCifras(ORBITA.length - 1)}</span><button type="button" class="ob-next" aria-label="Siguiente">→</button></div>
    </div>
    <div class="ob-scrub" aria-hidden="true"><i></i></div>
  </div>
</section>

<section class="sec tecnicas" id="tecnicas" aria-labelledby="t-tec">
  <div class="wrap tec-in">
    <div>
      <div class="sec-head"><h2 id="t-tec">Personaliza tu equipo</h2></div>
      <p class="sec-sub">Tres formas de personalizar que puedes pedir con la compra. Para otras técnicas, pídenos presupuesto.</p>
      <ul class="tec-lista">
        <li><strong>Serigrafía</strong><span>La tinta pasa por una malla tensada y se estampa color a color sobre la prenda. Es la forma más económica y duradera, con los colores limitados. El tamaño del dibujo no influye en el precio.</span></li>
        <li><strong>Vinilo</strong><span>Lámina termoadhesiva de corte o de impresión y corte. La usamos para pocas prendas o para logos complejos con muchos colores.</span></li>
        <li><strong>Bordado</strong><span>Hilo sobre la prenda: la personalización de más prestigio. Ideal donde la imagen de calidad sea importante.</span></li>
      </ul>
    </div>
    <figure class="tec-pos"><img src="${IMG('posiciones')}" alt="Posiciones personalizables: cuello, sobre el bolsillo, bolsillo, manga, parte frontal, parte superior trasera y espalda" loading="lazy" ${dims('posiciones')}><figcaption>Posiciones donde podemos poner tu logo.</figcaption></figure>
  </div>
</section>

<section class="guia" id="guia" aria-labelledby="t-guia">
  <div class="wrap guia-in">
    <div class="guia-txt">
      <h2 id="t-guia">¿Qué ropa necesita tu empresa?</h2>
      <p>Cada puesto de trabajo exige unas características distintas. Dinos a qué os dedicáis y cuántos sois, y te aconsejamos prendas, tallas y normativa.</p>
    </div>
    <ul class="guia-cards">
      <li><a href="${esc(wa('Hola, somos una empresa de construcción/industria y necesitamos ropa de trabajo y calzado de seguridad.'))}" target="_blank" rel="noopener"><img src="${IMG('sec-ind')}" alt="" loading="lazy" ${dims('sec-ind')}><span>Obra, industria o almacén</span></a></li>
      <li><a href="${esc(wa('Hola, tengo un restaurante y quiero uniformar al equipo de cocina y sala.'))}" target="_blank" rel="noopener"><img src="${IMG('sec-hos')}" alt="" loading="lazy" ${dims('sec-hos')}><span>Restaurante u hotel</span></a></li>
      <li><a href="${esc(wa('Hola, somos una empresa de limpieza/sanidad y necesitamos uniformes.'))}" target="_blank" rel="noopener"><img src="${IMG('sec-san')}" alt="" loading="lazy" ${dims('sec-san')}><span>Limpieza o sanidad</span></a></li>
    </ul>
  </div>
</section>

<section class="pasos" aria-labelledby="t-pasos">
  <div class="wrap">
    <h2 id="t-pasos" class="sec-title">Así de fácil</h2>
    <ol>
      <li><b>01</b><strong>Elige prendas y tallas</strong><span>Por sector, o viste a tu plantilla de la cabeza a los pies.</span></li>
      <li><b>02</b><strong>Añade tu logo</strong><span>Vinilo, serigrafía o bordado. Te confirmamos el precio antes de hacerlo.</span></li>
      <li><b>03</b><strong>Paga como prefieras</strong><span>Tarjeta (Banco Sabadell), PayPal o transferencia.</span></li>
      <li><b>04</b><strong>Te llega por mensajería</strong><span>Portes gratis desde 300 €. 5 % de descuento desde 500 € y 10 % desde 1.000 €.</span></li>
    </ol>
  </div>
</section>

<section class="sec seo" id="nosotros" aria-labelledby="t-seo">
  <div class="wrap seo-in">
    <div>
      <h2 id="t-seo" class="sec-title big">Ropa laboral y calzado de seguridad para toda España</h2>
      <p>Ropalaboralonline.com es la tienda en internet de P&amp;B Uniformes, empresa familiar con más de tres generaciones dedicadas a la venta de uniformes. Desde nuestras oficinas en Sant Boi de Llobregat (Barcelona) enviamos a toda España.</p>
      <p>Trabajamos un catálogo básico de fabricantes nacionales e internacionales, con la mejor relación calidad/precio, y te asesoramos sobre la funcionalidad y las especificaciones técnicas que debe cumplir la ropa de cada puesto, desde la industria hasta los servicios. Si necesitas algún producto especial, pídenoslo.</p>
    </div>
    <ul class="ventajas">
      <li>${I.truck}<strong>Portes gratis</strong><span>En compras superiores a 300 €</span></li>
      <li>${I.pct}<strong>Descuento por volumen</strong><span>5 % desde 500 € y 10 % desde 1.000 €</span></li>
      <li>${I.needle}<strong>Personalización</strong><span>Vinilo, serigrafía y bordado</span></li>
      <li>${I.chat}<strong>Te asesoramos</strong><span>Por teléfono, WhatsApp o correo</span></li>
    </ul>
  </div>
</section>

<section class="sec faq" id="ayuda" aria-labelledby="t-faq">
  <div class="wrap faq-in">
    <h2 id="t-faq" class="sec-title big">Preguntas frecuentes</h2>
    <div>
${FAQ.map(([q, a]) => `      <details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('\n')}
    </div>
  </div>
</section>

<section class="oferta" id="presupuesto" aria-labelledby="t-of">
  <div class="wrap oferta-in">
    <div class="oferta-txt">
      <p class="kicker">Empresas · Pedidos de gran volumen</p>
      <h2 id="t-of">Presupuesto de ropa laboral para tu plantilla</h2>
      <p>Dinos las prendas, cuántas personas sois y si llevan logo. Te preparamos el pedido con tallas y precio cerrado, sin compromiso.</p>
    </div>
    <form class="form" id="formOferta" novalidate>
      <div class="f"><label for="f-nombre">Nombre</label><input id="f-nombre" name="nombre" required autocomplete="name"></div>
      <div class="f"><label for="f-empresa">Empresa (opcional)</label><input id="f-empresa" name="empresa" autocomplete="organization"></div>
      <div class="f"><label for="f-prenda">Prendas</label><select id="f-prenda" name="prenda"><option>Ropa de industria y taller</option><option>Alta visibilidad</option><option>Hostelería</option><option>Salud y limpieza</option><option>Calzado de seguridad</option><option>Equipo completo</option><option>Otra</option></select></div>
      <div class="f"><label for="f-cant">Personas o unidades</label><input id="f-cant" name="cantidad" inputmode="numeric" placeholder="Ej.: 25"></div>
      <div class="f"><label for="f-tec">Logo</label><select id="f-tec" name="tecnica"><option>Sin logo</option><option>No lo sé, aconsejadme</option><option>Vinilo</option><option>Serigrafía</option><option>Bordado</option></select></div>
      <div class="f"><label for="f-sit">Dónde va el logo</label><input id="f-sit" name="situacion" placeholder="Pecho, espalda, manga…"></div>
      <div class="f full"><label for="f-idea">Algo más (opcional)</label><textarea id="f-idea" name="idea" rows="3" placeholder="Colores, tallas, fecha en la que lo necesitas…"></textarea></div>
      <p class="f-err full" id="fErr" role="alert" hidden>Pon tu nombre para que sepamos a quién contestar.</p>
      <button class="btn white full" type="submit">${I.wa} Enviar por WhatsApp</button>
    </form>
  </div>
</section>

</main>

<footer class="footer">
  <div class="wrap foot-in">
    <div class="foot-brand">
      <span class="foot-logo">${logo('claro')}</span>
      <p>Ropa laboral y calzado de seguridad. Empresa familiar con más de tres generaciones dedicadas a los uniformes.</p>
      <p class="foot-loc">${I.pin} C/ Bonaventura Calopa, 54, Local 3 · 08830 Sant Boi de Llobregat (Barcelona)</p>
    </div>
    <div><h2>Tienda</h2><ul><li><a href="#tienda" data-go="ind">Industria y taller</a></li><li><a href="#tienda" data-go="av">Alta visibilidad</a></li><li><a href="#tienda" data-go="hos">Hostelería</a></li><li><a href="#tienda" data-go="san">Salud y limpieza</a></li><li><a href="#tienda" data-go="cal">Calzado de seguridad</a></li><li><a href="#personaliza">Personaliza</a></li></ul></div>
    <div><h2>Ayuda</h2><ul><li><a href="#ayuda">Preguntas frecuentes</a></li><li><a href="https://www.ropalaboralonline.com/es/cms/gastos-de-envio">Envíos</a></li><li><a href="https://www.ropalaboralonline.com/es/cms/formas-de-pago">Formas de pago</a></li><li><a href="https://www.ropalaboralonline.com/es/cms/devoluciones">Devoluciones</a></li></ul></div>
    <div><h2>Contacto</h2><ul><li><a href="tel:+34930161805">93 016 18 05</a></li><li><a href="${esc(wa('Hola, tengo una consulta.'))}" target="_blank" rel="noopener">WhatsApp 640 165 334</a></li><li><a href="mailto:info@pbuniformes.cat">info@pbuniformes.cat</a></li><li>L-V 8:00-13:30 y 15:30-18:30</li></ul></div>
  </div>
  <div class="wrap foot-legal">
    <p>© 2026 P&amp;B Uniformes i Publicitat, S.L.U. · CIF B66602103</p>
    <p><a href="https://www.ropalaboralonline.com/es/cms/aviso-legal">Aviso legal</a><a href="https://www.ropalaboralonline.com/es/cms/politica-privacidad">Privacidad</a><a href="https://www.ropalaboralonline.com/es/cms/politica-de-cookies">Cookies</a><a href="https://www.ropalaboralonline.com/es/cms/terminos-y-condiciones">Condiciones</a></p>
  </div>
</footer>

<div class="capa-fondo" id="capaFondo" hidden></div>
<aside class="cesta" id="cesta" role="dialog" aria-modal="true" aria-labelledby="t-cesta" hidden>
  <div class="cesta-head"><h2 id="t-cesta">Tu cesta</h2><button type="button" class="icon-btn" data-cerrar aria-label="Cerrar la cesta">${I.close}</button></div>
  <div class="cesta-body" id="cestaBody"></div>
  <div class="cesta-pie" id="cestaPie"></div>
</aside>
<div class="modal" id="ficha" role="dialog" aria-modal="true" aria-labelledby="fichaTitulo" hidden>
  <div class="modal-in" id="fichaIn"></div>
</div>
<div class="toast" id="toast" role="status" aria-live="polite" hidden></div>

<script>window.RLO=${JSON.stringify(DATA)};</script>
<script src="${ver('app.js')}" defer></script>
<script src="${ver('equipo.js')}" defer></script>
<script src="${ver('pasarela.js')}" defer></script>
<script src="${ver('perchero.js')}" defer></script>
<script src="${ver('orbita.js')}" defer></script>
</body>
</html>
`;
fs.writeFileSync(path.join(ROOT, 'index.html'), html);
console.log('index.html', (html.length / 1024).toFixed(1), 'KB ·', P.length, 'productos ·', PERCHA.length, 'en percha ·', Object.values(EQ).flat().length, 'en el probador ·', RUNWAY.length, 'uniformes ·', ORBITA.length, 'en órbita');
