// La arena de Laser Tag Vigo, jugable. Paneles, neumáticos, focos y láser copiados de sus fotos.
import * as T from './vendor/three.module.min.js';
import {escribe,dibujo,FLUOR,trazo} from './pintura.js';
const V3=(x,y,z)=>new T.Vector3(x,y,z),lerp=T.MathUtils.lerp,cl=T.MathUtils.clamp,suave=t=>t*t*(3-2*t);
const CZ=.45;
const NIEBLA=new T.Color(.034,.01,.17);
const lienzo=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c};
const tex=(c,srgb=true)=>{const t=new T.CanvasTexture(c);if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
const ruido=(w,h,n,f)=>lienzo(w,h,g=>{const d=g.createImageData(w,h);for(let i=0;i<w*h;i++){const v=f(i%w,i/w|0);d.data.set([v,v,v,255],i*4)}g.putImageData(d,0,0)});
const GLSL_RUIDO=`float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`;

export async function creaArena({canvas,datos,avisa=()=>{},quieto=false}){
  const movil=matchMedia('(pointer:coarse)').matches||innerWidth<700;
  const R=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'});
  R.info.autoReset=false;
  const gl=R.getContext();if(!gl)throw Error('sin webgl');
  const E=new T.Scene();E.background=new T.Color(.004,.001,.016);E.fog=new T.FogExp2(NIEBLA,.058);
  const cam=new T.PerspectiveCamera(60,1,.04,60);cam.position.set(0,1.52,.45);E.add(cam);
  const U={t:{value:0},pulso:{value:0}};

  // ---------- luces
  E.add(new T.HemisphereLight(0x3a22ff,0x05020c,.55));
  const foco=(x,y,z,tx,ty,tz,i,c=0x6a35ff)=>{const l=new T.SpotLight(c,i,22,.62,.7,1.5);l.position.set(x,y,z);l.target.position.set(tx,ty,tz);E.add(l,l.target);return l};
  foco(-1.2,2.9,-11.5,.3,0,-4,75);foco(2.2,2.9,-12,-.8,0,-5,60);const fr=foco(-2.4,2.9,1.6,1.6,1.4,-7,15,0x4a2cff);
  const pl=new T.PointLight(0x5a2bff,13,14,1.6);pl.position.set(0,2.4,-10);E.add(pl);

  // ---------- sala
  const obst=[];
  const suelo=lienzo(512,512,(g,w,h)=>{g.fillStyle='#2b2833';g.fillRect(0,0,w,h);for(let i=0;i<9000;i++){const a=Math.random();g.fillStyle=`rgba(${a>.5?'255,250,255':'0,0,0'},${Math.random()*.09})`;g.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*3,1+Math.random()*2)}for(let i=0;i<40;i++){g.strokeStyle=`rgba(0,0,0,${Math.random()*.25})`;g.lineWidth=Math.random()*3;g.beginPath();const x=Math.random()*w,y=Math.random()*h;g.moveTo(x,y);g.lineTo(x+Math.random()*90-45,y+Math.random()*90-45);g.stroke()}});
  const ts=tex(suelo);ts.wrapS=ts.wrapT=T.RepeatWrapping;ts.repeat.set(6,8);
  const mS=new T.MeshStandardMaterial({map:ts,roughness:.74,metalness:0,color:0x9a94b4});
  const su=new T.Mesh(new T.PlaneGeometry(16,20),mS);su.rotation.x=-Math.PI/2;su.position.z=-7;E.add(su);
  const tt=tex(lienzo(256,256,(g,w,h)=>{g.fillStyle='#8d8aa6';g.fillRect(0,0,w,h);for(let i=0;i<5000;i++){g.fillStyle=`rgba(0,0,0,${Math.random()*.16})`;g.fillRect(Math.random()*w,Math.random()*h,1.4,1.4)}g.strokeStyle='#23202e';g.lineWidth=5;g.strokeRect(0,0,w,h)}));
  tt.wrapS=tt.wrapT=T.RepeatWrapping;tt.repeat.set(20,26);
  const te=new T.Mesh(new T.PlaneGeometry(16,20),new T.MeshStandardMaterial({map:tt,roughness:.95,emissive:0x1a08a0,emissiveMap:tt,emissiveIntensity:.13}));te.rotation.x=Math.PI/2;te.position.set(0,3.05,-7);E.add(te);
  const negro=new T.MeshStandardMaterial({color:0x121019,roughness:.62});
  const pared=(w,x,z,r)=>{const m=new T.Mesh(new T.PlaneGeometry(w,3.1),negro);m.position.set(x,1.5,z);m.rotation.y=r;E.add(m);return m};
  pared(20,-6.6,-7,Math.PI/2);pared(20,6.6,-7,-Math.PI/2);pared(14,0,-15,0);
  for(const [x,z] of [[-3.2,-3.5],[2.4,-2.6],[-1,-6.4],[3.4,-7.2],[.8,-10.2],[-4,-9.8]]){const d=new T.Mesh(new T.CircleGeometry(.075,20),new T.MeshBasicMaterial({color:new T.Color(1.1,.45,2.6)}));d.rotation.x=Math.PI/2;d.position.set(x,3.04,z);E.add(d)}

  // ---------- paneles pintados
  const plast=tex(lienzo(512,512,(g,w,h)=>{g.fillStyle='#17151e';g.fillRect(0,0,w,h);for(let i=0;i<520;i++){g.strokeStyle=`rgba(${Math.random()>.35?'150,140,190':'0,0,0'},${Math.random()*.13})`;g.lineWidth=.4+Math.random()*1.4;g.beginPath();const x=Math.random()*w,y=Math.random()*h,a=(Math.random()-.5)*1.2;g.moveTo(x,y);g.lineTo(x+Math.cos(a)*Math.random()*60,y+Math.sin(a)*60*Math.random());g.stroke()}}));
  const panel=(w,h,x,z,ry,pinta,{d=.09,y=0,brillo=1.9}={})=>{const px=movil?230:330,c=lienzo(Math.round(w*px),Math.round(h*px),(g,W,H)=>{g.fillStyle='#000';g.fillRect(0,0,W,H);g.scale(px/100,px/100);pinta&&pinta(g,w*100,h*100)});
    const te=tex(c),cara=new T.MeshStandardMaterial({map:plast,roughness:.42,metalness:.05,emissive:0xffffff,emissiveMap:te,emissiveIntensity:brillo}),b=new T.MeshStandardMaterial({color:0x0b0a10,roughness:.5});
    const m=new T.Mesh(new T.BoxGeometry(w,h,d),[b,b,b,b,cara,b]);m.position.set(x,y+h/2,z);m.rotation.y=ry;E.add(m);obst.push(m);return m};
  const {verde,naranja,rojo,amarillo,cian}=FLUOR;
  panel(1.7,2.5,-3.05,-2.3,.34,(g,w,h)=>{dibujo.estrella(g,130,60,.32,verde);dibujo.flecha(g,112,142,.42,cian,{giro:Math.PI});escribe(g,'GO!',86,170,21,naranja)});
  panel(2.5,2.45,3.5,-4.5,-.3,(g,w,h)=>{dibujo.marciano(g,112,92,1.42,verde,{grosor:3.5});dibujo.estrella(g,27,34,.3,verde);dibujo.cruz(g,211,52,.55,rojo);trazo(g,[[96,170],[70,190],[62,222],[74,243]],verde,5,{curva:true});trazo(g,[[128,170],[156,186],[166,220],[154,243]],verde,5,{curva:true});dibujo.estrella(g,206,196,.34,verde);dibujo.brocha(g,30,170,.5,verde)});
  panel(1.75,2.2,1.78,-6.7,.05,(g,w,h)=>{escribe(g,'BOOM',62,28,19,cian);dibujo.conejo(g,28,58,.42,naranja);dibujo.cuadros(g,82,88,.42,naranja);trazo(g,[[122,96],[128,48],[140,46],[142,84],[166,72],[162,84],[122,98]],naranja,3,{curva:true});dibujo.flecha(g,84,150,.5,verde);dibujo.radio(g,140,160,.42,rojo)});
  panel(1.75,2.35,-2.72,-7.1,.12,(g,w,h)=>{dibujo.radio(g,44,34,.3,naranja);escribe(g,'AREA 51',34,70,23,verde);dibujo.flecha(g,58,124,.46,verde);dibujo.cruz(g,136,150,.32,rojo)});
  panel(2.5,1.16,-.15,-9.3,-.03,(g,w,h)=>{g.save();g.translate(22,86);g.rotate(-.24);escribe(g,'LOSER',0,-34,34,verde);g.restore();dibujo.marciano(g,196,40,.55,amarillo);dibujo.cruz(g,150,84,.3,verde);dibujo.brocha(g,214,88,.55,verde)},{d:.7});
  panel(1.7,2.4,4.9,-9.2,-.5,(g)=>{dibujo.marciano(g,85,80,.9,naranja);escribe(g,'X',74,150,40,verde)});
  panel(1.5,2.4,-5.1,-10.4,.5,(g)=>{dibujo.estrella(g,75,80,.8,verde);dibujo.doble(g,75,160,.6,naranja)});
  panel(2.2,2.3,2.9,-12.3,-.1,(g)=>{escribe(g,'VIGO',38,60,40,verde);dibujo.flecha(g,110,150,.8,rojo)});
  // muro bajo con cinta de obra
  panel(1.9,.95,-4.55,-6.3,.42,(g,w,h)=>{for(let i=-2;i<14;i++)trazo(g,[[i*18,h-16],[i*18+14,h-42]],amarillo,7,{halo:.4})},{d:.4});

  // ---------- neumáticos
  const perfil=[[.19,-.1],[.27,-.112],[.335,-.1],[.362,-.066],[.36,-.03],[.352,-.024],[.352,-.016],[.361,-.01],[.361,.01],[.352,.016],[.352,.024],[.36,.03],[.362,.066],[.335,.1],[.27,.112],[.19,.1],[.18,0],[.19,-.1]].map(p=>new T.Vector2(...p));
  const gN=new T.LatheGeometry(perfil,40),mN=new T.MeshStandardMaterial({color:0x15131b,roughness:.58});
  const pila=(x,z,n,arrow)=>{const g=new T.Group();for(let i=0;i<n;i++){const m=new T.Mesh(gN,mN);m.position.set(Math.sin(i*2.3+x)*.018,.112+i*.222,Math.cos(i*1.7+x)*.018);m.rotation.y=i;g.add(m)}
    const o=new T.Mesh(new T.CylinderGeometry(.35,.35,n*.222,16),new T.MeshBasicMaterial({visible:false}));o.position.y=n*.111;g.add(o);obst.push(o);
    if(arrow){const c=lienzo(1024,300,(k,w,h)=>{k.save();k.scale(5.2,5.2);dibujo.doble(k,98,29,1,arrow,{grosor:13,seco:.8});k.restore()}),t=tex(c);const a=new T.Mesh(new T.CylinderGeometry(.384,.384,.3,40,1,true,-.62,1.24),new T.MeshBasicMaterial({map:t,transparent:true,color:new T.Color(1.9,1.9,1.9),depthWrite:false}));a.position.y=n*.222-.29;g.add(a)}
    g.position.set(x,0,z);E.add(g);return g};
  pila(-.98,-4.3,5);pila(.42,-4.55,5,naranja);pila(2.75,-8.9,4);pila(-3.9,-8.9,5,verde);pila(-1.95,-11.6,4);

  // sombras y reflejo de la pintura en el suelo
  const manchaT=tex(lienzo(128,128,g=>{const r=g.createRadialGradient(64,64,4,64,64,64);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.45,'rgba(255,255,255,.55)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,128,128)}));
  const mancha=(x,z,w,d,c,o,r=0,luz=false)=>{const m=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:manchaT,color:c,transparent:true,opacity:o,depthWrite:false,blending:luz?T.AdditiveBlending:T.NormalBlending,fog:!luz}));m.rotation.set(-Math.PI/2,0,r);m.position.set(x,luz?.012:.008,z);E.add(m);return m};
  for(const [x,z] of [[-.98,-4.3],[.42,-4.55],[2.75,-8.9],[-3.9,-8.9],[-1.95,-11.6]])mancha(x,z+.05,1.35,1.25,0x000004,.92);
  mancha(3.3,-4.1,3.4,2,0x000004,.85,-.3);mancha(1.78,-6.5,2.5,1.3,0x000004,.85);mancha(-2.72,-6.9,2.5,1.3,0x000004,.85);mancha(-2.9,-2.1,2.4,1.4,0x000004,.85,.34);mancha(-.15,-8.9,3.3,1.5,0x000004,.85);
  mancha(3.05,-3.3,3,1.7,0x0a6a22,.34,-.3,true);mancha(1.75,-5.9,2,1,0x5a1408,.3,0,true);mancha(-2.6,-6.2,2,1,0x0a5a1c,.25,0,true);mancha(-2.7,-1.7,1.7,1,0x07444a,.25,.3,true);mancha(.42,-4,1.1,.8,0x6a1c08,.4,0,true);

  // ---------- focos con humo
  const mCono=(c,f)=>new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,uniforms:{t:U.t,c:{value:c},f:{value:f}},
    vertexShader:`varying vec3 n,v,w;varying float y;void main(){y=uv.y;vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-p.xyz);w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*p;}`,
    fragmentShader:GLSL_RUIDO+`varying vec3 n,v,w;varying float y;uniform float t,f;uniform vec3 c;void main(){float b=pow(abs(dot(normalize(n),normalize(v))),2.4);float h=.55+.75*n3(w*1.5+vec3(t*.12,-t*.05,t*.09))*n3(w*4.+vec3(-t*.2,0,t*.1))*1.7;gl_FragColor=vec4(c*b*h*f*pow(max(y,0.),1.9),1.);}`});
  const conos=[];const cono=(x,z,tx,tz,c=new T.Color(.42,.16,1.7),f=.34)=>{const a=V3(x,2.92,z),b=V3(tx,-.4,tz),l=a.distanceTo(b),m=new T.Mesh(new T.CylinderGeometry(.05,.78,l,36,1,true),mCono(c,f));m.position.copy(a).lerp(b,.5);m.quaternion.setFromUnitVectors(V3(0,1,0),a.clone().sub(b).normalize());m.userData.q=m.quaternion.clone();E.add(m);conos.push(m);
    const k=new T.Mesh(new T.SphereGeometry(.05,12,8),new T.MeshBasicMaterial({color:new T.Color(5.5,2.6,9)}));k.position.copy(a);E.add(k)};
  cono(-2.9,-8.6,-3.5,-6.6);cono(-1.35,-9.7,-1.9,-7.5);cono(.35,-8.2,-.15,-6.4,new T.Color(.45,.15,1.9),.44);cono(3.9,-10.4,3.1,-8.4);
  // humo: textura de ruido repetible
  const NT=128,rej=[4,8,16,32].map(n=>Float32Array.from({length:n*n},Math.random)),val=(k,n,x,y)=>{const i=x|0,j=y|0,a=x-i,b=y-j,u=a*a*(3-2*a),v=b*b*(3-2*b),g=(p,q)=>rej[k][(p%n)+(q%n)*n];return (g(i,j)*(1-u)+g(i+1,j)*u)*(1-v)+(g(i,j+1)*(1-u)+g(i+1,j+1)*u)*v};
  const tR=tex(ruido(NT,NT,0,(x,y)=>255*(val(0,4,x/NT*4,y/NT*4)*.5+val(1,8,x/NT*8,y/NT*8)*.27+val(2,16,x/NT*16,y/NT*16)*.15+val(3,32,x/NT*32,y/NT*32)*.08)),false);tR.wrapS=tR.wrapT=T.RepeatWrapping;
  const mH=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{t:U.t,r:{value:tR}},vertexShader:`varying vec2 u;varying vec3 w;void main(){u=uv;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
    fragmentShader:`varying vec2 u;varying vec3 w;uniform float t;uniform sampler2D r;void main(){vec2 q=vec2(w.x*.11,w.y*.17)+w.z*vec2(.37,.61);float n=texture2D(r,q+vec2(t*.011,-t*.005)).r*.6+texture2D(r,q*2.3+vec2(-t*.017,t*.006)).r*.4;n=clamp((n-.5)*1.7+.5,0.,1.);float b=smoothstep(0.,.3,u.x)*smoothstep(1.,.7,u.x)*smoothstep(0.,.75,w.y)*smoothstep(3.05,1.5,w.y)*smoothstep(-2.5,-9.,w.z);gl_FragColor=vec4(vec3(.17,.055,.62)*pow(n,2.4)*b*1.0,1.);}`});
  for(const z of movil?[-5.8,-8.4,-11]:[-3.7,-5.8,-7.8,-9.9,-12.2]){const m=new T.Mesh(new T.PlaneGeometry(12,3.6),mH);m.position.set(0,1.3,z);E.add(m)}

  // ---------- haces láser
  const NH=72,gH=new T.BufferGeometry(),aA=new Float32Array(NH*12),aB=new Float32Array(NH*12),aC=new Float32Array(NH*12),aS=new Float32Array(NH*12),iH=[];
  for(let i=0;i<NH;i++){iH.push(i*4,i*4+1,i*4+2,i*4+1,i*4+3,i*4+2);for(let k=0;k<4;k++){aS[(i*4+k)*3]=k&1?1:-1;aS[(i*4+k)*3+1]=k>>1}}
  gH.setIndex(iH);const at=(n,a)=>{const b=new T.BufferAttribute(a,3);b.setUsage(T.DynamicDrawUsage);gH.setAttribute(n,b);return b};const bA=at('position',aA),bB=at('b',aB),bC=at('c',aC),bS=at('s',aS);gH.boundingSphere=new T.Sphere(V3(0,0,-6),50);
  const mL=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,uniforms:{t:U.t},
    vertexShader:`attribute vec3 b,c,s;varying vec3 k;varying vec2 u;varying vec3 w;void main(){k=c;vec3 p=mix(position,b,s.y);w=p;vec4 a=modelViewMatrix*vec4(position,1.),z=modelViewMatrix*vec4(b,1.),q=mix(a,z,s.y);vec3 d=normalize(z.xyz-a.xyz);vec3 l=normalize(cross(d,normalize(-q.xyz)));q.xyz+=l*s.x*s.z*(1.+length(q.xyz)*.05);u=vec2(s.x,s.y);gl_Position=projectionMatrix*q;}`,
    fragmentShader:GLSL_RUIDO+`varying vec3 k;varying vec2 u;varying vec3 w;uniform float t;void main(){float d=abs(u.x);float h=.45+1.1*n3(w*3.2+vec3(t*.5,-t*.2,t*.3));float n=exp(-d*d*90.)*2.4+exp(-d*d*7.)*.2*(1.-d);gl_FragColor=vec4((k*n+vec3(dot(k,vec3(.33)))*exp(-d*d*300.)*1.2)*h*mix(1.25,.5,u.y),1.);}`});
  const mesL=new T.Mesh(gH,mL);mesL.frustumCulled=false;mesL.renderOrder=5;E.add(mesL);
  const haz=(i,a,b,r,g,bl,w)=>{for(let k=0;k<4;k++){const j=(i*4+k)*3;aA[j]=a.x;aA[j+1]=a.y;aA[j+2]=a.z;aB[j]=b.x;aB[j+1]=b.y;aB[j+2]=b.z;aC[j]=r;aC[j+1]=g;aC[j+2]=bl;aS[j+2]=w}};
  // proyector: abanico de colores que barre la sala
  const PROY=V3(4.6,2.55,-8.4),NF=movil?18:26,coloresF=[[1,.14,.05],[1,.3,.06],[.1,1,.25],[.75,.85,1],[1,.1,.3],[.2,1,.35]];
  const cab=new T.Mesh(new T.BoxGeometry(.24,.16,.2),negro);cab.position.copy(PROY).add(V3(.12,0,0));E.add(cab);const boca=new T.Mesh(new T.SphereGeometry(.028,10,8),new T.MeshBasicMaterial({color:new T.Color(12,9,8)}));boca.position.copy(PROY);E.add(boca);
  const tmpA=V3(),tmpB=V3();
  function abanico(t){const ciclo=(t%11)/11,on=ciclo<.8?1:0,modo=Math.floor(t/11)%3,abre=.35+.65*Math.abs(Math.sin(t*.33));for(let i=0;i<NF;i++){const u=i/(NF-1)-.5,c=coloresF[i%coloresF.length];let a=u*1.45*abre+(modo===1?.24*Math.sin(t*1.1+i*.5):.1*Math.sin(t*.7)),f=(modo===2?.3*Math.sin(t*.9+i*.9):.16*Math.sin(t*.45))+.32;const dx=-Math.cos(a)*Math.cos(f),dy=Math.sin(a)*.95-.04,dz=Math.sin(f);tmpB.set(dx,dy,dz).normalize();let l=11;if(tmpB.y<0)l=Math.min(l,-PROY.y/tmpB.y);if(tmpB.y>0)l=Math.min(l,(3.04-PROY.y)/tmpB.y);l=Math.min(l,(PROY.x+6.6)/-tmpB.x);tmpB.multiplyScalar(l).add(PROY);const p=on*(.42+.3*Math.sin(t*6.+i*2.7)*(modo===1?1:.25));haz(i,PROY,tmpB,c[0]*p*.5,c[1]*p*.5,c[2]*p*.5,.03)}boca.material.color.setRGB(12*on+.2,9*on+.2,8*on+.2)}
  haz(NF,V3(-6.5,1.25,-5.6),V3(6.5,.62,-8.1),1,.05,.03,.032);

  // ---------- jugadores
  const base=new URL('../3d/',import.meta.url);
  const meta=await (await fetch(new URL('cuerpos.json',base))).json();
  let buf;try{if(!('DecompressionStream' in window))throw 0;const r=await fetch(new URL('cuerpos.bin.gz',base));if(!r.ok)throw 0;const b=await r.arrayBuffer(),u=new Uint8Array(b);buf=u[0]===31&&u[1]===139?await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():b}catch{buf=await (await fetch(new URL('cuerpos.bin',base))).arrayBuffer()}
  const TINTE=[[.34,.17,.125,0,.12],[.3,.32,.42,1,0],[.03,.03,.055,0,.05],[.014,.013,.017,0,.55],[.03,.016,.012,0,.3],[.022,.021,.027,0,.8],[.3,.3,.34,.5,.1]];const geos={};for(const [n,m] of Object.entries(meta)){const g=new T.BufferGeometry(),p=new Int16Array(buf,m.pos,m.v*4),N=new Int8Array(buf,m.nor,m.v*4),P=new Float32Array(m.v*3),Q=new Float32Array(m.v*3),M=new Float32Array(m.v*4),K=new Float32Array(m.v);for(let i=0;i<m.v;i++){for(let q=0;q<3;q++){P[i*3+q]=p[i*4+q]/15000;Q[i*3+q]=N[i*4+q]/127}const z=p[i*4+3],a=TINTE[z&7],b=TINTE[z>>3&7],k=(z>>6)/255;for(let q=0;q<4;q++)M[i*4+q]=a[q]*k+b[q]*(1-k);K[i]=a[4]*k+b[4]*(1-k)}g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(Q,3));g.setAttribute('m',new T.BufferAttribute(M,4));g.setAttribute('br',new T.BufferAttribute(K,1));g.setIndex(new T.BufferAttribute(new Uint16Array(buf,m.idx,m.i),1));g.computeBoundingSphere();geos[n]=g}
  const mP=()=>new T.ShaderMaterial({uniforms:{t:U.t,eq:{value:new T.Color(1,.1,.02)},on:{value:1},golpe:{value:0},pecho:{value:V3(0,1.27,.2)},nb:{value:NIEBLA},ropa:{value:new T.Color(.085,.2,1.15)},cab:{value:V3(-.022,1.655,.085)}},
    vertexShader:`attribute vec4 m;attribute float br;varying vec4 mm;varying float vb;varying vec3 n,v,w,o;varying float d;void main(){mm=m;vb=br;o=position;vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;n=normalize(mat3(modelMatrix)*normal);v=normalize(cameraPosition-q.xyz);vec4 p=viewMatrix*q;d=-p.z;gl_Position=projectionMatrix*p;}`,
    fragmentShader:GLSL_RUIDO+`varying vec4 mm;varying float vb;varying vec3 n,v,w,o;varying float d;uniform vec3 eq,pecho,nb,ropa,cab;uniform float on,golpe,t;
    void main(){vec3 N=normalize(n),W=normalize(v);vec3 a=mm.rgb;float uv=mm.a,br=vb;
    float tela=.93+.14*n3(o*vec3(190.,70.,190.));a*=mix(1.,tela,uv);
    vec3 k=o-cab;float ojo=0.;if(k.z>.04&&abs(k.x)<.08&&abs(k.y)<.1){vec2 e=vec2(abs(k.x)-.031,k.y-.012);ojo=smoothstep(1.25,.75,length(e/vec2(.0155,.0085)));ojo=max(ojo,.8*smoothstep(1.2,.7,length((e-vec2(.002,.024-e.x*.12))/vec2(.021,.0052))));ojo=max(ojo,.6*smoothstep(1.2,.7,length(vec2(k.x,k.y+.05)/vec2(.021,.0045))));}a*=1.-ojo*.86;
    vec3 L1=normalize(vec3(.12,.75,-1.)),L2=normalize(vec3(-.8,.7,.5)),L3=vec3(0,1,0);
    float d1=max(dot(N,L1),0.),d2=max(dot(N,L2)*.7+.3,0.),d3=max(N.y*.5+.5,0.);
    vec3 c=a*(vec3(.5,.2,2.2)*d1*.75+vec3(.16,.09,.95)*d2*.75+vec3(.05,.025,.3)*d3);
    c+=ropa*uv*(.04+.42*d2*d2+.12*d3+.1*max(N.z,0.))*tela;
    float ri=pow(1.-max(dot(N,W),0.),3.);c+=vec3(.36,.13,1.25)*ri*(.2+.8*max(dot(N,L1)*.5+.5,0.))*.85;
    vec3 H=normalize(L2+W);c+=vec3(.25,.15,.9)*pow(max(dot(N,H),0.),42.)*br;
    vec3 h=pecho-o;float q=dot(h,h);float led=max(dot(N,normalize(h+vec3(0,0,.12)))*.75+.25,0.)/(1.+q*60.);
    c+=(a*1.5+.012)*eq*led*on*1.5;c+=(a+.06)*vec3(1.6,1.6,1.9)*golpe*(.35+ri);
    float f=1.-exp(-d*d*.0038);c=mix(c,nb,f*.85);gl_FragColor=vec4(c,1.);}`});
  const emblema=tex(lienzo(256,256,(g)=>{g.translate(128,128);g.fillStyle='#000';g.fillRect(-128,-128,256,256);g.strokeStyle='#fff';g.fillStyle='#fff';g.lineWidth=9;for(let i=0;i<6;i++){const a=i*1.0472;g.beginPath();g.arc(0,0,98,a+.14,a+.9);g.stroke();g.save();g.rotate(a+.52);g.beginPath();g.moveTo(50,-15);g.lineTo(80,-24);g.lineTo(80,24);g.lineTo(50,15);g.closePath();g.fill();g.restore()}g.lineWidth=6;g.beginPath();g.arc(0,0,42,0,7);g.stroke();g.beginPath();g.arc(0,0,24,0,7);g.fill();g.globalCompositeOperation='destination-in';g.beginPath();g.arc(0,0,112,0,7);g.fill()}));
  const gEm=new T.CircleGeometry(.082,32),gHo=new T.SphereGeometry(1,14,8,0,6.3,0,1.45),gBo=new T.SphereGeometry(.013,10,8);
  const OFF={pie:[0,0,0,1],agachado:[0,-.41,0,.94],corre:[0,-.04,.1,1]};
  const ROJO=new T.Color(1,.1,.025),AZUL=new T.Color(.05,.35,1);
  class Jugador{constructor(pose,color){this.pose=pose;this.g=new T.Group();this.m=mP();this.c=color;this.m.uniforms.eq.value=color;const o=OFF[pose];this.m.uniforms.cab.value=V3(-.022*o[3]+o[0],1.655+o[1],.085+o[2]);this.m.uniforms.pecho.value=V3(o[0],1.27+o[1],.3+o[2]);const me=new T.Mesh(geos[pose],this.m);this.g.add(me);
      this.le=new T.MeshBasicMaterial({map:emblema,color,blending:T.AdditiveBlending,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4});const e=new T.Mesh(gEm,this.le);e.position.set(o[0],1.272+o[1],.187+o[2]);e.rotation.x=-.1;this.g.add(e);
      this.lh=new T.MeshBasicMaterial({color});for(const s of [-1,1]){const h=new T.Mesh(gHo,this.lh);h.scale.set(.026,.018,.04);h.position.set(.118*s*o[3]+o[0],1.541+o[1],.03+o[2]);this.g.add(h)}
      this.lb=new T.MeshBasicMaterial({color});const b=new T.Mesh(gBo,this.lb);const ba=pose==='corre';b.position.set(-.07*o[3]+(ba?.03:0),1.42+o[1]-(ba?.21:0),.765+o[2]-(ba?.09:0));this.g.add(b);this.boca=b;
      this.zonas=[[V3(o[0],1.25+o[1],.05+o[2]),.215,'pecho'],[V3(o[0],1.0+o[1],.02+o[2]),.17,'pecho'],[V3(-.02+o[0],1.655+o[1],.085+o[2]),.125,'hombro'],[V3(.13+o[0],1.5+o[1],.03+o[2]),.095,'hombro'],[V3(-.13+o[0],1.5+o[1],.03+o[2]),.095,'hombro']];
      this.on=1;this.golpe=0;this.g.visible=false;E.add(this.g)}
    luz(t){const p=this.on*(.85+.15*Math.sin(t*9+this.g.id)),q=2.6*p+this.golpe*6;this.m.uniforms.on.value=this.on;this.m.uniforms.golpe.value=this.golpe;const w=this.golpe;for(const m of [this.le,this.lh])m.color.setRGB(lerp(this.c.r,1,w)*q,lerp(this.c.g,1,w)*q,lerp(this.c.b,1,w)*q);const a=(this.carga||0)*9*this.on;this.lb.color.setRGB(this.c.r*(1.5*this.on+a),this.c.g*(1.5*this.on+a)+a*.05,this.c.b*(1.5*this.on+a))}
  }
  // puestos: de dónde sale, a dónde y cuánto se inclina
  const P=[
    {n:'neumático izq.',pose:'pie',de:[-1.02,-.84,-5.12],a:[-1.0,-.02,-5.05],r:.12},
    {n:'neumático dcho.',pose:'pie',de:[.44,-.84,-5.4],a:[.42,0,-5.3],r:-.06},
    {n:'boom',pose:'pie',de:[1.62,0,-7.35],a:[.52,0,-7.3],r:-.08,z:.12},
    {n:'marciano',pose:'pie',de:[3.15,0,-5.35],a:[1.92,0,-5.45],r:-.3,z:.13},
    {n:'área 51',pose:'pie',de:[-2.6,0,-7.75],a:[-1.45,0,-7.65],r:.17,z:-.12},
    {n:'loser',pose:'pie',de:[-.05,-.86,-10],a:[-.05,0,-9.95],r:0},
    {n:'panel cercano',pose:'agachado',de:[-2.9,0,-3.15],a:[-1.62,0,-3.35],r:.42},
    {n:'pasillo',pose:'corre',de:[-2.2,0,-11.9],a:[1.75,0,-11.7],r:0,corre:true},
    {n:'pasillo2',pose:'corre',de:[2.3,0,-8.2],a:[-1.9,0,-8.3],r:0,corre:true},
  ];
  P.forEach((p,i)=>{p.j=new Jugador(p.pose,i%4===3?ROJO:ROJO);p.de=V3(...p.de);p.a=V3(...p.a);p.est='libre';p.t=0});

  // ---------- pistola en la mano
  const arma=new T.Group();cam.add(arma);{const mA=new T.MeshStandardMaterial({color:0x2b2736,roughness:.34,metalness:.2,emissive:0x0b0720}),mB=new T.MeshStandardMaterial({color:0x17151d,roughness:.5,emissive:0x05030e});
    const f=new T.Shape();[[-.19,.0],[-.17,.045],[-.05,.056],[-.02,.075],[.1,.078],[.16,.06],[.24,.054],[.262,.03],[.262,-.016],[.2,-.034],[.16,-.05],[.06,-.05],[.03,-.034],[-.012,-.036],[-.035,-.13],[-.082,-.13],[-.068,-.035],[-.17,-.034]].forEach((p,i)=>i?f.lineTo(...p):f.moveTo(...p));f.closePath();
    const c=new T.ExtrudeGeometry(f,{depth:.046,bevelEnabled:true,bevelThickness:.012,bevelSize:.009,bevelSegments:4,curveSegments:6});c.translate(0,0,-.023);const m=new T.Mesh(c,mA);m.rotation.y=Math.PI/2;arma.add(m);
    const ci=new T.Mesh(new T.CylinderGeometry(.026,.03,.13,24),mB);ci.rotation.x=Math.PI/2;ci.position.set(0,.018,-.3);arma.add(ci);const po=new T.Mesh(new T.CylinderGeometry(.031,.031,.1,24),mB);po.rotation.x=Math.PI/2;po.position.set(0,-.056,-.19);arma.add(po);
    for(let i=0;i<5;i++){const r=new T.Mesh(new T.BoxGeometry(.05,.006,.012),mB);r.position.set(0,.089,-.02-i*.024);arma.add(r)}
    arma.traverse(o=>{if(o.isMesh)o.renderOrder=2})}
  const lcdC=lienzo(192,128,()=>{}),lcdG=lcdC.getContext('2d'),lcdT=tex(lcdC),lcd=new T.Mesh(new T.PlaneGeometry(.062,.042),new T.MeshBasicMaterial({map:lcdT,color:new T.Color(1.5,1.5,1.5)}));lcd.position.set(0,.07,.182);lcd.rotation.x=-.35;arma.add(lcd);
  const led=new T.Mesh(new T.TorusGeometry(.013,.0035,8,24),new T.MeshBasicMaterial({color:new T.Color(.15,2.2,.4)}));led.position.set(0,.008,.204);arma.add(led);const punta=new T.Object3D();punta.position.set(0,.018,-.37);arma.add(punta);
  const luzA=new T.PointLight(0x30ff60,0,5,1.6);luzA.position.set(0,.03,-.5);arma.add(luzA);
  let lcdTxt='';const pantalla=(a,b,c='#5dff7c')=>{const k=a+b+c;if(k===lcdTxt)return;lcdTxt=k;lcdG.fillStyle='#04120a';lcdG.fillRect(0,0,192,128);lcdG.fillStyle=c;lcdG.textAlign='center';lcdG.font='700 58px Rubik,Arial';lcdG.fillText(a,96,66);lcdG.font='600 32px Rubik,Arial';lcdG.fillText(b,96,108);lcdT.needsUpdate=true};pantalla('30','LISTO');

  // ---------- chispas
  const NC=90,gC=new T.BufferGeometry(),cp=new Float32Array(NC*3).fill(-99),cc=new Float32Array(NC*3),cv=[];for(let i=0;i<NC;i++)cv.push({v:V3(),t:0});gC.setAttribute('position',new T.BufferAttribute(cp,3));gC.setAttribute('color',new T.BufferAttribute(cc,3));const chis=new T.Points(gC,new T.PointsMaterial({size:.028,vertexColors:true,blending:T.AdditiveBlending,transparent:true,depthWrite:false}));chis.frustumCulled=false;E.add(chis);let ic=0;
  const chispa=(p,c,n)=>{for(let i=0;i<n;i++){const k=ic++%NC;cp.set([p.x,p.y,p.z],k*3);cv[k].v.set((Math.random()-.5)*2.6,(Math.random()-.2)*2.4,(Math.random()-.3)*2.2);cv[k].t=.25+Math.random()*.4;cv[k].c=c}};
  // disparos vivos
  const disparos=[];const HB=NF+1;
  const tiro=(a,b,c,w=.075,dur=.2)=>{disparos.push({a:a.clone(),b:b.clone(),c,w,t:0,dur});if(disparos.length>NH-HB)disparos.shift()};

  // ---------- resplandor
  const tipo=T.HalfFloatType,rt=(w,h,s=0,d=false)=>new T.WebGLRenderTarget(w,h,{type:tipo,samples:s,depthBuffer:d,minFilter:T.LinearFilter,magFilter:T.LinearFilter});
  const NIV=5;let esc,niv=[],sub=[];const qE=new T.Scene(),qC=new T.OrthographicCamera(-1,1,1,-1,0,1),qG=new T.BufferGeometry();qG.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));qG.setAttribute('uv',new T.BufferAttribute(new Float32Array([0,0,2,0,0,2]),2));const qM=new T.Mesh(qG);qM.frustumCulled=false;qE.add(qM);
  const paso=(fs,u)=>new T.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 u;'+fs});
  const mBaja=paso(`uniform sampler2D a;uniform vec2 p;uniform float k;void main(){vec3 c=texture2D(a,u).rgb*4.;c+=texture2D(a,u+p*vec2(1,1)).rgb+texture2D(a,u+p*vec2(-1,1)).rgb+texture2D(a,u+p*vec2(1,-1)).rgb+texture2D(a,u+p*vec2(-1,-1)).rgb;c+=2.*(texture2D(a,u+p*vec2(2,0)).rgb+texture2D(a,u+p*vec2(-2,0)).rgb+texture2D(a,u+p*vec2(0,2)).rgb+texture2D(a,u+p*vec2(0,-2)).rgb);c/=16.;if(k>.5){c=min(c,vec3(14.));float l=max(c.r,max(c.g,c.b));c*=smoothstep(.45,1.3,l);}gl_FragColor=vec4(c,1.);}`,{a:{value:null},p:{value:new T.Vector2()},k:{value:0}});
  const mSube=paso(`uniform sampler2D a,b;uniform vec2 p;uniform float r;void main(){vec3 c=vec3(0.);for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){float w=(i==0?2.:1.)*(j==0?2.:1.);c+=texture2D(a,u+p*vec2(float(i),float(j))).rgb*w;}gl_FragColor=vec4(texture2D(b,u).rgb+c/16.*r,1.);}`,{a:{value:null},b:{value:null},p:{value:new T.Vector2()},r:{value:.92}});
  const mFin=paso(`uniform sampler2D a,b;uniform float t,dano,asp;vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}void main(){vec3 c=texture2D(a,u).rgb+texture2D(b,u).rgb*.2;vec2 q=(u-.5)*vec2(min(asp,1.3),1.);float v=dot(q,q);c*=1.-v*.55;c+=vec3(1.5,.04,.03)*dano*smoothstep(.02,.42,v);c=aces(c*1.18);c=mix(c*12.92,1.055*pow(max(c,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,c));c+=(fract(sin(dot(gl_FragCoord.xy+t*60.,vec2(12.9898,78.233)))*43758.5453)-.5)*.026;gl_FragColor=vec4(c,1.);}`,{a:{value:null},b:{value:null},t:U.t,dano:{value:0},asp:{value:1}});
  let W=0,H=0,dpr=Math.min(devicePixelRatio||1,movil?1.6:1.5);
  function mide(){const r=canvas.parentElement.getBoundingClientRect();W=Math.max(2,Math.round(r.width));H=Math.max(2,Math.round(r.height));R.setPixelRatio(dpr);R.setSize(W,H,false);const w=Math.round(W*dpr),h=Math.round(H*dpr);esc?.dispose();niv.concat(sub).forEach(x=>x.dispose());esc=rt(w,h,2,true);niv=[];sub=[];for(let i=0;i<NIV;i++){const a=Math.max(2,w>>i+1),b=Math.max(2,h>>i+1);niv.push(rt(a,b));sub.push(rt(a,b))}const asp=W/H;cam.aspect=asp;cam.fov=asp<.8?66:asp<1.2?60:52;cam.updateProjectionMatrix();mFin.uniforms.asp.value=asp;
    if(asp<.8){arma.position.set(.1,-.225,-.62);arma.scale.setScalar(.78)}else{arma.position.set(.235,-.165,-.66);arma.scale.setScalar(.82)}arma.userData.p=arma.position.clone()}
  const pinta=(m,d)=>{qM.material=m;R.setRenderTarget(d);R.render(qE,qC)};
  function dibuja(){R.info.reset();R.setRenderTarget(esc);R.clear();R.render(E,cam);let a=esc;for(let i=0;i<NIV;i++){mBaja.uniforms.a.value=a.texture;mBaja.uniforms.p.value.set(1/a.width,1/a.height);mBaja.uniforms.k.value=i?0:1;pinta(mBaja,niv[i]);a=niv[i]}let s=niv[NIV-1];for(let i=NIV-2;i>=0;i--){mSube.uniforms.a.value=s.texture;mSube.uniforms.b.value=niv[i].texture;mSube.uniforms.p.value.set(1/s.width,1/s.height);pinta(mSube,sub[i]);s=sub[i]}mFin.uniforms.a.value=esc.texture;mFin.uniforms.b.value=s.texture;pinta(mFin,null)}

  // ---------- estado
  const S={modo:'espera',t:0,queda:30,puntos:0,dados:0,tiros:0,racha:0,apagado:0,dano:0,ult:-9,mira:new T.Vector2(0,0),miraS:new T.Vector2(0,0),yaw:0,sig:.6,retro:0,sacude:0};
  const ray=new T.Raycaster(),ndc=new T.Vector2();const activos=()=>P.filter(p=>p.est!=='libre');
  function sale(p){p.est='entra';p.t=0;p.j.g.visible=true;p.j.on=1;p.j.golpe=0;p.j.carga=0;p.dio=false;const f=S.modo==='juego'?1-S.queda/30:.3;p.dura=p.corre?2.5-f*.5:lerp(2.5,1.5,f)+Math.random()*.5;p.dispara=p.dura*(.68+Math.random()*.15)}
  const libre=()=>{const an=cam.aspect<.8;const l=P.filter(p=>p.est==='libre'&&!(an&&p.n==='panel cercano'&&S.modo!=='juego')&&!(p.n==='marciano'&&P[1].est!=='libre')&&p!==S.ultP);const p=l[Math.random()*l.length|0];S.ultP=p;return p};
  function dispara(x,y,{tactil=false}={}){if(S.modo!=='juego')return null;if(S.apagado>0||S.t-S.ult<.17)return null;S.ult=S.t;S.tiros++;S.retro=1;S.mira.set(x,y);S.miraS.set(x,y);apunta(1);cam.updateMatrixWorld(true);ndc.set(x,y);ray.setFromCamera(ndc,cam);
    const o=ray.ray.origin,d=ray.ray.direction;const tapa=ray.intersectObjects(obst,false)[0];const lim=tapa?tapa.distance:99;let mejor=null;
    for(const p of activos()){if(p.est==='cae')continue;p.j.g.updateMatrixWorld(true);for(const [c,r,z] of p.j.zonas){const w=c.clone().applyMatrix4(p.j.g.matrixWorld),k=w.clone().sub(o).dot(d),dist=ray.ray.distanceToPoint(w);const rr=r+(tactil?.012*k+.03:.005*k);if(dist<rr&&k-r<lim+(tactil?.25:.05)&&w.y>.02){const pt=dist/rr;if(!mejor||k<mejor.k-.5||(Math.abs(k-mejor.k)<.5&&pt<mejor.pt))mejor={p,k,z,w,pt}}}}
    // si el rival está tapado por un panel o los neumáticos, no cuenta
    if(mejor){const v=mejor.w.clone().sub(o),l=v.length();const r2=new T.Raycaster(o,v.normalize(),0,l-.12);if(r2.intersectObjects(obst,false).length)mejor=null}
    const fin=mejor?mejor.w.clone():tapa?tapa.point.clone():o.clone().addScaledVector(d,Math.min(16,d.y<0?-o.y/d.y:d.z<0?(-15-o.z)/d.z:16));
    const ini=punta.getWorldPosition(V3());tiro(ini,fin,[.08,1.5,.28],.085,.19);chispa(fin,mejor?[1.6,1.5,2]:[.1,1.6,.35],mejor?22:9);luzA.intensity=5;
    let gana=0;if(mejor){const p=mejor.p;S.dados++;S.racha++;gana=(p.corre?200:mejor.z==='hombro'?150:100)+(S.racha%3===0?100:0);S.puntos+=gana;p.est='cae';p.t=0;p.j.golpe=1;p.j.carga=0}else S.racha=0;
    const sc=fin.clone().project(cam);const r={dado:!!mejor,gana,zona:mejor&&(mejor.p.corre?'corriendo':mejor.z),racha:S.racha,x:(sc.x*.5+.5)*W,y:(-sc.y*.5+.5)*H};avisa('tiro',r);return r}
  function empieza(){Object.assign(S,{modo:'cuenta',cuenta:3,queda:30,puntos:0,dados:0,tiros:0,racha:0,apagado:0,dano:0,sig:.1});P.forEach(p=>{p.est='libre';p.j.g.visible=false});avisa('cuenta',3)}
  function para(){S.modo='espera';S.sig=1;P.forEach(p=>{if(p.est!=='libre'){p.est='sale';p.t=0}});pantalla('30','LISTO')}
  function apunta(k){S.miraS.lerp(S.mira,k);const y=S.miraS.x*(cam.aspect<.8?.2:.42)*Math.min(1.2,cam.aspect),x=S.miraS.y*.3;arma.rotation.set(x+.03,-y-(cam.aspect<.8?-.06:-.1),0);if(arma.userData.p)arma.position.copy(arma.userData.p).add(V3(0,-.012*S.retro+(1-suave(cl(S.arma??0,0,1)))*-.42,.045*S.retro));arma.rotation.x+=.07*S.retro+(1-suave(cl(S.arma??0,0,1)))*-.9}
  let fps=0,nf=0,bajadas=0;
  function paso_(dt){S.t+=dt;U.t.value=S.t;const juega=S.modo==='juego';
    S.arma=cl((S.arma??0)+dt*(S.modo==='juego'||S.modo==='cuenta'?2.6:-2.6),0,1);
    if(S.modo==='cuenta'){const a=Math.ceil(S.cuenta);S.cuenta-=dt*1.25;const b=Math.ceil(S.cuenta);if(b!==a&&b>0)avisa('cuenta',b);if(S.cuenta<=0){S.modo='juego';avisa('ya')}pantalla(String(Math.max(1,Math.ceil(S.cuenta))),'LISTO')}
    if(juega){const a=Math.ceil(S.queda);S.queda-=dt;if(Math.ceil(S.queda)!==a)avisa('tiempo',Math.max(0,Math.ceil(S.queda)));if(S.apagado>0){S.apagado-=dt;if(S.apagado<=0)avisa('encendido')}pantalla(String(Math.max(0,Math.ceil(S.queda))),S.apagado>0?'APAGADO':String(S.puntos),S.apagado>0?'#ff5a4a':'#5dff7c');if(S.queda<=0){S.modo='fin';P.forEach(p=>{if(p.est!=='libre'&&p.est!=='cae'){p.est='sale';p.t=0}});avisa('fin',{puntos:S.puntos,dados:S.dados,tiros:S.tiros})}}
    // salidas
    S.sig-=dt;const vivos=activos().length,tope=juega?(S.queda>22?2:3):2;if(S.sig<=0&&(juega||S.modo==='espera'||S.modo==='fin')){if(vivos<tope){const p=libre();p&&sale(p)}S.sig=juega?lerp(.42,.9,S.queda/30)*(.7+Math.random()*.6):.9+Math.random()*1.3}
    for(const p of P){if(p.est==='libre')continue;const j=p.j,g=j.g;p.t+=dt;let k=1;
      if(p.corre){const u=p.t/p.dura;g.position.lerpVectors(p.de,p.a,p.est==='cae'?p.u:Math.min(1,u));if(p.est!=='cae')p.u=u;const s=Math.sign(p.a.x-p.de.x);g.rotation.set(0,s*1.35,0);g.position.y+=Math.abs(Math.sin(p.t*9.5))*.055;g.rotation.z=Math.sin(p.t*9.5)*.03;if(p.est==='entra'&&u>=1){p.est='libre';g.visible=false;continue}if(p.est==='sale'){p.est='libre';g.visible=false;continue}}
      else{if(p.est==='entra'){k=suave(cl(p.t/.3,0,1));if(p.t>.3){p.est='fuera';p.t=0}}else if(p.est==='fuera'){k=1;j.carga=cl((p.t-p.dispara+.5)/.5,0,1);if(!p.dio&&p.t>p.dispara){p.dio=true;j.carga=0;const a=j.boca.getWorldPosition(V3());if(juega&&S.apagado<=0&&S.queda>.6){tiro(a,cam.localToWorld(V3(.05,-.12,-.1)),[1.7,.1,.04],.1,.24);S.apagado=1.2;S.dano=1;S.sacude=1;S.racha=0;avisa('teDan')}else if(!juega){const b=cam.localToWorld(V3((Math.random()-.5)*5,(Math.random()-.3)*1.2,-1));tiro(a,b,[1.6,.1,.04],.08,.24)}}if(p.t>p.dura){p.est='sale';p.t=0}}else if(p.est==='sale'){k=1-suave(cl(p.t/.34,0,1));if(p.t>.34){p.est='libre';g.visible=false;continue}}
        else if(p.est==='cae'){k=1-suave(cl((p.t-.42)/.45,0,1))}
        g.position.lerpVectors(p.de,p.a,k);g.rotation.set(0,p.r+Math.sin(S.t*1.3+p.a.x)*.05,(p.z||0)*k);g.position.y+=Math.sin(S.t*2.1+p.a.x*3)*.006}
      if(p.est==='cae'){j.golpe=Math.max(0,1-p.t*4);j.on=p.t<.6?(Math.sin(p.t*42)>0?.8:0):0;j.carga=0;if(p.t>.9){p.est='libre';g.visible=false;continue}}
      // en espera, el otro equipo también dispara
      if(!juega&&S.modo!=='cuenta'&&p.est==='fuera'&&!p.v&&p.t>p.dura*.8&&Math.random()<dt*1.4){const b=V3(p.a.x,1.25+(p.pose==='agachado'?-.4:0)+p.a.y,p.a.z),a=cam.localToWorld(V3(Math.random()<.5?-2.2:2.2,-.35,-.6));tiro(a,b,[.05,.5,1.8],.08,.22);chispa(b,[.6,1,2],14);p.est='cae';p.t=0;j.golpe=1}
      j.luz(S.t)}
    // haces
    abanico(S.t);for(let i=0;i<NH-HB;i++){const d=disparos[i];if(d){d.t+=dt;const f=d.t/d.dur;if(f>=1){disparos.splice(i,1);i--;continue}const a=(1-f)*(1-f)*2.2;haz(HB+i,d.a,d.b,d.c[0]*a,d.c[1]*a,d.c[2]*a,d.w)}else haz(HB+i,PROY,PROY,0,0,0,0)}bA.needsUpdate=bB.needsUpdate=bC.needsUpdate=bS.needsUpdate=true;
    for(let i=0;i<NC;i++){const c=cv[i];if(c.t<=0){cp[i*3+1]=-99;continue}c.t-=dt;c.v.y-=5*dt;for(let q=0;q<3;q++){cp[i*3+q]+=c.v.getComponent(q)*dt;cc[i*3+q]=c.c[q]*Math.min(1,c.t*4)}}gC.attributes.position.needsUpdate=gC.attributes.color.needsUpdate=true;
    conos.forEach((m,i)=>{const a=quieto?0:Math.sin(S.t*.5+i*1.9)*.09;m.quaternion.copy(m.userData.q).multiply(new T.Quaternion().setFromEuler(new T.Euler(a*.6,0,a)))});
    luzA.intensity*=Math.exp(-dt*16);S.retro*=Math.exp(-dt*13);S.dano*=Math.exp(-dt*(S.apagado>0?1.6:6));S.sacude*=Math.exp(-dt*7);mFin.uniforms.dano.value=S.dano*.8;
    // cámara
    const an=cam.aspect<.8;let obj=0,n=0;for(const p of activos())if(p.est!=='sale'&&p.est!=='cae'){obj+=Math.atan2(-p.j.g.position.x,CZ-p.j.g.position.z);n++}obj=n?obj/n:0;
    if(S.modo==='espera'||S.modo==='fin'){const q=quieto?0:1;const gy=an?obj*.55:Math.sin(S.t*.17)*.09*q;S.yaw+=(gy-S.yaw)*Math.min(1,dt*1.2);cam.position.set(Math.sin(S.t*.21)*.34*q,1.5+Math.sin(S.t*.33)*.03*q,CZ+Math.sin(S.t*.13)*.3*q);cam.rotation.set(-.035,S.yaw,0,'YXZ')}
    else{S.yaw+=(obj*(an?.72:.22)-S.yaw)*Math.min(1,dt*(an?3.4:1.6));cam.position.x+=(0-cam.position.x)*Math.min(1,dt*3);cam.position.y+=(1.52-cam.position.y)*Math.min(1,dt*3);cam.position.z+=(CZ-cam.position.z)*Math.min(1,dt*3);cam.rotation.set(-.035+S.sacude*.02*Math.sin(S.t*60),S.yaw-(an?0:S.miraS.x*.035),S.sacude*.018*Math.sin(S.t*47),'YXZ')}
    apunta(Math.min(1,dt*16))}
  let vivo=false,visible=true,ant=0,cong=false;
  function bucle(ts){if(!vivo)return;requestAnimationFrame(bucle);const dt=Math.min(.05,(ts-ant)/1000||.016);const real=ts-ant;ant=ts;paso_(dt);dibuja();if(real<200){fps+=real;nf++}if(nf===45){const m=fps/nf;fps=nf=0;if(m>27&&bajadas<3){bajadas++;dpr=Math.max(.7,dpr*.78);mide()}}}
  const marcha=()=>{const q=visible&&!document.hidden&&!cong;if(q&&!vivo){vivo=true;ant=performance.now();requestAnimationFrame(bucle)}else if(!q)vivo=false};
  mide();new ResizeObserver(()=>{const r=canvas.parentElement.getBoundingClientRect();if(Math.abs(r.width-W)>1||Math.abs(r.height-H)>1){mide();if(!vivo)dibuja()}}).observe(canvas.parentElement);
  new IntersectionObserver(e=>{visible=e[0].isIntersecting;marcha()},{threshold:.02}).observe(canvas);document.addEventListener('visibilitychange',marcha);
  for(let i=0;i<90;i++)paso_(.033);dibuja();
  return {S,P,cam,R,empieza,para,dispara,marcha,apunta:(x,y)=>S.mira.set(x,y),paso:paso_,dibuja,ponPuesto:n=>{const p=P.find(q=>q.n===n);p&&sale(p);return p},cong(){vivo=false;cong=true},proy(p){const v=p.clone().project(cam);return [(v.x*.5+.5)*W,(-v.y*.5+.5)*H]},get dpr(){return dpr}};
}
