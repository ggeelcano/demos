import fs from 'node:fs';
// Nombres limpios: fuera la marca, el tamaño, las mayúsculas y los prefijos. Lo que la regla no arregla, a mano en NOMBRE.
export const MARCA = { 'Huygens París': 'Huygens', 'Dulkamara Bamboo': 'Dulkamara Bamboo', 'Dr. Konopka´s': 'Dr. Konopka’s', 'D´shila': 'D’Shila', 'Laboratories de Biarritz': 'Laboratoires de Biarritz', 'L´odaïtès Apothicaire des sens': 'L’Odaïtès', 'Phytorelax Desodorante': 'Phytorelax', 'Royal Caviar By Natura Siberica': 'Natura Siberica', 'Pettit Jolie': 'Petit & Jolie', 'Puro Bio': 'PuroBio', 'Dr. Bronners': 'Dr. Bronner’s', 'Bema Solar Tea': 'Bema', 'Joik Organic Beauty': 'Joik Organic' };
// 29973 es el regalo de los pedidos de más de 120 €; 26384 y 29259 están en su web sin foto (la primera, también sin precio)
export const FUERA = new Set([29973, 26384, 29259]);
const FIJA = { 27908: '', 27800: 'Mama Pharmelia', 27531: 'Bioearth', 23580: 'Biorki', 22468: '', 22465: '', 20497: '', 20130: 'Zanabili', 11258: 'Babies and Bubbles', 25502: 'Lab Biome', 27257: 'Organic Shop', 16169: 'Natura Siberica', 10965: 'Natura Siberica', 10870: 'Natura Siberica', 27446: 'Dulkamara Bamboo', 19342: '' };
export const marcaDe = (p, l) => FIJA[p.id] ?? (l.includes('Little Siberica') ? 'Little Siberica' : MARCA[l[0]] || l[0] || '');
const QUITA = [/\bdulkamara( bamboo)?\b/gi, /\bhuygens\b/gi, /^huy /i, /\b(de |jane a$)?m[uü]nnah\b/gi, /\bnatura siberica\b/gi, /\blittle siberica\b/gi, /\broyal caviar\b/gi, /\bhenna morena\b(?=\s*(,|$))/gi, /\byipo?s?ophilia\b/gi, /\bkaricia\b/gi, /\besse( plus)?( skincare)?\b/gi, /\bkure bazaar\b/gi, /\blily lolo\b\.?/gi, /\bnoah\b/gi, /\bwoo?n?den spoon\b/gi, /\bbema( bio body)?\b/gi, /\bsolar ?tea\b/gi, /\bbioearth\b/gi, /\bcerabella\b/gi, /\buvas frescas\b/gi, /\bjane apothecary\b|\bjane a\b/gi, /\bacemelia\b/gi, /\banainas\b/gi, /\bgeorganics\b/gi, /\bcharlotte bio\b|^chb /gi, /\bjoik organic\b/gi, /\bterpenic\b/gi, /\borganics? shop\b/gi, /\bdr\.? ?konopka’s\b/gi, /\bd’shila\b/gi, /\blab biome\b/gi, /\balga maris\b/gi, /\bpetit & jolie\b/gi, /\bkhad[ií]\b/gi, /\bdr\. hauschka\b/gi, /\bmatarrania\b/gi, /\bharbor\b\.?/gi, /\bpurobio\b/gi, /\bzhenobya\b/gi, /\bzanabili\b/gi, /\bbabies and bubbles\b/gi];
const PROPIOS = /^(SPF\d*\+?|FPS\d*\+?|FP\d+|BB|CC|OM|II|C|E|K|B\d+|C\d|M\d+|R\d+|T\d+|K\d+|O\d+|Q10|N[º°]?\d+|F12|PLUS|Alepo|Castilla|Oblepikha|Hemingway|Omega|Goji|Yak|Yeti|Kabuki|D)$/;
const INGLES = /\b(moisturiser|serum esse|cleanser|mist|mask|exfoliator|conditioner|oil r|cream r|sunscreen|remover|concealer)\b/i;
export function limpiaNombre(o, marca) {
  let s = ' ' + o + ' ', t = '';
  const m = s.match(/,?\s*(\d+(?:[.,]\d+)?)\s*x?\s*(ml|g|gr|grs|cm|und|uds)\b\.?\s*(?:$)/i);
  if (m) { const u = m[2].toLowerCase(); t = m[1].replace(/([.,]\d)0$/, '$1').replace('.', ',') + ' ' + ({ gr: 'g', grs: 'g', und: 'unidades', uds: 'unidades' }[u] || u); s = s.slice(0, m.index); }
  for (const r of QUITA) s = s.replace(r, ' ');
  s = s.replace(/\s+/g, ' ').replace(/\s+([,.])/g, '$1').replace(/^[\s,.-]+|[\s,.-]+$/g, '').replace(/\s+(de|con|y|a)$/i, '').trim();
  const esse = marca === 'Esse Skincare' && INGLES.test(o);
  s = s.split(' ').map((w, i) => { const b = w.replace(/[(),."“”:]/g, ''); if (PROPIOS.test(b) || /^SPF/i.test(b)) return /^s[pf]+f?\d|^spf/i.test(b) ? w.toUpperCase() : w; if (esse) return w.length > 3 && w === w.toUpperCase() ? w[0] + w.slice(1).toLowerCase() : w; return w.toLowerCase(); }).join(' ');
  s = s[0].toUpperCase() + s.slice(1);
  return { n: s, t };
}
// id|nombre|tamaño (el tamaño solo cuando el suyo no vale)
export const NOMBRE = Object.fromEntries(fs.readFileSync(new URL('./nombres-lista.txt', import.meta.url), 'utf8').trim().split('\n').map(l => { const [i, n, t] = l.trim().split('|'); return [i, { n, ...(t === undefined ? {} : { t }) }]; }));
