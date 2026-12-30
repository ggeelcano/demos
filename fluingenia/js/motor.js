/* Modelo hidráulico 2D inercial (Bates, Horritt y Fewtrell, 2010) sobre malla regular.
   Sin dependencias: lo usan el hilo de cálculo del navegador y las pruebas en Node. */
export const G = 9.81;
// h^(7/3) tabulado cada milímetro: la raíz cúbica en cada cara era lo más caro del paso
const POT = new Float64Array(8001);
for (let i = 0; i <= 8000; i++) POT[i] = Math.pow((i + 0.5) / 1000, 7 / 3);

export class Motor {
  constructor(z, n, dx) {
    this.z = z; this.n = n; this.dx = dx;
    const N = n * n;
    this.h = new Float32Array(N);
    this.qx = new Float32Array(N);   // caudal unitario por la cara este de la celda (m²/s)
    this.qy = new Float32Array(N);   // por la cara sur
    this.hMax = new Float32Array(N);
    this.vMax = new Float32Array(N);
    this.dMax = new Float32Array(N); // máximo de calado × velocidad
    this.v = new Float32Array(N);
    this.manning = 0.04;
    this.arroyo = true; this.llueve = true;
    this.alfa = 0.7;
    this.caudal = 30;                // m³/s
    this.lluvia = 80;                // mm/h
    this.entrada = [];
    this.reinicia();
  }

  reinicia() {
    for (const a of [this.h, this.qx, this.qy, this.hMax, this.vMax, this.dMax, this.v]) a.fill(0);
    this.t = 0; this.dt = 0; this.entrado = 0; this.salido = 0; this.hTope = 0;
  }

  // celdas por las que entra el caudal: las más bajas alrededor del punto
  fijaEntrada(i, j, r = 2) {
    const c = [];
    for (let b = j - r; b <= j + r; b++) for (let a = i - r; a <= i + r; a++)
      if (a >= 0 && b >= 0 && a < this.n && b < this.n) c.push(b * this.n + a);
    c.sort((p, q) => this.z[p] - this.z[q]);
    this.entrada = c.slice(0, 6);
  }

  paso() {
    const { z, h, qx, qy, n, dx } = this;
    const dt = Math.min(1.5, this.alfa * dx / Math.sqrt(G * Math.max(this.hTope, 0.05)));
    const n2 = this.manning * this.manning, gdt = G * dt, idx = 1 / dx;
    const SECO = 0.004;

    // caudales en las caras (todo dentro del bucle: llamando a una función cuesta cinco veces más)
    const cuarto = dx / (4 * dt);
    for (let j = 0; j < n; j++) {
      const f = j * n, sur = j < n - 1;
      for (let i = 0; i < n; i++) {
        const k = f + i, hk = h[k], zk = z[k];
        if (i < n - 1) {
          const hm = h[k + 1];
          if (hk > SECO || hm > SECO) {
            const zm = z[k + 1], ea = zk + hk, eb = zm + hm;
            const hf = (ea > eb ? ea : eb) - (zk > zm ? zk : zm);
            let nq = 0;
            if (hf > SECO) {
              const q = qx[k];
              const p73 = hf < 8 ? POT[(hf * 1000) | 0] : hf * hf * Math.cbrt(hf);
              nq = (q - gdt * hf * (eb - ea) * idx) / (1 + gdt * n2 * (q < 0 ? -q : q) / p73);
              const fr = hf * Math.sqrt(G * hf);                 // Froude como mucho 1
              if (nq > fr) nq = fr; else if (nq < -fr) nq = -fr;
              const lim = (nq > 0 ? hk : hm) * cuarto;          // una cara no vacía más de 1/4 de la celda que da
              if (nq > lim) nq = lim; else if (nq < -lim) nq = -lim;
              if (nq < 1e-7 && nq > -1e-7) nq = 0;              // sin números desnormalizados
            }
            qx[k] = nq;
          } else qx[k] = 0;
        }
        if (sur) {
          const hm = h[k + n];
          if (hk > SECO || hm > SECO) {
            const zm = z[k + n], ea = zk + hk, eb = zm + hm;
            const hf = (ea > eb ? ea : eb) - (zk > zm ? zk : zm);
            let nq = 0;
            if (hf > SECO) {
              const q = qy[k];
              const p73 = hf < 8 ? POT[(hf * 1000) | 0] : hf * hf * Math.cbrt(hf);
              nq = (q - gdt * hf * (eb - ea) * idx) / (1 + gdt * n2 * (q < 0 ? -q : q) / p73);
              const fr = hf * Math.sqrt(G * hf);                 // Froude como mucho 1
              if (nq > fr) nq = fr; else if (nq < -fr) nq = -fr;
              const lim = (nq > 0 ? hk : hm) * cuarto;          // una cara no vacía más de 1/4 de la celda que da
              if (nq > lim) nq = lim; else if (nq < -lim) nq = -lim;
              if (nq < 1e-7 && nq > -1e-7) nq = 0;              // sin números desnormalizados
            }
            qy[k] = nq;
          } else qy[k] = 0;
        }
      }
    }

    // continuidad
    const lluv = this.llueve ? this.lluvia / 1000 / 3600 * dt : 0;
    let tope = 0, caeh = 0;
    for (let j = 0; j < n; j++) {
      const f = j * n;
      for (let i = 0; i < n; i++) {
        const k = f + i;
        const e = (i ? qx[k - 1] : 0) - (i < n - 1 ? qx[k] : 0) + (j ? qy[k - n] : 0) - (j < n - 1 ? qy[k] : 0);
        let nh = h[k] + e * dt * idx + lluv;
        if (nh < 0) nh = 0;
        h[k] = nh;
        caeh += lluv;
      }
    }
    this.entrado += caeh * dx * dx;

    // entrada por el cauce
    if (this.arroyo && this.entrada.length) {
      const sube = Math.min(1, (this.t + dt) / 120);        // hidrograma: rampa de 2 minutos
      const vol = this.caudal * sube * dt;
      const dh = vol / (this.entrada.length * dx * dx);
      for (const k of this.entrada) h[k] += dh;
      this.entrado += vol;
    }

    // salida libre por los bordes (calado normal con pendiente 0,01)
    const s = Math.sqrt(0.01) / this.manning;
    const sale = k => {
      const hk = h[k];
      if (hk <= SECO) return;
      let d = s * Math.pow(hk, 5 / 3) * dt * idx;
      if (d > hk * 0.5) d = hk * 0.5;
      h[k] = hk - d; this.salido += d * dx * dx;
    };
    for (let i = 0; i < n; i++) { sale(i); sale((n - 1) * n + i); }
    for (let j = 1; j < n - 1; j++) { sale(j * n); sale(j * n + n - 1); }

    for (let k = 0; k < h.length; k++) if (h[k] > tope) tope = h[k];
    this.hTope = tope;
    this.t += dt; this.dt = dt;
  }

  // velocidades en el centro de cada celda y envolvente de máximos
  velocidades() {
    const { h, qx, qy, v, n } = this;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const k = j * n + i, hk = h[k];
      if (hk < 0.02) { v[k] = 0; continue; }
      const ux = ((i ? qx[k - 1] : 0) + qx[k]) * 0.5, uy = ((j ? qy[k - n] : 0) + qy[k]) * 0.5;
      const vv = Math.sqrt(ux * ux + uy * uy) / Math.max(hk, 0.05);
      v[k] = vv;
      if (hk > this.hMax[k]) this.hMax[k] = hk;
      if (hk > 0.05) {
        if (vv > this.vMax[k]) this.vMax[k] = vv;
        if (hk * vv > this.dMax[k]) this.dMax[k] = hk * vv;
      }
    }
  }

  volumen() { let s = 0; for (const x of this.h) s += x; return s * this.dx * this.dx; }

  courant() { return this.dt * Math.sqrt(G * this.hTope) / this.dx; }
}
