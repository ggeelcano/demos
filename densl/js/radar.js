// Radar pedagógico GR36CL: el cartel es su foto y los números son la velocidad real a la que se baja por la página
import { $ } from './web.js';
const D = [
  '..####...######.##....####....####....####....####....####....####....####....####....####....####....##.######...####..',
  '...##.....###....####...##.##......##......##......##......##......##......##......##......##......##....######..######.',
  '..####...######.##....####....##......##......##.....##.....##.....##.....##.....##.....##......##......################',
  '..####...######.##....####....##......##......##......#...####....####........#.......##......####....####....##.######...####..',
  '.....##.....###....####....#.##...##.##...#..##..##..##..#...##.##...##.#....##.################.....##......##......##......##.',
  '.#######.#######.##......##......##.....######..#######.##...##.......##......##......####....####....#####..###.######...####..',
  '...###....####...##......##.....##......##......##.###..#######.###..##.##....####....####....####....#####..###.######...####..',
  '################......##......##.....##......##.....##......##.....##......##......##.....##......##......##......##......##....',
  '..####...######.##....####....####....####....##.##..##...####....####...##..##.##....####....####....####....##.######...####..',
  '..####...######.###..#####....####....####....####....##.##..###.#######..###.##......##......##.....##......##...####....###...',
];
const NX = 22, NY = 17, COL = { v: [70, 255, 110], a: [255, 196, 40], r: [255, 62, 22] };
const LIM = 30, METROS = 10;           // límite de la calle y metros que vale cada pantalla

export function radar(sec) {
  const c = $('canvas', sec), g = c.getContext('2d'), max = $('.max b', sec), dice = $('.max span', sec); if (!g) return;
  const Q = 34; c.width = NX * Q; c.height = NY * Q;
  const bri = Object.fromEntries(Object.entries(COL).map(([k, [r, v, b]]) => { const s = document.createElement('canvas'); s.width = s.height = Q * 2; const x = s.getContext('2d'), d = x.createRadialGradient(Q, Q, 0, Q, Q, Q); d.addColorStop(0, `rgba(${Math.min(255, r + 130)},${Math.min(255, v + 110)},${Math.min(255, b + 90)},1)`); d.addColorStop(.17, `rgba(${r},${v},${b},1)`); d.addColorStop(.30, `rgba(${r},${v},${b},.55)`); d.addColorStop(.5, `rgba(${r},${v},${b},.13)`); d.addColorStop(1, `rgba(${r},${v},${b},0)`); x.fillStyle = d; x.fillRect(0, 0, Q * 2, Q * 2); return [k, s]; }));
  const meta = new Uint8Array(NX * NY), nivel = new Float32Array(NX * NY); let tinta = 'v';
  const pone = (x, y) => { if (x >= 0 && y >= 0 && x < NX && y < NY) meta[y * NX + x] = 1; };
  const numero = n => { meta.fill(0); const s = String(n), x0 = s.length > 1 ? 2 : 7; [...s].forEach((d, i) => { const m = D[+d]; for (let k = 0; k < 128; k++) if (m[k] === '#') pone(x0 + i * 10 + k % 8, k >> 3); }); };
  const cara = bien => { meta.fill(0); for (let y = 0; y < 17; y++) for (let x = 0; x < 17; x++) { const u = x - 8, v = y - 8, r = Math.hypot(u, v); if (r > 7.1 && r < 8.5) pone(x + 2, y); if ((Math.abs(u) === 3) && (v === -3 || v === -2)) pone(x + 2, y); } for (let u = -4; u <= 4; u++) { const v = bien ? 4 - Math.round(u * u / 6) : 2 + Math.round(u * u / 6); pone(u + 10, v + 8); if (Math.abs(u) < 3) pone(u + 10, v + 8 + (bien ? 0 : 0)); } };
  function pinta(dt) {
    let vivo = false; g.globalCompositeOperation = 'source-over'; g.fillStyle = '#050607'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = 'rgba(150,160,170,.12)';
    for (let i = 0; i < meta.length; i++) { const x = (i % NX + .5) * Q, y = ((i / NX | 0) + .5) * Q; g.beginPath(); g.arc(x, y, 3.4, 0, 7); g.fill(); }
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < meta.length; i++) { const d = meta[i] - nivel[i]; if (Math.abs(d) > .01) { nivel[i] += d * Math.min(1, dt * (d > 0 ? 40 : 60)); vivo = true; } if (nivel[i] > .02) { g.globalAlpha = nivel[i]; g.drawImage(bri[tinta], (i % NX - .5) * Q, ((i / NX | 0) - .5) * Q); } }
    g.globalAlpha = 1; return vivo;
  }
  let y = scrollY, t = 0, v = 0, pico = 0, total = 0, parado = 0, cambio = 0, dentro = false, corre = false, muestra = -1, movido = false;
  cara(true); nivel.set(meta); pinta(0);
  function paso(now) {
    if (!dentro) { corre = false; return; } requestAnimationFrame(paso);
    const dt = (now - t) / 1000; if (dt < .03) return; t = now; if (dt > .4) { y = scrollY; return; }
    const d = Math.abs(scrollY - y); y = scrollY; if (d > innerHeight * .9) return;   // un salto a otra parte de la página no es velocidad
    const km = d / innerHeight * METROS / dt * 3.6; v += (km - v) * (km > v ? .4 : .22);
    if (v > 2.5) { movido = true; parado = now; const n = Math.min(99, Math.round(v)); pico = Math.max(pico, n); if (n > total) { total = n; max.textContent = n; dice.textContent = n <= LIM ? 'Vas dentro del límite.' : 'Te has pasado del límite de 30.'; }
      if (now - cambio > 230 && n !== muestra) { muestra = n; cambio = now; tinta = n <= LIM ? 'v' : n <= 40 ? 'a' : 'r'; numero(n); } }
    else if (movido && now - parado > 420 && muestra !== -2) { muestra = -2; const bien = pico <= LIM; tinta = bien ? 'v' : 'r'; cara(bien); pico = 0; }
    pinta(dt);
  }
  new IntersectionObserver(e => { dentro = e[e.length - 1].isIntersecting; if (dentro && !corre) { corre = true; y = scrollY; t = performance.now(); requestAnimationFrame(paso); } }).observe(sec);
}
