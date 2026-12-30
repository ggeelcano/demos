/* Menú del móvil y formulario (prepara el correo, no envía nada a ningún servidor). */
const boton = document.querySelector('.menu'), nav = document.getElementById('nav');
if (boton) {
  const pon = abierto => { boton.setAttribute('aria-expanded', abierto); nav.classList.toggle('abierto', abierto); };
  boton.addEventListener('click', () => pon(boton.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') pon(false); });
  nav.addEventListener('click', e => { if (e.target.closest('a')) pon(false); });
}
for (const f of document.querySelectorAll('form.escribe')) f.addEventListener('submit', e => {
  e.preventDefault();
  const d = new FormData(f);
  location.href = 'mailto:administracion@fluingenia.com?subject=' + encodeURIComponent('Consulta de ' + d.get('nombre'))
    + '&body=' + encodeURIComponent(d.get('mensaje') + '\n\n' + d.get('nombre') + '\n' + d.get('correo'));
});
