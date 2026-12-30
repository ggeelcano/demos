// Portada: configurador de la MOVIT, recomendador, productos, radar y paso de peatones
import { $, $$, porId, mil, pon, avisa, tarjeta, pestanas } from './web.js';
import { radar } from './radar.js';
import { cruce } from './cruce.js';

/* ---------- la valla ---------- */
const conf = $('#conf'), lz = $('#valla'), tx = $('#txt'), mr = $('#mr'), mn = $('#m'), pies = $('#pies'), fic = $('#fic');
let valla = null, fila = false, imagen = null, nomFic = '', color = { n: 'Rojo', id: 'rojo', c: '#c8102e', tinta: '#ffffff' };
const metros = () => Math.max(2, Math.min(9999, Math.round(+mn.value || 2))), unid = () => Math.ceil(metros() / 2);
const TOPE = 300;

function resumen() {
  const u = unid(), kg = u * (pies.checked ? 21 : 13), pal = Math.ceil(u / 25);
  $('#res').innerHTML = `<strong>${mil(u)} ${u === 1 ? 'valla' : 'vallas'}</strong>${u === 1 ? 'Pesa' : 'Pesan'} ${mil(kg)} kg. ${pal === 1 ? 'Cabe' + (u === 1 ? '' : 'n') + ' en un palet.' : 'Van en ' + mil(pal) + ' palets.'}`;
  $('#bfila').textContent = u > 1 ? `Las ${mil(u)} en fila` : 'En fila'; $('#bfila').disabled = u < 2;
  mr.style.setProperty('--v', (Math.min(TOPE, metros()) - 2) / (TOPE - 2) * 100 + '%');
}
function ver(f) { fila = f && unid() > 1; $('#buna').setAttribute('aria-pressed', !fila); $('#bfila').setAttribute('aria-pressed', fila); lz.classList.toggle('fija', fila); lz.setAttribute('aria-label', fila ? `Fila de ${unid()} vallas MOVIT 2000 enganchadas` : 'Valla MOVIT 2000 en 3D. Usa las flechas izquierda y derecha para girarla'); valla?.ponUnidades(fila ? unid() : 1); }
mr.addEventListener('input', () => { mn.value = mr.value; resumen(); ver(true); });
mn.addEventListener('input', () => { mr.value = Math.min(TOPE, metros()); resumen(); ver(true); });
mn.addEventListener('change', () => { mn.value = metros(); });
$('#buna').addEventListener('click', () => ver(false)); $('#bfila').addEventListener('click', () => ver(true));
pies.addEventListener('change', () => { resumen(); valla?.ponPies(pies.checked); });

/* escudo a una tinta: 22 cm como mucho dentro del cuadro de 30, igual que en su serigrafía */
function unaTinta(img, lado) {
  const e = Math.min(lado / img.width, lado / img.height), w = Math.max(1, Math.round(img.width * e)), h = Math.max(1, Math.round(img.height * e)), c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(img, 0, 0, w, h);
  const d = x.getImageData(0, 0, w, h), a = d.data; let trans = 0, sum = 0, n = 0; const lum = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) { const L = (.2126 * a[i * 4] + .7152 * a[i * 4 + 1] + .0722 * a[i * 4 + 2]) / 255; lum[i] = L; if (a[i * 4 + 3] < 40) trans++; else { sum += L; n++; } }
  const media = n ? sum / n : 1, hueco = trans > w * h * .04; const esq = [0, w - 1, (h - 1) * w, h * w - 1].reduce((s, i) => s + (a[i * 4 + 3] < 40 ? 1 : lum[i]), 0) / 4;
  for (let i = 0; i < w * h; i++) { const al = a[i * 4 + 3] / 255; let m; if (hueco) m = media > .78 ? al : al * Math.min(1, Math.max(0, (1 - lum[i] - .12) / .5)); else m = al * Math.min(1, Math.max(0, ((esq > .5 ? 1 - lum[i] : lum[i]) - .18) / .5)); a[i * 4] = a[i * 4 + 1] = a[i * 4 + 2] = 255; a[i * 4 + 3] = m * 255; }
  x.putImageData(d, 0, 0); return c;
}
let marca = null; const lado = 563;
function imprime() {
  if (!valla) return; valla.ponLogo((g, S) => {
    const t = tx.value.trim();
    if (imagen) g.drawImage(imagen, (S - imagen.width) / 2, (S - imagen.height) / 2);
    else if (t) {
      const pal = t.split(/\s+/), lin = []; for (const p of pal) { const u = lin[lin.length - 1]; if (u && (u + ' ' + p).length <= 11) lin[lin.length - 1] = u + ' ' + p; else lin.push(p); }
      let z = 190; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; do { z -= 4; g.font = `800 ${z}px Overpass, Arial, sans-serif`; } while (z > 34 && (Math.max(...lin.map(l => g.measureText(l).width)) > lado || lin.length * z * 1.08 > lado)); lin.forEach((l, i) => g.fillText(l, S / 2, S / 2 + (i - (lin.length - 1) / 2) * z * 1.08));
    } else if (marca) { const e = 330 / marca.width; g.drawImage(marca, (S - marca.width * e) / 2, 118, marca.width * e, marca.height * e); g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = '#fff'; g.font = '800 158px Overpass, Arial, sans-serif'; g.fillText('DENSL', S / 2, 612); }
    g.globalCompositeOperation = 'source-in'; g.fillStyle = color.tinta; g.fillRect(0, 0, S, S); g.globalCompositeOperation = 'source-over';
  });
}
let espera; tx.addEventListener('input', () => { imagen = null; nomFic = ''; $('#nfic').textContent = 'Subir escudo'; clearTimeout(espera); espera = setTimeout(imprime, 60); });
fic.addEventListener('change', async () => { const f = fic.files[0]; if (!f) return; try { const u = URL.createObjectURL(f), i = new Image(); i.src = u; await i.decode(); if (!i.width) { i.width = i.height = 600; } imagen = unaTinta(i, lado); URL.revokeObjectURL(u); nomFic = f.name; tx.value = ''; $('#nfic').textContent = f.name.length > 20 ? f.name.slice(0, 17) + '…' : f.name; imprime(); if (fila) ver(false); } catch { avisa('Ese archivo no se puede leer. Prueba con un PNG, JPG o SVG.', false); } fic.value = ''; });

function dicho(c) { color = c; $('#ncol').textContent = c.n; $('#notatinta').textContent = c.tinta === '#ffffff' ? 'Una tinta blanca, por las dos caras.' : 'Una tinta negra, por las dos caras.'; $('#notacol').hidden = c.id !== 'propio'; const r = $(`input[name=color][value=${c.id}]`); if (r) r.checked = true; imprime(); }
$$('input[name=color]').forEach((r, i) => r.addEventListener('change', () => { if (valla) valla.ponColor(i); else dicho({ id: r.value, n: r.dataset.n, c: r.dataset.c, tinta: r.dataset.t }); }));
$('#propio').addEventListener('input', e => { $$('input[name=color]').forEach(r => { r.checked = false; }); const c = e.target.value; if (valla) valla.ponColor(c); else dicho({ id: 'propio', n: 'Tu color', c, tinta: '#ffffff' }); });
conf.addEventListener('submit', e => { e.preventDefault(); const p = [`Color ${color.id === 'propio' ? 'corporativo ' + color.c.toUpperCase() : color.n.toLowerCase()}`]; if (nomFic) p.push(`escudo del archivo ${nomFic}`); else if (tx.value.trim()) p.push(`con «${tx.value.trim()}» impreso`); if (pies.checked) p.push('con pies de caucho'); p.push(`para cubrir ${mil(metros())} m`); pon(564, unid(), p.join(', ')); });
conf.addEventListener('pointerdown', () => valla?.paraAuto(), { once: true }); conf.addEventListener('focusin', () => valla?.paraAuto(), { once: true });
mr.value = mn.value = 50; resumen();

(async () => {
  const c = document.createElement('canvas'); if (!c.getContext('webgl2')) { $('.modo').hidden = true; return; }
  try {
    const [{ crea }] = await Promise.all([import('./valla3d.js'), document.fonts.load('800 100px Overpass', 'DENSL').catch(() => 0), (async () => { const i = new Image(); i.src = 'img/icono.png'; await i.decode(); marca = unaTinta(i, 474); const x = marca.getContext('2d'), d = x.getImageData(0, 0, marca.width, marca.height); x.clearRect(0, 0, 900, 900); x.drawImage(i, 0, 0, marca.width, marca.height); const o = x.getImageData(0, 0, marca.width, marca.height); for (let k = 3; k < d.data.length; k += 4) d.data[k] = o.data[k]; for (let k = 0; k < d.data.length; k += 4) d.data[k] = d.data[k + 1] = d.data[k + 2] = 255; x.putImageData(d, 0, 0); })().catch(() => 0)]);
    valla = await crea(lz, { alColor: dicho }); window.valla = valla; imprime(); lz.classList.add('v'); if (pies.checked) valla.ponPies(true); if (fila) ver(true); const r = $('input[name=color]:checked'); if (r && r.value !== 'rojo') valla.ponColor($$('input[name=color]').indexOf(r));
  } catch (e) { console.warn('sin 3D', e); $('.modo').hidden = true; }
})();

/* ---------- qué valla necesitas, imprescindibles ---------- */
pestanas($('.nec'));
const tiras = $$('.tira[data-ids]'), llena = t => { if (t.dataset.ids) { t.innerHTML = t.dataset.ids.split(',').map(i => porId.get(+i)).filter(Boolean).map(p => tarjeta(p)).join(''); delete t.dataset.ids; } };
if (tiras.length) { llena(tiras[0]); pestanas($('#basicos'), i => llena($$('#basicos .tira')[i])); }

/* ---------- radar y paso de peatones ---------- */
radar($('.rad'));
const cr = $('.cru'); new IntersectionObserver((e, o) => { if (e.some(x => x.isIntersecting)) { o.disconnect(); cruce(cr).catch(x => console.warn('cruce', x)); } }, { rootMargin: '900px' }).observe(cr);
