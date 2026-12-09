// Datos de la muestra de Topalín (topalin.shop, Málaga), leídos de su tienda el 9-dic-2026.
// Precios, tallas, colores y fotos: los suyos (PrestaShop, _src/productos.json y _src/fichas.json).
// Los nombres van limpios (sin códigos internos ni «**»); la edad y la marca salen aparte.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const PR = JSON.parse(fs.readFileSync(path.join(ROOT, '_src', 'productos.json'), 'utf8'));
const FI = JSON.parse(fs.readFileSync(path.join(ROOT, '_src', 'fichas.json'), 'utf8'));

// [nombre, marca, edad]
const N = {
  // probador niña
  19201: ['Jesusín Carmen', 'Tony', '1 a 24 meses'],
  19133: ['Vestido Inma con gorro', 'Tony', '1 a 36 meses'],
  19222: ['Conjunto pololo Borben', 'Calamaro', '1 a 36 meses'],
  9730: ['Vestido Rudolf con capota', '', '1 a 12 meses'],
  19443: ['Vestido Pekinés', 'Babyferr', '6 meses'],
  18865: ['Abrigo de paño marino', 'Del Sur', '12 a 48 meses'],
  18861: ['Abrigo de pelo arena', 'Del Sur', '12 a 48 meses'],
  19390: ['Capota de punto', 'Mac Ilusión', '0 a 6 meses'],
  18994: ['Lazo pinza de cuadros Arosa', 'Calamaro', 'Talla única'],
  6354: ['Gorro de trenzas con pompón', 'Visi', '1 a 12 meses'],
  19470: ['Zapatito pepito de piel', '', 'Del 16 al 19'],
  14876: ['Mercedita de charol', 'Busan', 'Del 16 al 19'],
  6353: ['Calcetín alto liso con borlas', '', 'Del 00 al 8'],
  // probador niño
  19132: ['Pelele Inma con gorro', 'Tony', '1 a 36 meses'],
  19101: ['Pelele Zarzal con gorro', 'Babidu', '1 a 12 meses'],
  18855: ['Pelele Tartán', 'Baby', '1 a 18 meses'],
  12247: ['Bombacho Lunero con cuerpo de lana', 'Nadal', '0 a 36 meses'],
  16849: ['Bombacho de punto y tela Gerbera', 'Visi', '0 a 24 meses'],
  19455: ['Conjunto bombacho Pitbull', '', '1 a 18 meses'],
  14786: ['Abrigo de paño Mouflon', 'Del Sur', '3 a 36 meses'],
  14781: ['Abrigo de paño con capota', 'Del Sur', '6 a 48 meses'],
  19399: ['Capota de punto', 'Baby', '3 a 24 meses'],
  19389: ['Capota de punto Juliana', '', '1 a 12 meses'],
  19472: ['Zapato pepito con hebilla', '', 'Del 15 al 19'],
  19466: ['Bota inglesita de piel', '', 'Del 19 al 24'],
  // novedades
  19453: ['Bombacho estampado', 'Babyferr', '1 mes'],
  19452: ['Bombacho Grifón con capota', 'Babyferr', '0 a 12 meses'],
  19451: ['Bombacho Labrador', 'Babyferr', '1 a 18 meses'],
  19448: ['Conjunto Yorkshire', 'Babyferr', '3 y 6 meses'],
  19446: ['Conjunto sudadera y pololo de volantes', 'Babyferr', '3 a 24 meses'],
  19445: ['Bombacho afelpado', 'Babyferr', '0 a 6 meses'],
  19447: ['Conjunto ranita con blusa Labrador', 'Babyferr', '1 a 36 meses'],
  19444: ['Conjunto sudadera afelpada con falda', 'Babyferr', '12 a 36 meses'],
  19456: ['Peto con blusa Copitos de nieve', 'Babyferr', '1 a 6 meses'],
  19441: ['Blusa y peto de micropana Husky', 'Babyferr', '1 y 24 meses'],
  19442: ['Bombacho de topitos con capota', 'Babyferr', '0 a 12 meses'],
  19449: ['Conjunto jesusín', 'Babyferr', '0 a 12 meses'],
  19234: ['Jesusín Lalín de tres piezas', 'Calamaro', '1 a 24 meses'],
  // flamenca
  19488: ['Vestido bata Amanecer verde menta', '', '6 a 12 años'],
  19484: ['Vestido bata Amanecer fresa', '', '6 a 12 años'],
  19482: ['Vestido bata Amanecer rojo', '', '6 a 12 años'],
  19476: ['Vestido bata Carmín verde claro', '', '6 a 12 años'],
  19479: ['Vestido bata Carmín rojo', '', '6 a 12 años'],
  19473: ['Vestido bata Carmín blanco', '', '6 a 12 años'],
  // calzado
  19471: ['Zapato pepito perforado con velcro', '', 'Del 15 al 19'],
  19468: ['Mercedita de charol con velcro', '', 'Del 19 al 25'],
  19467: ['Zapato Denver de piel', '', 'Del 19 al 24'],
  19463: ['Patucos de lana con borlas', '', 'Recién nacido'],
  12815: ['Mercedita de piel con flor', 'Giovi', '17 y 18'],
  1615: ['Zapato de antelina con suela', 'Giovi', 'Del 24 al 26'],
  7201: ['Calcetín alto con borlas', 'Deseada', 'Del 00 al 6'],
  // más vendidos
  7287: ['Calcetín alto con lacito', 'Deseada', 'Del 00 al 6'],
  14524: ['Calcetín alto con lazo', 'Deseada', 'Del 00 al 6'],
  1541: ['Calcetín largo con lazo', '', 'Del 00 al 10'],
  13459: ['Braga de algodón con volantes', 'Esther', '0 a 36 meses'],
  6535: ['Leotardo canalé', 'Carlomagno', 'RN a 14 años'],
  14540: ['Capota lisa de punto de lana', 'Paula', 'RN a 24 meses'],
  14422: ['Capota con pompón', 'Laura', '0 a 36 meses'],
  12954: ['Body cuello bebé osito', '', '1 a 24 meses'],
  7186: ['Body cuello bodoque bicolor', 'Calamaro', '12 y 36 meses'],
  14526: ['Gorro con pompón de pelo', 'Paula', 'RN a 24 meses'],
  7444: ['Rebeca corta unisex', '', '1 a 36 meses'],
  10165: ['Leotardo de hilo', 'Deseada', 'RN a 2 años'],
  // ofertas (ceremonia Lilus, colección Dulcinea)
  17818: ['Vestido bordado rosa Dulcinea', 'Lilus', '2 a 10 años'],
  17817: ['Vestido bordado agua Dulcinea', 'Lilus', '3 a 5 años'],
  17811: ['Vestido de lino con fajín Dulcinea', 'Lilus', '1, 2 y 10 años'],
  17804: ['Vestido de lino con fajín azul', 'Lilus', '6 y 8 años'],
  17799: ['Vestido de volantes azul Dulcinea', 'Lilus', '4 a 6 años'],
  17797: ['Vestido de tul bordado rosa', 'Lilus', '3 años'],
  17788: ['Vestido con flores en el talle', 'Lilus', '5 años'],
  17782: ['Vestido de encaje crudo Dulcinea', 'Lilus', '2 a 6 años'],
  // ceremonia (colección Poema)
  18677: ['Vestido de bebé manga francesa Poema', 'Lilus', '3 a 36 meses'],
  18673: ['Vestido manga francesa Poema', 'Lilus', '2 a 8 años'],
  18674: ['Vestido manga francesa Poema', 'Lilus', '10 y 12 años'],
  18675: ['Vestido manga francesa Poema', 'Lilus', '14 y 16 años'],
  18627: ['Vestido manga francesa Poema grana', 'Lilus', '12 y 14 años'],
  18624: ['Vestido sin mangas Poema grana', 'Lilus', '14 y 16 años'],
  18606: ['Vestido manga francesa Poema verde', 'Lilus', '14 y 16 años'],
  18603: ['Vestido sin mangas Poema verde', 'Lilus', '10 y 12 años'],
  18628: ['Capa Poema grana', 'Lilus', '2 a 12 años'],
  18635: ['Corona de flores Poema grana', 'Lilus', 'Talla única'],
  // hogar
  19438: ['Cojín estrella de piqué 30 × 30', '', ''],
  19429: ['Cojín Baby Angel de piqué 22 × 31', '', ''],
  19428: ['Cojín corazón de piqué 32 × 27', '', ''],
  6807: ['Pack de 2 baberos corazones', '', ''],
  6806: ['Pack de 2 baberos ondas', '', ''],
};

// sus nombres de color, en corto
const COLOR = [
  [/crudo|marfil/i, 'Crudo'], [/^\s*blanco/i, 'Blanco'], [/maquillaje|rosa palo/i, 'Rosa palo'], [/celeste/i, 'Celeste'],
  [/^\s*rosa-15|^\s*rosa\b/i, 'Rosa'], [/empolvado|menta/i, 'Verde menta'], [/azul francia/i, 'Azul Francia'], [/marino/i, 'Marino'],
  [/^\s*rojo/i, 'Rojo'], [/granate/i, 'Granate'], [/camel/i, 'Camel'], [/gris l-claro|gris.*claro/i, 'Gris claro'], [/gris/i, 'Gris'],
  [/arena|lino/i, 'Arena'], [/botella/i, 'Verde botella'], [/blue|cielo/i, 'Azul cielo'], [/piedra/i, 'Piedra'], [/mostaza/i, 'Mostaza'],
  [/teja|terracota/i, 'Teja'], [/iceberg/i, 'Azul hielo'], [/bugambil|buganvill/i, 'Buganvilla'], [/marr[oó]n/i, 'Marrón'],
  [/verde azulado|equinox/i, 'Verde azulado'], [/tinta|azul[oó]n/i, 'Azulón'], [/fuxia|fucsia/i, 'Fucsia'], [/angora/i, 'Angora'],
  [/berengena|berenjena/i, 'Berenjena'], [/lila/i, 'Lila'], [/amarillo/i, 'Amarillo'], [/negro/i, 'Negro'], [/fresa|picota/i, 'Fresa'],
  [/coral|mandarina/i, 'Coral'], [/geranio/i, 'Geranio'], [/guinda/i, 'Frambuesa'], [/turquesa/i, 'Turquesa'], [/ciruela|cardenal/i, 'Ciruela'],
  [/topo|vanisado/i, 'Topo'],
];
const color = n => { for (const [re, v] of COLOR) if (re.test(n)) return v; return n.replace(/[\d()-]+/g, ' ').trim().replace(/^./, c => c.toUpperCase()); };
// sus tallas, en corto
const talla = t => {
  t = t.replace(/\s+/g, ' ').trim();
  let m;
  if ((m = t.match(/^(\d+)m - \d+ ?años?$/))) return m[1] + ' m';
  if ((m = t.match(/^(\d+)m$/))) return m[1] + ' m';
  if ((m = t.match(/^0\/1m$/))) return '0-1 m';
  if ((m = t.match(/^T\.(\d+)$/))) return m[1];
  if ((m = t.match(/^RN (\d+)\/(\d+)m$/))) return `RN (${m[1]}-${m[2]} m)`;
  if ((m = t.match(/^(0+|\d+) ?-? ?(\d+)\/(\d+)(m|a)$/))) return `${m[1]} (${m[2]}-${m[3]} ${m[4] === 'm' ? 'm' : 'años'})`;
  if ((m = t.match(/^(\d+) ?- ?(\d+)a$/))) return `${m[1]} (${m[2]} años)`;
  if ((m = t.match(/^(\d+) ?-\d+\/\d+ ?(\d+)a$/))) return `${m[1]} (${m[2]} años)`;
  if ((m = t.match(/^Pequeña RN-01m$/i))) return 'RN-1 m';
  return t;
};
const num = s => s ? parseFloat(String(s).replace(/[^\d,]/g, '').replace(',', '.')) : null;

const P = {};
for (const [id, [nombre, marca, edad]] of Object.entries(N)) {
  const p = PR[id], f = FI[id];
  if (!p || !f) throw new Error('falta el producto ' + id);
  const precio = num(p.precio), antes = num(p.antes);
  const cols = []; for (const c of p.colores) { const n = color(c.n); if (!cols.some(x => x.n === n)) cols.push({ n, hex: c.hex || '#ccc' }); }
  const tallas = [...new Set(f.tallas.map(talla))];
  P[id] = { id: String(id), nombre, marca, edad, precio, antes: antes && antes > precio + 0.001 ? antes : null, colores: cols, tallas: tallas.length ? tallas : ['Única'], ref: p.ref || '', link: p.link, fotos: f.imgs.length ? f.imgs : [p.img] };
}

// secciones de la tienda
const LISTAS = {
  novedades: [19453, 19452, 19447, 19446, 19451, 19448, 19444, 19456, 19445, 19441, 19442, 19449],
  nina: [19201, 19133, 19222, 9730, 19443, 19234, 19446, 19444, 19447, 18861, 18865, 13459],
  nino: [19132, 19101, 18855, 12247, 16849, 19455, 19451, 19441, 19452, 14786, 14781, 7444],
  ceremonia: [18677, 18673, 18674, 18675, 18627, 18624, 18606, 18603, 18628, 18635],
  flamenca: [19488, 19484, 19482, 19476, 19479, 19473],
  calzado: [19470, 19472, 19471, 14876, 19468, 19467, 19466, 12815, 1615, 19463, 7201, 6353, 7287, 14524, 1541, 6535, 10165],
  capotas: [19390, 19389, 19399, 14540, 14422, 6354, 14526, 18994],
  basicos: [12954, 7186, 13459, 7444, 6535, 10165, 1541, 7287],
  hogar: [19438, 19429, 19428, 6807, 6806],
  ofertas: [17818, 17817, 17811, 17804, 17799, 17797, 17788, 17782],
  vendidos: [7201, 7287, 14524, 13459, 6535, 14540, 14422, 12954, 7186, 14526, 7444, 10165],
};

// ---------- probador «Vístelo» ----------
// capas: img/pr/<niño>-<zona>-<id>.webp ; los calcetines de niña usan la capa del niño (mismas piernas)
const PROBADOR = {
  nina: {
    ropa: [19201, 19133, 19222, 9730, 19443],
    abrigo: [18865, 18861],
    cabeza: [19390, 18994, 6354],
    pies: [19470, 14876, 6353],
    capa: { 6353: 'nino-p-6353' },
    looks: [['Domingo', { ropa: 19222, cabeza: 19390, pies: 19470 }], ['Navidad', { ropa: 9730, cabeza: 6354, pies: 14876 }], ['Paseo de invierno', { ropa: 19443, abrigo: 18861, cabeza: 18994, pies: 6353 }]],
  },
  nino: {
    ropa: [19101, 19132, 18855, 12247, 16849, 19455],
    abrigo: [14781, 14786],
    cabeza: [19389, 19399, 6354],
    pies: [19472, 19466, 6353],
    capa: {},
    looks: [['Domingo', { ropa: 19101, cabeza: 19389, pies: 19466 }], ['Navidad', { ropa: 12247, cabeza: 6354, pies: 19472 }], ['Paseo de invierno', { ropa: 19455, abrigo: 14781, cabeza: 19399, pies: 6353 }]],
  },
};

module.exports = { ROOT, P, LISTAS, PROBADOR, num };
