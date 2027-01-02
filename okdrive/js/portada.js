import {SEN} from './preguntas.js';
const $=s=>document.querySelector(s),caja=$('.esc'),coche=$('.coche'),vol=$('.volante'),cua=$('.cuadro'),ficha=$('.ficha');
const quieto=matchMedia('(prefers-reduced-motion: reduce)').matches;
let i=0,resp=[],esc=null,plan2=null;
// cuadro de mandos: velocidad a la izquierda y aciertos a la derecha
const x=cua.getContext('2d');x.scale(2,2);let velAnt=-1,acAnt='';
function reloj(cx,cy,f,num,pie,marcas){const a0=Math.PI*.75,a1=Math.PI*2.25;const g=x.createRadialGradient(cx,cy,10,cx,cy,74);g.addColorStop(0,'#0a1428');g.addColorStop(1,'#050a14');x.fillStyle=g;x.beginPath();x.arc(cx,cy,74,0,7);x.fill();
  x.lineCap='butt';x.lineWidth=3.5;x.strokeStyle='#28406f';x.beginPath();x.arc(cx,cy,66,a0,a1);x.stroke();x.strokeStyle='#7db4ff';x.shadowColor='#3d86ff';x.shadowBlur=9;x.beginPath();x.arc(cx,cy,66,a0,a0+(a1-a0)*Math.max(.002,f));x.stroke();x.shadowBlur=0;
  for(let k=0;k<=marcas;k++){const a=a0+(a1-a0)*k/marcas;x.strokeStyle='#a9c8ff';x.lineWidth=1.6;x.beginPath();x.moveTo(cx+Math.cos(a)*62,cy+Math.sin(a)*62);x.lineTo(cx+Math.cos(a)*55,cy+Math.sin(a)*55);x.stroke()}
  x.fillStyle='#fff';x.textAlign='center';x.font='600 42px Overpass';x.fillText(num,cx,cy+13);x.font='500 13px Overpass';x.fillStyle='#a9c8ff';x.fillText(pie,cx,cy+33)}
function cuadro(v){const ac=resp.filter(Boolean).length,k=ac+'/'+resp.length;const r=Math.round(v);if(r===velAnt&&k===acAnt)return;velAnt=r;acAnt=k;x.clearRect(0,0,460,176);reloj(80,81,Math.min(1,v/140),String(r),'km/h',7);reloj(372,81,ac/SEN.length,String(ac),ac===1?'acierto':'aciertos',SEN.length)}
const cab={coloca(f){coche.style.transform=`translate(${f.x}px,${f.y}px) scale(${f.s})`;if(plan2)plan2(f)},mueve(e,s){vol.style.transform=`rotate(${(e.giro+Math.sin(s*.11)*.35*Math.min(1,e.v/40)).toFixed(3)}deg)`;const t=Math.min(1,e.v/60);coche.style.translate=`0 ${(Math.sin(s*2.3)*.55*t).toFixed(2)}px`;cuadro(e.v)}};

function pinta(){const q=SEN[i],hecha=resp.length>i;
  const pr=SEN.map((_,k)=>`<li class="${k<resp.length?(resp[k]?'si':'no'):k===i?'ya':''}"><span class="ocu">Señal ${k+1}${k<resp.length?(resp[k]?', bien':', mal'):k===i?', ahora':''}</span></li>`).join('');
  if(i>=SEN.length){const n=resp.filter(Boolean).length;ficha.innerHTML=`<ol class="pr">${pr}</ol><h2 tabindex="-1">${n===6?'Las seis bien':`Has acertado ${n} de 6`}</h2><p>En el examen del B son 30 preguntas y puedes fallar tres. ${n>=5?'Vas bien. Con el curso ves el resto del temario y haces tests completos.':'Lo que has fallado se explica en el curso, con vídeos y tests de cada tema.'}</p><div class="fin"><a class="btn" href="prueba-gratis.html">Probar gratis 24 horas</a><button type="button" class="lis" data-otra>Repetir</button></div>`;ficha.querySelector('h2').focus({preventScroll:true});return}
  ficha.innerHTML=`<ol class="pr">${pr}</ol><h2 id="preg" tabindex="-1">${q.p}</h2><div class="op" role="group" aria-labelledby="preg">${q.o.map((o,k)=>hecha?(k===q.c||k===q.m?`<p class="${k===q.c?'si':'no'}"><b>${k===q.c?(k===q.m?'Correcto':'La buena'):'Has puesto'}</b> ${o}</p>`:''):`<button type="button" data-o="${k}">${o}</button>`).join('')}</div>${hecha?`<p class="ex">${q.ex}</p><button type="button" class="btn" data-sig>${i<SEN.length-1?'Siguiente señal':'Ver el resultado'}</button>`:`<button type="button" class="lis" data-pista>Pedir una pista a Laura</button>`}`}
function senal(){if(esc)esc.senal(SEN[i].s);else if(plan2)plan2.cambia(SEN[i].s)}
ficha.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.o){const q=SEN[i];q.m=+b.dataset.o;resp.push(q.m===q.c);pinta();ficha.querySelector('[data-sig]').focus({preventScroll:true})}
  else if('sig'in b.dataset){i++;pinta();if(i<SEN.length){senal();ficha.querySelector('h2').focus({preventScroll:true})}else if(esc)esc.sigue()}
  else if('pista'in b.dataset){const p=document.createElement('p');p.className='ex';p.setAttribute('role','status');p.innerHTML='<b>Laura</b> '+SEN[i].pista;b.replaceWith(p)}
  else if('otra'in b.dataset){i=0;resp=[];for(const q of SEN)delete q.m;pinta();senal();ficha.querySelector('h2').focus({preventScroll:true})}});
pinta();cuadro(0);
// sin 3D: su foto con la señal dibujada encima
async function sin3d(m){const c=document.createElement('canvas');c.width=c.height=512;c.className='plana';c.setAttribute('aria-hidden','true');caja.append(c);await document.fonts.load('800 40px Overpass');plan2=f=>{const s=f.s;c.style.cssText=`width:${190*s}px;height:${190*s}px;left:${f.x+1210*s}px;top:${f.y+190*s}px`};plan2.cambia=t=>{const k=c.getContext('2d');k.clearRect(0,0,512,512);k.save();k.beginPath();m.contorno(t).forEach((p,n)=>k[n?'lineTo':'moveTo'](256+p[0]*510,256-p[1]*510));k.closePath();k.clip();k.drawImage(m.cara(t,512),0,0);k.restore()};const pon=()=>cab.coloca(m.encaja(caja.clientWidth,caja.clientHeight));new ResizeObserver(pon).observe(caja);pon();plan2.cambia(SEN[i].s)}
const hay=()=>{try{const c=document.createElement('canvas');return !!c.getContext('webgl2')}catch{return false}};
import('./escena.js').then(async m=>{cab.coloca(m.encaja(caja.clientWidth,caja.clientHeight));if(!hay()){await sin3d(m);document.documentElement.dataset.listo='plano';return}
  try{esc=await m.monta(caja,cab);await Promise.all([...coche.querySelectorAll('img')].map(q=>q.decode().catch(()=>{})));caja.classList.add('viva');if(i>0&&i<SEN.length)senal();window.__esc=esc;document.documentElement.dataset.listo='3d'}catch(err){console.warn(err);esc=null;caja.classList.remove('viva');caja.querySelector('.vista')?.remove();await sin3d(m);document.documentElement.dataset.listo='plano'}});
