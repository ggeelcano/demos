const fs=require('fs');let s=fs.readFileSync('tienda.mjs','utf8');
s=s.replace("const corto = p => {\n",`// los que en su web están a medias o en mayúsculas, con lo que dice su propia ficha
const CD = { 25762: 'Nutre, hidrata y reafirma, con efecto lifting. La piel queda más suave y tersa. Se aplica en rostro y cuello por la mañana y por la noche, y vale para todo tipo de piel.', 10318: 'Sérum balsámico y tónico que limpia, nutre, relaja y oxigena la piel en un solo paso. También ayuda a reducir las ojeras por su efecto drenante.', 27469: 'Lleva el hialurónico de día, de 30 ml, y el contorno de ojos, de 15 ml.', 27486: 'Aceite labial, mini rubor e iluminador en barra.', 27025: 'Rubor, contorno, iluminador y bronceador, 4 x 4,5 g.', 27501: 'Energy boost. Diseñada para las pieles fatigadas o con falta de vitalidad.', 27511: 'Indicada para la piel mixta y grasa.', 27504: 'Indicada para la piel madura o seca.', 25235: 'Un nuevo pasatiempo para la hora del baño.' };
const VACIAS = new Set('de la el los las con para y a en e o del un una ml gr g l set pack crema facial nº n chb huy piel dia noche'.split(' '));
const original = new Map(lee('./raw/productos.json').map(p => [p.id, p.name]));
const soloNombre = (t, p) => { const n = new Set(llano(ent(original.get(p.id)) + ' ' + p.name + ' ' + (p.brands[0]?.name || '')).split(' ')); return llano(t).split(' ').every(w => n.has(w) || VACIAS.has(w) || /^\\d+$/.test(w) || [...n].some(x => x.length > 4 && w.length > 4 && x.slice(0, 5) === w.slice(0, 5))); };
const corto = p => { if (CD[p.id]) return CD[p.id]; const t = corto0(p); if (!t || soloNombre(t, p)) return ''; const m = t.replace(/[^A-Za-zÁ-ú]/g, ''); return m && m.replace(/[^A-ZÁÉÍÓÚÑ]/g, '').length > m.length * .6 ? t[0] + t.slice(1).toLowerCase() : t; };
const corto0 = p => {
`);
s=s.replace("k++; if (k === 1 && l.length < 90 && !/[.!]\\s*$/.test(plano(t))) return '';","k++; if (k <= 2 && l.length < 110 && soloNombre(t, p)) return '';");
s=s.replace("f.cd = corto(p);","f.cd = corto(p) || undefined;");fs.writeFileSync('tienda.mjs',s);
