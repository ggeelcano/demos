// Lo común a todas las páginas: cabecera, menú del móvil y la tabla de servicios
const cab = document.querySelector('.cab'), bot = document.querySelector('.menu-b'), menu = document.getElementById('menu');
const fija = () => cab.classList.toggle('baja', scrollY > 12); addEventListener('scroll', fija, { passive: true }); fija();
const abre = v => { bot.setAttribute('aria-expanded', v); cab.classList.toggle('abierta', v); document.documentElement.classList.toggle('quieto', v); };
bot.addEventListener('click', () => abre(bot.getAttribute('aria-expanded') !== 'true'));
addEventListener('keydown', e => { if (e.key === 'Escape' && cab.classList.contains('abierta')) { abre(false); bot.focus(); } });
menu.addEventListener('click', e => { if (e.target.closest('a')) abre(false); });
matchMedia('(min-width:1080px)').addEventListener('change', () => abre(false));
document.querySelectorAll('[data-tabla]').forEach(t => { const B = [...t.querySelectorAll('button[data-ver]')]; B.forEach(b => b.addEventListener('click', () => { const v = t.dataset.tabla === b.dataset.ver ? '' : b.dataset.ver; t.dataset.tabla = v; B.forEach(x => x.setAttribute('aria-pressed', x.dataset.ver === v)); })); });
