export const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), suave = (a, b, v) => { const t = lim((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
/** La botella en una pantalla de pie: a la derecha del nombre y, en móvil, sin tocar el logo de la cabecera (acaba a 206 px) ni salirse por el otro lado. `base` es donde apoya */
export function dePie(W, alto, base) {
  if (W >= 360 && W < 760) alto = Math.min(alto, (W - 222) / .1846);
  return { alto, arriba: base - alto, x: W >= 760 ? W * .7 : W < 360 ? W * .64 : Math.max(W * .64, Math.min(214 + .0496 * alto, W - .135 * alto - 8)) };
}
