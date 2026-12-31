/* Las secciones especiales: vestidor con espejo, looks de la pasarela, camisetas flotando y la compra rapida que usan todas. */
window.EFECTOS=(()=>{
'use strict';
const T=window.TIENDA,{C,P,$,$$,eur,red,esc,ico}=T;
const quieto=matchMedia('(prefers-reduced-motion: reduce)').matches;
const enLista=(p,c)=>p.c.filter(x=>!T.agotado(p,x.id)||x===c);
const puntos=(p,c,max)=>{const l=enLista(p,c),v=l.slice(0,max);if(c&&!v.includes(c))v[v.length-1]=c;return v.map(x=>`<button type="button" class="pt${x.h[1]?' dos':''}${x===c?' on':''}" style="--a:${x.h[0]};--b:${x.h[1]||x.h[0]}" data-c="${x.id}" aria-label="${esc(x.n)}" aria-pressed="${x===c}" title="${esc(x.n)}"></button>`).join('')+(l.length>max?`<span class="mas">+${l.length-max}</span>`:'')};

/* ---------- compra rapida: color, talla, la espalda y a la cesta ---------- */
const opRap=p=>T.conLogo(p)[0];
const precioRap=(p,t,t2)=>p.est?p.est:T.valeDos(p,opRap(p),t,t2);
const quePone=p=>p.est?`Delante: pequeño, ${T.TAM[0].d}`:opRap(p).n;
const rapida=(s,color)=>{
 const p=P[s],sit=p.est?['del']:opRap(p).z;let logo=null,c=p.c.find(x=>x.id===color)||T.inicial(p),t=p.t.tallas.length===1?p.t.tallas[0]:null,t2=null,toca=false,det=false;
 const atras=p.x.find(v=>v.t==='espalda');
 T.abrir(p.n,`<div class="rap"><div><figure class="rap-f" id="rF"></figure>${atras?`<div class="ch rap-v" id="rV"><button type="button" data-v="0">Delante</button><button type="button" data-v="1">Detrás</button></div>`:''}</div>
 <div><p class="rap-r">${esc(p.ref)}</p><p class="rap-p" id="rP"></p><p class="rap-t">Color: <span id="rC"></span></p><div class="puntos" id="rD"></div>
 ${p.t.tallas.length>1?`<p class="rap-t">${p.dos?p.dos[0][0]:'Talla'}</p><div class="tallas" id="rT"></div>${p.dos?`<p class="rap-t">${p.dos[1][0]}</p><div class="tallas" id="rT2"></div>`:''}`:''}<p class="nota" id="rN"></p>
 <div id="rS"></div>
 <button type="button" class="btn rojo full" id="rA">Añadir a la cesta</button><p class="aviso mal" id="rE" role="alert" hidden></p><p style="margin-top:12px"><a class="enlace" id="rL">Ver la ficha completa y más opciones de logo</a></p></div></div>`);
 // el logo se sube aqui mismo; quien no lo tenga a mano puede seguir y subirlo en la cesta
 const pintaLogo=()=>{$('#rS').innerHTML=T.cuadroLogo({g:logo,z:sit[0],b:logo?esc(logo.n):'Sube tu logo',s:logo?'Lo recibimos con tu pedido.':'PNG, JPG, SVG o PDF. Si no lo tienes a mano, puedes subirlo luego en la cesta.'})};
 pintaLogo();
 $('#rS').addEventListener('change',async e=>{const f=e.target.files&&e.target.files[0],x=$('#rE');if(!f)return;try{const g=await T.logoDe(f);if(!x.isConnected)return;logo=g;x.hidden=true;pintaLogo();$('#rS input').focus({preventScroll:true})}catch(m){x.textContent=m.message;x.hidden=false}});
 $('#rL').addEventListener('click',()=>T.traer(s,logo));
 const pintar=()=>{
  const u=precioRap(p,t,t2);$('#rP').innerHTML=`${!t&&!t2&&!p.est&&typeof opRap(p).p!=='number'?'<small>Desde</small> ':''}${eur(u)} <small>con ${p.est?'un logo pequeño delante':esc(opRap(p).n[0].toLowerCase()+opRap(p).n.slice(1))}</small>`;
  $('#rF').innerHTML=det?`<img src="${atras.f}" alt="${esc(p.n)} por detrás"><figcaption>La foto de la espalda está en otro color</figcaption>`:`<img src="${T.foto(p,c)}" alt="${esc(p.n)} en ${esc(c.n.toLowerCase())}">`;
  if(atras)$$('#rV button').forEach((b,k)=>{b.classList.toggle('on',!!k===det);b.setAttribute('aria-pressed',!!k===det)});
  $('#rC').textContent=c.n;$('#rD').innerHTML=puntos(p,c,40);
  const fila=(el,k,v,otra)=>{if(el)el.innerHTML=p.t.tallas.filter(x=>T.estado(p,c.id,x,otra)!=='no').map(x=>{const e=T.estado(p,c.id,x,otra);return`<button type="button" data-${k}="${esc(x)}" class="${x===v?'on ':''}${e==='ag'?'ag':''}"${e==='ag'?' disabled':''} aria-pressed="${x===v}">${esc(x)}</button>`}).join('')};
  fila($('#rT'),'t',t);fila($('#rT2'),'t2',t2,1);
  $('#rN').textContent=(p.cuando||{})[c.id]&&(p.ago||{})[c.id]?p.cuando[c.id]+'.':'';
  $('#rL').href=`#/p/${s}/${c.id}`;$('#rE').hidden=true};
 $('#ventana .rap').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.v){det=b.dataset.v==='1';pintar()}else if(b.dataset.c){c=p.c.find(x=>x.id===b.dataset.c);det=false;if(t&&['no','ag'].includes(T.estado(p,c.id,t))&&p.t.tallas.length>1)t=null;if(t2&&['no','ag'].includes(T.estado(p,c.id,t2,1)))t2=null;pintar()}else if(b.dataset.t){t=b.dataset.t;if(p.dos&&!toca)t2=T.estado(p,c.id,t,1)==='ok'?t:null;pintar()}else if(b.dataset.t2){t2=b.dataset.t2;toca=true;pintar()}
  else if(b.id==='rA'){if(!t||(p.dos&&!t2)){const x=$('#rE');x.textContent=p.dos?'Elige la talla de la chaqueta y la del pantalón.':'Elige una talla.';x.hidden=false;return}
   const per=[quePone(p)],ta=p.t.tallas.length===1?'':T.dosTallas(p,t,t2);T.anadir({clave:[s,c.id,ta,per.join('+'),T.huella(logo)].join('|'),s,sit:sit.map(x=>T.SITIO[x][1]),ref:p.ref,n:p.n,color:c.n,talla:ta,per,logo:logo?logo.n:'',logos:null,orig:logo?[{n:logo.n,src:logo.src,z:''}]:[],precio:red(precioRap(p,t,t2)),cant:1,img:T.foto(p,c,1),prov:!!p.prov});$('#ventana').close()}});
 pintar();
};

/* ---------- vestidor: el chico o la chica en el espejo con la prenda que se toca ---------- */
const V=C.vest;
const vestidor=(sec,{s,quien='o',pasa}={})=>{
 const L=C.percha.filter(x=>V.o.includes(x)||V.a.includes(x));let gusta=quien,k=L.includes(s)?s:L[0],q;const quienVa=()=>{q=V[gusta].includes(k)?gusta:gusta==='o'?'a':'o'};quienVa();
 const b=V.caja,pc=v=>(v*100).toFixed(3)+'%';
 sec.innerHTML=`<div class="vest"><div class="ves-sala"><div class="ves-in"><img class="ves-fondo" src="im/prob/sala.webp" alt="" width="1152" height="1248"><div class="ves-cr" style="left:${pc(b.x)};top:${pc(b.y)};width:${pc(b.w)};height:${pc(b.h)}"><img alt=""><img alt=""><i></i></div></div></div>
 <div class="ves-pan"><div class="pasos-p" id="vQ"><button type="button" data-q="o">Chico</button><button type="button" data-q="a">Chica</button></div>
 <div class="ves-l" id="vL">${L.map(x=>`<button type="button" data-s="${x}" aria-label="${esc(P[x].n)}" title="${esc(P[x].n)}"><img src="im/percha/${x}__${C.ini[x]}.webp" alt="" loading="lazy"></button>`).join('')}</div>
 <div class="ves-i" id="vI" aria-live="polite"></div></div></div>`;
 const im=$$('.ves-cr img',sec);let act=0,turno=0;
 const poner=async()=>{const n=++turno,src=`im/prob/${q}-${k}.webp`;try{await T.cargar(src)}catch(e){return}if(n!==turno||!sec.isConnected)return;act=1-act;im[act].src=src;im[act].alt=`${q==='o'?'Chico':'Chica'} con ${P[k].n.toLowerCase()} frente al espejo`;im[act].classList.add('on');im[1-act].classList.remove('on')};
 const pintar=()=>{const p=P[k],c=p.c.find(x=>x.id===C.ini[k]);
  $$('#vQ button',sec).forEach(x=>{const on=x.dataset.q===q;x.classList.toggle('on',on);x.setAttribute('aria-pressed',on);x.disabled=!V[x.dataset.q].includes(k)});
  $$('#vL button',sec).forEach(x=>{const on=x.dataset.s===k;x.classList.toggle('on',on);x.setAttribute('aria-pressed',on)});
  $('#vI',sec).innerHTML=`${T.sello(p)}<h3>${esc(p.n)}</h3><p>${esc(p.desc)}</p><p class="ves-p">${T.varia(p)?'<small>Desde</small> ':''}${eur(T.desde(p))} <small>con tu logo</small></p><p class="nota">En el espejo, en ${esc(c.n.toLowerCase())}. ${p.c.length>1?`Hay ${p.c.length} colores.`:''}</p><div class="bts"><button type="button" class="btn rojo" data-rap="${k}" data-col="${c.id}">Elegir talla</button><a class="btn borde" href="#/p/${k}/${c.id}">Ver la prenda</a></div>`;
  poner()};
 sec.addEventListener('click',e=>{const x=e.target.closest('[data-q]'),y=e.target.closest('[data-s]');if(x&&sec.contains(x)){q=gusta=x.dataset.q;pintar()}else if(y){k=y.dataset.s;quienVa();pintar();if(pasa)pasa(k)}});
 pintar();
};

/* ---------- pasarela: looks completos con un punto en cada prenda ---------- */
const LOOKS=C.looks;
const NOTA='Los modelos están hechos con IA para que te hagas una idea. El color exacto es el de la foto de cada prenda.';
const pasarela=sec=>{
 sec.innerHTML=`<div class="pasa" tabindex="0" role="group" aria-label="Looks completos">${LOOKS.map(l=>`<article class="pas"><div class="pas-f"><img src="im/pas/${l.f}.webp" alt="${esc(l.a)}" loading="lazy" width="529" height="1100">${l.p.map(([s,c,x,y],i)=>`<button type="button" class="pas-p" style="left:${x}%;top:${y}%" data-rap="${s}" data-col="${c}" aria-label="Comprar ${esc(P[s].n.toLowerCase())}">${i+1}</button>`).join('')}</div>
 <ol>${l.p.map(([s,c],i)=>`<li><button type="button" data-rap="${s}" data-col="${c}"><b>${i+1}</b><span>${esc(P[s].n)}<small>${T.varia(P[s])?'Desde ':''}${eur(T.desde(P[s]))}</small></span></button></li>`).join('')}</ol></article>`).join('')}</div><div class="pas-c"><div class="pc-ctl"><button type="button" data-m="-1" aria-label="Looks anteriores">${ico('izq')}</button><button type="button" data-m="1" aria-label="Más looks">${ico('der')}</button></div><p class="nota">${NOTA}</p></div>`;
 const t=$('.pasa',sec),b=$$('[data-m]',sec),mira=()=>{b[0].disabled=t.scrollLeft<4;b[1].disabled=t.scrollLeft>t.scrollWidth-t.clientWidth-4};
 b.forEach(x=>x.addEventListener('click',()=>t.scrollBy({left:+x.dataset.m*t.firstElementChild.offsetWidth*2,behavior:quieto?'auto':'smooth'})));t.addEventListener('scroll',mira,{passive:true});mira();
};

/* ---------- colores: camisetas flotando ---------- */
const K=C.camiseta;
const SITIO=[[9,24,.44,-7],[22,64,.5,5],[27.5,19,.4,6],[72.5,20,.42,-6],[78,62,.5,-5],[91,23,.44,8],[7.5,75,.36,4],[92.5,74,.36,-4]];
const PRIM=['RD','NY','WH','GM','MO','YW','BK','AZ','LM','OR','FU','PB'];
const colores=sec=>{
 const l=PRIM.map(i=>K.c.find(c=>c.id===i)).filter(Boolean);let c=l[0],t='M',fl=l.slice(1,1+SITIO.length);
 sec.innerHTML=`<div class="flo" id="flo"><button type="button" class="flo-c" id="floC" aria-label="Diseñar esta camiseta"><img alt=""></button>${fl.map((x,i)=>{const[a,b,z,g]=SITIO[i];return`<button type="button" class="flo-t" data-i="${i}" style="left:${a}%;top:${b}%;--z:${z};--g:${g}deg;--d:${-(i*1.37)%6}s;--s:${5.5+i%4*.8}s"><img alt=""></button>`}).join('')}</div>
 <div class="flo-p"><div class="et2"><b id="floN"></b><span>${K.c.length} colores</span></div><div class="sw" id="floS">${K.c.map(x=>`<button type="button" data-c="${x.id}" style="background:${x.h}" aria-label="${esc(x.n)}" title="${esc(x.n)}"></button>`).join('')}</div>
 <div class="flo-b"><div class="tallas" id="floT">${K.tallas.map(x=>`<button type="button" data-t="${x}">${x}</button>`).join('')}</div><a class="btn rojo" id="floA">Diseñarla</a></div><p class="nota">Desde ${eur(K.precio)} con una estampación de hasta 10\u00a0×\u00a010\u00a0cm.</p></div>`;
 let visto=false;
 const im=(e,x)=>{const i=e.querySelector('img'),s=`im/camiseta/${x.id}-f.webp`;if(visto&&i.getAttribute('src')!==s)i.src=s};
 const pintar=()=>{im($('#floC',sec),c);$('#floC img',sec).alt=`Camiseta en ${c.n.toLowerCase()}`;$$('.flo-t',sec).forEach((e,i)=>{im(e,fl[i]);e.setAttribute('aria-label',`Camiseta en ${fl[i].n.toLowerCase()}`)});
  $('#floN',sec).textContent=c.n;$$('#floS button',sec).forEach(b=>{const on=b.dataset.c===c.id;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});$$('#floT button',sec).forEach(b=>{const on=b.dataset.t===t;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});$('#floA',sec).href=`#/disena/${c.id}/${t}`};
 const elegir=x=>{if(x===c)return;const i=fl.indexOf(x);if(i>=0)fl[i]=c;c=x;const e=$('#floC',sec);if(!quieto){e.classList.remove('salta');void e.offsetWidth;e.classList.add('salta')}pintar()};
 sec.addEventListener('click',e=>{const a=e.target.closest('.flo-t'),b=e.target.closest('[data-c]'),d=e.target.closest('[data-t]');if(a)elegir(fl[+a.dataset.i]);else if(b)elegir(K.c.find(x=>x.id===b.dataset.c));else if(d){t=d.dataset.t;pintar()}else if(e.target.closest('.flo-c'))location.hash=`#/disena/${c.id}/${t}`});
 pintar();
 const ver=()=>{visto=true;pintar()};if('IntersectionObserver'in window){const o=new IntersectionObserver(x=>{if(x.some(y=>y.isIntersecting)){o.disconnect();ver()}},{rootMargin:'500px'});o.observe(sec)}else ver();
};

document.addEventListener('click',e=>{const b=e.target.closest('[data-rap]');if(b){e.preventDefault();rapida(b.dataset.rap,b.dataset.col)}});
return{rapida,vestidor,pasarela,colores};
})();
