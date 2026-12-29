/** Fase de la luna: 0 = nueva, .5 = llena. Mes sinódico medio desde la luna nueva del 6-ene-2000 */
export function luna(d = new Date()) { const p = ((d.getTime() / 864e5 - 10962.7597) / 29.530588853) % 1, f = p < 0 ? p + 1 : p, n = ['luna nueva', 'creciente', 'cuarto creciente', 'gibosa creciente', 'luna llena', 'gibosa menguante', 'cuarto menguante', 'menguante']; return { f, nombre: n[Math.floor(f * 8 + .5) % 8], luz: (1 - Math.cos(f * 6.28318)) / 2 }; }
export function dibujaLuna(f, cls = 'luna') { // disco con la parte iluminada, vista desde aquí: crece por la derecha
  const c = Math.cos(f * 6.28318), cre = f < .5, k = Math.abs(c) * 9, d = cre ? `M10 1A9 9 0 0 1 10 19A${k.toFixed(2)} 9 0 0 ${c > 0 ? 0 : 1} 10 1Z` : `M10 1A9 9 0 0 0 10 19A${k.toFixed(2)} 9 0 0 ${c > 0 ? 1 : 0} 10 1Z`;
  return `<svg class="${cls}" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="9" fill="var(--sombra,#232323)" stroke="currentColor" stroke-width=".9"/><path d="${d}" fill="currentColor"/></svg>`;
}
