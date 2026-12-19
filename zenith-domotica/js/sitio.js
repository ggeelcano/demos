// Menú del móvil y formularios de la demo
(() => {
  const btn = document.querySelector('.hamburguesa'), menu = document.getElementById('menu'), velo = document.querySelector('.velo');
  const poner = abierto => {
    menu.classList.toggle('abierto', abierto); btn.setAttribute('aria-expanded', abierto); btn.setAttribute('aria-label', abierto ? 'Cerrar menú' : 'Abrir menú');
    velo.hidden = !abierto; document.body.style.overflow = abierto ? 'hidden' : '';
    if (abierto) menu.querySelector('a').focus();
  };
  if (btn) {
    btn.addEventListener('click', () => poner(!menu.classList.contains('abierto')));
    velo.addEventListener('click', () => poner(false));
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('abierto')) { poner(false); btn.focus(); } });
    menu.addEventListener('click', e => { if (e.target.closest('a')) poner(false); });
  }
  for (const f of document.querySelectorAll('.formulario')) {
    f.addEventListener('submit', e => {
      e.preventDefault(); const msg = f.querySelector('.gracias');
      if (!f.nombre.value.trim() || !f.email.value.includes('@')) { msg.textContent = 'Escriba su nombre y un email válido.'; return; }
      if (!f.acepto.checked) { msg.textContent = 'Debe aceptar los términos para enviar el mensaje.'; return; }
      msg.textContent = 'Gracias, ' + f.nombre.value.trim().split(' ')[0] + '. Le contestaremos lo antes posible.'; f.reset();
    });
  }
})();
