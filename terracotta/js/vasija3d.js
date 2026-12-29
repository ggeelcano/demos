// La vasija de Terracotta en el torno: nace de un pegote de barro, se moldea con el dedo y se cuece.
// Al bajar la página la cámara entra por la boca y sale a su comedor, donde se van encendiendo las luces.
import * as T from './vendor/three.module.min.js';

const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
const IMG = new URL('../img/', import.meta.url).href;
const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mez = (a, b, t) => a + (b - a) * t, suave = t => t * t * (3 - 2 * t), tramo = (p, a, b) => suave(lim((p - a) / (b - a)));

// ---------- formas, copiadas a ojo de su estantería. Pares [altura 0-1, radio]
export const FORMAS = [
  { alto: 2.05, p: [[0, .50], [.10, .66], [.30, .86], [.50, .89], [.66, .76], [.78, .55], [.86, .47], [.93, .50], [1, .58]] },
  { alto: 2.15, p: [[0, .46], [.12, .68], [.27, .82], [.42, .76], [.53, .58], [.62, .54], [.74, .64], [.84, .60], [.93, .46], [1, .43]] },
  { alto: 1.70, p: [[0, .52], [.12, .78], [.34, 1.02], [.56, 1.03], [.76, .82], [.88, .60], [.94, .57], [1, .60]] },
  { alto: 2.40, p: [[0, .60], [.08, .68], [.30, .72], [.60, .73], [.80, .72], [.90, .66], [.96, .56], [1, .52]] },
  { alto: 1.95, p: [[0, .40], [.10, .43], [.22, .56], [.42, .82], [.62, .93], [.80, .90], [.92, .86], [1, .90]] },
];
const PEGOTE = { alto: .82, p: [[0, .90], [.2, 1.02], [.45, .98], [.7, .80], [.88, .55], [1, .40]] }, COLUMNA = { alto: 2.45, p: [[0, .66], [.15, .54], [.5, .48], [.8, .47], [.93, .47], [1, .49]] };
const N = 72, LAB = 9, DEN = 34, M = N + 1 + LAB + DEN, SEG = 144, GR = .062;

function perfil(F) { // curva suave por los puntos (Catmull-Rom monótona de andar por casa)
  const P = F.p, r = new Float32Array(N + 1);
  for (let i = 0; i <= N; i++) {
    const y = i / N; let k = 0; while (k < P.length - 2 && P[k + 1][0] < y) k++;
    const a = P[Math.max(0, k - 1)], b = P[k], c = P[k + 1], d = P[Math.min(P.length - 1, k + 2)], h = c[0] - b[0], t = (y - b[0]) / h;
    const m0 = (c[1] - a[1]) / (c[0] - a[0]) * h, m1 = (d[1] - b[1]) / (d[0] - b[0]) * h, t2 = t * t, t3 = t2 * t;
    r[i] = (2 * t3 - 3 * t2 + 1) * b[1] + (t3 - 2 * t2 + t) * m0 + (-2 * t3 + 3 * t2) * c[1] + (t3 - t2) * m1;
  }
  return r;
}

// ---------- ruido y barro en el sombreador
const RUIDO = `
float h3(vec3 p){ p=fract(p*.3183099+vec3(.71,.113,.419)); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
uniform highp sampler3D uRuido;
float vn(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return texture(uRuido,(i+f+.5)/64.).r; }
const mat3 GI=mat3(.00,.80,.60,-.80,.36,-.48,-.60,-.48,.64);
float fbm(vec3 p){ float s=.52*vn(p); p=GI*p*2.03+7.1; s+=.27*vn(p); p=GI*p*2.02+3.7; s+=.14*vn(p); p=GI*p*2.04+1.9; return s+.07*vn(p); }
float poros(vec3 p){ vec3 i=floor(p-.5); float d=1.; for(int z=0;z<2;z++)for(int y=0;y<2;y++)for(int x=0;x<2;x++){ vec3 q=i+vec3(x,y,z); vec4 k=vec4(h3(q),h3(q+11.3),h3(q+5.7),h3(q+2.9)); d=min(d,length(q+.25+.5*k.yzw-p)/(.35+.65*max(0.,k.x-.62)/.38)+step(k.x,.62)*9.); } return 1.-smoothstep(.16,.42,d); }`;
const BARRO = `
varying vec3 vP; varying float vY, vD;
uniform float uMojado, uCalor, uFrente, uAlto, uDentro;
${RUIDO}
float hPoro;
float relieve(vec3 p){ float a=atan(p.x,p.z); // surcos de los dedos en espiral, grano y algún poro
  float s=p.y*27.+a+1.6*vn(p*1.7)+.9*vn(vec3(p.y*5.,2.,4.)); float surco=pow(.5+.5*sin(s),1.7);
  float fino=.5+.5*sin(p.y*118.+a*3.+vn(p*4.)*3.); float poro=hPoro;
  return surco*.0105*(.45+.9*vn(vec3(p.y*2.3,9.,1.)))+fino*.0016+fbm(p*15.)*.0125*(1.-.45*uMojado)+vn(GI*p*60.)*.0016*(1.-uMojado)-poro*.0065*(1.-uMojado); }`;

function materialBarro(U) {
  const m = new T.MeshPhysicalMaterial({ color: '#ffffff', roughness: .85, metalness: 0, clearcoat: 0, side: T.DoubleSide, envMapIntensity: 1 });
  m.defines = { ...m.defines, USE_CLEARCOAT: '' };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aB; varying vec3 vP; varying float vY, vD;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP=position; vY=aB.x; vD=aB.y;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + BARRO)
      .replace('#include <color_fragment>', `
        float p0=poros(vP*13.), pdx=dFdx(p0), pdy=dFdy(p0);
        float gB=fbm(vP*vec3(2.1,1.5,2.1)+4.), gF=fbm(vP*9.), gG=vn(GI*vP*46.);
        vec3 claro=vec3(.560,.215,.098), medio=vec3(.375,.118,.050), humo=vec3(.030,.0165,.0125), ceniza=vec3(.70,.44,.27);
        vec3 seco=mix(medio,claro,smoothstep(.30,.68,gB*.72+gF*.34)); seco=mix(seco,ceniza,.42*smoothstep(.56,.80,fbm(vP*vec3(1.6,2.6,1.6)+11.)));
        seco*=.86+.26*gG; seco*=1.-.42*p0;
        float tizne=smoothstep(.36,.94,(1.-vY)*1.05+(gB-.5)*1.25+(gF-.5)*.34); float hombro=smoothstep(.60,.78,fbm(vP*vec3(1.2,1.7,1.2)+21.))*.85;
        seco=mix(seco,humo,clamp(max(tizne*.94,hombro),0.,1.));
        vec3 mojado=vec3(.225,.082,.040)*(.80+.42*gB)*(.94+.12*gF);
        vec3 barro=mix(seco,mojado,uMojado);
        barro*=mix(1.,.10+.35*uDentro,smoothstep(0.,.55,vD)); // dentro no entra luz
        diffuseColor.rgb*=barro;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(mix(.80,.60,tizne),.30+.16*gF,uMojado);')
      .replace('#include <normal_fragment_maps>', `
        { hPoro=p0; float h0=relieve(vP); hPoro=p0+pdx; float hx=relieve(vP+dFdx(vP))-h0; hPoro=p0+pdy; float hy=relieve(vP+dFdy(vP))-h0; vec3 q=-vViewPosition,sx=normalize(dFdx(q)),sy=normalize(dFdy(q)); vec3 sX=dFdx(q),sY=dFdy(q),R1=cross(sY,normal),R2=cross(normal,sX); float dt=dot(sX,R1)*faceDirection;
          vec3 gr=sign(dt)*(hx*R1+hy*R2); float lejos=smoothstep(.030,.008,fwidth(vP.x)+fwidth(vP.y)*.6+fwidth(vP.z)); normal=normalize(abs(dt)*normal-gr*(vD>.001?.3:1.)*mix(.12,1.,lejos)*smoothstep(.10,.50,abs(dot(normalize(q),normal)))); }`)
      .replace('#include <clearcoat_normal_fragment_maps>', '#include <clearcoat_normal_fragment_maps>\n clearcoatNormal=normal;')
      .replace('#include <emissivemap_fragment>', `
        { float f=vP.y/uAlto, borde=uFrente+.10*(gB-.5)+.05*(gF-.5), brasa=smoothstep(borde+.03,borde-.10,f)*uCalor; float grieta=.90+.34*(gF-.5)+.10*gG;
          diffuseColor.rgb*=1.-.93*brasa; vec3 rojo=vec3(1.15,.115,.006), oro=vec3(1.45,.335,.026); float cerca=smoothstep(.62,.0,borde-f); totalEmissiveRadiance+=mix(rojo*.62,oro,cerca)*brasa*grieta*.80;
          totalEmissiveRadiance+=vec3(1.,.30,.075)*uDentro*(.16+.9*gB*gB)*smoothstep(.02,.75,vD)*(.80+.20*sin(vP.y*27.+atan(vP.x,vP.z)));
          float filo=exp(-pow((f-borde)*22.,2.))*uCalor; totalEmissiveRadiance+=vec3(1.,.42,.09)*filo*.75; }`)
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n material.clearcoat=.85*uMojado*(vD>.001?.2:1.); material.clearcoatRoughness=.16+.10*gF;');
  };
  return m;
}

function ruido3() { const n = 64, d = new Uint8Array(n * n * n); let s = 11; for (let i = 0; i < d.length; i++) d[i] = (s = (s * 16807) % 2147483647) >> 8; const t = new T.Data3DTexture(d, n, n, n); t.format = T.RedFormat; t.minFilter = t.magFilter = T.LinearFilter; t.wrapS = t.wrapT = t.wrapR = T.RepeatWrapping; t.unpackAlignment = 1; t.needsUpdate = true; return t; }
function anillos() { // plato del torno: acero cepillado en círculos
  const n = 512, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'), d = x.createImageData(n, n); let s = 7; const az = () => (s = (s * 16807) % 2147483647) / 2147483647, L = Array.from({ length: 400 }, az);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const r = Math.hypot(i - n / 2, j - n / 2) / (n / 2), k = r * 380, q = Math.floor(k), v = mez(L[q % 400], L[(q + 1) % 400], k - q), o = (j * n + i) * 4, g = 120 + v * 90 + az() * 26; d.data[o] = d.data[o + 1] = d.data[o + 2] = g; d.data[o + 3] = 255; }
  x.putImageData(d, 0, 0); const t = new T.CanvasTexture(c); t.anisotropy = 8; return t;
}
function piedra() { // tablero oscuro con vetas, como sus mesas
  const n = 1024, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'); x.fillStyle = '#2a201b'; x.fillRect(0, 0, n, n); let s = 23; const az = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 900; i++) { const r = 20 + az() * 120, X = az() * n, Y = az() * n, g = x.createRadialGradient(X, Y, 0, X, Y, r), a = az() * .05; g.addColorStop(0, az() > .5 ? `rgba(92,66,52,${a})` : `rgba(4,3,3,${a * 1.6})`); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(X - r, Y - r, 2 * r, 2 * r); }
  for (let i = 0; i < 0; i++) { let X = az() * n, Y = az() * n, a = az() * 6.3; x.lineWidth = .4 + az() * 1.3; x.strokeStyle = `rgba(${170 + az() * 50},${140 + az() * 30},${118 + az() * 20},${.10 + az() * .30})`; x.beginPath(); x.moveTo(X, Y); for (let k = 0; k < 40; k++) { a += (az() - .5) * .7; X += Math.cos(a) * 16; Y += Math.sin(a) * 16; x.lineTo(X, Y); } x.stroke(); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; return t;
}

// ---------- su comedor, a oscuras, con cada luz por separado
const LUZ = [[.455, .55, .12, .46], [.085, .80, .13, .24], [.155, .40, .11, .27], [.60, .42, .085, .30], [.70, .42, .085, .30], [.81, .42, .11, .30], [.685, .90, .17, .22]];
function materialSala(U) {
  return new T.ShaderMaterial({ uniforms: U, depthTest: true, vertexShader: 'uniform float plano; void main(){ gl_Position=plano>.5?vec4(position.xy*2.,0.,1.):projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform sampler2D foto; uniform vec2 tam,centro,mov; uniform float aire,todo,luz[7]; uniform vec4 L[7];
    void main(){ vec2 s=gl_FragCoord.xy/tam-.5; float ap=tam.x/tam.y, as=1.9238; vec2 k=ap>as?vec2(1.,as/ap):vec2(ap/as,1.); vec2 u=centro+s*k/aire;
      float cerca=smoothstep(.62,.0,u.y)*.8+smoothstep(.42,.0,u.x)*.6; u+=mov*(cerca-.35); u=clamp(u,.001,.999); vec3 c=texture2D(foto,u).rgb;
      float l=.10+todo; for(int i=0;i<7;i++){ vec2 q=(u-L[i].xy)/L[i].zw; l+=luz[i]*1.08*exp(-dot(q,q)); } gl_FragColor=vec4(c*min(l,1.),1.); }` });
}

export async function crear(lienzo, { zona, alTocar, alCocer, alCalor, alViajar, alTerminar, intro } = {}) {
  const R = new T.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true, powerPreference: 'high-performance' });
  R.setClearColor(0, 0); R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.12; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
  const E = new T.Scene(), cam = new T.PerspectiveCamera(21, 1, .1, 60);

  // la luz ambiente sale de una foto de su sala
  const foto = await new T.TextureLoader().loadAsync(IMG + 'entorno.webp'); foto.mapping = T.EquirectangularReflectionMapping; foto.colorSpace = T.SRGBColorSpace;
  const ambiente = () => { const g = new T.PMREMGenerator(R), t = g.fromEquirectangular(foto).texture; g.dispose(); return t; };
  E.environment = ambiente(); E.environmentIntensity = .85; E.environmentRotation.y = 2.2;

  const foco = new T.SpotLight('#ffd4a4', 330, 0, .30, .75, 2); foco.position.set(-4.6, 7.0, 5.2); foco.target.position.set(0, .8, 0); foco.castShadow = true; foco.shadow.mapSize.set(1024, 1024); foco.shadow.radius = 5; foco.shadow.bias = -.0004; foco.shadow.normalBias = .02; foco.shadow.camera.near = 5; foco.shadow.camera.far = 16;
  const contra = new T.SpotLight('#ff8a3c', 190, 0, .5, .9, 2); contra.position.set(5.2, 2.6, -4.2); contra.target.position.set(0, 1.0, 0);
  const relleno = new T.DirectionalLight('#8fa6c4', .22); relleno.position.set(3, 2, 6);
  E.add(foco, foco.target, contra, contra.target, relleno);

  // ---- vasija
  const U = { uMojado: { value: 0 }, uCalor: { value: 0 }, uFrente: { value: 0 }, uAlto: { value: 2 }, uDentro: { value: 0 }, uRuido: { value: ruido3() } };
  const geo = new T.BufferGeometry(), pos = new Float32Array(M * (SEG + 1) * 3), nor = new Float32Array(pos.length), ab = new Float32Array(M * (SEG + 1) * 2), ind = [];
  for (let j = 0; j < M - 1; j++) for (let i = 0; i < SEG; i++) { const a = j * (SEG + 1) + i, b = a + SEG + 1; ind.push(a, a + 1, b, a + 1, b + 1, b); }
  const aPos = new T.BufferAttribute(pos, 3).setUsage(T.DynamicDrawUsage), aNor = new T.BufferAttribute(nor, 3).setUsage(T.DynamicDrawUsage), aAb = new T.BufferAttribute(ab, 2).setUsage(T.DynamicDrawUsage);
  geo.setAttribute('position', aPos); geo.setAttribute('normal', aNor); geo.setAttribute('aB', aAb); geo.setIndex(ind); geo.boundingSphere = new T.Sphere(new T.Vector3(0, 1.2, 0), 2.6);
  const CS = new Float32Array(SEG + 1), SN = new Float32Array(SEG + 1), MANO = new Float32Array(SEG + 1); for (let i = 0; i <= SEG; i++) { const a = i / SEG * Math.PI * 2; CS[i] = Math.cos(a); SN[i] = Math.sin(a); MANO[i] = .0065 * Math.sin(2 * a + .6) + .0035 * Math.sin(3 * a + 2.1); }

  let nF = 0, alto = FORMAS[0].alto; let r = perfil(FORMAS[0]); const pr = new Float32Array(M), py = new Float32Array(M), pd = new Float32Array(M), pv = new Float32Array(M);
  function teje() { // del perfil a la malla: pared de fuera, labio redondo y pared de dentro
    for (let i = 0; i <= N; i++) { pr[i] = r[i]; py[i] = i / N * alto; pd[i] = 0; pv[i] = i / N; }
    pr[0] = r[0] - .018;
    const rl = r[N] - GR / 2; for (let k = 1; k <= LAB; k++) { const a = k / (LAB + 1) * Math.PI; pr[N + k] = rl + Math.cos(a) * GR / 2; py[N + k] = alto + Math.sin(a) * GR / 2; pd[N + k] = 0; pv[N + k] = 1; }
    for (let k = 0; k < DEN; k++) { const t = k / (DEN - 1), y = (1 - t * .93), f = y * N, i = Math.min(N - 1, Math.floor(f)), q = mez(r[i], r[i + 1], f - i), j = N + 1 + LAB + k; pr[j] = k === DEN - 1 ? 0 : q - GR; py[j] = y * alto; pd[j] = .012 + t * 1.1; pv[j] = y; }
    let o = 0, u = 0; for (let j = 0; j < M; j++) {
      const a = Math.max(0, j - 1), b = Math.min(M - 1, j + 1), dr = pr[b] - pr[a], dy = py[b] - py[a], l = Math.hypot(dr, dy) || 1, nr = dy / l, ny = -dr / l;
      for (let i = 0; i <= SEG; i++) { const q = pr[j] * (1 + MANO[i]); pos[o] = SN[i] * q; pos[o + 1] = py[j]; pos[o + 2] = CS[i] * q; nor[o] = SN[i] * nr; nor[o + 1] = ny; nor[o + 2] = CS[i] * nr; o += 3; ab[u++] = pv[j]; ab[u++] = pd[j]; }
    }
    aPos.needsUpdate = aNor.needsUpdate = aAb.needsUpdate = true; U.uAlto.value = alto;
  }
  teje();
  const barro = new T.Mesh(geo, materialBarro(U)); barro.castShadow = barro.receiveShadow = true; barro.position.y = .115; barro.frustumCulled = false;

  // ---- torno y mesa
  const giro = new T.Group(), tx = anillos(); const mAcero = new T.MeshStandardMaterial({ color: '#4d4743', metalness: .9, roughness: .62, roughnessMap: tx, bumpMap: tx, bumpScale: .5, envMapIntensity: .8 }), mCanto = new T.MeshStandardMaterial({ color: '#4a423d', metalness: 1, roughness: .42 });
  const plato = new T.Mesh(new T.CylinderGeometry(1.34, 1.34, .085, 128), [mCanto, mAcero, mAcero]); plato.position.y = .0715; plato.receiveShadow = plato.castShadow = true;
  giro.add(plato, barro); E.add(giro);
  const pi = piedra(); pi.repeat.set(.8, .8); const mesa = new T.Mesh(new T.CylinderGeometry(2.12, 2.07, .13, 160), [new T.MeshStandardMaterial({ color: '#2a1d17', roughness: .5 }), new T.MeshPhysicalMaterial({ map: pi, roughness: .62, clearcoat: .30, clearcoatRoughness: .30, envMapIntensity: .28 }), new T.MeshBasicMaterial({ color: '#0b0706' })]);
  mesa.position.y = -.065; mesa.receiveShadow = true; E.add(mesa);
  const mancha = (l, y, a, q) => { const m = new T.Mesh(new T.PlaneGeometry(l, l), new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { a: { value: a }, q: { value: q } }, vertexShader: 'varying vec2 u; void main(){ u=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 u; uniform float a,q; void main(){ float d=length(u); gl_FragColor=vec4(.012,.006,.004,a*(1.-smoothstep(q,1.,d))); }' })); m.rotation.x = -Math.PI / 2; m.position.y = y; m.renderOrder = 2; E.add(m); return m; };
  const manchas = [mancha(3.9, .004, .85, .46), mancha(2.0, .1165, .9, .42)], sBase = manchas[1];

  // ---- chispas de la cocción
  const NC = 90, cp = new Float32Array(NC * 3), cv = Array.from({ length: NC }, () => ({ t: 9, x: 0, y: 0, z: 0, a: 0, v: 1, d: 1 })), cg = new T.BufferGeometry(), ca = new Float32Array(NC); cg.setAttribute('position', new T.BufferAttribute(cp, 3)); cg.setAttribute('a', new T.BufferAttribute(ca, 1));
  const chispas = new T.Points(cg, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { k: { value: 1 } }, vertexShader: 'attribute float a; varying float A; uniform float k; void main(){ A=a; vec4 p=modelViewMatrix*vec4(position,1.); gl_PointSize=k*(.6+a)*28./-p.z; gl_Position=projectionMatrix*p; }', fragmentShader: 'varying float A; void main(){ float d=length(gl_PointCoord-.5)*2.; float f=smoothstep(1.,.0,d); gl_FragColor=vec4(mix(vec3(1.,.28,.04),vec3(1.,.8,.4),A)*A,f*f*A); }' })); chispas.frustumCulled = false; E.add(chispas);
  const brasa = new T.PointLight('#ff6a1e', 0, 7, 1.6); brasa.position.set(0, .9, 1.5); E.add(brasa);

  // ---- comedor
  const US = { foto: { value: null }, tam: { value: new T.Vector2(1, 1) }, centro: { value: new T.Vector2(.46, .5) }, mov: { value: new T.Vector2() }, aire: { value: 1.35 }, todo: { value: 0 }, luz: { value: [1, 0, 0, 0, 0, 0, 0] }, L: { value: LUZ.map(l => new T.Vector4(...l)) } };
  const disco = new T.Mesh(new T.CircleGeometry(1, 96), materialSala({ ...US, plano: { value: 0 } })), telon = new T.Mesh(new T.PlaneGeometry(1, 1), materialSala({ ...US, plano: { value: 1 } }));
  disco.rotation.x = -Math.PI / 2; telon.material.depthTest = false; telon.renderOrder = 9; telon.frustumCulled = disco.frustumCulled = false; disco.visible = telon.visible = false; E.add(disco, telon);
  let salaLista = false; const traeSala = () => new T.TextureLoader().loadAsync(IMG + 'sala.webp').then(x => { x.generateMipmaps = false; x.minFilter = T.LinearFilter; US.foto.value = x; R.initTexture(x); salaLista = true; pide = true; });
  let v = 0, vP = 0, q = 0, qM = 0, mx = 0, my = 0;
  function luces(t) { // orden: neón del fondo, ojo, labios, pared y lámpara
    const neon = (x, k) => x <= 0 ? 0 : x >= 1 ? 1 : (Math.sin(t * .031 + k) * Math.sin(t * .0173 + k * 3) > -.12 ? .35 + .65 * x : .06), en = (a, b) => suave(lim((q - a) / (b - a))), l = US.luz.value;
    l[0] = 1; l[1] = neon(lim((q - .03) / .10), 1); l[2] = neon(lim((q - .12) / .10), 4); l[3] = en(.28, .40); l[4] = en(.36, .48); l[5] = en(.44, .56); l[6] = en(.54, .68); US.todo.value = en(.60, .90);
    const ap = W / H, kx = Math.min(1, ap / 1.9238), ky = Math.min(1, 1.9238 / ap), a = mez(1.35, 1.0, suave(lim(q / .85))); US.aire.value = a; const hx = kx / 2 / a, hy = ky / 2 / a;
    let x = mez(.46, .13, suave(lim((q - .04) / .20))); x = mez(x, .70, suave(lim((q - .30) / .46))); US.centro.value.set(lim(x, hx, 1 - hx), lim(mez(.5, .48, q), hy, 1 - hy)); US.mov.value.set(mx * .012, my * .008);
  }

  // ---- encuadre
  let W = 1, H = 1, Z = { x: .5, y: .8, esc: .5 }, esc = 1;
  let nitidez = 1, lentos = 0, vistos = 0; // si el equipo va justo, menos puntos y mismo movimiento
  function mide() {
    const b = lienzo.getBoundingClientRect(); W = Math.max(1, b.width); H = Math.max(1, b.height); R.setPixelRatio(Math.min(devicePixelRatio || 1, 2) * nitidez); R.setSize(W, H, false); Z = zona(W, H); chispas.material.uniforms.k.value = R.getPixelRatio();
    const fov = 21 * Math.PI / 180, alt = 2.3 / Z.esc, d = alt / 2 / Math.tan(fov / 2), el = 9.5 * Math.PI / 180; esc = H / alt; // píxeles por unidad a la altura de la vasija
    D0 = d; EL = el; cam.aspect = W / H; US.tam.value.set(W * R.getPixelRatio(), H * R.getPixelRatio()); coloca();
  }
  let D0 = 9, EL = .16, yD = .8;
  function coloca() { // v=0: la vasija en el torno. v=1: dentro, pegado al fondo
    let m = 0; for (let i = Math.round(N * .2); i <= N * .6; i++) if (r[i] > r[m] || !m) m = i; yD = .115 + m / N * alto; disco.position.y = yD; disco.scale.setScalar(r[m] - GR + .012);
    const e = mez(EL, Math.PI / 2, tramo(v, .02, .42)), K = .30 * tramo(v, 0, .44) + .70 * tramo(v, .34, 1), d = Math.exp(mez(Math.log(D0), Math.log(.11), K)), y = mez(1.0, yD, tramo(v, .08, .46)), c = 1 - tramo(v, 0, .40);
    cam.fov = mez(21, 46, tramo(v, .30, .85)); cam.near = mez(.5, .03, tramo(v, .2, .6)); cam.up.set(0, Math.cos(e), -Math.sin(e)); cam.position.set(0, y + Math.sin(e) * d, Math.cos(e) * d); cam.lookAt(0, y, 0);
    cam.setViewOffset(W, H, W * (.5 - Z.x) * c, H * (.5 - Z.y) * c, W, H); cam.updateProjectionMatrix(); U.uDentro.value = tramo(v, .10, .42);
  }

  // ---- estado
  let ang = .4, vel = .62, mano = null, mojado = 0, coc = -1, tCoc = 0, quieta = -1e9, visto = true, t0 = performance.now(), sucio = false, pide = true, forma = null, guion = [], suya = false, porGuardar = false, parada = false, ultimo = performance.now(), calorA = 0;
  const VEL = reducido ? 0 : .62; vel = VEL;
  function cuece() { if (reducido) { coc = -1; mojado = 0; U.uMojado.value = 0; pide = true; return; } coc = 0; alCocer?.(); }
  function enBarro(e) { const b = lienzo.getBoundingClientRect(), x = (e.clientX - b.left - W * Z.x) / esc, y = 1.0 - .115 + (H * Z.y - (e.clientY - b.top)) / esc * 1.01; return { x, y, u: y / alto }; }
  function cerca(e) { const p = enBarro(e), i = Math.round(lim(p.u) * N); return p.u > -.06 && p.u < 1.1 && Math.abs(p.x) < r[i] + (e.pointerType === 'touch' ? .42 : .22); }

  lienzo.addEventListener('pointermove', e => {
    if (!mano) { if (e.pointerType === 'mouse') lienzo.style.cursor = v < .03 && cerca(e) ? 'grab' : ''; return; }
    if (e.pointerId !== mano.id) return; const p = enBarro(e); mano.x = Math.abs(p.x); mano.u = lim(p.u); if (Math.hypot(e.clientX - mano.cx, e.clientY - mano.cy) > 5) mano.movio = true; pide = true;
  });
  lienzo.addEventListener('pointerdown', e => {
    if (e.button || !e.isPrimary || v > .03 || !cerca(e)) return; guion = []; suya = porGuardar = true; const p = enBarro(e), i = Math.round(lim(p.u) * N);
    mano = { id: e.pointerId, x: Math.abs(p.x), u: lim(p.u), of: r[i] - Math.abs(p.x), cx: e.clientX, cy: e.clientY, movio: false, l: Math.sign(p.x) || 1 }; coc = -1; forma = null; U.uCalor.value = 0; lienzo.setPointerCapture(e.pointerId); lienzo.style.cursor = 'grabbing'; alTocar?.();
  });
  const suelta = e => { if (!mano || e.pointerId !== mano.id) return; mano = null; quieta = performance.now(); lienzo.style.cursor = ''; };
  lienzo.addEventListener('pointerup', suelta); lienzo.addEventListener('pointercancel', suelta);

  function empuja(u, meta, dt, ancho = .115) { // la pared va hacia el dedo y arrastra a sus vecinas
    const i = u * N, act = r[Math.round(i)], d = (meta - act) * (1 - Math.exp(-dt * 13)); if (Math.abs(d) < 1e-5) return;
    for (let k = 0; k <= N; k++) { const g = Math.exp(-Math.pow((k / N - u) / ancho, 2)); r[k] = lim(r[k] + d * g, .20, 1.24); }
    for (let v = 0; v < 2; v++) { let a = r[0]; for (let k = 1; k < N; k++) { const b = r[k]; r[k] = b + (a + r[k + 1] - 2 * b) * .16; a = b; } }
    r[0] = lim(r[0], .30, .95); sucio = true;
  }
  function chispa() { const c = cv.find(c => c.t >= c.d); if (!c) return; const f = lim(U.uFrente.value), i = Math.round(f * N), a = Math.random() * 6.3; c.x = Math.sin(a) * (r[i] + .03); c.z = Math.cos(a) * (r[i] + .03); c.y = f * alto + .115; c.a = Math.random() * 6.3; c.v = .5 + Math.random() * .8; c.t = 0; c.d = .7 + Math.random() * 1.1; }

  function pasa(t) {
    const dt = Math.min(.04, (t - t0) / 1000); t0 = t; if (!visto || document.hidden) return;
    if (!reducido && nitidez > .6) { vistos++; if (dt > .029) lentos++; if (vistos > 70) { if (lentos > 35) { nitidez = Math.max(.6, nitidez - .2); mide(); } vistos = lentos = 0; } }
    const meta = mano || forma || guion.length ? (reducido ? 0 : 6.4) : parada ? 0 : VEL * (1 + 1.6 * tramo(v, .1, .5)); const vM = salaLista ? vP : Math.min(vP, .3); v += (vM - v) * (1 - Math.exp(-dt * 9)); if (Math.abs(vM - v) < 4e-4) v = vM; q += (qM - q) * (1 - Math.exp(-dt * 7)); if (Math.abs(qM - q) < 4e-4) q = qM; const lleno = v > .992 && salaLista;
    alViajar?.(v, q); if (lleno !== telon.visible) { telon.visible = lleno; giro.visible = mesa.visible = !lleno; for (const m of manchas) m.visible = !lleno; R.shadowMap.autoUpdate = !lleno; } disco.visible = !lleno && v > .12 && salaLista; if (v > .1) luces(t);
    if (lleno) { t0 = t; R.render(E, cam); return; }
    vel += (meta - vel) * (1 - Math.exp(-dt * (mano ? 3.4 : 1.25))); ang += vel * dt;
    if (mano) { mojado = lim(mojado + dt * 3.2); if (mano.movio) empuja(mano.u, mano.x + mano.of, dt); }
    else if (!forma && guion.length) { mojado = 1; guion[0].espera -= dt; if (guion[0].espera <= 0) forma = guion.shift(); }
    else if (forma) { const k = 1 - Math.exp(-dt * (forma.k || 5)), P = forma.r; let q = 0; for (let i = 0; i <= N; i++) { const d = P[i] - r[i]; q = Math.max(q, Math.abs(d)); r[i] += d * k; } alto += (forma.alto - alto) * k; mojado = lim(mojado + dt * 3); sucio = true; if (reducido || q < .012 && Math.abs(forma.alto - alto) < .012) { if (!guion.length) { r = P.slice(); alto = forma.alto; } forma = null; quieta = t - 700; } }
    else if (mojado > .5 && coc < 0 && t - quieta > 1300) cuece();
    else if (coc < 0 && !suya && !parada && !reducido && v < .01 && t - ultimo > 8500) { ultimo = t; api.otra(true); }
    if (coc >= 0) { // el fuego sube, seca el barro y se apaga
      coc += dt; const f = coc / 1.9; U.uFrente.value = mez(-.12, 1.25, suave(lim(f))); U.uCalor.value = lim(coc / .25) * (1 - tramo(coc, 1.7, 3.7)); mojado = 1 - tramo(coc, .9, 2.6); if (coc < 2.4) for (let i = 0; i < 2; i++) if (Math.random() < .7) chispa(); ultimo = t; if (coc > 3.8) { coc = -1; mojado = 0; U.uCalor.value = 0; if (porGuardar) { porGuardar = false; alTerminar?.(foto2d()); } }
    }
    if (Math.abs(calorA - U.uCalor.value) > .01 || (calorA && !U.uCalor.value)) alCalor?.(calorA = U.uCalor.value);
    U.uMojado.value = suave(mojado); brasa.intensity = U.uCalor.value * (13 + 2.5 * Math.sin(t / 47) + 1.6 * Math.sin(t / 21)); brasa.position.y = .3 + lim(U.uFrente.value) * alto * .8;
    let vivas = false; for (let i = 0; i < NC; i++) { const c = cv[i]; if (c.t < c.d) { vivas = true; c.t += dt; c.y += c.v * dt; c.x += Math.sin(c.a + c.t * 5) * dt * .25; c.z += Math.cos(c.a + c.t * 4) * dt * .25; } cp[i * 3] = c.x; cp[i * 3 + 1] = c.y; cp[i * 3 + 2] = c.z; ca[i] = c.t < c.d ? Math.pow(1 - c.t / c.d, 1.3) : 0; } if (vivas || chispas.visible) { cg.attributes.position.needsUpdate = cg.attributes.a.needsUpdate = true; } chispas.visible = vivas;
    if (sucio) { teje(); sucio = false; pide = true; } sBase.scale.setScalar(Math.max(.6, r[0] * 1.55));
    if (reducido && !pide) return; pide = false; if (v > 0 || forma || mano || movida) { coloca(); movida = v > 0; } giro.rotation.y = ang; R.render(E, cam);
  }
  let movida = false;
  function foto2d() { // la pieza sola, de frente, para ponerla en la estantería
    const n = 420, o = document.createElement('canvas'); o.width = o.height = n; const quita = [plato, mesa, disco, chispas, ...manchas], eran = quita.map(m => m.visible); quita.forEach(m => m.visible = false);
    R.setPixelRatio(1); R.setSize(n, n, false); cam.aspect = 1; cam.clearViewOffset(); cam.fov = 21; cam.near = .5; const d = 1.3 / Math.tan(10.5 * Math.PI / 180); cam.up.set(0, 1, 0); cam.position.set(0, 1.7, d); cam.lookAt(0, 1.38, 0); cam.updateProjectionMatrix(); R.render(E, cam);
    o.getContext('2d').drawImage(lienzo, 0, 0); quita.forEach((m, i) => m.visible = eran[i]); mide(); R.render(E, cam); return o.toDataURL('image/webp', .9);
  }
  lienzo.addEventListener('webglcontextlost', e => e.preventDefault()); lienzo.addEventListener('webglcontextrestored', () => { E.environment = ambiente(); pide = true; });

  if (intro && !reducido) { r = perfil(PEGOTE); alto = PEGOTE.alto; teje(); mojado = 1; vel = 5; guion = [{ r: perfil(COLUMNA), alto: COLUMNA.alto, k: 3.4, espera: .55 }, { r: perfil(FORMAS[0]), alto: FORMAS[0].alto, k: 3.6, espera: .02 }]; U.uMojado.value = 1; }
  let api, listo = false; mide(); new ResizeObserver(() => { mide(); pide = true; if (visto && listo) R.render(E, cam); }).observe(lienzo); new IntersectionObserver(l => { visto = l.at(-1).isIntersecting; t0 = performance.now(); }).observe(lienzo);
  disco.visible = telon.visible = true; await R.compileAsync(E, cam); disco.visible = telon.visible = false; listo = true; t0 = ultimo = performance.now(); giro.rotation.y = ang; R.render(E, cam); R.setAnimationLoop(pasa); traeSala().catch(() => {});
  if (matchMedia('(hover:hover) and (pointer:fine)').matches) addEventListener('pointermove', e => { mx += (e.clientX / innerWidth * 2 - 1 - mx) * .12; my += (1 - e.clientY / innerHeight * 2 - my) * .12; }, { passive: true });
  return api = {
    viaja(a, b) { vP = a; qM = b; }, pausa(p) { parada = p; }, pegote() { R.setAnimationLoop(null); r = perfil(PEGOTE); alto = PEGOTE.alto; mojado = 1; U.uMojado.value = 1; teje(); mide(); sBase.scale.setScalar(r[0] * 1.55); giro.rotation.y = ang; R.render(E, cam); },
    otra(sola) { if (!sola) suya = porGuardar = false; guion = []; nF = (nF + 1) % FORMAS.length; const f = { r: perfil(FORMAS[nF]), alto: FORMAS[nF].alto }; mano = null; coc = -1; U.uCalor.value = 0; forma = f; pide = true; },
    info: () => ({ v, q, salaLista, suya, ang, vel, mojado, coc, alto, r: Array.from(r), W, H, esc, Z, forma: !!forma, mano: !!mano, calor: U.uCalor.value }),
    pon(o) { if ('ang' in o) ang = o.ang; if ('f' in o) { r = perfil(FORMAS[o.f]); alto = FORMAS[o.f].alto; nF = o.f; sucio = true; } if ('mojado' in o) { mojado = o.mojado; quieta = 1e12; } if ('calor' in o) { coc = o.calor; } pide = true; },
    para() { R.setAnimationLoop(null); }, fija(o) { R.setAnimationLoop(null); if (o) this.pon(o); if (sucio) { teje(); sucio = false; } U.uMojado.value = suave(mojado); if (o?.frente != null) { U.uFrente.value = o.frente; U.uCalor.value = 1; brasa.intensity = 13; brasa.position.y = .3 + o.frente * alto * .8; } sBase.scale.setScalar(Math.max(.6, r[0] * 1.55)); giro.rotation.y = ang; R.render(E, cam); },
  };
}
