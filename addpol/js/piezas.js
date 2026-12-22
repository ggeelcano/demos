// Geometría auxiliar de la reconstrucción: ruedas, retrovisores, tiradores, restos, señal, testigos.
// La usan igual el navegador y el horneado de luz, así que tiene que ser determinista.
const TAU=Math.PI*2;
export function azar(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const lin=v=>v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4);
// acumulador: posición, normal, color lineal, aspereza, metal
export class Pila{constructor(T){this.T=T;this.p=[];this.n=[];this.c=[];this.m=[];this.i=[];}
 add(geo,mat,col,rough=.6,metal=0,fn){const T=this.T;const g=geo.index?geo:geo;const P=g.attributes.position,N=g.attributes.normal;const b=this.p.length/3;const v=new T.Vector3,w=new T.Vector3;const nm=new T.Matrix3().getNormalMatrix(mat);const c0=typeof col==='function'?null:col.map(lin);
  for(let k=0;k<P.count;k++){v.fromBufferAttribute(P,k);w.fromBufferAttribute(N,k);let c=c0;if(!c)c=col(v,w).map(lin);v.applyMatrix4(mat);w.applyMatrix3(nm).normalize();if(fn)fn(v,w);this.p.push(v.x,v.y,v.z);this.n.push(w.x,w.y,w.z);this.c.push(c[0],c[1],c[2]);this.m.push(rough,metal);}
  if(g.index)for(let k=0;k<g.index.count;k++)this.i.push(b+g.index.getX(k));else for(let k=0;k<P.count;k++)this.i.push(b+k);return this;}
 geo(){const T=this.T,g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(this.p),3));g.setAttribute('normal',new T.BufferAttribute(new Float32Array(this.n),3));g.setAttribute('color',new T.BufferAttribute(new Float32Array(this.c),3));g.setAttribute('rm',new T.BufferAttribute(new Float32Array(this.m),2));g.setIndex(new T.BufferAttribute(new Uint32Array(this.i),1));return g;}}

function rueda(T,pila,M,R,W,lado,tipo){ // eje z, cara exterior hacia +z*lado
 const m=new T.Matrix4().makeScale(1,1,lado).premultiply(M),V=(x,y)=>new T.Vector2(x,y);const ri=tipo?.222:.212;
 // neumático
 const h=W/2,pr=[[ri,-h*.80],[ri+.012,-h*.90],[ri+.035,-h*.995],[ri+(R-ri)*.55,-h*1.03],[R-.022,-h*.94],[R-.006,-h*.82],[R-.001,-h*.70]];
 const surcos=[-.42,-.14,.14,.42];let q=pr.slice();for(const s of surcos){q.push([R,s*h*1.05-.008],[R-.008,s*h*1.05-.005],[R-.008,s*h*1.05+.005],[R,s*h*1.05+.008]);}
 q=q.concat(pr.slice().reverse().map(a=>[a[0],-a[1]]));
 const lat=new T.LatheGeometry(q.map(a=>V(a[0],a[1])),40);lat.rotateX(Math.PI/2);lat.computeVertexNormals();
 pila.add(lat,m,[.115,.115,.12],.92,0);
 // llanta: garganta
 const gar=new T.LatheGeometry([[ri+.004,h*.86],[ri-.006,h*.84],[ri-.012,h*.70],[ri-.03,h*.5],[ri-.035,-h*.6],[ri-.004,-h*.8]].map(a=>V(a[0],a[1])),36);gar.rotateX(-Math.PI/2);gar.computeVertexNormals();
 pila.add(gar,m,tipo?[.36,.37,.39]:[.52,.53,.55],.35,.75);
 // cara con radios
 const sh=new T.Shape();sh.absarc(0,0,ri-.004,0,TAU,false);const n=tipo?5:5;
 for(let k=0;k<n;k++){const a0=k/n*TAU,paso=TAU/n;const hueco=(c,an,r0,r1,ap)=>{const hp=new T.Path();const e=.018;const p=(r,a)=>[Math.cos(a)*r,Math.sin(a)*r];
   const A=p(r0,c-an*ap),B=p(r1,c-an),C=p(r1,c+an),D=p(r0,c+an*ap);hp.moveTo(...A);hp.lineTo(...p(r1-e,c-an));hp.quadraticCurveTo(...B,...p(r1,c-an+e/r1));hp.absarc(0,0,r1,c-an+e/r1,c+an-e/r1,false);hp.quadraticCurveTo(...C,...p(r1-e,c+an));hp.lineTo(...D);hp.quadraticCurveTo(...p(r0-.012,c),...A);sh.holes.push(hp);};
  if(tipo){hueco(a0,.36,.075,ri-.026,.55);hueco(a0+paso/2,.115,.105,ri-.026,.30);}else{hueco(a0,.245,.078,ri-.024,.50);hueco(a0+paso/2,.215,.078,ri-.024,.42);}}
 const ex=new T.ExtrudeGeometry(sh,{depth:.02,bevelEnabled:true,bevelThickness:.007,bevelSize:.006,bevelSegments:1,curveSegments:8});
 {const p=ex.attributes.position;for(let k=0;k<p.count;k++){const r=Math.hypot(p.getX(k),p.getY(k));p.setZ(k,p.getZ(k)+h*.86-.047+.024*Math.pow(r/ri,2)-.012*Math.exp(-r*r/.0012));}ex.computeVertexNormals();}
 pila.add(ex,m,tipo?[.42,.43,.45]:[.66,.67,.69],.32,.8);
 const cub=new T.CylinderGeometry(.031,.034,.012,20);cub.rotateX(Math.PI/2);cub.translate(0,0,h*.86-.026);pila.add(cub,m,[.12,.12,.13],.4,.3);
 for(let k=0;k<5;k++){const a=(k+.5)/5*TAU;const b=new T.CylinderGeometry(.009,.009,.012,8);b.rotateX(Math.PI/2);b.translate(Math.cos(a)*.055,Math.sin(a)*.055,h*.86-.025);pila.add(b,m,[.2,.2,.21],.4,.8);}
 const disco=new T.CylinderGeometry(.145,.145,.022,36);disco.rotateX(Math.PI/2);disco.translate(0,0,h*.18);pila.add(disco,m,[.40,.39,.38],.45,.8);
 const pin=new T.TorusGeometry(.125,.03,8,10,1.1);pin.rotateZ(.4);pin.translate(0,0,h*.25);pila.add(pin,m,[.18,.18,.19],.6,.4);
 const tapa=new T.CircleGeometry(ri-.01,28);tapa.translate(0,0,-h*.3);pila.add(tapa,m,[.02,.02,.02],.95,0);
}
// caja con aristas suavizadas
function caja(T,a,b,c,r=.01){const s=new T.Shape();const x=a/2-r,y=b/2-r;s.moveTo(-x,-y-r);s.lineTo(x,-y-r);s.quadraticCurveTo(x+r,-y-r,x+r,-y);s.lineTo(x+r,y);s.quadraticCurveTo(x+r,y+r,x,y+r);s.lineTo(-x,y+r);s.quadraticCurveTo(-x-r,y+r,-x-r,y);s.lineTo(-x-r,-y);s.quadraticCurveTo(-x-r,-y-r,-x,-y-r);const g=new T.ExtrudeGeometry(s,{depth:Math.max(.001,c-2*r*.6),bevelEnabled:true,bevelThickness:r*.6,bevelSize:r*.5,bevelSegments:2,curveSegments:4});g.translate(0,0,-(c-2*r*.6)/2);return g;}

// piezas de un coche en coordenadas del coche. h: datos medidos por el horneado (posiciones ya deformadas)
export function piezasCoche(T,pila,c,W){const M=W; // W: matriz mundo del coche
 const paint=c.paint;
 for(const r of c.ruedas){const m=new T.Matrix4().makeRotationY(r.giro).multiply(new T.Matrix4().makeRotationZ(r.rot)).setPosition(r.x,r.y,r.z);const cam=new T.Matrix4().makeRotationX(r.cai||0);m.multiply(cam);rueda(T,pila,m.premultiply(M),c.Rw,c.ancho,r.z>0?1:-1,c.id=='b'?1:0);}
 // pasos de rueda
 for(const a of c.arcos){const s=a.z>0?1:-1;const n=a.p.length;const g=new T.BufferGeometry(),P=[],I=[];
  for(let k=0;k<n;k++){const [x,y,z]=a.p[k];P.push(x,y,z+s*.001, x,y,z-s*.035, x,y,z-s*.34);}
  for(let k=0;k<n-1;k++)for(let q=0;q<2;q++){const b=k*3+q;I.push(b,b+1,b+3,b+1,b+4,b+3);}
  g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();
  const N=g.attributes.normal;for(let k=0;k<N.count;k++)if((a.p[(k/3)|0][0]-a.x)*N.getX(k)+(a.p[(k/3)|0][1]-c.Rw)*N.getY(k)>0)N.setXYZ(k,-N.getX(k),-N.getY(k),-N.getZ(k));
  pila.add(g,M,[.035,.035,.037],.9,0);
  const pl=new T.PlaneGeometry(c.Ra*2.1,c.Ra*2.0);if(s<0)pl.rotateY(Math.PI);pl.translate(a.x,c.Rw+.02,a.z-s*.33);pila.add(pl,M,[.015,.015,.016],1,0);}
 for(const e of c.espejos){const s=e.z>0?1:-1;const g=new T.SphereGeometry(1,20,14);const p=g.attributes.position;for(let k=0;k<p.count;k++){let x=p.getX(k),y=p.getY(k),z=p.getZ(k);const pw=(v,e)=>Math.sign(v)*Math.pow(Math.abs(v),e);x=pw(x,.8);y=pw(y,.7);z=pw(z,.75);if(x<-.25)x=-.25-(x+.25)*-.12;p.setXYZ(k,x*.085*(1-.12*z*s),y*.068,z*.115);}g.computeVertexNormals();
  const m=new T.Matrix4().makeRotationY(s*.22).setPosition(e.x-.02,e.y+.055,e.z+s*.135).premultiply(M);
  pila.add(g,m,v=>v.y<-.022?[.05,.05,.055]:paint,.35,.1);
  const cr=new T.PlaneGeometry(.175,.095);cr.rotateY(-Math.PI/2);cr.translate(-.0305,0,0);pila.add(cr,m,[.30,.34,.38],.05,1);
  const br=caja(T,.07,.03,.12,.01);pila.add(br,new T.Matrix4().makeTranslation(e.x+.005,e.y-.005,e.z+s*.035).premultiply(M),[.05,.05,.055],.6,0);}
 for(const e of c.manillas){const s=e.z>0?1:-1;const g=caja(T,.185,.027,.024,.010);pila.add(g,new T.Matrix4().makeRotationX(s*.10).setPosition(e.x,e.y,e.z+s*.022).premultiply(M),paint,.3,.1);}
 for(const l of c.limpias){const a=new T.Vector3(...l[0]),b=new T.Vector3(...l[1]);const d=b.clone().sub(a),L=d.length();const g=new T.CylinderGeometry(.006,.009,L,6);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()));const m=new T.Matrix4().makeTranslation((a.x+b.x)/2,(a.y+b.y)/2+.012,(a.z+b.z)/2).premultiply(M);pila.add(g,m,[.03,.03,.03],.6,0);}
}
export function entorno(T,pila,E){const r=azar(77),V=T.Matrix4;
 // restos: cristales, plásticos y pintura
 const cols=[[.62,.70,.70],[.75,.80,.80],[.05,.05,.055],[.07,.07,.07],[.45,.07,.08],[.60,.62,.64],[.55,.25,.08]];
 for(const d of E.restos){for(let k=0;k<d.n;k++){const a=r()*TAU,q=Math.pow(r(),.7);const x=d.x+Math.cos(a)*q*d.rx,z=d.z+Math.sin(a)*q*d.rz,t=(.012+.05*Math.pow(r(),3))*(d.t||1);const g=new T.TetrahedronGeometry(1,0);g.scale(t*(1+r()*1.5),t*.35,t*(.6+r()));const ci=(r()*cols.length)|0;const m=new V().makeRotationY(r()*TAU).setPosition(x,E.alto(x,z)+t*.18,z);pila.add(g.toNonIndexed?g:g,m,cols[ci],ci<2?.1:.5,0);}}
 // trozo de paragolpes
 {const g=new T.PlaneGeometry(.95,.20,22,6);const p=g.attributes.position;for(let k=0;k<p.count;k++){const x=p.getX(k),y=p.getY(k);p.setXYZ(k,x,y*(1-.35*Math.max(0,x)),.18*x*x*1.2+.05*Math.sin(y*14)+.012*Math.sin(x*31)*Math.sin(y*20));}g.computeVertexNormals();
  const m=new V().makeRotationFromEuler(new T.Euler(-1.15,.7,0,'YXZ')).setPosition(E.trozo[0],.085,E.trozo[1]);pila.add(g,m,v=>v.y<-.045?[.05,.05,.055]:[.60,.625,.645],.4,0);}
 // retrovisor arrancado
 {const g=new T.SphereGeometry(1,14,10);g.scale(.075,.06,.11);const m=new V().makeRotationFromEuler(new T.Euler(.7,1.1,.5)).setPosition(E.retro[0],.058,E.retro[1]);pila.add(g,m,v=>v.y<-.01?[.05,.05,.055]:[.30,.045,.05],.35,0);}
 // señal de ceda el paso
 if(E.senal){const [sx,sz,gi]=E.senal,h0=E.alto(sx,sz);const po=new T.CylinderGeometry(.03,.03,2.75,14);pila.add(po,new V().makeTranslation(sx,h0+1.375,sz),[.62,.64,.65],.45,.6);
  const tri=(R,z)=>{const s=new T.Shape(),e=.10;const pt=[0,1,2].map(k=>{const a=-Math.PI/2+k*TAU/3;return[Math.cos(a)*R,Math.sin(a)*R]});for(let k=0;k<3;k++){const A=pt[k],B=pt[(k+1)%3],C=pt[(k+2)%3];const p=[A[0]+(B[0]-A[0])*e,A[1]+(B[1]-A[1])*e],q=[B[0]+(A[0]-B[0])*e,B[1]+(A[1]-B[1])*e],t=[B[0]+(C[0]-B[0])*e,B[1]+(C[1]-B[1])*e];k?s.lineTo(...p):s.moveTo(...p);s.lineTo(...q);s.quadraticCurveTo(...B,...t);}const g=new T.ExtrudeGeometry(s,{depth:z,bevelEnabled:false,curveSegments:6});return g;};
  const m=new V().makeRotationY(gi).setPosition(sx,h0+2.32,sz);const mf=(z)=>new V().makeTranslation(0,0,z).premultiply(m);
  pila.add(tri(.52,.006),mf(.034),[.68,.06,.07],.4,0);pila.add(tri(.345,.003),mf(.0405),[.86,.87,.87],.4,0);pila.add(tri(.50,.002),mf(.030),[.80,.82,.83],.55,0);}
 // testigos numerados: tejadillo amarillo plegado. El número va aparte, con textura
 for(const t of E.testigos){const w=.27,h=.33,ab=.12;const g=new T.BufferGeometry();const y0=E.alto(t.x,t.z);
  const P=[-w/2,0,ab,w/2,0,ab,w/2,h,0,-w/2,h,0, w/2,0,-ab,-w/2,0,-ab,-w/2,h,0,w/2,h,0];g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex([0,1,2,0,2,3,4,5,6,4,6,7]);g.computeVertexNormals();
  pila.add(g,new V().makeRotationY(t.giro).setPosition(t.x,y0+.004,t.z),[.96,.74,.05],.5,0);}
 // regla métrica blanca y negra
 for(const q of E.reglas){for(let k=0;k<q.n;k++){const b=new T.BoxGeometry(q.paso,.012,.07);b.translate((k+.5)*q.paso,0,0);pila.add(b,new V().makeRotationY(q.giro).setPosition(q.x,E.alto(q.x,q.z)+.008,q.z),k%2?[.07,.07,.07]:[.93,.93,.92],.6,0);}}
}
export {caja};
