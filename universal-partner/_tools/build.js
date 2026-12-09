// Genera index.html de la muestra de Universal Partner (9-dic-2026), con la estructura de la v2 de MS Diseño Textil:
// perchero de portada, tienda por sectores, «Personaliza tu ropa de trabajo» (camiseta 3D + logo + precio por cantidad),
// probador con modelo, pasarela de uniformes por sector y calzado en órbita.
// Datos, precios, tallas y colores: los de su web (universalpartner.es, leídos el 9-dic-2026). Tarifa DTF: su PDF de precios.
// Fotos: las de su web; el modelo, las personas de la pasarela y las prendas en percha, generadas con IA a partir de SUS prendas.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const ROOT = path.join(__dirname, '..');
const BASE_URL = 'https://ggeelcano.github.io/demos/universal-partner/';
const WA = '34692151754';
const wa = t => `https://wa.me/${WA}?text=${encodeURIComponent(t)}`;
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const euro = n => n.toFixed(2).replace('.', ',') + ' €';
const ver = f => f + '?v=' + crypto.createHash('md5').update(fs.readFileSync(path.join(ROOT, f))).digest('hex').slice(0, 8);
const meta = JSON.parse(fs.readFileSync(path.join(ROOT, '_src', 'meta.json'), 'utf8'));
const dims = id => meta[id] ? `width="${meta[id][0]}" height="${meta[id][1]}"` : '';
const IMG = id => `img/${id}.webp`;
const existe = id => fs.existsSync(path.join(ROOT, 'img', id + '.webp'));
const VAR = JSON.parse(fs.readFileSync(path.join(ROOT, '_src', 'variantes.json'), 'utf8'));
const CAT = JSON.parse(fs.readFileSync(path.join(ROOT, '_src', 'catalogo.json'), 'utf8'));
const WEB = {}; for (const l of Object.values(CAT)) for (const p of l) WEB[p.id] ??= p;

// ---------- Envío y tarifa de personalización (su web y su PDF) ----------
const ENVIO = 4.99, GRATIS = 65;
const DTF = {
  tramos: [10, 25, 50, 100, 250],
  tam: [
    { id: '5x5', n: '5 × 5 cm', w: 5, h: 5, p: [1.6, 1.4, 1.2, 1.1, 1.0] },
    { id: '10x5', n: '10 × 5 cm', w: 10, h: 5, p: [2.0, 1.9, 1.8, 1.7, 1.6] },
    { id: '10x10', n: '10 × 10 cm', w: 10, h: 10, p: [2.6, 2.4, 2.2, 2.0, 1.9] },
    { id: '10x20', n: '10 × 20 cm', w: 10, h: 20, p: [3.0, 2.8, 2.6, 2.4, 2.2] },
    { id: 'A4', n: 'A4 (21 × 29,7 cm)', w: 21, h: 29.7, p: [4.0, 3.8, 3.6, 3.4, 3.2] },
    { id: 'A3', n: 'A3 (29,7 × 42 cm)', w: 29.7, h: 42, p: [7.2, 7.0, 6.8, 6.6, 6.4] },
  ],
};

// ---------- Tallas y colores reales de cada ficha ----------
const ORD = ['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL', '4XL', '5XL'];
const tallasDe = id => {
  const g = VAR[id] && VAR[id].grupos, t = g && (g.TALLA || g.TALLAS);
  if (!t) return ['Única'];
  if (t.every(x => /^\d+$/.test(x))) return [...new Set(t)].sort((a, b) => (+a - +b) || a.length - b.length);
  if (t.includes('P') && t.includes('G')) return ['P', 'M', 'G'];
  const l = t.filter(x => ORD.includes(x)); return l.sort((a, b) => ORD.indexOf(a) - ORD.indexOf(b));
};
const ACENTO = { PETROLEO: 'petróleo', FLUOR: 'flúor', INDIGO: 'índigo', UNICO: 'único', OCEANO: 'océano', AÑIL: 'añil', 'AHS/LIMON': 'ash/limón', LIMON: 'limón' };
const bonito = s => { const t = s.toLowerCase().split(' ').map(w => ACENTO[w.toUpperCase()] || w).join(' ').replace(/\bav\b/g, 'A. V.'); return t.charAt(0).toUpperCase() + t.slice(1); };
const coloresDe = id => { const g = VAR[id] && VAR[id].grupos; const c = g && (g.COLOR || g.COLORES); return c && !(c.length === 1 && /UNICO/.test(c[0])) ? c.map(bonito) : []; };

// ---------- Catálogo (selección de su tienda; nombres puestos en minúscula normal) ----------
// tabs: top san hos ens ind per epi cal ofe
const P = [];
const pr = (id, nombre, tabs, extra = {}) => {
  const w = WEB[id]; if (!w) throw new Error('no está en el catálogo: ' + id);
  const precio = +w.price.replace(/[^\d,]/g, '').replace(',', '.'), antes = w.old ? +w.old.replace(/[^\d,]/g, '').replace(',', '.') : null;
  const marca = { GARYS: 'Garys', VELILLA: 'Velilla', COFRA: 'Cofra', SOLS: "Sol's", STEELPRO: 'Steelpro', JUBA: 'Juba', MARCA: 'Marca', UPOWER: 'U-Power', SKECHERS: 'Skechers', DIAN: 'Dian', MONZA: 'Monza', 'WORK TEAM': 'Workteam' }[w.brand] || extra.marca || '';
  const img = ['p-' + id + '-a', 'p-' + id + '-b'].filter(existe);
  const plazo = /24/.test(w.disp) ? '24-48 h' : /10-15/.test(w.disp) ? '10-15 días laborables' : '7-10 días laborables';
  const p = { id: String(id), nombre, marca, ref: w.ref, precio, antes, img, tabs, tallas: tallasDe(id), colores: coloresDe(id), plazo, logo: true, ...extra };
  P.push(p); return p;
};
// Sanidad y estética
pr(6141, 'Casaca sanitaria tejana Darío', 'top san');
pr(8167, 'Casaca sanitaria Campanilla', 'san');
pr(6156, 'Casaca sanitaria microfibra Amaya', 'san');
pr(6140, 'Casaca sanitaria Izan Peach', 'san');
pr(6178, 'Casaca sanitaria unisex 6500', 'san');
pr(6659, 'Casaca sanitaria económica 671101', 'san', { tag: 'Más barata' });
pr(6661, 'Pantalón sanitario económico 711101', 'san');
pr(6116, 'Pantalón sanitario jogger Peach', 'san');
pr(8743, 'Pantalón sanitario mujer Volans', 'san');
pr(6579, 'Bata sanitaria 530000', 'san');
pr(8170, 'Casaca estética Pimpinela', 'san');
pr(4718, 'Gorro sanitario 534007', 'san', { logo: false });
// Hostelería
pr(6750, 'Chaqueta de cocina negra Luque', 'top hos');
pr(6749, 'Chaqueta de cocina blanca Luque', 'hos');
pr(6198, 'Chaqueta de cocina mujer Niza', 'top hos');
pr(9091, 'Chaqueta de cocina Trueba', 'hos');
pr(7235, 'Delantal peto tejano 161300', 'top hos');
pr(7354, 'Delantal corto tejano 1495', 'hos');
pr(6740, 'Delantal francés con hebilla 157700', 'hos');
pr(6206, 'Chaleco de camarero 9900', 'hos');
pr(8246, 'Camisa mujer elástica Brisa', 'hos', { marca: 'Dacobel' });
pr(6224, 'Camiseta Miles de rayas', 'hos');
// Enseñanza
pr(8384, 'Babi Juego Agatha', 'top ens', { logo: false });
pr(8386, 'Babi Lucero Agatha', 'ens', { logo: false });
pr(6446, 'Casulla profesora Búho ABC', 'ens');
pr(7705, 'Casulla profesora Océano', 'ens');
pr(6484, 'Mochila infantil Astro', 'ens', { logo: false });
// Industria
pr(1986, 'Sudadera A. V. bicolor 305701', 'top ind');
pr(9790, 'Polo A. V. bicolor 305543', 'top ind');
pr(8363, 'Sudadera alta visibilidad Vision', 'ind');
pr(9759, 'Camiseta técnica A. V. 305630', 'ind');
pr(7931, 'Softshell A. V. bicolor 306006', 'ind');
pr(6549, 'Parka alta visibilidad 306004', 'ind');
pr(9760, 'Chaqueta polar técnica A. V. 305730', 'ind');
pr(8608, 'Chaleco alta visibilidad C3209', 'ind');
pr(7938, 'Pantalón A. V. 303009S', 'ind');
pr(6516, 'Pantalón Pincers', 'ind');
// Prendas para personalizar
pr(3144, 'Camiseta Regent', 'top per', { tag: 'Ponle tu logo', gen: true });
pr(3224, 'Polo Perfect', 'per');
pr(9627, 'Sudadera Stan', 'per');
pr(8770, 'Chaqueta softshell Falcon', 'per');
pr(6811, 'Chaleco Wallace', 'per');
// E.P.I.
pr(8328, 'Casco Thor', 'epi', { logo: false });
pr(10026, 'Gorra antigolpe Bumper', 'epi', { logo: false });
pr(7205, 'Guante anticorte 4211RF', 'epi', { logo: false });
pr(6904, 'Guante de soldador', 'epi', { logo: false });
pr(7731, 'Arnés con enganche dorsal Steelsafe-1', 'epi', { logo: false });
pr(6738, 'Manta ignífuga 180 × 180 cm', 'epi', { logo: false });
// Calzado
pr(9345, 'Bota Pressing S3S', 'top cal', { logo: false });
pr(7145, 'Bota Joe S3', 'cal', { logo: false });
pr(10015, 'Zapato Lee ESD S3S', 'cal', { logo: false });
pr(6998, 'Zapato Crossfit S1P', 'cal', { logo: false });
pr(8017, 'Zapatilla Fourche hombre', 'cal', { logo: false });
pr(8610, 'Zueco mujer Riverbound', 'cal', { logo: false });
pr(7701, 'Zapatilla Florencia Plus', 'cal', { logo: false });
// Ofertas
pr(6828, 'Guante Agility H5111NFT · 10 pares', 'ofe', { logo: false });
pr(595, 'Guante Nova 621B38 · 12 pares', 'ofe', { logo: false });
pr(585, 'Guante algodón blanco 413BLA · 12 pares', 'ofe', { logo: false });
const PID = Object.fromEntries(P.map(p => [p.id, p]));
const TABS = [['top', 'Lo más vendido'], ['san', 'Sanidad y estética'], ['hos', 'Hostelería'], ['ens', 'Enseñanza'], ['ind', 'Industria'], ['per', 'Para personalizar'], ['epi', 'E.P.I.'], ['cal', 'Calzado'], ['ofe', 'Ofertas']];

// ---------- Perchero de portada (prendas en percha generadas con IA a partir de las suyas) ----------
const c = (pid, n, pz, logo, pcol) => ({ pid: String(pid), n, pz, logo: !!logo, pcol: pcol || coloresDe(pid)[0] || null });
const PERCHA = [
  { n: 'Chaqueta de cocina', cat: 'Hostelería', desc: 'Unisex, de botones. Con tu logo bordado o estampado en el pecho.', colores: [c(6750, 'Negro', 'pz-cocina-negra'), c(6749, 'Blanco', 'pz-cocina-blanca')] },
  { n: 'Sudadera alta visibilidad', cat: 'Industria', desc: 'Bicolor con cintas reflectantes. Cuello con cremallera.', colores: [c(1986, 'Gris y amarillo flúor', 'pz-sudadera-av', false, 'Gris amarillo flúor')] },
  { n: 'Casaca sanitaria', cat: 'Sanidad y estética', desc: 'Cuello de pico, manga corta y bolsillos. Para clínicas, consultas y residencias.', colores: [c(6141, 'Tejano persia', 'pz-casaca-marino'), c(6140, 'Azul petróleo', 'pz-casaca-gris', false, 'Azul petróleo')] },
  { n: 'Polo alta visibilidad', cat: 'Industria', desc: 'Bicolor, con bandas reflectantes segmentadas.', colores: [c(9790, 'Amarillo A. V. y marino', 'pz-polo-av')] },
  { n: 'Chaleco de camarero', cat: 'Hostelería', desc: 'Cuello de pico y cuatro botones. Para sala y barra.', colores: [c(6206, 'Negro', 'pz-chaleco')] },
  { n: 'Softshell alta visibilidad', cat: 'Industria', desc: 'Cortavientos, bicolor y con bandas reflectantes.', colores: [c(7931, 'Verde y amarillo flúor', 'pz-softshell-av', false, 'Verde amarillo flúor')] },
  { n: 'Polo con tu logo', cat: 'Personalización', desc: 'Tu logo en el pecho, hecho en nuestro taller. El precio del logo baja con la cantidad.', colores: [c(3224, 'Negro', 'pz-polo-logo', true)] },
  { n: 'Delantal peto tejano', cat: 'Hostelería', desc: 'Largo, de tejido vaquero y con bolsillo delantero.', colores: [c(7235, 'Vaquero', 'pz-delantal')] },
  { n: 'Bata sanitaria', cat: 'Sanidad y estética', desc: 'Larga, de solapa y con botones.', colores: [c(6579, 'Blanco', 'pz-bata')] },
];
for (const p of PERCHA) for (const x of p.colores) if (!PID[x.pid]) throw new Error('percha sin producto ' + x.pid);

// ---------- Probador (el mismo modelo con cada prenda) ----------
const SALA_CATS = ['Hostelería', 'Sanidad', 'Industria', 'Con tu logo'];
const s = (k, cat, pid, n, sub, logo, pcol) => ({ k, cat, pid: String(pid), n, sub, mo: 'mo-' + k, pz: 'pz-' + k, logo: !!logo, pcol: pcol || coloresDe(pid)[0] || null });
const SALA = [
  s('cocina-negra', 'Hostelería', 6750, 'Chaqueta de cocina Luque', 'Negra · unisex'),
  s('cocina-blanca', 'Hostelería', 6749, 'Chaqueta de cocina Luque', 'Blanca · unisex'),
  s('chaleco', 'Hostelería', 6206, 'Chaleco de camarero', 'Negro · cuello de pico'),
  s('delantal', 'Hostelería', 7235, 'Delantal peto tejano', 'Vaquero · largo'),
  s('casaca-marino', 'Sanidad', 6141, 'Casaca sanitaria Darío', 'Tejano persia'),
  s('casaca-gris', 'Sanidad', 6140, 'Casaca sanitaria Izan Peach', 'Azul petróleo', false, 'Azul petróleo'),
  s('bata', 'Sanidad', 6579, 'Bata sanitaria', 'Blanca · larga'),
  s('polo-av', 'Industria', 9790, 'Polo alta visibilidad', 'Amarillo A. V. y marino'),
  s('sudadera-av', 'Industria', 1986, 'Sudadera alta visibilidad', 'Gris y amarillo flúor', false, 'Gris amarillo flúor'),
  s('softshell-av', 'Industria', 7931, 'Softshell alta visibilidad', 'Verde y amarillo flúor', false, 'Verde amarillo flúor'),
  s('camiseta-av', 'Industria', 9759, 'Camiseta técnica A. V.', 'Azul navy y naranja flúor', false, 'Azul navy naranja flúor'),
  s('parka-av', 'Industria', 6549, 'Parka alta visibilidad', 'Amarillo'),
  s('cam-logo', 'Con tu logo', 3144, 'Camiseta Regent', 'Negra · con tu logo', true),
  s('polo-logo', 'Con tu logo', 3224, 'Polo Perfect', 'Negro · con tu logo', true),
  s('sudadera-logo', 'Con tu logo', 9627, 'Sudadera Stan', 'Negra · con tu logo', true),
];

// ---------- Pasarela: uniformes por sector (personas generadas con IA con SUS prendas) ----------
// pin = dónde va el punto, en % de la foto
const pz = (pid, cat, corto, pin) => ({ pid: String(pid), pz: 'p-' + pid + '-a', foto: 1, cat, nombre: PID[pid].nombre, corto, precio: PID[pid].precio, pin });
const RUNWAY = [
  { t: 'Cocina', img: 'pa-1-cocinera', alt: 'Cocinera con chaqueta de cocina negra y zuecos negros', piezas: [pz(6198, 'Hostelería', 'Chaqueta Niza', [50, 24]), pz(8610, 'Calzado', 'Zueco Riverbound', [42, 96])] },
  { t: 'Sanidad', img: 'pa-2-sanitaria', alt: 'Sanitaria con casaca y pantalón gris perla', piezas: [pz(8167, 'Sanidad y estética', 'Casaca Campanilla', [52, 24]), pz(7701, 'Calzado', 'Zapatilla Florencia', [40, 95])] },
  { t: 'Obra', img: 'pa-3-operario', alt: 'Operario con casco, sudadera de alta visibilidad y botas', piezas: [pz(8328, 'E.P.I.', 'Casco Thor', [50, 3.5]), pz(8363, 'Industria', 'Sudadera Vision', [50, 26]), pz(9345, 'Calzado', 'Bota Pressing', [40, 96])] },
  { t: 'Sala', img: 'pa-4-camarero', alt: 'Camarero con chaleco negro y delantal largo', piezas: [pz(6206, 'Hostelería', 'Chaleco 9900', [50, 24]), pz(6740, 'Hostelería', 'Delantal francés', [52, 56])] },
  { t: 'Colegio', img: 'pa-5-profesora', alt: 'Profesora con casulla estampada de búhos', piezas: [pz(6446, 'Enseñanza', 'Casulla Búho ABC', [50, 26])] },
  { t: 'Taller', img: 'pa-6-mecanico', alt: 'Mecánico con polo de alta visibilidad, pantalón de trabajo y zapatos de seguridad', piezas: [pz(9790, 'Industria', 'Polo A. V.', [50, 20]), pz(6516, 'Industria', 'Pantalón Pincers', [45, 62]), pz(10015, 'Calzado', 'Zapato Lee', [42, 96])] },
].map(l => ({ ...l, w: meta[l.img] ? meta[l.img][0] : 400, h: meta[l.img] ? meta[l.img][1] : 1200 }));
// medidas reales de las fotos de la pasarela
for (const l of RUNWAY) { const m = require('child_process').execFileSync(process.execPath, ['-e', `require('C:/Users/josug/workspace/node_modules/sharp')(${JSON.stringify(path.join(ROOT, 'img', l.img + '.webp'))}).metadata().then(m=>process.stdout.write(m.width+'x'+m.height))`]).toString().split('x'); l.w = +m[0]; l.h = +m[1]; }

// ---------- Órbita: calzado de trabajo ----------
const ORBITA = [9345, 7145, 10015, 6998, 8017, 8610, 7701].map(id => ({ pid: String(id), t: PID[id].nombre, marca: PID[id].marca, img: 'or-' + id, precio: PID[id].precio, tallas: PID[id].tallas }));

// ---------- Sectores (sus fotos de portada) ----------
const SECT = [
  ['hos', 'sec-hosteleria', 'Hostelería', 'Uniformes para cocineros, camareros y servicio del hogar.'],
  ['san', 'sec-sanidad', 'Sanidad y estética', 'Vestuario para médicos, masajistas, enfermeras y más.'],
  ['ens', 'sec-ensenanza', 'Enseñanza', 'Batas, pichis, casullas y babis para maestras y niños.'],
  ['ind', 'sec-industria', 'Industria', 'Ropa para construcción, seguridad, mecánica y más.'],
  ['cal', 'sec-calzado', 'Calzado', 'Calzado cómodo y seguro para cada sector.'],
  ['epi', 'sec-epi', 'E.P.I.', 'Equipos de protección individual.'],
];

// ---------- Técnicas (su página «Personalizamos tu ropa de trabajo») ----------
const TEC = [
  ['tec-dtf', 'Transfer digital DTF', 'Tintas pigmentadas: colores vivos, elástico y suave, no se agrieta y aguanta los lavados. Desde 1 unidad.'],
  ['blog-26', 'Bordado', 'Hilo y aguja sobre la prenda. La técnica más conocida para logos en polos, chaquetas y casacas.'],
  ['tec-vinilo', 'Vinilo textil', 'Vinilo termoadhesivo con tu diseño. Mándanos el archivo de al menos 700 px para que salga nítido.'],
  ['tec-transfer', 'Transfer', 'Se pasa la imagen a la prenda con calor y presión. Habitual en polos personalizados.'],
  [null, 'Serigrafía', 'El logo se estampa a través de una malla o pantalla. Rentable en tiradas grandes.'],
];

const RESENAS = [
  ['FofuTutosMG Tutoriales', 'Funcionan fenomenal, hice un pedido un poco justo de tiempo, lo necesitaba para antes del sábado, se lo indica y me ha llegado hoy jueves. Super contenta, tienda confiable, la atención al cliente fenomenal, envío rápido y los gastos de envío más baratos que en ningún sitio. Lo recomiendo 100%.'],
  ['Karen Arrua', 'Me ha encantado este sitio, soy cocinera y acabo de renovar vestuario completo. Tema de precios es como todo, quieres algo bueno, tienes que pagarlo. Yo recomiendo, además gente muy amable y te asesoran con cualquier duda.'],
  ['José María Gutiérrez Mayordomo', 'Muy bien asesorado y atendido. La persona que me atendió se molestó en buscar lo que necesitaba. Hoy recogí el pedido y todo correcto. Da gusto.'],
];
const BLOG = [
  ['blog-28', 'Gore Tex vs. Waterproof', '24 feb 2025', 'https://www.universalpartner.es/blog/novedades/gore-tex-vs-waterproof'],
  ['blog-27', 'Qué tener en cuenta para renovar la uniformidad de tu empresa', '22 nov 2024', 'https://www.universalpartner.es/blog/novedades/qu%C3%A9-tener-en-cuenta-para-renovar-la-uniformidad-de-tu-empresa'],
  ['blog-26', 'Ropa de trabajo personalizada', '23 oct 2024', 'https://www.universalpartner.es/blog/novedades/ropa-de-trabajo-personalizada'],
  ['blog-25', 'La revolución en la ropa sanitaria', '16 oct 2024', 'https://www.universalpartner.es/blog/novedades/la-revoluci%C3%B3n-en-la-ropa-sanitaria'],
];

const FAQ = [
  ['¿Puedo personalizar la ropa con el logo de mi empresa?', 'Sí. Tenemos taller propio con bordado, serigrafía, vinilo, transfer y DTF. Desde 1 unidad. Cuéntanos la prenda y la cantidad y te aconsejamos la técnica que mejor aguanta para ese uso.'],
  ['¿Cuánto cuesta poner el logo?', 'En DTF depende del tamaño y de la cantidad: un logo de 10 × 10 cm cuesta 2,60 € por prenda de 1 a 10 unidades y baja hasta 1,90 € a partir de 101. Tienes la tarifa completa en «Técnicas». Bordado y serigrafía, con presupuesto cerrado antes de empezar.'],
  ['¿Cómo acierto con la talla?', 'Mide con una cinta flexible el pecho por la parte más ancha, la cintura encima del ombligo y la cadera por la parte más ancha. Cada ficha lleva su tabla de tallas. Si te equivocas, el cambio de talla te lo enviamos sin coste de transporte.'],
  ['¿Cuánto tarda el pedido?', 'Los artículos en stock salen con SEUR y llegan en 24-48 horas. Si no hay stock, el plazo es de 7 a 10 días laborables. Cada ficha te dice el plazo de esa prenda.'],
  ['¿Cuánto cuesta el envío?', 'Gratis en península a partir de 65 € (IVA incluido). Por debajo, 4,99 €. Solo enviamos a la península. También puedes recogerlo gratis en nuestra tienda de Valladolid.'],
  ['¿Cómo se paga?', 'Con tarjeta de crédito o débito (Visa, Mastercard) por la pasarela segura de Redsys, o con Bizum.'],
  ['¿Puedo devolver un pedido?', 'Tienes 14 días desde la factura. Escríbenos a info@universalpartner.es o llama al 983 00 50 18 de lunes a viernes de 8 a 14 h. Las prendas personalizadas no se pueden devolver.'],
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
  ig: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="17.5" cy="6.5" r="1.2" fill="currentColor"/></svg>',
  truck: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 6h11v9H2zM13 9h4l3 3v3h-7z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><circle cx="6" cy="17" r="2" fill="#fff" stroke="currentColor" stroke-width="1.8"/><circle cx="17" cy="17" r="2" fill="#fff" stroke="currentColor" stroke-width="1.8"/></svg>',
  shop: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h16l-1-5H5L4 9Zm0 0v11h16V9M9 20v-6h6v6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
  chat: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H9l-5 4V5Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M8 9h8M8 12h5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  needle: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h14v12H5z" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M8 7h8M8 10h8M8 13h8" stroke="currentColor" stroke-width="1" opacity=".6"/><path d="M3 19h18M12 16v3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  star: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="m12 3 2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8 6.6 19.7l1.1-6.1L3.2 9.4l6.1-.8L12 3Z"/></svg>',
};

const logo = (cls = '') => `<span class="logo${cls ? ' ' + cls : ''}"><b>Universal Partner</b><small>Vestuario profesional</small></span>`;

// ---------- Tarjetas de la tienda ----------
const card = p => {
  const tag = p.antes ? `-${Math.round((1 - p.precio / p.antes) * 100)} %` : p.tag || (p.plazo === '24-48 h' ? 'En stock · 24-48 h' : '');
  const nombre = esc(p.nombre), buscar = esc([p.nombre, p.marca, ...p.colores].join(' ').toLowerCase());
  const cuerpo = `<div class="card-img contain">
      <img src="${IMG(p.img[0])}" alt="${nombre}" loading="lazy" ${dims(p.img[0])}>
      ${p.img[1] ? `<img class="alt" src="${IMG(p.img[1])}" alt="" loading="lazy" ${dims(p.img[1])}>` : ''}
    </div>
    ${tag ? `<span class="tag${p.antes ? ' oferta' : ''}">${esc(tag)}</span>` : ''}
    <p class="card-marca">${esc(p.marca)}</p>
    <h3>${nombre}</h3>
    ${p.colores.length > 1 ? `<p class="card-col">${p.colores.length} colores</p>` : ''}
    <p class="price">${p.antes ? `<s>${euro(p.antes)}</s> ` : ''}${euro(p.precio)}</p>`;
  if (p.gen) return `<li class="card" data-tabs="${p.tabs}" data-name="${buscar} camiseta personalizada logo">
  <a class="card-main" href="#personaliza">${cuerpo}</a>
  <a class="card-cta red" href="#personaliza">Ponerle mi logo</a>
</li>`;
  return `<li class="card" data-tabs="${p.tabs}" data-name="${buscar}">
  <button class="card-main" type="button" data-ficha="${p.id}">${cuerpo}</button>
  <button class="card-cta" type="button" data-ficha="${p.id}">${I.bag}Añadir</button>
</li>`;
};

// ---------- Pasarela ----------
const dosCifras = k => String(k + 1).padStart(2, '0');

// ---------- Generador: camiseta Regent de Sol's (precio y colores de su ficha) ----------
const TEE = PID['3144'];
const COLORES_TEE = [['Negro', '#16161a'], ['Blanco', '#f4f4f5'], ['Azul marino', '#1d2a45'], ['French marino', '#2a3550'], ['Azul royal', '#1f4fbf'], ['Azul cielo', '#9cc8ec'], ['Rojo', '#c8102e'], ['Burdeos', '#6b1d2c'], ['Verde botella', '#114a33'], ['Verde manzana', '#7cbf2b'], ['Amarillo', '#f5cf2a'], ['Naranja', '#ee7023'], ['Gris oscuro', '#4a4d52'], ['Arena', '#d7c5a2']];
const TALLAS_TEE = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL'];
const swatch = ([n, hex], i) => `<button type="button" class="sw${i === 0 ? ' on' : ''}" role="radio" aria-checked="${i === 0}" data-color="${n}" data-hex="${hex}" style="--c:${hex}" aria-label="${n}"></button>`;
const caraTee = lado => `<div class="cara cara-${lado}" data-lado="${lado}">
          <div class="tee-color"></div>
          <div class="zona" data-lado="${lado}"></div>
          <img class="tee-shade" src="img/tee-shade-${lado}.webp" alt="" width="900" height="900">
          <img class="tee-light" src="img/tee-light-${lado}.webp" alt="" width="900" height="900">
        </div>`;

const DATA = {
  wa: WA, envio: ENVIO, gratis: GRATIS, dtf: DTF,
  tee: { id: TEE.id, nombre: `${TEE.nombre} · ${TEE.marca}`, precio: TEE.precio, tallas: TALLAS_TEE },
  P: PID,
  sala: { cats: SALA_CATS, items: SALA },
  runway: RUNWAY.map(l => ({ t: l.t, piezas: l.piezas })),
  percha: PERCHA,
  orbita: ORBITA,
};

// ---------- Página ----------
const html = `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Ropa de trabajo, uniformes y EPI en Valladolid | Universal Partner</title>
<meta name="description" content="Vestuario profesional para sanidad, hostelería, enseñanza e industria, calzado y EPI. Personalizamos tu ropa de trabajo con tu logo en nuestro taller de Valladolid. Envío gratis en península desde 65 €.">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#16161a">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Universal Partner">
<meta property="og:url" content="${BASE_URL}">
<meta property="og:title" content="Universal Partner · Vestuario profesional">
<meta property="og:description" content="Uniformes, ropa de trabajo y EPI. Pruébatelos en el probador y ponles tu logo.">
<meta property="og:image" content="${BASE_URL}img/og.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='12' fill='%2316161a'/%3E%3Ctext x='32' y='43' font-family='Georgia,serif' font-weight='700' font-size='28' text-anchor='middle' fill='%23d9a441'%3EUP%3C/text%3E%3C/svg%3E">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Marcellus&family=Poppins:wght@400;500;600;700&family=Instrument+Serif:ital@0;1&family=Barlow+Condensed:wght@700;800&family=Permanent+Marker&display=swap" rel="stylesheet">
<link rel="preload" as="image" href="img/pz-cocina-negra.webp">
<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>
<script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js","three/addons/":"https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/"}}</script>
<link rel="stylesheet" href="${ver('estilo.css')}">
<link rel="stylesheet" href="${ver('videos.css')}">
<link rel="stylesheet" href="${ver('videos2.css')}">
<link rel="stylesheet" href="${ver('up.css')}">
<script type="application/ld+json">${JSON.stringify({
  '@context': 'https://schema.org', '@type': 'ClothingStore', name: 'Universal Partner', legalName: 'Universal Partner, S.L.U.', url: 'https://www.universalpartner.es',
  description: 'Asesoramiento y distribución especializada en ropa de trabajo, uniformes y equipos de protección individual desde 2005, con taller propio de personalización.',
  telephone: '+34983005018', email: 'info@universalpartner.es', foundingDate: '2005',
  address: { '@type': 'PostalAddress', streetAddress: 'C/ Carraca 18, Nave 2 y 3', postalCode: '47012', addressLocality: 'Valladolid', addressCountry: 'ES' },
  sameAs: ['https://www.facebook.com/UniversalPartner', 'https://www.instagram.com/universalpartner/'],
})}</script>
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) })}</script>
<script async src="https://gg-visitas.josugarciandia.workers.dev/v.js" data-demo="universalpartner"></script>
</head>
<body>
<a class="skip" href="#main">Saltar al contenido</a>

<div class="topbar" role="region" aria-label="Avisos">
  <p class="topbar-msg"><span class="on"><b>ENVÍO GRATIS</b>&nbsp;península a partir de 65 €</span><span>Artículos en stock: entrega en 24-48 h con SEUR</span><span>Taller propio: bordado, serigrafía, vinilo y DTF</span><span>Recogida gratis en tienda · C/ Carraca 18, Valladolid</span></p>
</div>

<header class="header" id="arriba">
  <div class="header-row wrap">
    <button class="icon-btn only-m" id="abrirMenu" aria-label="Abrir menú" aria-expanded="false" aria-controls="menu">${I.menu}</button>
    <a href="#arriba" class="brand" aria-label="Universal Partner, inicio">${logo()}</a>
    <form class="search" role="search" id="buscador">
      <label for="q" class="sr">Buscar en la tienda</label>
      ${I.search}
      <input id="q" type="search" placeholder="¿Qué buscas? Casaca, chaqueta de cocina, botas…" autocomplete="off">
    </form>
    <nav class="tools" aria-label="Accesos rápidos">
      <a href="tel:+34983005018" class="only-d">${I.phone}<span>983 00 50 18</span></a>
      <a href="${esc(wa('Hola, quería hacer una consulta.'))}" target="_blank" rel="noopener" class="tool-wa" aria-label="WhatsApp">${I.wa}<span>WhatsApp</span></a>
      <button type="button" class="tool-cesta" id="abrirCesta" aria-label="Abrir la cesta" aria-controls="cesta" aria-expanded="false">${I.bag}<span>Cesta</span><b class="cuenta" id="cuenta" hidden>0</b></button>
    </nav>
  </div>
  <div class="velo" id="velo" hidden></div>
  <nav class="menu" id="menu" aria-label="Categorías">
    <div class="menu-head only-m">${logo('sm')}<button class="icon-btn" id="cerrarMenu" aria-label="Cerrar menú">${I.close}</button></div>
    <ul class="wrap">
      <li class="menu-hot"><a href="#personaliza">Personalización</a></li>
      <li><a href="#tienda" data-go="san">Sanidad y estética</a></li>
      <li><a href="#tienda" data-go="hos">Hostelería</a></li>
      <li><a href="#tienda" data-go="ens">Enseñanza</a></li>
      <li><a href="#tienda" data-go="ind">Industria</a></li>
      <li><a href="#tienda" data-go="epi">E.P.I.</a></li>
      <li><a href="#tienda" data-go="cal">Calzado</a></li>
      <li><a href="#probador">Probador</a></li>
      <li><a href="#pasarela">Uniformes</a></li>
      <li><a href="#tienda" data-go="ofe">Ofertas</a></li>
      <li><a href="#presupuesto">Empresas</a></li>
    </ul>
  </nav>
</header>

<main id="main">

<section class="percha" id="perchero" aria-labelledby="t-perchero">
  <h1 id="t-perchero" class="sr">Universal Partner: ropa de trabajo, uniformes y EPI en Valladolid</h1>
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
      <p class="pc-lema">Hecho para trabajar, <em>diseñado para representar.</em></p>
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
    <h2 id="t-sect" class="sec-title">Vestuario por sector</h2>
    <ul class="sect">
${SECT.map(([k, im, t, d]) => `      <li><a href="#tienda" data-go="${k}"><img src="${IMG(im)}" alt="" loading="lazy" ${dims(im)}><span><strong>${esc(t)}</strong><em>${esc(d)}</em></span></a></li>`).join('\n')}
    </ul>
  </div>
</section>

<section class="sec" id="tienda" aria-labelledby="t-tienda">
  <div class="wrap">
    <div class="sec-head">
      <h2 id="t-tienda">Tienda</h2>
      <div class="arrows only-d"><button class="arrow" data-dir="-1" aria-label="Productos anteriores">${I.prev}</button><button class="arrow" data-dir="1" aria-label="Más productos">${I.next}</button></div>
    </div>
    <div class="tabs" role="tablist" aria-label="Sectores de la tienda">
      ${TABS.map(([k, t], i) => `<button role="tab" data-tab="${k}" aria-selected="${i === 0}"${i === 0 ? ' class="on"' : ''}>${t}</button>`).join('')}
    </div>
    <p class="search-info" id="searchInfo" role="status" hidden></p>
    <ul class="rail" id="rail">
${P.map(card).join('\n')}
    </ul>
    <p class="note">Precios con IVA incluido. Envío gratis en península a partir de 65 €.</p>
  </div>
</section>

<section class="sec config" id="personaliza" aria-labelledby="t-dis">
  <div class="wrap">
    <div class="sec-head"><h2 id="t-dis">Personaliza tu ropa de trabajo</h2><p class="config-desde">Camiseta + logo desde <strong>${euro(TEE.precio + DTF.tam[0].p[4])}</strong></p></div>
    <p class="sec-sub">Elige el color, sube el logo de tu empresa y colócalo. El precio del estampado sale de la tarifa de nuestro taller y baja con la cantidad.</p>
    <div class="config-in">
      <div class="stage-col">
        <div class="stage" id="stage">
          <div class="prenda" id="prenda" style="--tee:#16161a">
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
        <p class="cfg-prenda"><img src="${IMG('p-3144-a')}" alt="" width="56" height="56"><span><strong>${esc(TEE.nombre)}</strong> · ${esc(TEE.marca)}<br>100 % algodón · ${euro(TEE.precio)} sin personalizar</span></p>
        <div class="paso">
          <h3><b>1</b>Color <span class="paso-val" id="colorNombre">Negro</span></h3>
          <div class="swatches" role="radiogroup" aria-label="Color de la camiseta">${COLORES_TEE.map(swatch).join('')}</div>
        </div>
        <div class="paso">
          <h3><b>2</b>Tu logo <span class="paso-val" id="ladoNombre">delante</span></h3>
          <div class="add-btns">
            <label class="btn red sm subir">${I.upload}Subir logo<input type="file" id="subir" accept="image/png,image/jpeg,image/webp,image/svg+xml" class="sr"></label>
            <button type="button" class="btn outline sm" id="addTexto">${I.text}Añadir texto</button>
          </div>
          <button type="button" class="link" id="probarLogo">¿Sin logo a mano? Prueba con el de Universal Partner</button>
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
                  ${[['Blanco', '#ffffff'], ['Negro', '#111111'], ['Dorado', '#c9a227'], ['Rojo', '#c8102e'], ['Amarillo flúor', '#e6f700']].map(([n, h], i) => `<button type="button" role="radio" aria-checked="${i === 0}" class="tc${i === 0 ? ' on' : ''}" data-tc="${h}" style="--c:${h}" aria-label="${n}"></button>`).join('')}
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
        </div>
        <div class="paso">
          <h3><b>3</b>Talla y cantidad</h3>
          <div class="tallas" role="radiogroup" aria-label="Talla">${TALLAS_TEE.map(t => `<button type="button" role="radio" aria-checked="${t === 'M'}" class="${t === 'M' ? 'on' : ''}" data-talla="${t}">${t}</button>`).join('')}</div>
          <div class="cant-fila">
            <div class="cant" data-cant="cfg"><button type="button" data-d="-1" aria-label="Una menos">−</button><input id="cantCfg" value="1" inputmode="numeric" aria-label="Cantidad"><button type="button" data-d="1" aria-label="Una más">+</button></div>
            <div class="cant-rapida" role="group" aria-label="Cantidades habituales">${[10, 25, 50, 100].map(n => `<button type="button" data-n="${n}">${n}</button>`).join('')}</div>
          </div>
          <p class="cant-nota">¿Varias tallas? Añade una, cambia la talla y vuelve a añadir: el precio por cantidad cuenta el total.</p>
        </div>
        <div class="resumen">
          <ul class="res-lineas" id="resLineas"></ul>
          <p class="res-unidad" id="resUnidad"></p>
          <p class="res-total"><span>Total</span><strong id="resTotal">${euro(TEE.precio)}</strong></p>
          <p class="res-tramo" id="resTramo"></p>
          <p class="res-envio">IVA incluido · Envío gratis en península desde 65 €</p>
          <button type="button" class="btn red full" id="addCfg">${I.bag}Añadir a la cesta</button>
          <a class="btn outline full" id="waCfg" href="#" target="_blank" rel="noopener">${I.wa}Pedir por WhatsApp</a>
          <p class="res-nota">Revisamos tu logo antes de estampar. Si la imagen tiene poca calidad, te escribimos.</p>
        </div>
      </div>
    </div>
  </div>
</section>

<section class="showroom" id="probador" aria-labelledby="t-prob">
  <h2 id="t-prob" class="sr">El probador: elige una prenda y mírala puesta</h2>
  <div class="sr-escena" id="srEscena">
    <img class="sr-fondo" src="${IMG('sala')}" alt="" width="1600" height="900" loading="lazy">
    <span class="sr-marca" aria-hidden="true">UNIVERSAL PARTNER · PROBADOR</span>
    <div class="sr-tabs" role="tablist" aria-label="Sector">${SALA_CATS.map((x, k) => `<button type="button" role="tab" data-cat="${x}" aria-selected="${k === 0}"${k === 0 ? ' class="on"' : ''}>${x}</button>`).join('')}</div>
    <button type="button" class="sr-fl prev" aria-label="Prenda anterior">‹</button>
    <ul class="sr-cartas">
${SALA.map(it => `      <li><button type="button" class="sr-carta" aria-pressed="false" aria-label="${esc(it.n)}, ${esc(it.sub.toLowerCase())}"><img src="${IMG(it.pz)}" alt="" loading="lazy"><strong>${esc(it.n)}</strong><span>${euro(PID[it.pid].precio)}</span></button></li>`).join('\n')}
    </ul>
    <div class="sr-modelo"><img class="on" src="${IMG('mo-' + SALA[0].k)}" alt="El modelo con ${esc(SALA[0].n.toLowerCase())} (${esc(SALA[0].sub.toLowerCase())})" width="826" height="1200" loading="lazy"><img alt="" width="826" height="1200"><span class="sr-barrido"></span><span class="sr-sombra"></span></div>
    <button type="button" class="sr-fl next" aria-label="Prenda siguiente">›</button>
    <div class="sr-barra">
      <img class="sr-b-img" src="${IMG(SALA[0].pz)}" alt="" width="96" height="96" loading="lazy">
      <p class="sr-b-txt" aria-live="polite"><strong class="sr-b-nombre">${esc(SALA[0].n)}</strong><span class="sr-b-sub">${esc(SALA[0].sub)}</span><em class="sr-b-precio">${euro(PID[SALA[0].pid].precio)}</em></p>
      <div class="sr-tallas" role="radiogroup" aria-label="Talla"></div>
      <button type="button" class="sr-add">Añadir a la cesta</button>
    </div>
  </div>
</section>

<section class="runway" id="pasarela" aria-labelledby="t-run">
  <div class="wrap rw-top">
    <div>
      <h2 id="t-run">Uniformes de pies a cabeza.</h2>
      <p>Seis puestos de trabajo vestidos con prendas de la tienda. Toca un punto para ver la prenda.</p>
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
      <p class="ob-k">Calzado de trabajo</p>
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
  <div class="wrap">
    <div class="sec-head"><h2 id="t-tec">Personalizamos tu ropa de trabajo</h2></div>
    <p class="sec-sub">Más de 20 años en ropa de trabajo y taller propio. Cuéntanos qué prenda necesitas y te aconsejamos la técnica que mejor aguanta.</p>
    <ul class="tec">
${TEC.map(([im, t, d]) => `      <li class="tec-item${im ? '' : ' sin-foto'}">${im ? `<img src="${IMG(im)}" alt="" loading="lazy" ${dims(im)}>` : `<span class="tec-ico">${I.needle}</span>`}<strong>${esc(t)}</strong><span>${esc(d)}</span></li>`).join('\n')}
    </ul>
    <div class="tarifa">
      <h3>Tarifa del transfer digital DTF <small>Precio por estampado y prenda, según cantidad</small></h3>
      <div class="tarifa-scroll" tabindex="0" role="region" aria-label="Tarifa DTF por tamaño y cantidad">
        <table>
          <thead><tr><th scope="col">Tamaño</th>${DTF.tramos.map((t, i) => `<th scope="col">${i ? DTF.tramos[i - 1] + 1 : 1}-${t} uds.</th>`).join('')}</tr></thead>
          <tbody>${DTF.tam.map(x => `<tr><th scope="row">${esc(x.n)}</th>${x.p.map(v => `<td>${euro(v)}</td>`).join('')}</tr>`).join('')}</tbody>
        </table>
      </div>
      <p class="tarifa-nota">Cambio de color del transfer: 10,00 €. Edición del diseño: 20,00 €. Bordado y serigrafía: presupuesto cerrado antes de empezar.</p>
    </div>
  </div>
</section>

<section class="guia" id="guia" aria-labelledby="t-guia">
  <div class="wrap guia-in">
    <div class="guia-txt">
      <h2 id="t-guia">¿Qué uniforme necesita tu empresa?</h2>
      <p>Depende del sector, del puesto y de la imagen que quieras dar. Dinos a qué os dedicáis y cuántos sois, y te preparamos una propuesta con tallas, prendas y logo.</p>
    </div>
    <ul class="guia-cards">
      <li><a href="${esc(wa('Hola, tengo un restaurante y quiero uniformar al equipo de cocina y sala.'))}" target="_blank" rel="noopener"><img src="${IMG('sec-hosteleria')}" alt="" loading="lazy" ${dims('sec-hosteleria')}><span>Restaurante u hotel</span></a></li>
      <li><a href="${esc(wa('Hola, tengo una clínica y necesito uniformes para el equipo.'))}" target="_blank" rel="noopener"><img src="${IMG('blog-27')}" alt="" loading="lazy" ${dims('blog-27')}><span>Clínica o residencia</span></a></li>
      <li><a href="${esc(wa('Hola, somos una empresa de obra/industria y necesitamos ropa de trabajo y EPI.'))}" target="_blank" rel="noopener"><img src="${IMG('sec-industria')}" alt="" loading="lazy" ${dims('sec-industria')}><span>Obra, taller o nave</span></a></li>
    </ul>
  </div>
</section>

<section class="sec opiniones" id="opiniones" aria-labelledby="t-op">
  <div class="wrap">
    <div class="sec-head"><h2 id="t-op">Lo que dicen en Google</h2></div>
    <ul class="opi">
${RESENAS.map(([n, t]) => `      <li><p class="opi-est" aria-label="Opinión de Google">${I.star.repeat(5)}</p><blockquote>${esc(t)}</blockquote><p class="opi-n">${esc(n)}</p></li>`).join('\n')}
    </ul>
  </div>
</section>

<section class="pasos" aria-labelledby="t-pasos">
  <div class="wrap">
    <h2 id="t-pasos" class="sec-title">Así de fácil</h2>
    <ol>
      <li><b>01</b><strong>Elige prendas y tallas</strong><span>Por sector, o pruébalas antes en el probador.</span></li>
      <li><b>02</b><strong>Añade tu logo</strong><span>Lo colocas tú y ves el precio por unidad según cuántas pidas.</span></li>
      <li><b>03</b><strong>Paga con tarjeta o Bizum</strong><span>Pago seguro. Envío gratis en península desde 65 €.</span></li>
      <li><b>04</b><strong>Te llega con SEUR</strong><span>En 24-48 h si está en stock, o lo recoges en Valladolid.</span></li>
    </ol>
  </div>
</section>

<section class="sec seo" id="nosotros" aria-labelledby="t-seo">
  <div class="wrap seo-in">
    <div>
      <h2 id="t-seo" class="sec-title big">Ropa de trabajo y uniformes en Valladolid</h2>
      <p>Universal Partner lleva desde 2005 asesorando y distribuyendo ropa de trabajo, uniformes y equipos de protección individual. Empezamos con una gama corta y hoy trabajamos producto especializado para sanidad, hostelería, enseñanza, industria y los entornos de trabajo más exigentes.</p>
      <p>Trabajamos con fabricantes europeos como Garys, Velilla, Cofra, Sol's, Juba, Dian, U-Power o Skechers, y personalizamos en nuestro taller con bordado, serigrafía, vinilo y DTF. El equipo suma más de 25 años en uniformes, así que te ayudamos a elegir prenda, talla y técnica.</p>
    </div>
    <ul class="ventajas">
      <li>${I.shop}<strong>Desde 2005</strong><span>Tienda en C/ Carraca 18, Valladolid</span></li>
      <li>${I.truck}<strong>Envío gratis</strong><span>Península a partir de 65 €</span></li>
      <li>${I.needle}<strong>Taller propio</strong><span>Bordado, serigrafía, vinilo y DTF</span></li>
      <li>${I.chat}<strong>Te asesoramos</strong><span>Por teléfono, WhatsApp o en la tienda</span></li>
    </ul>
  </div>
</section>

<section class="sec blog" id="noticias" aria-labelledby="t-blog">
  <div class="wrap">
    <div class="sec-head"><h2 id="t-blog">Últimas noticias</h2></div>
    <ul class="bl">
${BLOG.map(([im, t, f, u]) => `      <li><a href="${u}" target="_blank" rel="noopener"><img src="${IMG(im)}" alt="" loading="lazy" ${dims(im)}><span class="bl-f">${esc(f)}</span><strong>${esc(t)}</strong></a></li>`).join('\n')}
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
      <p class="kicker">Empresas · Clínicas · Restaurantes · Colegios</p>
      <h2 id="t-of">Presupuesto de uniformes con tu logo</h2>
      <p>Dinos la prenda, la cantidad y dónde va el logo. Te damos un presupuesto cerrado antes de empezar, sin compromiso.</p>
    </div>
    <form class="form" id="formOferta" novalidate>
      <div class="f"><label for="f-nombre">Nombre</label><input id="f-nombre" name="nombre" required autocomplete="name"></div>
      <div class="f"><label for="f-empresa">Empresa (opcional)</label><input id="f-empresa" name="empresa" autocomplete="organization"></div>
      <div class="f"><label for="f-prenda">Prenda</label><select id="f-prenda" name="prenda"><option>Polos</option><option>Camisetas</option><option>Sudaderas</option><option>Chaquetas y softshell</option><option>Casacas y pijamas sanitarios</option><option>Chaquetas de cocina</option><option>Delantales</option><option>Alta visibilidad</option><option>Otra</option></select></div>
      <div class="f"><label for="f-cant">Cantidad aproximada</label><input id="f-cant" name="cantidad" inputmode="numeric" placeholder="Ej.: 25"></div>
      <div class="f"><label for="f-tec">Técnica</label><select id="f-tec" name="tecnica"><option>No lo sé, aconsejadme</option><option>Bordado</option><option>Serigrafía</option><option>Vinilo</option><option>Transfer digital DTF</option></select></div>
      <div class="f"><label for="f-sit">Dónde va el logo</label><input id="f-sit" name="situacion" placeholder="Pecho, espalda, manga…"></div>
      <div class="f full"><label for="f-idea">Algo más (opcional)</label><textarea id="f-idea" name="idea" rows="3" placeholder="Colores, medida aproximada del logo, fecha en la que lo necesitas…"></textarea></div>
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
      <p>Ropa de trabajo, uniformes y equipos de protección individual desde 2005.</p>
      <p class="foot-loc">${I.pin} C/ Carraca 18, Nave 2 y 3 · 47012 Valladolid</p>
    </div>
    <div><h2>Tienda</h2><ul><li><a href="#tienda" data-go="san">Sanidad y estética</a></li><li><a href="#tienda" data-go="hos">Hostelería</a></li><li><a href="#tienda" data-go="ens">Enseñanza</a></li><li><a href="#tienda" data-go="ind">Industria</a></li><li><a href="#tienda" data-go="epi">E.P.I.</a></li><li><a href="#tienda" data-go="cal">Calzado</a></li><li><a href="#personaliza">Personalización</a></li></ul></div>
    <div><h2>Ayuda</h2><ul><li><a href="#ayuda">Preguntas frecuentes</a></li><li><a href="https://www.universalpartner.es/content/3-terminos-y-condiciones-de-uso">Envíos y devoluciones</a></li><li><a href="https://www.universalpartner.es/content/5-pago-seguro">Pago seguro</a></li><li><a href="https://www.universalpartner.es/content/8-catalogos">Catálogos</a></li></ul></div>
    <div><h2>Contacto</h2><ul><li><a href="tel:+34983005018">983 00 50 18 · L-V de 8 a 14 h</a></li><li><a href="${esc(wa('Hola, tengo una consulta.'))}" target="_blank" rel="noopener">WhatsApp 692 151 754</a></li><li><a href="mailto:info@universalpartner.es">info@universalpartner.es</a></li><li><a href="https://www.instagram.com/universalpartner/" target="_blank" rel="noopener">Instagram</a></li><li><a href="https://www.facebook.com/UniversalPartner" target="_blank" rel="noopener">Facebook</a></li></ul></div>
  </div>
  <div class="wrap foot-legal">
    <p>© 2026 Universal Partner, S.L.U. · Valladolid</p>
    <p><a href="https://www.universalpartner.es/content/2-aviso-legal">Aviso legal</a><a href="https://www.universalpartner.es/content/7-politica-de-privacidad-formulario-de-contacto">Privacidad</a><a href="https://www.universalpartner.es/content/6-politica-de-cookies">Cookies</a></p>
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

<script>window.UP=${JSON.stringify(DATA)};</script>
<script src="${ver('app.js')}" defer></script>
<script src="${ver('probador.js')}" defer></script>
<script src="${ver('pasarela.js')}" defer></script>
<script src="${ver('perchero.js')}" defer></script>
<script src="${ver('orbita.js')}" defer></script>
</body>
</html>
`;
fs.writeFileSync(path.join(ROOT, 'index.html'), html);
console.log('index.html', (html.length / 1024).toFixed(1), 'KB ·', P.length, 'productos ·', PERCHA.length, 'en percha ·', SALA.length, 'en el probador ·', RUNWAY.length, 'uniformes ·', ORBITA.length, 'en órbita');
