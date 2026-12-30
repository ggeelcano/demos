/* Personalizador de la camiseta: dos caras, medidas reales en centimetros, precio automatico y archivo de produccion a tamano real. */
window.PERS=(()=>{
'use strict';
const T=window.TIENDA,{C,$,$$,eur,num,red,esc,TAM,SUP1,SUP2,estampar}=T,K=C.camiseta;
const DPI=300,MIN=100,JUSTA=150;               // puntos por pulgada: por debajo de MIN no se deja comprar
const LETRAS=[['Archivo','800 1em Archivo'],['Estrecha','italic 800 1em "Barlow Condensed"'],['Clásica','700 1em Georgia'],['Máquina','700 1em "Courier New"']];
const UBI={lat:{n:'Pecho lateral',max:0,x:488.75,y:196},cen:{n:'Pecho centrado',max:1,x:380,y:168},gra:{n:'Delantero grande',max:2,min:2,x:380,y:160},esp:{n:'Espalda centrada',max:4,x:380,y:128}};
const nuevo=()=>({color:K.c.find(c=>c.id==='WH')||K.c[0],talla:'M',cant:1,act:'f',f:{u:'lat',t:0,d:null},b:{u:null,t:2,d:null},hist:[]});
let st=nuevo(),raiz=null;
const esc1=(e=st)=>450/K.ancho[K.tallas.indexOf(e.talla)]*1.16;            // px por cm en la foto de 760 de ancho
const zona=(k,m=st)=>{const s=m[k];if(!s.u)return null;const u=UBI[s.u],e=esc1(m),t=TAM[s.t];return{x:u.x-t.w*e/2,y:u.y,w:t.w*e,h:t.h*e,e,t}};
const clon=()=>JSON.parse(JSON.stringify({f:{u:st.f.u,t:st.f.t,d:st.f.d&&{...st.f.d,src:0}},b:{u:st.b.u,t:st.b.t,d:st.b.d&&{...st.b.d,src:0}}}));
const apuntar=()=>{st.hist.push({...clon(),sf:st.f.d&&st.f.d.src,sb:st.b.d&&st.b.d.src});if(st.hist.length>40)st.hist.shift()};
// lo que ocupa el dibujo ya girado, y lo ancho que puede ser para caber en un tamano
const giro=g=>{const a=(g||0)*Math.PI/180;return[Math.abs(Math.cos(a)),Math.abs(Math.sin(a))]};
const ocupa=d=>{const[c,s]=giro(d.g);return{w:d.an*(c+s/d.r),h:d.an*(s+c/d.r)}};
const maxAn=(d,t)=>{const[c,s]=giro(d.g);return Math.min(t.w/(c+s/d.r),t.h/(s+c/d.r))};
const entre=(v,a,b)=>Math.max(a,Math.min(b,v));
const iman=g=>{g=((g+180)%360+360)%360-180;for(const x of [-180,-90,-45,0,45,90,180])if(Math.abs(g-x)<4)return x===-180?180:x;return Math.round(g)};
const girado=d=>d.g?`, girado ${Math.abs(d.g)}° a la ${d.g>0?'derecha':'izquierda'}`:'';
// el dibujo no puede salirse del tamano contratado: ni por medida ni por sitio
const encaja=k=>{const d=st[k].d;if(!d||!st[k].u)return;const t=TAM[st[k].t];d.an=Math.max(1,Math.min(d.an,maxAn(d,t)));const al=d.an/d.r,q=ocupa(d);d.x=entre(d.x,-(t.w-q.w)/2,(t.w-q.w)/2);d.y=entre(d.y+al/2,q.h/2,t.h-q.h/2)-al/2};
const alto=d=>d.an/d.r;
const ppp=d=>d.vec?Infinity:d.w/(d.an/2.54);
const calidad=d=>{const p=ppp(d);return p<MIN?'mal':p<JUSTA?'justa':'bien'};
const precio=()=>{const a=st.f.u?st.f.t:null,b=st.b.u?st.b.t:null;return{a,b,...estampar(K.precio,a,b)}};
const colocarNuevo=k=>{const d=st[k].d,t=TAM[st[k].t];st[k].tope=false;if(!d)return;d.an=maxAn(d,t);d.x=0;d.y=st[k].u==='lat'||st[k].u==='cen'?(t.h-alto(d))/2:-999;encaja(k)};
// tamano siguiente al que se puede pasar cuando el dibujo ya no crece mas
const siguiente=k=>{const s=st[k];if(k==='b')return s.t<4?{u:'esp',t:s.t+1}:null;return s.u==='lat'||(s.u==='cen'&&s.t<1)?{u:'cen',t:1}:s.u==='cen'?{u:'gra',t:2}:null};
const enTope=k=>{const s=st[k];return!!s.u&&!!s.d&&s.d.an>=maxAn(s.d,TAM[s.t])-.05};
const llega=(k,an)=>{const s=st[k];s.tope=enTope(k)&&an>maxAn(s.d,TAM[s.t])+.05};
const textoTope=k=>{const s=st[k];if(!s.tope||!enTope(k))return'';const n=siguiente(k);
 if(!n)return`<div class="tope">${k==='f'?'Es lo máximo que va delante.':'Es el tamaño más grande que estampamos por la web.'}</div>`;
 const t=TAM[n.t],an=maxAn(s.d,t),p=precio(),q=k==='f'?estampar(K.precio,n.t,p.b):estampar(K.precio,p.a,n.t),mas=red(q.total-p.total),otra=n.u!==s.u?UBI[n.u].n:'';
 return`<div class="tope">Tope del tamaño ${TAM[s.t].n.toLowerCase()}. <button type="button" data-mas="${k}">${otra||'Pasar a '+t.n.toLowerCase()}: <span class="nw">${num(an)} × ${num(an/s.d.r)} cm${mas>0?',</span> <span class="nw">+'+eur(mas):''}</span></button></div>`};
const crece=k=>{const n=siguiente(k);if(!n)return;apuntar();st[k].u=n.u;st[k].t=n.t;st.act=k;colocarNuevo(k);pintarTodo()};
const oscuro=h=>{const n=parseInt(h.slice(1),16);return .299*(n>>16)+.587*(n>>8&255)+.114*(n&255)<120};

/* ---------- texto como dibujo ---------- */
const pintarTexto=async(x,px)=>{const f=LETRAS[x.l][1];try{await document.fonts.load(f.replace('1em','40px'),x.t)}catch(e){}
 const c=document.createElement('canvas'),g=c.getContext('2d'),H=px||320;g.font=f.replace('1em',H+'px');const m=g.measureText(x.t||' '),a=m.actualBoundingBoxAscent||H*.75,b=m.actualBoundingBoxDescent||0,iz=m.actualBoundingBoxLeft||0,de=m.actualBoundingBoxRight||m.width;
 c.width=Math.max(4,Math.ceil(iz+de)+4);c.height=Math.max(4,Math.ceil(a+b)+4);g.font=f.replace('1em',H+'px');g.fillStyle=x.c;g.fillText(x.t,iz+2,a+2);return c};
const ponTexto=async(k,x)=>{const c=await pintarTexto(x),d=st[k].d,r=c.width/c.height,ant=d&&d.tx?{al:alto(d),x:d.x,y:d.y,g:d.g}:null;
 st[k].d={src:c.toDataURL('image/png'),n:`Texto «${x.t}»`,w:c.width,h:c.height,r,vec:true,tx:x,an:0,x:0,y:0};if(ant){st[k].d.g=ant.g;st[k].d.an=ant.al*r;st[k].d.x=ant.x;st[k].d.y=ant.y;encaja(k)}else colocarNuevo(k)};

/* ---------- subir imagen ---------- */
const subir=async(k,f)=>{
 if(!/^image\/(png|jpeg|webp|svg\+xml)$/.test(f.type))return aviso(k,'Ese archivo no se puede colocar aquí. Súbelo en PNG, JPG o SVG, o mándanoslo por WhatsApp y lo preparamos.');
 if(f.size>25*1048576)return aviso(k,'El archivo pesa más de 25 MB. Mándanoslo por WhatsApp o por correo.');
 let i,src;try{src=await T.leer(f);i=await T.cargar(src)}catch(e){return aviso(k,'No hemos podido abrir la imagen. Prueba con otra.')}
 const vec=/svg/.test(f.type),w=i.naturalWidth||1000,h=i.naturalHeight||1000;apuntar();
 st[k].d={src,n:f.name,w,h,r:w/h,vec,an:0,x:0,y:0,fondo:!vec&&conFondo(i)};if(!st[k].u)st[k].u=k==='f'?'lat':'esp';colocarNuevo(k);st.act=k;pintarTodo()};
// si las cuatro esquinas son opacas, la imagen lleva fondo y se estamparia con el
const conFondo=i=>{const c=document.createElement('canvas');c.width=c.height=24;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(i,0,0,24,24);try{return[[0,0],[23,0],[0,23],[23,23]].every(([x,y])=>g.getImageData(x,y,1,1).data[3]>250)}catch(e){return false}};
const aviso=(k,t)=>{const e=$(`#av-${k}`);if(e){e.innerHTML=t?`<p class="aviso mal">${esc(t)} <a href="${T.wa('Hola, os mando un archivo para una camiseta.')}" target="_blank" rel="noopener">Escribir por WhatsApp</a></p>`:''}};

/* ---------- pantalla ---------- */
const cara=k=>`<div class="cara" data-cara="${k}"><h3>${k==='f'?'Delante':'Detrás'}</h3><div class="tee" id="tee-${k}"></div><div class="med" id="med-${k}"></div></div>`;
const pintar=(c,col,ta)=>{raiz=c;const cc=K.c.find(x=>x.id===col);if(cc)st.color=cc;if(K.tallas.includes(ta))st.talla=ta;c.innerHTML=`<div class="wrap">${T.miga([['Diseña tu camiseta']])}<div class="tit"><h1>Diseña tu camiseta</h1></div>
<div class="pers"><div class="esc"><div class="caras">${cara('f')}${cara('b')}</div><button type="button" class="btn borde ver3" id="ver3">Verla en 3D</button><div class="aju" id="aju"></div></div>
<div class="pasos">
 <div class="paso"><h2>Color <span id="pC"></span></h2><div class="sw" id="sw">${K.c.map(c=>`<button type="button" data-c="${c.id}" style="background:${c.h}" aria-label="${esc(c.n)}" title="${esc(c.n)}"></button>`).join('')}</div></div>
 <div class="paso"><h2>Talla <button type="button" class="enlace" id="pM" style="font-size:14.5px">Medidas</button></h2><div class="ch" id="ta">${K.tallas.map(t=>`<button type="button" data-t="${t}">${t}</button>`).join('')}</div></div>
 <div class="paso" id="paso-f"></div><div class="paso" id="paso-b"></div>
 <div class="resum" id="rs"></div></div></div>
<div class="dosvias" style="margin-bottom:56px"><div><h3>¿Eres una empresa o necesitas muchas unidades?</h3><p>Te preparamos un presupuesto según la cantidad, las prendas y la personalización.</p><a class="btn borde" href="#/presupuesto">Pedir presupuesto</a></div><div><h3>¿Necesitas una estampación de más de 35\u00a0×\u00a040\u00a0cm?</h3><p>La vemos contigo según el diseño y las medidas y te pasamos el precio.</p><a class="btn borde" href="${T.wa('Hola, necesito una estampación de más de 35\u00a0×\u00a040\u00a0cm.')}" target="_blank" rel="noopener">Escribir por WhatsApp</a></div></div></div>`;
 $('.caras').addEventListener('click',e=>{const m=e.target.closest('[data-mas]');if(m)return crece(m.dataset.mas);const c=e.target.closest('.cara:not(.ver)');if(c){st.act=c.dataset.cara;refrescar()}});
 $('#sw').addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(b){st.color=K.c.find(x=>x.id===b.dataset.c);const bien=oscuro(st.color.h)?'#ffffff':'#111111';Promise.all(['f','b'].filter(k=>st[k].d&&st[k].d.tx&&/^#(ffffff|111111)$/.test(st[k].d.tx.c)&&st[k].d.tx.c!==bien).map(k=>ponTexto(k,{...st[k].d.tx,c:bien}))).then(pintarTodo)}});
 $('#ver3').addEventListener('click',ventana3);
 $('#ta').addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(b){st.talla=b.dataset.t;pintarTodo()}});
 $('#pM').addEventListener('click',()=>T.abrir('Medidas de la camiseta',`<div class="tb-c"><table class="tb"><thead><tr><th>Talla</th>${K.tallas.map(t=>`<th>${t}</th>`).join('')}</tr></thead><tbody><tr><th>Ancho</th>${K.ancho.map((v,i)=>`<td${K.tallas[i]===st.talla?' class="on"':''}>${v}</td>`).join('')}</tr><tr><th>Largo</th>${K.largo.map((v,i)=>`<td${K.tallas[i]===st.talla?' class="on"':''}>${v}</td>`).join('')}</tr></tbody></table></div><p class="nota" style="margin-top:9px">En centímetros, con la camiseta en plano. Algodón 100 %, 190 g/m². Todos los tamaños de estampación caben en todas las tallas.</p>`));
 for(const k of ['f','b']){const p=$('#paso-'+k);
  p.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.u!==undefined){apuntar();const u=b.dataset.u||null;st[k].u=u;st.act=k;if(u){const U=UBI[u];st[k].t=Math.min(U.max,Math.max(U.min||0,u==='esp'&&st[k].t<0?2:st[k].t));if(u==='gra')st[k].t=2;colocarNuevo(k)}pintarTodo()}
   else if(b.dataset.q!==undefined){apuntar();st[k].d=null;pintarTodo()}
   else if(b.dataset.tx!==undefined){apuntar();st.act=k;ponTexto(k,{t:'TU TEXTO',l:0,c:oscuro(st.color.h)?'#ffffff':'#111111'}).then(()=>{pintarTodo();const i=$(`#tx-${k}`);if(i){i.focus();i.select()}})}
   else if(b.dataset.baja!==undefined){apuntar();const d=st[k].d,g={an:d.an,al:alto(d)};st[k].t=+b.dataset.baja;if(k==='f'&&st[k].u==='gra')st[k].u='cen';const t=TAM[st[k].t];d.an=Math.min(g.an,t.w);encaja(k);pintarTodo()}});
  p.addEventListener('change',e=>{const x=e.target;if(x.type==='file'){const f=x.files[0];if(f)subir(k,f)}else if(x.name==='t-'+k){apuntar();const d=st[k].d,lleno=d&&d.an>=maxAn(d,TAM[st[k].t])-.05;st[k].t=+x.value;st.act=k;if(lleno)colocarNuevo(k);else encaja(k);pintarTodo();const n=$(`[name="t-${k}"]:checked`);if(n)n.focus({preventScroll:true})}
   else if(x.dataset.l!==undefined){const d=st[k].d;ponTexto(k,{...d.tx,l:+x.value}).then(pintarTodo)}});
  p.addEventListener('input',e=>{const x=e.target,d=st[k].d;if(!d||!d.tx)return;if(x.id===`tx-${k}`)ponTexto(k,{...st[k].d.tx,t:x.value||' '}).then(()=>{refrescar();avisos(k);const e=$(`#paso-${k} .lb b`);if(e&&st[k].d)e.textContent=st[k].d.n});else if(x.type==='color')ponTexto(k,{...st[k].d.tx,c:x.value}).then(refrescar)});
  arrastre(k)}
 pintarTodo()};
const refrescar=()=>{escenas();ajustes();resumen()};
const pintarTodo=()=>{if(!raiz||!$('#sw'))return;$('#pC').textContent=st.color.n;$$('#sw button').forEach(b=>{const on=b.dataset.c===st.color.id;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});$$('#ta button').forEach(b=>{const on=b.dataset.t===st.talla;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});encaja('f');encaja('b');paso('f');paso('b');refrescar()};
const suplemento=(k,t)=>{const a=st.f.u?st.f.t:null,b=st.b.u?st.b.t:null,e=k==='f'?estampar(K.precio,t,b):estampar(K.precio,a,t);return k==='f'?e.sa:e.sb};
const paso=k=>{const s=st[k],d=s.d,ub=k==='f'?['lat','cen','gra']:['esp'];
 $('#paso-'+k).innerHTML=`<h2>${k==='f'?'Delante':'Detrás'}</h2><div class="ch">${ub.map(u=>`<button type="button" data-u="${u}" class="${s.u===u?'on':''}" aria-pressed="${s.u===u}">${UBI[u].n}</button>`).join('')}<button type="button" data-u="" class="${s.u?'':'on'}" aria-pressed="${!s.u}">Sin estampación</button></div>
 ${s.u?`<div class="tams">${TAM.map((t,i)=>i>UBI[s.u].max||i<(UBI[s.u].min||0)?'':`<label class="op"><input type="radio" name="t-${k}" value="${i}"${i===s.t?' checked':''}><span><b style="display:inline">${t.n}</b> <small>${t.d}</small></span><em>${(v=>v?'+'+eur(red(v)):'Incluido')(suplemento(k,i))}</em></label>`).join('')}</div>
 <div class="subir" style="margin-top:11px">${d?`<img src="${d.src}" alt="" style="${oscuro(st.color.h)?'background:'+st.color.h:''}">`:''}<div class="lb"><b>${d?esc(d.n):'Pon tu imagen'}</b>${d?`<button type="button" class="enlace" data-q>Quitar</button>`:'PNG, JPG o SVG. Mejor sin fondo.'}</div><label>${d?'Cambiar':'Subir imagen'}<input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml"></label></div>
 ${d&&d.tx?`<div class="txt-ed"><input type="text" id="tx-${k}" value="${esc(d.tx.t)}" maxlength="40" aria-label="Texto"><select data-l aria-label="Letra">${LETRAS.map((l,i)=>`<option value="${i}"${i===d.tx.l?' selected':''}>${l[0]}</option>`).join('')}</select><input type="color" value="${d.tx.c}" aria-label="Color del texto"></div>`:d?'':`<p style="margin-top:9px"><button type="button" class="enlace" data-tx>Prefiero escribir un texto</button></p>`}<div id="av-${k}"></div>`:''}`;
 if(s.u&&d)avisos(k)};
const avisos=k=>{const s=st[k],d=s.d,e=$('#av-'+k);if(!e||!d)return;const q=calidad(d),cabe=TAM.findIndex((t,i)=>i<s.t&&i<=(k==='f'?1:4)&&ocupa(d).w<=t.w+.01&&ocupa(d).h<=t.h+.01);let h='';
 if(q==='mal')h+=`<p class="aviso mal">La imagen tiene poca resolución para ${num(d.an)} cm de ancho y saldría borrosa. Hazla más pequeña, sube otra mejor o <a href="${T.wa('Hola, mi imagen sale con poca resolución. ¿Me la podéis revisar?')}" target="_blank" rel="noopener">mándanosla y la revisamos</a>.</p>`;
 else if(q==='justa')h+='<p class="aviso">La imagen va justa de resolución a este tamaño. Se puede imprimir, pero más pequeña quedará más nítida.</p>';
 if(d.fondo)h+='<p class="aviso">Tu imagen tiene fondo y se estampará con él. Si solo quieres el dibujo, súbelo en PNG sin fondo.</p>';
 if(cabe>=0){const aho=red(precio().total-(k==='f'?estampar(K.precio,cabe,precio().b):estampar(K.precio,precio().a,cabe)).total);if(aho>0)h+=`<p class="aviso">Así mide ${num(d.an)} × ${num(alto(d))} cm y cabe en el tamaño ${TAM[cabe].n.toLowerCase()}. <button type="button" class="enlace" data-baja="${cabe}">Cambiarlo y ahorrar ${eur(aho)}</button></p>`}
 e.innerHTML=h};
const escenas=()=>{for(const k of ['f','b']){const el=$('#tee-'+k),s=st[k],z=zona(k),im=`im/camiseta/${st.color.id}-${k}.webp`;let i=$(':scope>img',el);if(!i){el.innerHTML='<img alt="">';i=$('img',el)}if(i.getAttribute('src')!==im){i.src=im;i.alt=`Camiseta en ${st.color.n.toLowerCase()} por ${k==='f'?'delante':'detrás'}`}
  let zn=$('.zona-i',el);if(!z){if(zn)zn.remove()}else{if(!zn){zn=document.createElement('div');zn.className='zona-i';el.append(zn)}const p=v=>v/760*100+'%',q=v=>v/900*100+'%';zn.style.cssText=`left:${p(z.x)};top:${q(z.y)};width:${p(z.w)};height:${q(z.h)}`;zn.classList.toggle('clara',oscuro(st.color.h));
   let dv=$('.dis',zn);if(!s.d){if(dv)dv.remove()}else{if(!dv){dv=document.createElement('div');dv.className='dis';dv.tabIndex=0;dv.setAttribute('role','img');dv.innerHTML='<img alt="" draggable="false"><i></i>';zn.append(dv)}const im2=dv.firstElementChild;if(im2.getAttribute('src')!==s.d.src)im2.src=s.d.src;dv.setAttribute('aria-label',`${s.d.n}. Flechas para mover, más y menos para el tamaño.`);dv.style.cssText=`left:${(z.t.w/2+s.d.x-s.d.an/2)/z.t.w*100}%;top:${s.d.y/z.t.h*100}%;width:${s.d.an/z.t.w*100}%;height:${alto(s.d)/z.t.h*100}%${s.d.g?`;transform:rotate(${s.d.g}deg)`:''}`}}
  const cr=$(`[data-cara="${k}"]`);cr.classList.toggle('on',st.act===k&&!!s.d);cr.classList.toggle('ver',st.act===k);
  $('#med-'+k).innerHTML=!s.u?'Sin estampación':s.d?`<b>${num(s.d.an)} × ${num(alto(s.d))} cm${s.d.g?`, ${s.d.g}°`:''}</b><span class="${{mal:'baja',justa:'justa',bien:''}[calidad(s.d)]}">${{mal:'Resolución insuficiente',justa:'Resolución justa',bien:'Buena calidad'}[calidad(s.d)]}</span>${textoTope(k)}`:`Hasta ${z.t.d}`}};
// ejemplo: el logo de la casa, pequeno delante y grande detras
const ejemplo=async()=>{apuntar();const src=await (await fetch('im/web/logo-ejemplo.webp')).blob().then(T.leer),i=await T.cargar(src),d=()=>({src,n:'logo-ms.webp',w:i.naturalWidth,h:i.naturalHeight,r:i.naturalWidth/i.naturalHeight,vec:false,an:0,x:0,y:0});st.f={u:'lat',t:0,d:d()};st.b={u:'esp',t:2,d:d()};colocarNuevo('f');colocarNuevo('b');st.act='f';pintarTodo()};
// borra todo el diseno, y deja recuperarlo por si se ha pulsado sin querer
const cero=()=>{const antes=st;antes.prev=null;st=nuevo();st.prev=antes;pintarTodo()};
const ajustes=()=>{const k=st[st.act].d&&st[st.act].u?st.act:null,e=$('#aju');if(!k){e.innerHTML='<p class="nota" style="text-align:center">Sube una imagen o escribe un texto y muévelo con el dedo o con el ratón. <button type="button" class="enlace" id="ejem">Ver un ejemplo</button>'+(st.prev?' <button type="button" class="enlace nw" id="recu">Recuperar el diseño borrado</button>':'')+'</p>';e.dataset.k='';$('#ejem').onclick=ejemplo;if(st.prev)$('#recu').onclick=()=>{st=st.prev;pintarTodo()};return}
 const d=st[k].d,t=TAM[st[k].t],mx=maxAn(d,t);
 if(e.dataset.k!==k||!$('#an',e)){e.dataset.k=k;e.innerHTML=`<label>Ancho<input type="range" id="an" min="1" step=".1"><output></output></label><label>Giro<input type="range" id="gi" min="-180" max="180" step="1"><output></output></label><div class="ch"><button type="button" data-a="cen">Centrar</button><button type="button" data-a="max">Al máximo</button><button type="button" data-a="des">Deshacer</button><button type="button" data-a="cero">Empezar de cero</button></div>`;
  $('#an',e).addEventListener('pointerdown',apuntar);$('#an',e).addEventListener('input',x=>{const K1=st.act,D=st[K1].d;if(!D)return;const m=D.y+alto(D)/2;D.an=+x.target.value;D.y=m-alto(D)/2;encaja(K1);st[K1].tope=enTope(K1);escenas();avisos(K1);resumen();$('output',e).textContent=`${num(D.an)} cm`});
  let a0=0;const G=$('#gi',e);G.addEventListener('pointerdown',()=>{apuntar();a0=st[st.act].d.an});G.addEventListener('pointerup',()=>{a0=0});G.addEventListener('input',()=>{const K1=st.act,D=st[K1].d;if(!D)return;const m=D.y+alto(D)/2;D.g=iman(+G.value);if(a0)D.an=a0;D.y=m-alto(D)/2;encaja(K1);D.y=m-alto(D)/2;encaja(K1);escenas();avisos(K1);resumen();ajustes()});
  e.onclick=x=>{const b=x.target.closest('[data-a]');if(!b)return;if(b.dataset.a==='cero')return cero();const K1=st.act,D=st[K1].d;if(b.dataset.a==='des'){const h=st.hist.pop();if(h){for(const c of ['f','b'])st[c]={...h[c],d:h[c].d?{...h[c].d,src:c==='f'?h.sf:h.sb}:null};pintarTodo()}return}apuntar();if(b.dataset.a==='cen'){D.x=0;D.g=0;encaja(K1)}else{colocarNuevo(K1);st[K1].tope=true}pintarTodo()}}
 const r=$('#an',e);r.max=mx.toFixed(1);r.value=d.an;$$('output',e)[0].textContent=`${num(d.an)} cm`;const g=$('#gi',e);if(document.activeElement!==g||iman(+g.value)!==(d.g||0))g.value=d.g||0;$$('output',e)[1].textContent=`${d.g||0}°`};
const resumen=()=>{const p=precio(),falta=['f','b'].filter(k=>st[k].u&&!st[k].d),mal=['f','b'].filter(k=>st[k].u&&st[k].d&&calidad(st[k].d)==='mal'),nada=p.total==null;
 const l=[[`Camiseta en ${st.color.n.toLowerCase()}, talla ${st.talla}`,eur(K.precio)]];if(p.a!=null)l.push([`Delante, tamaño ${TAM[p.a].n.toLowerCase()}`,p.sa?'+'+eur(p.sa):'Incluida']);if(p.b!=null)l.push([`Detrás, tamaño ${TAM[p.b].n.toLowerCase()}`,p.sb?'+'+eur(p.sb):'Incluida']);
 const q=$('#rs');q.innerHTML=`${l.map(([a,b])=>`<div class="lin"><span>${a}</span><b>${b}</b></div>`).join('')}<div class="tot"><span>${st.cant>1?`${st.cant} camisetas`:'Total'}, IVA incluido</span><b>${nada?'Elige una cara':eur(red(p.total*st.cant))}</b></div><div class="comprar">${T.cant(st.cant)}<button type="button" class="btn rojo full" id="pAdd"${nada||mal.length?' disabled':''}>Añadir a la cesta</button></div><p class="aviso mal" id="pF" role="alert" hidden></p>${mal.length?`<p class="aviso mal">Con esta resolución no podemos imprimirla bien ${mal.length>1?'en ninguna de las dos caras':mal[0]==='f'?'delante':'detrás'}. Reduce el tamaño o cambia la imagen.</p>`:''}<p class="nota" style="margin-top:11px">Envío ${eur(5.5)} por pedido. <button type="button" class="enlace" data-zona>Gratis en Rubí y alrededores</button></p>`;
 T.ponCant($('.cant',q),v=>{st.cant=v;resumen()});
 $('#pAdd').addEventListener('click',async()=>{if(falta.length){const e=$('#pF');e.textContent=falta.length===2?'Sube una imagen o escribe un texto para cada cara, o quita una de las dos.':`Falta la imagen de ${falta[0]==='f'?'delante':'detrás'}. Súbela o marca «Sin estampación».`;e.hidden=false;return}
  const b=$('#pAdd');b.disabled=true;const im=await vista(st.f.u?'f':'b'),im2=st.f.u&&st.b.u?await vista('b'):'';const caras=['f','b'].filter(k=>st[k].u).map(k=>{const d=st[k].d,t=TAM[st[k].t];return{cara:k,sitio:UBI[st[k].u].n,tam:t.d,an:+d.an.toFixed(1),al:+alto(d).toFixed(1),x:+d.x.toFixed(1),y:+d.y.toFixed(1),g:d.g||0,src:d.src,n:d.n,tx:d.tx||null,vec:!!d.vec,color:st.color.n,talla:st.talla}});
  T.anadir({clave:'dtf-'+Date.now(),s:'',ref:'',n:'Camiseta que diseñas tú',color:st.color.n,talla:st.talla,per:caras.map(c=>`${c.sitio}: ${num(c.an)} × ${num(c.al)} cm${girado(c)}, tamaño ${TAM.find(t=>t.d===c.tam).n.toLowerCase()}`),logo:[...new Set(caras.map(c=>c.n))].join(', '),orig:caras.filter(c=>!c.tx).map(c=>({n:c.n,src:c.src})).filter((o,i,a)=>a.findIndex(y=>y.src===o.src)===i),caras,precio:p.total,cant:st.cant,img:im,img2:im2});b.disabled=false})};

/* ---------- mover, ampliar y pellizcar ---------- */
const arrastre=k=>{const el=$('#tee-'+k),ps=new Map();let b=null;
 const cmpx=()=>el.clientWidth/760*esc1();
 el.addEventListener('pointerdown',e=>{const d=st[k].d,dv=e.target.closest('.dis');if(!d||(!dv&&!ps.size))return;e.preventDefault();try{el.setPointerCapture(e.pointerId)}catch(x){}if(!ps.size)apuntar();ps.set(e.pointerId,[e.clientX,e.clientY]);if(st.act!==k){st.act=k;refrescar()}if(dv)dv.focus({preventScroll:true});
  const p=[...ps.values()];const q=dv&&dv.getBoundingClientRect();b=p.length>1?{t:'dos',d:Math.hypot(p[0][0]-p[1][0],p[0][1]-p[1][1]),a:Math.atan2(p[1][1]-p[0][1],p[1][0]-p[0][0]),g:d.g||0,an:d.an,cy:d.y+alto(d)/2}:{t:e.target.tagName==='I'?'tam':'mov',x:e.clientX,y:e.clientY,dx:d.x,dy:d.y,an:d.an,cy:d.y+alto(d)/2,c:q&&[q.left+q.width/2,q.top+q.height/2]}});
 el.addEventListener('pointermove',e=>{if(!ps.has(e.pointerId)||!b)return;ps.set(e.pointerId,[e.clientX,e.clientY]);const d=st[k].d,u=cmpx();let pide=0;if(!d)return;
  if(b.t==='mov'){d.x=b.dx+(e.clientX-b.x)/u;d.y=b.dy+(e.clientY-b.y)/u;if(Math.abs(d.x)<.35)d.x=0}
  else if(b.t==='tam'&&d.g){pide=d.an=b.an*Math.hypot(e.clientX-b.c[0],e.clientY-b.c[1])/Math.max(1,Math.hypot(b.x-b.c[0],b.y-b.c[1]));encaja(k);d.y=b.cy-alto(d)/2}
  else if(b.t==='tam'){pide=b.an+(e.clientX-b.x)/u;const t=TAM[st[k].t],iz=b.dx-b.an/2,an=Math.max(1,Math.min(b.an+(e.clientX-b.x)/u,t.w/2-iz,(t.h-b.dy)*d.r));d.an=an;d.x=iz+an/2;d.y=b.dy}
  else{const p=[...ps.values()];pide=d.an=b.an*Math.hypot(p[0][0]-p[1][0],p[0][1]-p[1][1])/Math.max(1,b.d);d.g=iman(b.g+(Math.atan2(p[1][1]-p[0][1],p[1][0]-p[0][0])-b.a)*180/Math.PI);encaja(k);d.y=b.cy-alto(d)/2}
  encaja(k);if(pide)llega(k,pide);refrescar();avisos(k)});
 const fin=e=>{ps.delete(e.pointerId);if(ps.size===1){const[[x,y]]=[...ps.values()],d=st[k].d;b={t:'mov',x,y,dx:d.x,dy:d.y,an:d.an}}else if(!ps.size)b=null};
 el.addEventListener('pointerup',fin);el.addEventListener('pointercancel',fin);
 el.addEventListener('keydown',e=>{const d=st[k].d;if(!d||!e.target.closest('.dis'))return;const m={ArrowLeft:[-.5,0],ArrowRight:[.5,0],ArrowUp:[0,-.5],ArrowDown:[0,.5]}[e.key];if(m){e.preventDefault();apuntar();d.x+=m[0];d.y+=m[1]}else if(e.key==='+'||e.key==='-'){e.preventDefault();apuntar();const an=d.an+(e.key==='+'?.5:-.5);d.an=an;encaja(k);llega(k,an)}else return;st.act=k;encaja(k);refrescar();avisos(k)})};

/* ---------- la camiseta en 3D, con las fotos reales y el diseno puesto ---------- */
let mod3=null;
// cada foto tiene el contorno un poco distinto: la tela del borde se alarga hacia fuera para que no asome el fondo blanco
const alarga=(g,S)=>{const im=g.getImageData(0,0,S,S),p=new Uint32Array(im.data.buffer),a=im.data,f=new Uint8Array(S*S),q=[],blanco=i=>a[i*4]>238&&a[i*4+1]>238&&a[i*4+2]>238;
 for(let i=0;i<S;i++)q.push(i,(S-1)*S+i,i*S,i*S+S-1);
 while(q.length){const i=q.pop();if(f[i]||!blanco(i))continue;f[i]=1;const x=i%S;if(x)q.push(i-1);if(x<S-1)q.push(i+1);if(i>=S)q.push(i-S);if(i<S*(S-1))q.push(i+S)}
 for(let k=1;k<=4;k++)for(let i=S;i<S*(S-1);i++)if(!f[i]&&(f[i-1]===k||f[i+1]===k||f[i-S]===k||f[i+S]===k))f[i]=k+1;
 let l=[];for(let i=S;i<S*(S-1);i++)if(!f[i]&&(f[i-1]||f[i+1]||f[i-S]||f[i+S]))l.push(i);
 for(let k=0;k<60&&l.length;k++){const n=[];for(const i of l)for(const j of [i-1,i+1,i-S,i+S])if(j>=0&&j<f.length&&f[j]){f[j]=0;p[j]=p[i];n.push(j)}l=n}
 g.putImageData(im,0,0)};
const cara3=async(k,m)=>{const S=1024,q=S/900,mg=70*q,c=document.createElement('canvas'),g=c.getContext('2d',{willReadFrequently:true});c.width=c.height=S;g.fillStyle='#fff';g.fillRect(0,0,S,S);g.drawImage(await T.cargar(`im/camiseta/${m.color.id}-${k}.webp`),mg,0,760*q,S);alarga(g,S);
 const d=m[k].d,z=zona(k,m);if(d&&z){const w=d.an*z.e*q,h=alto(d)*z.e*q;g.save();g.translate(mg+(z.x+(z.t.w/2+d.x)*z.e)*q,(z.y+(d.y+alto(d)/2)*z.e)*q);g.rotate((d.g||0)*Math.PI/180);g.drawImage(await T.cargar(d.src),-w/2,-h/2,w,h);g.restore()}
 return c};
const tres=async(cont,m)=>{mod3=mod3||Promise.all([import('./camiseta3d.js?v=10'),T.cargar('im/3d/silueta.webp')]);mod3.catch(()=>{mod3=null});const[lib,sil]=await mod3,[f,b]=await Promise.all(['f','b'].map(k=>cara3(k,m)));if(!cont.isConnected)return null;cont.textContent='';return lib.crearCamiseta3D(cont,{mascara:sil,delante:f,detras:b,color:m.color.h})};
const ventana3=async()=>{T.abrir('Tu camiseta en 3D','<div class="tres" id="tres"><p class="nota">Cargando…</p></div><div class="tres-b"><div class="ch"><button type="button" data-l="f">Delante</button><button type="button" data-l="b">Detrás</button><button type="button" data-l="l">De lado</button></div><div class="ch"><button type="button" data-z="0.8" disabled>Alejar</button><button type="button" data-z="1.25">Acercar</button></div></div><p class="nota" style="margin-top:10px">Arrástrala para girarla.</p>');
 const v=$('#ventana'),c=$('#tres');let api=null;try{api=await tres(c,st)}catch(e){console.warn(e);c.innerHTML='<p class="nota">Este navegador no puede enseñarla en 3D. En la pantalla del diseño la ves por delante y por detrás.</p>';$('.tres-b').hidden=true;return}
 if(!api)return;$('.tres-b').addEventListener('click',e=>{const b=e.target.closest('[data-l]'),z=e.target.closest('[data-z]');if(b)api.vista(b.dataset.l);else if(z){const q=api.zoom(+z.dataset.z);$('.tres-b [data-z="1.25"]').disabled=!q.mas;$('.tres-b [data-z="0.8"]').disabled=!q.menos}});const fin=()=>{if(v.open&&c.isConnected)return;v.removeEventListener('close',fin);api.quitar()};v.addEventListener('close',fin)};

/* ---------- imagen para la cesta y archivo de produccion ---------- */
const vista=async k=>{const W=380,q=W/760,c=document.createElement('canvas');c.width=W;c.height=450;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,W,450);g.drawImage(await T.cargar(`im/camiseta/${st.color.id}-${k}.webp`),0,0,W,450);const d=st[k].d,z=zona(k);if(d){const w=d.an*z.e*q,h=alto(d)*z.e*q;g.translate((z.x+(z.t.w/2+d.x)*z.e)*q,(z.y+(d.y+alto(d)/2)*z.e)*q);g.rotate((d.g||0)*Math.PI/180);g.drawImage(await T.cargar(d.src),-w/2,-h/2,w,h)}return c.toDataURL('image/jpeg',.86)};
// anade al PNG el dato de los puntos por metro, para que se abra a su tamano real
const TB=(()=>{const t=[];for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
const crc=u=>{let c=0xffffffff;for(const b of u)c=TB[(c^b)&255]^(c>>>8);return(c^0xffffffff)>>>0};
const conMedida=async(blob,dpi)=>{const a=new Uint8Array(await blob.arrayBuffer()),m=Math.round(dpi/.0254),t=new Uint8Array(21),v=new DataView(t.buffer);v.setUint32(0,9);t.set([112,72,89,115],4);v.setUint32(8,m);v.setUint32(12,m);t[16]=1;v.setUint32(17,crc(t.subarray(4,17)));return new Blob([a.subarray(0,33),t,a.subarray(33)],{type:'image/png'})};
const produccion=async o=>{const oc=ocupa({an:o.an,r:o.an/o.al,g:o.g}),an=oc.w/2.54,al=oc.h/2.54,dpi=Math.min(DPI,Math.floor(Math.sqrt(16e6/(an*al)))),c=document.createElement('canvas');c.width=Math.round(an*dpi);c.height=Math.round(al*dpi);const g=c.getContext('2d');g.imageSmoothingQuality='high';
 const i=o.tx?await pintarTexto(o.tx,Math.min(1400,Math.max(320,o.al/2.54*dpi*1.4))):await T.cargar(o.src),pw=o.an/2.54*dpi,ph=o.al/2.54*dpi;g.translate(c.width/2,c.height/2);g.rotate((o.g||0)*Math.PI/180);g.drawImage(i,-pw/2,-ph/2,pw,ph);const b=await new Promise(r=>c.toBlob(r,'image/png'));
 const lim=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-');return{blob:await conMedida(b,dpi),dpi,w:c.width,h:c.height,nombre:`${o.cara==='f'?'delante':'detras'}-${lim(o.color)}-${o.talla.toLowerCase()}-${String(o.an).replace('.',',')}x${String(o.al).replace('.',',')}cm${o.g?'-girado':''}.png`}};
// en la portada: la camiseta de ejemplo girando en lugar de las dos fotos. Si no hay 3D se quedan las fotos
const portada=el=>{const o=new IntersectionObserver(async x=>{if(!x.some(y=>y.isIntersecting))return;o.disconnect();const c=document.createElement('div');c.className='tres';c.setAttribute('role','img');c.setAttribute('aria-label','Camiseta gris en 3D con un logo pequeño delante y otro grande detrás');el.append(c);
 try{const src='im/web/logo-ejemplo.webp',i=await T.cargar(src),r=i.naturalWidth/i.naturalHeight,m={color:K.c.find(q=>q.id==='GM')||K.c[0],talla:'M',f:{u:'lat',t:0,d:{src,r,an:10,x:0,y:2}},b:{u:'esp',t:2,d:{src,r,an:25,x:0,y:0}}};
  const api=await tres(c,m);if(!api)return;el.classList.add('con3d');const fin=()=>setTimeout(()=>{if(c.isConnected)return;removeEventListener('hashchange',fin);api.quitar()},400);addEventListener('hashchange',fin)}catch(e){console.warn(e);c.remove()}},{rootMargin:'350px'});o.observe(el)};
return{pintar,produccion,tres,portada,limpiar:()=>{st=nuevo()},salir:()=>{raiz=null},estado:()=>st};
})();
