// Escena del coche: sale de la foto de carrera, gira solo, se arrastra con el dedo y se desmonta con el scroll
import {T,carga,monta,estudio} from './coche3d.js';

// Cámara real de la foto de portada (resuelta con sus fotos): el 3D cae justo encima del coche fotografiado
export const FOTO={"w":2000,"h":1333,"pos":[6.049426,1.982646,8.782449],"R":[0.777178,0.076676,-0.624592],"U":[-0.13134,0.990454,-0.041837],"W":[-0.615422,-0.114549,-0.77983],"foc":5707.2858,"des":[148.017361,7.373339]};
const CEN=new T.Vector3(-1.0,0,0),R2=Math.PI/180,lerp=(a,b,t)=>a+(b-a)*t,sua=t=>t*t*(3-2*t),lim=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));

// Adónde va cada pieza en el despiece (metros)
export const DES={sup:[0,.72,0],toma:[-.10,.94,0],num:[.02,1.10,0],latR:[0,.02,.66],latL:[0,.02,-.66],post:[-.74,.42,0],spl:[-.96,.76,0],sops:[-.92,.60,0],luces:[-1.06,.40,0],grd:[.46,0,0],red:[0,.34,.92],mrr:[.16,.40,.58],gD:[.22,.40,.38],gT:[-.24,.40,.38],plt:[0,-.20,0],def:[0,-.02,.40],brAS:[.06,.10,.24],brAI:[.06,-.06,.24],amA:[.04,.28,.32],man:[.05,.02,.46],dir:[.32,.05,0],ruA:[.05,0,.88],brPS:[-.06,.08,.24],brPI:[-.06,-.06,.24],amP:[-.08,.28,.32],manP:[-.05,.02,.46],pal:[-.03,.02,.34],ruP:[-.05,0,.88],eje:[-.38,-.04,0],dis:[-.38,-.04,-.16],mot:[0,0,0],esc:[-.34,.10,.32],rad:[-.16,.38,0],dep:[0,.02,-.42],asi:[.02,.36,0],arn:[.10,.52,0],vol:[.24,.36,0],tab:[.28,.48,0],ped:[.22,.12,0],cha:[0,0,0]};
export const PIEL=['sup','toma','num','latR','latL','post','spl','sops','luces','grd','red','mrr','gD','gT'];

export async function escena(lienzo,op={}){
 const tactil=matchMedia('(pointer:coarse)').matches,quieto=matchMedia('(prefers-reduced-motion:reduce)').matches;
 const r=new T.WebGLRenderer({canvas:lienzo,antialias:true,alpha:true,powerPreference:'high-performance'});
 const flojo=tactil&&Math.min(screen.width,screen.height)<500;let dprMax=flojo?1.75:1.8;
 r.toneMapping=T.NeutralToneMapping;r.toneMappingExposure=1.03;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.setClearColor(0,0);
 const s=new T.Scene();s.environment=estudio(r);s.environmentIntensity=.95;
 const resp=()=>new Promise(r=>setTimeout(r,0)),pxT=flojo?1280:2048;await resp();const dt3=await carga(op.base||'3d/',{px:pxT,color:op.datos?.color});await resp();const C=monta(dt3,{px:pxT,datos:op.datos});await resp();
 const mesa=new T.Group(),caja=new T.Group();mesa.position.copy(CEN);caja.position.copy(CEN).negate();mesa.add(caja);caja.add(C.raiz);s.add(mesa);
 const sol=new T.DirectionalLight('#fffaf2',1.3);sol.position.set(.8,4.4,2.8);sol.target.position.copy(CEN);sol.castShadow=true;Object.assign(sol.shadow.camera,{left:-2.6,right:2.6,top:2.6,bottom:-2.2,near:1,far:9});sol.shadow.mapSize.set(flojo?1024:2048,flojo?1024:2048);sol.shadow.radius=5;sol.shadow.bias=-.0004;sol.shadow.normalBias=.012;s.add(sol,sol.target);
 const som=new T.Mesh(new T.PlaneGeometry(4.2,2.8),new T.MeshBasicMaterial({map:await new T.TextureLoader().loadAsync((op.base||'3d/')+'sombra.webp'),transparent:true,depthWrite:false,toneMapped:false}));som.rotation.x=-Math.PI/2;som.position.set(-.9,.001,0);caja.add(som);
 const suelo=new T.Mesh(new T.PlaneGeometry(14,14),new T.ShadowMaterial({opacity:.13}));suelo.rotation.x=-Math.PI/2;suelo.receiveShadow=true;s.add(suelo);

 const E={C,r,T,s,mesa,W:0,H:0,yaw:0,gx:0,gv:quieto?0:20*R2,elx:0,foto:1,fotoVa:1,sep:{},vis:{},luz:{},apa:{},gas:0,gasVa:0,rueda:0,pausa:0,activo:true,dibuja:true};
 for(const n in C.G){const g=C.G[n];g.b=g.g.position.clone();if(g.izq)g.bi=g.izq.position.clone();E.sep[n]=0;E.vis[n]=1;E.luz[n]=E.apa[n]=0}
 // estado de cámara: actual y al que va
 const V0={az:38,el:13,d:5.6,x:-1.0,y:.56,z:0,f:25,ox:0,oy:0,yaw:null,des:0,piel:0};E.v={...V0};E.va={...V0};
 const cam=new T.PerspectiveCamera(25,1,.1,60);cam.matrixAutoUpdate=false;const M=new T.Matrix4(),q1=new T.Quaternion(),q2=new T.Quaternion(),p1=new T.Vector3(),p2=new T.Vector3(),u=new T.Vector3(1,1,1),t0=new T.Vector3(),up=new T.Vector3(0,1,0);
 // zona visible de la foto según el hueco (igual que object-fit: cover)
 E.cajaFoto=null;
 const camara=()=>{const v=E.v,W=E.W,H=E.H,as=W/H;const a=v.az*R2,e=lim(v.el+E.elx,-4,80)*R2;t0.set(v.x,v.y,v.z);p1.set(Math.cos(a)*Math.cos(e),Math.sin(e),Math.sin(a)*Math.cos(e)).multiplyScalar(v.d).add(t0);M.lookAt(p1,t0,up);q1.setFromRotationMatrix(M);const th=Math.tan(v.f*R2/2),tw=th*as;let l=-tw-v.ox*2*tw,d=tw-v.ox*2*tw,b=-th-v.oy*2*th,t=th-v.oy*2*th;
  const k=sua(lim(E.foto));if(k>0&&FOTO&&E.cajaFoto){const c=FOTO,z=E.cajaFoto;M.makeBasis(p2.set(...c.R).clone(),new T.Vector3(...c.U),new T.Vector3(...c.W).negate());q2.setFromRotationMatrix(M);p2.set(...c.pos);const cx=c.w/2+c.des[0],cy=c.h/2+c.des[1],f=c.foc;const L=(z.x0-cx)/f,D=(z.x1-cx)/f,U=-(z.y0-cy)/f,B=-(z.y1-cy)/f;
   // se acerca la distancia en curva y el encuadre en proporción para que el coche no cambie de tamaño a saltos
   const c0=t0,ra=p1.clone().sub(c0),rb=p2.clone().sub(c0),da=ra.length(),db=rb.length(),dd=Math.exp(lerp(Math.log(da),Math.log(db),k));ra.normalize();rb.normalize();const qq=new T.Quaternion().setFromUnitVectors(ra,rb),qi=new T.Quaternion().slerp(qq,k);p1.copy(ra.applyQuaternion(qi).multiplyScalar(dd)).add(c0);q1.slerp(q2,k);const g=(m,n)=>lerp(m*da,n*db,k)/dd;l=g(l,L);d=g(d,D);t=g(t,U);b=g(b,B)}
  cam.projectionMatrix.makePerspective(l*.1,d*.1,t*.1,b*.1,.1,60);cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();cam.matrix.compose(p1,q1,u);cam.matrixWorld.copy(cam.matrix);cam.matrixWorldInverse.copy(cam.matrix).invert();cam.position.copy(p1)};
 cam.updateMatrixWorld=()=>{};
 // polvo que levantan las ruedas traseras al dar gas
 const NP=flojo?150:300,pp=new Float32Array(NP*3),pv=[],pe=new Float32Array(NP);for(let i=0;i<NP;i++){pp[i*3+1]=-9;pv.push([0,0,0,0])}const pg=new T.BufferGeometry();pg.setAttribute('position',new T.BufferAttribute(pp,3));pg.setAttribute('ed',new T.BufferAttribute(pe,1));const pm=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{h:{value:800},c:{value:new T.Vector3(.80,.72,.61)}},vertexShader:'attribute float ed;varying float e;uniform float h;void main(){e=ed;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=h*(.16+.95*(1.-ed))*projectionMatrix[1][1]/-m.z;}',fragmentShader:'varying float e;uniform vec3 c;void main(){if(e<=0.)discard;float d=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,.0,d);gl_FragColor=vec4(c,a*a*.15*smoothstep(0.,.5,e)*smoothstep(1.,.8,e));}'});const polvo=new T.Points(pg,pm);polvo.frustumCulled=false;polvo.renderOrder=5;caja.add(polvo);let ip=0,ac=0;
 const echa=(dt)=>{let viva=false;ac+=E.gas>.12?dt*E.gas*(flojo?95:190):0;while(ac>1){ac--;const i=ip++%NP,z=(Math.random()<.5?-1:1)*(.62+Math.random()*.2);pp[i*3]=-2.12;pp[i*3+1]=.05;pp[i*3+2]=z;pv[i]=[-.6-3.6*Math.random()*E.gas,.15+1.0*Math.random()*Math.random(),(Math.random()-.5)*1.3,.45+.45*Math.random()];pe[i]=1}for(let i=0;i<NP;i++)if(pe[i]>0){viva=true;const v=pv[i];pe[i]=Math.max(0,pe[i]-dt*v[3]);const k=Math.exp(-dt*1.9);v[0]*=k;v[1]=v[1]*k-dt*.05;v[2]*=k;pp[i*3]+=v[0]*dt;pp[i*3+1]+=v[1]*dt;pp[i*3+2]+=v[2]*dt}if(viva){pg.attributes.position.needsUpdate=true;pg.attributes.ed.needsUpdate=true}polvo.visible=viva};
 const pon=()=>{for(const n in C.G){const g=C.G[n],k=E.sep[n],d=DES[n]||[0,0,0],al=E.v.des*.24;g.g.position.set(g.b.x+d[0]*k,g.b.y+d[1]*k+al,g.b.z+d[2]*k);if(g.izq)g.izq.position.set(g.bi.x+d[0]*k,g.bi.y+d[1]*k+al,g.bi.z-d[2]*k);const l=E.vis[n];const h=PIEL.includes(n)?E.v.piel*(1.02+Math.max(0,1-(DES[n][1]||0))*.25):0;if(h>0){g.g.position.y+=h*2.6;if(g.izq)g.izq.position.y+=h*2.6}if(PIEL.includes(n)){const so=h<.06;if(g.so!==so){g.so=so;for(const m of g.mallas)m.castShadow=so&&m.userData.t!=='malla';g.izq?.children.forEach(m=>m.castShadow=so&&m.userData.t!=='malla')}}const ve=l>.02&&h<.985;g.g.visible=ve;if(g.izq)g.izq.visible=ve;g.u.uSep.value=Math.max(k,PIEL.includes(n)?Math.min(1,h*4):E.v.piel*.55);g.u.uBri.value=E.luz[n];g.u.uApa.value=E.apa[n]*.80}
  // ruedas y cabeceo con el gas
  const w=E.rueda;for(const n of ['ruA','ruP']){const g=C.G[n];const a=n==='ruP'?-w:-w*.12;g.mallas.forEach(m=>m.rotation.z=a);g.izq.children.forEach(m=>{m.rotation.set(0,Math.PI,0);m.rotateZ(-a)})}
  const vib=E.gas*(quieto?0:1);C.raiz.rotation.z=vib*.016;C.raiz.position.y=vib*(.006*Math.sin(performance.now()*.071)+.004*Math.sin(performance.now()*.113)-.004);C.raiz.rotation.x=vib*.0022*Math.sin(performance.now()*.089);
  som.material.opacity=lerp(1,.35,E.v.des)};
 E.talla=()=>{const b=lienzo.getBoundingClientRect(),W=Math.max(1,Math.round(b.width)),H=Math.max(1,Math.round(b.height));if(W!==E.W||H!==E.H){E.W=W;E.H=H;r.setPixelRatio(Math.min(devicePixelRatio||1,dprMax));r.setSize(W,H,false);pm.uniforms.h.value=H*r.getPixelRatio()/2;E.dibuja=true}};
 let ant=0,lento=0,cuenta=0,nivel=0;const ace=(k,dt)=>1-Math.exp(-dt*k);
 E.paso=(dt)=>{const v=E.v,w=E.va,k=ace(w.k||4.2,dt);for(const n of ['az','el','d','x','y','z','f','ox','oy','des','piel'])v[n]+=(w[n]-v[n])*k;E.elx+=(0-E.elx)*(E.pausa>0?0:ace(1.6,dt));E.foto+=(E.fotoVa-E.foto)*ace(2.2,dt);if(E.fotoVa===0&&E.foto<.0006)E.foto=0;
  const fijo=w.yaw!==null&&w.yaw!==undefined;if(E.pausa>0&&!E.arr)E.pausa-=dt;if(E.fotoVa>0||E.foto>.5){E.yaw+=(0-E.yaw)*ace(6,dt)}else if(!E.arr){if(fijo){const t=w.yaw*R2+(quieto?0:Math.sin(performance.now()*.00045)*5*R2);let d=(t-E.yaw)%(2*Math.PI);if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;if(E.pausa<=0)E.yaw+=d*ace(3,dt)}else if(E.pausa<=0){E.gx+=(E.gv-E.gx)*ace(1.5,dt);E.yaw+=E.gx*dt}else{E.yaw+=E.gx*dt;E.gx*=Math.exp(-dt*2.4)}}
  E.gas+=(E.gasVa-E.gas)*ace(E.gasVa>E.gas?3.2:1.7,dt);if(E.gas<.002&&!E.gasVa)E.gas=0;E.rueda=(E.rueda+dt*E.gas*46)%(2*Math.PI*50);
  for(const n in E.sep){const t=(w.sep?.[n]??w.des);E.sep[n]+=(t-E.sep[n])*ace(3.4,dt)}for(const n in E.luz){const m=E.marca?E.marca.has(n)?1:0:null;E.luz[n]+=((m===1?1:0)-E.luz[n])*ace(9,dt);E.apa[n]+=((m===0?1:0)-E.apa[n])*ace(7,dt)}
  mesa.rotation.y=E.yaw;echa(dt);pon();camara();op.cuadro?.(E,dt)};
 E.pinta=()=>r.render(s,cam);E.cam=cam;
 const bucle=t=>{E.id=requestAnimationFrame(bucle);const dt=Math.max(.001,Math.min(.2,(t-ant)/1000||.016));ant=t;if(!E.activo||document.hidden)return;E.talla();E.paso(dt);E.pinta();
  // si el equipo va justo, baja la nitidez antes que la fluidez
  cuenta++;if(cuenta>40&&cuenta<400){lento=lento*.96+Math.min(.06,dt)*.04;if(lento>.030&&nivel<3){nivel++;cuenta=0;lento=.016;if(nivel<3){dprMax=nivel===1?Math.min(dprMax,1.4):1.05;E.W=0;if(nivel===2){sol.shadow.mapSize.set(1024,1024);sol.shadow.map?.dispose();sol.shadow.map=null}}else{sol.castShadow=false;suelo.visible=false}}}};
 // arrastre: en horizontal gira; el scroll vertical sigue siendo de la página
 const sup=op.arrastre||lienzo;let px=0,py=0,pt=0,mov=0;sup.style.touchAction='pan-y';sup.addEventListener('pointerdown',e=>{if(e.button||E.foto>.5||e.target.closest('a,button,input,select,label'))return;E.arr=true;px=e.clientX;py=e.clientY;pt=e.timeStamp;mov=0;E.gx=0});
 addEventListener('pointermove',e=>{if(!E.arr)return;const dx=e.clientX-px,dy=e.clientY-py,dt=Math.max(1,e.timeStamp-pt)/1000;mov+=Math.abs(dx)+Math.abs(dy);const g=dx*(tactil?.0085:.0062);E.yaw+=g;E.gx=lerp(E.gx,g/dt,.35);if(!tactil)E.elx=lim(E.elx+dy*.12,-16,46);px=e.clientX;py=e.clientY;pt=e.timeStamp;E.pausa=3});
 const suelta=e=>{if(!E.arr)return;E.arr=false;E.pausa=3;if(mov<8&&e.type==='pointerup')op.toque?.(E,e)};addEventListener('pointerup',suelta);addEventListener('pointercancel',suelta);
 // qué pieza hay bajo el dedo
 const ra=new T.Raycaster(),mo=new T.Vector2();E.pieza=e=>{const b=lienzo.getBoundingClientRect();mo.set((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1);ra.ray.origin.setFromMatrixPosition(cam.matrixWorld);ra.ray.direction.set(mo.x,mo.y,.5).unproject(cam).sub(ra.ray.origin).normalize();ra.far=50;const L=[];C.raiz.traverseVisible(o=>{if(o.isMesh&&(o.userData.t!=='malla'||o.userData.g==='red'||o.userData.g==='grd'))L.push(o)});mesa.updateMatrixWorld(true);const h=ra.intersectObjects(L,false)[0];return h?{n:h.object.userData.g,izq:!!h.object.userData.izq,p:h.point}:null};
 // punto de una pieza en pantalla, para las etiquetas
 const pr=new T.Vector3();E.donde=(n,izq,en)=>{const g=C.G[n];if(!g)return null;en?pr.set(...en):pr.copy(g.c);const o=izq&&g.izq?g.izq:g.g,b=izq&&g.izq?g.bi:g.b;if(izq)pr.z=-pr.z;pr.x+=o.position.x-b.x;pr.y+=o.position.y-b.y;pr.z+=o.position.z-b.z;C.raiz.localToWorld(pr);pr.applyMatrix4(cam.matrixWorldInverse);const de=-pr.z;pr.applyMatrix4(cam.projectionMatrix);return {x:(pr.x+1)/2*E.W,y:(1-pr.y)/2*E.H,d:de}};
 E.tinta=c=>{C.tinta('chasis',c.uno);C.tinta('funda',c.uno);C.tinta('arnes',c.uno)};
 E.pintar=d=>C.pinta(d);
 E.talla();E.paso(.016);C.raiz.traverse(o=>{if(o.isMesh)o.frustumCulled=false});await r.compileAsync(s,cam);E.pinta();C.raiz.traverse(o=>{if(o.isMesh)o.frustumCulled=true});
 E.arranca=()=>{ant=performance.now();E.id=requestAnimationFrame(bucle)};return E}
