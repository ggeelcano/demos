// Portada: el barro toma forma en el torno y, al bajar, entramos en la vasija hasta el comedor
const $ = s => document.querySelector(s), cab = $('.cab'), esc = $('.escena'), fijo = $('.fijo'), c = $('#torno'), pista = $('.pista'), frase = $('[data-pista]'), rapida = $('.rapida');
const lim = v => Math.min(1, Math.max(0, v)), quieto = matchMedia('(prefers-reduced-motion: reduce)').matches, TEXTO = 'Coge el barro y dale forma';
let V = null, plano = quieto, a = -1, b = -1, ms = 0;

const viaja = () => !plano && innerHeight >= 540; // sin recorrido en pantallas muy bajas ni con movimiento reducido
const zona = (w, h) => { if (w < 821) { const v = viaja() ? Math.min(h, innerHeight - cab.offsetHeight) : h; return { x: .5, y: (v < 660 ? .73 : .715) * v / h, esc: (v < 660 ? .40 : .43) * v / h }; } const u = (h - 86) / h; return { x: w < 1100 ? .74 : .71, y: .53 * u, esc: .66 * u }; };
const sitio = () => { const m = innerWidth < 821; if (m && fijo.contains(rapida)) esc.after(rapida); if (!m && !fijo.contains(rapida)) pista.after(rapida); esc.classList.toggle('sin-viaje', !viaja()); esc.style.setProperty('--av', Math.max(0, esc.offsetTop - cab.offsetHeight) + 'px'); };
const lee = () => { if (!V) return; if (!viaja()) return V.viaja(0, 0); const r = esc.getBoundingClientRect(), p = lim((cab.offsetHeight - r.top) / Math.max(1, r.height - fijo.offsetHeight)); V.viaja(lim(p / .45), lim((p - .34) / .62)); };
sitio(); addEventListener('resize', () => { sitio(); lee(); }); addEventListener('load', sitio);

// con el teclado, la página va a donde está lo que recibe el foco
const ve = y => scrollTo({ top: y, behavior: 'instant' });
fijo.addEventListener('focusin', e => { if (!viaja()) return; if (e.target.closest('.sala-t')) { if (b < .85) ve(esc.offsetTop + esc.offsetHeight - fijo.offsetHeight - cab.offsetHeight); } else if (a > .05) ve(0); });

try {
  const { crear } = await import('./vasija3d.js');
  V = await crear(c, { zona, intro: !quieto && scrollY < 40,
    alTocar() { frase.textContent = 'Suéltala y se cuece'; },
    alCocer() { frase.textContent = 'Al horno'; clearTimeout(ms); ms = setTimeout(() => { if (frase.textContent === 'Al horno') frase.textContent = TEXTO; }, 4200); },
    alCalor(x) { fijo.style.setProperty('--fuego', x.toFixed(2)); },
    alViajar(v, q) { if (v === a && q === b) return; a = v; b = q; const s = lim(q * 4 - 2.6); fijo.style.setProperty('--v', v.toFixed(3)); fijo.style.setProperty('--s', s.toFixed(3)); fijo.classList.toggle('dentro', v > .1); fijo.classList.toggle('en-sala', s > .5); },
    alTerminar(foto) { try { localStorage.setItem('terracotta-vasija', foto); } catch { } dispatchEvent(new CustomEvent('vasija', { detail: foto })); frase.innerHTML = '<a href="#estanteria">Tu vasija ya está en la estantería</a>'; } });
  window.VASIJA = V; c.classList.add('si'); pista.classList.add('si'); setTimeout(() => $('.fija')?.remove(), 900);
  $('[data-otra]').addEventListener('click', () => { V.otra(); frase.textContent = TEXTO; });
  const parar = $('[data-parar]'); if (quieto) parar.remove(); parar.addEventListener('click', () => { const p = parar.textContent === 'Parar'; parar.textContent = p ? 'Girar' : 'Parar'; V.pausa(p); });
  addEventListener('scroll', lee, { passive: true }); lee();
} catch (e) { // sin gráficos 3D: la foto fija de la misma vasija
  window.VASIJA_MAL = String(e); V = null; plano = true; sitio(); pista.remove(); c.remove(); const f = $('.fija'); f.querySelectorAll('source').forEach(s => s.srcset = 'img/vasija-m.webp'); f.querySelector('img').src = 'img/vasija.webp';
}
