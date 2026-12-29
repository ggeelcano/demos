// Último día de entrega: 7 días hábiles contados desde el siguiente a la confirmación, con la fecha de Madrid
const FIESTAS = ['01-01', '01-06', '05-01', '08-15', '10-12', '11-01', '12-06', '12-08', '12-25'], iso = f => f.toISOString().slice(0, 10), mas = (f, n) => new Date(+f + n * 864e5);
function pascua(a) { const g = a % 19, c = a / 100 | 0, h = (c - (c / 4 | 0) - ((8 * c + 13) / 25 | 0) + 19 * g + 15) % 30, i = h - (h / 28 | 0) * (1 - (29 / (h + 1) | 0) * ((21 - g) / 11 | 0)), l = i - (a + (a / 4 | 0) + i + 2 - c + (c / 4 | 0)) % 7, m = 3 + ((l + 40) / 44 | 0); return new Date(Date.UTC(a, m - 1, l + 28 - 31 * (m / 4 | 0))); }
const habil = f => f.getUTCDay() % 6 > 0 && !FIESTAS.includes(iso(f).slice(5)) && iso(f) !== iso(mas(pascua(f.getUTCFullYear()), -2));
export function limite(ahora = new Date(), dias = 7) { let f = new Date(new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Madrid' }).format(ahora) + 'T00:00Z'); while (dias) { f = mas(f, 1); if (habil(f)) dias--; } return f; }
export const enLetra = f => f.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).replace(',', '');
