import {P} from './datos.js';export {P};
export const $=(s,d=document)=>d.querySelector(s),$$=(s,d=document)=>[...d.querySelectorAll(s)];
export const eu=n=>n.toLocaleString('es-ES',{minimumFractionDigits:n%1?2:0,maximumFractionDigits:2})+' €';
export const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
export const sin=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
export const pre=p=>p.a?`<span class="reb">${eu(p.p)}</span><s>${eu(p.a)}</s>`:eu(p.p);
export const tarj=p=>`<li><a href="producto.html?id=${p.id}"><span class="foto"><img src="img/p${p.id}-0.webp" alt="" loading="lazy" width="640" height="640">${p.k>1?`<img data-s="img/p${p.id}-1.webp" alt="" width="640" height="640">`:''}</span><strong>${esc(p.n)}</strong><span class="pr">${pre(p)}</span></a></li>`;
document.addEventListener('pointerover',e=>{const i=e.target.closest?.('.reja a')?.querySelector('img[data-s]');if(i){i.src=i.dataset.s;i.removeAttribute('data-s')}});
// días que faltan y si da tiempo
export const plazo=v=>{if(!v)return '';const d=Math.ceil((new Date(v+'T12:00')-Date.now())/864e5);if(d<1)return 'Esa fecha ya ha pasado.';if(d<21)return `Faltan ${d} ${d===1?'día':'días'}. Es menos de lo habitual: escríbenos por WhatsApp antes de encargarla.`;if(d<30)return `Faltan ${d} días. Llegamos, pero muy justos. Encárgala cuanto antes.`;return `Faltan ${d} días. Hay tiempo de sobra.`};
// ---- cesta
const K='ism-cesta';export let E=[];try{E=JSON.parse(localStorage.getItem(K))||[]}catch{}
const oye=[];export const alCambiar=f=>oye.push(f);export const total=()=>E.reduce((a,b)=>a+b.p*b.c,0);
export function guarda(){try{localStorage.setItem(K,JSON.stringify(E))}catch{}const n=E.reduce((a,b)=>a+b.c,0);$('.bolsa b').textContent=n;$('.bolsa').setAttribute('aria-label',`Ver cesta, ${n} ${n===1?'prenda':'prendas'}`);oye.forEach(f=>f())}
export function vacia(){E.length=0;guarda()}
export const pedido=()=>`Hola, quiero encargar:\n${E.map(o=>`- ${o.c} × ${o.n}${o.x?' ('+o.x+')':''}: ${eu(o.p*o.c)}`).join('\n')}\nTotal sin envío: ${eu(total())}`;
export const linea=(o,i)=>`<li><img src="${o.i}" alt=""><div><strong>${esc(o.n)}</strong><p>${esc(o.x)}</p><span class="can"><button type="button" data-m="${i}" aria-label="Quitar una de ${esc(o.n)}">−</button><b>${o.c}</b><button type="button" data-s="${i}" aria-label="Añadir otra de ${esc(o.n)}">+</button></span><button type="button" class="qui" data-q="${i}" aria-label="Quitar ${esc(o.n)}">Quitar</button></div><span>${eu(o.p*o.c)}</span></li>`;
const L=$('.lado');
export function mete(o){const y=E.find(e=>e.n===o.n&&e.x===o.x&&e.p===o.p);y?y.c++:E.push({...o,c:1});guarda();abre()}
function abre(){L.innerHTML=`<button class="x" aria-label="Cerrar">×</button><div class="tx"><h2 id="en">Tu cesta</h2>${E.length?`<ul class="lineas">${E.map(linea).join('')}</ul><p class="tot"><span>Total sin envío</span><span>${eu(total())}</span></p><a class="btn" href="cesta.html">Terminar el encargo</a><button class="btn2 sigue">Seguir mirando</button>`:'<p class="nada">Todavía no has añadido nada.</p><a class="btn" href="tienda.html">Ir a la tienda</a>'}</div>`;if(!L.open)L.showModal()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-m],[data-s],[data-q]');if(!b||b.tagName!=='BUTTON')return;const i=+(b.dataset.m??b.dataset.s??b.dataset.q);if(b.dataset.s)E[i].c++;else if(b.dataset.q||E[i].c<2)E.splice(i,1);else E[i].c--;guarda();if(L.open)abre()});
$('.bolsa').addEventListener('click',()=>{if(document.body.dataset.cesta)return scrollTo(0,0);abre()});L.addEventListener('click',e=>{if(e.target===L||e.target.closest('.x,.sigue'))L.close()});
const nv=$('#nav'),mb=$('.menu');mb.addEventListener('click',()=>mb.setAttribute('aria-expanded',nv.classList.toggle('ab')));nv.addEventListener('click',()=>{nv.classList.remove('ab');mb.setAttribute('aria-expanded',false)});
// al volver con el botón de atrás, la cesta se lee otra vez
addEventListener('pageshow',e=>{if(e.persisted){try{const n=JSON.parse(localStorage.getItem(K))||[];E.splice(0,E.length,...n)}catch{}guarda()}});guarda();
