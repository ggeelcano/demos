// Despiece de olla rápida en 3D para la portada de Electricalia (muestra v2).
// La olla está dibujada a mano con three.js; las piezas, modelos, precios y existencias salen de su catálogo (window.PRODUCTOS y window.CATS).
// Gira sola; se para al tocarla o arrastrarla y vuelve a girar a los 3 s. Al pulsar una pieza (en la olla o en la lista) se ve su repuesto.
import * as THREE from './vendor/three.module.min.js';

const P = window.PRODUCTOS || [], C = window.CATS || [], T = window.TIENDA || {};
const main = document.getElementById('main');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const eur = n => n.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';

// ---------- catálogo: marcas, modelos y tipo de pieza ----------
const hijos = s => C.filter(c => c.pa === s && !c.oculta);
const rama = s => [s, ...hijos(s).flatMap(c => rama(c.s))];
const MARCAS = hijos('repuestos-ollas').filter(c => c.s !== 'otros-repuestos-cocina');
const enCats = set => P.filter(p => (p.c || []).some(c => set.has(c)));
const TODAS = enCats(new Set(MARCAS.flatMap(m => rama(m.s))));

function tipo(nombre) {
  const n = norm(nombre);
  if (/seguridad|indicador|fusible/.test(n)) return 'seguridad';
  if (/^mango.*cuerpo/.test(n)) return 'mango-cuerpo';
  if (/^mango/.test(n)) return 'mango-tapa';
  if (/capuch|sombrerete|^valvula|regulador|pomo de valvula|^junta (de )?valvula/.test(n)) return 'valvula';
  if (/junta|goma/.test(n)) return 'junta';
  if (/chimenea/.test(n)) return 'chimenea';
  if (/^asa|tornillo asa/.test(n)) return 'asa';
  if (/pulsador|corredera|una y muelle|bolqueo/.test(n)) return 'cierre';
  if (/^pomo|tornillo pomo/.test(n)) return 'pomo';
  if (/cono|husillo|tuerca|puente|roldana/.test(n)) return 'puente';
  return 'otras';
}
const PIEZAS = {
  'valvula': 'Válvula de funcionamiento', 'seguridad': 'Válvula de seguridad', 'junta': 'Junta de la tapa', 'chimenea': 'Chimenea',
  'mango-tapa': 'Mango de la tapa', 'mango-cuerpo': 'Mango del cuerpo', 'cierre': 'Pulsador y cierre', 'asa': 'Asas',
  'pomo': 'Pomo', 'puente': 'Puente, husillo y cono', 'otras': 'Otras piezas',
};
const ORDEN = Object.keys(PIEZAS);
const TIPO = new Map(TODAS.map(p => [p.id, tipo(p.n)]));
const nombreModelo = (c, marca) => c.n.replace(/^(olla|modelo)\s+/i, '').replace(new RegExp('^' + marca.n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s+', 'i'), '').replace(/^./, x => x.toUpperCase());

// ---------- estado ----------
const E = { marca: null, modelo: null, pieza: null };
function conjunto() {
  if (E.modelo) return enCats(new Set(rama(E.modelo)));
  if (E.marca) return enCats(new Set(rama(E.marca)));
  return TODAS;
}
// Olla de puente (las convencionales: pomo, husillo y cono) u olla de mango (las modernas)
function forma(lista) {
  if (['pomo', 'puente'].includes(E.pieza)) return 'puente';
  if (['mango-tapa', 'mango-cuerpo', 'cierre'].includes(E.pieza)) return 'mango';
  if (!E.modelo) return 'mango';
  const ts = new Set(lista.map(p => TIPO.get(p.id)));
  return (ts.has('pomo') || ts.has('puente')) && !ts.has('mango-tapa') ? 'puente' : 'mango';
}

// ---------- HTML de la sección ----------
const marcaN = m => enCats(new Set(rama(m.s))).length;
const sec = document.createElement('section');
sec.className = 'dsp';
sec.setAttribute('aria-labelledby', 'dsp-h1');
sec.innerHTML = `
  <div class="cont dsp-in">
    <div class="dsp-cab">
      <h1 id="dsp-h1">Repuestos para tu olla rápida</h1>
      <p>Elige la marca y el modelo de tu olla. La ves por piezas y, en cada una, el repuesto que le vale con su precio. ${TODAS.length} repuestos de ${MARCAS.length} marcas.</p>
    </div>
    <div class="dsp-3d" aria-label="Olla rápida por piezas">
      <canvas role="img" aria-label="Olla rápida en 3D, separada por piezas"></canvas>
      <div class="dsp-puntos"></div>
      <div class="dsp-bajo">
        <span class="dsp-ayuda" aria-hidden="true">Arrastra para girarla y pulsa una pieza</span>
        <button class="dsp-montar" type="button" aria-pressed="false">Montar la olla</button>
      </div>
    </div>
    <div class="dsp-form">
      <div class="dsp-campo"><span class="dsp-et" id="dsp-et-marca">Marca</span>
        <div class="dsp-marcas" role="group" aria-labelledby="dsp-et-marca">${MARCAS.map(m => `<button type="button" data-marca="${m.s}" aria-pressed="false">${esc(m.n)} <small>${marcaN(m)}</small></button>`).join('')}</div></div>
      <div class="dsp-campo"><label class="dsp-et" for="dsp-modelo">Modelo</label>
        <select id="dsp-modelo" disabled><option value="">Elige antes la marca</option></select></div>
      <div class="dsp-campo"><span class="dsp-et" id="dsp-et-pieza">Pieza</span>
        <ul class="dsp-piezas" aria-labelledby="dsp-et-pieza"></ul></div>
      <p class="dsp-tel">¿No sabes el modelo? Llámanos al <a href="tel:+34954519521">954 51 95 21</a> y te decimos qué pieza le vale.</p>
    </div>
  </div>
  <div class="dsp-res" id="dsp-res" hidden><div class="cont"><div class="sec-cab"><h2 aria-live="polite"></h2><a class="dsp-vertodo" href="#"></a></div><div class="rejilla dsp-lista"></div></div></div>`;
main.prepend(sec);
const $ = s => sec.querySelector(s), $$ = s => [...sec.querySelectorAll(s)];

function tarjeta(p) {
  const url = `producto.html?p=${encodeURIComponent(p.s)}`;
  const vs = p.v || [];
  const ps = (vs.filter(v => v.st !== 'ago').length ? vs.filter(v => v.st !== 'ago') : vs).map(v => v.p);
  const min = ps.length ? Math.min(...ps) : p.p, max = ps.length ? Math.max(...ps) : p.p;
  const boton = p.st === 'ago' ? `<a class="btn bsec" href="${url}">Ver producto</a>`
    : vs.length > 1 ? `<a class="btn bsec" href="${url}">${esc(T.textoElegir || 'Elegir opción')}</a>`
      : `<button class="btn" type="button" data-add="${p.id}" data-var="${vs[0]?.id || 0}">Añadir a la cesta</button>`;
  const [w, h] = p.wh || [600, 600];
  return `<article class="tarj">
    <a class="tarj-img" href="${url}" tabindex="-1" aria-hidden="true">${p.st === 'ago' ? '<span class="sello ago">Agotado</span>' : ''}<img src="${esc(p.i[0])}" alt="" loading="lazy" width="${w}" height="${h}"></a>
    <div class="tarj-txt"><h3><a href="${url}">${esc(p.n)}</a></h3>
      <p class="disp ${p.st}">${p.st === 'ago' ? 'Agotado' : 'En stock'}</p>
      <p class="precio">${min !== max ? '<span class="desde">desde</span>' : ''}${eur(min)}<span class="iva">IVA incl.</span></p>${boton}</div></article>`;
}

function pintar() {
  const lista = conjunto();
  // marcas
  $$('[data-marca]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.marca === E.marca)));
  // modelos
  const sel = $('#dsp-modelo');
  if (E.marca) {
    const m = MARCAS.find(x => x.s === E.marca), ms = hijos(E.marca);
    sel.disabled = !ms.length;
    sel.innerHTML = `<option value="">${ms.length ? `Todos los modelos (${marcaN(m)})` : `${esc(m.n)}: sin modelos (${marcaN(m)})`}</option>` +
      ms.map(c => [c, enCats(new Set(rama(c.s))).length]).filter(x => x[1]).sort((a, b) => nombreModelo(a[0], m).localeCompare(nombreModelo(b[0], m), 'es'))
        .map(([c, n]) => `<option value="${c.s}"${c.s === E.modelo ? ' selected' : ''}>${esc(nombreModelo(c, m))} (${n})</option>`).join('');
  } else { sel.disabled = true; sel.innerHTML = '<option value="">Elige antes la marca</option>'; }
  // piezas con repuestos en la selección
  const cuenta = {}; lista.forEach(p => { const t = TIPO.get(p.id); cuenta[t] = (cuenta[t] || 0) + 1; });
  if (E.pieza && !cuenta[E.pieza]) E.pieza = null;
  $('.dsp-piezas').innerHTML = ORDEN.filter(t => cuenta[t]).map(t => `<li><button type="button" data-pieza="${t}" aria-pressed="${t === E.pieza}">${PIEZAS[t]} <small>${cuenta[t]}</small></button></li>`).join('');
  // olla
  OLLA?.poner(forma(lista), new Set(Object.keys(cuenta)), E.pieza);
  // resultados
  const res = $('#dsp-res');
  if (!E.marca && !E.pieza) { res.hidden = true; return; }
  const elegidos = lista.filter(p => !E.pieza || TIPO.get(p.id) === E.pieza)
    .sort((a, b) => (a.st === 'ago') - (b.st === 'ago') || ORDEN.indexOf(TIPO.get(a.id)) - ORDEN.indexOf(TIPO.get(b.id)) || a.p - b.p);
  const marca = MARCAS.find(x => x.s === E.marca), modelo = E.modelo && C.find(c => c.s === E.modelo);
  const donde = modelo ? `${marca.n} ${nombreModelo(modelo, marca)}` : marca ? marca.n : 'todas las marcas';
  $('#dsp-res h2').textContent = `${E.pieza ? PIEZAS[E.pieza] : 'Repuestos'} · ${donde} (${elegidos.length})`;
  const va = $('.dsp-vertodo');
  const cat = E.modelo || E.marca || 'repuestos-ollas';
  va.href = `tienda.html?c=${encodeURIComponent(cat)}`; va.textContent = `Ver todos los repuestos de ${donde === 'todas las marcas' ? 'ollas' : donde}`;
  $('.dsp-lista').innerHTML = elegidos.slice(0, 12).map(tarjeta).join('');
  res.hidden = false;
}

sec.addEventListener('click', e => {
  const m = e.target.closest('[data-marca]');
  if (m) { E.marca = E.marca === m.dataset.marca ? null : m.dataset.marca; E.modelo = null; pintar(); return; }
  const p = e.target.closest('[data-pieza]');
  if (p) { elegirPieza(E.pieza === p.dataset.pieza ? null : p.dataset.pieza, true); return; }
  if (e.target.closest('.dsp-montar')) OLLA?.alternar();
});
$('#dsp-modelo').addEventListener('change', e => { E.modelo = e.target.value || null; pintar(); });
function elegirPieza(t, bajar) {
  E.pieza = t; pintar();
  if (t && bajar && matchMedia('(max-width: 999px)').matches) $('#dsp-res').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
}

// ---------- la olla en 3D ----------
let OLLA = null;
try { OLLA = olla3d($('.dsp-3d'), t => elegirPieza(t, true)); } catch (err) { console.warn(err); sec.classList.add('sin-3d'); }
pintar();

function olla3d(caja, alPulsar) {
  const canvas = caja.querySelector('canvas');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(estudio(), 0.02).texture; pm.dispose();
  const luz = new THREE.DirectionalLight(0xffffff, 1.4); luz.position.set(-3, 6, 5); scene.add(luz);
  const contra = new THREE.DirectionalLight(0xbcd2ff, 0.9); contra.position.set(4, 3, -5); scene.add(contra);
  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 100);

  // materiales (uno por pieza, para poder iluminar solo la elegida)
  const MAT = {
    acero: () => new THREE.MeshPhysicalMaterial({ color: 0xdfe3e8, metalness: 1, roughness: 0.13, side: THREE.DoubleSide }),
    satinado: () => new THREE.MeshPhysicalMaterial({ color: 0xc9ced4, metalness: 1, roughness: 0.42, side: THREE.DoubleSide }),
    negro: () => new THREE.MeshPhysicalMaterial({ color: 0x222529, metalness: 0, roughness: 0.38, clearcoat: 0.6, clearcoatRoughness: 0.3 }),
    goma: () => new THREE.MeshPhysicalMaterial({ color: 0x3a3e44, metalness: 0, roughness: 0.75 }),
    rojo: () => new THREE.MeshPhysicalMaterial({ color: 0xc23a22, metalness: 0, roughness: 0.35, clearcoat: 0.5 }),
    amarillo: () => new THREE.MeshPhysicalMaterial({ color: 0xe2a90f, metalness: 0, roughness: 0.4, clearcoat: 0.4 }),
  };
  const torno = (pts, mat, seg = 96) => new THREE.Mesh(new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg), mat);
  const cil = (rt, rb, h, mat, seg = 48) => new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);

  // mango alargado (de lado, en XY) con cantos redondeados
  function mango(largo, alto, ancho, mat) {
    const s = new THREE.Shape();
    s.moveTo(0, 0); s.lineTo(largo - 0.08, alto * 0.25); s.quadraticCurveTo(largo, alto * 0.28, largo, alto * 0.65);
    s.lineTo(largo - 0.02, alto); s.lineTo(0.06, alto * 0.95); s.quadraticCurveTo(0, alto * 0.9, 0, 0);
    const g = new THREE.ExtrudeGeometry(s, { depth: ancho - 0.06, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 5, curveSegments: 16 });
    g.translate(0, 0, -(ancho - 0.06) / 2);
    return new THREE.Mesh(g, mat);
  }
  function asa(x0, x1, y, abre, mat) { // asa en U
    const c = new THREE.CatmullRomCurve3([new THREE.Vector3(x0, y, -abre), new THREE.Vector3(x1 * 0.93 + x0 * 0.07, y + 0.01, -abre * 0.85), new THREE.Vector3(x1, y + 0.02, 0),
      new THREE.Vector3(x1 * 0.93 + x0 * 0.07, y + 0.01, abre * 0.85), new THREE.Vector3(x0, y, abre)]);
    return new THREE.Mesh(new THREE.TubeGeometry(c, 48, 0.038, 14), mat);
  }

  // perfiles de cuerpo y tapa (radio, altura); el cuerpo mide 2 de diámetro
  const CUERPO = [[0, 0.02], [0.8, 0.02], [0.87, 0.035], [0.9, 0.06], [0.95, 0.075], [0.985, 0.11], [0.998, 0.17], [1, 0.25], [1, 1.0], [1.006, 1.04], [1.025, 1.07], [1.048, 1.088], [1.052, 1.1],
    [1.04, 1.106], [0.99, 1.094], [0.983, 1.06], [0.982, 0.25], [0.978, 0.15], [0.955, 0.105], [0.9, 0.085], [0, 0.085]];
  const BASE = [[0, 0], [0.84, 0], [0.88, 0.012], [0.89, 0.04], [0.88, 0.062], [0, 0.062]];
  const TAPA = [[0, 1.205], [0.45, 1.198], [0.75, 1.182], [0.9, 1.16], [0.965, 1.13], [0.99, 1.1], [0.996, 1.07], [0.99, 1.055], [0.972, 1.055], [0.97, 1.09], [0.93, 1.13], [0.78, 1.16], [0.45, 1.178], [0, 1.185]];

  function pieza(nombre, abre) { const g = new THREE.Group(); g.userData = { pieza: nombre, abre: new THREE.Vector3(...abre), base: new THREE.Vector3() }; return g; }

  function montar(forma) {
    const o = new THREE.Group(), partes = [];
    const add = (g, ...ms) => { ms.forEach(m => { m.userData.pieza = g.userData.pieza; g.add(m); }); o.add(g); partes.push(g); return g; };
    const cuerpo = pieza('cuerpo', [0, 0, 0]);
    add(cuerpo, torno(CUERPO, MAT.acero()), torno(BASE, MAT.satinado()));
    const sube = forma === 'mango' ? 0.62 : 0.45;
    const tapa = pieza('tapa', [0, sube, 0]); add(tapa, torno(TAPA, MAT.acero()));
    const junta = pieza('junta', [0, sube * 0.48, 0]);
    const tj = new THREE.Mesh(new THREE.TorusGeometry(0.978, 0.022, 16, 128), MAT.goma()); tj.rotation.x = Math.PI / 2; tj.position.y = 1.07; tj.scale.z = 1.35;
    add(junta, tj);
    const pv = forma === 'mango' ? [0, 0] : [0.46, -0.1]; // la válvula: al centro en las de mango, a un lado en las de puente
    const yv = forma === 'mango' ? 1.205 : 1.19;
    const chim = pieza('chimenea', [0, sube + 0.24, 0]);
    const ch = cil(0.055, 0.065, 0.1, MAT.acero()); ch.position.set(pv[0], yv + 0.05, pv[1]); add(chim, ch);
    const valv = pieza('valvula', [0, sube + 0.55, 0]);
    const vb = torno([[0, 0], [0.19, 0], [0.2, 0.02], [0.19, 0.05], [0.15, 0.06], [0, 0.06]], MAT.negro(), 48);
    const vc = torno([[0, 0.06], [0.15, 0.06], [0.15, 0.1], [0.13, 0.15], [0.08, 0.185], [0, 0.195]], MAT.negro(), 48);
    const va = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.012, 10, 48), MAT.rojo()); va.rotation.x = Math.PI / 2; va.position.y = 0.075;
    const vp = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.035, 0.05), MAT.rojo()); vp.position.set(0, 0.2, 0);
    const gv = new THREE.Group(); gv.add(vb, vc, va, vp); gv.position.set(pv[0], yv + 0.1, pv[1]);
    gv.traverse(m => { if (m.isMesh) m.userData.pieza = 'valvula'; }); valv.add(gv); o.add(valv); partes.push(valv);
    const seg = pieza('seguridad', [0, sube + 0.3, 0]);
    const ps = forma === 'mango' ? [-0.42, -0.34] : [-0.45, 0.25];
    const s1 = cil(0.06, 0.065, 0.03, MAT.acero(), 32); s1.position.set(ps[0], 1.192, ps[1]);
    const s2 = cil(0.04, 0.046, 0.06, MAT.amarillo(), 32); s2.position.set(ps[0], 1.235, ps[1]);
    add(seg, s1, s2);
    if (forma === 'mango') {
      const mt = pieza('mango-tapa', [0.4, sube + 0.1, 0]);
      const m1 = mango(1.32, 0.16, 0.24, MAT.negro()); m1.position.set(0.74, 1.13, 0);
      const pl = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.018, 0.2), MAT.acero()); pl.position.set(0.66, 1.165, 0);
      add(mt, m1, pl);
      const ci = pieza('cierre', [0.4, sube + 0.34, 0]);
      const bt = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.05, 0.12), MAT.rojo()); bt.position.set(1.18, 1.315, 0);
      add(ci, bt);
      const mc = pieza('mango-cuerpo', [0.45, -0.04, 0]);
      const m2 = mango(1.18, 0.15, 0.26, MAT.negro()); m2.position.set(0.97, 0.9, 0);
      const pc = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.2, 0.22), MAT.acero()); pc.position.set(1.01, 0.98, 0);
      add(mc, m2, pc);
      const as = pieza('asa', [-0.36, 0, 0]);
      add(as, asa(-0.99, -1.3, 0.96, 0.2, MAT.negro()));
      const at = pieza('asa', [-0.3, sube + 0.06, 0]);
      add(at, asa(-0.9, -1.16, 1.16, 0.14, MAT.negro()));
    } else {
      const as1 = pieza('asa', [-0.36, 0, 0]); add(as1, asa(-0.99, -1.32, 0.96, 0.22, MAT.negro()));
      const as2 = pieza('asa', [0.36, 0, 0]); add(as2, asa(0.99, 1.32, 0.96, 0.22, MAT.negro()));
      // puente: barra plana en arco que engancha bajo el borde
      const pu = pieza('puente', [0, sube + 0.32, 0]);
      const sh = new THREE.Shape(), N = 40, A = 1.1;
      const yArco = x => 1.16 + 0.4 * Math.pow(Math.max(0, 1 - (x / A) ** 2), 0.55);
      sh.moveTo(-A - 0.04, 0.99);
      for (let i = 0; i <= N; i++) { const x = -A + (2 * A * i) / N; sh.lineTo(x, yArco(x) + 0.055); }
      sh.lineTo(A + 0.04, 0.99); sh.lineTo(A - 0.02, 0.99); sh.lineTo(A - 0.02, 1.05);
      for (let i = N; i >= 0; i--) { const x = -A + 0.03 + ((2 * A - 0.06) * i) / N; sh.lineTo(x, yArco(x)); }
      sh.lineTo(-A + 0.02, 1.05); sh.lineTo(-A + 0.02, 0.99); sh.closePath();
      const gp = new THREE.ExtrudeGeometry(sh, { depth: 0.12, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 2, curveSegments: 8 }); gp.translate(0, 0, -0.06);
      const mpu = new THREE.Mesh(gp, MAT.acero());
      const hu = cil(0.03, 0.03, 0.5, MAT.satinado(), 24); hu.position.set(0, 1.47, 0);
      const co = cil(0.035, 0.1, 0.07, MAT.acero(), 32); co.position.set(0, 1.24, 0);
      add(pu, mpu, hu, co);
      const po = pieza('pomo', [0, sube + 0.62, 0]);
      add(po, (() => { const k = torno([[0, 1.66], [0.12, 1.66], [0.165, 1.69], [0.17, 1.73], [0.15, 1.77], [0.09, 1.8], [0, 1.805]], MAT.negro(), 48); return k; })());
    }
    // sombra de contacto
    const sc = document.createElement('canvas'); sc.width = sc.height = 128;
    const cx = sc.getContext('2d'), gr = cx.createRadialGradient(64, 64, 8, 64, 64, 64);
    gr.addColorStop(0, 'rgba(0,8,25,.55)'); gr.addColorStop(1, 'rgba(0,8,25,0)'); cx.fillStyle = gr; cx.fillRect(0, 0, 128, 128);
    const som = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 3.2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }));
    som.rotation.x = -Math.PI / 2; som.position.y = 0.001; o.add(som);
    partes.forEach(g => { g.userData.base.copy(g.position); const b = new THREE.Box3().setFromObject(g); const c = b.getCenter(new THREE.Vector3()); c.y = b.max.y; g.userData.punto = c; });
    return { o, partes };
  }

  const FORMAS = { mango: montar('mango'), puente: montar('puente') };
  const giro = new THREE.Group(); scene.add(giro);
  Object.values(FORMAS).forEach(f => { f.o.visible = false; giro.add(f.o); });
  let actual = FORMAS.mango; actual.o.visible = true;

  // puntos (botones) sobre cada pieza
  const capa = caja.querySelector('.dsp-puntos');
  let piezasCon = new Set(), elegida = null, abierta = !reduce ? 0 : 1, meta = 1, montada = false;
  const nombre = t => PIEZAS[t] || t;
  function puntos() {
    const tipos = [...new Set(actual.partes.map(g => g.userData.pieza))].filter(t => piezasCon.has(t));
    capa.innerHTML = tipos.map(t => `<button type="button" class="dsp-punto${t === elegida ? ' on' : ''}" data-punto="${t}" aria-label="${esc(nombre(t))}"><span>${esc(nombre(t))}</span></button>`).join('');
  }
  capa.addEventListener('click', e => { const b = e.target.closest('[data-punto]'); if (b) { parar(); alPulsar(b.dataset.punto === elegida ? null : b.dataset.punto); } });

  // tamaño y encuadre
  let W = 0, H = 0;
  function medir() {
    const r = canvas.getBoundingClientRect(); if (!r.width) return;
    W = r.width; H = r.height;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.setSize(W, H, false);
    camera.aspect = W / H;
    const t = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const d = Math.max(1.5 / t, 2.25 / (t * camera.aspect)) + 0.9;
    camera.position.set(0, 1.3 + d * 0.36, d); camera.lookAt(0, 1.22, 0);
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(medir).observe(canvas); medir();

  // giro: solo, se para al tocar y vuelve a los 3 s
  let ang = -0.6, vel = reduce ? 0 : 0.32, quieto = 0, arr = null;
  const parar = () => { quieto = performance.now() + 3000; };
  canvas.addEventListener('pointerdown', e => { arr = { x: e.clientX, y: e.clientY, a: ang, mov: false }; canvas.setPointerCapture(e.pointerId); parar(); });
  canvas.addEventListener('pointermove', e => {
    if (!arr) return; const dx = e.clientX - arr.x;
    if (Math.abs(dx) > 4 || Math.abs(e.clientY - arr.y) > 4) arr.mov = true;
    ang = arr.a + dx * 0.012; parar();
  });
  canvas.addEventListener('pointerup', e => {
    const fue = arr; arr = null; parar(); if (!fue || fue.mov) return;
    const r = canvas.getBoundingClientRect(), ray = new THREE.Raycaster();
    ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), camera);
    const hit = ray.intersectObjects(actual.o.children, true).find(h => h.object.userData.pieza && piezasCon.has(h.object.userData.pieza));
    alPulsar(hit ? (hit.object.userData.pieza === elegida ? null : hit.object.userData.pieza) : null);
  });
  canvas.addEventListener('pointercancel', () => { arr = null; });
  canvas.style.touchAction = 'pan-y';

  // bucle (solo si se ve)
  let visible = true, ult = performance.now();
  new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) { ult = performance.now(); requestAnimationFrame(bucle); } }).observe(canvas);
  const v = new THREE.Vector3();
  function bucle(t) {
    if (!visible) return;
    const dt = Math.min(0.05, (t - ult) / 1000); ult = t;
    if (!arr && t > quieto) ang += vel * dt;
    giro.rotation.y = ang;
    abierta += (meta - abierta) * Math.min(1, dt * (reduce ? 60 : 3.2));
    const e = abierta < 0.5 ? 2 * abierta * abierta : 1 - (-2 * abierta + 2) ** 2 / 2;
    const brillo = 0.45 + 0.25 * Math.sin(t / 260);
    for (const g of actual.partes) {
      g.position.copy(g.userData.base).addScaledVector(g.userData.abre, e);
      const on = g.userData.pieza === elegida;
      g.traverse(m => { if (m.isMesh && m.material.emissive) { m.material.emissive.setHex(on ? 0xff5a14 : 0x000000); m.material.emissiveIntensity = on ? brillo : 0; } });
    }
    renderer.render(scene, camera);
    // colocar los puntos
    const vistos = {};
    for (const g of actual.partes) {
      const tp = g.userData.pieza; if (vistos[tp] || !piezasCon.has(tp)) continue;
      const b = capa.querySelector(`[data-punto="${tp}"]`); if (!b) continue;
      if (tp === 'junta') v.set(0, g.userData.punto.y + g.position.y, 0.99); // la junta es un aro: el punto, en su borde delantero
      else { v.copy(g.userData.punto).add(g.position); g.parent.localToWorld(v); }
      v.project(camera);
      vistos[tp] = 1;
      const px = (v.x * 0.5 + 0.5) * W;
      b.style.transform = `translate(${px}px,${(-v.y * 0.5 + 0.5) * H}px)`; const lw = b._lw || (b._lw = b.firstElementChild.offsetWidth); b.classList.toggle('izq', px + 24 + lw > W - 6);
      b.style.opacity = abierta > 0.6 ? 1 : 0;
    }
    requestAnimationFrame(bucle);
  }
  requestAnimationFrame(bucle);
  // se abre sola al cargar
  if (!reduce) { abierta = 0; meta = 0; setTimeout(() => { if (!montada) meta = 1; }, 900); }

  return {
    poner(forma, con, pieza) {
      if (FORMAS[forma] !== actual) { actual.o.visible = false; actual = FORMAS[forma]; actual.o.visible = true; }
      piezasCon = con; elegida = pieza;
      if (pieza) { montada = false; meta = 1; $('.dsp-montar').textContent = 'Montar la olla'; $('.dsp-montar').setAttribute('aria-pressed', 'false'); }
      puntos();
    },
    alternar() {
      montada = !montada; meta = montada ? 0 : 1;
      const b = $('.dsp-montar'); b.textContent = montada ? 'Ver por piezas' : 'Montar la olla'; b.setAttribute('aria-pressed', String(montada));
    },
  };
}

// Estudio para los reflejos del acero: sala oscura azulada, dos cajas de luz altas, techo blanco y suelo gris
function estudio() {
  const e = new THREE.Scene(), geo = new THREE.BoxGeometry();
  const luz = (r, g, b) => { const m = new THREE.MeshBasicMaterial(); m.color.setRGB(r, g, b); return m; };
  const pon = (mat, x, y, z, sx, sy, sz, ry = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.rotation.y = ry; e.add(m); };
  const sala = new THREE.MeshBasicMaterial({ side: THREE.BackSide }); sala.color.setRGB(0.02, 0.03, 0.06);
  pon(sala, 0, 6, 0, 40, 30, 40);
  pon(luz(0.22, 0.24, 0.28), 0, -6, 0, 40, 0.2, 40);
  pon(luz(14, 14, 14), -10, 4, 3, 0.3, 14, 1.6, 1.25);
  pon(luz(7, 7.4, 8), 10, 4, 2, 0.3, 14, 1.1, -1.2);
  pon(luz(4, 4, 4), 3, 3, 11, 1.4, 10, 0.3);
  pon(luz(2.5, 2.5, 2.5), -6, 2, -9, 0.8, 10, 0.3);
  pon(luz(2.6, 2.6, 2.6), 0, 15, 0, 14, 0.3, 14);
  pon(luz(1.6, 2, 3), 0, 4, -13, 12, 8, 0.3);
  return e;
}
