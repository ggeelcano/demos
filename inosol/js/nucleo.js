/* Común a todas las páginas: catálogo, precios por cantidad, cesta, buscador y menú */
(() => {
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const RZ=document.body.dataset.raiz||'';
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const nf=new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR',useGrouping:'always'});const eur=n=>nf.format(n);
const r2=n=>Math.round((n+1e-9)*100)/100;
const limpio=s=>String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/(\d),(\d)/g,'$1.$2').replace(/[^a-z0-9.]+/g,' ').trim();
const C=window.CATALOGO||{p:[],mq:[]};
/* T = [{d: desde qué cantidad, pct: descuento, f: precio fijo}] */
const tramo=(T,q)=>{let r=null;for(const t of T||[])if(q>=t.d)r=t;return r};
const precio=(b,T,q)=>{const t=tramo(T,q);return !t?r2(b):t.f!=null?t.f:r2(b*(1-t.pct/100))};
const sigue=(T,q)=>(T||[]).find(t=>t.d>q)||null;
const ajusta=(q,min,paso,max)=>{q=Math.max(min,Math.ceil((+q||0)/paso)*paso);if(max)q=Math.min(q,Math.floor(max/paso)*paso);return q};
/* ---- cesta ---- */
const K='inosol-cesta';let mem=[];
const cesta={
 leer(){try{return JSON.parse(localStorage.getItem(K))||[]}catch{return mem}},
 guardar(l){mem=l;try{localStorage.setItem(K,JSON.stringify(l))}catch{}pintaN();document.dispatchEvent(new CustomEvent('cesta'))},
 mete(x){const l=cesta.leer(),y=l.find(a=>a.i===x.i&&a.r===x.r&&a.o===x.o);if(y)y.q=ajusta(y.q+x.q,y.m,y.k,y.x);else l.push(x);cesta.guardar(l)},
 total(l=cesta.leer()){return r2(l.reduce((n,x)=>n+r2(precio(x.b,x.T,x.q)*x.q),0))},
 envio(sub){return sub===0||sub>=50?0:7.85}};
const pintaN=()=>{const l=cesta.leer(),n=l.length;$$('[data-cesta]').forEach(a=>{$('b',a).textContent=n||'';$('[data-cesta-tx]',a).textContent=n?`, ${n} ${n===1?'artículo':'artículos'}`:', vacía'})};
/* ---- aviso de abajo ---- */
let ta;const avisa=(h,ms=5200)=>{const a=$('.avisito');if(!a)return;a.innerHTML=h;a.classList.add('ab');clearTimeout(ta);ta=setTimeout(()=>a.classList.remove('ab'),ms)};
/* ---- paneles laterales con foco atrapado ---- */
const abre=(p,b)=>{const velo=$('[data-velo]');const antes=document.activeElement;p.inert=false;p.classList.add('ab');velo.classList.add('ab');b?.setAttribute('aria-expanded','true');document.documentElement.style.overflow='hidden';
 const resto=[...document.body.children].filter(x=>x!==p&&!x.contains(p)&&x!==velo&&x.tagName!=='SCRIPT'&&!x.inert);if(!p.closest('main'))resto.forEach(x=>x.inert=true);
 const cierra=()=>{p.classList.remove('ab');p.inert=true;velo.classList.remove('ab');b?.setAttribute('aria-expanded','false');document.documentElement.style.overflow='';resto.forEach(x=>x.inert=false);document.removeEventListener('keydown',tec);velo.onclick=null;(antes&&antes.isConnected?antes:b)?.focus({preventScroll:true})};
 const tec=e=>{if(e.key==='Escape')cierra();if(e.key==='Tab'){const f=$$('a[href],button:not([disabled]),input,select,summary',p).filter(x=>x.offsetParent);if(!f.length)return;if(e.shiftKey&&document.activeElement===f[0]){e.preventDefault();f.at(-1).focus()}else if(!e.shiftKey&&document.activeElement===f.at(-1)){e.preventDefault();f[0].focus()}}};
 document.addEventListener('keydown',tec);velo.onclick=cierra;$$('.cerrar',p).forEach(x=>x.onclick=cierra);setTimeout(()=>$('.cerrar',p)?.focus({preventScroll:true}),30);return cierra};
const caj=$('#cajon'),bm=$('.cab-menu');bm?.addEventListener('click',()=>abre(caj,bm));
/* ---- tarjetas ---- */
const foto=(p,extra='')=>p.o?`<img src="${RZ}img/p/${p.i}-0.webp" width="${p.o[0]}" height="${p.o[1]}" alt="" ${extra||'loading="lazy"'}>`:'';
const url=p=>`${RZ}${p.z===2?'recambio':'producto'}.html?p=${p.s}`;
const tarjeta=p=>`<li class="prod">${p.d&&p.d>=32&&p.t?`<span class="prod-d">-${Math.round((1-p.p/p.t)*100)} %</span>`:''}<a class="prod-f${p.o&&!p.o[2]?' lleno':''}" href="${url(p)}" tabindex="-1" aria-hidden="true">${foto(p)}</a><h3><a href="${url(p)}">${esc(p.n)}</a></h3><p class="prod-p">${p.h?'<small>Desde</small> ':''}${eur(p.p)}${p.t?` <s><span class="ov">Tarifa </span>${eur(p.t)}</s>`:''}</p><p class="prod-q">${p.e?(p.q>1?`Por unidad, de ${p.q===p.k?p.k+' en '+p.k:p.q+' en adelante'}`:p.v>1?p.v+' medidas y granos':'Por unidad'):'Sin existencias'}</p></li>`;
/* ---- buscador ---- */
const MQ=C.mq||[];const raizP=t=>t.length>4?t.replace(/(es|s)$/,''):t;
const idx=C.p.map(p=>({p,n:limpio(p.n),t:' '+limpio([p.n,p.m,(p.c||[]).map(c=>C.sub[c]||'').join(' '),p.a.join(' '),p.w.join(' '),p.g.map(g=>'grano '+g).join(' ')].join(' '))+' ',r:p.r.map(r=>r.toLowerCase())}));
const idm=MQ.map(m=>({m,t:' '+limpio([m.n,m.m,m.tn,m.r].join(' '))+' '}));
const VACIAS=new Set(['de','para','con','el','la','los','las','un','una','y','en','mm','por']);
const casa=(t,w)=>{const x=raizP(w);return /^\d/.test(w)?new RegExp('(^|[ x])'+w.replace('.','\\.')+'($|[ .xm])').test(t):t.includes(' '+x)};
function busca(q){const s=limpio(q),w=s.split(' ').filter(x=>x&&!VACIAS.has(x));if(!w.length)return{p:[],m:[]};const ref=q.trim().toLowerCase().replace(/\s/g,'');
 const pr=ref.length>4&&/\d/.test(ref)?idx.filter(x=>x.r.some(r=>r===ref||r.startsWith(ref)||r.includes(ref)&&ref.length>5)).map(x=>x.p):[];
 const L=[];for(const x of idx){let ok=true,pt=0;for(const y of w){if(!casa(x.t,y)){ok=false;break}if((' '+x.n).includes(' '+raizP(y)))pt+=3;else pt+=1}if(ok&&!pr.includes(x.p))L.push([pt+(x.n.startsWith(raizP(w[0]))?4:0)+(x.p.f.length?.5:0),x.p])}
 L.sort((a,b)=>b[0]-a[0]);return{p:[...pr,...L.map(x=>x[1])],m:idm.filter(x=>w.every(y=>casa(x.t,y))).map(x=>x.m),ref:pr.length>0}}
const fq=$('.busca');if(fq){const inp=$('input',fq),sug=$('.sug',fq);let act=-1;
 const cierra=()=>{sug.hidden=true;inp.setAttribute('aria-expanded','false');inp.removeAttribute('aria-activedescendant');act=-1};
 const pinta=()=>{const v=inp.value.trim();if(v.length<2)return cierra();const r=busca(v),pp=r.p.slice(0,6),mm=r.m.slice(0,3);let h='';const op=(u,im,t,x,k)=>`<a role="option" id="sg${k}" aria-selected="false" tabindex="-1" href="${u}">${im}<b style="font-weight:500">${esc(t)}</b><span>${x}</span></a>`;let k=0;
  if(pp.length)h+=`<p>${r.ref?'Por referencia':'En la tienda'}</p>`+pp.map(p=>op(url(p),foto(p,''),p.n,(p.h?'desde ':'')+eur(p.p),k++)).join('');
  if(mm.length)h+='<p>Maquinaria</p>'+mm.map(m=>op(RZ+'maquinaria/'+m.s+'.html',`<img src="${RZ}img/${m.f}.webp" alt="" width="60" height="50">`,m.n,'Presupuesto',k++)).join('');
  if(!k)h=`<p style="padding:16px;font-weight:400">No sale nada con «${esc(v)}». Prueba con la medida, el grano o la marca, o llámanos al 93 574 45 88.</p>`;else if(r.p.length>6)h+=`<a class="todo" role="option" id="sg${k}" aria-selected="false" tabindex="-1" href="${RZ}tienda.html?q=${encodeURIComponent(v)}">Ver los ${r.p.length} productos</a>`;
  sug.innerHTML=h;sug.hidden=false;inp.setAttribute('aria-expanded','true');act=-1};
 let tb;inp.addEventListener('input',()=>{clearTimeout(tb);tb=setTimeout(pinta,90)});inp.addEventListener('focus',()=>{if(inp.value.trim().length>1)pinta()});
 inp.addEventListener('keydown',e=>{const o=$$('a',sug);if(sug.hidden)return;if(e.key==='ArrowDown'||e.key==='ArrowUp'){if(!o.length)return;e.preventDefault();act=(act+(e.key==='ArrowDown'?1:-1)+o.length+(act<0&&e.key==='ArrowUp'?1:0))%o.length;o.forEach((a,i)=>{a.classList.toggle('on',i===act);a.setAttribute('aria-selected',i===act)});inp.setAttribute('aria-activedescendant',o[act].id);o[act].scrollIntoView({block:'nearest'})}else if(e.key==='Enter'&&act>=0){e.preventDefault();location.href=o[act].href}else if(e.key==='Escape'){e.preventDefault();cierra()}});
 document.addEventListener('pointerdown',e=>{if(!fq.contains(e.target))cierra()});fq.addEventListener('focusout',e=>{if(!fq.contains(e.relatedTarget)&&e.relatedTarget)cierra()});
 fq.addEventListener('submit',e=>{clearTimeout(tb);if(!inp.value.trim()){e.preventDefault();inp.focus();return}const r=busca(inp.value);if(r.ref&&r.p.length===1){e.preventDefault();location.href=url(r.p[0])+'&ref='+encodeURIComponent(inp.value.trim())}})}
/* ---- ficha de un producto (se carga solo cuando hace falta) ---- */
const pend={};window.FICHA=d=>{pend[d.i]?.ok(d)};
const ficha=i=>pend[i]?.pr||((pend[i]={}).pr=new Promise((ok,mal)=>{pend[i].ok=ok;const s=document.createElement('script');s.src=`${RZ}datos/p/${i}.js?v=${C.v}`;s.onerror=()=>{delete pend[i];mal(new Error('ficha '+i))};document.head.append(s)}));
/* ---- formularios que salen por WhatsApp o correo ---- */
const valida=f=>{let mal=null;$$('[data-ob],input[type=email],input[type=tel]',f).forEach(c=>{const v=c.value.trim();let m='';if(!v)m=c.dataset.ob||'';else if(c.type==='email'&&!/^\S+@\S+\.\S{2,}$/.test(v))m='Revisa el correo, le falta algo.';else if(c.type==='tel'&&v.replace(/\D/g,'').length<9)m='El teléfono tiene que llevar 9 cifras.';const id=c.id+'-e';let e=document.getElementById(id);if(m){if(!e){e=document.createElement('p');e.className='err';e.id=id;c.closest('.campo').append(e)}e.textContent=m;c.setAttribute('aria-invalid','true');c.setAttribute('aria-describedby',id);mal=mal||c}else{e?.remove();c.removeAttribute('aria-invalid');c.removeAttribute('aria-describedby')}});mal?.focus();return !mal};
const manda=(via,asunto,tx)=>{const u=via==='wa'?'https://wa.me/34676834025?text='+encodeURIComponent(tx):`mailto:inosol@inosolsl.com?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(tx)}`;if(via==='wa')window.open(u,'_blank','noopener');else location.href=u};
/* formularios de consulta y de presupuesto */
$$('form[data-pide]').forEach(f=>f.addEventListener('submit',e=>{e.preventDefault();if(!valida(f))return;const via=e.submitter?.dataset.via||'wa';
 const L=$$('input,select,textarea',f).filter(c=>c.value.trim()).map(c=>`${$(`label[for="${c.id}"]`,f).textContent}: ${c.value.trim()}`);manda(via,f.dataset.pide,f.dataset.pide+'\n\n'+L.join('\n'));
 let h=$('.hecho',f);if(!h){h=document.createElement('p');h.className='hecho dos';h.setAttribute('role','status');f.append(h)}h.textContent=via==='wa'?'Se ha abierto WhatsApp con tu consulta ya escrita. Dale a enviar y te contestamos.':'Se ha abierto tu programa de correo con la consulta ya escrita. Dale a enviar y te contestamos.'}));
window.INO={$,$$,RZ,esc,eur,r2,limpio,C,tramo,precio,sigue,ajusta,cesta,avisa,abre,tarjeta,foto,url,busca,ficha,valida,manda};
pintaN();window.addEventListener('storage',e=>{if(e.key===K){pintaN();document.dispatchEvent(new CustomEvent('cesta'))}});window.addEventListener('pageshow',pintaN);
/* maquinaria: botones «ver vídeo» */
document.addEventListener('click',e=>{const b=e.target.closest('[data-yt],[data-mp4]');if(!b)return;const c=b.closest('.vid')||b.parentElement;c.innerHTML=b.dataset.yt?`<iframe src="https://www.youtube-nocookie.com/embed/${b.dataset.yt}?autoplay=1&rel=0" title="${esc(b.dataset.t||'Vídeo')}" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`:`<video src="${b.dataset.mp4}" controls autoplay playsinline></video>`;c.firstElementChild.focus?.()});
})();
