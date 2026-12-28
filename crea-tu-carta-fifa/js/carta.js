/* Datos de la tienda, dibujo de la carta y cesta. Todo lo comparten las cuatro páginas. */
(function () {
  const MODELOS = [
    { id: 'toty', n: 'TOTY', c: 'B', t: '#f5e38f', f: '#1c4b9c', j: 'jug1' },
    { id: 'oro-24', a: 'oro24', n: 'Oro 24', c: 'A', t: '#46310b', f: '#1c6a40', j: 'jug3', lineas: 1 },
    { id: 'futura-estrella', n: 'Futura estrella', c: 'B', t: '#f6ef3c', f: '#6a1f86', j: 'jug2' },
    { id: 'icono', n: 'Icono', c: 'B', t: '#5a4316', f: '#7b2140', j: 'jug1' },
    { id: 'cumpleanos', n: 'Cumpleaños', c: 'B', t: '#a6f3ea', f: '#0c716b', j: 'jug3' },
    { id: 'heroe', n: 'Héroe', c: 'B', t: '#f0e84a', f: '#35217c', j: 'jug2' },
    { id: 'champions', n: 'Champions', c: 'A', t: '#ffffff', f: '#122a86', j: 'jug1' },
    { id: 'oro', n: 'Oro', c: 'A', t: '#4b3a10', f: '#1f5d46', j: 'jug3' },
    { id: 'rompe-records', n: 'Rompe récords', c: 'B', t: '#fbf45a', f: '#15505c', j: 'jug1' },
    { id: 'icono-22', n: 'Icono 22', c: 'B', t: '#6a5224', f: '#565d68', j: 'jug2' },
    { id: 'oro-22', n: 'Oro 22', c: 'A', t: '#3c2d0c', f: '#17543a', j: 'jug1' },
    { id: 'champions22', n: 'Champions 22', c: 'B', t: '#ffffff', f: '#1b2470', j: 'jug3' },
    { id: 'toty-22', n: 'TOTY 22', c: 'B', t: '#f3dc9e', f: '#1d2f6e', j: 'jug2' }
  ];
  const ACABADOS = {
    sticker: { n: 'Sticker', corto: 'Vinilo flexible', d: 'Vinilo adhesivo de alta calidad con laminado protector brillo UV. Aguanta arañazos y se puede lavar.' },
    pvc: { n: 'Standard', corto: 'PVC rígido de 3 mm', d: 'PVC compacto de 3 mm cortado con la forma de la carta, vinilo impreso con laminado brillo UV y adhesivo de doble cara por detrás.' },
    premium: { n: 'Premium', corto: 'Metacrilato de 3 mm', d: 'Metacrilato transparente de 3 mm cortado a láser, con el vinilo impreso pegado por detrás y adhesivo de doble cara.' }
  };
  const TAMANOS = { P: { n: 'Pequeño', w: 26, h: 42 }, M: { n: 'Mediano', w: 37, h: 59 }, G: { n: 'Grande', w: 53, h: 84 } };
  const PRECIO = { sticker: { P: 18.75, M: 29.58, G: 51.36 }, pvc: { P: 45.92, M: 68.91, G: 91.9 }, premium: { P: 66.49, M: 99.16, G: 131.83 } };
  const ENVIO = { P: 9.61, M: 13.24, G: 15.66 };
  const POS = [['DC', 'Delantero centro'], ['MP', 'Media punta'], ['ED', 'Extremo derecho'], ['EI', 'Extremo izquierdo'], ['SDD', 'Segundo delantero derecho'], ['SDI', 'Segundo delantero izquierdo'], ['MCO', 'Medio centro ofensivo'], ['MC', 'Medio centro'], ['MCD', 'Medio centro defensivo'], ['MD', 'Medio derecho'], ['MI', 'Medio izquierdo'], ['LD', 'Lateral derecho'], ['LI', 'Lateral izquierdo'], ['CD', 'Carrilero derecho'], ['CI', 'Carrilero izquierdo'], ['DFC', 'Defensa central']];
  const STATS = { J: [['RIT', 'Ritmo'], ['TIR', 'Tiro'], ['PAS', 'Pase'], ['REG', 'Regate'], ['DEF', 'Defensa'], ['FÍS', 'Físico']], P: [['EST', 'Estirada'], ['PAR', 'Parada'], ['SAQ', 'Saque'], ['REF', 'Reflejos'], ['VEL', 'Velocidad'], ['POS', 'Posicionamiento']] };
  const NUEVA = { modelo: 'toty', tipo: 'J', nombre: '', media: 90, pos: 'DC', st: [90, 91, 88, 89, 60, 84], foto: null, fw: 0, fh: 0, alfa: false, fz: 1, fx: 0, fy: 0, fundir: true, bandera: 'España', escudo: null, acabado: 'pvc', tam: 'M', cant: 1, envio: 'casa', regalo: false };

  const eur = n => n.toLocaleString('es-ES', { style: 'currency', currency: 'EUR' });
  const mod = id => MODELOS.find(m => m.id === id) || MODELOS[0];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const lee = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch { return d; } };
  const guarda = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
  const carta = () => ({ ...NUEVA, ...lee('ctcf_carta', {}) });
  const ponCarta = c => guarda('ctcf_carta', c);
  const precio = c => PRECIO[c.acabado][c.tam];
  const envio = c => c.envio === 'casa' ? ENVIO[c.tam] : 0;

  /* ---------- dibujo ---------- */
  const cache = new Map();
  const img = u => { if (!cache.has(u)) cache.set(u, new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { cache.delete(u); no(new Error('no carga ' + u)); }; i.src = u; })); return cache.get(u); };
  const RUTA = m => `img/c/${m.a || m.id}.webp`;
  let letras; const fuentes = () => letras || (letras = document.fonts ? Promise.all([document.fonts.load('500 40px Oswald'), document.fonts.load('400 40px Oswald')]).catch(() => 0) : Promise.resolve());
  function trazo(x, pts, W, H) { x.beginPath(); pts.forEach(([u, v], i) => x[i ? 'lineTo' : 'moveTo'](u * W, v * H)); x.closePath(); }

  /** Dibuja la carta entera en un lienzo de W x 1,6 W */
  async function dibuja(c, W = 1000, lienzo) {
    const m = mod(c.modelo), H = Math.round(W * 1.6), prop = !!c.foto, uf = c.foto || `img/${c.tipo === 'P' ? 'por1' : m.j}.webp`;
    const [base, foto, band, escu] = await Promise.all([img(RUTA(m)), img(uf).catch(() => null), img('img/banderas.webp').catch(() => null), img(c.escudo || 'img/escudo.png').catch(() => null), fuentes()]);
    const L = lienzo || document.createElement('canvas'); L.width = W; L.height = H; const x = L.getContext('2d');
    x.save(); trazo(x, window.CONTORNOS[m.c], W, H); x.clip(); x.fillStyle = m.f; x.fillRect(0, 0, W, H); x.imageSmoothingQuality = 'high'; x.drawImage(base, 0, 0, W, H);
    // foto
    if (foto) {
      const t = document.createElement('canvas'); t.width = W; t.height = H; const g = t.getContext('2d'); g.imageSmoothingQuality = 'high';
      const iw = foto.naturalWidth, ih = foto.naturalHeight, alfa = prop ? c.alfa : true, B = .557 * H;
      if (alfa) { const k = Math.min(.5 * H / ih, .72 * W / iw) * c.fz; g.save(); g.beginPath(); g.rect(0, 0, W, B); g.clip(); g.drawImage(foto, .635 * W - iw * k / 2 + c.fx * W, B - ih * k + (c.fz - 1) * .25 * H + c.fy * H, iw * k, ih * k); g.restore(); }
      else {
        const X = .335 * W, Y = .075 * H, bw = .61 * W, bh = B - Y, k = Math.max(bw / iw, bh / ih) * c.fz; g.save(); g.beginPath(); g.rect(X, Y, bw, bh); g.clip();
        const dx = X + bw / 2 - iw * k / 2 + c.fx * W, dy = Y + bh / 2 - ih * k / 2 + c.fy * H; g.drawImage(foto, Math.min(X, Math.max(X + bw - iw * k, dx)), Math.min(Y, Math.max(Y + bh - ih * k, dy)), iw * k, ih * k); g.restore();
        if (c.fundir) { g.globalCompositeOperation = 'destination-in'; for (const [a, b, d, e, p, q] of [[X, 0, X + bw, 0, .17, .15], [0, Y, 0, B, .16, .06]]) { const r = g.createLinearGradient(a, b, d, e); r.addColorStop(0, 'rgba(0,0,0,0)'); r.addColorStop(p, '#000'); r.addColorStop(1 - q, '#000'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, W, H); } }
      }
      x.drawImage(t, 0, 0);
    }
    // textos
    x.fillStyle = m.t; x.textBaseline = 'middle'; const pon = (s, u, v, px, peso, al) => { x.font = `${peso} ${px * H}px Oswald, "Arial Narrow", sans-serif`; x.textAlign = al || 'left'; x.fillText(s, u * W, v * H); };
    pon(String(c.media || '--'), .21, .163, .105, 500, 'center'); pon(c.tipo === 'P' ? 'POR' : c.pos, .21, .25, .05, 400, 'center');
    if (band && window.BANDERAS) { const i = window.BANDERAS.indexOf(c.bandera); if (i >= 0) { const w = .15 * W, h = w / 1.5; x.drawImage(band, 120 * (i % 16), 80 * Math.floor(i / 16), 120, 80, .21 * W - w / 2, .335 * H - h / 2, w, h); x.strokeStyle = 'rgba(0,0,0,.22)'; x.lineWidth = W / 500; x.strokeRect(.21 * W - w / 2, .335 * H - h / 2, w, h); } }
    if (escu) { const k = Math.min(.17 * W / escu.naturalWidth, .1 * H / escu.naturalHeight); x.drawImage(escu, .21 * W - escu.naturalWidth * k / 2, .452 * H - escu.naturalHeight * k / 2, escu.naturalWidth * k, escu.naturalHeight * k); }
    const nom = (c.nombre || 'TU NOMBRE').toUpperCase(); let px = .088; x.font = `500 ${px * H}px Oswald, sans-serif`; const an = x.measureText(nom).width; if (an > .8 * W) px *= .8 * W / an; pon(nom, .5, .606, px, 500, 'center');
    STATS[c.tipo].forEach(([s], i) => { const col = i < 3 ? 0 : 1, y = [.706, .772, .838][i % 3]; pon(String(c.st[i] || '--'), col ? .665 : .285, y, .056, 500, 'right'); pon(s, col ? .695 : .315, y, .053, 400); });
    if (m.lineas) { x.globalAlpha = .55; x.fillRect(.14 * W, .656 * H, .72 * W, 2 * W / 1000); x.fillRect(.5 * W, .68 * H, 2 * W / 1000, .19 * H); x.globalAlpha = 1; }
    x.restore(); return L;
  }

  /** Foto del cliente: se queda en su aparato, reducida, y se mira si tiene el fondo quitado */
  async function leeFoto(archivo, max = 1100) {
    if (!/^image\//.test(archivo.type)) throw new Error('Ese archivo no es una foto. Vale JPG, PNG o WebP.');
    const u = URL.createObjectURL(archivo); let i; try { i = await new Promise((ok, no) => { const o = new Image(); o.onload = () => ok(o); o.onerror = no; o.src = u; }); } catch { throw new Error('No se puede abrir esa foto. Prueba con otra en JPG o PNG.'); } finally { setTimeout(() => URL.revokeObjectURL(u), 1000); }
    const w = i.naturalWidth, h = i.naturalHeight, k = Math.min(1, max / Math.max(w, h)), c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k); const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(i, 0, 0, c.width, c.height);
    let alfa = false; if (!/jpe?g/.test(archivo.type)) { const d = x.getImageData(0, 0, c.width, c.height).data; let n = 0, t = 0; for (let p = 3; p < d.length; p += 388) { t++; if (d[p] < 200) n++; } alfa = n / t > .06; }
    return { foto: alfa ? c.toDataURL('image/png') : c.toDataURL('image/jpeg', .86), fw: w, fh: h, alfa };
  }
  /** Puntos por pulgada reales con los que se imprimiría la foto en un tamaño */
  function calidad(c, tam) {
    if (!c.foto) return null; const H = TAMANOS[tam].h, W = TAMANOS[tam].w, k = c.alfa ? Math.min(.5 * H / c.fh, .72 * W / c.fw) : Math.max(.61 * W / c.fw, .482 * H / c.fh);
    const ppp = 2.54 / (k * c.fz); return { ppp, nivel: ppp >= 90 ? 'bien' : ppp >= 55 ? 'justa' : 'mal' };
  }

  /* ---------- fechas: 48/72 h en días laborables ---------- */
  const FEST = ['01-01', '01-06', '05-01', '08-15', '10-12', '11-01', '12-06', '12-08', '12-25'];
  const labor = d => d.getDay() % 6 !== 0 && !FEST.includes(String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'));
  const suma = (d, n) => { d = new Date(d); while (n) { d.setDate(d.getDate() + 1); if (labor(d)) n--; } return d; };
  const dia = d => d.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' }).replace(',', '');
  function llegada(hoy = new Date()) { let d = new Date(hoy); while (!labor(d)) d.setDate(d.getDate() + 1); const a = suma(d, 2), b = suma(d, 3), y = hoy.getMonth() === 11 ? hoy.getFullYear() + 1 : hoy.getFullYear(), r = new Date(y, 0, 6); return { a, b, txt: `entre el ${dia(a)} y el ${dia(b)}`, reyes: b < r && r - hoy < 25 * 864e5 }; }

  /* ---------- cesta ---------- */
  const cesta = () => lee('ctcf_cesta', []);
  const pinta = () => { const n = cesta().reduce((a, c) => a + c.cant, 0); document.querySelectorAll('[data-n]').forEach(e => { e.textContent = n; e.hidden = !n; }); };
  async function mete(c) { const mini = (await dibuja(c, 260)).toDataURL('image/webp', .82), L = cesta(), i = L.findIndex(o => o.id === c.id && c.id); const it = { ...c, mini, id: c.id || Date.now().toString(36) }; if (i >= 0) L[i] = it; else L.push(it); if (!guarda('ctcf_cesta', L)) throw new Error('No cabe otra foto en este navegador. Termina antes el pedido que tienes en la cesta.'); pinta(); }

  document.addEventListener('DOMContentLoaded', () => {
    pinta(); const b = document.querySelector('.menu-b'), n = document.getElementById('menu');
    if (b) { const pon = a => { n.classList.toggle('abre', a); b.setAttribute('aria-expanded', a); }; b.onclick = () => pon(!n.classList.contains('abre')); n.addEventListener('click', e => e.target.closest('a') && pon(false)); addEventListener('keydown', e => { if (e.key === 'Escape' && n.classList.contains('abre')) { pon(false); b.focus(); } }); }
    const L = llegada(); document.querySelectorAll('[data-llega]').forEach(e => { e.textContent = (e.dataset.llega || '') + L.txt; }); document.querySelectorAll('[data-reyes]').forEach(e => { e.hidden = !L.reyes; });
  });
  window.CARTA = { MODELOS, ACABADOS, TAMANOS, PRECIO, ENVIO, POS, STATS, NUEVA, eur, mod, esc, carta, ponCarta, precio, envio, dibuja, leeFoto, calidad, llegada, cesta, guarda, mete, pinta, RUTA };
})();
