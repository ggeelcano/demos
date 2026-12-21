/* Dibujos a escala: todo en centímetros, visto de lado y mirando a la derecha. */
(function (raiz) {
  const r = n => Math.round(n * 10) / 10;

  function rueda(x, radio) {
    return `<circle cx="${r(x)}" cy="${-radio}" r="${radio}" class="s-goma"/><circle cx="${r(x)}" cy="${-radio}" r="${r(radio * 0.56)}" class="s-llanta"/>`;
  }
  function vent(x1, y1, x2, y2) {
    return `<rect x="${r(x1)}" y="${r(-y2)}" width="${r(x2 - x1)}" height="${r(y2 - y1)}" rx="6" class="s-cristal"/>`;
  }
  function pol(p) {
    return `<polygon points="${p.map(q => r(q[0]) + ',' + r(-q[1])).join(' ')}" class="s-cristal"/>`;
  }
  const P = (x, y) => `${r(x)} ${r(-y)}`;

  // Morro de furgón, común a campers y perfiladas
  function morro(L) {
    return `L ${P(L - 72, 144)} Q ${P(L - 24, 130)} ${P(L - 9, 102)} L ${P(L - 1, 66)} Q ${P(L, 36)} ${P(L - 14, 34)}`;
  }

  function camper(L, H) {
    const c = `<path class="s-chapa" d="M ${P(8, 34)} L ${P(2, 62)} Q ${P(0, 150)} ${P(9, H - 26)} Q ${P(13, H)} ${P(38, H)} L ${P(L - 186, H)} Q ${P(L - 150, H - 2)} ${P(L - 134, H - 26)} ${morro(L)} Z"/>`;
    const t = Math.min(204, H - 48);
    return c +
      `<path class="s-faja" d="M ${P(4, 96)} L ${P(L - 180, 96)} L ${P(L - 180, 106)} L ${P(3, 106)} Z"/>` +
      vent(34, 146, 128, t) + vent(L - 288, 146, L - 196, t) +
      pol([[L - 172, t], [L - 138, t], [L - 90, 148], [L - 172, 148]]) +
      `<path class="s-junta" d="M ${P(L - 298, 42)} L ${P(L - 298, H - 34)} M ${P(L - 184, 42)} L ${P(L - 184, H - 34)} M ${P(L - 82, 52)} L ${P(L - 82, 138)}"/>` +
      rueda(104, 35) + rueda(L - 96, 35);
  }

  function perfilada(L, H) {
    const c = `<path class="s-chapa" d="M ${P(10, 42)} L ${P(2, 60)} L ${P(0, H - 34)} Q ${P(1, H - 6)} ${P(28, H - 4)} L ${P(L - 232, H - 2)} Q ${P(L - 160, H)} ${P(L - 112, H - 58)} Q ${P(L - 104, H - 72)} ${P(L - 122, H - 76)} ${morro(L)} Z"/>`;
    const top = H - 84;
    return c +
      `<path class="s-faja" d="M ${P(1, 104)} L ${P(L - 178, 104)} L ${P(L - 178, 116)} L ${P(1, 116)} Z"/>` +
      vent(38, 156, 128, 214) + vent(L - 372, 156, L - 318, 214) +
      pol([[L - 170, top], [L - 128, top], [L - 90, 148], [L - 170, 148]]) +
      `<path class="s-junta" d="M ${P(L - 296, 46)} L ${P(L - 296, 236)} L ${P(L - 236, 236)} L ${P(L - 236, 46)} M ${P(L - 180, 42)} L ${P(L - 180, H - 60)} M ${P(L - 82, 52)} L ${P(L - 82, 138)}"/>` +
      vent(L - 286, 168, L - 246, 222) +
      rueda(L > 720 ? 176 : 142, 35) + rueda(L - 96, 35);
  }

  function integral(L, H) {
    const c = `<path class="s-chapa" d="M ${P(10, 40)} L ${P(2, 60)} L ${P(0, H - 34)} Q ${P(1, H - 6)} ${P(30, H - 4)} L ${P(L - 120, H - 2)} Q ${P(L - 58, H - 4)} ${P(L - 44, H - 52)} L ${P(L - 12, 136)} Q ${P(L, 84)} ${P(L - 4, 52)} Q ${P(L - 8, 36)} ${P(L - 24, 36)} Z"/>`;
    return c +
      `<path class="s-faja" d="M ${P(1, 104)} L ${P(L - 6, 104)} L ${P(L - 8, 116)} L ${P(1, 116)} Z"/>` +
      vent(44, 158, 138, 216) + vent(L - 400, 158, L - 330, 216) +
      pol([[L - 176, H - 74], [L - 66, H - 74], [L - 30, 146], [L - 176, 146]]) +
      `<path class="s-junta" d="M ${P(L - 306, 46)} L ${P(L - 306, 238)} L ${P(L - 246, 238)} L ${P(L - 246, 46)}"/>` +
      vent(L - 296, 170, L - 256, 224) +
      rueda(L > 760 ? 196 : 164, 36) + rueda(L - 112, 36);
  }

  function caravana(L, H, caja) {
    const C = caja || L - 130;
    const eje = C * 0.47;
    return `<path class="s-lanza" d="M ${P(C - 40, 52)} L ${P(L - 6, 46)}"/><path class="s-lanza s-fina" d="M ${P(L - 58, 48)} L ${P(L - 58, 14)}"/><circle cx="${r(L - 58)}" cy="-11" r="11" class="s-goma"/>` +
      `<path class="s-chapa" d="M ${P(16, 42)} Q ${P(2, 44)} ${P(3, 96)} L ${P(16, H - 34)} Q ${P(22, H - 4)} ${P(58, H - 3)} L ${P(C - 118, H)} Q ${P(C - 62, H - 2)} ${P(C - 42, H - 58)} L ${P(C - 2, 112)} Q ${P(C, 46)} ${P(C - 18, 42)} Z"/>` +
      `<path class="s-faja" d="M ${P(5, 100)} L ${P(C - 4, 100)} L ${P(C - 7, 110)} L ${P(7, 110)} Z"/>` +
      vent(44, 142, 126, 200) + vent(C * 0.56 + 80, 142, Math.min(C * 0.56 + 160, C - 58), 200) +
      `<path class="s-junta" d="M ${P(C * 0.56, 46)} L ${P(C * 0.56, 222)} L ${P(C * 0.56 + 60, 222)} L ${P(C * 0.56 + 60, 46)}"/>` +
      rueda(eje, 32);
  }

  function dibujo(v) {
    if (v.clase === 'camper') return camper(v.L, v.H);
    if (v.clase === 'integral') return integral(v.L, v.H);
    if (v.clase === 'caravana') return caravana(v.L, v.H, v.caja);
    return perfilada(v.L, v.H);
  }

  // Persona de 1,75 m para dar escala
  function persona(x) {
    return `<g class="s-persona" transform="translate(${r(x)} 0)"><circle cx="0" cy="-163" r="12"/><path d="M -15 -146 Q 0 -152 15 -146 Q 20 -142 21 -128 L 23 -88 Q 20 -82 16 -88 L 13 -118 L 13 -84 L 11 -4 Q 6 2 2 -4 L 0 -74 L -2 -4 Q -6 2 -11 -4 L -13 -84 L -13 -118 L -16 -88 Q -20 -82 -23 -88 L -21 -128 Q -20 -142 -15 -146 Z"/></g>`;
  }

  const api = { dibujo, persona };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  raiz.Silueta = api;
})(typeof window !== 'undefined' ? window : globalThis);
