// Reconstrucción de un accidente: nube de puntos, modelo sólido y medidas sobre la misma geometría.
import * as T from './vendor/three.module.min.js';
import {Pila,piezasCoche,entorno,azar} from './piezas.js';
const lin=v=>v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4),LIN=new Float32Array(256).map((_,i)=>lin(i/255));
const imagen=u=>new Promise((s,n)=>{const i=new Image();i.onload=()=>s(i);i.onerror=n;i.src=u});
const pixeles=i=>{const c=document.createElement('canvas');c.width=i.naturalWidth;c.height=i.naturalHeight;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(i,0,0);return x.getImageData(0,0,c.width,c.height)};
const respiro=()=>new Promise(s=>setTimeout(s,0));

export async function reconstruccion(caja,op={}){
 const base=op.base||'3d/',movil=op.movil??matchMedia('(max-width:760px)').matches,quieto=op.quieto??matchMedia('(prefers-reduced-motion:reduce)').matches;
 const lienzo=document.createElement('canvas');lienzo.setAttribute('aria-hidden','true');
 const R=new T.WebGLRenderer({canvas:lienzo,antialias:!movil||devicePixelRatio<2,alpha:true,powerPreference:'high-performance'});
 R.setPixelRatio(Math.min(devicePixelRatio||1,movil?1.5:2));R.outputColorSpace=T.SRGBColorSpace;R.toneMapping=T.NoToneMapping;R.setClearColor(0,0);
 // ---------- datos
 const [dat,...im]=await Promise.all([fetch(base+'escena.dat').then(r=>{if(!r.ok)throw Error('escena');return r.arrayBuffer()}).then(b=>{const m=new Uint8Array(b,0,2);return m[0]===31&&m[1]===139?new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():b}),...['a-color','a-orm','b-color','b-orm','suelo'].map(n=>imagen(base+n+'.webp'))]);
 const jl=new DataView(dat).getUint32(0,true),D=JSON.parse(new TextDecoder().decode(new Uint8Array(dat,4,jl))),B=new Uint8Array(dat,4+jl),E=D.E;
 E.alto=(x,z)=>z<E.bordillo||(x>E.isla[0]&&z>E.isla[1])?.13:0;const {NU,NV}=D,nV=NU*NV,luz=k=>{const v=k/255;return v*v*D.REF/D.LIB};
 const tex=(i,srgb)=>{const t=new T.Texture(i);t.flipY=false;t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.anisotropy=movil?4:8;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.needsUpdate=true;return t};
 const uni={corte:{value:-99},eje:{value:new T.Vector2(.94,.34)},tam:{value:1},ver:{value:1}};
 // ---------- cielo para los reflejos
 const env=cieloEnv(R);
 const mundo=new T.Scene();mundo.environment=env;const giro=new T.Group();mundo.add(giro);
 // la luz va horneada: se multiplica por el resultado y se corta por el plano de barrido
 const horneado=(m,extra)=>{m.onBeforeCompile=s=>{s.uniforms.corte=uni.corte;s.uniforms.eje=uni.eje;s.vertexShader='attribute float luz;varying float vLuz;varying vec3 vMundo;uniform mat4 FIJA;\n'+s.vertexShader.replace('#include <begin_vertex>',()=>'#include <begin_vertex>\nvLuz=luz;').replace('#include <project_vertex>',()=>'#include <project_vertex>\nvMundo=(FIJA*vec4(transformed,1.)).xyz;');
  s.uniforms.FIJA={value:m.userData.fija||new T.Matrix4()};
  s.fragmentShader='varying float vLuz;varying vec3 vMundo;uniform float corte;uniform vec2 eje;\n'+s.fragmentShader.replace('#include <clipping_planes_fragment>',()=>'#include <clipping_planes_fragment>\nfloat dc=dot(vMundo.xz,eje);if(dc>corte)discard;').replace('#include <opaque_fragment>',()=>'outgoingLight*=vLuz*1.58;\noutgoingLight=mix(outgoingLight,vec3(.55,.86,1.),smoothstep(.10,.0,corte-dc)*.85);\n#include <opaque_fragment>');
  if(extra)extra(s)};return m};
 const solido=new T.Group(),nube=new T.Group();giro.add(solido,nube);
 const idx=new Uint32Array((NU-1)*(NV-1)*6);{let k=0;for(let i=0;i<NU-1;i++)for(let j=0;j<NV-1;j++){const a=i*NV+j;idx[k++]=a;idx[k++]=a+1;idx[k++]=a+NV;idx[k++]=a+1;idx[k++]=a+NV+1;idx[k++]=a+NV;}}
 const uv=new Float32Array(nV*2);for(let i=0;i<NU;i++)for(let j=0;j<NV;j++){uv[(i*NV+j)*2]=i/(NU-1);uv[(i*NV+j)*2+1]=j/(NV-1);}
 const fuentes=[];
 for(let q=0;q<2;q++){const c=D.coches[q],P=new Float32Array(nV*3),L=new Float32Array(nV);const lo=B.subarray(c.pos,c.pos+nV*3),hi=B.subarray(c.pos+nV*3,c.pos+nV*6);
  for(let a=0;a<3;a++){let v=0;for(let i=0;i<nV;i++){const z=lo[a*nV+i]|(hi[a*nV+i]<<8);let d=(z>>>1)^-(z&1);v=(v+d)<<16>>16;P[i*3+a]=v/32767*c.esc;}}
  {let v=0;for(let i=0;i<nV;i++){v=(v+B[c.luz+i])&255;L[i]=luz(v)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setAttribute('luz',new T.BufferAttribute(L,1));g.setIndex(new T.BufferAttribute(idx,1));g.computeVertexNormals();
  const M=new T.Matrix4().makeRotationY(c.pose.ry).setPosition(c.pose.x,0,c.pose.z);c.M=M;
  const orm=tex(im[q*2+1]);const mat=new T.MeshPhysicalMaterial({map:tex(im[q*2],true),roughnessMap:orm,metalnessMap:orm,roughness:1,metalness:1,clearcoat:1,clearcoatMap:orm,clearcoatRoughness:.05,alphaTest:.5,side:T.DoubleSide,envMapIntensity:1});
  mat.userData.fija=M;horneado(mat);const m=new T.Mesh(g,mat);m.matrixAutoUpdate=false;m.matrix.copy(M);solido.add(m);fuentes.push({P,L,I:idx,M,uv,img:im[q*2],peso:1});await respiro();}
 // ---------- piezas
 const pila=new Pila(T);for(const c of D.coches)piezasCoche(T,pila,c,c.M);entorno(T,pila,E);const gp=pila.geo();const nP=gp.attributes.position.count,LP=new Float32Array(nP);if(nP!==D.np)console.warn('piezas',nP,D.np);for(let i=0;i<nP;i++)LP[i]=luz(B[D.luzP+i]);gp.setAttribute('luz',new T.BufferAttribute(LP,1));
 const mp=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:1,metalness:1});horneado(mp,s=>{s.vertexShader='attribute vec2 rm;varying vec2 vRM;\n'+s.vertexShader.replace('#include <begin_vertex>',()=>'#include <begin_vertex>\nvRM=rm;');s.fragmentShader='varying vec2 vRM;\n'+s.fragmentShader.replace('#include <roughnessmap_fragment>',()=>'float roughnessFactor=vRM.x;').replace('#include <metalnessmap_fragment>',()=>'float metalnessFactor=vRM.y;')});
 solido.add(new T.Mesh(gp,mp));await respiro();
 // ---------- suelo
 const S=D.suelo,ts=tex(im[4],true);{const X0=S.cx-S.sx/2,X1=S.cx+S.sx/2,uvS=(g,dx=0,dz=0)=>{const p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,(p.getX(i)+dx-S.cx)/S.sx+.5,(p.getZ(i)+dz-S.cz)/S.sz+.5);return g};const mk=(z0,z1,y,x0=X0,x1=X1)=>{const g=new T.PlaneGeometry(x1-x0,z1-z0,1,1);g.rotateX(-Math.PI/2);g.translate((x0+x1)/2,y,(z0+z1)/2);return uvS(g)};
  const z0=S.cz-S.sz/2,z1=S.cz+S.sz/2;const rui=ruidoAsfalto();const mat=new T.MeshBasicMaterial({map:ts,alphaTest:.5,side:T.DoubleSide});mat.onBeforeCompile=s=>{Object.assign(s.uniforms,{corte:uni.corte,eje:uni.eje,rui:{value:rui}});s.vertexShader='varying vec3 vMundo;\n'+s.vertexShader.replace('#include <begin_vertex>',()=>'#include <begin_vertex>\nvMundo=position;');s.fragmentShader='varying vec3 vMundo;uniform float corte;uniform vec2 eje;uniform sampler2D rui;\n'+s.fragmentShader.replace('#include <map_fragment>',()=>'#include <map_fragment>\nfloat dc=dot(vMundo.xz,eje);if(dc>corte)discard;float gr=texture2D(rui,vMundo.xz*.9).r-.5+.6*(texture2D(rui,vMundo.xz*.31+.3).r-.5);diffuseColor.rgb*=1.10+gr*.62;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.55,.86,1.),smoothstep(.10,.0,corte-dc)*.7);')};
  {const ma=new T.MeshBasicMaterial({map:ts,transparent:true,side:T.DoubleSide,depthWrite:true,alphaTest:.02,color:0xffffff});ma.onBeforeCompile=s=>{Object.assign(s.uniforms,{corte:uni.corte,eje:uni.eje});s.vertexShader='varying vec3 vMundo;\n'+s.vertexShader.replace('#include <begin_vertex>',()=>'#include <begin_vertex>\nvMundo=position;');s.fragmentShader='varying vec3 vMundo;uniform float corte;uniform vec2 eje;\n'+s.fragmentShader.replace('#include <map_fragment>',()=>'#include <map_fragment>\nif(dot(vMundo.xz,eje)<corte)discard;diffuseColor.rgb*=.86;diffuseColor.a=smoothstep(.45,1.,diffuseColor.a)*.93;')};const [ix,iz]=E.isla;for(const g of[mk(E.bordillo,z1,-.012),mk(z0,E.bordillo,.118),mk(iz,z1,.118,ix)])nube.add(new T.Mesh(g,ma));
  const b1=new T.PlaneGeometry(S.sx,.13);b1.translate(S.cx,.065,E.bordillo);uvS(b1,0,-.06);const b2=new T.PlaneGeometry(X1-ix,.13);b2.rotateY(Math.PI);b2.translate((X1+ix)/2,.065,iz);uvS(b2,0,.06);const b3=new T.PlaneGeometry(z1-iz,.13);b3.rotateY(-Math.PI/2);b3.translate(ix,.065,(z1+iz)/2);uvS(b3,.06,0);
  for(const b of[b1,b2,b3]){nube.add(new T.Mesh(b,ma));solido.add(new T.Mesh(b,mat));}
  solido.add(new T.Mesh(mk(E.bordillo,z1,0),mat),new T.Mesh(mk(z0,E.bordillo,.13),mat),new T.Mesh(mk(iz,z1,.13,ix),mat));}
 }
 // ---------- nube de puntos: muestreo por área de la misma geometría
 const f=op.densidad||(movil?.45:1),r=azar(5);
 const total=Math.round((95000*2+36000+270000)*f),PP=new Float32Array(total*3),CC=new Uint8Array(total*3);let k=0;const v=new T.Vector3();
 for(const s of fuentes){const n=Math.round(95000*f),{P,I,M,L,uv,img}=s,px=pixeles(img),w=px.width,h=px.height,nt=I.length/3,ac=new Float32Array(nt);let A=0;const pt=new Float32Array(P.length);for(let i=0;i<P.length;i+=3){v.set(P[i],P[i+1],P[i+2]).applyMatrix4(M);pt[i]=v.x;pt[i+1]=v.y;pt[i+2]=v.z}
  for(let t=0;t<nt;t++){const a=I[t*3]*3,b=I[t*3+1]*3,c=I[t*3+2]*3;const x=pt[b]-pt[a],y=pt[b+1]-pt[a+1],z=pt[b+2]-pt[a+2],x2=pt[c]-pt[a],y2=pt[c+1]-pt[a+1],z2=pt[c+2]-pt[a+2];const m=Math.hypot(y*z2-z*y2,z*x2-x*z2,x*y2-y*x2);A+=pt[a+1]<.22?m*.1:m;ac[t]=A}
  let t=0;for(let i=0;i<n;i++){const q=(i+r())/n*A;let lo=0,hi=nt-1;while(lo<hi){const m=(lo+hi)>>1;ac[m]<q?lo=m+1:hi=m}t=lo;const a=I[t*3],b=I[t*3+1],c=I[t*3+2];let p=r(),o=r();if(p+o>1){p=1-p;o=1-o}const e=1-p-o;const tu=uv[a*2]*e+uv[b*2]*p+uv[c*2]*o,tv=uv[a*2+1]*e+uv[b*2+1]*p+uv[c*2+1]*o;const j=(Math.min(h-1,tv*h|0)*w+Math.min(w-1,tu*w|0))*4;if(px.data[j+3]<128)continue;const l=L[a]*e+L[b]*p+L[c]*o;
   const br=.006;for(let d=0;d<3;d++){PP[k*3+d]=pt[a*3+d]*e+pt[b*3+d]*p+pt[c*3+d]*o+(r()-.5)*br;}
   const vid=px.data[j]<14?.055*r():0;const gan=.98*l*(.86+.28*r());for(let d=0;d<3;d++)CC[k*3+d]=255*Math.pow(Math.min(1,LIN[px.data[j+d]]*gan+vid*[.7,.9,1][d]),1/2.2);k++}await respiro();}
 {const n=Math.round(36000*f),P=gp.attributes.position.array,I=gp.index.array,C=gp.attributes.color.array,nt=I.length/3,ac=new Float32Array(nt);let A=0;for(let t=0;t<nt;t++){const a=I[t*3]*3,b=I[t*3+1]*3,c=I[t*3+2]*3;const x=P[b]-P[a],y=P[b+1]-P[a+1],z=P[b+2]-P[a+2],x2=P[c]-P[a],y2=P[c+1]-P[a+1],z2=P[c+2]-P[a+2];A+=Math.hypot(y*z2-z*y2,z*x2-x*z2,x*y2-y*x2)*(LP[I[t*3]]<.10?.25:1.25)+1e-6;ac[t]=A}
  for(let i=0;i<n;i++){const q=(i+r())/n*A;let lo=0,hi=nt-1;while(lo<hi){const m=(lo+hi)>>1;ac[m]<q?lo=m+1:hi=m}const a=I[lo*3],b=I[lo*3+1],c=I[lo*3+2];let p=r(),o=r();if(p+o>1){p=1-p;o=1-o}const e=1-p-o,l=(LP[a]*e+LP[b]*p+LP[c]*o)*(.86+.28*r());for(let d=0;d<3;d++){PP[k*3+d]=P[a*3+d]*e+P[b*3+d]*p+P[c*3+d]*o;CC[k*3+d]=255*Math.pow(Math.min(1,C[a*3+d]*l),1/2.2)}k++}}
 {const px=pixeles(im[4]),w=px.width,h=px.height,n=total-k;let i=0,g=0;while(i<n&&g<n*2.4){g++;const a=r(),b=r(),j=((b*h|0)*w+(a*w|0))*4,al=px.data[j+3];if(al<70||r()>Math.pow(al/255,1.6)*1.1)continue;const x=S.cx+(a-.5)*S.sx;let z=S.cz+(b-.5)*S.sz;PP[k*3]=x;const cara=z<E.bordillo&&z>E.bordillo-.10&&r()<.55;PP[k*3+1]=cara?r()*.13:E.alto(x,z)+(r()-.5)*.012;if(cara)z=E.bordillo;PP[k*3+2]=z;const q=.80+.42*r();for(let d=0;d<3;d++)CC[k*3+d]=Math.min(255,px.data[j+d]*q);k++;i++}}
 const gn=new T.BufferGeometry();gn.setAttribute('position',new T.BufferAttribute(PP.subarray(0,k*3),3));gn.setAttribute('color',new T.BufferAttribute(CC.subarray(0,k*3),3,true));
 const mn=new T.ShaderMaterial({uniforms:{corte:uni.corte,eje:uni.eje,tam:uni.tam},vertexShader:`attribute vec3 color;varying vec3 vC;uniform float corte,tam;uniform vec2 eje;void main(){vC=color;float d=dot(position.xz,eje)-corte;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=max(1.,tam/-m.z);if(d<0.)gl_Position=vec4(2.,2.,2.,1.);float b=smoothstep(.35,0.,d);vC=mix(vC,vec3(.62,.90,1.),b*.8);gl_PointSize*=1.+b*.5;}`,fragmentShader:`varying vec3 vC;void main(){gl_FragColor=vec4(vC,1.);}`});
 nube.add(new T.Points(gn,mn));
 // números de los testigos
 {const cv=document.createElement('canvas');cv.width=128*E.testigos.length;cv.height=128;const x=cv.getContext('2d');x.fillStyle='#f3bb14';x.fillRect(0,0,cv.width,128);x.fillStyle='#16181a';x.textAlign='center';x.textBaseline='middle';x.font='700 104px Asap,Arial,sans-serif';E.testigos.forEach((_,i)=>x.fillText(i+1,i*128+64,70));const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;const m=new T.MeshBasicMaterial({map:t});
  E.testigos.forEach((q,i)=>{for(const s of[0,Math.PI]){const g=new T.PlaneGeometry(.27,.27);const u=g.attributes.uv;for(let j=0;j<4;j++)u.setX(j,(u.getX(j)+i)/E.testigos.length);const e=new T.Mesh(g,m);const h=new T.Group();e.position.set(0,.165,.074);e.rotation.x=-Math.atan2(.12,.33);h.add(e);h.position.set(q.x,E.alto(q.x,q.z)+.004,q.z);h.rotation.y=q.giro+s;giro.add(h);}});}
 // ---------- cámara
 const cam=new T.PerspectiveCamera(op.fov||30,1,.5,60);
 const V={rad:op.rad||(movil?12.6:11.4),el:op.el??.44,ang:op.ang??-.62,cx:op.cx??.1,cy:op.cy??.35,cz:op.cz??0,des:op.des||0};
 let W=0,H=0;const medir=()=>{const q=caja.getBoundingClientRect();W=q.width;H=q.height;if(!W||!H)return;R.setSize(W,H,false);cam.aspect=W/H;if(V.des)cam.setViewOffset(W,H,-W*V.des,0,W,H);else cam.clearViewOffset();cam.updateProjectionMatrix();uni.tam.value=R.domElement.height/(2*Math.tan(cam.fov*Math.PI/360))*(op.punto||(movil?.024:.0185))};
 const api={T,R,cam,V,uni,D,E,mundo,giro,lienzo,medir,W:()=>W,H:()=>H,quieto,movil,puntos:k,
  pinta(){cam.position.set(V.cx+0,V.cy+Math.sin(V.el)*V.rad,V.cz+Math.cos(V.el)*V.rad);cam.lookAt(V.cx,V.cy,V.cz);giro.rotation.y=V.ang;R.render(mundo,cam)}};
 caja.prepend(lienzo);medir();api.pinta();return api;
}
function ruidoAsfalto(){const n=256,d=new Uint8Array(n*n*4),r=azar(9);const f=new Float32Array(n*n);for(let i=0;i<n*n;i++)f[i]=r();for(let j=0;j<n;j++)for(let i=0;i<n;i++){let s=0;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)s+=f[((j+a+n)%n)*n+((i+b+n)%n)]*(a||b?.09:.28);const v=Math.max(0,Math.min(255,(s-.5)*2.2*127+127));const o=(j*n+i)*4;d[o]=d[o+1]=d[o+2]=v;d[o+3]=255}const t=new T.DataTexture(d,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t}
function cieloEnv(R){const s=new T.Scene();const g=new T.SphereGeometry(20,64,40);const m=new T.ShaderMaterial({side:T.BackSide,vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 p;float h(float x){return fract(sin(x*91.7)*4371.);}
 void main(){vec3 d=normalize(p);float a=atan(d.z,d.x);vec3 c=mix(vec3(.80,.86,.92),vec3(.42,.55,.70),smoothstep(0.,.9,d.y));
 float n=sin(a*3.+1.)*.5+sin(a*7.3+d.y*6.)*.3;c+=vec3(.20)*smoothstep(.2,.9,n)*smoothstep(.05,.35,d.y)*(1.-smoothstep(.5,.95,d.y));
 vec3 sol=normalize(vec3(-.55,.62,.55));c+=vec3(2.4,2.3,2.15)*pow(max(dot(d,sol),0.),26.);
 c+=vec3(.4)*smoothstep(.93,.99,d.y);
 float e=.05+.09*h(floor(a*5.))*step(.35,h(floor(a*5.)+3.))+.02*sin(a*19.);vec3 ed=mix(vec3(.10,.12,.12),vec3(.22,.21,.20),h(floor(a*5.)+7.));c=mix(ed,c,smoothstep(e,e+.012,d.y));
 c=mix(vec3(.105,.11,.115),c,smoothstep(-.02,.004,d.y));gl_FragColor=vec4(c,1.);}`});s.add(new T.Mesh(g,m));const p=new T.PMREMGenerator(R);const t=p.fromScene(s,0,.1,50).texture;p.dispose();return t}
