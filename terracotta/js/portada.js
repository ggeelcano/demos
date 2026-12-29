// Portada: la vasija en el torno
const c = document.querySelector('#torno'), pista = document.querySelector('.pista'), frase = document.querySelector('[data-pista]');
const zona = (w, h) => w < 821 ? { x: .5, y: h < 660 ? .73 : .715, esc: h < 660 ? .40 : .43 } : { x: w < 1100 ? .74 : .71, y: .53, esc: .66 };
try {
  const { crear } = await import('./vasija3d.js');
  let veces = 0;
  const V = await crear(c, { zona, alTocar() { frase.textContent = 'Suéltala y se cuece'; }, alCocer() { frase.textContent = ++veces > 1 ? 'Otra pieza lista' : 'Al horno'; setTimeout(() => frase.textContent = 'Coge el barro y dale forma', 5200); } });
  window.VASIJA = V; c.classList.add('si'); pista.classList.add('si'); setTimeout(() => document.querySelector('.fija')?.remove(), 900);
  document.querySelector('[data-otra]').addEventListener('click', () => V.otra());
} catch (e) { // sin gráficos 3D: la foto fija de la misma vasija
  window.VASIJA_MAL = String(e); pista.remove(); c.remove();
}
