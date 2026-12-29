/* El perchero de la portada: una barra en perspectiva con las prendas colgadas. La de delante, grande; se pasa arrastrando, con las flechas o con el teclado. */
window.PERCHERO=sec=>{
'use strict';
const T=window.TIENDA,L=T.C.percha.map(s=>T.P[s]),n=L.length,{esc,eur,ico}=T;
const hay=p=>p.c.filter(c=>!((p.ago||{})[c.id]==='*'));
let i=0;const col=L.map(p=>hay(p).find(c=>c.id===T.C.ini[p.s])||hay(p)[0]);
sec.innerHTML=`<div class="wrap"><div class="tit" style="margin-bottom:6px"><h2>El perchero</h2></div><div class="pc-esc" id="pcE" tabindex="0" role="group" aria-label="Perchero con ${n} prendas. Usa las flechas para pasar de una a otra."><div class="pc-barra" id="pcB"></div>${L.map((p,k)=>`<div class="pc-pr" data-k="${k}"><img alt="" draggable="false"></div>`).join('')}</div>
<div class="pc-info" id="pcI" aria-live="polite"></div></div>`;
const E=sec.querySelector('#pcE'),B=sec.querySelector('#pcB'),I=sec.querySelector('#pcI'),pr=[...sec.querySelectorAll('.pc-pr')];
// distancia y tamano de cada puesto en la barra: 0 es la de delante
const DX=[0,.13,.182,.226,.265,.3,.333,.364,.393,.42,.446,.47],ES=[1,.79,.72,.665,.62,.58,.545,.515,.487,.46,.436,.415],PEND=.13;
const src=k=>`im/percha/${L[k].s}__${col[k].id}.webp`;
const poner=k=>{const im=pr[k].firstElementChild;if(im.getAttribute('src')!==src(k))im.src=src(k)};
const colocar=()=>{
 const W=E.clientWidth,H=E.clientHeight,movil=W<760;
 const hx=W*(movil?.36:.215),hy=movil?34:44,h=H-hy-(movil?6:10);
 pr.forEach((el,k)=>{let q=((k-i)%n+n)%n,x,y,s,ry=0,op=1;
  if(q===n-1&&el.dataset.sale){x=hx-W*.42;y=hy-W*.42*PEND;s=1.08;op=0}
  else{const m=Math.min(q,DX.length-1),d=DX[m]*W*(movil?1.75:1.12);x=hx+d;y=hy+d*PEND*.62;s=ES[m];ry=q?54:0;if(q>=DX.length||x>(movil?W*1.05:W-440))op=0}
  el.style.height=h+'px';
  el.style.transform=`translate(${x}px,${y}px) translateX(-50%) scale(${s}) perspective(1000px) rotateY(${ry}deg)`;
  el.style.opacity=op;el.style.zIndex=30-q;el.classList.toggle('del',q===0);
  if(q<DX.length)poner(k)});
 const x0=hx-W*(movil?.42:.24),pend=PEND*.62,largo=(movil?W*1.1:Math.min(W*.93,W-392)-x0);
 // la barra pasa por dentro de los ganchos
 B.style.width=largo+'px';B.style.transform=`translate(${x0}px,${hy-(hx-x0)*pend+h*.022}px) rotate(${Math.atan(pend)}rad)`;
};
const datos=()=>{const p=L[i],c=col[i];
 I.innerHTML=`${T.sello(p)}<h3>${esc(p.n)}</h3><p>${esc(p.desc)}</p><p class="p">${T.varia(p)?'<small>Desde</small> ':''}${eur(T.desde(p))} <small>con tu logo</small></p><div class="puntos">${hay(p).slice(0,12).map(x=>`<button type="button" class="pt${x.h[1]?' dos':''}${x===c?' on':''}" style="--a:${x.h[0]};--b:${x.h[1]||x.h[0]}" data-c="${x.id}" aria-label="${esc(x.n)}" title="${esc(x.n)}"></button>`).join('')}${hay(p).length>12?`<span class="mas">+${hay(p).length-12}</span>`:''}</div><div class="bts"><button type="button" class="btn rojo" data-rap="${p.s}" data-col="${c.id}">Elegir talla</button><a class="btn borde" href="#/probador/${p.s}">Verla puesta</a></div><div class="pc-ctl"><button type="button" data-d="-1" aria-label="Prenda anterior">${ico('izq')}</button><button type="button" data-d="1" aria-label="Prenda siguiente">${ico('der')}</button><span>${i+1} de ${n}</span></div>`};
const mover=(d,foco)=>{pr.forEach(e=>delete e.dataset.sale);const antes=i;i=((i+d)%n+n)%n;if(d>0)pr[antes].dataset.sale=1;colocar();datos();if(foco){const b=I.querySelector(`[data-d="${d}"]`);if(b)b.focus({preventScroll:true})}};
I.addEventListener('click',e=>{const d=e.target.closest('[data-d]'),c=e.target.closest('[data-c]');if(d)mover(+d.dataset.d,1);else if(c){col[i]=L[i].c.find(x=>x.id===c.dataset.c);poner(i);datos();const b=I.querySelector(`[data-c="${c.dataset.c}"]`);if(b)b.focus({preventScroll:true})}});
E.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){e.preventDefault();mover(1)}else if(e.key==='ArrowLeft'){e.preventDefault();mover(-1)}else if(e.key==='Enter')window.EFECTOS.rapida(L[i].s,col[i].id)});
let x0=null,mv=false;
E.addEventListener('pointerdown',e=>{if(e.button)return;x0=e.clientX;mv=false;E.classList.add('arr')});
addEventListener('pointermove',e=>{if(x0==null||!E.isConnected)return;const d=e.clientX-x0;if(Math.abs(d)>46){mv=true;x0=e.clientX;mover(d<0?1:-1)}});
const suelta=()=>{x0=null;E.classList.remove('arr')};addEventListener('pointerup',suelta);addEventListener('pointercancel',suelta);
E.addEventListener('click',e=>{if(mv){mv=false;return}if(e.target.closest('.pc-pr.del'))window.EFECTOS.rapida(L[i].s,col[i].id)});
if(window.ResizeObserver)new ResizeObserver(()=>{if(E.isConnected)colocar()}).observe(E);
colocar();datos();
setTimeout(()=>{if(E.isConnected)pr.forEach((e,k)=>poner(k))},1500);
};
