import * as T from './vendor/three.module.min.js';
import {GX,GY,W,H,V} from './volumen.js';
// ---------- pintado de la tela (sirve también sin 3D) ----------
const img=u=>new Promise((s,n)=>{const i=new Image();i.onload=()=>s(i);i.onerror=n;i.src=u});
const telas={};let trama;
export const lienzo=document.createElement('canvas');lienzo.width=W;lienzo.height=H;
const cx=lienzo.getContext('2d'),c2=document.createElement('canvas');c2.width=W;c2.height=H;const x2=c2.getContext('2d');
const azar=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)};
export const LETRA={brocha:{f:'Brocha',k:1,may:true},rotulador:{f:'Rotulador',k:.86,may:true},cursiva:{f:'Cursiva',k:1.12,may:false}};
function lineas(t,max){const ln=[];for(const tr of t.split('\n')){const p=tr.trim().split(/\s+/).filter(Boolean);let a='';for(const w of p){if(a&&(a+' '+w).length>max){ln.push(a);a=w}else a=a?a+' '+w:w}if(a)ln.push(a)}return ln}
function reparte(t,letra,caja){let mejor=null;for(let m=4;m<=24;m++){const ln=lineas(t,m);if(!ln.length)return null;x2.font='100px '+letra.f;const an=Math.max(...ln.map(l=>x2.measureText(l).width));const tam=Math.min(caja.w/an*100,caja.h/(ln.length*.98),165)*letra.k;if(!mejor||tam>mejor.tam)mejor={ln,tam}}mejor.tam=Math.min(mejor.tam,...mejor.ln.map(l=>{x2.font='100px '+letra.f;return caja.w/x2.measureText(l).width*100}));return mejor}
export async function pinta(o){
  telas[o.color]??=await img('img/ch-'+o.color+'.webp');trama??=await img('img/trama.webp');
  const L=LETRA[o.letra];try{await document.fonts.load('80px '+L.f,'Aáñ')}catch{}
  cx.globalCompositeOperation='source-over';cx.clearRect(0,0,W,H);for(let a=0;a<8;a++)cx.drawImage(telas[o.color],Math.cos(a*.785)*4,Math.sin(a*.785)*4);cx.drawImage(telas[o.color],0,0);
  const t=(L.may?o.texto.toUpperCase():o.texto).slice(0,60);const caja=o.fleco!=='no'?{x:150,y:92,w:460,h:176}:{x:172,y:150,w:420,h:500};
  const r=reparte(t,L,caja);if(!r)return lienzo;
  x2.globalCompositeOperation='source-over';x2.clearRect(0,0,W,H);x2.fillStyle=o.pintura;x2.textBaseline='alphabetic';
  const paso=r.tam*.98,alto=paso*r.ln.length;let y=caja.y+(caja.h-alto)/2+r.tam*.78;
  r.ln.forEach((l,i)=>{x2.font=r.tam+'px '+L.f;const an=x2.measureText(l).width;let x=caja.x+(caja.w-an)/2;
    if(!L.may){x2.save();x2.translate(caja.x+caja.w/2,y);x2.rotate(-.045);x2.fillText(l,-an/2,0);x2.restore()}
    else for(const [j,ch] of [...l].entries()){const a=x2.measureText(ch).width,n=i*31+j*7+ch.charCodeAt(0);x2.save();x2.translate(x+a/2,y+(azar(n)-.5)*r.tam*.07);x2.rotate((azar(n+3)-.5)*.09);x2.fillText(ch,-a/2,0);x2.restore();x+=a}
    y+=paso});
  // brocha seca: la tela asoma en los bordes del trazo
  x2.globalCompositeOperation='destination-out';for(let i=0;i<2600;i++){x2.fillStyle='rgba(0,0,0,'+(.15+azar(i)*.5)+')';x2.fillRect(caja.x-20+azar(i+.3)*(caja.w+40),caja.y-20+azar(i+.7)*(caja.h+40),1+azar(i+.1)*5,1)}
  cx.globalAlpha=.95;cx.drawImage(c2,0,0);cx.globalAlpha=1;
  x2.globalCompositeOperation='source-in';x2.drawImage(trama,0,0,W,H);cx.globalCompositeOperation='multiply';cx.drawImage(c2,0,0);cx.globalCompositeOperation='source-over';
  return lienzo}
// ---------- escena ----------
const AN=2,AL=2*H/W;
const FL={blanco:['#f4f2ee','#f4f2ee'],negro:['#16161a','#16161a'],rosa:['#f29bb5','#f29bb5'],degradado:['#f6f4f0','#121216'],rojo:['#f3a0a6','#c3162b']};
export async function monta(caja,est){
  const quieto=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const r=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});
  r.setPixelRatio(Math.min(devicePixelRatio,innerWidth<700?1.75:2));r.toneMapping=T.NoToneMapping;caja.appendChild(r.domElement);
  const e=new T.Scene(),cam=new T.PerspectiveCamera(27,1,.1,30);
  e.add(new T.HemisphereLight('#ffffff','#c3c6ce',2.0));
  const s1=new T.DirectionalLight('#fff',2.1);s1.position.set(-2.6,2.2,3.4);e.add(s1);const s2=new T.DirectionalLight('#dfe8ff',.7);s2.position.set(3,.4,1.6);e.add(s2);
  await pinta(est);
  const tx=new T.CanvasTexture(lienzo);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=Math.min(8,r.capabilities.getMaxAnisotropy());
  const ca=document.createElement('canvas');ca.width=W;ca.height=H;const xa=ca.getContext('2d');xa.drawImage(telas[est.color],0,0);xa.globalCompositeOperation='source-in';xa.fillStyle='#fff';xa.fillRect(0,0,W,H);xa.globalCompositeOperation='destination-over';xa.fillStyle='#000';xa.fillRect(0,0,W,H);const ta=new T.CanvasTexture(ca);ta.anisotropy=tx.anisotropy;
  const re=await new T.TextureLoader().loadAsync('img/relieve.webp');
  const uT={value:0},uG={value:0};
  const geo=sig=>{const g=new T.PlaneGeometry(AN,AL,GX,GY),p=g.attributes.position;for(let i=0;i<p.count;i++){const v=V[i]/255;p.setZ(i,sig>0?v*.22+.003:-v*.11-.003)}g.computeVertexNormals();if(sig<0){const n=g.attributes.normal;for(let i=0;i<n.count;i++)n.setXYZ(i,-n.getX(i),-n.getY(i),-n.getZ(i))}return g};
  const mueve=m=>{m.onBeforeCompile=s=>{s.uniforms.uT=uT;s.uniforms.uG=uG;s.vertexShader='uniform float uT,uG;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   float baja=pow(clamp(.5-position.y/${AL.toFixed(3)},0.,1.),1.6);float lado=abs(position.x);
   transformed.z+=baja*(sin(uT*1.1+position.x*2.2)*.035+sin(uT*1.9+position.y*3.)*.014)*(.6+lado);transformed.x-=uG*baja*.16;`)};return m};
  const colg=new T.Group();e.add(colg);const gir=new T.Group();colg.add(gir);
  const mD=mueve(new T.MeshStandardMaterial({map:tx,normalMap:re,normalScale:new T.Vector2(.55,.55),roughness:.93,alphaMap:ta,alphaTest:.03,transparent:true,side:T.FrontSide}));
  const mR=mueve(new T.MeshStandardMaterial({map:tx,color:'#a3a8b3',roughness:1,alphaMap:ta,alphaTest:.03,transparent:true,side:T.DoubleSide}));
  const dl=new T.Mesh(geo(1),mD),dt=new T.Mesh(geo(-1),mR);dt.renderOrder=1;dl.renderOrder=2;gir.add(dl,dt);
  // percha y barra
  const met=new T.MeshStandardMaterial({color:'#2a2b2f',roughness:.35,metalness:.55});
  const cur=new T.CatmullRomCurve3([[0,1.02,0],[0,1.25,0],[.03,1.31,0],[.095,1.37,0],[.1,1.46,0],[.03,1.525,0],[-.06,1.5,0],[-.085,1.43,0]].map(a=>new T.Vector3(...a)));
  gir.add(new T.Mesh(new T.TubeGeometry(cur,50,.0135,10),met));
  const bar=new T.Mesh(new T.CylinderGeometry(.028,.028,12,20),met);bar.rotation.z=Math.PI/2;bar.position.y=1.468;colg.add(bar);
  // flecos: tiras sueltas que siguen la costura
  const N=innerWidth<700?230:300,gf=new T.PlaneGeometry(.0125,1,1,12);gf.translate(0,-.5,0);
  const uA={value:new T.Color()},uB={value:new T.Color()};
  const mf=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{uT,uG,uA,uB},vertexShader:`uniform float uT,uG;attribute vec4 dat;varying float t,lz;varying vec2 q;
   void main(){t=-position.y;vec3 p=position;p.y*=dat.x;float c=t*t;float f=dat.y*6.28;
   p.x+=c*(sin(uT*1.5+f*.35)*.028+(dat.z-.5)*.11-uG*.62)+sin(t*9.+f)*.0045;p.z+=c*(sin(uT*1.2+f*.6)*.03+.03)+abs(uG)*c*.16;p.y+=abs(uG)*c*.16;
   float a=f+t*2.5;p.x+=position.x*(cos(a)*.35);p.z+=position.x*sin(a);lz=.5+.5*sin(f*3.1+t*2.)*.7+.15*(dat.w-.5);q=uv;
   gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(p,1.);}`,
   fragmentShader:`uniform vec3 uA,uB;varying float t,lz;varying vec2 q;void main(){vec3 c=mix(uA,uB,smoothstep(.34,.72,t));c*=mix(.56,1.,clamp(lz,0.,1.))*(.6+.4*smoothstep(0.,.14,t))*(1.-.16*abs(q.x-.5)*2.);gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
   }`});
  const fl=new T.InstancedMesh(gf,mf,N),dat=new Float32Array(N*4),M=new T.Matrix4();
  const zEn=(x,y)=>{const i=Math.round((x/AN+.5)*GX),j=Math.round((.5-y/AL)*GY);return (V[j*(GX+1)+i]||0)/255*.22+.003};
  for(let i=0;i<N;i++){const capa=i%2,u=i/(N-1),x=-.735+1.49*u;const cos=.115-(.085)*Math.pow((x-.01)/.75,2)*1.0+.18;const y=cos-.05;M.makeTranslation(x,y+capa*.008,zEn(x,y)+.014+capa*.012);fl.setMatrixAt(i,M);dat.set([.86+azar(i)*.06,azar(i+.5),azar(i+.9),azar(i+.2)],i*4)}
  gf.setAttribute('dat',new T.InstancedBufferAttribute(dat,4));fl.frustumCulled=false;gir.add(fl);
  const tinte=()=>{fl.visible=est.fleco!=='no';if(fl.visible){const [a,b]=FL[est.fleco];uA.value.set(a);uB.value.set(b)}};tinte();
  // tamaño
  const mide=()=>{const w=caja.clientWidth,h=caja.clientHeight;if(!w||!h)return;r.setSize(w,h);cam.aspect=w/h;const alto=2.92,ancho=2.5;const d=Math.max(alto/2/Math.tan(cam.fov*Math.PI/360),ancho/2/Math.tan(cam.fov*Math.PI/360)/cam.aspect);cam.position.set(0,.18,d+.25);cam.lookAt(0,.2,0);cam.updateProjectionMatrix();sucio=true};
  let sucio=true,ang=-.34,vel=0,arr=null,mano=0,des=0,ve=true,t0=performance.now(),tt=0,g=0;
  new ResizeObserver(mide).observe(caja);mide();new IntersectionObserver(a=>ve=a[0].isIntersecting).observe(caja);
  const el=r.domElement;el.style.touchAction='pan-y';
  el.addEventListener('pointerdown',a=>{arr={x:a.clientX,m:mano};el.setPointerCapture(a.pointerId);el.classList.add('cog')});
  el.addEventListener('pointermove',a=>{if(arr){mano=Math.max(-.95,Math.min(.95,arr.m+(a.clientX-arr.x)*.0075));des=performance.now()+2200;sucio=true}});
  for(const k of ['pointerup','pointercancel'])el.addEventListener(k,()=>{arr=null;el.classList.remove('cog')});
  const pinza=a=>1-Math.exp(-a);
  r.setAnimationLoop(now=>{const dt=Math.min(.2,(now-t0)/1000);t0=now;if(!ve||document.hidden)return;if(quieto&&!sucio&&!arr)return;
    if(!quieto)tt+=dt;if(now>des&&!arr)mano+=(0-mano)*pinza(dt*1.3);
    const meta=(quieto?-.3:Math.sin(tt*.62)*.52)+mano;const a0=ang;ang+=(Math.max(-1.05,Math.min(1.05,meta))-ang)*pinza(dt*5);vel=(ang-a0)/Math.max(dt,.008);
    g+=((quieto?0:Math.max(-1,Math.min(1,vel*.62)))-g)*pinza(dt*4);uT.value=tt;uG.value=g;gir.rotation.y=ang;gir.rotation.z=quieto?0:Math.sin(tt*.62+1.2)*.012;
    r.render(e,cam);sucio=false;caja.dataset.listo='1'});
  let tur=0;
  return {async pon(n){Object.assign(est,n);const m=++tur;await pinta(est);if(m!==tur)await pinta(est);tx.needsUpdate=true;tinte();sucio=true}}
}
