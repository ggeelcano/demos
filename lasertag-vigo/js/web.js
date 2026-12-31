const $=s=>document.querySelector(s);
const cab=$('#cab'),ham=$('#ham'),nav=$('#nav');
const baja=()=>cab.classList.toggle('baja',scrollY>8);baja();addEventListener('scroll',baja,{passive:true});
const cierra=()=>{nav.classList.remove('abre');ham.setAttribute('aria-expanded','false')};
ham.addEventListener('click',()=>{const a=nav.classList.toggle('abre');ham.setAttribute('aria-expanded',a)});
nav.addEventListener('click',e=>e.target.closest('a')&&cierra());
addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('abre')){cierra();ham.focus()}});
document.addEventListener('click',e=>{if(!e.target.closest('#cab'))cierra()});
// calculadora de la portada
const ce=$('#ce');if(ce){let n=8;const o=$('#num'),bs=[...document.querySelectorAll('.calc .paso button')];const p=()=>{o.textContent=n;ce.textContent=n*15+' €';$('#cf').textContent=n*17+' €';$('#cres').href='reservar.html?n='+n;bs[0].disabled=n<=4;bs[1].disabled=n>=12};bs.forEach(b=>b.addEventListener('click',()=>{n=Math.min(12,Math.max(4,n+ +b.dataset.n));p()}));p()}
// alquiler
const fev=$('#fev');if(fev){const hoy=new Date();$('#ef').min=new Date(hoy-hoy.getTimezoneOffset()*6e4).toISOString().slice(0,10);fev.addEventListener('submit',e=>{e.preventDefault();const n=$('#en').value.trim(),l=$('#el').value.trim(),f=$('#ef').value,q=!/^[1-9]\d*$/.test(n)?['Dinos cuántas personas sois.','#en']:!l?['Dinos dónde es.','#el']:null;$('#efa').textContent=q?q[0]:'';if(q)return $(q[1]).focus();
const t=['Hola, quiero presupuesto para alquilar el equipo de laser tag.','Para: '+$('#eq').value,'Personas: '+n,f&&'Día: '+new Date(f+'T12:00').toLocaleDateString('es-ES',{weekday:'long',day:'numeric',month:'long',year:'numeric'}),'Tiempo: '+$('#ed').value.toLowerCase(),'Lugar: '+l,$('#eh').checked&&'Con obstáculos hinchables'].filter(Boolean).join('\n');open('https://wa.me/34624093692?text='+encodeURIComponent(t),'_blank','noopener')})}
// la portada llena justo lo que queda debajo de la cabecera
const jg=$('.juego');if(jg){const t=()=>document.documentElement.style.setProperty('--tope',Math.round(jg.getBoundingClientRect().top+scrollY)+'px');t();addEventListener('resize',t);document.fonts.ready.then(t)}
