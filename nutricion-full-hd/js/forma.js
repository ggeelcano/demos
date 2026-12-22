// Medidas del aguacate, compartidas entre la malla y las texturas.
export const HUESO = { x: 0.31, r: 0.425, largo: 1.07 };
export const CARA = { ancho: 2.64, alto: 1.76 };
export function perfil(t) { // t: 0 en el rabillo, PI en la base
  const c = Math.cos(t), s = Math.sin(t);
  return [-1.2 * c + 0.02 * s, 0.815 * Math.pow(s, 0.94) * (1 - 0.225 * c - 0.055 * Math.cos(2 * t))];
}
