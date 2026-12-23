/* Contenido que se cambia desde el panel: vídeos y fotos de presentación, y novedades.
   En la muestra se guarda en el navegador (localStorage para los textos, IndexedDB para los archivos). */
(() => {
const {$,$$,RZ,esc}=INO;const K='inosol-contenido',KA='inosol-contenido-anterior';
const copia=o=>JSON.parse(JSON.stringify(o));
const base=()=>copia(window.CONTENIDO);
const lee=k=>{try{const c=JSON.parse(localStorage.getItem(k));return c&&c.p1&&c.p2&&c.mq&&Array.isArray(c.nov)?c:null}catch{return null}};
/* archivos subidos */
let bd;const abreBD=()=>bd||(bd=new Promise((ok,mal)=>{const r=indexedDB.open('inosol',1);r.onupgradeneeded=()=>r.result.createObjectStore('medios',{keyPath:'id'});r.onsuccess=()=>ok(r.result);r.onerror=()=>mal(r.error)}));
const tx=async(modo,f)=>{const d=await abreBD();return new Promise((ok,mal)=>{const t=d.transaction('medios',modo),r=f(t.objectStore('medios'));t.oncomplete=()=>ok(r?.result);t.onerror=()=>mal(t.error);t.onabort=()=>mal(t.error)})};
const memoria=new Map(),urls=new Map();
const medio=async id=>memoria.get(id)||await tx('readonly',s=>s.get(id));
const guarda=async m=>{memoria.set(m.id,m);await tx('readwrite',s=>s.put(m))};
const borra=id=>{memoria.delete(id);return tx('readwrite',s=>s.delete(id))};
const todos=()=>tx('readonly',s=>s.getAll());
const url=(id,b,k='')=>{const c=id+k;if(!urls.has(c))urls.set(c,URL.createObjectURL(b));return urls.get(c)};
/* a qué archivo apunta cada medio: v vídeo de la casa, f foto de la casa, sv y sf lo que sube el cliente */
const resuelve=async(m,peq)=>{if(m.t==='v')return{v:`${RZ}video/${m.s}${peq?'-m':''}.mp4`,p:`${RZ}video/${m.s}.webp`};if(m.t==='f')return{f:RZ+m.s};const a=await medio(m.s);if(!a)throw new Error('ya no está el archivo');return m.t==='sv'?{v:url(m.s,a.blob),p:a.poster?url(m.s,a.poster,'p'):''}:{f:url(m.s,a.blob)}};
const quieto=matchMedia('(prefers-reduced-motion:reduce)').matches;let parado=quieto;
const pinta=async(el,it)=>{const peq=innerWidth<760||navigator.connection?.saveData;const pos=`object-position:${it.x??50}% ${it.y??50}%`;let r;try{r=await resuelve(it.m,peq)}catch{r={f:RZ+'img/web/foto-radial.webp'}}
 if(r.f){el.innerHTML=`<img src="${r.f}" alt="" style="${pos}">`;return}
 const v=document.createElement('video');Object.assign(v,{muted:true,loop:true,playsInline:true,preload:'none'});v.setAttribute('muted','');v.setAttribute('playsinline','');v.setAttribute('aria-hidden','true');v.tabIndex=-1;if(r.p)v.poster=r.p;v.style.cssText=pos;v.src=r.v;el.replaceChildren(v);ojo.observe(v)};
const visibles=new Set();const mueve=v=>{if(!parado&&visibles.has(v)&&!document.hidden)v.play().catch(()=>{});else v.pause()};
const ojo=new IntersectionObserver(es=>es.forEach(e=>{e.isIntersecting?visibles.add(e.target):visibles.delete(e.target);mueve(e.target)}),{threshold:.05});
document.addEventListener('visibilitychange',()=>visibles.forEach(mueve));
const para=si=>{parado=si;$$('.medio video,.nov video').forEach(mueve)};
const hoy=()=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
const vigentes=c=>c.nov.filter(n=>(!n.hasta||n.hasta>=hoy())&&(!n.desde||n.desde<=hoy()));
const enlace=u=>/^(https?:|tel:|mailto:|#)/.test(u||'')?u:RZ+(u||'index.html');
INO.cont={K,KA,base,lee:()=>lee(K)||base(),publicado:()=>!!lee(K),anterior:()=>lee(KA),
 publica(c){const a=localStorage.getItem(K);if(a)localStorage.setItem(KA,a);else localStorage.setItem(KA,JSON.stringify(base()));localStorage.setItem(K,JSON.stringify(c))},
 restaura(){const a=localStorage.getItem(K);if(a)localStorage.setItem(KA,a);localStorage.removeItem(K)},
 resuelve,pinta,para,estaParado:()=>parado,quieto,guarda,borra,medio,todos,memoria,vigentes,enlace,ojo,copia};
})();
