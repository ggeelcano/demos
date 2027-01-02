import * as T from './vendor/three.module.min.js';
// Todo se mide sobre la foto del coche (1600 x 900). El punto de fuga de la carretera cae en FX,FY.
const PW=1600,PH=900,FX=860,FY=336,FOC=1067,CX=-1.35,PARA=6.6;
export function cara(t,n=1024){const c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d'),k=n/1000;x.scale(k,k);x.translate(500,500);x.lineJoin='round';x.lineCap='round';
  const pol=(l,r,g=0)=>{x.beginPath();for(let i=0;i<l;i++){const a=g+i/l*Math.PI*2;x[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}x.closePath()};
  const R='#b80d1a',B='#f7f8f6',N='#121214';const tri=(r,d)=>{pol(3,r,d?Math.PI/2:-Math.PI/2)};
  if(t==='stop'){x.fillStyle=B;x.fillRect(-500,-500,1000,1000);pol(8,500,Math.PI/8);x.fillStyle=R;x.fill();x.fillStyle=B;x.font='800 330px Overpass';x.textAlign='center';x.textBaseline='alphabetic';x.save();x.scale(.98,1.12);x.fillText('STOP',0,104);x.restore();x.lineWidth=26;x.strokeStyle=B;pol(8,478,Math.PI/8);x.stroke()}
  if(t==='90'){x.fillStyle=R;x.fillRect(-500,-500,1000,1000);x.fillStyle=B;x.beginPath();x.arc(0,0,384,0,7);x.fill();x.fillStyle=N;x.font='700 470px Overpass';x.textAlign='center';x.fillText('90',0,158)}
  if(t==='ceda'||t==='glorieta'||t==='curva'){const d=t==='ceda';x.fillStyle=R;x.fillRect(-500,-500,1000,1000);x.fillStyle=B;tri(d?352:366,d);x.fill();x.strokeStyle=B;x.lineWidth=22;x.stroke();x.strokeStyle=x.fillStyle=N;
    if(t==='glorieta'){x.translate(0,14);for(let i=0;i<3;i++){x.save();x.rotate(i*Math.PI*2/3-.5);x.lineWidth=34;x.lineCap='butt';x.beginPath();x.arc(0,0,98,-Math.PI/2+.1,-Math.PI/2+1.35);x.stroke();x.rotate(1.35);x.beginPath();x.moveTo(-6,-98-50);x.lineTo(-6,-98+50);x.lineTo(76,-90);x.closePath();x.fill();x.restore()}}
    if(t==='curva'){x.translate(-6,6);x.lineWidth=46;x.lineCap='butt';x.beginPath();x.moveTo(-46,150);x.lineTo(-46,40);x.bezierCurveTo(-46,-50,-8,-62,38,-104);x.stroke();x.save();x.translate(64,-130);x.rotate(.82);x.beginPath();x.moveTo(-62,26);x.lineTo(62,26);x.lineTo(0,-72);x.closePath();x.fill();x.restore()}}
  if(t==='prioridad'){x.fillStyle=B;x.fillRect(-500,-500,1000,1000);pol(4,500,0);x.fillStyle=B;x.fill();x.lineWidth=10;x.strokeStyle=N;pol(4,486,0);x.stroke();pol(4,330,0);x.fillStyle='#f6b60d';x.fill();x.strokeStyle=N;x.stroke()}
  return c}
const TAM={stop:[1.2,8,Math.PI/8],90:[1.16,0],glorieta:[1.42,3,Math.PI/2],curva:[1.42,3,Math.PI/2],ceda:[1.42,3,-Math.PI/2],prioridad:[1.3,4,0]};
export const contorno=t=>{const [,l,g]=TAM[t];const p=[];const n=l||64;for(let i=0;i<n;i++){const a=(g||0)+i/n*Math.PI*2;p.push([Math.cos(a)/2,Math.sin(a)/2])}return p};
// coloca la foto dentro de la caja: devuelve escala y desplazamiento
export function encaja(W,H){const tapa=Math.max(W/PW,H/PH);if(W<760){const s=Math.max(tapa,Math.min(W/780,H/500));const x=Math.min(0,Math.max(W-PW*s,W/2-1062*s)),y=Math.min(0,Math.max(H-PH*s,-52*s));return{s,x,y}}
  const s=tapa;return{s,x:(W-PW*s)/2,y:Math.min(0,Math.max(H-PH*s,-8*s))}}

export async function monta(caja,cab){
  const quieto=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const r=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});r.outputColorSpace=T.SRGBColorSpace;r.toneMapping=T.NoToneMapping;
  let pr=Math.min(devicePixelRatio||1,innerWidth<700?2:1.75);r.setPixelRatio(pr);r.domElement.className='vista';r.domElement.setAttribute('aria-hidden','true');
  const e=new T.Scene();e.fog=new T.Fog('#aebfbd',70,430);const cam=new T.PerspectiveCamera(2*Math.atan(FY/FOC)*180/Math.PI,2*FX/(2*FY),.3,1400);cam.position.set(0,1.2,0);
  const L=new T.TextureLoader(),carga=(u,mr)=>L.loadAsync(u).then(t=>{t.colorSpace=T.SRGBColorSpace;t.anisotropy=r.capabilities.getMaxAnisotropy();if(mr)t.wrapS=t.wrapT=T.MirroredRepeatWrapping;return t});
  const planta=u=>carga(u).then(t=>{t.premultiplyAlpha=true;t.needsUpdate=true;return t});
  const [tc,th,t1,t2,t3,t4,t5]=await Promise.all([carga('img/cielo.webp',1),carga('img/hierba.webp',1),planta('img/linde1.webp'),planta('img/linde2.webp'),planta('img/arbol1.webp'),planta('img/arbol2.webp'),planta('img/cuneta.webp'),document.fonts.load('800 40px Overpass'),document.fonts.load('700 40px Overpass')]);
  // la carretera se curva en el sombreador: todo lo lejano se desplaza con el cuadrado de la distancia
  const U={uK:{value:0},uT:{value:0}};
  const dobla=(m,ramas,frag)=>{m.customProgramCacheKey=()=>'okd'+(ramas?1:0)+(frag||'').length;m.onBeforeCompile=s=>{if(frag)s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',frag);s.uniforms.uK=U.uK;s.uniforms.uT=U.uT;s.vertexShader='uniform float uK;uniform float uT;\n'+s.vertexShader.replace('#include <project_vertex>',`vec4 mvPosition=vec4(transformed,1.);
#ifdef USE_INSTANCING
mvPosition=instanceMatrix*mvPosition;
#endif
${ramas?'mvPosition.x+=uv.y*uv.y*.05*sin(uT*1.3+instanceMatrix[3][0]*.7);':''}
mvPosition=modelViewMatrix*mvPosition;float lej=mvPosition.z;mvPosition.x+=uK*lej*lej;gl_Position=projectionMatrix*mvPosition;`)};return m};
  const bas=(o,ram,fr)=>dobla(new T.MeshBasicMaterial(o),ram,fr);
  // cielo y montes
  tc.wrapT=T.ClampToEdgeWrapping;const alt=800*700/FOC,anc=800*2400/FOC;const cie=new T.Mesh(new T.PlaneGeometry(anc,alt),new T.MeshBasicMaterial({map:tc,fog:false,depthWrite:false}));tc.repeat.x=2400/1750;cie.position.set(0,1.2+(.745-.5)*alt,-800);cie.renderOrder=-5;e.add(cie);
  // tiras de suelo con cortes más juntos cerca
  const tira=(x0,x1,eu,ev,y=0)=>{const n=110,p=[],u=[],ix=[];for(let i=0;i<=n;i++){const z=4-330*Math.pow(i/n,1.9);p.push(x0,y,z,x1,y,z);u.push(eu?x0/eu:0,-z/ev,eu?x1/eu:1,-z/ev);if(i<n){const a=i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);return g};
  const hi=new T.Mesh(tira(-120,120,4.6,4.6,-.05),bas({map:th,color:'#d6d3b0'},0,'vec3 h1=texture2D(map,vMapUv).rgb,h2=texture2D(map,vMapUv*.071+.37).rgb,h3=texture2D(map,vMapUv*.013+.11).rgb;diffuseColor.rgb*=mix(vec3(.135,.17,.055),h1,.55)*(.62+h2.g*1.5)*(.7+h3.g*1.3);'));hi.frustumCulled=false;e.add(hi);
  // asfalto: 12,5 m de largo, que es lo que mide trazo más hueco en carretera convencional
  const X0=-5.75,X1=3.05,LAR=12.5;const ca=document.createElement('canvas');ca.width=1024;ca.height=1408;{const x=ca.getContext('2d'),im=x.createImageData(1024,1408),d=im.data;let sem=7;const az=()=>(sem=(sem*16807)%2147483647)/2147483647;const rod=m=>Math.exp(-Math.pow((m-CX-.95)/.34,2))+Math.exp(-Math.pow((m-CX-2.6)/.34,2))+Math.exp(-Math.pow((m-CX+.95)/.34,2))+Math.exp(-Math.pow((m-CX+2.6)/.34,2));
    for(let j=0;j<1408;j++)for(let i=0;i<1024;i++){const m=X0+i/1024*(X1-X0);const g=az();let v=112-rod(m)*9+(az()-.5)*20+(g>.985?26:g<.02?-26:0);const bor=Math.min(m-X0,X1-m);if(bor<.25)v+=(.25-bor)*40*az();const o=(j*1024+i)*4;d[o]=v;d[o+1]=v;d[o+2]=v+3;d[o+3]=255}x.putImageData(im,0,0);
    const px=m=>(m-X0)/(X1-X0)*1024,raya=(m,w,y0,y1)=>{x.fillStyle='rgba(240,241,238,.94)';x.fillRect(px(m-w/2),y0,px(m+w/2)-px(m-w/2),y1-y0);x.fillStyle='rgba(96,97,100,.5)';for(let i=0;i<(y1-y0)*.5;i++)x.fillRect(px(m-w/2)+az()*(px(m+w/2)-px(m-w/2)),y0+az()*(y1-y0),1+az()*2,1+az()*3)};
    raya(CX-3.5,.15,0,1408);raya(CX+3.5,.15,0,1408);raya(CX,.12,300,300+1408*3.5/LAR)}
  const ta=new T.CanvasTexture(ca);ta.colorSpace=T.SRGBColorSpace;ta.wrapT=T.RepeatWrapping;ta.anisotropy=r.capabilities.getMaxAnisotropy();
  const as=new T.Mesh(tira(X0,X1,0,LAR),bas({map:ta}));as.frustumCulled=false;e.add(as);
  // luz para lo metálico
  const st=new T.Scene();st.add(new T.Mesh(new T.SphereGeometry(20,32,16),new T.ShaderMaterial({side:T.BackSide,vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 p;void main(){float h=p.y;vec3 c=mix(vec3(.95,.97,1.),vec3(.32,.55,.85),smoothstep(0.,.7,h));c=mix(vec3(.2,.22,.13),c,smoothstep(-.06,.05,h));float s=pow(max(0.,dot(p,normalize(vec3(-.35,.62,.55)))),60.);gl_FragColor=vec4(c+s*9.,1.);}'})));
  const pm=new T.PMREMGenerator(r);e.environment=pm.fromScene(st,.02).texture;e.environmentIntensity=.55;const sol=new T.DirectionalLight('#fff6e6',1.9);sol.position.set(-4,8,7);e.add(sol);
  // bionda a la izquierda
  const per=[[0,.43],[.03,.45],[.085,.5],[.085,.54],[.02,.59],[.02,.63],[.085,.68],[.085,.72],[.03,.77],[0,.79]];{const n=90,p=[],ix=[];for(let i=0;i<=n;i++){const z=4-300*Math.pow(i/n,1.9);for(const q of per)p.push(-6.65+q[0],q[1],z)}const m=per.length;for(let i=0;i<n;i++)for(let j=0;j<m-1;j++){const a=i*m+j;ix.push(a,a+m,a+1,a+1,a+m,a+m+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();const b=new T.Mesh(g,dobla(new T.MeshStandardMaterial({color:'#c9cdd0',metalness:.55,roughness:.42,side:T.DoubleSide})));b.frustumCulled=false;e.add(b)}
  const M=new T.Matrix4(),Q=new T.Quaternion(),V=new T.Vector3(),E1=new T.Vector3(),EY=new T.Vector3(0,1,0);const grupos=[];
  const repite=(geo,mat,lista,largo,conColor)=>{const m=new T.InstancedMesh(geo,mat,lista.length);m.frustumCulled=false;if(conColor)lista.forEach((q,i)=>m.setColorAt(i,new T.Color(q.c)));e.add(m);grupos.push({m,lista,largo});return m};
  const post=[];for(let i=0;i<60;i++)post.push({x:-6.72,y:.36,z:i*4,a:1,b:1});repite(new T.BoxGeometry(.1,.8,.06),dobla(new T.MeshStandardMaterial({color:'#9ea3a6',metalness:.5,roughness:.5})),post,240);
  // hitos de arista
  const ch=document.createElement('canvas');ch.width=64;ch.height=512;{const x=ch.getContext('2d');x.fillStyle='#f4f5f2';x.fillRect(0,0,64,512);x.fillStyle='#17181a';x.beginPath();x.moveTo(0,62);x.lineTo(64,34);x.lineTo(64,128);x.lineTo(0,156);x.fill();x.fillStyle='#f2c230';x.fillRect(22,74,20,48)}const tk=new T.CanvasTexture(ch);tk.colorSpace=T.SRGBColorSpace;
  const hit=[];for(let i=0;i<12;i++){hit.push({x:3.55,y:.5,z:i*20+6,a:1,b:1});hit.push({x:-6.15,y:.5,z:i*20+6,a:1,b:1})}repite(new T.CylinderGeometry(.055,.065,1.05,10),bas({map:tk}),hit,240);
  // vegetación
  let sem=41;const az=()=>(sem=(sem*16807)%2147483647)/2147483647;const gr=new T.PlaneGeometry(1,1);gr.translate(0,.5,0);
  const suma='vec4 sm=texture2D(map,vMapUv);sm.rgb/=pow(max(sm.a,.02),1.3);diffuseColor*=sm;';
  const A=[],veg=(tx,l,o={})=>{const q=tx.image.width/tx.image.height;l=l.map(p=>({x:p.x,y:-.06-(p.h*.015),z:p.z,a:p.h*q*(az()<.5?-1:1),b:p.h,r:p.r||0,c:['#fff','#f3f1e2','#e6e8da','#fbf8ea'][az()*4|0]}));l.sort((m,n)=>n.x*n.x-m.x*m.x);repite(gr,bas({map:tx,alphaTest:.4,alphaToCoverage:true,side:T.DoubleSide},1,suma),l,270,1);if(!o.sin)A.push(...l)};
  const filas=(n,f)=>Array.from({length:n},(_,i)=>f(i,(i+az()*.7)/n*270));
  veg(t2,filas(9,(i,z)=>i%3?{x:30+az()*12,z,h:8.5+az()*2,r:-.55}:{x:-62-az()*14,z,h:7.5+az()*2,r:.5}));
  veg(t1,[...filas(9,(i,z)=>({x:17+az()*5,z,h:4.6+az()*1.3,r:-.75-az()*.3})),...filas(13,(i,z)=>({x:-15.5-az()*3,z,h:2+az()*.5,r:.8+az()*.3})),...filas(8,(i,z)=>({x:-40-az()*12,z,h:4.4+az(),r:.5}))]);
  veg(t4,filas(9,(i,z)=>i%4?{x:10.5+az()*10,z,h:5.6+az()*2.2}:{x:-34-az()*10,z,h:5+az()}));
  veg(t3,filas(30,(i,z)=>i%2?{x:12+az()*34,z,h:3.4+az()*1.3}:{x:-22-az()*36,z,h:3+az()*1}));
  veg(t5,[...filas(84,(i,z)=>({x:3.9+Math.pow(az(),1.6)*5,z,h:.26+az()*az()*.5,r:-.5-az()*.9})),...filas(60,(i,z)=>({x:-6.95-Math.pow(az(),1.6)*4.5,z,h:.28+az()*az()*.5,r:.5+az()*.9}))],{sin:1});
  const cs=document.createElement('canvas');cs.width=cs.height=128;{const x=cs.getContext('2d'),g=x.createRadialGradient(64,64,4,64,64,62);g.addColorStop(0,'rgba(22,30,12,.62)');g.addColorStop(.6,'rgba(22,30,12,.34)');g.addColorStop(1,'rgba(22,30,12,0)');x.fillStyle=g;x.fillRect(0,0,128,128)}const gs=new T.PlaneGeometry(1,1);gs.rotateX(-Math.PI/2);const tsom=new T.CanvasTexture(cs);
  const som=repite(gs,bas({map:tsom,transparent:true,depthWrite:false}),A.map(q=>({x:q.x+.6,y:-.03,z:q.z,a:Math.abs(q.a)*1.05,b:1,f:q.b*.5,r:q.r})),270);som.renderOrder=1;
  // la señal
  const caras={},grupo=new T.Group();e.add(grupo);const acero=dobla(new T.MeshStandardMaterial({color:'#b4b9bd',metalness:.6,roughness:.45}));
  const placa=t=>{if(caras[t])return caras[t];const g=new T.Group(),k=TAM[t][0],s=new T.Shape();const P=contorno(t).map(p=>new T.Vector2(p[0]*k,p[1]*k));const n=P.length,ra=n>10?0:.055;if(!ra)s.setFromPoints(P);else for(let i=0;i<n;i++){const a=P[(i+n-1)%n],b=P[i],c=P[(i+1)%n],u=a.clone().sub(b).normalize().multiplyScalar(ra).add(b),v=c.clone().sub(b).normalize().multiplyScalar(ra).add(b);if(i)s.lineTo(u.x,u.y);else s.moveTo(u.x,u.y);s.quadraticCurveTo(b.x,b.y,v.x,v.y)}
    const geo=new T.ExtrudeGeometry(s,{depth:.022,bevelEnabled:true,bevelSize:.006,bevelThickness:.006,bevelOffset:-.006,bevelSegments:3,curveSegments:8});const tx=new T.CanvasTexture(cara(t));tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=r.capabilities.getMaxAnisotropy();tx.repeat.set(1/k,1/k);tx.offset.set(.5,.5);
    g.add(new T.Mesh(geo,[dobla(new T.MeshPhysicalMaterial({map:tx,roughness:.5,clearcoat:.5,clearcoatRoughness:.22,emissive:'#fff',emissiveMap:tx,emissiveIntensity:.13})),acero]));
    const cy=t==='ceda'?1.8:TAM[t][1]===3?1.46:1.62;g.position.y=cy;const po=new T.Mesh(new T.BoxGeometry(.08,cy+.5,.04),acero);po.position.set(0,-(cy+.5)/2+.34,-.03);g.add(po);for(const y of[-.2,.2]){const ab=new T.Mesh(new T.BoxGeometry(.2,.04,.02),acero);ab.position.set(0,y,-.008);g.add(ab)}
    g.traverse(o=>o.frustumCulled=false);const q=new T.Group();q.add(g);q.rotation.y=-.1;q.visible=false;grupo.add(q);return caras[t]=q};
  // pintura en el suelo antes de la señal
  const pin={};const suelo=t=>{if(t in pin)return pin[t];if(!['stop','90','ceda'].includes(t))return pin[t]=null;const c=document.createElement('canvas');c.width=512;c.height=1024;const x=c.getContext('2d');x.fillStyle=x.strokeStyle='rgba(240,241,238,.92)';x.textAlign='center';
    if(t==='ceda'){x.lineWidth=46;x.beginPath();x.moveTo(256,960);x.lineTo(60,90);x.lineTo(452,90);x.closePath();x.stroke()}else{x.save();x.translate(256,900);x.scale(1,t==='stop'?4.6:4.2);x.font=(t==='stop'?'700 180px':'700 230px')+' Overpass';x.fillText(t==='stop'?'STOP':'90',0,0);x.restore()}
    const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=r.capabilities.getMaxAnisotropy();const g=new T.PlaneGeometry(2.1,5,1,12);g.rotateX(-Math.PI/2);const m=new T.Mesh(g,bas({map:tx,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));m.position.set(CX+1.75,.012,0);m.frustumCulled=false;m.renderOrder=2;m.visible=false;e.add(m);return pin[t]=m};

  let s=0,v=21,sen=null,sz=0,libre=true,rumbo=0,ve=true,t0=0,kAnt=0,reg=null,sucio=true,prox=null;const est={v:0,giro:0};
  const kur=s=>.00078*Math.sin(s*.0052+.3)+.0003*Math.sin(s*.0131+1);
  function pinta(dt){
    if(!quieto){let meta=libre?25:Math.min(21,Math.max(0,(sz-s-PARA)*.95));v+=Math.max(-16*dt,Math.min((libre?7:5)*dt,meta-v));if(!libre)v=Math.min(v,Math.max(0,(sz-s-PARA)*1.1));v=Math.max(0,v);const ds=v*dt;rumbo+=2*kur(s)*ds;s+=ds;U.uT.value+=dt}
    U.uK.value=quieto?.0004:kur(s);est.v=v*3.6;est.giro=U.uK.value*3600*Math.min(1,v/9);
    tc.offset.x=.06+rumbo*FOC/1750;th.offset.y=s/4.6;ta.offset.y=(s/LAR)%1;
    for(const g of grupos){g.lista.forEach((q,i)=>{const d=((q.z-s)%g.largo+g.largo)%g.largo;M.compose(V.set(q.x,q.y,2.5-d),q.r?(q.q||=new T.Quaternion().setFromAxisAngle(EY,q.r)):Q,E1.set(q.a,q.b,q.f||1));g.m.setMatrixAt(i,M)});g.m.instanceMatrix.needsUpdate=true}
    if(sen){const z=-(sz-s);sen.position.set(2.92,0,z);if(z>1.5){sen.visible=false;sen=null}if(sen&&sen.su)sen.su.position.z=z+9}
    cam.position.y=1.2+(quieto?0:Math.sin(s*1.9)*.0035*Math.min(1,v/12)+Math.sin(s*.43)*.006);
    r.render(e,cam)}
  function mide(){const W=caja.clientWidth,H=caja.clientHeight;if(!W||!H)return;const f=encaja(W,H);const x0=Math.max(0,-f.x/f.s),y0=Math.max(0,-f.y/f.s),x1=Math.min(PW,(W-f.x)/f.s),y1=Math.min(500,(H-f.y)/f.s);reg=[x0,y0,x1-x0,y1-y0];
    const c=r.domElement;c.style.left=f.x+x0*f.s+'px';c.style.top=f.y+y0*f.s+'px';r.setSize(Math.ceil(reg[2]*f.s),Math.ceil(reg[3]*f.s));cam.setViewOffset(2*FX,2*FY,x0,y0,reg[2],reg[3]);cab.coloca(f);sucio=true}
  const pon=t=>{const q=placa(t);for(const k in caras)if(caras[k]!==q)caras[k].visible=false;for(const k in pin)if(pin[k])pin[k].visible=false;sen=q;q.visible=true;q.su=suelo(t);if(q.su)q.su.visible=true};
  caja.prepend(r.domElement);new ResizeObserver(mide).observe(caja);mide();new IntersectionObserver(a=>ve=a[0].isIntersecting).observe(caja);
  const api={est,senal(t,lejos=118){const ya=()=>{pon(t);libre=false;if(quieto){sz=s+PARA;v=0}else sz=s+lejos;sucio=true};if(sen&&!quieto&&!libre){libre=true;prox={t:ya,en:s+14}}else ya()},sigue(){libre=true;prox=null;sucio=true},salta(){s=sz-PARA;v=0;sucio=true},get parado(){return !libre&&v<.6},pr:()=>pr};
  let med=0,nm=0;const paso=t=>{requestAnimationFrame(paso);if(!ve||document.hidden){t0=t;return}const dt=Math.min(.05,(t-t0)/1000||.016);t0=t;if(quieto&&!sucio)return;
    if(prox&&s>prox.en){const q=prox.t;prox=null;q()}pinta(dt);sucio=false;cab.mueve(est,s);
    med+=dt;if(++nm===70){if(med/70>.027&&pr>1){pr=Math.max(1,pr*.75);r.setPixelRatio(pr);mide()}med=nm=0}};
  // se compilan todas las señales antes de arrancar para que no haya tirones
  for(const t in TAM){placa(t);suelo(t)}for(const k in caras)caras[k].visible=true;await r.compileAsync(e,cam);for(const k in caras)caras[k].visible=false;
  api.senal('stop',104);pinta(.016);requestAnimationFrame(paso);return api}
