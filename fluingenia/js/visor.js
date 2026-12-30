/* Visor 3D: terreno real (MDT + PNOA), edificios del Catastro, arbolado, nube de puntos y agua calculada. */
import * as THREE from './vendor/three.module.min.js';

const EX = 1.4;                       // exageración vertical, se dice en pantalla
const $ = s => document.querySelector(s);
const caja = $('#visor'), lienzo = $('#lienzo');
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const tactil = matchMedia('(pointer: coarse)').matches;
const coma = (x, d = 1) => x.toFixed(d).replace('.', ',');

function sinTresD() {
  caja.classList.add('sin3d');
}

async function arranca() {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true, powerPreference: 'high-performance' }); }
  catch { return sinTresD(); }
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;   // los colores van tal cual, sin gestión
  renderer.setPixelRatio(Math.min(devicePixelRatio, tactil ? 1.6 : 1.75));

  const T = await (await fetch('geo/terreno.json')).json();
  const n = T.n, L = T.lado, dx = L / n, N = n * n;
  const [edif, bin, orto] = await Promise.all([
    fetch('geo/edificios.json').then(r => r.json()),
    fetch('geo/terreno.bin').then(r => r.arrayBuffer()),
    imagen(innerWidth < 900 ? 'geo/orto-1024.webp' : 'geo/orto-2048.webp')
  ]);

  // cota del terreno, altura de edificio y de árbol
  const zs = new Float32Array(N), ed = new Float32Array(N), ar = new Float32Array(N);
  const cotas = new DataView(bin), clase = new Uint8Array(bin, N * 2);
  for (let k = 0; k < N; k++) {
    zs[k] = cotas.getUint16(k * 2, true) / 100;
    const b = clase[k];
    if (b > 0 && b < 128) ed[k] = b / 4; else if (b >= 128) ar[k] = (b - 128) / 4;
  }

  const tex = new THREE.Texture(orto);
  tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  tex.needsUpdate = true;

  const escena = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(32, 2, 20, 12000);
  const X = i => (i + .5) * dx - L / 2, Z = j => (j + .5) * dx - L / 2, Y = z => z * EX;

  const U = {
    orto: { value: tex }, modo: { value: 0 }, aparece: { value: quieto ? 1 : 0 }, t: { value: 0 }, capa: { value: 0 },
    alto: { value: (T.zmax - T.zmin) * EX }
  };

  /* ---------- terreno ---------- */
  const pos = new Float32Array(N * 3), uv = new Float32Array(N * 2);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const k = j * n + i;
    pos.set([X(i), Y(zs[k]), Z(j)], k * 3);
    uv.set([(i + .5) / n, 1 - (j + .5) / n], k * 2);
  }
  const indices = new Uint32Array((n - 1) * (n - 1) * 6);
  for (let j = 0, p = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++, p += 6) {
    const a = j * n + i;
    indices.set([a, a + n, a + 1, a + 1, a + n, a + n + 1], p);
  }
  const gSuelo = new THREE.BufferGeometry();
  gSuelo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  gSuelo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  gSuelo.setIndex(new THREE.BufferAttribute(indices, 1));
  gSuelo.computeVertexNormals();

  const comun = `
    uniform float modo, aparece, alto;
    float trama(vec2 p){ return fract(sin(dot(floor(p), vec2(12.9898,78.233))) * 43758.5453); }
    vec3 rampa(float a){
      vec3 c0=vec3(.20,.42,.30), c1=vec3(.53,.66,.36), c2=vec3(.88,.80,.47), c3=vec3(.76,.53,.30), c4=vec3(.93,.90,.86);
      if(a<.25) return mix(c0,c1,a*4.); if(a<.5) return mix(c1,c2,(a-.25)*4.); if(a<.75) return mix(c2,c3,(a-.5)*4.); return mix(c3,c4,(a-.75)*4.);
    }
    const vec3 SOL = normalize(vec3(-.55,.72,-.42));`;

  const mSuelo = new THREE.ShaderMaterial({
    uniforms: U,
    vertexShader: `varying vec2 vUv; varying vec3 vP, vN;
      void main(){ vUv=uv; vP=position; vN=normal; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `uniform sampler2D orto; varying vec2 vUv; varying vec3 vP, vN; ${comun}
      void main(){
        if(trama(gl_FragCoord.xy) > aparece) discard;
        float l = max(dot(normalize(vN), SOL), 0.);
        vec3 c;
        if(modo < .5){ c = texture2D(orto, vUv).rgb * (.72 + .42*l); }
        else {
          c = rampa(clamp(vP.y/alto,0.,1.)) * (.45 + .75*l);
          float cur = vP.y/(5.*${EX.toFixed(2)});
          float lin = 1. - smoothstep(0., 1.2, abs(fract(cur-.5)-.5)/fwidth(cur));
          c = mix(c, vec3(.16,.13,.09), lin*.45);
          vec2 m = (vP.xz + ${(L / 2).toFixed(1)}) / ${dx.toFixed(4)};
          vec2 g = abs(fract(m-.5)-.5)/fwidth(m);
          float red = 1. - min(min(g.x,g.y), 1.);
          c = mix(c, vec3(.1), red * .3 * (1. - smoothstep(.14,.42, max(fwidth(m).x, fwidth(m).y))));
        }
        gl_FragColor = vec4(c,1.);
      }`
  });
  const suelo = new THREE.Mesh(gSuelo, mSuelo);
  escena.add(suelo);

  /* ---------- el corte del bloque ---------- */
  {
    const p = [], base = -55;
    const borde = [];
    for (let i = 0; i < n; i++) borde.push(i);
    for (let j = 1; j < n; j++) borde.push(j * n + n - 1);
    for (let i = n - 2; i >= 0; i--) borde.push((n - 1) * n + i);
    for (let j = n - 2; j >= 0; j--) borde.push(j * n);
    for (let q = 0; q < borde.length - 1; q++) {
      const a = borde[q] * 3, b = borde[q + 1] * 3;
      const A = [pos[a], pos[a + 1], pos[a + 2]], B = [pos[b], pos[b + 1], pos[b + 2]];
      p.push(...A, ...B, B[0], base, B[2], ...A, B[0], base, B[2], A[0], base, A[2]);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    escena.add(new THREE.Mesh(g, new THREE.ShaderMaterial({
      uniforms: U, side: THREE.DoubleSide,
      vertexShader: `varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
      fragmentShader: `varying vec3 vP; ${comun}
        void main(){
          if(trama(gl_FragCoord.xy) > aparece) discard;
          float lado = step(abs(abs(vP.z)-${(L / 2 - dx / 2).toFixed(1)}), 1.);
          float capa = .5 + .5*sin(vP.y*.16 + sin((vP.x+vP.z)*.011)*2.);
          vec3 c = mix(vec3(.27,.21,.17), vec3(.36,.29,.22), smoothstep(.35,.65,capa));
          c *= mix(.78, 1., lado) * mix(.6, 1., smoothstep(-55., 25., vP.y));
          gl_FragColor = vec4(c,1.);
        }`
    })));
  }

  /* ---------- edificios ---------- */
  const casas = (() => {
    const p = [], nor = [], tc = [], muro = [];
    for (const e of edif) {
      const [plantas, cota] = e;
      let r = [];
      for (let q = 2; q < e.length; q += 2) r.push(new THREE.Vector2(e[q], e[q + 1]));
      if (r.length < 3) continue;
      if (THREE.ShapeUtils.isClockWise(r)) r.reverse();
      const abajo = Y(cota) - 3, arriba = Y(cota + plantas * 3);
      const v = (a, y) => [a.x - L / 2, y, L / 2 - a.y];
      const tono = (e[2] * 7 + e[3] * 13) % 10 / 100;
      for (let q = 0; q < r.length; q++) {
        const a = r[q], b = r[(q + 1) % r.length];
        const nx = b.y - a.y, nz = b.x - a.x, m = Math.hypot(nx, nz) || 1;
        for (const vert of [v(a, abajo), v(b, abajo), v(b, arriba), v(a, abajo), v(b, arriba), v(a, arriba)]) {
          p.push(...vert); nor.push(nx / m, 0, nz / m); tc.push(tono, 0); muro.push(1);
        }
      }
      for (const tri of THREE.ShapeUtils.triangulateShape(r, [])) for (const q of tri) {
        p.push(...v(r[q], arriba)); nor.push(0, 1, 0); tc.push(r[q].x / L, r[q].y / L); muro.push(0);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(tc, 2));
    g.setAttribute('muro', new THREE.Float32BufferAttribute(muro, 1));
    const mat = new THREE.ShaderMaterial({
      uniforms: U, side: THREE.DoubleSide,
      vertexShader: `attribute float muro; varying vec2 vUv; varying vec3 vN; varying float vM;
        void main(){ vUv=uv; vN=normal; vM=muro; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
      fragmentShader: `uniform sampler2D orto; varying vec2 vUv; varying vec3 vN; varying float vM; ${comun}
        void main(){
          if(trama(gl_FragCoord.xy) > aparece) discard;
          float l = max(dot(normalize(vN), SOL), 0.);
          vec3 c;
          if(modo > .5) c = vec3(.86,.85,.82) * (.5 + .62*l);
          else if(vM > .5) c = (vec3(.93,.89,.81) - vUv.x) * (.70 + .38*l);
          else c = texture2D(orto, vUv).rgb * 1.08;
          gl_FragColor = vec4(c,1.);
        }`
    });
    const m = new THREE.Mesh(g, mat);
    escena.add(m);
    return m;
  })();

  /* ---------- árboles ---------- */
  const azar = (() => { let s = 7; return () => (s = s * 16807 % 2147483647) / 2147483647; })();
  const arboles = (() => {
    const celdas = [];
    for (let k = 0; k < N; k++) if (ar[k] > 2.5) celdas.push(k);
    const cuantos = Math.min(celdas.length, tactil ? 3500 : 8000);
    const foto = pixeles(orto, 512);
    const g = new THREE.IcosahedronGeometry(1, 0);
    const mat = new THREE.ShaderMaterial({
      uniforms: U,
      vertexShader: `varying vec3 vN, vC;
        void main(){ vC=instanceColor; vN=normalize(mat3(instanceMatrix)*position);
          gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.); }`,
      fragmentShader: `varying vec3 vN, vC; ${comun}
        void main(){
          if(trama(gl_FragCoord.xy) > aparece) discard;
          float l = max(dot(normalize(vN), SOL), 0.);
          vec3 c = modo < .5 ? vC * (.55 + .7*l) : vec3(.33,.47,.30) * (.55 + .6*l);
          gl_FragColor = vec4(c,1.);
        }`
    });
    const m = new THREE.InstancedMesh(g, mat, cuantos);
    const o = new THREE.Object3D(), col = new THREE.Color();
    const salto = celdas.length / cuantos;
    for (let q = 0; q < cuantos; q++) {
      const k = celdas[Math.floor(q * salto)], i = k % n, j = (k / n) | 0;
      const h = Math.min(ar[k], 12), r = 1.6 + azar() * 1.3 + h * .12;
      o.position.set(X(i) + (azar() - .5) * dx * 1.4, Y(zs[k]) + h * .62, Z(j) + (azar() - .5) * dx * 1.4);
      o.scale.set(r, r * 1.15, r); o.rotation.set(0, azar() * 6, 0); o.updateMatrix();
      m.setMatrixAt(q, o.matrix);
      const px = (Math.floor((j + .5) / n * 512) * 512 + Math.floor((i + .5) / n * 512)) * 4;
      col.setRGB(foto[px] / 255 * .9, foto[px + 1] / 255 * .98, foto[px + 2] / 255 * .82);
      m.setColorAt(q, col);
    }
    escena.add(m);
    return m;
  })();

  /* ---------- nube de puntos, coloreada por clase como en un visor LiDAR ---------- */
  const uNube = { sube: { value: quieto ? 1 : 0 }, ver: { value: 0 }, alto: U.alto, tam: { value: 1 } };
  const nube = (() => {
    const p = [], c = [];
    const pon = (x, y, z, col) => { p.push(x, y, z); c.push(...col); };
    const alto = (T.zmax - T.zmin);
    const suelo_ = z => {
      const a = Math.min(1, z / alto);
      return a < .5 ? [.25 + a * 1.2, .55 + a * .5, .80 - a * 1.1] : [.85 + (a - .5) * .2, .80 - (a - .5) * .9, .25 + (a - .5) * .9];
    };
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const k = j * n + i;
      const x = X(i) + (azar() - .5) * dx * .7, z = Z(j) + (azar() - .5) * dx * .7;
      if (ed[k] > 0) {
        pon(x, Y(zs[k] + ed[k]), z, [1, .43, .30]);
        if (azar() < .35) pon(x, Y(zs[k] + ed[k] * azar()), z, [.86, .36, .28]);
      } else if (ar[k] > 2.5) {
        for (let q = 0; q < 2; q++) pon(x + (azar() - .5) * dx, Y(zs[k] + ar[k] * (.35 + azar() * .65)), z + (azar() - .5) * dx, [.30, .80 + azar() * .15, .38]);
      } else pon(x, Y(zs[k]), z, suelo_(zs[k]));
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    g.setAttribute('col', new THREE.Float32BufferAttribute(c, 3));
    const m = new THREE.Points(g, new THREE.ShaderMaterial({
      uniforms: uNube, transparent: true, depthWrite: true,
      vertexShader: `attribute vec3 col; uniform float sube, tam; varying vec3 vC; varying float vA;
        void main(){
          vC=col;
          float r = fract(sin(dot(position.xz, vec2(12.9898,78.233)))*43758.5453);
          float k = clamp(sube*1.6 - r*.6, 0., 1.); k = k*k*(3.-2.*k);
          vec3 p = vec3(position.x, position.y*k + (1.-k)*(260. + r*220.), position.z);
          vA = k;
          vec4 mv = modelViewMatrix*vec4(p,1.);
          gl_Position = projectionMatrix*mv;
          gl_PointSize = tam * clamp(4200./-mv.z, 1.2, 6.);
        }`,
      fragmentShader: `uniform float ver; varying vec3 vC; varying float vA;
        void main(){ if(length(gl_PointCoord-.5)>.5) discard; gl_FragColor=vec4(vC, ver*vA); }`
    }));
    m.frustumCulled = false;
    escena.add(m);
    return m;
  })();

  /* ---------- agua ---------- */
  const pa = new Float32Array(pos);
  for (let k = 0; k < N; k++) pa[k * 3 + 1] -= 3;
  const calado = new Float32Array(N), vel = new Float32Array(N), dano = new Float32Array(N);
  const gAgua = new THREE.BufferGeometry();
  gAgua.setAttribute('position', new THREE.BufferAttribute(pa, 3));
  gAgua.setAttribute('calado', new THREE.BufferAttribute(calado, 1));
  gAgua.setAttribute('vel', new THREE.BufferAttribute(vel, 1));
  gAgua.setAttribute('dano', new THREE.BufferAttribute(dano, 1));
  gAgua.setIndex(new THREE.BufferAttribute(indices, 1));
  const agua = new THREE.Mesh(gAgua, new THREE.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false,
    polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4,
    vertexShader: `attribute float calado, vel, dano; varying float vH, vV, vD; varying vec3 vP;
      void main(){ vH=calado; vV=vel; vD=dano; vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `uniform float t, capa; varying float vH, vV, vD; varying vec3 vP; ${comun}
      void main(){
        if(aparece < .98 || vH < .02) discard;
        vec3 c; float a = .9;
        if(capa < .5){
          c = mix(vec3(.20,.74,1.), vec3(.02,.22,.56), smoothstep(.06,1.4,vH));
          float o1 = sin(dot(vP.xz, vec2(.23,.14)) + t*2.1 + sin(vP.z*.07));
          float o2 = sin(dot(vP.xz, vec2(-.12,.21)) - t*1.7);
          c += pow(max(o1*o2,0.), 6.) * .35;
          c = mix(c, vec3(.93,.97,1.), smoothstep(1.7,3.6,vV) * (.35 + .25*o1));
          a = mix(.76, .95, smoothstep(.02,.7,vH));
        } else if(capa < 1.5){
          c = vH<.15 ? vec3(.75,.89,1.) : vH<.5 ? vec3(.44,.72,.96) : vH<1. ? vec3(.16,.50,.84) : vH<2. ? vec3(.08,.31,.66) : vec3(.03,.15,.36);
        } else if(capa < 2.5){
          c = vV<.5 ? vec3(.30,.69,.31) : vV<1. ? vec3(.80,.86,.22) : vV<2. ? vec3(1.,.70,0.) : vV<3. ? vec3(.96,.32,.12) : vec3(.72,.11,.11);
        } else {
          c = vD>.5 ? vec3(.85,.16,.16) : vec3(.45,.73,.96); a = vD>.5 ? .93 : .75;
        }
        gl_FragColor = vec4(c,a);
      }`
  }));
  agua.frustumCulled = false;
  agua.renderOrder = 2;
  escena.add(agua);

  /* ---------- cálculo ---------- */
  const zm = new Float32Array(N);
  for (let k = 0; k < N; k++) zm[k] = zs[k] + ed[k];      // los edificios cortan el paso al agua
  const hilo = new Worker('js/hilo.js', { type: 'module' });
  const mandos = { lluvia: $('#lluvia'), caudal: $('#caudal') };
  const entrada = [Math.floor(T.entrada[0] / dx), Math.floor((L - T.entrada[1]) / dx)];
  hilo.postMessage({ tipo: 'inicio', z: zm, n, dx, entrada, lluvia: +mandos.lluvia.value, caudal: +mandos.caudal.value });

  let marcha = !quieto, visible = true, ultima = null, sucio = true;
  const boton = $('#marcha');
  const manda = () => {
    hilo.postMessage({ tipo: 'marcha', on: marcha && visible && !document.hidden });
    boton.textContent = marcha ? 'Pausar' : (ultima && ultima.t > 0 ? 'Seguir' : 'Lanzar la tormenta');
  };
  hilo.onmessage = ({ data }) => {
    ultima = data; sucio = true;
    const { h, v } = data;
    for (let k = 0; k < N; k++) {
      calado[k] = h[k]; vel[k] = v[k]; dano[k] = data.dano[k];
      pa[k * 3 + 1] = h[k] > .02 ? (zs[k] + h[k]) * EX + .35 : zs[k] * EX - 2.5;
    }
    for (const a of ['position', 'calado', 'vel', 'dano']) gAgua.attributes[a].needsUpdate = true;
    const s = Math.floor(data.t);
    $('#d-tiempo').textContent = `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
    $('#d-ha').textContent = coma(data.mojada);
    $('#d-hmax').textContent = coma(data.hmax, 2);
    $('#d-vmax').textContent = coma(data.vmax, 1);
    $('#d-graves').textContent = coma(data.graves, 2);
    if (data.dt) $('#d-paso').textContent = `Paso de cálculo ${coma(data.dt, 2)} s, número de Courant ${coma(data.courant, 2)}`;
    if (data.fin) { marcha = false; boton.textContent = 'Hora completa'; boton.disabled = true; }
  };

  boton.onclick = () => { marcha = !marcha; manda(); };
  $('#reinicia').onclick = () => {
    boton.disabled = false; ultima = null; marcha = true;
    hilo.postMessage({ tipo: 'reinicia' }); manda(); marca.hidden = true; ficha.hidden = true;
  };
  for (const [id, el] of Object.entries(mandos)) {
    const sal = $('#o-' + id);
    el.oninput = () => { sal.textContent = el.value; hilo.postMessage({ tipo: 'ajuste', [id]: +el.value }); };
  }

  const capas = [...document.querySelectorAll('[data-capa]')];
  capas.forEach(b => b.onclick = () => {
    capas.forEach(o => o.setAttribute('aria-pressed', o === b));
    U.capa.value = +b.dataset.capa; sucio = true;
    document.querySelectorAll('.leyenda').forEach(l => l.hidden = l.dataset.para !== b.dataset.capa);
  });
  const vistas = [...document.querySelectorAll('[data-vista]')];
  let vista = 'orto';
  vistas.forEach(b => b.onclick = () => {
    vistas.forEach(o => o.setAttribute('aria-pressed', o === b));
    vista = b.dataset.vista; intro = null; sucio = true;
    uNube.sube.value = 1;
    ponVista();
  });
  function ponVista() {
    const esNube = vista === 'nube';
    U.modo.value = vista === 'mdt' ? 1 : 0;
    U.aparece.value = esNube ? 0 : 1;
    uNube.ver.value = esNube ? 1 : 0;
    nube.visible = esNube;
    for (const o of [casas, arboles]) o.visible = !esNube;
    sucio = true;
  }

  /* ---------- cámara: gira sola hasta que la tocan ---------- */
  const C = { az: -.3, el: .66, zoom: innerWidth < 700 ? .86 : 1, tocada: -1e9 };
  const centro = new THREE.Vector3(0, Y(40), 40);
  let ancho = 0, alto = 0, tapado = 0;
  function mide() {
    const r = lienzo.getBoundingClientRect();
    ancho = r.width; alto = r.height;
    renderer.setSize(ancho, alto, false);
    cam.aspect = ancho / alto;
    // en escritorio la escena se corre a la derecha para dejar sitio al titular
    tapado = ancho > 980 ? (document.querySelector('.columna').getBoundingClientRect().right - r.left) / ancho : 0;
    if (tapado) cam.setViewOffset(ancho, alto, -ancho * tapado / 2, alto * .025, ancho, alto); else cam.clearViewOffset();
    cam.updateProjectionMatrix();
    uNube.tam.value = renderer.getPixelRatio();
    sucio = true;
  }
  new ResizeObserver(mide).observe(lienzo); mide();
  function coloca() {
    const mitad = Math.tan(cam.fov * Math.PI / 360);
    const dist = Math.max(L * (tapado ? .64 : .60) / (mitad * cam.aspect * (1 - tapado)), L * .55 / mitad) * C.zoom;
    cam.position.set(centro.x + Math.sin(C.az) * Math.cos(C.el) * dist, centro.y + Math.sin(C.el) * dist, centro.z + Math.cos(C.az) * Math.cos(C.el) * dist);
    cam.lookAt(centro);
  }

  const dedos = new Map();
  let movido = 0;
  lienzo.addEventListener('pointerdown', e => {
    dedos.set(e.pointerId, [e.clientX, e.clientY]); movido = 0; C.tocada = performance.now();
    lienzo.setPointerCapture(e.pointerId);
  });
  lienzo.addEventListener('pointermove', e => {
    const a = dedos.get(e.pointerId); if (!a) return;
    const mx = e.clientX - a[0], my = e.clientY - a[1];
    dedos.set(e.pointerId, [e.clientX, e.clientY]);
    movido += Math.abs(mx) + Math.abs(my); C.tocada = performance.now();
    C.az -= mx * .006;
    if (e.pointerType === 'mouse') C.el = Math.min(1.45, Math.max(.28, C.el + my * .004));
    sucio = true;
  });
  const suelta = e => {
    if (dedos.delete(e.pointerId) && movido < 6 && e.type === 'pointerup') consulta(e.clientX, e.clientY);
    C.tocada = performance.now();
  };
  lienzo.addEventListener('pointerup', suelta);
  lienzo.addEventListener('pointercancel', suelta);
  lienzo.addEventListener('keydown', e => {
    const p = { ArrowLeft: ['az', .12], ArrowRight: ['az', -.12], ArrowUp: ['el', .06], ArrowDown: ['el', -.06], '+': ['zoom', -.08], '-': ['zoom', .08] }[e.key];
    if (!p) return;
    e.preventDefault(); C[p[0]] += p[1]; limita(); C.tocada = performance.now(); sucio = true;
  });
  const limita = () => { C.zoom = Math.min(1.35, Math.max(.35, C.zoom)); C.el = Math.min(1.45, Math.max(.28, C.el)); };
  $('#mas').onclick = () => { C.zoom *= .82; limita(); C.tocada = performance.now(); sucio = true; };
  $('#menos').onclick = () => { C.zoom /= .82; limita(); C.tocada = performance.now(); sucio = true; };

  /* ---------- consultar un punto, como el identificador de RAS Mapper ---------- */
  const marca = $('#marca'), ficha = $('#ficha');
  const punto = new THREE.Vector3();
  const cota = (x, z) => {
    const i = Math.floor((x + L / 2) / dx), j = Math.floor((z + L / 2) / dx);
    return i < 0 || j < 0 || i >= n || j >= n ? null : j * n + i;
  };
  function consulta(cx, cy) {
    if (vista === 'nube') return;
    const r = lienzo.getBoundingClientRect();
    const ray = new THREE.Raycaster();
    ray.setFromCamera(new THREE.Vector2((cx - r.left) / r.width * 2 - 1, -(cy - r.top) / r.height * 2 + 1), cam);
    const o = ray.ray.origin, dir = ray.ray.direction, p = new THREE.Vector3();
    for (let s = 0; s < 9000; s += 3) {
      p.copy(o).addScaledVector(dir, s);
      const k = cota(p.x, p.z);
      if (k === null) continue;
      if (p.y <= Y(zs[k])) {
        punto.set(p.x, Y(zs[k]), p.z);
        ficha.dataset.k = k; ficha.hidden = false; marca.hidden = false; sucio = true;
        C.tocada = performance.now() + 6000;
        return;
      }
    }
    ficha.hidden = true; marca.hidden = true;
  }
  function pintaFicha() {
    if (ficha.hidden) return;
    const k = +ficha.dataset.k, h = ultima ? ultima.h[k] : 0, v = ultima ? ultima.v[k] : 0;
    ficha.innerHTML = `<dl><div><dt>Cota</dt><dd>${coma(T.zmin + zs[k], 1)} m</dd></div>`
      + (ed[k] > 0 ? '<div><dt>Edificio</dt><dd>bloquea el paso</dd></div></dl>'
        : `<div><dt>Calado</dt><dd>${coma(h, 2)} m</dd></div><div><dt>Velocidad</dt><dd>${coma(v, 2)} m/s</dd></div><div><dt>Calado × velocidad</dt><dd>${coma(h * v, 2)} m²/s</dd></div></dl>`);
    const q = punto.clone().project(cam);
    const x = (q.x + 1) / 2 * ancho, y = (1 - q.y) / 2 * alto;
    marca.style.transform = `translate(${x}px,${y}px)`;
    ficha.style.transform = `translate(${Math.min(Math.max(x + 12, 8), ancho - ficha.offsetWidth - 8)}px,${Math.min(Math.max(y - ficha.offsetHeight - 10, 8), alto - ficha.offsetHeight - 8)}px)`;
  }

  /* ---------- arranque: nube de puntos, terreno y agua ---------- */
  let intro = quieto ? null : performance.now() + 150;
  if (quieto) ponVista(); else { uNube.ver.value = 1; for (const o of [casas, arboles]) o.visible = false; }
  if (quieto) nube.visible = false;

  new IntersectionObserver(([e]) => { visible = e.isIntersecting; manda(); }, { threshold: .05 }).observe(caja);
  document.addEventListener('visibilitychange', manda);

  let antes = performance.now();
  renderer.setAnimationLoop(ahora => {
    if (!visible) { antes = ahora; return; }
    const seg = Math.min(.05, (ahora - antes) / 1000); antes = ahora;
    if (intro !== null) {
      const t = (ahora - intro) / 1000;
      uNube.sube.value = Math.max(0, Math.min(1, t / 1.7));
      const f = Math.max(0, Math.min(1, (t - 2.3) / 1));
      U.aparece.value = f;
      uNube.ver.value = 1 - f;
      for (const o of [casas, arboles]) o.visible = f > 0;
      if (f >= 1) { intro = null; nube.visible = false; }
      sucio = true;
    }
    if (!quieto && ahora - C.tocada > 3000 && !dedos.size) { C.az += seg * .07; sucio = true; }
    const hayAgua = ultima && ultima.marcha;
    if (hayAgua && !quieto) { U.t.value = ahora / 1000; sucio = true; }
    if (!sucio) return;
    sucio = false;
    coloca();
    renderer.render(escena, cam);
    pintaFicha();
    if (!caja.classList.contains('listo')) caja.classList.add('listo');
  });

  lienzo.addEventListener('webglcontextlost', e => { e.preventDefault(); sinTresD(); });
  manda();
  // para las pruebas
  window.visor = { C, estado: () => ultima && { t: ultima.t, ha: ultima.mojada, hmax: ultima.hmax, vmax: ultima.vmax, graves: ultima.graves }, info: () => renderer.info.render };
}

function imagen(src) {
  return new Promise((ok, mal) => { const i = new Image(); i.onload = () => ok(i); i.onerror = mal; i.src = src; });
}
function pixeles(img, lado) {
  const c = document.createElement('canvas'); c.width = c.height = lado;
  const x = c.getContext('2d', { willReadFrequently: true });
  x.drawImage(img, 0, 0, lado, lado);
  return x.getImageData(0, 0, lado, lado).data;
}

arranca().catch(e => { console.error(e); sinTresD(); });
