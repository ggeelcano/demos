// Datos y cuentas comunes a la tienda y a la trastienda.
import { CAJAS, PROD } from './datos.js';
export { CAJAS, PROD };
export const TODO = new Map([...CAJAS, ...PROD].map(p => [p.id, p]));
export const eur = n => n.toFixed(2).replace('.', ',') + ' €';
export const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const llano = t => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’']/g, ' ');
export const paso = p => p.u === 'kg' ? .5 : 1;
export const cant = (p, q) => p.u === 'kg' ? String(q).replace('.', ',') + ' kg' : String(q).replace('.', ',');
export const foto = p => 'img/p/' + p.i;

/* ---------- reparto (precios y pueblos de su página «Dónde repartimos») ---------- */
export const ZONAS = [
  { n: 'Valencia ciudad y l\'Horta Sud', e: 5, l: ['Valencia', 'Alfafar', 'Sedaví', 'Benetússer', 'Paiporta', 'Catarroja', 'Albal', 'Silla', 'Alcàsser', 'Forn d\'Alcedo', 'Castellar', 'Oliveral', 'Pinedo', 'El Saler', 'Massanassa', 'La Torre', 'Ruzafa', 'Benimaclet', 'Patraix', 'El Cabanyal', 'Campanar'] },
  { n: 'Segunda corona', e: 6, l: ['Manises', 'Alaquàs', 'Aldaia', 'Xirivella', 'Paterna', 'La Canyada', 'Alboraia', 'Massalfassar', 'Burjassot', 'Godella', 'Rocafort', 'Torrent', 'San Antonio de Benagéber', 'L\'Eliana'] },
  { n: 'provincia de Valencia', e: 5.2, mrw: 1, l: ['Sagunto', 'Gandia', 'Alzira', 'Xàtiva', 'Sueca', 'Cullera', 'Ontinyent', 'Llíria', 'Requena', 'Bétera', 'Carcaixent', 'Oliva', 'Utiel', 'Buñol'] },
  { n: 'Castellón y Alicante', e: 6.5, mrw: 1, l: ['Castellón', 'Alicante', 'Elche', 'Benidorm', 'Alcoi', 'Dénia', 'Vila-real', 'Vinaròs', 'Orihuela', 'Benicàssim'] },
  { n: 'resto de la península', e: 7.8, mrw: 1, l: ['Madrid', 'Barcelona', 'Zaragoza', 'Murcia', 'Sevilla', 'Bilbao', 'Málaga', 'Albacete', 'Teruel', 'Cuenca', 'Tarragona', 'Granada', 'Cartagena'] },
];
const alias = { alcacer: 1, alaquas: 1, torrente: 2, alboraya: 2, cabanal: 1, cabanyal: 1, 'la canada': 2, 'la eliana': 2, leliana: 2, russafa: 1, benetuser: 1 };
export function zonaDe(txt) {
  const q = llano(txt).trim(); if (!q) return null;
  let mejor = null; for (const z of ZONAS) for (const l of z.l) { const a = llano(l); if (q === a) return { z, l }; if (new RegExp('(^|[^a-z])' + a.replace(/[^a-z ]/g, '.') + '([^a-z]|$)').test(q) && (!mejor || l.length > mejor.l.length)) mejor = { z, l }; }
  if (!mejor) for (const k in alias) if (q.includes(k)) { mejor = { z: ZONAS[alias[k] - 1], l: txt.trim() }; break; }
  return mejor;
}
export const PUNTOS = [
  ['Mastika l\'Horta', 'Camí del Brosquil 2D, Castellar-Oliveral', '13:00 a 19:30'], ['Herboristeria Russafa', 'C/ de Russafa 34, Ruzafa', '16:30 a 20:00'], ['Les Herbetes', 'C/ Martí Grajales 9, El Cabanyal', '17:00 a 20:00'],
  ['Tila&Menta', 'C/ Dolores Marqués 5, Benimaclet', '17:00 a 20:00'], ['Asociación de vecinos de Patraix', 'Plaça de Patraix 13', '18:00 a 20:30'], ['Herboristeria Avet Natural', 'C/ Valencia 11, Sedaví', '17:00 a 20:30']];
/* Hay que pedir antes de la medianoche de dos días antes («el miércoles, hasta el lunes a las 12 de la noche»). */
const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'], MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
export function proximos(n = 4, recogida = false, hoy = new Date()) { const r = []; for (let k = 2; r.length < n && k < 40; k++) { const d = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() + k), w = d.getDay(); if (recogida ? w === 3 : w >= 2 && w <= 5) r.push({ d, t: `${DIAS[w]} ${d.getDate()} de ${MES[d.getMonth()]}`, c: `${DIAS[w]} ${d.getDate()}` }); } return r; }
