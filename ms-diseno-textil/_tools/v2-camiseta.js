// v2: a partir de la camiseta negra lisa de su web (_src/v2/9c4cb25b.png) genera las capas del generador:
//   img/tee-mask.webp           silueta (alfa) para pintar cualquier color con CSS mask
//   img/tee-shade-{f,b}.webp    sombras (gris) que se multiplican sobre el color
//   img/tee-light-{f,b}.webp    brillos (blanco con alfa) en modo screen, para que las oscuras tengan pliegues
// La espalda (b) es la delantera con el cuello rehecho (en la espalda no se ve el hueco ni el ribete delantero) y en espejo.
// Uso: node _tools/v2-camiseta.js [--prueba]  → con --prueba saca _src/v2/tee-prueba.jpg con varios colores.
const fs = require('fs'), path = require('path');
const sharp = require('C:/Users/josug/workspace/node_modules/sharp');
const ROOT = path.join(__dirname, '..'), SRC = path.join(ROOT, '_src', 'v2', '9c4cb25b.png'), OUT = path.join(ROOT, 'img');
const N = 900; // lado final
(async () => {
  const { data, info } = await sharp(SRC).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width, H = info.height, P = W * H; // 1024
  const L = new Float32Array(P);
  for (let i = 0; i < P; i++) L[i] = 0.2126 * data[i * 3] + 0.7152 * data[i * 3 + 1] + 0.0722 * data[i * 3 + 2];
  const A = new Float32Array(P);
  for (let i = 0; i < P; i++) A[i] = Math.min(1, Math.max(0, (232 - L[i]) / (232 - 90)));
  // desenfoque suave (caja 3x3 dos pasadas) para quitar el grano exagerado de la tela
  // solo promedia píxeles de tela (sin el fondo blanco), para que el canto no salga claro: en el giro 3D se estira y se veía una raya blanca
  const blur = src => { let a = src; for (let pass = 0; pass < 2; pass++) { const b = new Float32Array(P); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let s = 0, n = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue; const j = yy * W + xx; if (A[j] <= 0.98) continue; s += a[j]; n++; } b[y * W + x] = n ? s / n : a[y * W + x]; } a = b; } return a; };
  const tela = []; for (let i = 0; i < P; i++) if (A[i] > 0.99) tela.push(L[i]);
  tela.sort((a, b) => a - b);
  const q = p => tela[Math.floor(p * (tela.length - 1))];
  const lo = q(0.02), mid = q(0.5), hi = q(0.985);
  console.log('tela L: p2', lo.toFixed(1), 'p50', mid.toFixed(1), 'p98.5', hi.toFixed(1));
  const shadeOf = l => 0.70 + 0.30 * Math.pow(Math.min(1, Math.max(0, (l - lo) / (hi - lo))), 0.55);
  const lightOf = l => Math.min(1, Math.max(0, (l - mid) / (hi - mid))) * 0.18;
  const guardar = async (lum, sufijo) => {
    const Ls = blur(lum);
    const sh = Buffer.alloc(P * 4), li = Buffer.alloc(P * 4), mk = Buffer.alloc(P * 4);
    for (let i = 0; i < P; i++) {
      const a = Math.round(A[i] * 255);
      // en el borde (alfa parcial) el tono mezcla fondo blanco: usar el de la tela
      const l = A[i] > 0.98 ? Ls[i] : mid;
      const s = Math.round(shadeOf(l) * 255);
      sh[i * 4] = sh[i * 4 + 1] = sh[i * 4 + 2] = s; sh[i * 4 + 3] = a;
      li[i * 4] = li[i * 4 + 1] = li[i * 4 + 2] = 255; li[i * 4 + 3] = Math.round(lightOf(l) * A[i] * 255);
      mk[i * 4 + 3] = a;
    }
    const raw = { raw: { width: W, height: H, channels: 4 } };
    await sharp(sh, raw).resize(N, N).webp({ quality: 82, alphaQuality: 100 }).toFile(path.join(OUT, `tee-shade-${sufijo}.webp`));
    await sharp(li, raw).resize(N, N).webp({ quality: 82, alphaQuality: 90 }).toFile(path.join(OUT, `tee-light-${sufijo}.webp`));
    if (sufijo === 'f') await sharp(mk, raw).resize(N, N).webp({ lossless: true }).toFile(path.join(OUT, 'tee-mask.webp'));
  };
  await guardar(L, 'f');
  // ---- espalda: rehacer el cuello (coordenadas de la foto de 1024 px, medidas sobre la ampliación) ----
  const Lp = Float32Array.from(L);
  const cx = 516, cy = 80, rx = 129, ry = 142;               // óvalo del ribete delantero (borde exterior)
  const seam = x => 127 - 0.0016 * (x - cx) * (x - cx);       // costura del ribete de la espalda
  const F = 7;                                                // difuminado del borde
  for (let x = cx - rx - F; x <= cx + rx + F; x++) {
    const dx = (x - cx) / rx; const dentro = Math.abs(dx) < 1;
    const yBot = dentro ? cy + ry * Math.sqrt(1 - dx * dx) : cy;
    const yTop = seam(x) + 2;
    for (let y = Math.floor(yTop - F); y <= Math.ceil(yBot + F); y++) {
      if (y < 0 || y >= H) continue;
      // distancia (aprox.) al borde de la zona: arriba, abajo y lados
      const dIn = Math.min(y - (yTop - F), (yBot + F) - y, (1 - Math.abs(dx)) * rx + F);
      if (dIn <= 0) continue;
      const w = Math.min(1, dIn / (2 * F));
      const ySrc = Math.min(H - 1, Math.round(yBot + (yBot - y) + 10)); // reflejo de la tela de debajo
      const i = y * W + x;
      Lp[i] = Lp[i] * (1 - w) + L[ySrc * W + x] * w;
    }
  }
  // costura del ribete de la espalda, un pelo más marcada
  for (let x = cx - rx + 14; x <= cx + rx - 14; x++) { const y = Math.round(seam(x)); for (const [d, k] of [[0, 5], [1, 2]]) { const i = (y + d) * W + x; Lp[i] = Math.max(lo - 2, Lp[i] - k); } }
  // espejo
  const Lb = new Float32Array(P);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) Lb[y * W + x] = Lp[y * W + (W - 1 - x)];
  const Aorig = A.slice(); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) A[y * W + x] = Aorig[y * W + (W - 1 - x)];
  await guardar(Lb, 'b');
  A.set(Aorig);
  console.log('capas OK', N + 'x' + N);
  if (process.argv.includes('--prueba')) {
    const colores = ['#111111', '#f4f4f5', '#e10600', '#1e293b', '#facc15', '#9ca3af', '#16a34a', '#d6c3a5'];
    const S = +(process.env.S || 300), comps = [];
    for (const [fila, suf] of [[0, 'f'], [1, 'b']]) {
      const sh = await sharp(path.join(OUT, `tee-shade-${suf}.webp`)).resize(S, S).ensureAlpha().raw().toBuffer();
      const li = await sharp(path.join(OUT, `tee-light-${suf}.webp`)).resize(S, S).ensureAlpha().raw().toBuffer();
      colores.forEach((c, j) => {
        const r = parseInt(c.slice(1, 3), 16), g = parseInt(c.slice(3, 5), 16), b = parseInt(c.slice(5, 7), 16);
        const out = Buffer.alloc(S * S * 3);
        for (let i = 0; i < S * S; i++) {
          const a = sh[i * 4 + 3] / 255, s = sh[i * 4] / 255, la = li[i * 4 + 3] / 255;
          [r, g, b].forEach((v, ch) => { let col = v / 255 * s; col = 1 - (1 - col) * (1 - la); out[i * 3 + ch] = Math.round((col * a + 0.96 * (1 - a)) * 255); });
        }
        comps.push({ input: out, raw: { width: S, height: S, channels: 3 }, left: j * S, top: fila * S });
      });
    }
    await sharp({ create: { width: colores.length * S, height: 2 * S, channels: 3, background: '#f5f5f5' } }).composite(comps).jpeg({ quality: 85 }).toFile(path.join(ROOT, '_src', 'v2', 'tee-prueba.jpg'));
    console.log('prueba en _src/v2/tee-prueba.jpg');
  }
})();
