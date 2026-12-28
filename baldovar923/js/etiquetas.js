// Las siete etiquetas, redibujadas de sus fotos. Medidas en radios de botella: el papel mide 2,60 x 2,54 y el círculo tiene radio 0,92.
const C = (x, y, r) => ({ x, y, r });
export const DIB = {
  'canada-paris': { nombre: 'cañada parís', uva: 'merseguera', aros: [C(-.015, .02, .635), C(.05, -.035, .385), C(.106, .02, .143)] },
  'cerro-negro': { nombre: 'cerro negro', uva: 'mencía', radios: 2 },
  'pieza-la-moza': { nombre: 'pieza la moza', uva: 'bobal - tempranillo', radios: 1, tinta: '#e4636f' },
  rascana: { nombre: 'rascaña', uva: 'merseguera - macabeo', radios: 4 },
  berandia: { nombre: 'berandía', uva: 'bobal' },
  arquela: { nombre: 'arquela', uva: 'merseguera', papel: '#4a4a4a', tinta: '#0c0c0c', letra: '#ffffff', brillo: 1, negrita: true },
  vizcota: { nombre: 'vizcota', uva: 'merseguera', tinta: '#15152a', linea: '#efe6d2', cursiva: true, dx: .14, gotas: [[C(-.07, -.71, .175)], [C(.5, -.66, .083), C(.5, -.525, .083)], [C(-.63, -.315, .105), C(-.63, -.135, .105), C(-.63, .055, .105), C(-.63, .25, .105)], [C(.36, -.235, .16), C(.355, .03, .165)], [C(-.09, .18, .175)], [C(-.09, .545, .18)], [C(.49, .47, .122)]] },
};
const LINEA = '#c9c9c9', TINTA = '#232323';
export function pinta(x, w, h, id) { // lienzo de la etiqueta; el canal alfa se usa aparte para el barniz
  const d = DIB[id], R = w / 2.6, cx = w / 2, cy = h * .465, r = .92 * R;
  x.fillStyle = d.papel || '#ffffff'; x.fillRect(0, 0, w, h);
  x.fillStyle = d.tinta || TINTA; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill();
  x.strokeStyle = d.linea || LINEA; x.lineWidth = R * .0125;
  for (const a of d.aros || []) { x.beginPath(); x.arc(cx + a.x * R, cy + a.y * R, a.r * R, 0, 7); x.stroke(); }
  for (let i = 0; i < (d.radios || 0); i++) { const a = d.radios === 1 ? 0 : Math.PI * i / d.radios; x.beginPath(); x.moveTo(cx - Math.cos(a) * r, cy - Math.sin(a) * r); x.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); x.stroke(); }
  for (const g of d.gotas || []) { x.lineWidth = R * .026; for (const a of g) { x.beginPath(); x.arc(cx + a.x * R, cy + a.y * R, a.r * R, 0, 7); x.stroke(); } if (g.length > 1) { x.fillStyle = d.tinta; for (const a of g) { x.beginPath(); x.arc(cx + a.x * R, cy + a.y * R, a.r * R - R * .013, 0, 7); x.fill(); } } }
  const f1 = `${d.cursiva ? 'italic ' : ''}${d.negrita ? 700 : 400} ${R * .116}px "Courier Prime",monospace`, f2 = `700 ${R * .064}px "Courier Prime",monospace`, f3 = `400 ${R * .067}px "Courier Prime",monospace`, m = (f, t) => { x.font = f; return x.measureText(t).width; }, s = R * .048;
  const a = m(f1, d.nombre), b = m(f2, 'baldovar 923'), c = m(f3, d.uva), y = h * .942; let p = cx + ((d.dx || 0) - .01) * R - (a + b + c + s * 4) / 2;
  x.fillStyle = d.letra || '#1b1b1b'; x.textBaseline = 'alphabetic';
  x.font = f1; x.fillText(d.nombre, p, y); p += a + s; x.fillRect(p, y - R * .1, R * .008, R * .145); p += s; x.font = f2; x.fillText('baldovar 923', p, y); p += b + s; x.fillRect(p, y - R * .1, R * .008, R * .145); p += s; x.font = f3; x.fillText(d.uva, p, y);
}
export function emblema(id, cls = 'emb') { // el mismo dibujo, en SVG
  const d = DIB[id], k = v => +(v / .92 * 100).toFixed(1), l = d.linea || LINEA; let s = `<circle r="100" fill="${d.tinta || TINTA}"/>`;
  for (const a of d.aros || []) s += `<circle cx="${k(a.x)}" cy="${k(a.y)}" r="${k(a.r)}" fill="none" stroke="${l}" stroke-width="2"/>`;
  for (let i = 0; i < (d.radios || 0); i++) { const a = d.radios === 1 ? 0 : Math.PI * i / d.radios, c = +(Math.cos(a) * 100).toFixed(1), n = +(Math.sin(a) * 100).toFixed(1); s += `<path d="M${-c} ${-n}L${c} ${n}" stroke="${l}" stroke-width="2"/>`; }
  for (const g of d.gotas || []) { s += g.map(a => `<circle cx="${k(a.x)}" cy="${k(a.y)}" r="${k(a.r)}" fill="none" stroke="${l}" stroke-width="3"/>`).join(''); if (g.length > 1) s += g.map(a => `<circle cx="${k(a.x)}" cy="${k(a.y)}" r="${+(k(a.r) - 1.5).toFixed(1)}" fill="${d.tinta}"/>`).join(''); }
  return `<svg class="${cls}" viewBox="-101 -101 202 202" aria-hidden="true">${s}</svg>`;
}
