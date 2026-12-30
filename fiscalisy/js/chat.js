// La conversación con Natalia: la primera pregunta ya está puesta y el resto se escribe solo al verla
const c = document.querySelector('[data-chat]');
if (c && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
  const M = [...c.children], espera = t => new Promise(r => setTimeout(r, t)); c.classList.add('espera'); M[0].classList.add('ve');
  new IntersectionObserver(async ([x], o) => { if (!x.isIntersecting) return; o.disconnect(); await espera(450);
    for (const m of M.slice(1)) { const nat = m.classList.contains('nat'); if (nat) { m.classList.add('escribe'); await espera(750); m.classList.remove('escribe'); } m.classList.add('ve'); await espera(nat ? 950 : 600); } c.classList.add('fin-chat'); }, { rootMargin: '0px 0px -12% 0px' }).observe(M[0]);
}
