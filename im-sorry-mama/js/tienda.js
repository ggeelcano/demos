import {$,$$,P,sin,tarj} from './comun.js';
const G=[['','Todo'],['novias','Novias'],['fleco','Con fleco'],['frase','Con frase'],['alas','Alas, ojos y espejos'],['rock','Rock'],['acc','Camisetas y accesorios'],['outlet','Outlet']],q=new URLSearchParams(location.search);
let fil=G.some(g=>g[0]===q.get('c'))?q.get('c')||'':'',txt=q.get('q')||'',ord=q.get('o')||'',ver=Math.max(24,+q.get('v')||24);
$('.filtros').innerHTML=G.map(([k,n])=>`<button data-f="${k}">${n}</button>`).join('');$('.busca input').value=txt;$('.orden select').value=ord;
function lista(){let l=P.filter(p=>(!fil||p.f.includes(fil))&&(!txt||sin(p.n+' '+p.d).includes(sin(txt))));if(ord)l=[...l].sort((a,b)=>ord==='b'?a.p-b.p:b.p-a.p);
 $('.cuenta').innerHTML=l.length?`${l.length} ${l.length===1?'prenda':'prendas'}`:'No hay ninguna con esa búsqueda. Prueba con otra palabra o <a href="index.html#disena">diseña la tuya</a>.';
 $('.reja').innerHTML=l.slice(0,ver).map(tarj).join('');$('.mas').hidden=l.length<=ver;$$('.filtros button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.f===fil));
 const u=new URLSearchParams();if(fil)u.set('c',fil);if(txt)u.set('q',txt);if(ord)u.set('o',ord);if(ver>24)u.set('v',ver);history.replaceState(null,'',u.size?'?'+u:location.pathname)}
$('.filtros').addEventListener('click',e=>{const b=e.target.closest('button');if(b){fil=b.dataset.f;ver=24;lista()}});$('.busca input').addEventListener('input',e=>{txt=e.target.value.trim();ver=24;lista()});$('.orden select').addEventListener('change',e=>{ord=e.target.value;lista()});
$('.mas').addEventListener('click',()=>{const n=ver;ver+=24;lista();$$('.reja a')[n]?.focus({preventScroll:true})});lista();
