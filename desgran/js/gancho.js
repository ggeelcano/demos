// Cursor propio: el gancho de una grúa que cuelga del ratón y se balancea. Solo en ordenador con ratón.
(() => {
  if (!matchMedia('(hover:hover) and (pointer:fine)').matches || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const NATIVO = 'input,textarea,select,output,canvas,.plan-form,dialog';
  const caja = document.createElement('div');
  caja.className = 'gancho'; caja.setAttribute('aria-hidden', 'true');
  caja.innerHTML = `<svg width="1" height="1">
    <line class="g-borde" x1="0" y1="0"/><line class="g-cable" x1="0" y1="0"/>
    <g class="g-pieza"><g class="g-escala">
      <path class="g-acero" d="M0 13v5.5a5.6 5.6 0 1 1-6.4 6.6"/><path class="g-acero2" d="M0 13v5.5a5.6 5.6 0 1 1-6.4 6.6"/>
      <rect class="g-moton" x="-6.5" y="-2" width="13" height="16" rx="2.6"/><circle class="g-polea" cy="6" r="2.9"/>
    </g>
    <g class="g-carga"><path d="M0 27-24 40M0 27 24 40"/><rect x="-37" y="40" width="74" height="28" rx="2"/><text y="58.5"></text></g></g>
    <circle class="g-punta" r="5"/></svg>`;
  document.body.append(caja);
  const lin = caja.querySelectorAll('line'), pieza = caja.querySelector('.g-pieza'), rotulo = caja.querySelector('text');
  const LARGO = 32, CORTO = 13;
  let x = 0, y = 0, bx = 0, by = LARGO, ax = 0, ay = LARGO, largo = LARGO, meta = LARGO, viva = false, raf = 0, antes = 0, resto = 0;

  function paso() { // péndulo: peso colgado de un cable, a 120 pasos por segundo
    let vx = (bx - ax) * 0.986, vy = (by - ay) * 0.986; ax = bx; ay = by;
    bx += vx; by += vy + 0.16; largo += (meta - largo) * 0.09;
    let dx = bx - x, dy = by - y, a = Math.atan2(dx, dy); a = Math.max(-1.25, Math.min(1.25, a));
    bx = x + Math.sin(a) * largo; by = y + Math.cos(a) * largo;
  }
  function pinta(t) {
    resto += Math.min(50, t - antes); antes = t;
    while (resto >= 1000 / 120) { paso(); resto -= 1000 / 120; }
    const px = bx - x, py = by - y, a = Math.atan2(px, py) * 180 / Math.PI;
    caja.style.transform = `translate3d(${x}px,${y}px,0)`;
    lin.forEach(l => { l.setAttribute('x2', px.toFixed(2)); l.setAttribute('y2', py.toFixed(2)); });
    pieza.setAttribute('transform', `translate(${px.toFixed(2)} ${py.toFixed(2)}) rotate(${(-a).toFixed(2)})`);
    const quieto = Math.abs(a) < 0.15 && Math.hypot(bx - ax, by - ay) < 0.02 && Math.abs(meta - largo) < 0.1;
    raf = quieto || !viva ? 0 : requestAnimationFrame(pinta); // parado no gasta nada
  }
  const mueve = () => { if (!raf) { antes = performance.now(); resto = 0; raf = requestAnimationFrame(pinta); } };
  function mira(el) {
    const nat = !el || !el.closest || el.closest(NATIVO);
    document.documentElement.classList.toggle('con-gancho', !nat); caja.classList.toggle('fuera', !!nat);
    if (nat) return;
    const foto = el.closest('[data-lb],[data-carga]'), enl = el.closest('a,button,label,summary');
    caja.classList.toggle('con-carga', !!foto); caja.classList.toggle('en-enlace', !!enl && !foto);
    if (foto) rotulo.textContent = foto.dataset.carga || 'Ampliar';
    meta = enl && !foto ? CORTO : LARGO;
  }
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    if (!viva) { viva = true; bx = ax = e.clientX; by = ay = e.clientY + largo; caja.classList.add('viva'); }
    x = e.clientX; y = e.clientY; mira(e.target); mueve();
  }, { passive: true });
  addEventListener('scroll', () => { if (viva) { mira(document.elementFromPoint(x, y)); mueve(); } }, { passive: true });
  addEventListener('pointerdown', e => { if (viva && e.pointerType === 'mouse') { largo += 9; mueve(); } }, { passive: true });
  document.documentElement.addEventListener('mouseleave', () => { viva = false; caja.classList.remove('viva'); document.documentElement.classList.remove('con-gancho'); });
})();
