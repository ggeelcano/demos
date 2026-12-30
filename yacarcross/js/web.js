// Común a todas las páginas: menú, cesta, aguja del logo y envío de formularios por WhatsApp
const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
export const TEL='34676484647',eur=n=>n.toLocaleString('es-ES',{minimumFractionDigits:n%1?2:0,maximumFractionDigits:2,useGrouping:'always'})+' €';
const K='yacar-cesta';let mem={};export const lee=()=>{try{return JSON.parse(localStorage.getItem(K))||{}}catch{return mem}};const graba=c=>{mem=c;try{localStorage.setItem(K,JSON.stringify(c))}catch{}pinta()};
const pinta=()=>{const n=Object.values(lee()).reduce((a,b)=>a+b,0);$$('.bolsa b').forEach(b=>b.textContent=n);$$('.bolsa').forEach(b=>b.setAttribute('aria-label',`Cesta, ${n} ${n===1?'artículo':'artículos'}`))};
export const pon=(id,n)=>{const c=lee();n>0?c[id]=Math.min(99,n):delete c[id];graba(c)};export const suma=id=>{pon(id,(lee()[id]||0)+1);const b=$('.bolsa');b?.classList.remove('salta');void b?.offsetWidth;b?.classList.add('salta')};export const vacia=()=>graba({});
let ta;export const avisa=t=>{const a=$('.avi');if(!a)return;a.textContent=t;a.classList.add('on');clearTimeout(ta);ta=setTimeout(()=>a.classList.remove('on'),2600)};
export const wa=t=>`https://wa.me/${TEL}?text=${encodeURIComponent(t)}`;
pinta();addEventListener('storage',pinta);addEventListener('pageshow',pinta);
// menú del móvil
const h=$('.ham'),nav=$('.nav');const cierra=()=>{nav?.classList.remove('ab');h?.setAttribute('aria-expanded','false')};h?.addEventListener('click',()=>{const a=nav.classList.toggle('ab');h.setAttribute('aria-expanded',a)});addEventListener('keydown',e=>{if(e.key==='Escape'&&nav?.classList.contains('ab')){cierra();h.focus()}});document.addEventListener('click',e=>{if(!e.target.closest('.cab'))cierra()});
// la aguja del logo es un cuentavueltas: sube con la velocidad del scroll y con el gas
const lg=$('.cab .logo');if(lg&&!matchMedia('(prefers-reduced-motion:reduce)').matches){let y=scrollY,v=0,a=0,va=0,t=0,id=0;const paso=n=>{const dt=Math.min(.04,(n-t)/1000||.016);t=n;const g=window.yacarGas||0;const obj=Math.max(Math.min(1,v/2600),g);v*=Math.exp(-dt*5);va+=((obj-a)*150-va*15)*dt;a+=va*dt;lg.style.setProperty('--ag',(a*92+(g>.5?Math.sin(n*.09)*2.2:0)).toFixed(2)+'deg');id=(Math.abs(va)>.002||a>.003||g>0||v>20)?requestAnimationFrame(paso):0};const ini=()=>{if(!id){t=performance.now();id=requestAnimationFrame(paso)}};let ts=performance.now();addEventListener('scroll',()=>{const n=performance.now(),d=Math.abs(scrollY-y);v=Math.max(v*.7,Math.min(6000,d/Math.max(8,n-ts)*1000));y=scrollY;ts=n;ini()},{passive:true});addEventListener('yacar-gas',ini)}
// añadir a la cesta desde cualquier página
document.addEventListener('click',e=>{const b=e.target.closest('[data-anade]');if(!b)return;suma(b.dataset.anade);avisa(b.dataset.nombre+(b.dataset.sin?' añadida a tu lista':' en la cesta'))});
// formularios: preparan el mensaje de WhatsApp con lo escrito, nada se guarda ni se envía solo
$$('form[data-wa]').forEach(f=>{const q=new URLSearchParams(location.search);for(const [k,v] of q)if(f.elements[k])f.elements[k].value=v;f.addEventListener('submit',e=>{e.preventDefault();const L=[f.dataset.wa];for(const c of f.elements)if(c.name&&c.value.trim())L.push(`${c.dataset.et||c.name}: ${c.value.trim()}`);window.open(wa(L.join('\n')),'_blank','noopener')})});
// si hay algo encima de la cabecera, lo que va fijo sube su parte de abajo lo que falte para verse entero
const fj=$$('.fijo,.vis');if(fj.length){const c=$('.cab');const f=()=>{for(const e of fj){const d=Math.max(0,Math.round(e.getBoundingClientRect().top-c.offsetHeight));if(e.falta!==d){e.falta=d;e.style.setProperty('--falta',d+'px')}}};addEventListener('scroll',f,{passive:true});addEventListener('resize',f);addEventListener('load',f);f()}
// movimiento ligado al scroll: las filas de coches se cruzan y la foto grande va más despacio que la página
const mov=[...$$('[data-desliza]').map(e=>({e,s:+e.dataset.desliza})),...$$('.gran img').map(e=>({e,g:1}))];
if(mov.length&&!matchMedia('(prefers-reduced-motion:reduce)').matches){let id=0;
 const pasa=()=>{let sigue=false;const H=innerHeight;for(const m of mov){const c=m.e.parentElement.getBoundingClientRect();if(c.bottom<-200||c.top>H+200)continue;const t=Math.max(0,Math.min(1,(H-c.top)/(H+c.height)));const ob=m.g?(t-.5)*-.11*c.height:(m.s>0?-t:t-1)*Math.max(0,m.e.scrollWidth-innerWidth);m.v=m.v===undefined?ob:m.v+(ob-m.v)*.14;if(Math.abs(ob-m.v)>.3)sigue=true;m.e.style.setProperty(m.g?'--y':'--x',m.v.toFixed(1)+'px')}id=sigue?requestAnimationFrame(pasa):0};
 const ini=()=>{id||=requestAnimationFrame(pasa)};addEventListener('scroll',ini,{passive:true});addEventListener('resize',ini);ini()}
