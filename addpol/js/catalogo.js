// Catálogo: buscador y filtros con recuento en vivo, orden y dirección compartible
(()=>{const {C,TE,busca,$,$$,quieto}=ADD;const F=$('#filtros'),L=$('#lista'),q=$('#q'),o=$('#orden'),U=new URLSearchParams(location.search);const el={};$$('.fila',L).forEach((e,i)=>{el[e.dataset.id]=e;e._i=i});
const H=c=>c.h===375?'300':''+c.h;let tipo=U.get('tipo')||'';
const G={para:(c,v)=>v.some(x=>c.f.includes(x)),tema:(c,v)=>v.includes(c.t),horas:(c,v)=>v.includes(H(c)),conv:(c,v)=>v.includes(c.c),precio:(c,v)=>c.p<=+v[0],tipo:(c,v)=>v[0]==='perito'?/^Perito/.test(c.ti):!/^Perito/.test(c.ti)};
const val=()=>{const r={};for(const k of['para','tema','horas','conv','precio'])r[k]=$$(`input[name=${k}]:checked`,F).map(i=>i.value).filter(Boolean);r.tipo=tipo?[tipo]:[];return r};
for(const k of['para','tema','horas','conv','precio']){const v=(U.get(k)||'').split(',').filter(Boolean);if(v.length)$$(`input[name=${k}]`,F).forEach(i=>i.checked=v.includes(i.value))}q.value=U.get('q')||'';o.value=U.get('orden')||'';
const ORD={precio:(a,b)=>a.p-b.p,horas:(a,b)=>b.h-a.h,inicio:(a,b)=>(a.c==='mayo'?0:a.c==='diciembre'?1:2)-(b.c==='mayo'?0:b.c==='diciembre'?1:2),nombre:(a,b)=>a.n.localeCompare(b.n,'es')};
const NOM={ffccs:'Policías y FFCCS',peritos:'Peritos judiciales',experto:'Experto/a profesional',gc:'Guardia Civil',mayo:'Mayo de 2027',diciembre:'Diciembre de 2027',perito:'Solo perito judicial',curso:'Sin los de perito'};
function pasa(primera){const v=val(),t=q.value.trim();const r=busca(t),pu=new Map(r.map(([c,s])=>[c.id,s]));const cumple=(c,sin)=>pu.has(c.id)&&Object.keys(v).every(k=>k===sin||!v[k].length||G[k](c,v[k]));
 let S=C.filter(c=>cumple(c));S.sort(o.value?(a,b)=>ORD[o.value](a,b)||el[a.id]._i-el[b.id]._i:t?(a,b)=>pu.get(b.id)-pu.get(a.id)||el[a.id]._i-el[b.id]._i:(a,b)=>el[a.id]._i-el[b.id]._i);
 // recuentos por opción
 $$('input',F).forEach(i=>{const k=i.name,l=i.closest('.op'),n=C.filter(c=>cumple(c,k)&&(!i.value||G[k](c,[i.value]))).length;$('[data-n]',l).textContent=n;l.classList.toggle('cero',!n)});
 const ver=new Set(S.map(c=>c.id));const mueve=!primera&&!quieto;const an=new Map();if(mueve)$$('.fila',L).forEach(e=>{if(!e.hidden){const b=e.getBoundingClientRect();if(b.bottom>-200&&b.top<innerHeight+200)an.set(e,b.top)}});
 for(const c of C)el[c.id].hidden=!ver.has(c.id);const f=document.createDocumentFragment();S.forEach(c=>f.append(el[c.id]));L.append(f);
 if(mueve)S.slice(0,24).forEach(c=>{const e=el[c.id],b=e.getBoundingClientRect();if(b.top>innerHeight+100)return;const a=an.get(e);if(a!==undefined){if(Math.abs(a-b.top)>1)e.animate([{transform:`translateY(${a-b.top}px)`},{transform:'none'}],{duration:320,easing:'cubic-bezier(.3,.7,.2,1)'})}else e.animate([{clipPath:'inset(0 0 100% 0)'},{clipPath:'inset(0)'}],{duration:260,easing:'ease-out'})});
 const n=S.length;$('#cu').textContent=n===1?'1 curso':n+' cursos';$('#verres').textContent=n===1?'Ver 1 curso':`Ver ${n} cursos`;$('#vacio').hidden=!!n;
 const A=[];if(t)A.push(['q','',`«${t}»`]);for(const k in v)v[k].forEach(x=>A.push([k,x,k==='tema'?TE[x]:k==='horas'?(x==='300'?'300 y 375 horas':x+' horas'):k==='precio'?`Hasta ${x} €`:NOM[x]]));
 $('#activos').innerHTML=A.map(([k,x,n])=>`<button type="button" data-k="${k}" data-x="${x}" aria-label="Quitar el filtro ${ADD.esc(n)}">${ADD.esc(n)}</button>`).join('')+(A.length>1?'<button type="button" class="limpia" data-limpia>Quitar todos</button>':'');$('#abref').textContent=A.length-(t?1:0)>0?`Filtros (${A.length-(t?1:0)})`:'Filtros';
 const u=new URLSearchParams();if(t)u.set('q',t);for(const k in v)if(v[k].length)u.set(k,v[k].join(','));if(o.value)u.set('orden',o.value);if(!primera)history.replaceState(null,'',location.pathname+(''+u?'?'+u:''))}
let tq;q.addEventListener('input',()=>{clearTimeout(tq);tq=setTimeout(pasa,140)});$('#fq').addEventListener('submit',e=>{e.preventDefault();pasa();q.blur()});F.addEventListener('change',()=>pasa());F.addEventListener('submit',e=>e.preventDefault());o.addEventListener('change',()=>pasa());
const limpia=()=>{F.reset();q.value='';tipo='';pasa()};
document.addEventListener('click',e=>{if(e.target.closest('[data-limpia]')){limpia();return}const b=e.target.closest('#activos button');if(!b)return;const{k,x}=b.dataset;if(k==='q')q.value='';else if(k==='tipo')tipo='';else if(k==='precio')$('input[name=precio][value=""]',F).checked=true;else $(`input[name=${k}][value="${x}"]`,F).checked=false;pasa()});
// en móvil los filtros van a una hoja aparte
const mq=matchMedia('(max-width:1020px)');const coloca=()=>{(mq.matches?$('#hueco2'):$('#hueco')).append(F);if(!mq.matches&&$('#hojaf').open)$('#hojaf').close()};mq.addEventListener('change',coloca);coloca();$('#abref').addEventListener('click',()=>$('#hojaf').showModal());
pasa(true)})();
