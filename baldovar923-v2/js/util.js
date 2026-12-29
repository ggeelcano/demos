export const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), suave = (a, b, v) => { const t = lim((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
