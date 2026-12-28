import { pared } from './pared.js';
const C = window.CARTA, $ = s => document.querySelector(s), c = C.carta();
const hero = $('.hero'), lz = $('#carta3d'), lienzo = document.createElement('canvas'); let V = null, turno = 0;
const tinte = () => { hero.style.setProperty('--fondo', C.mod(c.modelo).f); document.querySelectorAll('#tira button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === c.modelo)); };
async function pinta(gira) {
  const t = ++turno, l = await C.dibuja(c, 1000); if (t !== turno) return; C.ponCarta(c);
  const pon = () => { lienzo.width = l.width; lienzo.height = l.height; lienzo.getContext('2d').drawImage(l, 0, 0); if (V) { V.pon({ cont: C.mod(c.modelo).c, mat: c.acabado, tam: 'P' }); V.textura(lienzo); } else { $('.quieta').src = l.toDataURL('image/webp', .9); } };
  gira && V ? V.vuelta(pon) : pon(); muro(l);
}
let tm; function muro(l) { clearTimeout(tm); tm = setTimeout(() => { const k = document.createElement('canvas'); k.width = 420; k.height = 672; k.getContext('2d').drawImage(l, 0, 0, 420, 672); $('#pared').innerHTML = pared(k.toDataURL('image/webp', .85)); }, 350); }
$('#nombre').value = c.nombre; $('#media').value = c.media; if (c.foto) $('#fotoTxt').textContent = 'Foto puesta. La colocas en el paso siguiente.'; tinte();
$('#nombre').oninput = e => { c.nombre = e.target.value; V && V.frente(); pinta(); };
$('#media').oninput = e => { c.media = e.target.value = e.target.value.replace(/\D/g, ''); V && V.frente(); pinta(); };
$('#foto').onchange = async e => { const f = e.target.files[0]; if (!f) return; $('#err').hidden = true; try { Object.assign(c, await C.leeFoto(f), { fz: 1, fx: 0, fy: 0 }); V && V.frente(4000); await pinta(); $('#fotoTxt').textContent = 'Foto puesta. La colocas en el paso siguiente.'; } catch (x) { $('#err').textContent = x.message; $('#err').hidden = false; } e.target.value = ''; };
$('#tira').onclick = e => { const b = e.target.closest('button'); if (!b || b.dataset.m === c.modelo) return; c.modelo = b.dataset.m; tinte(); pinta(true); };
$('#monta').onsubmit = e => { e.preventDefault(); C.ponCarta(c); location.href = 'crear.html'; };
await pinta();
try { const { visor } = await import('./carta3d.js'); V = visor(lz, window.CONTORNOS, { alCargar() { lz.style.opacity = 1; $('.quieta').hidden = true; } }); V.pon({ cont: C.mod(c.modelo).c, mat: c.acabado, tam: 'P' }); V.textura(lienzo); } catch (x) { console.warn('Sin 3D:', x.message); lz.hidden = true; }
const IDS = ['HvMoifk0i4k', 'xPsTQEC3pD8', 'd9wInUPZ6yY', 'hrsxb64HtnU'];
$('#vids').innerHTML = IDS.map((v, i) => `<button type="button" data-y="${v}" aria-pressed="false">Vídeo ${i + 1}</button>`).join('');
const ve = v => { const f = document.createElement('iframe'); f.src = `https://www.youtube-nocookie.com/embed/${v}?autoplay=1&rel=0`; f.allow = 'autoplay; encrypted-media; fullscreen'; f.title = 'Vídeo de un cliente con su carta'; const d = document.createElement('div'); d.className = 'video'; d.id = 'video'; d.append(f); $('#video').replaceWith(d); document.querySelectorAll('#vids button').forEach(b => b.setAttribute('aria-pressed', b.dataset.y === v)); };
$('#video').onclick = () => ve(IDS[0]); $('#vids').onclick = e => { const b = e.target.closest('button'); b && ve(b.dataset.y); };
