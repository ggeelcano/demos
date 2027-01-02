import {$,$$,P,eu,mete,tarj} from './comun.js';import {pinta,lienzo,monta} from './chaqueta.js';
const fm=$('.mesa'),caja=$('.esc'),q=new URLSearchParams(location.search).get('frase');if(q)$('#frase').value=q.slice(0,60);
const est={texto:$('#frase').value,color:'azul',letra:'brocha',pintura:'#ffffff',fleco:'no'};let es=null;
const lee=()=>{const d=new FormData(fm);Object.assign(est,{texto:$('#frase').value,color:d.get('color'),letra:d.get('letra'),pintura:d.get('pintura'),fleco:d.get('fleco')})};lee();
const gl=(()=>{try{return !!document.createElement('canvas').getContext('webgl2')}catch{return false}})(),precio=()=>est.fleco==='no'?99:135.9;
async function aplica(){lee();$('.precio').textContent=eu(precio());es?await es.pon({}):await pinta(est)}
$('.precio').textContent=eu(precio());
(async()=>{const plano=async()=>{caja.innerHTML='';caja.classList.add('plano');caja.appendChild(lienzo);await pinta(est);caja.dataset.listo='1'};if(!gl)return plano();try{es=await monta(caja,est)}catch(e){console.warn(e);es=null;await plano()}})();
let tm;$('#frase').addEventListener('input',()=>{clearTimeout(tm);tm=setTimeout(aplica,90)});$$('input[type=radio]',fm).forEach(i=>i.addEventListener('change',aplica));
$$('.ideas button').forEach(b=>b.addEventListener('click',()=>{$('#frase').value=b.textContent;aplica()}));
const et=n=>$(`input[name=${n}]:checked`,fm).closest('label').textContent.trim().toLowerCase();
fm.addEventListener('submit',e=>{e.preventDefault();const t=$('#frase').value.trim();if(!t){$('#frase').focus();return}
 const m=document.createElement('canvas');m.width=m.height=150;const x=m.getContext('2d');x.fillStyle='#e9eaec';x.fillRect(0,0,150,150);x.drawImage(lienzo,10,2,130,146);
 mete({n:est.fleco==='no'?'Chaqueta con tu frase':'Chaqueta con tu frase y fleco',x:`«${t.replace(/\s+/g,' ')}», ${et('color')}, letra ${et('letra')}, pintura ${et('pintura')}${est.fleco==='no'?'':', fleco '+et('fleco')}, talla ${$('#talla').value}`,p:precio(),i:m.toDataURL('image/jpeg',.8)})});
const r=$('.reja');r.innerHTML=r.dataset.ids.split(',').map(i=>P.find(p=>p.id==i)).filter(Boolean).map(tarj).join('');
