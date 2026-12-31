/* Tienda de MS Diseño Textil: portada, tienda, fichas, cesta y pedido. Los datos salen de catalogo.js. */
window.TIENDA=(()=>{
'use strict';
const C=window.CAT,$=(s,c=document)=>c.querySelector(s),$$=(s,c=document)=>[...c.querySelectorAll(s)];
const cont=$('#contenido'),P=Object.fromEntries(C.prendas.map(p=>[p.s,p])),D=Object.fromEntries(C.deps.map(d=>[d.id,d]));
const red=n=>Math.round(n*100)/100;
const eur=n=>n.toLocaleString('es-ES',{minimumFractionDigits:2,maximumFractionDigits:2})+'\u00a0€';
const num=n=>n.toLocaleString('es-ES',{maximumFractionDigits:1});
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const llano=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const TEL='651 95 19 90',CORREO='info@msdisenotextil.es',INSTA='msdisenotextil.es',TIKTOK='.ms.marta.sainz';
const wa=t=>'https://wa.me/34651951990?text='+encodeURIComponent(t);
const linea=s=>s.split('-')[0];

const I={
 camion:'<path d="M2 6h12v10H2zM14 9.5h4l3.5 3.5v3H14z"/><circle cx="6.5" cy="17.5" r="1.9"/><circle cx="17.5" cy="17.5" r="1.9"/>',
 camiseta:'<path d="M8.5 4 4 6 2.2 10.4l3.2 1.2V20h13.2v-8.4l3.2-1.2L20 6l-4.5-2a3.5 3.5 0 0 1-7 0z"/>',
 capas:'<path d="m12 3.5 9 4.6-9 4.6-9-4.6zM3 12.2l9 4.6 9-4.6M3 16.2l9 4.6 9-4.6"/>',
 papel:'<path d="M6 3h8.5L19 7.5V21H6zM14 3v5h5M9 12.5h7M9 16.5h7"/>',
 lapiz:'<path d="m4 20 1-4.5L16.5 4 20 7.5 8.5 19zM14 6.5 17.5 10"/>',
 der:'<path d="m9 5 7 7-7 7"/>',izq:'<path d="m15 5-7 7 7 7"/>',abajo:'<path d="m6 9 6 6 6-6"/>',x:'<path d="M6 6l12 12M18 6 6 18"/>',
 movil:'<path d="M7 2.8h10v18.4H7zM10.5 18.3h3"/>',correo:'<path d="M3 5.5h18v13H3zM3.5 6l8.5 7 8.5-7"/>',foto:'<path d="M4 4h16v16H4z"/><circle cx="12" cy="12" r="3.8"/><path d="M16.6 7.4h.01"/>',tarjeta:'<path d="M2.5 5.5h19v13h-19zM2.5 10h19M6 15h4"/>',nota:'<path d="M13.5 3.5v11.3a3.7 3.7 0 1 1-3.7-3.7M13.5 3.5c.3 3 2.3 5 5.5 5.2"/>',sitio:'<path d="M12 21.5s7-6.6 7-11.7a7 7 0 0 0-14 0c0 5.1 7 11.7 7 11.7z"/><circle cx="12" cy="9.8" r="2.5"/>'};
const ico=n=>`<svg viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;

/* ---------- precios ---------- */
const TAM=[{n:'Pequeño',w:10,h:10},{n:'Mediano',w:15,h:15},{n:'Grande',w:25,h:30},{n:'Extra grande',w:30,h:35},{n:'Superior',w:35,h:40}].map(t=>({...t,d:`${t.w}\u00a0×\u00a0${t.h}\u00a0cm`}));
const SUP1=[0,4.9,7.9,10.9,13.9],SUP2=[4.5,5.9,8.9,11.9,14.9];
// Prenda con estampacion delante (a) y detras (b): siempre la combinacion mas barata. null = esa cara va lisa.
const estampar=(base,a,b)=>{
 if(a==null&&b==null)return{total:null,sa:0,sb:0};
 if(b==null)return{total:red(base+SUP1[a]),sa:SUP1[a],sb:0};
 if(a==null)return{total:red(base+SUP1[b]),sa:0,sb:SUP1[b]};
 const x=SUP1[a]+SUP2[b],y=SUP1[b]+SUP2[a];
 return x<=y?{total:red(base+x),sa:SUP1[a],sb:SUP2[b]}:{total:red(base+y),sa:SUP2[a],sb:SUP1[b]};
};
const grupo=(p,t)=>p.g?Object.keys(p.g).find(k=>p.g[k].includes(t)):null;
const vale=(p,o,t)=>typeof o.p==='number'?o.p:(t?o.p[grupo(p,t)]:Math.min(...Object.values(o.p)));
// prendas de dos piezas con una talla para cada una: manda la mas cara
const valeDos=(p,o,a,b)=>p.dos&&a&&b?Math.max(vale(p,o,a),vale(p,o,b)):vale(p,o,a||b);
const dosTallas=(p,a,b)=>p.dos&&a!==b?`${a} ${p.dos[0][1]} y ${b} ${p.dos[1][1]}`:a;
// el tamano mas grande que cabe en una talla: 5 cm libres a cada lado y 18 entre el cuello y el bajo
const cabe=(p,t)=>{const f=p.t.filas,i=p.t.tallas.indexOf(t),a=(f.Ancho||[])[i],l=(f.Largo||[])[i];let k=TAM.length-1;while(k>0&&((a&&TAM[k].w>a-10)||(l&&TAM[k].h>l-18)))k--;return k};
const junto=t=>esc(t).replace(/[^\s<>]+-[^\s<>]+/g,'<span class="nw">$&</span>');
const desde=p=>p.sinPrecio?0:p.est||Math.min(...p.op.map(o=>vale(p,o)));
// lo mismo, contando que lleve logo (hay prendas que tambien se venden lisas)
const conLogo=p=>p.op?p.op.filter(o=>!o.sin):[];
const desdeLogo=p=>p.est||Math.min(...conLogo(p).map(o=>vale(p,o)));
const varia=p=>!p.sinPrecio&&(!!p.est||p.op.length>1||typeof p.op[0].p!=='number');
// situacion de una talla en un color: ok, ag (agotada), no (no se fabrica) o con (a consultar)
const estado=(p,c,t,otra)=>{
 if(((p.no||{})[c]||[]).includes(t))return'no';
 if(p.soloNino&&grupo(p,t)==='nino'&&!p.soloNino.includes(c))return'no';
 const a=((otra?p.ago2:p.ago)||{})[c];if(a==='*'||(a||[]).includes(t))return'ag';
 return(p.consulta||[]).includes(t)?'con':'ok';
};
const agotado=(p,c)=>(p.ago||{})[c]==='*';

/* ---------- envio ---------- */
const rango=(a,b)=>Array.from({length:b-a+1},(_,k)=>String(a+k).padStart(5,'0'));
const ZONA=[['Rubí',['08191']],['Terrassa',rango(8221,8229)],['Sabadell',rango(8201,8208)],['Sant Cugat del Vallès',[...rango(8172,8174),'08190',...rango(8195,8198)]],['Sant Quirze del Vallès',['08192']],['Cerdanyola del Vallès',['08290','08193']],['Castellbisbal',['08755']],['Sant Andreu de la Barca',['08740']],['Barberà del Vallès',['08210']],['Badia del Vallès',['08214']]];
const ENVIO=5.5;
// Baleares, Canarias, Ceuta y Melilla: sin tarifa cerrada, se confirma aparte
const APARTE=/^(07|35|38|51|52)/;
const mirarCP=v=>{const cp=String(v).trim();if(!/^(0[1-9]|[1-4]\d|5[0-2])\d{3}$/.test(cp))return null;if(APARTE.test(cp))return{gratis:false,precio:null,aparte:true};const z=ZONA.find(z=>z[1].includes(cp));return z?{gratis:true,pueblo:z[0],precio:0}:{gratis:false,precio:ENVIO}};
const textoCP=r=>!r?'Escribe un código postal de cinco cifras.':r.aparte?'A Baleares, Canarias, Ceuta y Melilla también enviamos. El precio te lo confirmamos antes de que pagues.':r.gratis?`Tu envío es gratis: ${r.pueblo} está incluida.`:`El envío a tu zona cuesta ${eur(ENVIO)} por pedido.`;
const formCP=id=>`<form class="cp" data-cp><label class="sr" for="${id}">Código postal</label><input id="${id}" inputmode="numeric" maxlength="5" autocomplete="postal-code" placeholder="Código postal"><button class="btn borde">Consultar</button></form><p class="cpres" role="status" hidden></p>`;

/* ---------- cesta ---------- */
let cesta=[];let cpCesta='';
try{cesta=JSON.parse(localStorage.getItem('ms-cesta-'+C.v)||'[]');cpCesta=localStorage.getItem('ms-cp-29dic')||''}catch(e){cesta=[]}
const guardar=()=>{const pon=l=>localStorage.setItem('ms-cesta-'+C.v,JSON.stringify(l));
 try{pon(cesta)}catch(e){try{pon(cesta.map(l=>({...l,orig:undefined,caras:l.caras&&l.caras.map(c=>({...c,src:undefined}))})))}catch(e2){}}
 const n=cesta.reduce((a,l)=>a+l.cant,0);$('#cestaN').textContent=n;$('.cesta-ic').setAttribute('aria-label',`Cesta, ${n} ${n===1?'artículo':'artículos'}`)};
const suma=()=>red(cesta.reduce((a,l)=>a+l.precio*l.cant,0));
const anadir=l=>{const y=cesta.find(x=>x.clave===l.clave);if(y)y.cant=Math.min(999,y.cant+l.cant);else cesta.push(l);guardar();avisar('Añadido a la cesta','<a href="#/cesta">Ver la cesta</a>')};
let tAviso;const avisar=(t,mas='')=>{const e=$('#toast');e.innerHTML=`<span>${esc(t)}</span>${mas}`;e.hidden=false;clearTimeout(tAviso);tAviso=setTimeout(()=>{e.hidden=true},4200)};

/* ---------- piezas ---------- */
const punto=(c,on)=>`<span class="pt${c.h[1]?' dos':''}${on?' on':''}" style="--a:${c.h[0]};--b:${c.h[1]||c.h[0]}" title="${esc(c.n)}"></span>`;
const puntos=(p,n=9)=>`<div class="puntos mini" aria-label="${p.c.length} ${p.c.length===1?'color':'colores'}">${p.c.slice(0,p.c.length>n?n-1:n).map(c=>punto(c)).join('')}${p.c.length>n?`<span class="mas">+${p.c.length-n+1}</span>`:''}</div>`;
const sello=p=>`<span class="sello" data-linea="${linea(p.s)}"><b>${esc(p.ref)}</b><i></i>${p.linea&&/PREMIUM/.test(p.linea)?'<em>PREMIUM</em>':''}</span>`;
const foto=(p,c,s)=>`im/${p.dir}/${c.id}${s?'-s':''}.webp`;
const vistaDe=(p,t)=>p.x.find(v=>v.t===t);
// color con el que se ensena cada prenda en las tarjetas y en su ficha
const inicial=p=>p.c.find(c=>c.id===C.ini[p.s]&&!agotado(p,c.id))||p.c.find(c=>!agotado(p,c.id))||p.c[0];
const tarjeta=(p,fam)=>{const c=(fam&&p.c.find(x=>x.f===fam&&!agotado(p,x.id)))||inicial(p),m=(depAct==='infantil'&&vistaDe(p,'nino'))||vistaDe(p,'modelo');
 return`<article class="tar"><a class="ph" href="#/p/${p.s}${c!==inicial(p)?'/'+c.id:''}" tabindex="-1" aria-hidden="true"><img src="${foto(p,c)}" alt="" loading="lazy" width="900" height="1000">${m?`<img class="dos" src="${m.f}" alt="" loading="lazy">`:''}</a><p class="ref">${esc(p.ref)}</p><h3><a href="#/p/${p.s}${c!==inicial(p)?'/'+c.id:''}">${junto(p.n)}</a></h3><p class="pr">${p.sinPrecio?'Precio a consultar':`${varia(p)?'<small>Desde</small> ':''}${eur(desde(p))}`}</p>${puntos(p)}</article>`};
const tarjetaDis=()=>`<article class="tar"><a class="ph" href="#/disena" tabindex="-1" aria-hidden="true"><img src="im/camiseta/BK-f.webp" alt="" loading="lazy" width="760" height="900"></a><p class="ref">CAMISETA DTF</p><h3><a href="#/disena">Camiseta que diseñas tú</a></h3><p class="pr"><small>Desde</small> ${eur(C.camiseta.precio)}</p><div class="puntos mini">${C.camiseta.c.filter((_,k)=>k%7===0).slice(0,8).map(c=>`<span class="pt" style="--a:${c.h}"></span>`).join('')}<span class="mas">+${C.camiseta.c.length-8}</span></div></article>`;
const CLAIMS=[['camion','Envío a toda España','Península, 5,50 € por pedido'],['camiseta','Sin pedido mínimo','Desde una sola unidad'],['capas','Personalización DTF','Logos, diseños y nombres'],['papel','Presupuesto a medida','Para empresas, clubes y eventos']];
// PLAZO: lo que dijo Marta el 30-dic (de 3 a 5 dias laborables)
const PLAZO='de 3 a 5 días laborables';
const COMO=[['camiseta','Elige la prenda','Color, talla y dónde va el logo. El precio sale al momento.'],['lapiz','Sube tu logo','En la misma prenda o en la cesta. Si no lo tienes a mano, nos lo mandas después por WhatsApp.'],['tarjeta','Paga con tarjeta','En la web, al finalizar el pedido. Si lo prefieres, haz el pedido por WhatsApp.'],['camion','Te lo enviamos',`Lo preparamos ${PLAZO}. Si son muchas prendas, te confirmamos la fecha.`]];
const comoSePide=()=>`<ol class="como">${COMO.map(([i,t,d],k)=>`<li>${ico(i)}<div><b>${k+1}. ${t}</b><span>${d}</span></div></li>`).join('')}</ol>`;
const miga=l=>`<nav class="miga" aria-label="Estás en"><a href="#/">Inicio</a> / ${l.map(([t,h])=>h?`<a href="${h}">${esc(t)}</a>`:esc(t)).join(' / ')}</nav>`;
const leer=f=>new Promise((ok,ko)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=ko;r.readAsDataURL(f)});
const ARCH='.png,.jpg,.jpeg,.webp,.svg,.pdf,.ai,.eps';
const logoDe=async f=>{if(f.size>20*1048576)throw Error('El archivo pesa más de 20 MB. Mándanoslo por WhatsApp o por correo.');return{n:f.name,src:await leer(f),img:/^image\//.test(f.type)}};
const cuadroLogo=({g,b,s,z='',mas='',que=''})=>`<div class="subir">${g&&g.img?`<img src="${g.src}" alt="">`:''}<div class="lb"><b>${b}</b><span>${s}</span>${mas}</div><label>${g?'Cambiar':'Elegir archivo'}<input type="file" data-z="${z}" aria-label="${g?'Cambiar':'Elegir archivo'}${que}" accept="${ARCH}"></label></div>`;
// dos fotos del movil pueden llamarse igual: el peso las distingue
const huella=g=>g?g.n+'~'+g.src.length:'';
let traido=null;const traer=(s,g)=>{traido=g?{s,g}:null};
const cargar=src=>new Promise((ok,ko)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=ko;i.src=src});
const cant=(v,id='')=>`<div class="cant"${id?` data-l="${id}"`:''}><button type="button" data-m="-1" aria-label="Quitar uno">−</button><input type="number" min="1" max="999" value="${v}" aria-label="Cantidad"><button type="button" data-m="1" aria-label="Añadir uno">+</button></div>`;
const ponCant=(el,fn)=>{const i=$('input',el);const pon=v=>{v=Math.max(1,Math.min(999,Math.round(+v)||1));i.value=v;fn(v)};el.addEventListener('click',e=>{const b=e.target.closest('[data-m]');if(b)pon(+i.value+ +b.dataset.m)});i.addEventListener('change',()=>pon(i.value))};

/* ---------- ventana ---------- */
const vent=$('#ventana');
const abrir=(t,h)=>{if(vent.open)vent.close();vent.innerHTML=`<button type="button" class="x" aria-label="Cerrar">${ico('x')}</button><h2>${esc(t)}</h2>${h}`;vent.showModal();vent.scrollTop=0};
vent.addEventListener('click',e=>{if(e.target===vent||e.target.closest('.x'))vent.close()});
const verZona=()=>abrir('Envío gratis cerca de Rubí',`<p>En estas localidades el envío es gratis, sin compra mínima:</p><ul class="pobl">${ZONA.map(z=>`<li>${z[0]}</li>`).join('')}</ul>${formCP('cpv')}<p class="nota" style="margin-top:12px">En el resto de la península el envío cuesta ${eur(ENVIO)} por pedido. A Baleares, Canarias, Ceuta y Melilla, pregúntanos.</p>`);
const tablaTallas=(p,on,on2)=>`<div class="tb-c"><table class="tb"><thead><tr><th>Talla</th>${p.t.tallas.map(t=>`<th>${esc(t)}</th>`).join('')}</tr></thead><tbody>${Object.entries(p.t.filas).map(([k,v])=>`<tr><th>${esc(k)}</th>${v.map((x,i)=>`<td${p.t.tallas[i]===(on2&&/pantal/i.test(k)?on2:on)?' class="on"':''}>${x==null?'Por medir':typeof x==='number'?num(x):esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="nota" style="margin-top:9px">${/litros/.test(Object.keys(p.t.filas).join())?'Medidas en centímetros.':'Medidas de la prenda en centímetros, tomadas en plano. Lo más fácil es compararlas con una prenda que te quede bien.'}</p>`;

/* ---------- portada ---------- */
const TRAB=[['17','Camiseta de cumpleaños con dibujo a todo color','pa'],['05','Camisetas para un centro de entrenamiento','de'],['04','Polos para una empresa de asistencia','em'],['14','Camisetas con número y texto en la espalda','pa'],['02','Ropa de trabajo con el logo del taller','em'],['10','Camiseta de un club, estampada entera','de'],['09','Sudaderas para una empresa de trabajos en altura','em'],['07','Camisetas para el equipo de una óptica','em'],['11','Americana y camiseta para un centro de estética','em'],['15','Camisetas para una campaña solidaria','pa'],['12','Ropa deportiva de varios colores','de'],['06','Polo con el logo en el pecho','em']];
const TCAT=[['','Todos'],['em','Empresas'],['de','Deporte'],['pa','Particulares y entidades']];
const portada=()=>{
 cont.innerHTML=`
 <section class="hero"><picture><source media="(max-width:960px)" srcset="im/web/portada-m.webp"><img class="foto" src="im/web/portada.webp" alt="Cinco personas con ropa de trabajo, sanitaria, de cocina y deportiva" fetchpriority="high"></picture>
  <div class="wrap"><div class="hero-txt"><h1><span>Viste tu marca.</span><span class="r">Diseña tu estilo.</span></h1>
   <svg class="trazo" viewBox="0 0 330 22" aria-hidden="true"><path d="M2 17C60 6 190 0 328 5c-60 0-120 2-172 6 30-1 62-1 88 1-70-1-150 1-206 8 14-4 30-6 44-8C54 13 26 16 2 17z"/></svg>
   <p>Ropa personalizada para empresas, equipos, colegios, sanidad, hostelería y mucho más.</p>
   <div class="bts"><a class="btn rojo" href="#/disena">${ico('lapiz')}Diseña tu camiseta</a><a class="btn borde" href="#/tienda">Ver la tienda</a></div></div></div></section>
 <section class="sec"><div class="wrap"><div class="tit"><h2>Nuestros departamentos</h2><a href="#/tienda">Ver toda la ropa</a></div>
  <div class="deps">${C.deps.map(d=>`<a class="dep" href="#/tienda/${d.id}"><img src="${d.im}" alt="" loading="lazy" style="object-position:${d.pos}"><div><h3>${d.n}</h3><p>${d.d}</p></div><span class="fl">${ico('der')}</span></a>`).join('')}</div>
  <ul class="claims">${CLAIMS.map(([i,a,b])=>`<li>${ico(i)}<div><b>${a}</b><span>${b}</span></div></li>`).join('')}</ul></div></section>
 <section class="sec" style="padding-top:0"><div class="wrap"><div class="tit"><h2>Cómo se pide y se paga</h2></div>${comoSePide()}</div></section>
 <section class="percha" id="perchero" aria-label="Perchero"></section>
 <section class="banda"><div class="wrap"><div><h2>Diseña tu camiseta</h2><p>Sube tu imagen, colócala donde quieras y ve el precio al momento.</p>
   <ul><li>Camiseta de 190 g con una estampación de hasta 10\u00a0×\u00a010\u00a0cm <b>${eur(C.camiseta.precio)}</b></li><li>Estampación más grande, hasta 35\u00a0×\u00a040\u00a0cm <b>Desde +${eur(SUP1[1])}</b></li><li>Otra estampación en la otra cara <b>Desde +${eur(SUP2[0])}</b></li></ul>
   <a class="btn rojo" href="#/disena">Diseñar la mía</a></div>
   <div class="dostees" id="tee3"><div class="teeb"><img src="im/camiseta/GM-f.webp" alt="Camiseta gris por delante con un logo pequeño en el pecho" loading="lazy"><img class="lg" src="im/web/logo-cab.webp" alt="" style="left:57.5%;top:26%;width:12.5%"></div><div class="teeb"><img src="im/camiseta/GM-b.webp" alt="Camiseta gris por detrás con un logo grande" loading="lazy"><img class="lg" src="im/web/logo-ejemplo.webp" alt="" style="left:34%;top:18%;width:32%"></div></div></div></section>
 <section class="sec"><div class="wrap"><div class="tit"><h2>Pruébatelo en el vestidor</h2><a href="#/probador">Combinar varias prendas</a></div><div id="pVest"></div></div></section>
 <section class="sec gris"><div class="wrap"><div class="tit"><h2>Looks completos</h2></div><div id="pPasa"></div></div></section>
 <section class="sec"><div class="wrap"><div class="tit"><h2>Elige el color de tu camiseta</h2></div><div id="pCol"></div></div></section>
 <section class="sec gris"><div class="wrap"><div class="tit"><h2>Trabajos hechos en el taller</h2><a href="#/trabajos">Ver todos</a></div>
  <div class="trab seis">${TRAB.slice(0,6).map(([f,a])=>`<img src="im/web/trabajo-${f}.webp" alt="${a}" loading="lazy">`).join('')}</div></div></section>
 <section class="sec"><div class="wrap"><div class="dosvias"><div><h3>¿Es para ti o para pocas personas?</h3><p>Eliges color y talla, subes tu logo y lo pagas en la web. Puedes pedir una sola prenda.</p><a class="btn negro" href="#/tienda">Ir a la tienda</a></div><div><h3>¿Es para una empresa, un club o un colegio?</h3><p>Cuéntanos qué prendas y cuántas necesitas y te preparamos un presupuesto a medida.</p><a class="btn borde" href="#/presupuesto">Pedir presupuesto</a></div></div></div></section>`;
 window.PERCHERO($('#perchero'));window.PERS.portada($('#tee3'));window.EFECTOS.vestidor($('#pVest'));window.EFECTOS.pasarela($('#pPasa'));window.EFECTOS.colores($('#pCol'));
};

/* ---------- tienda ---------- */
const ponQ=v=>$$('.busca input').forEach(i=>{if(i.value!==v)i.value=v});
const FAMS=[['negro','Negro','#1e1c1c'],['blanco','Blanco','#fff'],['gris','Gris','#8b9097'],['azul','Azul','#14539a'],['verde','Verde','#1c7a4a'],['rojo','Rojo','#a0121f'],['rosa','Rosa y morado','#cf4a86'],['naranja','Naranja','#dd5a1b'],['amarillo','Amarillo','#efc922'],['marron','Marrón y beige','#8d7352']];
const vacios=()=>({tipo:[],color:[],para:'',orden:'',q:''});
let F=vacios(),depAct=null;
const claves=p=>p._k||(p._k=llano([p.n,p.ref,p.tipo,p.desc,p.det.join(' '),p.dep.map(d=>D[d].n).join(' '),p.c.map(c=>c.n).join(' ')].join(' ')));
const raiz=w=>w.length>4?w.replace(/(es|s)$/,''):w;
const casa=(p,q)=>llano(q).split(/\s+/).filter(w=>w&&!['de','para','con','y','la','el','los','las','en'].includes(w)).every(w=>claves(p).includes(raiz(w)));
const esNino=p=>p.dep.includes('infantil')||p.t.tallas.some(t=>/^Niño/.test(t));
const esAdulto=p=>linea(p.s)!=='infantil';
const tienda=dep=>{
 if(dep!==depAct){const q=F.q;F=vacios();if(!dep)F.q=q;depAct=dep}
 const d=D[dep],base=C.prendas.filter(p=>!dep||p.dep.includes(dep));
 cont.innerHTML=`<div class="wrap">${miga(d?[['Tienda','#/tienda'],[d.n]]:[['Tienda']])}<div class="tit"><h1>${d?d.n:'Tienda'}</h1></div>
 <div class="tienda"><aside class="filtros" id="filtros" aria-label="Filtros"></aside><div><div class="t-cab"><span id="tN" role="status"></span><button type="button" class="btn borde abref" id="abrirF">Filtrar</button><label><span class="sr">Ordenar por</span><select id="tO"><option value="">Orden de la colección</option><option value="barato">Precio, de menos a más</option><option value="caro">Precio, de más a menos</option></select></label></div>
 <div class="rej" id="rej"></div>
 <div class="ayuda"><div><h3>¿Necesitas muchas unidades?</h3><p>Dinos la prenda y la cantidad y te pasamos un presupuesto.</p></div><a class="btn negro" href="#/presupuesto">Pedir presupuesto</a></div></div></div></div>`;
 const filtros=()=>{const tipos=[...new Set(base.map(p=>p.tipo))].sort((a,b)=>a.localeCompare(b,'es')),n=t=>base.filter(p=>p.tipo===t).length,fam=FAMS.filter(f=>base.some(p=>p.c.some(c=>c.f===f[0])));
  $('#filtros').innerHTML=`<button type="button" class="x-pan" aria-label="Cerrar los filtros">${ico('x')}</button><h3>Departamentos</h3><a class="li${!dep?' on':''}" href="#/tienda">Toda la ropa <small>${C.prendas.length+1}</small></a>${C.deps.map(x=>`<a class="li${x.id===dep?' on':''}" href="#/tienda/${x.id}">${x.n} <small>${C.prendas.filter(p=>p.dep.includes(x.id)).length+(x.id==='casual'?1:0)}</small></a>`).join('')}
  <h3>Color</h3><div class="fcol">${fam.map(f=>`<button type="button" class="pt${F.color.includes(f[0])?' on':''}" style="--a:${f[2]}" data-f="${f[0]}" aria-pressed="${F.color.includes(f[0])}" aria-label="${f[1]}" title="${f[1]}"></button>`).join('')}</div>
  <h3>Prenda</h3>${tipos.map(t=>`<label class="chk"><input type="checkbox" name="tipo" value="${esc(t)}"${F.tipo.includes(t)?' checked':''}>${esc(t)} (${n(t)})</label>`).join('')}
  ${base.some(esNino)&&base.some(esAdulto)?`<h3>Talla</h3><div class="tch">${[['adulto','Adulto'],['nino','Niño']].map(([k,t])=>`<button type="button" data-p="${k}" class="${F.para===k?'on':''}" aria-pressed="${F.para===k}">${t}</button>`).join('')}</div>`:''}
  <p style="margin-top:22px"><button type="button" class="enlace" id="limpiar">Quitar los filtros</button></p><div class="f-pie"><button type="button" class="btn rojo" id="fVer"></button></div>`};
 const pintar=()=>{let l=base.filter(p=>(!F.tipo.length||F.tipo.includes(p.tipo))&&(!F.color.length||p.c.some(c=>F.color.includes(c.f)))&&(!F.para||(F.para==='nino'?esNino(p):esAdulto(p)))&&(!F.q||casa(p,F.q)));
  if(F.orden)l=[...l].sort((a,b)=>!!a.sinPrecio-!!b.sinPrecio||(desde(a)-desde(b))*(F.orden==='barato'?1:-1));
  const conDis=(!dep||dep==='casual')&&(!F.tipo.length||F.tipo.includes('Camisetas'))&&F.para!=='nino'&&(!F.q||/camiset|disen|person|algodon/.test(llano(F.q)));
  const n=l.length+(conDis?1:0);
  $('#fVer').textContent=n>1?`Ver las ${n} prendas`:n?'Ver la prenda':'No hay ninguna así';
  $('#tN').innerHTML=`${n} ${n===1?'prenda':'prendas'}${F.q?` para «${esc(F.q)}»`:''}`;
  $('#rej').innerHTML=n?(conDis?tarjetaDis():'')+l.map(p=>tarjeta(p,F.color[0])).join(''):'';
  if(!n)$('#rej').innerHTML=`<div class="vacio" style="grid-column:1/-1"><p>No hay ninguna prenda con esos filtros.</p><div class="bts"><button type="button" class="btn borde" id="limpiar2">Quitar los filtros</button><a class="btn rojo" href="${wa('Hola, busco una prenda que no veo en la tienda: '+(F.q||''))}" target="_blank" rel="noopener">Preguntar por WhatsApp</a></div></div>`};
 const todo=()=>{filtros();pintar()};
 const quitar=()=>{F=vacios();ponQ('');$('#tO').value='';todo()};
 $('#tO').value=F.orden;$('#tO').addEventListener('change',e=>{F.orden=e.target.value;pintar()});
 $('#filtros').addEventListener('change',e=>{if(e.target.name==='tipo'){F.tipo=$$('#filtros [name=tipo]:checked').map(x=>x.value);pintar()}});
 $('#filtros').addEventListener('click',e=>{const c=e.target.closest('[data-f]'),p=e.target.closest('[data-p]');
  if(c){const k=c.dataset.f;F.color=F.color.includes(k)?F.color.filter(x=>x!==k):[...F.color,k];c.classList.toggle('on',F.color.includes(k));c.setAttribute('aria-pressed',F.color.includes(k));pintar()}
  else if(p){F.para=F.para===p.dataset.p?'':p.dataset.p;todo()}else if(e.target.id==='limpiar')quitar();else if(e.target.id==='fVer')cerrarPanel()});
 $('#rej').addEventListener('click',e=>{if(e.target.id==='limpiar2')quitar()});
 $('#abrirF').addEventListener('click',()=>panel($('#filtros')));
 tienda.pintar=pintar;todo();
};

/* ---------- panel lateral (menu y filtros en el movil) ---------- */
let panelAb=null,panelFoco=null;
const panel=el=>{cerrarPanel();if(!el)return;panelFoco=document.activeElement;panelAb=el;el.classList.add('abierto');$('#velo').hidden=false;document.body.style.overflow='hidden';if(el.id==='nav'){$('#abrirMenu').setAttribute('aria-expanded','true');$('#cab').classList.add('arriba')}const f=$('a,button,input',el);if(f)f.focus({preventScroll:true})};
const cerrarPanel=()=>{if(!panelAb)return;panelAb.classList.remove('abierto');panelAb=null;$('#cab').classList.remove('arriba');$('#velo').hidden=true;document.body.style.overflow='';$('#abrirMenu').setAttribute('aria-expanded','false');if(panelFoco&&panelFoco.isConnected)panelFoco.focus({preventScroll:true})};

/* ---------- ficha ---------- */
const PIE={logo:'Ejemplo con logo',logo2:'Ejemplo con logo',modelo:'',nino:'En talla de niño',vista:'',espalda:'Por detrás',lado:'De lado',detalle:'Detalle'};
// sitios donde puede ir un logo: [titulo al subirlo, nombre en la cesta]
const SITIO={pecho:['Logo del pecho','Pecho'],espalda:['Logo de la espalda','Espalda'],delantero:['Logo del delantero','Delantero'],lado:['Logo del lado','Lado'],centro:['Logo centrado','Centro'],pantalon:['Logo del pantalón','Pantalón'],pierna:['Logo de la pierna','Pierna'],lateral:['Logo del bolsillo lateral','Bolsillo lateral'],trasero:['Logo de detrás','Detrás'],frente:['Logo de delante','Delante'],del:['Logo de delante','Delante'],det:['Logo de detrás','Detrás'],mi:['Logo de la manga izquierda','Manga izquierda'],md:['Logo de la manga derecha','Manga derecha']};
const ficha=(s,col)=>{
 const p=P[s];if(!p)return nada();
 const st={c:p.c.find(x=>x.id===col)||inicial(p),t:p.t.tallas.length===1?p.t.tallas[0]:null,t2:null,toca:false,op:p.op?p.op[0].id:null,del:0,det:null,tam:0,ex:[],nom:'',num:'',cant:1,logos:{},ult:traido&&traido.s===s?traido.g:null,v:0};traido=null;
 const dep=D[depAct]&&p.dep.includes(depAct)?depAct:p.dep[0];
 const grupos=p.g&&p.g.nino&&!/^Niño/.test(p.g.nino[0])?[['Niño',p.g.nino],['Adulto',p.t.tallas.filter(t=>!p.g.nino.includes(t))]]:[['',p.t.tallas]];
 const unica=p.t.tallas.length===1;
 const lisa=p.op&&p.op.some(o=>o.sin),esLisa=()=>!!lisa&&p.op.find(o=>o.id===st.op).sin===true;
 const maxDel=p.maxDel==null?2:p.maxDel,medidas=Object.keys(p.t.filas).length>0;
 const opcion=(n,v,on,b,sm,pr)=>`<label class="op"><input type="radio" name="${n}" value="${v}"${on?' checked':''}><span><b>${esc(b)}</b>${sm?` <small>${esc(sm)}</small>`:''}</span>${pr?`<em>${pr}</em>`:''}</label>`;
 const comb=[].concat(p.combina||[]);const rel=[...comb.map(s=>P[s]),...C.prendas.filter(x=>x!==p&&!comb.includes(x.s)&&x.dep.includes(dep)&&(x.tipo!==p.tipo||linea(x.s)===linea(p.s)))].slice(0,4);
 const empresa=`<div class="caja emp"><h3>${p.empresa?esc(p.empresa[0]):linea(p.s)==='complementos'?'¿Quieres más cantidad?':'¿Eres una empresa o necesitas varias unidades?'}</h3><p>${p.empresa?esc(p.empresa[1]):linea(p.s)==='complementos'?'Este precio es el de una unidad. Dinos cuántas necesitas y te preparamos un presupuesto.':'Te preparamos un presupuesto según las cantidades, las prendas y la personalización.'}</p><a class="btn borde" href="#/presupuesto/${p.s}">${p.empresa?'Solicitar presupuesto':'Pedir presupuesto'}</a></div>`;
 cont.innerHTML=`<div class="wrap">${miga([['Tienda','#/tienda'],[D[dep].n,'#/tienda/'+dep],[p.n]])}
 <div class="ficha"><div class="gal"><div class="minis" id="minis"></div><figure class="gr" id="gr"></figure></div>
 <div class="f-inf">${sello(p)}<h1>${junto(p.n)}</h1><p class="des">${esc(p.desc)}</p><p class="f-pr" id="fP"></p>
  <div class="blq"><div class="et"><div>Color <span id="cN"></span></div></div><div class="cfoto" id="cols">${p.c.map(c=>`<button type="button" data-c="${c.id}" class="${agotado(p,c.id)?'ag':''}" aria-label="${esc(c.n)}${agotado(p,c.id)?', agotado':''}" title="${esc(c.n)}"><img src="${foto(p,c,1)}" alt="" loading="lazy" width="360" height="400"></button>`).join('')}</div>${unica?'<p class="stock" id="stk" role="status"></p>':''}</div>
  ${unica?'':`<div class="blq" id="bT"><div class="et"><div>${p.dos?p.dos[0][0]:p.tipo==='Calzado'?'Número':'Talla'} <span id="tN2"></span></div>${medidas?'<button type="button" id="guia">Guía de tallas</button>':''}</div>${grupos.map(([n,l])=>`<div class="tallas">${n?`<span class="gt">${n}</span>`:''}${l.map(t=>`<button type="button" data-t="${esc(t)}">${esc(t)}</button>`).join('')}</div>`).join('')}${p.dos?`<div class="et" style="margin-top:16px"><div>${p.dos[1][0]} <span id="tN3"></span></div></div>${grupos.map(([n,l])=>`<div class="tallas">${n?`<span class="gt">${n}</span>`:''}${l.map(t=>`<button type="button" data-t2="${esc(t)}">${esc(t)}</button>`).join('')}</div>`).join('')}`:''}<p class="stock" id="stk" role="status"></p></div>`}
  ${p.sinPrecio?`<div class="blq"><p class="nota" style="margin:0 0 14px">Este modelo tiene el precio a consultar. Dinos tu número y cuántos pares necesitas y te lo pasamos.</p><a class="btn rojo full" id="pide" target="_blank" rel="noopener">Pedir precio por WhatsApp</a></div>${empresa}`:`<div class="blq"><div class="et"><div>Personalización <span>${lisa?'opcional':'logo incluido en el precio'}</span></div></div>
   ${p.est?`<div class="dosest"><div><h4>Delante</h4><div class="ops">${opcion('del','',false,'Lisa')}${TAM.slice(0,maxDel+1).map((t,k)=>opcion('del',k,k===0,t.n,t.d,'<span data-pd></span>')).join('')}</div></div><div><h4>Detrás</h4><div class="ops">${opcion('det','',true,'Lisa')}${TAM.map((t,k)=>opcion('det',k,false,t.n,t.d,'<span data-pt></span>')).join('')}</div></div></div><p class="nota" id="nCabe" style="margin-top:9px" hidden></p>`
   :`<div class="ops" id="ops">${p.op.map((o,k)=>opcion('op',o.id,!k,o.n,o.d,'<span data-pr></span>')).join('')}</div>`}
   ${p.tam?`<div class="et" style="margin:15px 0 9px"><div>${esc(p.tam.n)}</div></div><div class="ops">${p.tam.o.map((o,k)=>opcion('tam',k,!k,o.n,o.d,o.p?'+'+eur(o.p):'Incluido')).join('')}</div>${p.tam.nota?`<p class="nota" id="nTam" style="margin-top:9px">${esc(p.tam.nota)}</p>`:''}`:''}
   ${p.extra?`<div class="ops" style="margin-top:8px">${p.extra.map(o=>`<label class="op"><input type="checkbox" name="ex" value="${o.id}"><span><b>${esc(o.n)}</b>${o.d?` <small>${esc(o.d)}</small>`:''}</span><em>+${eur(o.p)}</em></label>`).join('')}</div>`:''}
   ${p.nombreNumero?`<div id="nn" hidden><div class="et" style="margin:15px 0 0"><div>Nombre y número en la espalda <span>si los quieres</span></div></div><div class="nn"><label class="campo">Nombre<input id="nnN" maxlength="14" autocomplete="off"></label><label class="campo">Número<input id="nnU" maxlength="2" inputmode="numeric" autocomplete="off"></label></div></div>`:''}</div>
  <div class="blq" id="logos"></div>
  <p class="f-tot" id="fT" hidden></p>
  <div class="comprar">${cant(1)}<button type="button" class="btn rojo full" id="add">Añadir a la cesta</button></div>
  <p class="aviso mal" id="fErr" role="alert" hidden></p>
  ${empresa}
  ${lisa?'':`<p class="sinp">¿La quieres sin personalizar? <a id="sinp" target="_blank" rel="noopener">Escríbenos al ${TEL}</a> y te preparamos una propuesta.</p>`}`}
  <div class="caja zona"><h3>¿Eres de Rubí o alrededores? Tu envío puede salirte gratis</h3><p>Escribe tu código postal y te lo decimos.</p>${formCP('cpf')}</div>
 </div>
 <div class="det"><h2>Cómo es</h2><ul style="margin-bottom:28px">${p.det.map(d=>`<li>${esc(d)}</li>`).join('')}</ul><h2>${p.datos?'Ficha técnica':'Tejido y medidas'}</h2><dl class="datos">${(p.datos||[['Composición',p.comp],['Gramaje',p.gr+' g/m²'],['Tallas',unica?'Talla única':/^Niño/.test(p.t.tallas[0])?'Niño y adulto':p.t.tallas[0]+' a '+p.t.tallas[p.t.tallas.length-1]],['Colores',p.c.length],...(p.plancha===false?[['Cuidado','No planchar']]:[])]).map(([a,b])=>`<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl></div>
 </div>
 ${medidas?`<div class="guia" id="tabla"><h2>${/litros|Alto|Contorno/.test(Object.keys(p.t.filas).join())&&unica?'Medidas':'Guía de tallas'}</h2><div id="tbl">${tablaTallas(p,st.t)}</div></div>`:''}
 ${rel.length?`<section class="sec" style="padding-top:20px"><div class="tit"><h2>${comb.length>1?'Combina con':'También te puede servir'}</h2></div><div class="rej cuatro">${rel.map(x=>tarjeta(x)).join('')}</div></section>`:''}</div>`;

 const fotos=()=>[{f:foto(p,st.c),w:900,h:1000,t:'color'},...(st.c.l?[{f:st.c.l,w:900,h:1000,t:'logo'}]:[]),...p.x];
 const ver=()=>{const l=fotos();if(st.v>=l.length)st.v=0;const f=l[st.v];
  $('#gr').innerHTML=`<img src="${f.f}" alt="${esc(p.n)}${f.t==='color'?' en '+esc(st.c.n.toLowerCase()):''}"><figcaption${(f.t==='color'?'':PIE[f.t])?'':' hidden'}>${PIE[f.t]||''}</figcaption>`;
  $('#gr').classList.toggle('lleno',f.t==='modelo'&&f.h>f.w*1.05);
  $('#minis').innerHTML=l.map((x,k)=>`<button type="button" data-v="${k}" class="${k===st.v?'on':''}" aria-label="Foto ${k+1}${PIE[x.t]?': '+PIE[x.t].toLowerCase():''}"><img src="${x.t==='color'?foto(p,st.c,1):x.f}" alt="" loading="lazy"></button>`).join('')};
 const precio=()=>{
  let u;if(p.est){const e=estampar(p.est,st.del,st.det);u=e.total}
  else{const o=p.op.find(x=>x.id===st.op);u=valeDos(p,o,st.t,st.t2)+(p.tam?p.tam.o[st.tam].p:0)}
  if(u==null)return null;return red(u+st.ex.reduce((a,k)=>a+p.extra.find(x=>x.id===k).p,0))};
 const total=()=>{const u=precio(),e=$('#fT');e.hidden=u==null||!st.t||(!!p.dos&&!st.t2);if(u!=null)e.innerHTML=`<span>${st.cant} ${st.cant===1?'unidad':'unidades'}, IVA incluido</span><b>${eur(red(u*st.cant))}</b>`};
 // cada sitio elegido pide su archivo, para que se sepa cual va en cada uno
 const sitios=()=>esLisa()?[]:p.est?[st.del!=null&&'del',st.det!=null&&'det'].filter(Boolean):[...(p.op.find(x=>x.id===st.op).z||[]),...st.ex];
 const pintaLogos=()=>{const z=sitios(),e=$('#logos'),v=z.length>1;e.hidden=!z.length;if(!z.length)return;if(!v&&!st.logos[z[0]]&&st.ult)st.logos[z[0]]=st.ult;
  const k=z.map(x=>x+':'+(st.logos[x]?st.logos[x].n:'')).join('|');if(e.dataset.k===k)return;e.dataset.k=k;
  e.innerHTML=(v?'<div class="et"><div>Tus logos <span>uno para cada sitio</span></div></div>':'')+z.map(x=>{const g=st.logos[x],mismo=v&&!g&&st.ult;return cuadroLogo({g,z:x,b:v?SITIO[x][0]:g?esc(g.n):'Sube tu logo',s:g?(v?esc(g.n):'Lo recibimos con tu pedido.'):v?'PNG, JPG, SVG o PDF.':'PNG, JPG, SVG o PDF. También puedes mandarlo después por WhatsApp.',mas:mismo?` <button type="button" class="enlace" data-mismo="${x}">Usar el mismo</button>`:'',que:v?': '+SITIO[x][0].toLowerCase():''})}).join('')+(v?'<p class="nota" style="margin-top:9px">Si te falta alguno, mándalo después por WhatsApp.</p>':'')};
 const pintar=()=>{
  // los tamanos que no caben en la talla elegida se quitan, y lo elegido baja al mayor que cabe
  if(p.est){const k=st.t?cabe(p,st.t):TAM.length-1,mx={del:Math.min(k,maxDel),det:k};for(const n of ['del','det']){if(st[n]!=null&&st[n]>mx[n]){st[n]=mx[n];$(`[name=${n}][value="${mx[n]}"]`,cont).checked=true}$$(`[name=${n}]`,cont).forEach(i=>{i.closest('.op').hidden=i.value!==''&&+i.value>mx[n]})}const a=$('#nCabe');a.hidden=k===TAM.length-1;a.textContent=a.hidden?'':`En la talla ${st.t} caben logos de hasta ${TAM[k].d}.`}
  const u=p.sinPrecio?null:precio(),porTalla=!(st.t||st.t2)&&p.op&&typeof p.op[0].p!=='number';
  $('#fP').innerHTML=p.sinPrecio?'Precio a consultar':u==null?'<small>Elige al menos una estampación, delante o detrás</small>':`${porTalla?'<small>Desde</small>':''}${eur(u)} <small>IVA incluido</small>${p.prov?`<span class="prov">${esc(p.prov)}</span>`:''}`;
  $('#cN').textContent=st.c.n;$$('#cols button').forEach(b=>{const on=b.dataset.c===st.c.id;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
  $$('[data-t]',cont).forEach(b=>{const e=estado(p,st.c.id,b.dataset.t),on=b.dataset.t===st.t;b.hidden=e==='no';b.classList.toggle('ag',e==='ag');b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);b.setAttribute('aria-label',`Talla ${b.dataset.t}${e==='ag'?', agotada':''}`)});
  if(p.dos)$$('[data-t2]',cont).forEach(b=>{const e=estado(p,st.c.id,b.dataset.t2,1),on=b.dataset.t2===st.t2;b.hidden=e==='no';b.classList.toggle('ag',e==='ag');b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);b.setAttribute('aria-label',`${p.dos[1][0]}, ${b.dataset.t2}${e==='ag'?', agotada':''}`)});
  $$('.tallas',cont).forEach(g=>{g.hidden=!$$('[data-t],[data-t2]',g).some(b=>!b.hidden)});
  if(!unica)$('#tN2').textContent=st.t||'';if(p.dos)$('#tN3').textContent=st.t2||'';
  const e1=st.t?estado(p,st.c.id,st.t):null,e2=p.dos&&st.t2?estado(p,st.c.id,st.t2,1):null,e=e1==='ag'||e2==='ag'?'ag':p.dos&&!(st.t&&st.t2)?null:e1,k=(p.cuando||{})[st.c.id],a=(p.ago||{})[st.c.id],s2=$('#stk');
  s2.className='stock'+(e==='ag'?' no':'');
  s2.textContent=e==='ag'&&p.dos?`${e1==='ag'?`${p.dos[0][2]} en la ${st.t}`:`${p.dos[1][2]} en la ${st.t2}`} por ahora.`:e==='ag'?`${unica?'Color agotado':'Talla agotada'} por ahora.${k?' '+k+'.':''}`:e==='con'?(p.sinPrecio?`Te confirmamos si tenemos el ${st.t} al darte el precio.`:`La ${st.t} la confirmamos antes de prepararla.`):e==='ok'?'En existencias.':a?(k?k+'.':'Las tallas tachadas están agotadas.'):'';
  if(p.sinPrecio){$('#pide').href=wa(`Hola, quiero saber el precio de ${p.ref} (${p.n})${st.t?`, número ${st.t}`:''}.`);return}
  if(p.op)$$('#ops .op').forEach((l,i)=>{const o=p.op[i],v=valeDos(p,o,st.t,st.t2);$('[data-pr]',l).textContent=lisa&&!o.sin?'+'+eur(red(v-vale(p,p.op.find(x=>x.sin),st.t))):eur(red(v))});
  if(p.est){const x=v=>v?'+'+eur(v):'Incluido';$$('[data-pd]',cont).forEach((l,i)=>{l.textContent=x(estampar(p.est,i,st.det).sa)});$$('[data-pt]',cont).forEach((l,i)=>{l.textContent=x(estampar(p.est,st.del,i).sb)})}
  total();
  if(p.tam&&p.tam.nota)$('#nTam').hidden=p.op.find(x=>x.id===st.op).z.length<2;
  if(p.nombreNumero)$('#nn').hidden=!/e$/.test(st.op);
  $('#add').textContent=e==='ag'?'Agotada':'Añadir a la cesta';$('#add').disabled=e==='ag';
  pintaLogos();
  if(!lisa)$('#sinp').href=wa(`Hola, me interesa ${p.ref} (${p.n}) sin personalizar.`);
  if(!unica)$('#tbl').innerHTML=tablaTallas(p,st.t,st.t2);
  $('#fErr').hidden=true};
 const fallo=t=>{const e=$('#fErr');e.textContent=t;e.hidden=false};
 $('#cols').addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(!b)return;st.c=p.c.find(x=>x.id===b.dataset.c);st.v=0;if(st.t&&estado(p,st.c.id,st.t)==='no')st.t=null;if(st.t2&&estado(p,st.c.id,st.t2,1)==='no')st.t2=null;pintar();ver()});
 $('#minis').addEventListener('click',e=>{const b=e.target.closest('[data-v]');if(b){st.v=+b.dataset.v;ver();const n=$(`#minis [data-v="${st.v}"]`);n.focus({preventScroll:true})}});
 if(!unica){$('#bT').addEventListener('click',e=>{const b=e.target.closest('[data-t],[data-t2]');if(!b)return;if(b.dataset.t2){st.t2=b.dataset.t2;st.toca=true}else{st.t=b.dataset.t;if(p.dos&&!st.toca)st.t2=estado(p,st.c.id,st.t,1)==='ok'?st.t:null}pintar()});
 if(medidas)$('#guia').addEventListener('click',()=>abrir('Guía de tallas',tablaTallas(p,st.t,st.t2)))}
 if(p.sinPrecio){pintar();ver();return}
 $('.f-inf').addEventListener('change',e=>{const x=e.target;if(x.name==='op')st.op=x.value;else if(x.name==='del')st.del=x.value===''?null:+x.value;else if(x.name==='det')st.det=x.value===''?null:+x.value;else if(x.name==='tam')st.tam=+x.value;else if(x.name==='ex')st.ex=$$('[name=ex]:checked',cont).map(i=>i.value);else return;pintar()});
 $('#logos').addEventListener('change',async e=>{const z=e.target.dataset.z,f=e.target.files&&e.target.files[0];if(!z||!f)return;
  try{st.logos[z]=st.ult=await logoDe(f);$('#fErr').hidden=true;pintaLogos()}catch(x){fallo(x.message)}});
 $('#logos').addEventListener('click',e=>{const b=e.target.closest('[data-mismo]');if(b){st.logos[b.dataset.mismo]=st.ult;pintaLogos()}});
 ponCant($('.comprar .cant'),v=>{st.cant=v;total()});
 $('#add').addEventListener('click',()=>{
  if(!st.t||(p.dos&&!st.t2)){fallo(p.dos?'Elige la talla de la chaqueta y la del pantalón.':'Elige una talla para añadirla a la cesta.');$('#bT').scrollIntoView({block:'center',behavior:'smooth'});return}
  const u=precio();if(u==null)return fallo('Elige al menos una estampación, delante o detrás.');
  const per=p.est?[st.del!=null&&`Delante: ${TAM[st.del].n.toLowerCase()}, ${TAM[st.del].d}`,st.det!=null&&`Detrás: ${TAM[st.det].n.toLowerCase()}, ${TAM[st.det].d}`].filter(Boolean):[(o=>o.n+(p.tam?`, ${p.tam.o[st.tam].n.toLowerCase()} en el pecho`:''))(p.op.find(x=>x.id===st.op)),...st.ex.map(k=>p.extra.find(x=>x.id===k).n)];
  if(p.nombreNumero&&/e$/.test(st.op)){const n=$('#nnN').value.trim(),m=$('#nnU').value.trim();if(n||m)per.push(`Espalda: ${[n,m].filter(Boolean).join(' ')}`)}
  const ta=unica?'':dosTallas(p,st.t,st.t2);
  const z=sitios(),lg=z.map(x=>st.logos[x]),v=z.length>1&&lg.some(Boolean);
  anadir({clave:[s,st.c.id,ta,per.join('+'),...lg.map(huella)].join('|'),s,sit:z.map(x=>SITIO[x][1]),ref:p.ref,n:p.n,color:st.c.n,talla:ta,per,sin:esLisa(),logo:lg.filter(Boolean).map(g=>g.n).join(', '),logos:v?z.map((x,k)=>[SITIO[x][1],lg[k]?lg[k].n:'']):null,orig:z.map((x,k)=>lg[k]&&{n:lg[k].n,src:lg[k].src,z:v?SITIO[x][1]:''}).filter(Boolean),precio:u,cant:st.cant,img:foto(p,st.c,1),prov:!!p.prov})});
 pintar();if(dep==='infantil'&&!col){const k=fotos().findIndex(f=>f.t==='nino');if(k>0)st.v=k}ver();
};

/* ---------- cesta ---------- */
const nomSit=a=>a?'Logo '+a.toLowerCase():'Logo';
// los logos de una linea: [sitio, archivo]. Las camisetas del personalizador ya llevan su diseno
const susLogos=l=>l.sin||l.caras?[]:l.logos||(l.sit&&l.sit.length>1?l.sit.map(a=>[a,'']):[['',l.logo||'']]);
const faltan=()=>cesta.reduce((n,l)=>n+susLogos(l).filter(x=>!x[1]).length,0);
const ponLogo=(l,k,g)=>{const s=susLogos(l).map(x=>[...x]),v=s.length>1,z=v?s[k][0]:'';s[k][1]=g.n;l.orig=[...(l.orig||[]).filter(o=>v&&o.z!==z),{n:g.n,src:g.src,z}];l.logos=v?s:null;l.logo=s.map(x=>x[1]).filter(Boolean).join(', ');l.clave=l.clave.split('#')[0]+'#'+l.orig.map(o=>o.z+huella({n:o.n,src:o.src||''})).join('#')};
const filaLogo=(l,i,fija)=>susLogos(l).map(([a,b],k)=>{
 if(fija)return`<p>${nomSit(a)}: ${b?esc(b):fija===2?'pendiente, lo manda por WhatsApp':'pendiente, mándanoslo por WhatsApp'}</p>`;
 const o=(l.orig||[]).find(o=>(o.z||'')===a&&o.src&&/^data:image/.test(o.src));
 return`<div class="sube${b?'':' falta'}">${o?`<img src="${o.src}" alt="">`:''}<span>${nomSit(a)}: ${b?esc(b):'sin subir'}</span><label>${b?'Cambiar':'Subir logo'}<input type="file" data-sl="${i}" data-k="${k}" aria-label="${b?'Cambiar':'Subir'} ${nomSit(a).toLowerCase()} de ${esc(l.n)}" accept="${ARCH}"></label></div>`}).join('');
const avisoLogos=enlace=>{const n=faltan(),v=n>1;return n?`<p class="aviso" id="avLogo">${v?`Faltan ${n} logos por subir.`:'Falta un logo por subir.'} ${enlace?`<a href="#/cesta">${v?'Súbelos':'Súbelo'} en la cesta</a>`:`${v?'Súbelos':'Súbelo'} aquí`} para que el pedido salga completo. Si no ${v?'los tienes a mano, mándanoslos':'lo tienes a mano, mándanoslo'} después por WhatsApp.</p>`:''};
const lineaCesta=(l,i,fija)=>`<div class="lc${l.img2?' dos':''}">${l.img2?`<div class="caras2"><figure><img src="${l.img}" alt="Tu diseño por delante"><figcaption>Delante</figcaption></figure><figure><img src="${l.img2}" alt="Tu diseño por detrás"><figcaption>Detrás</figcaption></figure></div>`:`<img src="${l.img}" alt="">`}<div><h3>${l.s?`<a href="#/p/${l.s}">${esc(l.n)}</a>`:esc(l.n)}</h3><p>${esc([l.ref,l.color,l.talla&&'Talla '+l.talla].filter(Boolean).join(', '))}</p>${l.per.map(x=>`<p>${esc(x)}</p>`).join('')}${l.caras&&l.logo?`<p>Archivo: ${esc(l.logo)}</p>`:''}${filaLogo(l,i,fija)}${fija?`<p><b style="color:#111">${l.cant} ${l.cant===1?'unidad':'unidades'}</b></p>`:cant(l.cant,i)}</div><div class="der"><b>${eur(red(l.precio*l.cant))}</b>${fija?'':`<button type="button" class="enlace" data-q="${i}">Quitar</button>`}</div></div>`;
const totales=r=>{const s=suma(),e=r?r.precio:null;return`<div class="lin"><span>Prendas</span><b>${eur(s)}</b></div><div class="lin"><span>Envío${r&&r.gratis?` a ${r.pueblo}`:''}</span><b>${r&&r.aparte?'Te lo confirmamos':e==null?'Según tu código postal':e?eur(e):'Gratis'}</b></div><div class="tot"><span>${r&&r.aparte?'Total sin el envío':'Total, IVA incluido'}</span><b>${eur(red(s+(e||0)))}</b></div>`};
const verCesta=()=>{
 if(!cesta.length){cont.innerHTML=`<div class="wrap">${miga([['Cesta']])}<div class="tit"><h1>Tu cesta</h1></div><div class="vacio"><p>Todavía no hay nada en la cesta.</p><div class="bts"><a class="btn rojo" href="#/disena">Diseña tu camiseta</a><a class="btn borde" href="#/tienda">Ver la tienda</a></div></div></div>`;return}
 const r=mirarCP(cpCesta);
 cont.innerHTML=`<div class="wrap">${miga([['Cesta']])}<div class="tit"><h1>Tu cesta</h1></div><div class="ces"><div>${cesta.map((l,i)=>lineaCesta(l,i)).join('')}</div>
 <aside class="res"><h2>Resumen</h2>${totales(r)}${formCP('cpc')}${avisoLogos()}<p style="margin-top:14px"><a class="btn rojo full" href="#/finalizar">Finalizar pedido</a></p><p style="margin-top:9px"><a class="btn borde full" id="cWa" target="_blank" rel="noopener">Pedirlo por WhatsApp</a></p><p style="margin-top:14px"><button type="button" class="enlace" data-como>Cómo se pide y se paga</button></p><p class="nota" style="margin-top:12px">¿Es un pedido grande? <a class="enlace" href="#/presupuesto">Pide presupuesto</a> y te lo ajustamos.</p></aside></div></div>`;
 $('#cpc').value=cpCesta;
 $('#cWa').href=wa(['Hola, quiero hacer este pedido:',...cesta.map(l=>`- ${l.cant} × ${l.n}${l.ref?` (${l.ref})`:''}, ${l.color.toLowerCase()}${l.talla?`, talla ${l.talla}`:''}. ${l.per.join('. ')}. ${eur(red(l.precio*l.cant))}`),`Prendas: ${eur(suma())}`,r?(r.gratis?`Envío gratis a ${r.pueblo} (${cpCesta})`:r.aparte?`Envío a ${cpCesta}: por confirmar`:`Envío a ${cpCesta}: ${eur(r.precio)}`):'',cesta.some(l=>!l.sin)?'Os mando el logo por aquí.':''].filter(Boolean).join('\n'));
 $$('.lc .cant',cont).forEach(el=>ponCant(el,v=>{cesta[+el.dataset.l].cant=v;guardar();verCesta()}));
 $$('[data-q]',cont).forEach(b=>b.addEventListener('click',()=>{cesta.splice(+b.dataset.q,1);guardar();verCesta()}));
 $$('[data-sl]',cont).forEach(e=>e.addEventListener('change',async()=>{const f=e.files&&e.files[0],l=cesta[+e.dataset.sl];if(!f||!l)return;try{ponLogo(l,+e.dataset.k,await logoDe(f))}catch(x){return avisar(x.message)}guardar();if(!e.isConnected)return;const y=scrollY;verCesta();scrollTo(0,y);const n=$(`[data-sl="${e.dataset.sl}"][data-k="${e.dataset.k}"]`,cont);if(n)n.focus({preventScroll:true});avisar('Logo subido')}));
};

/* ---------- pedido ---------- */
const CAMPOS=[['nombre','Nombre y apellidos','name'],['tel','Teléfono','tel'],['correo','Correo electrónico','email'],['dir','Dirección','street-address'],['cp','Código postal','postal-code'],['pueblo','Localidad','address-level2']];
const finalizar=()=>{
 if(!cesta.length)return verCesta();
 cont.innerHTML=`<div class="wrap">${miga([['Cesta','#/cesta'],['Finalizar pedido']])}<div class="tit"><h1>Finalizar pedido</h1></div><div class="ces"><form class="form" id="ped" novalidate>${CAMPOS.map(([k,t,a])=>`<label class="campo${k==='nombre'||k==='dir'?' an':''}">${t}<input name="${k}" autocomplete="${a}" ${k==='tel'?'type="tel"':k==='correo'?'type="email"':k==='cp'?'inputmode="numeric" maxlength="5"':''} required></label>`).join('')}<label class="campo an">¿Algo que debamos saber? <textarea name="nota" rows="3"></textarea></label><p class="aviso mal an" id="pErr" role="alert" hidden></p><button class="btn rojo an" id="pagar">Pagar con tarjeta</button><p class="nota an">Esto es una muestra: no se cobra nada. Al pulsar verás la confirmación del cliente y cómo te llega el pedido a ti.</p></form>
 <aside class="res"><h2>Tu pedido</h2><div id="tt">${totales(mirarCP(cpCesta))}</div>${cesta.map(l=>`<p class="nota">${l.cant} × ${esc(l.n)}, ${esc(l.color.toLowerCase())}${l.talla?', talla '+esc(l.talla):''}</p>`).join('')}${avisoLogos(1)}</aside></div></div>`;
 const f=$('#ped');f.cp.value=cpCesta;f.cp.addEventListener('input',()=>{const r=mirarCP(f.cp.value);$('#tt').innerHTML=totales(r);if(r&&r.gratis&&!f.pueblo.value)f.pueblo.value=r.pueblo;if(r){cpCesta=f.cp.value.trim();try{localStorage.setItem('ms-cp-29dic',cpCesta)}catch(e){}}});
 f.addEventListener('submit',async e=>{e.preventDefault();const d=Object.fromEntries(new FormData(f)),fal=CAMPOS.find(([k])=>!String(d[k]).trim()||(k==='correo'&&!/^\S+@\S+\.\S+$/.test(d[k]))||(k==='cp'&&!mirarCP(d[k]))||(k==='tel'&&String(d[k]).replace(/\D/g,'').length<9));
  if(fal){const x=$('#pErr');x.textContent=`Revisa este dato: ${fal[1].toLowerCase()}.`;x.hidden=false;f[fal[0]].focus();return}
  if(mirarCP(d.cp).aparte){const x=$('#pErr');x.innerHTML='Para Baleares, Canarias, Ceuta y Melilla te confirmamos antes el envío. <a href="#/cesta">Vuelve a la cesta</a> y mándanos el pedido por WhatsApp.';x.hidden=false;return}
  $('#pagar').disabled=true;$('#pagar').textContent='Preparando los archivos…';await recibido(d)});
};
const recibido=async d=>{
 const r=mirarCP(d.cp),L=cesta.map(l=>({...l})),t=totales(r);
 const archs=[];for(const l of L){const a=(l.orig||[]).filter(o=>o.src).map(o=>({n:o.n,t:(o.z?'Logo '+o.z.toLowerCase():'Archivo original')+': '+o.n,u:o.src}));if(l.caras&&window.PERS)for(const c of l.caras.filter(c=>c.src)){try{const x=await window.PERS.produccion(c);a.push({n:x.nombre,t:`Para imprimir, ${c.cara==='f'?'delante':'detrás'}: ${num(c.an)} × ${num(c.al)} cm`,u:URL.createObjectURL(x.blob)})}catch(e){}}archs.push(a)}
 // en la tienda de verdad la cesta se vacia al pagar: aqui tambien
 cesta=[];guardar();if(window.PERS&&L.some(l=>l.caras))window.PERS.limpiar();
 const dir=`<p><b>${esc(d.nombre)}</b></p><p>${esc(d.tel)}</p><p style="overflow-wrap:anywhere">${esc(d.correo)}</p><p>${esc(d.dir)}</p><p>${esc(d.cp)} ${esc(d.pueblo)}</p>${d.nota?`<p style="margin-top:8px">Nota: ${esc(d.nota)}</p>`:''}`;
 cont.innerHTML=`<div class="wrap">${miga([['Pedido de muestra']])}<div class="tit"><h1>Pedido de muestra hecho</h1></div>
 <p>No se ha cobrado nada ni se ha enviado ningún correo. Aquí tienes las dos partes: lo que ve quien compra y lo que recibe la tienda.</p>
 <div class="ch partes"><button type="button" data-w="cli" class="on" aria-pressed="true">Lo que ve tu cliente</button><button type="button" data-w="tda" aria-pressed="false">Lo que te llega a ti</button></div>
 <div class="ces" data-p="cli"><div><div class="gracias"><h2>¡Gracias, ${esc(d.nombre.trim().split(/\s+/)[0])}! Hemos recibido tu pedido</h2><p>Te mandamos el resumen a <span style="overflow-wrap:anywhere">${esc(d.correo)}</span>. Si quieres cambiar algo, <a class="enlace" href="${wa('Hola, acabo de hacer un pedido y quiero comentaros una cosa.')}" target="_blank" rel="noopener">escríbenos por WhatsApp</a>.</p></div><div class="ped">${L.map((l,i)=>lineaCesta(l,i,1)).join('')}</div></div>
 <aside class="res"><h2>Entrega</h2>${dir}<div style="margin-top:16px">${t}</div><a class="btn rojo full" href="#/tienda">Seguir comprando</a></aside></div>
 <div class="ces" data-p="tda" hidden><div><p style="margin-bottom:16px">Este es el aviso que recibe la tienda, por correo y en su panel, con los datos del cliente y los archivos listos para imprimir.</p><div class="ped">${L.map((l,i)=>`<div>${lineaCesta(l,i,2)}${archs[i].length?`<div class="arch" style="padding-bottom:16px">${archs[i].map(a=>`<a href="${a.u}" download="${esc(a.n)}">${esc(a.t)}</a>`).join('')}</div>`:''}</div>`).join('')}</div></div>
 <aside class="res"><h2>Cliente</h2>${dir}<div style="margin-top:16px">${t}</div></aside></div></div>`;
 scrollTo(0,0);$('.partes').addEventListener('click',e=>{const b=e.target.closest('[data-w]');if(!b)return;$$('.partes button').forEach(x=>{const on=x===b;x.classList.toggle('on',on);x.setAttribute('aria-pressed',on)});$$('[data-p]',cont).forEach(x=>{x.hidden=x.dataset.p!==b.dataset.w})});
};

/* ---------- probador ---------- */
const TOPES={arriba:['vertice-01','streetwear-01','streetwear-05','streetwear-07','streetwear-06','streetwear-03','streetwear-02','streetwear-04','workwear-02','workwear-01','sportswear-05','corporate-01','corporate-02','essential-13','essential-02','essential-03'],abajo:['workwear-03','workwear-04','corporate-03','essential-10','sportswear-04'],encima:['essential-04','essential-07','essential-08','essential-09'],cabeza:['complementos-04','essential-11','essential-12']};
/* Maniqui en centimetros (1,80 m): coronilla en 19, hombro en 47, cintura en 90 y suelo en 200.
   CUELLO: centro del cuello y altura del hombro (tanto por ciento de la foto) y borde de delante del escote, de izquierda a derecha. Un punto repetido hace pico. */
const CUELLO={
'vertice-01':[52.5,8,[[40.5,1],[41.5,6],[44,12],[48,16.5],[54.5,24],[54.5,24],[60.5,15.5],[63,9],[60.5,2.5]]],
'streetwear-01':[50,14,[[28,2.5],[30,8],[40,13.5],[48.5,18],[48.5,18],[59,14.5],[70,9],[73,3.5]]],
'streetwear-05':[53,3,[[39,1.8],[43,5.2],[49.5,8.2],[56,8.6],[62,7.2],[63.6,3.6]]],
'streetwear-07':[50,12,[[27.5,2.5],[29,6],[36,10.3],[43,13.6],[50,15.2],[57,13.6],[65,10],[70.5,6],[71,2.5]]],
'streetwear-06':[51.5,2,[[40,.8],[42.5,4.4],[47,7],[52,7.8],[57,7],[61,4.6],[62.5,1.2]]],
'streetwear-03':[57,11,[[47,1.5],[45.8,6],[46.6,11],[50,15],[56.5,18.3],[60,22],[60,22],[64,17],[67.5,12.5],[67.2,7],[65,2.2]]],
'streetwear-02':[48,8,[[37.3,1],[38,4.8],[43,6.3],[48,6.1],[54,5.4],[58.4,3.8],[58.9,1]]],
'streetwear-04':[53,7,[[41,1.4],[46,4.2],[50,9],[54,13.7],[54,13.7],[58.5,9],[62,6],[64.5,2.8]]],
'workwear-02':[50.5,8,[[39,2.8],[41,8],[44,11.6],[49,14.2],[54,18],[58,23.6],[58,23.6],[60.5,17],[62,13.5],[60,8],[58,3.4]]],
'workwear-01':[54.5,7,[[40.5,1.5],[43,6],[46,11],[52,13.2],[57,17],[60.5,20],[60.5,20],[64,15],[67.3,11],[67,7],[64.5,3.6]]],
'sportswear-05':[57.5,3,[[45,.8],[46.5,5],[51.5,9.2],[59.5,11],[66,9],[69,5],[68,2.6]]],
'corporate-01':[53.5,7,[[43.5,1.2],[44,6],[45.6,10],[50,14],[57.5,18.6],[57.5,18.6],[62,13],[64.5,10],[63.5,6],[61,2.2]]],
'corporate-02':[53,3,[[41.8,.8],[45.5,5.5],[52,13],[59.6,20.8],[59.6,20.8],[62.5,15],[64.5,9],[64.8,4],[63.6,2.4]]],
'essential-13':[50.5,6,[[42.5,1],[44.5,5],[45.8,8.6],[45.8,8.6],[50,9.2],[54,8.6],[56.5,5.5],[58.5,1.5]]],
'essential-02':[54,3,[[42.5,.6],[49,6],[54,11.5],[61,20.6],[61,20.6],[63.5,13],[64.5,7],[64,3]]],
'essential-03':[56,3,[[46,1.8],[49,7],[55,13],[60.6,19.8],[60.6,19.8],[63.5,13],[65.5,7.5],[65.5,3]]]};
// lo que va encima de la ropa: alto en cm, donde empieza, centro, ensanche y trozo que se ve (el resto es el interior de la prenda)
const ENCIMA={
'essential-04':[76,45.5,54,1.18,[[27,-2],[27,-2],[27.3,.5],[31,6],[37,11],[45,14.6],[55,16],[66,15.6],[72,13.8],[76,10],[77.4,6.5],[77,3],[76,2.6],[76,2.6],[103,2.6],[103,2.6],[103,103],[103,103],[-3,103],[-3,103],[-3,57],[-3,57],[5,55.5],[8,52],[13,45],[15,35],[14.4,25],[14,17],[12.6,9],[10.5,3],[10.5,-2],[10.5,-2]]],
'essential-07':[106,51.5,56,1.18,[[-3,9.7],[30,9.7],[50,10.4],[70,11.3],[84,12.4],[103,12.4],[103,12.4],[103,103],[103,103],[-3,103],[-3,103]],1],
'essential-08':[36,88,50,1.02],
'essential-09':[62,87,50,1.17]};
// gorros: ancho en cm, giro, punto que cae en la frente y, en el de chef, la parte de delante de la cinta
const GORRO={'complementos-04':[24.2,3,41,66],'essential-11':[21.6,20,57,40],'essential-12':[31,12,53,87,[[-3,-3],[103,-3],[103,-3],[103,79.4],[103,79.4],[82,79.2],[82,79.2],[80,77.3],[75,76.5],[66,77],[57,78.5],[48,81.3],[40,84.5],[33,88.5],[27,93],[24.3,97],[24.3,97],[-3,97],[-3,97]]]};
const n1=v=>+v.toFixed(2),curva=q=>q.map(([x,y],i)=>!i?'M'+n1(x)+' '+n1(y):i===q.length-1?'L'+n1(x)+' '+n1(y):'Q'+[x,y,(x+q[i+1][0])/2,(y+q[i+1][1])/2].map(n1).join(' ')).join('');
const vestir=(L,col)=>{const S=(k)=>L[k].s,A=(s,c)=>(C.prop[s]||{})[c.id],img=(f,x,y,w,h,m='')=>'<image href="'+f+'" x="'+n1(x)+'" y="'+n1(y)+'" width="'+n1(w)+'" height="'+n1(h)+'" preserveAspectRatio="none" '+m+'/>',foto=(s,c)=>'im/look/'+s+'__'+c.id+'.webp';
 const recorte=(id,q,x,y,w,h)=>'<clipPath id="'+id+'"><path d="'+curva(q.map(([a,b])=>[x+a*w/100,y+b*h/100]))+'Z"/></clipPath>';
 let o='',d='';
 // base y pies
 const ab=S('abajo'),ca=col('abajo'),ha=ALTO(P[ab]),ya=Math.min(90,195-ha),wa_=ha*A(ab,ca),xa=-wa_/2,pf=C.pies[ab];
 o+='<ellipse cx="0" cy="199.5" rx="31" ry="4.6" fill="url(#mqB)"/><ellipse cx="0" cy="198.6" rx="31" ry="4.4" fill="url(#mqP)"/>';
 const baja=Math.max(pf[1],pf[3]);[['izq',pf[0],pf[1],155,.632],['der',pf[2],pf[3],160,.36]].forEach(([n,x,y,w,c])=>{const e=9.6,W=w/e,H=290/e,s=199.5-(baja-y)*ha*.55;o+='<ellipse cx="'+n1(xa+x*wa_)+'" cy="'+n1(s-.6)+'" rx="7" ry="1.5" fill="#000" opacity=".16"/>'+img('im/maniqui/pie-'+n+'.webp',xa+x*wa_-W*c,s-H,W,H)});
 o+=img(foto(ab,ca),xa,ya,wa_,ha);
 // arriba, con la cabeza saliendo por el escote
 const ar=S('arriba'),cr=col('arriba'),[cx,hy,bo]=CUELLO[ar],hr=ALTO(P[ar])/(1-hy/100),wr=hr*A(ar,cr),xr=-wr*cx/100,yr=47-hr*hy/100;
 o+=img(foto(ar,cr),xr,yr,wr,hr);
 const e=S('encima');if(e){const c=col('encima'),[h,y,x0,en,q,tir]=ENCIMA[e],w=h*A(e,c)*en,x=-w*x0/100;
  if(tir){const b=y+h*.1,l=x+w*.305,r=x+w*.815;[[l,-7.4],[r,7.4]].forEach(([a,t],i)=>{o+='<path d="M'+n1(a)+' '+n1(b+1.5+i*2)+'L'+n1(t)+' 46.5" stroke="'+c.h[0]+'" stroke-width="2.3" fill="none"/><path d="M'+n1(a+1.1)+' '+n1(b+1.5+i*2)+'L'+n1(t+1.1)+' 46.5" stroke="#000" stroke-width=".25" opacity=".28" fill="none"/>'})}
  if(q)d+=recorte('mqE',q,x,y,w,h);o+=img(foto(e,c),x,y,w,h,q?'clip-path="url(#mqE)"':'')}
 const bp=bo.map(([a,b])=>[xr+a*wr/100,yr+b*hr/100]),u=bp[bp.length-1];
 d+='<clipPath id="mqN"><path d="M-4.7 0H4.7V47.5L11 51.4L14.8 56V70H-14.8V56L-11 51.4L-4.7 47.5Z"/></clipPath><clipPath id="mqC"><path d="'+curva(bp)+'L'+n1(u[0])+' '+n1(Math.min(u[1],48))+'L30 '+n1(Math.min(u[1],48))+'L30 0L-30 0L-30 '+n1(Math.min(bp[0][1],48))+'Z"/></clipPath>';
 o+='<g clip-path="url(#mqC)">'+img('im/maniqui/cabeza.webp',-15.25,19,30.5,45)+'<g clip-path="url(#mqN)">'+[[3.4,.05],[2.2,.07],[1.1,.1]].map(([w,a])=>'<path d="'+curva(bp)+'" fill="none" stroke="#000" stroke-width="'+w+'" opacity="'+a+'"/>').join('')+'</g></g>';
 const g=S('cabeza');if(g){const c=col('cabeza'),[w,gi,ax,ay,q]=GORRO[g],h=w/A(g,c),x=-w*ax/100,y=28.5-h*ay/100;if(q)d+=recorte('mqG',q,x,y,w,h);o+='<g transform="rotate('+gi+' 0 28.5)">'+img(foto(g,c),x,y,w,h,q?'clip-path="url(#mqG)"':'')+'</g>'}
 return'<defs><linearGradient id="mqP" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#cfd2d7"/><stop offset=".45" stop-color="#fbfbfc"/><stop offset="1" stop-color="#c4c8ce"/></linearGradient><linearGradient id="mqB" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#8f949c"/><stop offset=".5" stop-color="#c9ccd2"/><stop offset="1" stop-color="#878c94"/></linearGradient>'+d+'</defs>'+o};
const ALTO=p=>{const f=p.t.filas,t=p.t.tallas,k=Math.max(0,t.findIndex(x=>/^M$|\/M$|^42$/.test(x)));return(f.Largo||f.Alto||f['Largo pantalón'])[k]};
const PAREJA={'corporate-01':['corporate-03',null],'corporate-02':['corporate-03',null],'corporate-03':['corporate-03',null],'essential-13':['essential-10','essential-12'],'essential-10':['essential-10','essential-11'],'vertice-01':['workwear-03','complementos-04'],'workwear-03':['workwear-03','complementos-04'],'workwear-02':['workwear-03',null],'sportswear-05':['sportswear-04','complementos-04'],'essential-02':['essential-10',null],'essential-03':['essential-10',null]};
let L={arriba:{s:'streetwear-01',c:null},abajo:{s:'workwear-04',c:null},encima:{s:null,c:null},cabeza:{s:'complementos-04',c:null}};
const ponLook=s=>{if(!P[s])return;if(TOPES.encima.includes(s)){const[a,b,g]={'essential-04':['workwear-01','corporate-03',null],'essential-07':['essential-13','essential-10','essential-12']}[s]||['corporate-01','corporate-03',null];L={arriba:{s:a,c:null},abajo:{s:b,c:null},encima:{s,c:null},cabeza:{s:g,c:null}};return}const par=PAREJA[s]||['workwear-04','complementos-04'];const sup=TOPES.arriba.includes(s)?s:s==='essential-10'?'essential-13':s==='workwear-03'?'workwear-02':s==='sportswear-02'||s==='sportswear-01'?'sportswear-05':s==='essential-01'?'essential-02':s==='corporate-03'?'corporate-01':'streetwear-06';L={arriba:{s:sup,c:null},abajo:{s:par[0],c:null},encima:{s:null,c:null},cabeza:{s:TOPES.cabeza.includes(s)?s:par[1],c:null}}};
const colorLook=(k)=>{const l=L[k];if(!l.s)return null;const p=P[l.s],hay=p.c.filter(c=>(C.prop[p.s]||{})[c.id]);return hay.find(c=>c.id===l.c)||hay.find(c=>c.id===C.ini[l.s])||hay[0]};
const probador=s=>{
 if(s)ponLook(s);let pes=TOPES.encima.includes(s)?'encima':'arriba',cerca=false,vez=0;
 cont.innerHTML=`<div class="wrap">${miga([['Probador y looks']])}<div class="tit"><h1>Probador y looks</h1></div><div id="pVest"></div>
 <section class="sec" id="combina"><div class="tit"><h2>Combina varias prendas</h2></div><div class="prob"><div class="maniqui" id="man"><svg viewBox="-50 0 100 208" role="img" id="mqS"></svg><button type="button" class="mq-z" id="mqZ"></button></div><div><div class="pasos-p" role="tablist">${[['arriba','Arriba'],['abajo','Abajo'],['encima','Peto y delantal'],['cabeza','Cabeza']].map(([k,t])=>`<button type="button" role="tab" data-k="${k}">${t}</button>`).join('')}</div><div class="elig" id="elig"></div><div class="et" id="lcT" style="margin:18px 0 9px;font-weight:700"></div><div class="puntos" id="lc"></div><div class="piezas" id="piezas"></div></div></div></section>
 <section class="sec" style="padding-top:0"><div class="tit"><h2>Looks completos</h2></div><div id="pPasa"></div></section></div>`;
 window.EFECTOS.vestidor($('#pVest'),{s,pasa:x=>{ponLook(x);pintar()}});window.EFECTOS.pasarela($('#pPasa'));
 const zoom=()=>{$('#man').classList.toggle('cerca',cerca);$('#mqZ').textContent=cerca?'Ver entero':'Ver de cerca'};
 const pintar=()=>{
  $$('#combina .pasos-p button').forEach(b=>{const on=b.dataset.k===pes;b.classList.toggle('on',on);b.setAttribute('aria-selected',on)});
  const l=L[pes],mini=x=>{const p=P[x],c=x===l.s?colorLook(pes):p.c.find(c=>c.id===C.ini[x]&&(C.prop[x]||{})[c.id])||p.c.find(c=>(C.prop[x]||{})[c.id]);return`im/look/${x}__${c.id}.webp`};
  $('#elig').innerHTML=TOPES[pes].map(x=>`<button type="button" data-s="${x}" class="${x===l.s?'on':''}" aria-pressed="${x===l.s}"><span class="mi"><img src="${mini(x)}" alt="" loading="lazy"></span>${esc(P[x].n)}</button>`).join('')+(pes==='cabeza'||pes==='encima'?`<button type="button" data-s="" class="${l.s?'':'on'}" aria-pressed="${!l.s}"><span class="mi">${ico('x').replace('<svg','<svg width="34" height="34"')}</span>Sin nada</button>`:'');
  const c=colorLook(pes);$('#lcT').textContent=c?'Color: '+c.n:'';$('#lcT').hidden=!c;
  $('#lc').innerHTML=l.s?P[l.s].c.filter(x=>(C.prop[l.s]||{})[x.id]).map(x=>`<button type="button" class="pt${x.h[1]?' dos':''}${x===c?' on':''}" style="--a:${x.h[0]};--b:${x.h[1]||x.h[0]}" data-c="${x.id}" aria-label="${esc(x.n)}" title="${esc(x.n)}"></button>`).join(''):'';
  const dib=vestir(L,colorLook),mio=++vez,pon=()=>{if(mio===vez&&$('#mqS')&&!puesto){puesto=true;$('#mqS').innerHTML=dib}};let puesto=false;Promise.all([...new Set(dib.match(/im\/[^"]+\.webp/g))].map(u=>new Promise(r=>{const i=new Image();i.onload=i.onerror=r;i.src=u}))).then(pon);setTimeout(pon,2500);$('#mqS').setAttribute('aria-label','Maniquí con '+['arriba','abajo','encima','cabeza'].map(k=>{const c=colorLook(k);return c?P[L[k].s].n.toLowerCase()+' en '+c.n.toLowerCase():''}).filter(Boolean).join(', '));zoom();
  let t=0;$('#piezas').innerHTML=['cabeza','arriba','encima','abajo'].map(k=>{const c=colorLook(k);if(!c)return'';const p=P[L[k].s];t+=desdeLogo(p);return`<div class="pieza"><img src="im/look/${p.s}__${c.id}.webp" alt=""><div><b>${esc(p.n)}</b><span>${esc(c.n)}, ${varia(p)?'desde ':''}${eur(desdeLogo(p))}</span></div><button type="button" class="btn borde" data-rap="${p.s}" data-col="${c.id}" aria-label="${p.t.tallas.length>1?'Elegir talla de':'Añadir'} ${esc(p.n.toLowerCase())}">${p.t.tallas.length>1?'Elegir talla':'Añadir'}</button></div>`}).join('')+`<div class="tot" style="border-top:0;margin-top:4px"><span>Conjunto con un logo en cada prenda, desde</span><b>${eur(red(t))}</b></div>`;
 };
 $('#combina .pasos-p').addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(b){pes=b.dataset.k;cerca=pes==='cabeza';pintar()}});
 $('#mqZ').addEventListener('click',()=>{cerca=!cerca;zoom()});
 $('#elig').addEventListener('click',e=>{const b=e.target.closest('[data-s]');if(b){L[pes]={s:b.dataset.s||null,c:null};pintar()}});
 $('#lc').addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(b){L[pes].c=b.dataset.c;pintar()}});
 pintar();
};

/* ---------- trabajos, presupuesto y contacto ---------- */
const trabajos=()=>{cont.innerHTML=`<div class="wrap">${miga([['Trabajos']])}<div class="tit"><h1>Trabajos hechos en el taller</h1></div><div class="ch" id="tCat" style="margin-bottom:18px">${TCAT.map(([k,t])=>`<button type="button" data-k="${k}">${t}</button>`).join('')}</div><div class="trab" style="padding-bottom:40px"></div><div class="ayuda" style="margin:0 0 64px"><div><h3>¿Quieres algo parecido?</h3><p>Diséñala tú en la web o mándanos tu idea y te decimos cómo quedaría.</p></div><div class="bts"><a class="btn rojo" href="#/disena">Diseña tu camiseta</a><a class="btn borde" href="${wa('Hola, he visto vuestros trabajos y quiero algo parecido.')}" target="_blank" rel="noopener">Escribir por WhatsApp</a></div></div></div>`;
 let k='',l=TRAB;const pinta=()=>{l=TRAB.filter(x=>!k||x[2]===k);$$('#tCat button').forEach(b=>{const on=b.dataset.k===k;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});$('.trab').innerHTML=l.map(([f,a],i)=>`<button type="button" data-i="${i}" aria-label="Ampliar: ${a}"><img src="im/web/trabajo-${f}.webp" alt="${a}" loading="lazy"></button>`).join('')};
 const ver=i=>{i=(i+l.length)%l.length;const[f,a]=l[i];abrir(a,`<img src="im/web/trabajo-${f}.webp" alt="${a}" class="visor"><div class="pc-ctl"><button type="button" data-p="${i-1}" aria-label="Trabajo anterior">${ico('izq')}</button><button type="button" data-p="${i+1}" aria-label="Trabajo siguiente">${ico('der')}</button><span>${i+1} de ${l.length}</span></div>`);$$('[data-p]',vent).forEach(b=>b.addEventListener('click',()=>ver(+b.dataset.p)))};
 $('#tCat').addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(b){k=b.dataset.k;pinta()}});
 $('.trab').addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(b)ver(+b.dataset.i)});pinta()};
const presupuesto=s=>{const p=P[s];
 cont.innerHTML=`<div class="wrap">${miga([['Presupuesto']])}<div class="tit"><h1>Pide tu presupuesto</h1></div><div class="dosc"><form class="form" id="fp" novalidate>
 <label class="campo">Tu nombre<input name="nombre" autocomplete="name" required></label><label class="campo">Empresa, club o colegio<input name="emp" autocomplete="organization"></label>
 <label class="campo">Teléfono o correo<input name="con" required></label><label class="campo">¿Cuántas prendas?<input name="can" inputmode="numeric" required></label>
 <label class="campo an">Prenda<select name="pre"><option value="">Aún no lo sé</option><option>Camiseta personalizada</option>${C.prendas.map(x=>`<option${x===p?' selected':''}>${esc(x.ref+' '+x.n)}</option>`).join('')}</select></label>
 <label class="campo">Colores y tallas<input name="col"></label><label class="campo">¿Para cuándo?<input name="fec"></label>
 <label class="campo">¿Dónde va el logo?<select name="zon"><option value="">Aún no lo sé</option><option>En el pecho</option><option>En la espalda</option><option>En el pecho y en la espalda</option><option>En otro sitio</option></select></label><label class="campo">Tu logo o diseño<input name="arc" type="file" accept=".png,.jpg,.jpeg,.webp,.svg,.pdf,.ai,.eps"></label>
 <label class="campo an">Cuéntanos qué quieres<textarea name="msg" rows="4"></textarea></label>
 <p class="aviso mal an" id="prE" role="alert" hidden></p><button class="btn rojo" name="v" value="wa">Enviar por WhatsApp</button><button class="btn borde" name="v" value="co">Enviar por correo</button></form>
 <aside class="lat"><h2>Para qué sirve</h2><p>Para pedidos de varias unidades, para mezclar prendas y para estampaciones de más de 35\u00a0×\u00a040\u00a0cm.</p><p>Si solo quieres una o dos prendas, te sale más rápido <a class="enlace" href="#/tienda">comprarlas en la tienda</a>.</p><div class="dato">${ico('movil')}<div><b>${TEL}</b>WhatsApp</div></div><div class="dato">${ico('correo')}<div><b>${CORREO}</b>Correo</div></div></aside></div></div>`;
 $('#fp').addEventListener('submit',e=>{e.preventDefault();const f=e.target,d=Object.fromEntries(new FormData(f)),m=$('#prE');
  if(!d.nombre.trim()||!d.con.trim()||!d.can.trim()){m.textContent='Nos falta tu nombre, un teléfono o correo y cuántas prendas quieres.';m.hidden=false;return}m.hidden=true;
  const t=['Hola, quiero un presupuesto.',`Nombre: ${d.nombre}`,d.emp&&`Empresa, club o colegio: ${d.emp}`,`Contacto: ${d.con}`,`Cantidad: ${d.can}`,d.pre&&`Prenda: ${d.pre}`,d.col&&`Colores y tallas: ${d.col}`,d.fec&&`Para cuándo: ${d.fec}`,d.zon&&`Logo: ${d.zon.toLowerCase()}`,d.msg&&`Qué quiero: ${d.msg}`,d.arc&&d.arc.name&&`Archivo: ${d.arc.name}, os lo adjunto aquí`].filter(Boolean).join('\n');
  if(e.submitter&&e.submitter.value==='co')location.href=`mailto:${CORREO}?subject=${encodeURIComponent('Presupuesto de ropa personalizada')}&body=${encodeURIComponent(t)}`;else window.open(wa(t),'_blank','noopener')})};
const contacto=()=>{cont.innerHTML=`<div class="wrap">${miga([['Contacto']])}<div class="tit"><h1>Contacto</h1></div><div class="dosc"><div class="lat"><p style="font-size:18px;margin-bottom:12px">Escríbenos con tu idea, aunque todavía no tengas el diseño hecho.</p>
 <a class="dato" href="${wa('Hola, quiero hacer una consulta.')}" target="_blank" rel="noopener">${ico('movil')}<div><b>${TEL}</b>WhatsApp</div></a><a class="dato" href="mailto:${CORREO}">${ico('correo')}<div><b>${CORREO}</b>Correo</div></a>${INSTA?`<a class="dato" href="https://www.instagram.com/${INSTA}/" target="_blank" rel="noopener">${ico('foto')}<div><b>@${INSTA}</b>Instagram</div></a>`:''}${TIKTOK?`<a class="dato" href="https://www.tiktok.com/@${TIKTOK}" target="_blank" rel="noopener">${ico('nota')}<div><b>@${TIKTOK}</b>TikTok</div></a>`:''}<div class="dato">${ico('sitio')}<div><b>Rubí (Barcelona)</b>Enviamos a toda España</div></div></div>
 <div class="caja zona" style="margin:0"><h3>¿Cuánto cuesta el envío?</h3><p>En Rubí y en nueve localidades de alrededor es gratis. En el resto de la península, ${eur(ENVIO)} por pedido. A Baleares, Canarias, Ceuta y Melilla, pregúntanos.</p>${formCP('cpk')}<p style="margin:12px 0 0"><button type="button" class="enlace" data-zona>Ver las localidades</button></p></div></div></div>`};
const LEG={aviso:'Aviso legal',privacidad:'Política de privacidad',cookies:'Política de cookies',envios:'Envíos y devoluciones'};
const legal=k=>{if(!LEG[k])return nada();cont.innerHTML=`<div class="wrap">${miga([[LEG[k]]])}<div class="tit"><h1>${LEG[k]}</h1></div><p style="max-width:44em;padding-bottom:72px">Este texto lo ponéis vosotros o vuestra gestoría. Cuando lo tengáis, va en esta página.</p></div>`};
const nada=()=>{cont.innerHTML=`<div class="wrap"><div class="vacio"><h1>Esta página no existe</h1><div class="bts"><a class="btn rojo" href="#/tienda">Ver la tienda</a></div></div></div>`};

/* ---------- rutas ---------- */
const RUTAS={'':portada,tienda,p:ficha,disena:(c,t)=>window.PERS.pintar(cont,c,t),legal,probador,trabajos,presupuesto,contacto,cesta:verCesta,finalizar};
const TIT={'':'Ropa personalizada en Rubí',tienda:'Tienda',disena:'Diseña tu camiseta',probador:'Probador y looks',trabajos:'Trabajos',presupuesto:'Presupuesto',contacto:'Contacto',cesta:'Cesta',finalizar:'Finalizar pedido'};
const altura={};let hAnt=null,atras=false;
const ir=()=>{$('#toast').hidden=true;const h=location.hash.replace(/^#\/?/,''),[r,...a]=h.split('/').map(decodeURIComponent);
 if(window.PERS&&window.PERS.salir)window.PERS.salir();cerrarPanel();if(vent.open)vent.close();
 (RUTAS[r]||nada)(...a);
 document.title=(r==='p'&&P[a[0]]?P[a[0]].n:r==='legal'&&LEG[a[0]]?LEG[a[0]]:r==='tienda'&&D[a[0]]?D[a[0]].n:TIT[r]||'MS Diseño Textil')+' | MS Diseño Textil';
 $$('#nav a[data-r]').forEach(x=>x.classList.toggle('on',x.dataset.r===(r==='p'?'tienda':r)));
 document.body.dataset.r=r;ponQ(r==='tienda'?F.q:'');
 scrollTo(0,atras?altura[h]||0:0);if(hAnt!==null&&!atras)cont.focus({preventScroll:true});hAnt=h;atras=false};
const arrancar=()=>{
 $('#claimsTop').innerHTML=`<ul>${CLAIMS.map(([i,a])=>`<li>${ico(i)}${a}</li>`).join('')}</ul>`;
 $('#nav').innerHTML=`<button type="button" class="x-pan" aria-label="Cerrar el menú">${ico('x')}</button><div><a class="desp" data-r="tienda" href="#/tienda">Tienda ${ico('abajo')}</a><div class="submenu">${C.deps.map(d=>`<a href="#/tienda/${d.id}">${d.n}</a>`).join('')}</div></div><a data-r="disena" href="#/disena">Diseña tu camiseta</a><a data-r="probador" href="#/probador">Probador y looks</a><a data-r="trabajos" href="#/trabajos">Trabajos</a><a data-r="presupuesto" href="#/presupuesto">Presupuesto</a><a data-r="contacto" href="#/contacto">Contacto</a>`;
 $('#pie').innerHTML=`<div class="wrap"><div><img class="lg" src="im/web/logo-cab.webp" alt="MS Diseño Textil" width="520" height="192" loading="lazy"><p>Personalización textil con impresión DTF, desde una sola unidad.</p><p>Rubí (Barcelona)</p></div><div><h3>Tienda</h3><ul>${C.deps.slice(0,4).map(d=>`<li><a href="#/tienda/${d.id}">${d.n}</a></li>`).join('')}</ul></div><div><h3>&nbsp;</h3><ul>${C.deps.slice(4).map(d=>`<li><a href="#/tienda/${d.id}">${d.n}</a></li>`).join('')}</ul></div><div><h3>Contacto</h3><ul><li><a href="${wa('Hola, quiero hacer una consulta.')}" target="_blank" rel="noopener">WhatsApp ${TEL}</a></li><li><a href="mailto:${CORREO}">${CORREO}</a></li>${INSTA?`<li><a href="https://www.instagram.com/${INSTA}/" target="_blank" rel="noopener">Instagram @${INSTA}</a></li>`:''}${TIKTOK?`<li><a href="https://www.tiktok.com/@${TIKTOK}" target="_blank" rel="noopener">TikTok @${TIKTOK}</a></li>`:''}<li><button type="button" data-como>Cómo se pide y se paga</button></li><li><button type="button" data-zona>Dónde es gratis el envío</button></li></ul></div></div><p class="fin"><span>MS Diseño Textil, Rubí. Muestra de trabajo: aquí no se cobra ni se envía nada.</span>${Object.entries(LEG).map(([k,t])=>`<a href="#/legal/${k}">${t}</a>`).join('')}</p>`;
 guardar();
 $('#avisoGratis').addEventListener('click',verZona);
 $('#abrirMenu').addEventListener('click',()=>panel($('#nav')));$('#velo').addEventListener('click',cerrarPanel);
 document.addEventListener('click',e=>{if(e.target.closest('.x-pan'))cerrarPanel()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')cerrarPanel()});
 document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#/"]');if(a){if(panelAb)cerrarPanel();if(a.getAttribute('href')===location.hash)scrollTo({top:0,behavior:'smooth'})}if(e.target.closest('[data-zona]'))verZona();if(e.target.closest('[data-como]'))abrir('Cómo se pide y se paga',comoSePide());if(e.target.closest('.saltar')){e.preventDefault();cont.focus()}});
 // el codigo postal se recuerda: al volver a pulsarlo se selecciona entero para escribir otro encima
 document.addEventListener('focusin',e=>{const i=e.target;if(i.matches('[data-cp] input')&&i.value)setTimeout(()=>i.select())});
 document.addEventListener('submit',e=>{if(!e.target.matches('[data-cp]'))return;e.preventDefault();const f=e.target,i=$('input',f),r=mirarCP(i.value),o=f.nextElementSibling;o.textContent=textoCP(r);o.hidden=false;o.classList.toggle('si',!!(r&&r.gratis));if(r){cpCesta=i.value.trim();try{localStorage.setItem('ms-cp-29dic',cpCesta)}catch(x){}if(i.id==='cpc'){verCesta();const n=$('#cpc').form.nextElementSibling;n.textContent=textoCP(r);n.hidden=false;n.classList.toggle('si',r.gratis)}}});
 $$('.busca').forEach(b=>b.addEventListener('submit',e=>{e.preventDefault();const q=$('input',b).value.trim();$('input',b).blur();F=vacios();F.q=q;depAct=undefined;if(/^#\/tienda\/?$/.test(location.hash))ir();else location.hash='#/tienda'}));
 $$('.busca input').forEach(i=>i.addEventListener('input',()=>{if(/^#\/tienda/.test(location.hash)&&tienda.pintar){F.q=i.value.trim();ponQ(i.value);tienda.pintar()}}));
 if('scrollRestoration'in history)history.scrollRestoration='manual';
 let y=0;addEventListener('scroll',()=>{y=scrollY},{passive:true});
 let porClic=false;document.addEventListener('click',()=>{porClic=true;setTimeout(()=>{porClic=false},60)},true);
 addEventListener('hashchange',()=>{if(hAnt!==null)altura[hAnt]=y;atras=!porClic;ir()});
 ir();
};
return{SITIO,cuadroLogo,logoDe,huella,traer,conLogo,arrancar,vale,valeDos,dosTallas,cabe,foto,inicial,agotado,C,P,$,$$,eur,num,red,esc,ico,wa,TAM,SUP1,SUP2,estampar,estado,desde,varia,sello,punto,puntos,anadir,avisar,abrir,leer,cargar,cant,ponCant,miga,formCP};
})();
