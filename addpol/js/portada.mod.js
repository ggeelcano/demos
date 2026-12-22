// Portada: gira la reconstrucción, cambia de nube a sólido con un barrido y coloca las medidas
const caja=document.getElementById('escena'),mandos=document.querySelector('.mandos');
const quieto=matchMedia('(prefers-reduced-motion:reduce)').matches,movil=matchMedia('(max-width:760px)').matches;
const puede=()=>{try{const c=document.createElement('canvas');return !!(c.getContext('webgl2'))&&'DecompressionStream' in window}catch{return false}};
async function arranca(){
 const {reconstruccion}=await import('./escena.js');
 const anchura=()=>innerWidth;const vista=()=>{const w=anchura();return w<=760?{rad:15.6,des:0,cy:-.75,el:.50,fov:30}:w<=1100?{rad:20,des:.22,cy:-.4,el:.46,fov:30}:{rad:17.4,des:.215,cy:-.5,el:.46,fov:30}};
 const v0=vista();const S=await reconstruccion(caja,{base:'3d/',movil,quieto,...v0,cz:.35,cx:-.2,ang:-.55});
 const {T,V,uni,E,D,giro,cam}=S;const MIN=-9,MAX=9;uni.corte.value=MIN;
 // ---------- medidas
 const cotas=new T.Group();giro.add(cotas);const mat=new T.MeshBasicMaterial({color:0x8fdcf7});const L=[];
 const cota=(a,b,txt)=>{a=new T.Vector3(...a);b=new T.Vector3(...b);const d=b.clone().sub(a),l=d.length(),c=a.clone().add(b).multiplyScalar(.5),r=Math.atan2(-d.z,d.x);const p=new T.Mesh(new T.BoxGeometry(l,.028,.035),mat);p.position.copy(c);p.quaternion.setFromUnitVectors(new T.Vector3(1,0,0),d.normalize());cotas.add(p);for(const q of[a,b]){const t=new T.Mesh(new T.BoxGeometry(.035,.028,.42),mat);t.position.copy(q);t.rotation.y=r;cotas.add(t)}
  const e=document.createElement('span');e.className='cota';e.textContent=txt+l.toLocaleString('es-ES',{minimumFractionDigits:2,maximumFractionDigits:2})+' m';caja.append(e);L.push({e,c,s:l<2?-20:0})};
 const h=E.huellas[1];cota([h[0][0],.03,h[0][1]+.42],[h[1][0]-.1,.03,h[1][1]+.62],'Frenada ');
 cota([5.0,.03,E.eje],[5.0,.03,E.borde],'Carril ');
 {const g=S.D.coches,w=(c,x,y,z)=>new T.Vector3(x,y,z).applyMatrix4(c.M);const pos=S.giro.children[0].children.filter(m=>m.material.isMeshPhysicalMaterial).map((m,i)=>{const p=m.geometry.attributes.position,o=[];for(let k=0;k<p.count;k+=5){const y=p.getY(k);if(y>.42&&y<.62){o.push(w(g[i],p.getX(k),y,p.getZ(k)))}}return o});let mejor=9e9,a,b;for(const p of pos[0])for(const q of pos[1]){const d=(p.x-q.x)**2+(p.z-q.z)**2;if(d<mejor){mejor=d;a=p;b=q}}cota([a.x,.52,a.z],[b.x,.52,b.z],'')}
 // cajas de los coches, para esconder la etiqueta que quede detrás
 const cajas=D.coches.map(c=>({inv:c.M.clone().invert(),x:c.L/2-.15,z:c.W/2-.1}));const v=new T.Vector3(),o=new T.Vector3(),d=new T.Vector3(),mi=new T.Matrix4();
 const tapada=p=>{mi.copy(giro.matrixWorld).invert();for(const c of cajas){o.copy(cam.position).applyMatrix4(mi).applyMatrix4(c.inv);d.copy(p).applyMatrix4(c.inv).sub(o);let a=0,b=.97;for(const[k,m,n]of[['x',-c.x,c.x],['y',.2,1.32],['z',-c.z,c.z]]){let t1=(m-o[k])/d[k],t2=(n-o[k])/d[k];if(t1>t2)[t1,t2]=[t2,t1];a=Math.max(a,t1);b=Math.min(b,t2)}if(a<b)return true}return false};
 let conCotas=true;const etiquetas=()=>{cotas.visible=conCotas;const W=S.W(),H=S.H();const lim=W>760?W*(W>1100?.46:.52):-1;for(const q of L){v.copy(q.c).applyMatrix4(giro.matrixWorld).project(cam);let x=(v.x*.5+.5)*W;const y=(-v.y*.5+.5)*H;const ve=conCotas&&x>lim+(W>760?40:-20)&&x<W+(W>760?-50:20)&&y>10&&y<H-20&&!tapada(q.c);if(W<=760)x=Math.max(70,Math.min(W-70,x));q.e.style.opacity=ve?1:0;q.e.style.transform=`translate(${x.toFixed(1)}px,${(y+q.s).toFixed(1)}px) translate(-50%,-50%)`}};
 // ---------- estado
 let vel=quieto?0:1,quiere=quieto?0:1,parado=quieto,toca=0,modo='nube',meta=MIN,visible=true,ult=0,auto=!quieto,tAuto=0,sucio=true;const VG=.105;
 const pon=(m,mano)=>{modo=m;meta=m==='solido'?MAX:MIN;if(mano)auto=false;mandos.querySelectorAll('[data-v=nube],[data-v=solido]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===m));if(quieto){uni.corte.value=meta;sucio=true}};
 mandos.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.v;if(k==='cotas'){conCotas=!conCotas;b.setAttribute('aria-pressed',conCotas);sucio=true}else if(k==='pausa'){parado=!parado;b.setAttribute('aria-pressed',parado);b.setAttribute('aria-label',parado?'Reanudar el giro':'Parar el giro')}else pon(k,true)});
 // ---------- arrastre
 let ar=null;caja.addEventListener('dragstart',e=>e.preventDefault());caja.addEventListener('pointerdown',e=>{if(e.button)return;ar={x:e.clientX,y:e.clientY,a:V.ang,el:V.el,m:0,t:performance.now(),id:e.pointerId};toca=performance.now();quiere=0});
 addEventListener('pointermove',e=>{if(!ar||e.pointerId!==ar.id)return;const dx=e.clientX-ar.x,dy=e.clientY-ar.y;ar.m=Math.max(ar.m,Math.hypot(dx,dy));if(ar.m>4){if(!ar.c){ar.c=1;try{caja.setPointerCapture(ar.id)}catch{}}V.ang=ar.a+dx*(movil?.0085:.0052);if(e.pointerType==='mouse')V.el=Math.max(.16,Math.min(1.25,ar.el+dy*.004))}toca=performance.now();sucio=true});
 const suelta=e=>{if(!ar||e.pointerId!==ar.id)return;if(e.type==='pointerup'&&ar.m<=5&&performance.now()-ar.t<450)pon(modo==='nube'?'solido':'nube',true);ar=null;toca=performance.now()};addEventListener('pointerup',suelta);addEventListener('pointercancel',suelta);
 // ---------- bucle
 const [nubeG,solG]=[giro.children[1],giro.children[0]];let fr=0,ac=0,corre=false;
 const paso=t=>{if(!corre)return;requestAnimationFrame(paso);const dt=Math.min(.05,(t-ult)/1000||.016);ult=t;if(!ar&&!parado&&!quieto&&t-toca>3000)quiere=1;if(parado||ar)quiere=0;vel+=(quiere-vel)*Math.min(1,dt*(quiere?1.6:9));if(vel>.001){V.ang+=VG*vel*dt;sucio=true}
  if(auto){tAuto+=dt;if(tAuto>(modo==='nube'?6.5:9)){tAuto=0;pon(modo==='nube'?'solido':'nube')}}
  const c=uni.corte.value;if(c!==meta){const p=8.6*dt*(movil?.9:1);uni.corte.value=Math.abs(meta-c)<=p?meta:c+Math.sign(meta-c)*p;sucio=true}
  if(!sucio)return;sucio=false;nubeG.visible=uni.corte.value<MAX;solG.visible=uni.corte.value>MIN;S.pinta();etiquetas();
  if(fr<50){if(fr>8)ac+=dt;if(++fr===50){const m=ac/41;if(m>.03){S.R.setPixelRatio(1);S.medir();const g=nubeG.children.find(x=>x.isPoints);g&&g.geometry.setDrawRange(0,S.puntos*.72|0);sucio=true}}}};
 const activa=()=>{const q=visible&&!document.hidden;if(q&&!corre){corre=true;ult=performance.now();sucio=true;requestAnimationFrame(paso)}else if(!q)corre=false};
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;activa()},{threshold:.02}).observe(caja);document.addEventListener('visibilitychange',activa);
 let tr;new ResizeObserver(()=>{clearTimeout(tr);tr=setTimeout(()=>{Object.assign(V,vista());S.medir();sucio=true;S.pinta();etiquetas()},60)}).observe(caja);
 S.R.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();caja.classList.remove('lista');mandos.hidden=true;L.forEach(q=>q.e.remove());corre=false});
 nubeG.visible=true;solG.visible=false;S.pinta();etiquetas();caja.classList.add('lista');mandos.hidden=false;activa();window.E3={S,V,pon,uni,estado:()=>({modo,vel,parado,corre,ang:V.ang})};
}
if(puede()){const ya=()=>('requestIdleCallback'in window?requestIdleCallback(()=>arranca().catch(e=>console.warn('3D',e)),{timeout:1200}):setTimeout(()=>arranca().catch(()=>{}),300));document.readyState==='complete'?ya():addEventListener('load',ya)}
