// Baja páginas de universalpartner.es (solo lectura, GET de páginas públicas)
import fs from 'node:fs';
const UA = { 'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36', 'accept-language': 'es-ES,es' };
const pags = {
  personalizacion: 'https://www.universalpartner.es/content/9-personalizamos-tu-ropa-de-trabajo',
  contacto: 'https://www.universalpartner.es/contactenos',
  sanidad: 'https://www.universalpartner.es/353-sanidad-y-estetica?resultsPerPage=48',
  ensenanza: 'https://www.universalpartner.es/354-ensenanza?resultsPerPage=48',
  hosteleria: 'https://www.universalpartner.es/351-hosteleria?resultsPerPage=48',
  industria: 'https://www.universalpartner.es/350-industria?resultsPerPage=48',
  epi: 'https://www.universalpartner.es/355-epi?resultsPerPage=48',
  calzado: 'https://www.universalpartner.es/492-calzado?resultsPerPage=48',
  chaquetacocina: 'https://www.universalpartner.es/580-chaqueta-cocina?resultsPerPage=48',
  casaca: 'https://www.universalpartner.es/583-casaca?resultsPerPage=48',
  babi: 'https://www.universalpartner.es/479-babi?resultsPerPage=48',
  altavis: 'https://www.universalpartner.es/352-alta-visibilidad?resultsPerPage=48',
  polo: 'https://www.universalpartner.es/384-polo?resultsPerPage=48',
  delantal: 'https://www.universalpartner.es/378-delantal?resultsPerPage=48',
  pantalonsan: 'https://www.universalpartner.es/584-pantalon?resultsPerPage=48',
  camiseta: 'https://www.universalpartner.es/644-camiseta?resultsPerPage=48',
  ofertas: 'https://www.universalpartner.es/productos-rebajados?resultsPerPage=48',
  softshell: 'https://www.universalpartner.es/404-softshell?resultsPerPage=48',
  pantalonind: 'https://www.universalpartner.es/401-pantalon?resultsPerPage=48',
};
fs.mkdirSync('_src/pag', { recursive: true });
for (const [k, u] of Object.entries(pags)) {
  try { const r = await fetch(u, { headers: UA }); const t = await r.text(); fs.writeFileSync(`_src/pag/${k}.html`, t); console.log(k, r.status, t.length); }
  catch (e) { console.log(k, 'ERR', e.message); }
  await new Promise(r => setTimeout(r, 600));
}
