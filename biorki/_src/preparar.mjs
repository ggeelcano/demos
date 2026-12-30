// De lo bajado de biorki.com (raw/) a lo que lee el motor: precios que se ven en su web, marca, nombre limpio, tamaño, categorías cortas y «para qué piel».
import fs from 'node:fs';
import { MARCA, marcaDe, NOMBRE, limpiaNombre, FUERA } from './nombres.mjs';
const lee = f => JSON.parse(fs.readFileSync(new URL('./raw/' + f, import.meta.url), 'utf8')), pon = (f, d) => fs.writeFileSync(new URL('./' + f, import.meta.url), JSON.stringify(d));
const P = lee('productos.json'), V = lee('variaciones.json'), M = lee('marcas.json');
export const ent = s => String(s || '').replace(/&#0?38;|&amp;/g, '&').replace(/&#8211;|&#8212;|&ndash;/g, '-').replace(/&#8217;|&#180;|&rsquo;|´/g, '’').replace(/&nbsp;|&#160;/g, ' ').replace(/&#8220;|&#8221;|&ldquo;|&rdquo;/g, '"').replace(/&euro;/g, '€').replace(/&#(\d+);/g, (_, n) => String.fromCharCode(n));

// ---------- marca: la página de marca de su web manda; las que faltan, por el nombre ----------
const enMarca = new Map(); for (const [n, r] of Object.entries(M)) for (const s of r.i) { const l = enMarca.get(s) || []; l.push(n); enMarca.set(s, l); }
// ---------- precio que se ve: el rebajado cuando está en oferta ----------
const precio = p => { const n = +p.prices.regular_price, r = p.on_sale && +p.prices.sale_price ? +p.prices.sale_price : +p.prices.price; return { ahora: Math.min(r, n || r), antes: n || r }; };

// ---------- categorías: 194 en 9 familias ----------
const ARBOL = { cara: ['Cara', { 'cara-limpiar': 'Limpiadoras y desmaquillantes', 'cara-tonico': 'Tónicos y brumas', 'cara-serum': 'Sérums', 'cara-crema': 'Cremas hidratantes', 'cara-aceite': 'Aceites y bálsamos', 'cara-ojos': 'Contorno de ojos y labios', 'cara-mascarilla': 'Mascarillas y exfoliantes', 'cara-solar': 'Protección solar facial', 'cara-kits': 'Rutinas y packs' }],
  cuerpo: ['Cuerpo', { 'cuerpo-hidratar': 'Hidratantes y aceites', 'cuerpo-bano': 'Baño y ducha', 'cuerpo-desodorante': 'Desodorantes', 'cuerpo-manos': 'Manos y pies', 'cuerpo-tratar': 'Reafirmantes y antiestrías', 'cuerpo-intima': 'Higiene íntima', 'cuerpo-boca': 'Boca y dientes' }],
  maquillaje: ['Maquillaje', { 'mq-rostro': 'Bases y correctores', 'mq-color': 'Colorete, bronceador e iluminador', 'mq-ojos': 'Ojos y cejas', 'mq-labios': 'Labios', 'mq-unas': 'Uñas', 'mq-brochas': 'Brochas' }],
  cabello: ['Cabello', { 'cb-champu': 'Champú', 'cb-acond': 'Acondicionadores', 'cb-mascarilla': 'Mascarillas', 'cb-tratar': 'Aceites y tratamientos', 'cb-henna': 'Henna y tinte vegetal', 'cb-peinar': 'Peinado', 'cb-packs': 'Accesorios y packs' }],
  solares: ['Solares', { 'sol-cara': 'Cara', 'sol-cuerpo': 'Cuerpo', 'sol-ninos': 'Niños', 'sol-despues': 'Después del sol' }],
  ninos: ['Bebés y niños', { 'nn-bano': 'Baño', 'nn-cuerpo': 'Cremas y aceites', 'nn-pelo': 'Pelo y dientes', 'nn-sol': 'Sol' }],
  hombre: ['Hombre', { 'ho-cara': 'Cara', 'ho-afeitado': 'Afeitado', 'ho-cuerpo': 'Cuerpo', 'ho-pelo': 'Pelo' }],
  casa: ['Casa y bienestar', { 'ca-velas': 'Velas y mikados', 'ca-aroma': 'Aromaterapia', 'ca-perfume': 'Perfume' }],
  regalos: ['Regalos y packs', {}] };
const CATS = []; let nid = 1; for (const [s, [n, h]] of Object.entries(ARBOL)) { const pa = nid++; CATS.push({ id: pa, slug: s, name: n, parent: 0 }); for (const [hs, hn] of Object.entries(h)) CATS.push({ id: nid++, slug: hs, name: hn, parent: pa }); }
const idCat = new Map(CATS.map(c => [c.slug, c.id]));
const RAIZ = lee('categorias.json'), cid = new Map(RAIZ.map(c => [c.id, c])), madres = c => { const l = []; let x = cid.get(c); while (x) { l.push(x.slug); x = cid.get(x.parent); } return l; };
const REGLA = [[/^limpiadoras-y-desmaquillantes$/, 'cara-limpiar'], [/^(tonicos-y-brumas|agua-floral)$/, 'cara-tonico'], [/^serums-facial-natural$/, 'cara-serum'], [/^hidratacion-y-nutricion$/, 'cara-crema'], [/^aceites-y-balsamos$/, 'cara-aceite'], [/^contorno-de-ojos-y-labios$/, 'cara-ojos'], [/^mascarillas-y-exfoliantes-naturales$/, 'cara-mascarilla'], [/^(exfoliante-facial-natural)$/, 'cara-mascarilla'], [/^proteccion-solar-facial$/, 'cara-solar sol-cara'], [/^kits-facial$/, 'cara-kits'],
  [/^hidratantes-y-aceites-corporales$/, 'cuerpo-hidratar'], [/^bano-ducha$/, 'cuerpo-bano'], [/^desodorante-natural$/, 'cuerpo-desodorante'], [/^(cuidado-pies-manos-natural|cuidado-manos-natural)$/, 'cuerpo-manos'], [/^(silueta|tratamiento-corporal)$/, 'cuerpo-tratar'], [/^higiene-intima-natural$/, 'cuerpo-intima'], [/^limpieza-dental-natural$/, 'cuerpo-boca'], [/^accesorios-cuidado-corporal-natural$/, 'cuerpo-bano'],
  [/^(base-maquillaje-natural|bb-y-cc|corrector-maquillaje-natural|prebase-de-maquillaje|polvos-de-acabado)$/, 'mq-rostro'], [/^(bronceadores|colorete-natural|iluminadores-maquillaje-natural)$/, 'mq-color'], [/^(cejas|eyeliner-y-lapices|mascara-pestanas-natural|sombras-de-ojos)$/, 'mq-ojos'], [/^labios-natural$/, 'mq-labios'], [/^cuidado-unas$/, 'mq-unas'], [/^brochas-maquillaje-natural$/, 'mq-brochas'], [/^kits-de-maquillaje$/, 'maquillaje regalos'],
  [/^champu-natural$/, 'cb-champu'], [/^acondicionadores-capilares-natural$/, 'cb-acond'], [/^mascarillas-capilares-natural$/, 'cb-mascarilla'], [/^tratamiento-capilar-natural$/, 'cb-tratar'], [/^tinte-vegetal-henna$/, 'cb-henna'], [/^peinado$/, 'cb-peinar'], [/^(accesorios-cabello|sets-tratamiento-cabello)$/, 'cb-packs'],
  [/^proteccion-solar-corporal$/, 'sol-cuerpo'], [/^proteccion-solar-infantil$/, 'sol-ninos nn-sol'], [/^despues-del-sol$/, 'sol-despues'], [/^bano-bebe$/, 'nn-bano'], [/^aceite-hidratante-corporal-bebe$/, 'nn-cuerpo'], [/^cuidado-corporal-bebe$/, 'NINOS'], [/^(cuidado-cabello-infantil|higiene-bucal-infantil)$/, 'nn-pelo'],
  [/^cuidado-facial-hombre$/, 'ho-cara'], [/^afeitado-hombre$/, 'ho-afeitado'], [/^cuidado-corporal-hombre$/, 'ho-cuerpo'], [/^cuidado-cabello-hombre$/, 'ho-pelo'], [/^bienestar$/, 'BIEN']];
// los 40 que en su web solo cuelgan de «Perfume», y algún despiste
const MANO = { 29630: 'regalos', 28342: 'cara-crema', 27481: 'cara-kits regalos', 27477: 'cara-kits regalos', 27475: 'cara-kits regalos', 27473: 'cara-kits regalos', 27469: 'cara-kits regalos', 27467: 'cara-kits regalos', 26448: 'ca-aroma', 26438: 'ca-aroma', 26435: 'ca-aroma', 26020: 'mq-unas', 25834: 'cb-mascarilla', 25798: 'sol-cara cara-solar', 25502: 'cara-kits regalos', 24459: 'sol-cara cara-solar', 24419: 'cara-crema', 24417: 'cara-ojos', 24415: 'cara-crema', 24239: 'cara-crema', 23900: 'mq-unas', 23883: 'sol-cara sol-cuerpo', 23718: 'sol-cara sol-cuerpo cara-solar', 23143: 'cuerpo-hidratar', 20869: 'cara-mascarilla', 19472: 'nn-cuerpo', 19342: 'ca-aroma', 18225: 'sol-despues', 18222: 'sol-cuerpo', 11258: 'ca-perfume', 11147: 'ca-perfume', 27530: 'cara-crema', 24413: 'cara-serum', 17846: 'cara-serum', 10965: 'cara-limpiar cuerpo-bano', 10870: 'cara-ojos', 26221: 'ca-aroma', 26218: 'ca-aroma', 26215: 'ca-aroma', 23580: 'regalos', 22901: 'mq-unas' };
for (const i of [21729, 21727, 21725, 21723, 21720, 21717, 21715, 21713, 21711, 21709, 21707, 21705]) MANO[i] = 'ca-velas';

// ---------- para qué piel y qué trata, tal como lo tienen clasificado ellos ----------
const PIEL = [['Grasa', /(piel-grasa|mixta-grasa)$/], ['Mixta', /(piel-mixta|mixta-grasa|normal-mixta)$/], ['Normal', /(piel-normal|normal-mixta)$/], ['Seca', /facial.*piel-seca$/], ['Sensible', /facial.*piel-sensible$/], ['Madura', /(pielmadura|piel-madura|facial-antiedad)$/]];
const TRATA = [['Acné', /^acne$/], ['Manchas', /^manchas-faciales$/], ['Arrugas', /^(arrugas|nasolabial)$/], ['Flacidez', /^(flacidez|reafirmante|reafirmantes)$/], ['Rosácea', /rosacea/], ['Deshidratación', /^deshidratada/], ['Dermatitis', /^dermatitis-(crema|mascarilla|serum|soluciones)/], ['Bolsas y ojeras', /^bolsas-ojeras$/]];
const PELO = [['Cabello graso', /^(champu-pelo-graso|acondicionador-cabello-graso)$/], ['Cabello seco', /^(champu-pelo-seco|mascarilla-cabello-seco|acondicionador-reparador-natural|nutre-y-repara|mascarilla-reparadora-cabello)$/], ['Cabello fino', /^(champu-pelo-fino|volumen-o-fino-acondicionador-natural|volumen-en-la-raiz)$/], ['Cabello teñido', /^(champu-pelo-tenido|acondicionador-tenido-o-danado|mascarilla-cabello-tenido)$/], ['Rizos', /^(rizos-|pelo-rizado|combatir-el-fizz)/], ['Caída', /anticaida/], ['Caspa y picor', /^(champu-anticaspa|tratamiento-capilar-(descamacion|picores|eczemas-dermatitis)|psoriasis)$/]];

const OUT = [], X = {}, sinCat = [];
for (const p of P) {
  if (FUERA.has(p.id)) continue;
  const sl = new Set(p.categories.flatMap(c => madres(c.id))), c = new Set();
  for (const s of sl) for (const [r, d] of REGLA) if (r.test(s)) d.split(' ').forEach(x => c.add(x));
  if (MANO[p.id]) MANO[p.id].split(' ').forEach(x => c.add(x));
  if (c.delete('NINOS') && !['nn-bano', 'nn-cuerpo', 'nn-sol'].some(x => c.has(x))) c.add('nn-cuerpo');
  if (c.delete('BIEN') && !c.size) c.add('ca-aroma');
  const marca = marcaDe(p, enMarca.get(p.slug) || []), { n, t } = NOMBRE[p.id] || {}, L = limpiaNombre(ent(p.name), marca), nombre = n || L.n, tam = t ?? L.t;
  if (/^(pack|set|rutina|ritual|reto|tratamiento para manchas|solución|limpieza nocturna|piel (de terciopelo|exigente)|cuidado(s)? )/i.test(ent(p.name)) && !c.has('cara-kits') && !c.has('cb-packs')) c.add('regalos');
  if (!c.size) sinCat.push(p.id + ' ' + nombre + ' [' + [...sl] + ']');
  const g = precio(p), x = [], todo = [...sl].some(s => /todo-tipo-de-piel/.test(s));
  const cara = [...c].some(s => s.startsWith('cara'));
  if (cara) { for (const [k, r] of PIEL) if (todo && k !== 'Madura' || [...sl].some(s => r.test(s))) x.push(k); for (const [k, r] of TRATA) if ([...sl].some(s => r.test(s))) x.push(k); }
  for (const [k, r] of PELO) if ([...sl].some(s => r.test(s))) x.push(k);
  X[p.id] = x;
  OUT.push({ id: p.id, slug: p.slug, name: nombre, tam: tam || '', brands: [{ name: marca }], sku: '', prices: { price: String(g.ahora), regular_price: String(g.antes) }, is_in_stock: p.is_in_stock, on_sale: p.on_sale, short_description: p.short_description, description: p.description, images: p.images.slice(0, 3).map((i, k) => ({ src: `raw:p/${p.id}-${k + 1}` })), categories: [...c].map(s => ({ id: idCat.get(s), slug: s })), tags: (p.attributes || []).filter(a => /ingred|activos|aromas/i.test(a.name)).flatMap(a => a.terms.map(z => ({ name: ent(z.name) }))), nuevo: sl.has('novedades'), oport: sl.has('oportunidades') });
}
// ---------- variantes ----------
const ROT = { colores: 'Tono', 'Sombras de ojos minerales': 'Tono', 'Barras de Labios': 'Tono', Rubor: 'Tono', 'Lip-Gloss': 'Tono', 'Bronceador mineral': 'Tono', 'Correctores / Iluminadores': 'Tono', 'BB cream / Maquillaje base': 'Tono', Cabello: 'Color', Formato: 'Formato', Tamaño: 'Tamaño' };
const ERR = { Ligh: 'Light', fair: 'Fair', 'Cataño ceniza': 'Castaño ceniza', 'Indigo puro': 'Índigo puro', 'Geen Love': 'Green Love', Arodoise: 'Ardoise', 'Matcha Latter': 'Matcha Latte', silk: 'Silk', 'MI AMOR': 'Mi Amor', 'Pistacho compacto': 'Pistacho', 'Lemon Drop Compacto': 'Lemon Drop' };
const nombreVar = (a, padre) => {
  if (padre === 23580) return parseInt(a) + ' €';
  a = ERR[a] || a;
  const m = a.match(/^([\d.,]+)\s*(ml|grs?|g)\.?$/i); if (m) return m[1] + ' ' + (/ml/i.test(m[2]) ? 'ml' : 'g');
  a = a.replace(/^chb /i, '').replace(/^(labial mate|mate|sombra de ojos|delineador de ojos) /i, '').replace(/\s*#\d+$/, '').replace(/\s*\d+([.,]\d+)?\s*(ml|grs?|g)\.?(?=\s|$)/i, '').replace(/\s+mate$/i, ', mate').replace(/\s+3,5$/, '').replace(/\.$/, '').trim();
  a = a.replace(/(\d)\s*%/, '$1 %');
  return a.split(' ').map(w => w.length > 2 && w === w.toUpperCase() && !/\d/.test(w) ? w[0] + w.slice(1).toLowerCase() : w).join(' ').replace(/^./, c => c.toUpperCase());
};
const ids = new Set(OUT.map(p => p.id)), VV = {}, fotosV = [];
for (const v of V) {
  // en su web los cinco tonos del maquillaje mineral están sin nombre y solo deja elegir «In the buff»
  if (!ids.has(v.parent) || v.parent === 10577) continue; const g = precio(v); if (!g.ahora) continue;
  const a = ent(v.variation || '').replace(/^[^:]+:\s*/, '').trim(), an = ent(v.variation || '').split(':')[0].trim(), src = v.images[0]?.src, hay = fs.existsSync(new URL('./raw/p/v' + v.id, import.meta.url));
  if (src) fotosV.push([src, 'v' + v.id]);
  const rot = v.parent === 23580 ? 'Importe' : v.parent === 20497 ? 'Color' : v.parent === 10256 ? 'Aceite de laurel' : ROT[an] || an || 'Tono';
  VV[v.id] = { padre: v.parent, attrs: rot + ': ' + nombreVar(a, v.parent), precio: g.ahora / 100, normal: g.antes / 100, stock: v.is_in_stock, img: hay ? 'raw:p/v' + v.id : '', src };
}
{ const m = OUT.find(p => p.id === 10577); m.name = 'Maquillaje mineral, tono In the buff'; }
// el esmalte de tonos rojos no tiene foto propia en su web: se usa la de su primer tono
for (const p of OUT) if (!p.images.length) { const v = Object.values(VV).find(x => x.padre === p.id && x.img); if (v) p.images = [{ src: v.img }]; }
pon('productos.json', OUT); pon('variaciones.json', VV); pon('categorias.json', CATS); pon('extra.json', X); pon('raw/fotosv.json', fotosV);
if (process.argv[2] === 'ver') { console.log(OUT.map(p => `${p.id}|${p.brands[0].name}|${p.name}|${p.tam}`).join('\n')); }
console.log('productos', OUT.length, 'variantes', Object.keys(VV).length, 'sin categoría', sinCat.length, '\n' + sinCat.join('\n'));
const cu = {}; OUT.forEach(p => p.categories.forEach(c => { cu[c.slug] = (cu[c.slug] || 0) + 1; })); console.log(cu); const cx = {}; Object.values(X).flat().forEach(k => { cx[k] = (cx[k] || 0) + 1; }); console.log(cx);
