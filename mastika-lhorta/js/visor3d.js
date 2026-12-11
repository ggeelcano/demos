// «Tu caja»: la caja de madera que se llena con lo que eliges.
import * as THREE from 'three';
import { lienzo, crearCaja, Pila, CAJA } from './caja3d.js';
import { DE, modelo } from './verduras3d.js';
import { FONDO } from './foto3d.js';

const HOJA = /lechuga|col[A-Z]|acelga|espinaca|kale|escarola|apio|cardo|hierba|romero|laurel|pakChoi|puerro|cebollaTierna|huevos/;
const MAX = 52;
export function crearVisor(cont) {
  const L = lienzo(cont, { fov: 26, yaw: .35 }); Object.assign(L.vista, { x: 0, y: .5, z: 0, ancho: 7, alto: 5.2, inc: .62 });
  L.fondo('#fffdf7', '#e6dcc4', true); const caja = crearCaja(); L.mesa.add(caja); const pila = new Pila({ alto: 4.4 }); caja.add(pila.raiz);
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), g = x.createRadialGradient(128, 128, 20, 128, 128, 128); g.addColorStop(0, 'rgba(60,42,18,.55)'); g.addColorStop(.5, 'rgba(60,42,18,.24)'); g.addColorStop(1, 'rgba(60,42,18,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  const s = new THREE.Mesh(new THREE.PlaneGeometry(9.4, 6.8).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false })); s.position.y = -.08; L.mesa.add(s);
  L.alFrame.push(dt => { FONDO.value.set(0, 1.35, 1); pila.paso(dt); }); let clave = '', hay = new Map();
  const piezas = (id, q) => { const d = DE[id]; if (!d) return 0; return Math.max(1, Math.round((d[1] || 1) * q)); };
  return Object.assign(L, {
    pila,
    async prepara() { // compila los materiales antes de que caiga nada, para que no dé tirones
      const g = new THREE.Group(); for (const k of ['patata', 'tomate', 'lechugaRomana', 'pimientoRojo', 'apio', 'huevos', 'zanahoriaManojo', 'botella']) g.add(modelo(k, 1).grupo); L.esc.add(g); const p = L.arranca(); await p; L.esc.remove(g);
    },
    poner(lista, k) {
      if (k !== clave) { pila.vaciar(); hay = new Map(); clave = k; }
      const quiere = new Map(lista.map(([id, q]) => [id, piezas(id, q)])); let total = 0; for (const n of hay.values()) total += n;
      for (const [id, n] of [...hay]) { const m = quiere.get(id) || 0; for (let i = n; i > m; i--) { pila.quitar(id); total--; } if (m < n) m ? hay.set(id, m) : hay.delete(id); }
      const nuevas = []; for (const [id, m] of quiere) for (let i = hay.get(id) || 0; i < m && total < MAX; i++) { nuevas.push(id); hay.set(id, i + 1); total++; }
      nuevas.sort((a, b) => HOJA.test(DE[a][0]) - HOJA.test(DE[b][0])); nuevas.forEach((id, i) => pila.poner(DE[id][0], id, 1 + i % 3)); L.pedir();
    },
    sacudir() { pila.sacudir(); L.pedir(); },
  });
}
