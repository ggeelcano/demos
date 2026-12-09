// Datos de la muestra de Ropa Laboral Online (P&B Uniformes), leídos de ropalaboralonline.com el 9-dic-2026:
// productos (precio, tallas, colores y fotos de cada ficha), selección para la tienda, el probador «de la cabeza a los pies»,
// el perchero, la pasarela y la órbita. Lo usan build.js (página) y fotos.js (qué fotos pasar a WebP).
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const CATW = JSON.parse(fs.readFileSync(path.join(ROOT, '_src', 'catalogo.json'), 'utf8'));
const WEB = Object.fromEntries(CATW.map(p => [p.id, p]));

// ---------- colores: su web solo da el código de color; se le pone nombre ----------
const NOMBRES = [['#ffffff', 'Blanco'], ['#000000', 'Negro'], ['#b1b1b1', 'Gris claro'], ['#777777', 'Gris'], ['#555555', 'Gris'], ['#444b45', 'Gris oscuro'], ['#4d646b', 'Gris azulado'],
  ['#ffff01', 'Amarillo'], ['#ffee05', 'Amarillo'], ['#fcf707', 'Amarillo flúor'], ['#f2ff00', 'Amarillo flúor'], ['#fff700', 'Amarillo flúor'], ['#deff05', 'Amarillo flúor'],
  ['#ff7801', 'Naranja'], ['#ff8000', 'Naranja flúor'], ['#ff0000', 'Rojo'], ['#fc0a0a', 'Rojo'], ['#ac0000', 'Granate'], ['#8a1c1c', 'Granate'], ['#ff0050', 'Fucsia'], ['#fdb5cc', 'Rosa'],
  ['#b2d4e7', 'Celeste'], ['#61afd6', 'Azul cielo'], ['#00abff', 'Turquesa'], ['#648df2', 'Azul claro'], ['#438ccd', 'Azul'], ['#2200ff', 'Azul royal'], ['#1500ff', 'Azul royal'],
  ['#0b0b61', 'Azul marino'], ['#050031', 'Azul marino'], ['#040043', 'Azul marino'], ['#6a8ba7', 'Azul grisáceo'], ['#6294a8', 'Azul petróleo'], ['#a65ba8', 'Malva'], ['#4c006f', 'Morado'],
  ['#b6ff56', 'Verde lima'], ['#83c927', 'Verde pistacho'], ['#4af234', 'Verde'], ['#3fc12e', 'Verde'], ['#3dc62b', 'Verde'], ['#229936', 'Verde'], ['#4ea61e', 'Verde'], ['#499453', 'Verde'], ['#259e35', 'Verde'],
  ['#416650', 'Verde kaki'], ['#003205', 'Verde botella'], ['#132810', 'Verde botella'], ['#777138', 'Verde oliva'], ['#bdb26b', 'Beige'], ['#915927', 'Marrón']];
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const nombreDe = hex => {
  const h = hex.toLowerCase(), ex = NOMBRES.find(([x]) => x === h); if (ex) return ex[1];
  const c = rgb(h); let mejor = null, d = 1e9;
  for (const [x, n] of NOMBRES) { const k = rgb(x), e = (c[0] - k[0]) ** 2 + (c[1] - k[1]) ** 2 + (c[2] - k[2]) ** 2; if (e < d) { d = e; mejor = n; } }
  return mejor;
};
const segundo = n => n === 'Azul marino' ? 'marino' : n.toLowerCase();
const coloresDe = id => {
  const out = [], vistos = new Set();
  for (const [, a, b] of WEB[id].colors) {
    const n = b ? `${nombreDe(a)} y ${segundo(nombreDe(b))}` : nombreDe(a);
    if (vistos.has(n)) continue; vistos.add(n); out.push({ n, hex: a.toLowerCase(), hex2: b ? b.toLowerCase() : null });
  }
  return out;
};

// ---------- tallas en orden ----------
const ORD = ['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL', '4XL', '5XL'];
const tallasDe = id => {
  const t = [...new Set(WEB[id].tallas.map(x => x === '2XL' ? 'XXL' : x))];
  if (!t.length || t.includes('Única')) return ['Única'];
  if (t.every(x => /^\d+$/.test(x))) return t.filter(x => +x >= 30).sort((a, b) => +a - +b);
  return t.filter(x => ORD.includes(x)).sort((a, b) => ORD.indexOf(a) - ORD.indexOf(b));
};
const precioDe = id => { const p = WEB[id].prices; return +p[p.length - 1].replace('.', '').replace(',', '.'); };
const refDe = id => (WEB[id].name.match(/^(\d+)/) || [, id])[1];

// ---------- selección de su tienda (nombres puestos en minúscula normal) ----------
// pestañas: top (sus «Productos destacados») ind av hos san cal
const P = [], PID = {};
const pr = (id, nombre, tabs, extra = {}) => {
  id = String(id); if (!WEB[id]) throw new Error('no está en su web: ' + id);
  if (PID[id]) { PID[id].tabs += ' ' + tabs; return PID[id]; }
  const p = { id, nombre, ref: refDe(id), precio: precioDe(id), tabs, tallas: tallasDe(id), colores: coloresDe(id), nfotos: Math.min(3, WEB[id].srcs.length), logo: !/cal|san-epi/.test(tabs), ...extra };
  P.push(p); PID[id] = p; return p;
};
// Sus destacados de la portada, en su orden
pr(284, 'Pantalón alta visibilidad bicolor', 'top av'); pr(431, 'Chaleco alta visibilidad multibolsillos', 'top av'); pr(293, 'Camiseta manga corta alta visibilidad', 'top av');
pr(425, 'Zapato de seguridad S3S Ro Kercus', 'top cal', { logo: false }); pr(216, 'Polo manga corta bicolor', 'top ind'); pr(203, 'Bermudas con banda reflectante', 'top ind');
pr(420, 'Zapato de seguridad S3S TB Indra', 'top cal', { logo: false }); pr(207, 'Camiseta técnica bicolor', 'top ind'); pr(202, 'Bermudas lisas', 'top ind');
pr(215, 'Polo manga corta con vivos', 'top ind hos'); pr(422, 'Zapato de seguridad S3S Ro Ceryson', 'top cal', { logo: false }); pr(362, 'Camisola manga corta con automáticos', 'top san');
pr(433, 'Camisola manga corta microfibra', 'top san'); pr(424, 'Zapato sanitario Ro Baylor', 'top cal', { logo: false });
// Industria, taller y construcción
pr(205, 'Pantalón multibolsillos', 'ind'); pr(191, 'Pantalón multibolsillos de sarga', 'ind'); pr(400, 'Pantalón multibolsillos bicolor', 'ind'); pr(201, 'Pantalón bicolor multibolsillos', 'ind');
pr(194, 'Pantalón con dos bandas reflectantes', 'ind'); pr(195, 'Pantalón acolchado', 'ind'); pr(204, 'Bermudas bicolor', 'ind');
pr(208, 'Camiseta manga corta cuello redondo', 'ind hos'); pr(206, 'Camiseta técnica manga corta', 'ind'); pr(213, 'Polo manga corta liso', 'ind hos'); pr(217, 'Polo manga larga liso', 'ind');
pr(227, 'Camisa manga corta', 'ind'); pr(262, 'Sudadera con capucha', 'ind'); pr(264, 'Sudadera con capucha y cremallera', 'ind'); pr(270, 'Jersey grueso con media cremallera', 'ind');
pr(314, 'Softshell dos capas', 'ind'); pr(316, 'Softshell tres capas', 'ind'); pr(318, 'Chaleco softshell dos capas', 'ind'); pr(272, 'Chaleco multibolsillos', 'ind'); pr(273, 'Chaleco multibolsillos acolchado', 'ind');
pr(231, 'Cazadora con cremallera', 'ind'); pr(311, 'Parca con cremallera rip stop', 'ind'); pr(310, 'Parca con mangas desmontables', 'ind'); pr(238, 'Mono con cremallera', 'ind'); pr(234, 'Bata larga de caballero', 'ind');
pr(247, 'Pantalón ignífugo y antiestático', 'ind'); pr(254, 'Mono ignífugo y antiestático', 'ind');
// Alta visibilidad
pr(297, 'Polo bicolor alta visibilidad', 'av'); pr(298, 'Polo manga corta alta visibilidad', 'av'); pr(299, 'Polo combinado alta visibilidad', 'av'); pr(390, 'Polo manga larga alta visibilidad bicolor', 'av');
pr(294, 'Camiseta alta visibilidad bicolor', 'av'); pr(341, 'Camiseta con dos bandas', 'av'); pr(283, 'Pantalón alta visibilidad bicolor multibolsillos', 'av'); pr(287, 'Pantalón alta visibilidad multibolsillos', 'av');
pr(289, 'Pantalón alta visibilidad acolchado', 'av'); pr(300, 'Chaqueta polar bicolor alta visibilidad', 'av'); pr(301, 'Polar alta visibilidad', 'av'); pr(304, 'Sudadera alta visibilidad', 'av');
pr(305, 'Chaqueta softshell alta visibilidad', 'av'); pr(308, 'Chaleco acolchado alta visibilidad', 'av'); pr(320, 'Parca corta alta visibilidad', 'av'); pr(319, 'Parca alta visibilidad oxford', 'av');
pr(322, 'Parca alta visibilidad 4 en 1', 'av'); pr(325, 'Mono alta visibilidad bicolor', 'av');
// Hostelería, restauración y recepción
pr(349, 'Chaqueta de cocinero', 'hos'); pr(346, 'Chaqueta de cocinera', 'hos'); pr(343, 'Chaqueta de cocinero manga larga', 'hos'); pr(345, 'Chaqueta de cocina de cuadros', 'hos');
pr(351, 'Chaqueta de cocinera denim', 'hos'); pr(354, 'Pantalón de cocina unisex', 'hos'); pr(355, 'Pantalón de cocina con goma', 'hos'); pr(336, 'Camisa de señora cuello mao', 'hos');
pr(222, 'Camisa manga larga oxford', 'hos'); pr(226, 'Camisa stretch de mujer manga 3/4', 'hos'); pr(265, 'Jersey cuello de pico', 'hos'); pr(363, 'Americana de caballero', 'hos', { logo: false });
// Salud y limpieza
pr(357, 'Camisola manga corta', 'san'); pr(356, 'Camisola manga corta blanca', 'san'); pr(359, 'Camisola manga larga', 'san'); pr(361, 'Conjunto pijama', 'san'); pr(353, 'Pantalón pijama unisex', 'san');
pr(392, 'Pantalla facial PET', 'san', { logo: false }); pr(381, 'Mascarilla de algodón reutilizable · 5 uds.', 'san', { logo: false });
// Calzado de seguridad
pr(421, 'Bota de seguridad S3S TB Mitra', 'cal', { logo: false }); pr(426, 'Bota de seguridad S3S Ro Giskan', 'cal', { logo: false }); pr(423, 'Zapato de seguridad S3S Ro Ulmus', 'cal', { logo: false });
pr(428, 'Zapato sanitario Ro Pearl', 'cal', { logo: false }); pr(429, 'Zapato sanitario Ro Opal', 'cal', { logo: false }); pr(430, 'Zapato sanitario Ro Basalt', 'cal', { logo: false });
pr(384, 'Zueco antibacteriano Eva', 'cal', { logo: false }); pr(383, 'Zueco antibacteriano O2-S', 'cal', { logo: false }); pr(386, 'Zapato antibacteriano Milán SCL', 'cal', { logo: false });
const TABS = [['top', 'Destacados'], ['ind', 'Industria y taller'], ['av', 'Alta visibilidad'], ['hos', 'Hostelería'], ['san', 'Salud y limpieza'], ['cal', 'Calzado de seguridad']];

// ---------- PROBADOR «de la cabeza a los pies»: zonas con lo que venden (no venden cascos, gafas, tapones, guantes ni arneses) ----------
// pin = dónde va el punto sobre el modelo (% del ancho y del alto de la foto)
const ZONAS = [
  { k: 'cara', n: 'Cara', d: 'Protección facial', pin: [57, 9.5], lado: 'i', subs: [] },
  { k: 'arriba', n: 'Parte de arriba', d: 'Camisetas, polos y camisas', pin: [50, 27], lado: 'd', subs: [['cam', 'Camisetas'], ['pol', 'Polos'], ['cas', 'Camisas y camisolas'], ['coc', 'Cocina']] },
  { k: 'abrigo', n: 'Abrigo', d: 'Sudaderas, polares y chalecos', pin: [33, 33], lado: 'i', subs: [['sud', 'Sudaderas y polares'], ['cha', 'Chalecos'], ['par', 'Chaquetas y parcas']] },
  { k: 'piernas', n: 'Piernas', d: 'Pantalones y bermudas', pin: [42, 64], lado: 'd', subs: [['pan', 'Pantalones'], ['ber', 'Bermudas']] },
  { k: 'pies', n: 'Pies', d: 'Calzado de seguridad', pin: [40.5, 95.5], lado: 'i', subs: [['zap', 'Zapatos'], ['bot', 'Botas'], ['san', 'Sanitario y zuecos']] },
];
// [pid, foto del modelo con esa prenda (null = la prenda no cambia la foto), color de la foto, subfiltro]
const EQ = {
  cara: [[392, 'pantalla', 'Azul grisáceo', ''], [381, null, 'Blanco', '']],
  arriba: [[297, 'polo-av', 'Verde y amarillo flúor', 'pol'], [293, 'camiseta-av', 'Naranja flúor y marino', 'cam'], [208, 'camiseta-royal', 'Azul royal', 'cam'], [213, 'polo-marino', 'Azul marino', 'pol'],
    [216, 'polo-bicolor', 'Gris claro', 'pol'], [227, 'camisa', 'Azul marino', 'cas'], [357, 'camisola', 'Turquesa', 'cas'], [349, 'cocina', 'Blanco', 'coc']],
  abrigo: [[300, 'polar-av', 'Verde y amarillo flúor', 'sud'], [262, 'sudadera', 'Azul marino', 'sud'], [314, 'softshell', 'Negro', 'par'], [320, 'parka-av', 'Naranja y marino', 'par'],
    [231, 'cazadora', 'Azul royal', 'par'], [431, 'chaleco-av', 'Naranja flúor y marino', 'cha'], [308, 'chaleco-acolchado', 'Verde y amarillo flúor', 'cha'], [318, 'chaleco-negro', 'Negro', 'cha']],
  piernas: [[284, 'pantalon-av', 'Azul marino', 'pan'], [205, 'pantalon-marino', 'Celeste', 'pan'], [400, 'pantalon-bicolor', 'Azul marino', 'pan'], [194, 'pantalon-bandas', 'Gris oscuro', 'pan'],
    [354, 'pantalon-cocina', 'Negro', 'pan'], [353, 'pantalon-blanco', 'Blanco', 'pan'], [202, null, 'Negro', 'ber']],
  pies: [[421, null, 'Gris', 'bot'], [426, null, null, 'bot'], [420, null, 'Gris', 'zap'], [425, null, null, 'zap'], [422, null, null, 'zap'], [424, null, null, 'san'], [428, null, null, 'san'], [384, null, 'Negro', 'san']],
};
// equipos tipo para empezar
const TIPOS = [
  ['Obra', { arriba: 297, abrigo: 300, piernas: 284, pies: 421 }],
  ['Taller', { arriba: 216, abrigo: 314, piernas: 400, pies: 420 }],
  ['Almacén', { arriba: 208, abrigo: 431, piernas: 205, pies: 425 }],
  ['Cocina', { arriba: 349, piernas: 354, pies: 384 }],
  ['Limpieza', { cara: 392, arriba: 357, piernas: 353, pies: 424 }],
];

// ---------- perchero de portada (prendas en percha generadas con IA a partir de las suyas) ----------
const c = (pid, n, pz) => ({ pid: String(pid), n, pz, logo: false, pcol: n });
const PERCHA = [
  { n: 'Polo bicolor alta visibilidad', cat: 'Alta visibilidad', desc: 'Cintas reflectantes en torso, cuello y bajo de la manga de canalé. Once combinaciones de color.', colores: [c(297, 'Verde y amarillo flúor', 'pz-polo-av')] },
  { n: 'Chaqueta polar bicolor', cat: 'Alta visibilidad', desc: 'Forro polar con cremallera entera y bandas reflectantes en cuerpo y mangas.', colores: [c(300, 'Verde y amarillo flúor', 'pz-polar-av')] },
  { n: 'Chaqueta de cocinero', cat: 'Hostelería', desc: 'Cruzada, de manga corta y cuello mao.', colores: [c(349, 'Blanco', 'pz-cocina')] },
  { n: 'Camisola manga corta', cat: 'Salud y limpieza', desc: 'Cuello de pico y bolsillo en el pecho. En trece colores.', colores: [c(357, 'Turquesa', 'pz-camisola')] },
  { n: 'Polo manga corta bicolor', cat: 'Industria y taller', desc: 'Punto piqué, base en colores neutros con bandas anchas en los laterales.', colores: [c(216, 'Gris claro', 'pz-polo-bicolor')] },
  { n: 'Chaleco acolchado alta visibilidad', cat: 'Alta visibilidad', desc: 'Oxford acolchado, cuello alto y bandas reflectantes.', colores: [c(308, 'Verde y amarillo flúor', 'pz-chaleco-acolchado')] },
  { n: 'Cazadora con cremallera', cat: 'Industria y taller', desc: 'Cuello camisero y dos bolsillos en el pecho. En once colores.', colores: [c(231, 'Azul royal', 'pz-cazadora')] },
  { n: 'Parca corta alta visibilidad', cat: 'Alta visibilidad', desc: 'Impermeable, con mangas desmontables y bandas reflectantes.', colores: [c(320, 'Naranja y marino', 'pz-parka-av')] },
];

// ---------- pasarela: uniformes por sector (personas generadas con IA con SUS prendas) ----------
const pz = (pid, cat, corto, pin) => ({ pid: String(pid), pz: 'p-' + pid + '-a', foto: 1, cat, nombre: PID[pid].nombre, corto, precio: PID[pid].precio, pin });
const RUNWAY = [
  { t: 'Obra', img: 'pa-1-obra', alt: 'Operario con polo de alta visibilidad, pantalón con banda naranja y botas de seguridad', piezas: [pz(297, 'Alta visibilidad', 'Polo A. V.', [50, 24]), pz(284, 'Alta visibilidad', 'Pantalón A. V.', [45, 62]), pz(421, 'Calzado', 'Bota Mitra', [42, 96])] },
  { t: 'Cocina', img: 'pa-2-cocina', alt: 'Cocinera con chaqueta blanca, pantalón de pata de gallo y zuecos', piezas: [pz(349, 'Hostelería', 'Chaqueta de cocinero', [50, 24]), pz(354, 'Hostelería', 'Pantalón de cocina', [46, 62]), pz(384, 'Calzado', 'Zueco Eva', [42, 96])] },
  { t: 'Limpieza', img: 'pa-3-limpieza', alt: 'Trabajadora con camisola turquesa, pantalón blanco y zapatos blancos', piezas: [pz(357, 'Salud y limpieza', 'Camisola', [52, 24]), pz(424, 'Calzado', 'Zapato Baylor', [42, 96])] },
  { t: 'Taller', img: 'pa-4-taller', alt: 'Mecánico con polo gris y rojo, pantalón bicolor y zapatos de seguridad', piezas: [pz(216, 'Industria y taller', 'Polo bicolor', [50, 22]), pz(400, 'Industria y taller', 'Pantalón bicolor', [45, 62]), pz(420, 'Calzado', 'Zapato Indra', [42, 96])] },
  { t: 'Almacén', img: 'pa-5-almacen', alt: 'Mozo de almacén con chaleco de alta visibilidad, pantalón multibolsillos y zapatos de seguridad', piezas: [pz(431, 'Alta visibilidad', 'Chaleco A. V.', [50, 28]), pz(205, 'Industria y taller', 'Pantalón multibolsillos', [45, 62]), pz(425, 'Calzado', 'Zapato Kercus', [42, 96])] },
];

// ---------- órbita: calzado de seguridad (recortado de sus fotos) ----------
const ORBITA_IDS = [421, 426, 425, 420, 422, 423];

// ---------- sectores (sus fotos) ----------
const SECT = [
  ['ind', 'sec-ind', 'Industria, taller y construcción', 'Pantalones, polos, sudaderas, softshells, parcas y monos.', 273],
  ['av', 'sec-av', 'Alta visibilidad', 'Prendas certificadas con bandas reflectantes.', 302],
  ['hos', 'sec-hos', 'Hostelería, restauración y recepción', 'Chaquetas de cocina, camisas, pantalones y trajes.', 345],
  ['san', 'sec-san', 'Salud y limpieza', 'Camisolas, pijamas y protección facial.', 392],
  ['cal', 'sec-cal', 'Calzado de seguridad', 'Zapatos y botas S3S, zapatos sanitarios y zuecos.', 430],
];

module.exports = { ROOT, WEB, P, PID, TABS, ZONAS, EQ, TIPOS, PERCHA, RUNWAY, ORBITA_IDS, SECT, nombreDe };
