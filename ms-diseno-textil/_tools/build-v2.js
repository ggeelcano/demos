// Genera v2/index.html para MS Diseño Textil (7-dic-2026).
// Qué pidió Marta: «más práctica para comprar», «el generador de ropa personalizada que subes el diseño»,
// «que se viera más completa y para la venta» + 4 reels (pasarela 3D comprable, animación de la bolsa, webs 3D).
// Datos y precios sacados de su web actual (bundle index-CYMW3RV2.js, 7-dic-2026). Fotos: las suyas.
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), OUTDIR = path.join(ROOT, 'v2');
const BASE_URL = 'https://ggeelcano.github.io/demos/ms-diseno-textil/';
const WA = '34651951990';
const wa = t => `https://wa.me/${WA}?text=${encodeURIComponent(t)}`;
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const euro = n => n.toFixed(2).replace('.', ',') + ' €';
fs.mkdirSync(OUTDIR, { recursive: true });
// cada archivo propio lleva la huella de su contenido: al republicar nadie se queda con el CSS o el JS viejo en caché
const ver = f => f + '?v=' + require('crypto').createHash('md5').update(fs.readFileSync(path.join(OUTDIR, f))).digest('hex').slice(0, 8);

// medidas de las imágenes (v1 + v2)
const dimsDe = {};
for (const m of JSON.parse(fs.readFileSync(path.join(ROOT, '_src', 'meta.json'), 'utf8'))) dimsDe[m.id] = [m.w, m.h];
for (const m of JSON.parse(fs.readFileSync(path.join(ROOT, '_src', 'v2', 'meta.json'), 'utf8'))) dimsDe[m.id] = [m.w, m.h];
Object.assign(dimsDe, { '64a1eafd-a': [768, 1024], '64a1eafd-b': [768, 1024], 'f40baa9d-a': [768, 1024], 'f40baa9d-b': [768, 1024], '6dd34ecc-a': [471, 782], '6dd34ecc-b': [471, 782], '481db5c8-a': [391, 698], '481db5c8-b': [391, 698] });
const dims = id => dimsDe[id] ? `width="${dimsDe[id][0]}" height="${dimsDe[id][1]}"` : '';
const IMG = id => `../img/${id}.webp`;

// ---------- Precios reales (su web, 7-dic-2026) ----------
const ENVIO = 5.5, CP_RUBI = '08191';
const SUPL = [{ id: '15x15', n: 'Hasta 15 × 15 cm', w: 15, h: 15, p: 4.9 }, { id: '25x30', n: 'Hasta 25 × 30 cm', w: 25, h: 30, p: 7.9 }, { id: 'mayor', n: 'Mayor o en mangas', p: null }];
const TALLAS = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
const COLORES_DTF = [['Negro', '#111111'], ['Blanco', '#f4f4f5'], ['Gris', '#9ca3af'], ['Rojo', '#e10600'], ['Azul marino', '#1e293b'], ['Granate', '#7f1d1d'], ['Marrón', '#78350f'], ['Beis', '#d6c3a5'], ['Amarillo', '#facc15'], ['Verde', '#16a34a'], ['Naranja', '#fb923c'], ['Rosa', '#f472b6'], ['Celeste', '#7dd3fc'], ['Morado', '#9333ea']];
const NAR = { id: 'naranja', n: 'Naranja fluorescente', hex: '#ff7a00' }, AMA = { id: 'amarillo', n: 'Amarillo fluorescente', hex: '#e6f700' };

// ---------- Catálogo ----------
// tipo: laboral (precio cerrado, color + talla + logo), casa (diseño de la casa, 14,90), dtf (abre el generador), consulta (precio por WhatsApp)
const P = [
  { id: 'cam-refl', tipo: 'laboral', tabs: 'top lab', nombre: 'Camiseta laboral reflectante', precio: 14.9, tag: 'Más pedida', colores: [{ ...NAR, img: ['cb17972e-00', 'cb17972e-10'] }, { ...AMA, img: ['d8eedf67-00', 'd8eedf67-10'] }] },
  { id: 'cam-dtf', tipo: 'dtf', tabs: 'top per', nombre: 'Camiseta personalizada DTF', precio: 14.9, tag: 'Diseña la tuya', img: ['487abb12'], fit: 'contain', colores: [{ hex: '#111' }, { hex: '#f4f4f5' }, { hex: '#e10600' }, { hex: '#1e293b' }] },
  { id: 'polo-refl', tipo: 'laboral', tabs: 'top lab', nombre: 'Polo laboral reflectante', precio: 19.9, tag: 'Empresas', colores: [{ ...AMA, img: ['c98b570d-00', 'c98b570d-10'] }, { ...NAR, img: ['0645b838-00', '0645b838-10'] }] },
  { id: 'cha-refl', tipo: 'laboral', tabs: 'top lab', nombre: 'Chaqueta laboral reflectante', precio: 44.9, tag: 'Invierno', colores: [{ ...NAR, img: ['ca516c03', '3ad28df0-30'] }, { ...AMA, img: ['deb2d961', '2b43ee05-30'] }] },
  { id: 'sud-refl', tipo: 'laboral', tabs: 'lab', nombre: 'Sudadera laboral reflectante', precio: 29.9, tag: 'Empresas', colores: [{ ...AMA, img: ['fce49be3-00', 'fce49be3-20'] }, { ...NAR, img: ['09c90815-00', '09c90815-20'] }] },
  // diseños de la casa (su galería): 14,90 € en camiseta
  { id: 'd-alfa', tipo: 'casa', tabs: 'top dis', nombre: 'Camiseta ALFA · Born to Rule', precio: 14.9, tag: 'Diseño de la casa', base: 'negra', img: ['6836f0ef'] },
  { id: 'd-catrina', tipo: 'casa', tabs: 'dis', nombre: 'Camiseta Catrina rosas', precio: 14.9, tag: 'Diseño de la casa', base: 'negra', img: ['8405350b'] },
  { id: 'd-duena', tipo: 'casa', tabs: 'dis', nombre: 'Camiseta Dueña de mi camino', precio: 14.9, tag: 'Diseño de la casa', base: 'negra', img: ['66f2be3e'] },
  { id: 'd-classy', tipo: 'casa', tabs: 'dis', nombre: 'Camiseta Stay Classy', precio: 14.9, tag: 'Diseño de la casa', base: 'blanca', img: ['7ad87dbc'] },
  { id: 'd-lidero', tipo: 'casa', tabs: 'dis', nombre: 'Camiseta No sigo, lidero', precio: 14.9, tag: 'Diseño de la casa', base: 'negra', img: ['987beed8'] },
  { id: 'd-perfecta', tipo: 'casa', tabs: 'dis', nombre: 'Camiseta No soy perfecta', precio: 14.9, tag: 'Diseño de la casa', base: 'blanca', img: ['6ce08bd2'] },
  { id: 'd-sinmiedo', tipo: 'casa', tabs: 'dis', nombre: 'Camiseta Sin Miedo', precio: 14.9, tag: 'Diseño de la casa', base: 'negra', img: ['1e234a61'] },
  { id: 'd-nivelpro', tipo: 'casa', tabs: 'dis', nombre: 'Camiseta Nivel Pro', precio: 14.9, tag: 'Diseño de la casa', base: 'negra', img: ['b9806a80'] },
  { id: 'd-dual', tipo: 'casa', tabs: 'dis', nombre: 'Camiseta Rostro dual', precio: 14.9, tag: 'Diseño de la casa', base: 'negra', img: ['18944dae'] },
  { id: 'd-trust', tipo: 'casa', tabs: 'dis', nombre: 'Camiseta Trust Nobody', precio: 14.9, tag: 'Diseño de la casa', base: 'blanca', img: ['559628c5'] },
  // precio a consultar
  { id: 'tecnica', tipo: 'consulta', tabs: 'top dep', nombre: 'Camiseta técnica deportiva', tag: 'Clubes', img: ['65ccfcc4'], fit: 'contain' },
  { id: 'tecnica-sm', tipo: 'consulta', tabs: 'dep', nombre: 'Camiseta técnica sin mangas', tag: 'Gimnasios', img: ['e8d8c7da'], fit: 'contain' },
  { id: 'dep-mc', tipo: 'consulta', tabs: 'dep', nombre: 'Camiseta deportiva manga corta', tag: 'Catálogo 2026', img: ['e132eae9'], fit: 'contain' },
  { id: 'dep-sm', tipo: 'consulta', tabs: 'dep', nombre: 'Camiseta deportiva sin mangas', tag: 'Catálogo 2026', img: ['c56a4a80'], fit: 'contain' },
  { id: 'dep-tir', tipo: 'consulta', tabs: 'dep', nombre: 'Camiseta deportiva de tirantes', tag: 'Catálogo 2026', img: ['11ab80e5'], fit: 'contain' },
  { id: 'dep-caida', tipo: 'consulta', tabs: 'dep', nombre: 'Camiseta deportiva manga caída', tag: 'Catálogo 2026', img: ['44f02832'], fit: 'contain' },
  { id: 'sud-capucha', tipo: 'consulta', tabs: 'per', nombre: 'Sudadera con capucha DTF', tag: 'Grupos', img: ['0eb67212'], fit: 'contain' },
  { id: 'polo-dtf', tipo: 'consulta', tabs: 'per', nombre: 'Polo personalizable DTF', tag: 'Empresas', img: ['2a327ea3', '0fc9599e'], fit: 'contain' },
  { id: 'softshell', tipo: 'consulta', tabs: 'per', nombre: 'Chaqueta softshell personalizable', tag: 'Empresas', img: ['bbf704d9'], fit: 'contain' },
  { id: 'gorra-leon', tipo: 'consulta', tabs: 'top gor', nombre: 'Gorra personalizada · león', tag: 'Ejemplo de diseño', img: ['40e72e8f'], fit: 'contain' },
  { id: 'gorra-mono', tipo: 'consulta', tabs: 'gor', nombre: 'Gorra personalizada · monograma', tag: 'Ejemplo de diseño', img: ['e2770236'], fit: 'contain' },
  { id: 'gorra-calavera', tipo: 'consulta', tabs: 'gor', nombre: 'Gorra personalizada · calavera', tag: 'Ejemplo de diseño', img: ['5b3d3f27'], fit: 'contain' },
];
// ---------- Perchero (portada, reel de la tienda HALE) y órbita (reel de @ngocbuildswebsites) ----------
const INFO_LAB = [['Personalización', 'Logo delante de hasta 10 × 10 cm incluido. Si quieres también la espalda: +4,90 € hasta 15 × 15 cm o +7,90 € hasta 25 × 30 cm.'], ['Tallas', 'De la XS a la XXL.'], ['Envío', '5,50 € por pedido a la península. Gratis en Rubí.']];
const INFO_DTF = [['Personalización', 'Un estampado incluido, delante o detrás. Segunda cara: +4,90 € hasta 15 × 15 cm o +7,90 € hasta 25 × 30 cm.'], ['Tallas', 'De la XS a la XXL, en 14 colores.'], ['Envío', '5,50 € por pedido a la península. Gratis en Rubí.']];
const INFO_CON = [['Personalización', 'Impresión DTF con tu logo o tu diseño.'], ['Precio', 'Te lo pasamos por WhatsApp según la cantidad.'], ['Envío', 'A toda España desde Rubí (Barcelona).']];
const cLab = (k, color) => ({ id: color, n: color === 'naranja' ? 'Naranja flúor' : 'Amarillo flúor', pz: `pz-${k}-${color}`, pzb: `pz-${k}-${color}-b` });
const PERCHA = [
  { n: 'Camiseta laboral', cat: 'Ropa laboral', tipo: 'laboral', id: 'cam-refl', precio: 14.9, desc: 'Reflectante y con tu logo delante. Desde una unidad.', colores: [cLab('cam', 'naranja'), cLab('cam', 'amarillo')], info: INFO_LAB },
  { n: 'Polo laboral', cat: 'Ropa laboral', tipo: 'laboral', id: 'polo-refl', precio: 19.9, desc: 'Reflectante y con tu logo delante. Desde una unidad.', colores: [cLab('polo', 'amarillo'), cLab('polo', 'naranja')], info: INFO_LAB },
  { n: 'Sudadera laboral', cat: 'Ropa laboral', tipo: 'laboral', id: 'sud-refl', precio: 29.9, desc: 'Reflectante y con tu logo delante. Desde una unidad.', colores: [cLab('sud', 'naranja'), cLab('sud', 'amarillo')], info: INFO_LAB },
  { n: 'Chaqueta laboral', cat: 'Ropa laboral', tipo: 'laboral', id: 'cha-refl', precio: 44.9, desc: 'Reflectante y con tu logo delante. Desde una unidad.', colores: [cLab('cha', 'amarillo'), cLab('cha', 'naranja')], info: INFO_LAB },
  { n: 'Camiseta personalizada', cat: 'Personalizada', tipo: 'dtf', precio: 14.9, desc: 'Sube tu diseño y colócalo delante, detrás o en los dos lados.', colores: [{ id: 'negro', n: 'Negro', pz: 'pz-cam-ms', pzb: 'pz-cam-ms-b' }, { id: 'blanco', n: 'Blanco', pz: 'pz-cam-blanca', pzb: 'pz-cam-blanca-b' }], info: INFO_DTF },
  { n: 'Sudadera con capucha', cat: 'Personalizada', tipo: 'consulta', precio: null, desc: 'Con tu logo o tu diseño, para grupos, clubes y empresas.', colores: [{ id: 'negro', n: 'Negro', pz: 'pz-sudadera', pzb: 'pz-sudadera-b' }], info: INFO_CON },
  { n: 'Polo personalizable', cat: 'Personalizada', tipo: 'consulta', precio: null, desc: 'Con el logo de tu empresa en el pecho.', colores: [{ id: 'negro', n: 'Negro', pz: 'pz-polo-negro', pzb: 'pz-polo-negro-b' }], info: INFO_CON },
  { n: 'Chaqueta softshell', cat: 'Personalizada', tipo: 'consulta', precio: null, desc: 'Con el logo de tu empresa, para el frío.', colores: [{ id: 'negro', n: 'Negro', pz: 'pz-softshell', pzb: null }], info: INFO_CON },
];
// solo se ofrece «Detrás» si la foto de la espalda existe
for (const p of PERCHA) for (const c of p.colores) if (c.pzb && !fs.existsSync(path.join(ROOT, 'img', c.pzb + '.webp'))) c.pzb = null;
const ORBITA = { precio: 14.9, items: [['negro', 'Negro', 'Camiseta negra'], ['blanco', 'Blanco', 'Camiseta blanca'], ['rojo', 'Rojo', 'Camiseta roja'], ['azul', 'Azul marino', 'Camiseta azul marino'], ['verde', 'Verde', 'Camiseta verde'], ['amarillo', 'Amarillo', 'Camiseta amarilla'], ['gris', 'Gris', 'Camiseta gris']].map(([k, n, t]) => ({ n, t, img: 'or-' + k })) };

// ---------- Secciones copiadas de los vídeos (fotos del modelo y de las personas generadas con IA a partir de sus prendas) ----------
const SALA_CATS = ['Camisetas', 'Polos', 'Sudaderas', 'Chaquetas', 'Accesorios'];
const lab = (k, cat, id, color, n, precio) => ({ k, cat, tipo: 'laboral', id, color, n, sub: (color === 'naranja' ? 'Naranja' : 'Amarillo') + ' flúor · reflectante', mo: 'mo-' + k, pz: 'pz-' + k, precio });
const SALA = [
  lab('cam-naranja', 'Camisetas', 'cam-refl', 'naranja', 'Camiseta laboral', 14.9),
  lab('cam-amarillo', 'Camisetas', 'cam-refl', 'amarillo', 'Camiseta laboral', 14.9),
  { k: 'cam-ms', cat: 'Camisetas', tipo: 'dtf', colorN: 'Negro', n: 'Camiseta personalizada', sub: 'Negra · con tu diseño', mo: 'mo-cam-ms', pz: 'pz-cam-ms', precio: 14.9 },
  { k: 'cam-blanca', cat: 'Camisetas', tipo: 'dtf', colorN: 'Blanco', n: 'Camiseta personalizada', sub: 'Blanca · con tu diseño', mo: 'mo-cam-blanca', pz: 'pz-cam-blanca', precio: 14.9 },
  lab('polo-naranja', 'Polos', 'polo-refl', 'naranja', 'Polo laboral', 19.9),
  lab('polo-amarillo', 'Polos', 'polo-refl', 'amarillo', 'Polo laboral', 19.9),
  { k: 'polo-negro', cat: 'Polos', tipo: 'consulta', n: 'Polo personalizable', sub: 'Negro · con tu logo', mo: 'mo-polo-negro', pz: 'pz-polo-negro', precio: null },
  lab('sud-naranja', 'Sudaderas', 'sud-refl', 'naranja', 'Sudadera laboral', 29.9),
  lab('sud-amarillo', 'Sudaderas', 'sud-refl', 'amarillo', 'Sudadera laboral', 29.9),
  { k: 'sudadera', cat: 'Sudaderas', tipo: 'consulta', n: 'Sudadera con capucha', sub: 'Negra · con tu diseño', mo: 'mo-sudadera', pz: 'pz-sudadera', precio: null },
  lab('cha-naranja', 'Chaquetas', 'cha-refl', 'naranja', 'Chaqueta laboral', 44.9),
  lab('cha-amarillo', 'Chaquetas', 'cha-refl', 'amarillo', 'Chaqueta laboral', 44.9),
  { k: 'softshell', cat: 'Chaquetas', tipo: 'consulta', n: 'Chaqueta softshell', sub: 'Negra · con tu logo', mo: 'mo-softshell', pz: 'pz-softshell', precio: null },
  { k: 'gorra', cat: 'Accesorios', tipo: 'consulta', n: 'Gorra personalizada', sub: 'Negra · con tu diseño', mo: 'mo-gorra', pz: 'pz-gorra', precio: null, unica: true },
];
const pzLab = (id, color, pz, nombre, corto, precio, pin) => ({ tipo: 'laboral', id, color, pz, cat: 'Ropa laboral', nombre, corto, precio, pin });
const RUNWAY = [
  { t: 'Obra', img: 'pa-1-polo-amarillo', w: 374, h: 1191, alt: 'Mujer con polo laboral amarillo reflectante', piezas: [pzLab('polo-refl', 'amarillo', 'pz-polo-amarillo', 'Polo laboral reflectante', 'Polo laboral', 19.9, [50, 22])] },
  { t: 'Frío', img: 'pa-2-chaqueta-naranja', w: 417, h: 1199, alt: 'Hombre con chaqueta laboral naranja reflectante', piezas: [pzLab('cha-refl', 'naranja', 'pz-cha-naranja', 'Chaqueta laboral reflectante', 'Chaqueta laboral', 44.9, [50, 24])] },
  { t: 'Almacén', img: 'pa-3-sudadera-amarilla', w: 412, h: 1194, alt: 'Chico con sudadera laboral amarilla reflectante', piezas: [pzLab('sud-refl', 'amarillo', 'pz-sud-amarillo', 'Sudadera laboral reflectante', 'Sudadera laboral', 29.9, [50, 23])] },
  { t: 'Tu estilo', img: 'pa-4-camiseta-blanca', w: 490, h: 1172, alt: 'Chica con camiseta blanca con el diseño No soy perfecta', piezas: [{ tipo: 'casa', id: 'd-perfecta', pz: '6ce08bd2', foto: 1, cat: 'Diseño de la casa', nombre: 'Camiseta No soy perfecta', corto: 'Camiseta No soy perfecta', precio: 14.9, pin: [44, 26] }] },
  { t: 'Calle', img: 'pa-5-camiseta-alfa', w: 434, h: 1200, alt: 'Chico con camiseta negra con el león ALFA y gorra negra', piezas: [{ tipo: 'casa', id: 'd-alfa', pz: '6836f0ef', foto: 1, cat: 'Diseño de la casa', nombre: 'Camiseta ALFA · Born to Rule', corto: 'Camiseta ALFA', precio: 14.9, pin: [50, 27] }, { tipo: 'consulta', pz: 'pz-gorra', cat: 'Gorras', nombre: 'Gorra personalizada', corto: 'Gorra personalizada', precio: null, pin: [50, 3.5] }] },
  { t: 'Club', img: 'pa-6-sudadera-negra', w: 433, h: 1182, alt: 'Hombre con sudadera negra con capucha', piezas: [{ tipo: 'consulta', pz: 'pz-sudadera', cat: 'Personalizada', nombre: 'Sudadera con capucha DTF', corto: 'Sudadera con capucha', precio: null, pin: [50, 25] }] },
];
const dosCifras = k => String(k + 1).padStart(2, '0');

// ---------- (antiguo) Probador: el mismo modelo con cada prenda (fotos suyas recortadas por _tools/v2-probador.js) ----------
const PROB = {
  fotos: Object.fromEntries(['naranja', 'amarillo'].map(c => [c, Object.fromEntries(['camiseta', 'polo', 'sudadera', 'chaqueta'].map(k => [k, `pr-${c}-${k}`]))])),
  prendas: [{ k: 'camiseta', id: 'cam-refl', n: 'Camiseta' }, { k: 'polo', id: 'polo-refl', n: 'Polo' }, { k: 'sudadera', id: 'sud-refl', n: 'Sudadera' }, { k: 'chaqueta', id: 'cha-refl', n: 'Chaqueta' }],
};
const probCard = (x, i) => { const p = P.find(q => q.id === x.id); return `        <li><button type="button" class="prob-card${x.k === 'camiseta' ? ' on' : ''}" data-prenda="${x.k}" aria-pressed="${x.k === 'camiseta'}"><span class="prob-mini"><img src="${IMG('pr-naranja-' + x.k)}" alt="" width="600" height="800" loading="lazy"></span><span class="prob-n">${x.n}</span><span class="prob-p">${euro(p.precio)}</span></button></li>`; };
const TABS = [['top', 'Lo más pedido'], ['lab', 'Ropa laboral'], ['dis', 'Diseños de la casa'], ['dep', 'Ropa deportiva'], ['per', 'Personalizada'], ['gor', 'Gorras']];

// ---------- Pasarela 3D (fotos suyas; pin = dónde va el estampado, en % de la foto) ----------
const LOOKS = [
  { id: 'novio', f: '64a1eafd-a', b: '64a1eafd-b', t: 'Camiseta «¡Soy el novio!»', cat: 'Regalos', pin: [50, 47], pinB: [50, 45], p: { tipo: 'dtf', n: 'Camiseta personalizada delante y detrás', precio: 'Desde ' + euro(14.9 + 4.9), color: 'Blanco' } },
  { id: 'alfa', f: '6836f0ef', t: 'ALFA · Born to Rule', cat: 'Diseño de la casa', pin: [50, 50], p: { tipo: 'ficha', id: 'd-alfa' } },
  { id: 'cha-ama', f: 'deb2d961', t: 'Chaqueta laboral amarilla', cat: 'Ropa laboral', pin: [57, 33], p: { tipo: 'ficha', id: 'cha-refl', color: 'amarillo' } },
  { id: 'roy', f: 'f40baa9d-a', b: 'f40baa9d-b', t: 'Polo Talleres Mecánicos ROY', cat: 'Empresas', pin: [58, 37], pinB: [50, 37], p: { tipo: 'consulta', n: 'Polo con el logo de tu empresa', wa: 'un polo con el logo de mi empresa' } },
  { id: 'catrina', f: '8405350b', t: 'Catrina rosas', cat: 'Diseño de la casa', pin: [50, 52], p: { tipo: 'ficha', id: 'd-catrina' } },
  { id: 'btbox', f: '6dd34ecc-a', b: '6dd34ecc-b', t: 'Sudadera BTBOX', cat: 'Empresas', pin: [47, 56], pinB: [50, 50], p: { tipo: 'consulta', n: 'Sudadera con capucha y tu logo', wa: 'una sudadera con capucha con mi logo' } },
  { id: 'cam-nar', f: '2214f59a', t: 'Camiseta laboral naranja', cat: 'Ropa laboral', pin: [54, 33], p: { tipo: 'ficha', id: 'cam-refl', color: 'naranja' } },
  { id: 'classy', f: '7ad87dbc', t: 'Stay Classy', cat: 'Diseño de la casa', pin: [47, 56], p: { tipo: 'ficha', id: 'd-classy' } },
  { id: 'btbox-cam', f: '481db5c8-a', b: '481db5c8-b', t: 'Camiseta BTBOX', cat: 'Empresas', pin: [50, 56], pinB: [50, 47], p: { tipo: 'dtf', n: 'Camiseta con el logo de tu empresa', precio: 'Desde 14,90 €', color: 'Negro' } },
  { id: 'duena', f: '66f2be3e', t: 'Dueña de mi camino', cat: 'Diseño de la casa', pin: [50, 57], p: { tipo: 'ficha', id: 'd-duena' } },
  { id: 'cha-nar', f: 'ca516c03', t: 'Chaqueta laboral naranja', cat: 'Ropa laboral', pin: [57, 33], p: { tipo: 'ficha', id: 'cha-refl', color: 'naranja' } },
  { id: 'dual', f: '18944dae', t: 'Rostro dual', cat: 'Diseño de la casa', pin: [50, 55], p: { tipo: 'ficha', id: 'd-dual' } },
];

// ---------- Trabajos reales (su web, sección de trabajos) ----------
const trabajosSrc = JSON.parse(fs.readFileSync(path.join(ROOT, '_src', 'v2', 'trabajos.json'), 'utf8'));
const portada = { 'Ningú Sense Sostre': 'bf9fb6db', 'Camiseta 18': 'b26fe995', 'Camisetas Berwick Street 23': '0e4dbace' };
const ajustar = { 'Uniforme Scorpio GlowUp21': 'contain', 'Sudaderas Zontes 703RR': 'contain', 'Camiseta Real Azules': 'contain', 'Uniforme Nextronix Global Dynamics': 'contain' };
const TRAB = trabajosSrc.map(t => {
  const fotos = t.photos.map(p => ({ id: path.basename(p.src).slice(0, 8), alt: p.alt.replace(' del bordado', ' del logo') }));
  const pid = portada[t.title] || fotos[0].id;
  fotos.sort((a, b) => (b.id === pid) - (a.id === pid));
  return { t: t.title, cat: t.cat, d: t.summary.replace(/ visibles?/g, '').replace(/, tal como se entregó el diseño/, ''), fotos, fit: ajustar[t.title] || 'cover' };
});
TRAB.push({ t: 'Camiseta «Súper abuela»', cat: 'Regalos', d: 'Ilustración a todo color sobre camiseta blanca. Encargo de una sola unidad.', fotos: [{ id: '23ac7695', alt: 'Camiseta «Súper abuela» para un regalo familiar' }], fit: 'cover' });
TRAB.push({ t: 'Lote de camisetas negras', cat: 'Particulares', d: 'Camisetas negras estampadas con DTF, listas para entregar.', fotos: [{ id: 'ac25fde4', alt: 'Lote de camisetas negras personalizadas con DTF' }], fit: 'cover' });

const FAQ = [
  ['¿Puedo pedir una sola camiseta?', 'Sí. Puedes pedir desde 1 unidad. Diseñas la tuya en «Diseña tu camiseta» y la pagas en la web.'],
  ['¿Cómo subo mi diseño?', 'En «Diseña tu camiseta» pulsa «Subir imagen» (PNG, JPG, WebP o SVG, hasta 10 MB). Lo mueves con el dedo o el ratón y cambias el tamaño con la barra. Mejor un PNG con el fondo transparente.'],
  ['¿Cuánto cuesta estampar delante y detrás?', 'La camiseta con un estampado cuesta 14,90 €. La segunda cara suma 4,90 € hasta 15 × 15 cm y 7,90 € hasta 25 × 30 cm. Si es más grande o va en las mangas, te pasamos precio por WhatsApp.'],
  ['¿Qué es DTF?', 'DTF (Direct To Film) es una técnica de impresión textil que transfiere diseños a todo color a la prenda con mucho detalle. Funciona sobre prendas claras y oscuras.'],
  ['¿Hacéis pedidos para empresas y equipos?', 'Sí. Para empresas, clubes o grupos preparamos una oferta según prenda, cantidad y personalización (escudo, nombres, números, patrocinadores…). A mayor cantidad, mejor precio por unidad.'],
  ['¿Cómo funciona el envío?', 'Enviamos desde Rubí (Barcelona). En las compras con precio cerrado el envío a la península cuesta 5,50 € por pedido y en Rubí la entrega es gratis. A Baleares, Canarias, Ceuta y Melilla te confirmamos el coste según el destino.'],
  ['¿Cómo se paga?', 'Las prendas con precio cerrado se pagan en la propia web con tarjeta, Bizum, Apple Pay, Google Pay o PayPal. Los pedidos para empresas y clubes se confirman antes de producirlos: te decimos importe, forma de pago y plazo.'],
  ['¿Y si mi diseño no queda bien?', 'Revisamos cada diseño antes de imprimirlo. Si la imagen tiene poca calidad o se sale de la zona de impresión, te escribimos para ajustarlo.'],
];

const I = {
  wa: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2c-1.5 0-3-.4-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2c0 1.3.9 2.5 1 2.7.1.2 1.8 2.8 4.5 3.9 1.7.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2l-.4-.3Z"/></svg>',
  search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2"/><path d="m20 20-4-4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  pin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.8" d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>',
  mail: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="m4 7 8 6 8-6" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>',
  menu: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  prev: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  next: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  bag: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l-1.2 12.2a1 1 0 0 1-1 .8H7.2a1 1 0 0 1-1-.8L5 8Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M9 10V6.5a3 3 0 0 1 6 0V10" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  upload: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V4m0 0-4.5 4.5M12 4l4.5 4.5M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  text: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 6V4h14v2M12 4v16m-3 0h6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  rot: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.3-5.7M20 4v4h-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  ig: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="17.5" cy="6.5" r="1.2" fill="currentColor"/></svg>',
  tt: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M16.6 3c.3 2.3 1.7 3.8 4 4v3.1c-1.5.1-2.8-.4-4-1.2v6.3c0 3.4-2.6 5.8-5.8 5.8A5.7 5.7 0 0 1 5 15.2c0-3.6 3.1-6.2 6.7-5.6v3.3c-1.8-.5-3.5.6-3.5 2.4 0 1.4 1.1 2.5 2.6 2.5 1.6 0 2.6-1 2.6-2.9V3h3.2Z"/></svg>',
  truck: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 6h11v9H2zM13 9h4l3 3v3h-7z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><circle cx="6" cy="17" r="2" fill="#fff" stroke="currentColor" stroke-width="1.8"/><circle cx="17" cy="17" r="2" fill="#fff" stroke="currentColor" stroke-width="1.8"/></svg>',
  one: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4h8l4 3-2 4-2-1v10H8V10l-2 1-2-4 4-3Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
  chat: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H9l-5 4V5Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M8 9h8M8 12h5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  print: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9V3h12v6M6 18H4v-7h16v7h-2M7 14h10v7H7z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
};

const logoImg = (cls = '') => `<img class="logo-img${cls ? ' ' + cls : ''}" src="${IMG('07e06c3d')}" alt="MS Diseño Textil" ${dims('07e06c3d')}>`;

// ---------- Tarjetas de la tienda ----------
const desdeP = p => p.precio ? euro(p.precio) : 'Precio a consultar';
const card = p => {
  const imgs = p.tipo === 'laboral' ? p.colores[0].img : p.img;
  const dots = p.colores ? `<span class="dots" aria-hidden="true">${p.colores.map(c => `<i style="background:${c.hex}"></i>`).join('')}</span>` : '';
  const cuerpo = `<div class="card-img${p.fit ? ' contain' : ''}">
      <img src="${IMG(imgs[0])}" alt="${esc(p.nombre)}" loading="lazy" ${dims(imgs[0])}>
      ${imgs[1] ? `<img class="alt" src="${IMG(imgs[1])}" alt="" loading="lazy" ${dims(imgs[1])}>` : ''}
    </div>
    <span class="tag">${esc(p.tag)}</span>
    <h3>${esc(p.nombre)}</h3>
    ${dots}
    <p class="price${p.precio ? '' : ' soft'}">${desdeP(p)}</p>`;
  if (p.tipo === 'consulta') {
    const msg = `Hola, me interesa: ${p.nombre}. ¿Me pasáis precio?`;
    return `<li class="card" data-tabs="${p.tabs}" data-name="${esc(p.nombre.toLowerCase())}">
  <a class="card-main" href="${esc(wa(msg))}" target="_blank" rel="noopener">${cuerpo}</a>
  <a class="card-cta" href="${esc(wa(msg))}" target="_blank" rel="noopener">${I.wa}Pedir precio</a>
</li>`;
  }
  if (p.tipo === 'dtf') return `<li class="card" data-tabs="${p.tabs}" data-name="${esc(p.nombre.toLowerCase())} camiseta personalizada diseño">
  <a class="card-main" href="#disena">${cuerpo}</a>
  <a class="card-cta red" href="#disena">Diseñar la mía</a>
</li>`;
  return `<li class="card" data-tabs="${p.tabs}" data-name="${esc(p.nombre.toLowerCase())}">
  <button class="card-main" type="button" data-ficha="${p.id}">${cuerpo}</button>
  <button class="card-cta" type="button" data-ficha="${p.id}">${I.bag}Añadir</button>
</li>`;
};

// ---------- Pasarela ----------
const look = (l, i) => {
  const cara = (src, pin, lado) => `<div class="look3-cara ${lado}">
        <img src="${IMG(src)}" alt="${esc(l.t)}${l.b ? (lado === 'cf' ? ', delante' : ', detrás') : ''}" loading="lazy" ${dims(src)}>
        <button class="pin" type="button" style="left:${pin[0]}%;top:${pin[1]}%" data-look="${i}" aria-label="Ver la prenda: ${esc(l.t)}"><span></span></button>
      </div>`;
  return `<li class="look3" data-i="${i}" style="--i:${i}">
    <div class="look3-in">
      ${cara(l.f, l.pin, 'cf')}
      ${l.b ? cara(l.b, l.pinB || l.pin, 'cb') : ''}
    </div>
  </li>`;
};

const swatch = ([n, hex], i) => `<button type="button" class="sw${i === 0 ? ' on' : ''}" role="radio" aria-checked="${i === 0}" data-color="${n}" data-hex="${hex}" style="--c:${hex}" aria-label="${n}"></button>`;
const caraTee = lado => `<div class="cara cara-${lado}" data-lado="${lado}">
          <div class="tee-color"></div>
          <div class="zona" data-lado="${lado}"></div>
          <img class="tee-shade" src="../img/tee-shade-${lado}.webp" alt="" width="900" height="900">
          <img class="tee-light" src="../img/tee-light-${lado}.webp" alt="" width="900" height="900">
        </div>`;

const DATA = {
  wa: WA, envio: ENVIO, cpRubi: CP_RUBI, supl: SUPL, tallas: TALLAS,
  P: Object.fromEntries(P.filter(p => p.tipo === 'laboral' || p.tipo === 'casa').map(p => [p.id, p])),
  sala: { cats: SALA_CATS, items: SALA },
  runway: RUNWAY,
  percha: PERCHA,
  orbita: ORBITA,
  trab: TRAB,
};

const html = `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Ropa personalizada DTF en Rubí (Barcelona) | MS Diseño Textil</title>
<meta name="description" content="Diseña tu camiseta online desde 14,90 €: sube tu diseño, colócalo delante o detrás y págala en la web. Ropa laboral reflectante con tu logo, equipaciones y gorras con impresión DTF en Rubí (Barcelona).">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#111111">
<meta property="og:type" content="website">
<meta property="og:site_name" content="MS Diseño Textil">
<meta property="og:url" content="${BASE_URL}v2/">
<meta property="og:title" content="MS Diseño Textil · Diseña tu camiseta">
<meta property="og:description" content="Sube tu diseño, mírala en 3D y pide tu camiseta desde 14,90 €.">
<meta property="og:image" content="${BASE_URL}img/og.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='12' fill='%23111'/%3E%3Ctext x='32' y='44' font-family='Arial Black,Arial' font-weight='900' font-size='30' text-anchor='middle'%3E%3Ctspan fill='%23e10600'%3EM%3C/tspan%3E%3Ctspan fill='%23fff'%3ES%3C/tspan%3E%3C/text%3E%3C/svg%3E">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700;800&family=Barlow:wght@400;500;600;700&family=Permanent+Marker&family=Instrument+Serif:ital@0;1&display=swap" rel="stylesheet">
<link rel="preload" as="image" href="../img/pz-cam-naranja.webp">
<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>
<script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js","three/addons/":"https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/"}}</script>
<link rel="stylesheet" href="${ver('estilo.css')}">
<link rel="stylesheet" href="${ver('videos.css')}">
<link rel="stylesheet" href="${ver('videos2.css')}">
<script type="application/ld+json">${JSON.stringify({
  '@context': 'https://schema.org', '@type': 'LocalBusiness', name: 'MS Diseño Textil', url: 'https://msdisenotextil.es',
  description: 'Personalización textil mediante impresión DTF para empresas, equipos, clubes, eventos y particulares desde Rubí (Barcelona).',
  telephone: '+34651951990', email: 'info@msdisenotextil.es', image: BASE_URL + 'img/hero-45b074f8.webp',
  address: { '@type': 'PostalAddress', postalCode: '08191', addressLocality: 'Rubí', addressRegion: 'Barcelona', addressCountry: 'ES' },
  sameAs: ['https://www.instagram.com/martasainz.art', 'https://www.tiktok.com/@.ms.marta.sainz'],
})}</script>
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) })}</script>
<script async src="https://gg-visitas.josugarciandia.workers.dev/v.js" data-demo="msdisenotextil-v2"></script>
</head>
<body>
<a class="skip" href="#main">Saltar al contenido</a>

<div class="topbar" role="region" aria-label="Avisos">
  <p class="topbar-msg"><span class="on">Envío a la península por 5,50 €</span><span>Entrega gratis en Rubí</span><span>Pedidos desde 1 unidad</span><span>Presupuesto sin compromiso por WhatsApp</span></p>
</div>

<header class="header" id="arriba">
  <div class="header-row wrap">
    <button class="icon-btn only-m" id="abrirMenu" aria-label="Abrir menú" aria-expanded="false" aria-controls="menu">${I.menu}</button>
    <a href="#arriba" class="brand" aria-label="MS Diseño Textil, inicio">${logoImg()}</a>
    <form class="search" role="search" id="buscador">
      <label for="q" class="sr">Buscar prendas</label>
      ${I.search}
      <input id="q" type="search" placeholder="¿Qué quieres personalizar? Camiseta, polo, gorra…" autocomplete="off">
    </form>
    <nav class="tools" aria-label="Accesos rápidos">
      <a href="#trabajos" class="only-d">${I.pin}<span>Trabajos</span></a>
      <a href="${esc(wa('Hola, me gustaría pedir un presupuesto.'))}" target="_blank" rel="noopener" class="tool-wa" aria-label="WhatsApp">${I.wa}<span>WhatsApp</span></a>
      <button type="button" class="tool-cesta" id="abrirCesta" aria-label="Abrir la cesta" aria-controls="cesta" aria-expanded="false">${I.bag}<span>Cesta</span><b class="cuenta" id="cuenta" hidden>0</b></button>
    </nav>
  </div>
  <div class="velo" id="velo" hidden></div>
  <nav class="menu" id="menu" aria-label="Categorías">
    <div class="menu-head only-m">${logoImg('sm')}<button class="icon-btn" id="cerrarMenu" aria-label="Cerrar menú">${I.close}</button></div>
    <ul class="wrap">
      <li class="menu-hot"><a href="#disena">Diseña tu camiseta</a></li>
      <li><a href="#tienda" data-go="lab">Ropa laboral</a></li>
      <li><a href="#tienda" data-go="dis">Diseños de la casa</a></li>
      <li><a href="#tienda" data-go="dep">Ropa deportiva</a></li>
      <li><a href="#tienda" data-go="per">Personalizada</a></li>
      <li><a href="#tienda" data-go="gor">Gorras</a></li>
      <li><a href="#probador">Probador</a></li>
      <li><a href="#orbita">Colores</a></li>
      <li><a href="#pasarela">Pasarela</a></li>
      <li><a href="#trabajos">Trabajos</a></li>
      <li><a href="#presupuesto">Empresas y clubes</a></li>
    </ul>
  </nav>
</header>

<main id="main">

<section class="percha" id="perchero" aria-labelledby="t-perchero">
  <h1 id="t-perchero" class="sr">MS Diseño Textil: ropa personalizada con impresión DTF en Rubí (Barcelona)</h1>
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
        <span class="pc-caras" role="group" aria-label="Cara de la prenda"><button type="button" class="on" data-cara="f" aria-pressed="true">Delante</button><button type="button" data-cara="b" aria-pressed="false">Detrás</button></span>
        <span class="pc-pista" aria-hidden="true">o arrastra para girarla</span>
      </div>
      <button type="button" class="pc-volver" hidden>Volver al perchero ×</button>
    </div>
    <div class="pc-txt">
      <p class="pc-n"><span id="pcN">01</span> / ${dosCifras(PERCHA.length - 1)}<span class="pc-cat"> — Ropa laboral</span></p>
      <p class="pc-titulo" aria-live="polite"><span id="pcT1">Camiseta laboral</span> <em id="pcT2">en naranja flúor</em></p>
      <p class="pc-desc">Reflectante y con tu logo delante. Desde una unidad.</p>
      <p class="pc-precio">14,90 €</p>
      <button type="button" class="pc-ver">Ver la prenda ↗</button>
      <div class="pc-detalle" hidden>
        <div class="pc-tallas-caja"><p class="pc-et">Talla</p><div class="pc-tallas" role="radiogroup" aria-label="Talla">${TALLAS.map(t => `<button type="button" role="radio" aria-checked="${t === 'M'}" class="${t === 'M' ? 'on' : ''}" data-talla="${t}">${t}</button>`).join('')}</div></div>
        <div><p class="pc-et">Color</p><div class="pc-colores" role="radiogroup" aria-label="Color"></div></div>
        <button type="button" class="pc-add">Añadir a la cesta</button>
        <a class="pc-wa" href="#" target="_blank" rel="noopener" hidden>Pedir precio por WhatsApp</a>
        <button type="button" class="pc-mas">Todas las opciones ↗</button>
        <div class="pc-acordeon"></div>
      </div>
    </div>
  </div>
</section>

<section class="sec config" id="disena" aria-labelledby="t-dis">
  <div class="wrap">
    <div class="sec-head"><h2 id="t-dis">Diseña tu camiseta</h2><p class="config-desde">Desde <strong>14,90 €</strong></p></div>
    <p class="sec-sub">Elige el color, sube tu diseño y colócalo donde quieras. El precio se calcula solo y la pagas aquí mismo.</p>
    <div class="config-in">
      <div class="stage-col">
        <div class="stage" id="stage">
          <div class="prenda" id="prenda" style="--tee:#111111">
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
            <span class="stage-lados" id="ladosInfo">Sin diseño todavía</span>
          </div>
        </div>
        <p class="stage-ayuda">En «3D», arrastra la camiseta para girarla. En «Delante» y «Detrás», arrastra tu diseño para moverlo; en el móvil, pellizca con dos dedos para cambiar el tamaño.</p>
      </div>
      <div class="cfg">
        <div class="paso">
          <h3><b>1</b>Color <span class="paso-val" id="colorNombre">Negro</span></h3>
          <div class="swatches" role="radiogroup" aria-label="Color de la camiseta">${COLORES_DTF.map(swatch).join('')}</div>
        </div>
        <div class="paso">
          <h3><b>2</b>Tu diseño <span class="paso-val" id="ladoNombre">delante</span></h3>
          <div class="add-btns">
            <label class="btn red sm subir">${I.upload}Subir imagen<input type="file" id="subir" accept="image/png,image/jpeg,image/webp,image/svg+xml" class="sr"></label>
            <button type="button" class="btn outline sm" id="addTexto">${I.text}Añadir texto</button>
          </div>
          <button type="button" class="link" id="probarLogo">¿Sin diseño a mano? Prueba con el logo de MS</button>
          <p class="cfg-err" id="cfgErr" role="alert" hidden></p>
          <div class="capa-ed" id="capaEd" hidden>
            <div class="texto-ed" id="textoEd" hidden>
              <label class="lbl" for="txtValor">Texto</label>
              <input id="txtValor" class="inp" maxlength="40" autocomplete="off">
              <div class="fila-op">
                <div class="fuentes" role="radiogroup" aria-label="Letra">
                  <button type="button" role="radio" data-font="dep" aria-checked="true" class="on">Deportiva</button>
                  <button type="button" role="radio" data-font="rot" aria-checked="false">Rotulador</button>
                  <button type="button" role="radio" data-font="cla" aria-checked="false">Clásica</button>
                </div>
                <div class="tcolores" role="radiogroup" aria-label="Color del texto">
                  ${[['Blanco', '#ffffff'], ['Negro', '#111111'], ['Rojo', '#e10600'], ['Dorado', '#c9a227'], ['Amarillo', '#facc15']].map(([n, h], i) => `<button type="button" role="radio" aria-checked="${i === 0}" class="tc${i === 0 ? ' on' : ''}" data-tc="${h}" style="--c:${h}" aria-label="${n}"></button>`).join('')}
                </div>
              </div>
            </div>
            <label class="rango"><span>Tamaño</span><input type="range" id="rTam" min="8" max="100" value="60"></label>
            <label class="rango"><span>Girar</span><input type="range" id="rGiro" min="-45" max="45" value="0"></label>
            <div class="capa-acc">
              <span class="medida" id="medida"></span>
              <button type="button" class="link" id="centrar">Centrar</button>
              <button type="button" class="link rojo" id="quitar">Quitar</button>
            </div>
          </div>
        </div>
        <div class="paso">
          <h3><b>3</b>Talla y cantidad</h3>
          <div class="tallas" role="radiogroup" aria-label="Talla">${TALLAS.map(t => `<button type="button" role="radio" aria-checked="${t === 'M'}" class="${t === 'M' ? 'on' : ''}" data-talla="${t}">${t}</button>`).join('')}</div>
          <div class="cant-fila">
            <div class="cant" data-cant="cfg"><button type="button" data-d="-1" aria-label="Una menos">−</button><input id="cantCfg" value="1" inputmode="numeric" aria-label="Cantidad"><button type="button" data-d="1" aria-label="Una más">+</button></div>
            <span class="cant-nota">¿Varias tallas? Añade una, cambia la talla y vuelve a añadir.</span>
          </div>
        </div>
        <div class="resumen">
          <ul class="res-lineas" id="resLineas"></ul>
          <p class="res-total"><span>Total</span><strong id="resTotal">14,90 €</strong></p>
          <p class="res-envio">IVA incluido · Envío 5,50 € a la península · Gratis en Rubí</p>
          <button type="button" class="btn red full" id="addCfg">${I.bag}Añadir a la cesta</button>
          <a class="btn outline full" id="waCfg" href="#" target="_blank" rel="noopener">${I.wa}Pedir por WhatsApp</a>
          <p class="res-nota">Revisamos tu diseño antes de imprimir. Si algo no cuadra, te escribimos.</p>
        </div>
      </div>
    </div>
  </div>
</section>

<section class="sec" id="tienda" aria-labelledby="t-tienda">
  <div class="wrap">
    <div class="sec-head">
      <h2 id="t-tienda">Tienda</h2>
      <div class="arrows only-d"><button class="arrow" data-dir="-1" aria-label="Productos anteriores">${I.prev}</button><button class="arrow" data-dir="1" aria-label="Más productos">${I.next}</button></div>
    </div>
    <div class="tabs" role="tablist" aria-label="Categorías de la tienda">
      ${TABS.map(([k, t], i) => `<button role="tab" data-tab="${k}" aria-selected="${i === 0}"${i === 0 ? ' class="on"' : ''}>${t}</button>`).join('')}
    </div>
    <p class="search-info" id="searchInfo" role="status" hidden></p>
    <ul class="rail" id="rail">
${P.map(card).join('\n')}
    </ul>
    <p class="note">IVA incluido. Las prendas reflectantes se venden como ropa de trabajo personalizable, no como EPI certificado.</p>
  </div>
</section>

<section class="showroom" id="probador" aria-labelledby="t-prob">
  <h2 id="t-prob" class="sr">El probador: elige una prenda y mírala puesta</h2>
  <div class="sr-escena" id="srEscena">
    <img class="sr-fondo" src="${IMG('sala')}" alt="" width="1600" height="900" loading="lazy">
    <span class="sr-marca" aria-hidden="true">MS · EL PROBADOR</span>
    <div class="sr-tabs" role="tablist" aria-label="Tipo de prenda">${SALA_CATS.map((c, k) => `<button type="button" role="tab" data-cat="${c}" aria-selected="${k === 0}"${k === 0 ? ' class="on"' : ''}>${c}</button>`).join('')}</div>
    <button type="button" class="sr-fl prev" aria-label="Prenda anterior">‹</button>
    <ul class="sr-cartas">
${SALA.map(it => `      <li><button type="button" class="sr-carta" aria-pressed="false" aria-label="${esc(it.n)}, ${esc(it.sub.toLowerCase())}"><img src="${IMG(it.pz)}" alt="" loading="lazy"><strong>${esc(it.n)}</strong><span>${it.precio ? euro(it.precio) : 'A consultar'}</span></button></li>`).join('\n')}
    </ul>
    <div class="sr-modelo"><img class="on" src="${IMG('mo-cam-naranja')}" alt="El modelo con la camiseta laboral naranja" width="395" height="1167" loading="lazy"><img alt="" width="395" height="1167"><span class="sr-barrido"></span><span class="sr-sombra"></span></div>
    <button type="button" class="sr-fl next" aria-label="Prenda siguiente">›</button>
    <div class="sr-barra">
      <img class="sr-b-img" src="${IMG('pz-cam-naranja')}" alt="" width="96" height="96" loading="lazy">
      <p class="sr-b-txt" aria-live="polite"><strong class="sr-b-nombre">Camiseta laboral</strong><span class="sr-b-sub">Naranja flúor · reflectante</span><em class="sr-b-precio">14,90 €</em></p>
      <div class="sr-tallas" role="radiogroup" aria-label="Talla">${TALLAS.map(t => `<button type="button" role="radio" aria-checked="${t === 'M'}" class="${t === 'M' ? 'on' : ''}" data-talla="${t}">${t}</button>`).join('')}</div>
      <button type="button" class="sr-add">Añadir a la cesta</button>
      <a class="sr-wa" href="#" target="_blank" rel="noopener" hidden>Pedir precio</a>
    </div>
  </div>
</section>

<section class="runway" id="pasarela" aria-labelledby="t-run">
  <div class="wrap rw-top">
    <div>
      <h2 id="t-run">Pruébate el look.</h2>
      <p>Seis looks de pies a cabeza. Toca un punto para ver la prenda.</p>
    </div>
    <div class="rw-estilos" role="group" aria-label="Vista de la pasarela">
      <button type="button" class="on" data-estilo="anillo" aria-pressed="true">Anillo 3D</button>
      <button type="button" data-estilo="pasarela" aria-pressed="false">Pasarela</button>
      <button type="button" data-estilo="fila" aria-pressed="false">Fila</button>
    </div>
  </div>
  <div class="rw-escena" id="rwEscena" data-estilo="anillo">
    <ul class="rw-modelos">
${RUNWAY.map((l, k) => `      <li class="rw-modelo" style="aspect-ratio:${l.w}/${l.h}"><button type="button" class="rw-foto" aria-label="Look ${k + 1}: ${esc(l.t)}"><img src="${IMG(l.img)}" alt="${esc(l.alt)}" width="${l.w}" height="${l.h}" loading="lazy"></button>${l.piezas.map((p, j) => `<button type="button" class="rw-pin" style="left:${p.pin[0]}%;top:${p.pin[1]}%" data-pieza="${j}" aria-label="Ver ${esc(p.nombre)}"><b>${j + 1}</b><span>${esc(p.corto)}</span></button>`).join('')}</li>`).join('\n')}
    </ul>
    <aside class="rw-panel" id="rwPanel" aria-label="Prendas de este look" hidden></aside>
    <div class="rw-pie">
      <p class="rw-idx" aria-live="polite"><span id="rwN">01</span><span id="rwNombre">${esc(RUNWAY[0].t)}</span></p>
      <span class="rw-barra" aria-hidden="true"><i></i></span>
      <span class="rw-nums">${RUNWAY.map((l, k) => `<button type="button" class="rw-num" aria-label="Ir al look ${k + 1}: ${esc(l.t)}">${dosCifras(k)}</button>`).join('')}</span>
      <span class="rw-ctl"><button type="button" id="rwPlay" aria-pressed="false" aria-label="Poner en marcha la pasarela">▶</button><button type="button" id="rwPrev" aria-label="Look anterior">←</button><button type="button" id="rwNext" aria-label="Look siguiente">→</button></span>
    </div>
  </div>
  <div class="wrap rw-piezas-m" id="rwPiezasM"></div>
</section>

<section class="orbita" id="orbita" aria-labelledby="t-orb">
  <div class="ob-escena" id="obEscena" data-modo="orbita" style="--n:${ORBITA.items.length}">
    <div class="ob-txt">
      <p class="ob-n">01 / ${dosCifras(ORBITA.items.length - 1)}</p>
      <h2 id="t-orb" class="ob-titulo" aria-live="polite">${esc(ORBITA.items[0].t)}</h2>
      <p class="ob-precio">${euro(ORBITA.precio)} · con tu diseño</p>
      <button type="button" class="ob-ver">Ver detalles →</button>
    </div>
    <ul class="ob-items">
${ORBITA.items.map(it => `      <li class="ob-item"><button type="button" aria-label="${esc(it.t)}"><img src="${IMG(it.img)}" alt="${esc(it.t)} flotando" loading="lazy"></button></li>`).join('\n')}
    </ul>
    <div class="ob-foco" hidden>
      <button type="button" class="ob-cerrar" aria-label="Volver a la órbita">×</button>
      <h3 class="ob-f-titulo">${esc(ORBITA.items[0].t)}</h3>
      <p class="ob-f-precio">${euro(ORBITA.precio)} · un estampado incluido</p>
      <p class="ob-et">Elige talla</p>
      <div class="ob-tallas" role="group" aria-label="Talla">${TALLAS.map(t => `<button type="button" aria-pressed="false" data-talla="${t}">${t}</button>`).join('')}</div>
      <button type="button" class="ob-add" disabled>Elige una talla</button>
      <button type="button" class="ob-disenar">Ponerle mi diseño →</button>
    </div>
    <div class="ob-pie" hidden>
      <div class="ob-minis">${ORBITA.items.map(it => `<button type="button" aria-label="${esc(it.t)}"><img src="${IMG(it.img)}" alt="" loading="lazy"></button>`).join('')}</div>
      <div class="ob-nav"><button type="button" class="ob-prev" aria-label="Anterior">←</button><span class="ob-cuenta">01 / ${dosCifras(ORBITA.items.length - 1)}</span><button type="button" class="ob-next" aria-label="Siguiente">→</button></div>
    </div>
    <div class="ob-scrub" aria-hidden="true"><i></i></div>
  </div>
</section>

<section class="guia" aria-labelledby="t-guia">
  <div class="wrap guia-in">
    <div class="guia-txt">
      <h2 id="t-guia">¿No sabes qué elegir?</h2>
      <p>Dinos para quién es y te recomendamos prenda, cantidad y dónde va el estampado. Te contestamos por WhatsApp.</p>
    </div>
    <ul class="guia-cards">
      <li><a href="${esc(wa('Hola, soy una empresa y necesito ropa de trabajo con nuestro logo.'))}" target="_blank" rel="noopener"><img src="${IMG('ae031205')}" alt="" loading="lazy" ${dims('ae031205')}><span>Soy una empresa</span></a></li>
      <li><a href="${esc(wa('Hola, somos un club/equipo y queremos equiparnos.'))}" target="_blank" rel="noopener"><img src="${IMG('aa9f75cc')}" alt="" loading="lazy" ${dims('aa9f75cc')}><span>Somos un club</span></a></li>
      <li><a href="#disena"><img src="${IMG('23ac7695')}" alt="" loading="lazy" ${dims('23ac7695')}><span>Es un regalo</span></a></li>
    </ul>
  </div>
</section>

<section class="sec" id="trabajos" aria-labelledby="t-trab">
  <div class="wrap">
    <div class="sec-head"><h2 id="t-trab">Trabajos reales</h2><a class="ig-link" href="https://www.instagram.com/martasainz.art" target="_blank" rel="noopener">${I.ig}@martasainz.art</a></div>
    <p class="sec-sub">Encargos para empresas, clubes y particulares, tal como se entregaron.</p>
    <div class="chips" role="group" aria-label="Filtrar trabajos">
      ${['Todos', 'Empresas', 'Particulares', 'Regalos'].map((c, i) => `<button type="button" class="chip${i === 0 ? ' on' : ''}" data-cat="${c}" aria-pressed="${i === 0}">${c}</button>`).join('')}
    </div>
    <ul class="trab">
${TRAB.map((t, i) => `      <li class="trab-item" data-cat="${t.cat}"><button type="button" class="trab-btn" data-trab="${i}">
        <span class="trab-img ${t.fit}"><img src="${IMG(t.fotos[0].id)}" alt="${esc(t.fotos[0].alt)}" loading="lazy" ${dims(t.fotos[0].id)}>${t.fotos.length > 1 ? `<span class="trab-n">${t.fotos.length} fotos</span>` : ''}<span class="tag dark">${esc(t.cat)}</span></span>
        <strong>${esc(t.t)}</strong><span class="trab-d">${esc(t.d)}</span></button></li>`).join('\n')}
    </ul>
  </div>
</section>

<section class="pasos" aria-labelledby="t-pasos">
  <div class="wrap">
    <h2 id="t-pasos" class="sec-title">Así de fácil</h2>
    <ol>
      <li><b>01</b><strong>Elige la prenda</strong><span>Camiseta, ropa laboral o un diseño de la casa.</span></li>
      <li><b>02</b><strong>Sube tu diseño</strong><span>Lo colocas tú y ves cómo queda antes de pedir.</span></li>
      <li><b>03</b><strong>Paga en la web</strong><span>Precio cerrado y pago seguro. Envío 5,50 € a la península.</span></li>
      <li><b>04</b><strong>Lo revisamos y lo enviamos</strong><span>Si algo no cuadra en el diseño, te escribimos antes de imprimir.</span></li>
    </ol>
  </div>
</section>

<section class="sec seo" id="taller" aria-labelledby="t-seo">
  <div class="wrap seo-in">
    <div>
      <h2 id="t-seo" class="sec-title big">Personalización textil DTF en Rubí</h2>
      <p>Somos MS Diseño Textil, un taller de personalización textil con impresión DTF en Rubí (Barcelona). Trabajamos para empresas, equipos, clubes, grupos, eventos y particulares, y adaptamos cada pedido a lo que necesita cada cliente.</p>
      <p>Personalizamos camisetas, polos, sudaderas, chaquetas, softshell, ropa laboral, ropa deportiva, gorras y otros textiles. Partimos de tu logotipo, una imagen, un texto o una idea y lo ajustamos a la prenda y a la cantidad. Puedes pedir desde una sola unidad, y enviamos a toda España.</p>
    </div>
    <ul class="ventajas">
      <li>${I.one}<strong>Desde 1 unidad</strong><span>Sin pedido mínimo</span></li>
      <li>${I.truck}<strong>Envío 5,50 €</strong><span>Península. Gratis en Rubí</span></li>
      <li>${I.print}<strong>Solo DTF</strong><span>Color y detalle en claro y oscuro</span></li>
      <li>${I.chat}<strong>Trato directo</strong><span>Por WhatsApp o correo</span></li>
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
      <p class="kicker">Empresas · Equipos · Clubes · Eventos</p>
      <h2 id="t-of">¿Necesitas varias unidades?</h2>
      <p>Dinos la prenda, la cantidad y tu idea. Te mandamos la oferta por WhatsApp, sin compromiso.</p>
    </div>
    <form class="form" id="formOferta" novalidate>
      <div class="f"><label for="f-nombre">Nombre</label><input id="f-nombre" name="nombre" required autocomplete="name"></div>
      <div class="f"><label for="f-empresa">Empresa o club (opcional)</label><input id="f-empresa" name="empresa" autocomplete="organization"></div>
      <div class="f"><label for="f-prenda">Prenda</label><select id="f-prenda" name="prenda"><option>Camisetas</option><option>Polos</option><option>Sudaderas</option><option>Chaquetas / softshell</option><option>Ropa laboral reflectante</option><option>Ropa deportiva / equipos</option><option>Gorras</option><option>Otros</option></select></div>
      <div class="f"><label for="f-cant">Cantidad aproximada</label><input id="f-cant" name="cantidad" inputmode="numeric" placeholder="Ej.: 25"></div>
      <div class="f full"><label for="f-idea">Tu idea o diseño</label><textarea id="f-idea" name="idea" rows="3" placeholder="Logo delante, nombre detrás, colores…"></textarea></div>
      <p class="f-err full" id="fErr" role="alert" hidden>Pon tu nombre para que sepamos a quién contestar.</p>
      <button class="btn white full" type="submit">${I.wa} Enviar por WhatsApp</button>
    </form>
  </div>
</section>

</main>

<footer class="footer">
  <div class="wrap foot-in">
    <div class="foot-brand">
      <span class="foot-logo">${logoImg()}</span>
      <p>Personalización textil con impresión DTF para empresas, equipos, clubes, eventos y particulares.</p>
      <p class="foot-loc">${I.pin} 08191 Rubí, Barcelona</p>
    </div>
    <div><h2>Tienda</h2><ul><li><a href="#disena">Diseña tu camiseta</a></li><li><a href="#tienda" data-go="lab">Ropa laboral</a></li><li><a href="#tienda" data-go="dis">Diseños de la casa</a></li><li><a href="#tienda" data-go="dep">Ropa deportiva</a></li><li><a href="#tienda" data-go="gor">Gorras</a></li></ul></div>
    <div><h2>Ayuda</h2><ul><li><a href="#ayuda">Preguntas frecuentes</a></li><li><a href="https://msdisenotextil.es/legal/envios">Envíos</a></li><li><a href="https://msdisenotextil.es/legal/devoluciones">Devoluciones</a></li><li><a href="https://msdisenotextil.es/legal/compra">Condiciones de compra</a></li></ul></div>
    <div><h2>Contacto</h2><ul><li><a href="${esc(wa('Hola, tengo una consulta.'))}" target="_blank" rel="noopener">WhatsApp 651 951 990</a></li><li><a href="mailto:info@msdisenotextil.es">info@msdisenotextil.es</a></li><li><a href="https://www.instagram.com/martasainz.art" target="_blank" rel="noopener">Instagram</a></li><li><a href="https://www.tiktok.com/@.ms.marta.sainz" target="_blank" rel="noopener">TikTok</a></li></ul></div>
  </div>
  <div class="wrap foot-legal">
    <p>© 2026 MS Diseño Textil · Rubí (Barcelona)</p>
    <p><a href="https://msdisenotextil.es/legal/aviso-legal">Aviso legal</a><a href="https://msdisenotextil.es/legal/privacidad">Privacidad</a><a href="https://msdisenotextil.es/legal/cookies">Cookies</a></p>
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
<div class="modal visor" id="visor" role="dialog" aria-modal="true" aria-labelledby="visorTitulo" hidden>
  <div class="modal-in" id="visorIn"></div>
</div>
<div class="toast" id="toast" role="status" aria-live="polite" hidden></div>

<script>window.MS=${JSON.stringify(DATA)};</script>
<script src="${ver('app.js')}" defer></script>
<script src="${ver('probador.js')}" defer></script>
<script src="${ver('pasarela.js')}" defer></script>
<script src="${ver('perchero.js')}" defer></script>
<script src="${ver('orbita.js')}" defer></script>
</body>
</html>
`;
fs.writeFileSync(path.join(OUTDIR, 'index.html'), html);
console.log('v2/index.html', (html.length / 1024).toFixed(1), 'KB ·', P.length, 'productos ·', LOOKS.length, 'looks ·', TRAB.length, 'trabajos');
