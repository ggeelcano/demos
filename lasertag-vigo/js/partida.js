// La partida de la portada: carga la arena cuando la página ya se ve y lleva el marcador.
const $=s=>document.querySelector(s),caja=$('#juego'),q=new URLSearchParams(location.search);
const quieto=matchMedia('(prefers-reduced-motion:reduce)').matches;
const reto=Math.min(20000,Math.max(0,parseInt(q.get('reto'))||0)),de=(q.get('de')||'').replace(/[^\p{L}\p{N} '.-]/gu,'').trim().slice(0,18);
const mil=n=>n>9999?n.toLocaleString('es-ES'):String(n);
if(reto)$('#gancho').textContent=`${de||'Alguien'} ha hecho ${mil(reto)} puntos en esta arena. Tienes 30 segundos para ganarle.`;
let A=null,cargando=null,esperando=false,ctx=null,son=false,tecla=false,tx=0,ty=0;
const avisa=(que,d)=>H[que]?.(d);
function carga(){return cargando??=import('./arena.js').then(m=>m.creaArena({canvas:$('#lienzo'),avisa,quieto})).then(a=>{A=a;window.__arena=a;$('#lienzo').classList.add('ve');if(esperando){esperando=false;empieza()}return a}).catch(e=>{console.warn('sin 3D:',e.message);const b=$('#jugar');b.hidden=true;$('#gancho').textContent='De 4 a 12 personas, una hora, desde 15 €.';document.body.classList.remove('jugando')})}
const idle=window.requestIdleCallback||(f=>setTimeout(f,200));if(!navigator.connection?.saveData){if(document.readyState==='complete')idle(carga);else addEventListener('load',()=>idle(carga))}
// sonido hecho al momento, apagado de entrada
function zap(f0,f1,t,g,tipo='sawtooth'){if(!son||!ctx)return;const n=ctx.currentTime,o=ctx.createOscillator(),v=ctx.createGain();o.type=tipo;o.frequency.setValueAtTime(f0,n);o.frequency.exponentialRampToValueAtTime(f1,n+t);v.gain.setValueAtTime(g,n);v.gain.exponentialRampToValueAtTime(.0001,n+t);o.connect(v).connect(ctx.destination);o.start(n);o.stop(n+t)}
$('#sonido').onclick=()=>{son=!son;if(son){ctx??=new (window.AudioContext||window.webkitAudioContext)();ctx.resume()}$('#sonido').setAttribute('aria-pressed',son)};
const ve=(s,v)=>{$(s).hidden=!v};
let tT=0;const H={
 cuenta(n){ve('#cuenta',true);$('#cuenta').textContent=n;zap(440,430,.12,.06,'square')},
 ya(){ve('#cuenta',false);zap(880,860,.25,.06,'square')},
 tiempo(n){$('#reloj').textContent=n;$('#reloj').parentElement.classList.toggle('poco',n<=5);if(n<=5&&n>0)zap(600,590,.06,.04,'square')},
 tiro(r){zap(1900,190,.17,.05);$('#puntos').textContent=mil(A.S.puntos);if(r.dado){zap(240,70,.3,.09,'square');const b=document.createElement('b');b.textContent='+'+r.gana;b.style.left=Math.min(caja.clientWidth-50,Math.max(50,r.x))+'px';b.style.top=Math.max(90,r.y-34)+'px';$('#avisos').append(b);setTimeout(()=>b.remove(),850)}},
 teDan(){clearTimeout(tT);ve('#tocado',true);$('#mira').classList.add('off');zap(180,50,.5,.1);navigator.vibrate?.(120)},
 encendido(){ve('#tocado',false);$('#mira').classList.remove('off')},
 fin(r){let m=0;try{m=+localStorage.ltv||0;if(r.puntos>m)localStorage.ltv=r.puntos}catch{}ve('#tocado',false);ve('#mira',false);ve('#marcador',false);setTimeout(()=>{if(A.S.modo!=='fin')return;$('#ftit').textContent=mil(r.puntos)+' puntos';$('#fdet').textContent=(r.dados===0?'Esta vez no has dado a nadie.':`Has dado a ${r.dados} ${r.dados===1?'rival':'rivales'} en ${r.tiros} disparos.`)+(m&&r.puntos>m?' Es tu mejor partida.':m?` Tu mejor partida: ${mil(Math.max(m,r.puntos))}.`:'');const f=$('#freto');f.hidden=!reto;if(reto)f.textContent=r.puntos>reto?`Le has ganado a ${de||'quien te retó'} por ${mil(r.puntos-reto)}.`:r.puntos===reto?`Has empatado con ${de||'quien te retó'}.`:`Te faltan ${mil(reto-r.puntos+1)} para ganar a ${de||'quien te retó'}.`;ve('#final',true);$('#ftit').focus({preventScroll:true})},700)}};
function empieza(){if(!A){esperando=true;$('#jugar').textContent='Cargando la arena…';carga();return}$('#jugar').textContent='Jugar la partida';document.body.classList.add('jugando');caja.scrollIntoView({block:'end',behavior:'instant'});ve('#final',false);ve('#marcador',true);ve('#mira',true);ve('#tocado',false);$('#mira').classList.remove('off');$('#puntos').textContent='0';$('#reloj').textContent='30';$('#reloj').parentElement.classList.remove('poco');tx=ty=0;mueve(caja.clientWidth/2,caja.clientHeight*.52);A.empieza()}
function sal(){document.body.classList.remove('jugando');for(const s of ['#final','#marcador','#mira','#cuenta','#tocado'])ve(s,false);A?.para();$('#jugar').focus({preventScroll:true})}
$('#jugar').onclick=empieza;$('#otra').onclick=empieza;$('#salir').onclick=sal;
function mueve(x,y){tx=x;ty=y;$('#mira').style.transform=`translate(${x}px,${y}px)`;A?.apunta(x/caja.clientWidth*2-1,1-y/caja.clientHeight*2)}
const pos=e=>{const r=caja.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]},activo=()=>document.body.classList.contains('jugando')&&$('#final').hidden;
caja.addEventListener('pointermove',e=>{if(activo()&&e.pointerType==='mouse'){tecla=false;mueve(...pos(e))}});
caja.addEventListener('pointerdown',e=>{if(!activo()||e.target.closest('button,a,input')||e.button>0)return;e.preventDefault();const p=pos(e);mueve(...p);A.dispara(p[0]/caja.clientWidth*2-1,1-p[1]/caja.clientHeight*2,{tactil:e.pointerType!=='mouse'})});
const T=new Set();addEventListener('keydown',e=>{if(!activo())return;if(e.key==='Escape')return sal();if(e.key.startsWith('Arrow')){e.preventDefault();$('#mira').classList.add('tecla');if(!T.size){T.add(e.key);corre()}else T.add(e.key)}else if((e.key===' '||e.key==='Enter')&&!e.target.closest('button')){e.preventDefault();A.dispara(tx/caja.clientWidth*2-1,1-ty/caja.clientHeight*2,{tactil:true})}});
addEventListener('keyup',e=>T.delete(e.key));addEventListener('blur',()=>T.clear());
function corre(){if(!T.size||!activo())return;const v=9;mueve(Math.min(caja.clientWidth,Math.max(0,tx+(T.has('ArrowRight')-T.has('ArrowLeft'))*v)),Math.min(caja.clientHeight,Math.max(0,ty+(T.has('ArrowDown')-T.has('ArrowUp'))*v)));requestAnimationFrame(corre)}
$('#fform').addEventListener('submit',e=>{e.preventDefault();const p=A.S.puntos,n=$('#fnom').value.trim(),u=new URL(location.pathname.replace(/index\.html$/,''),location.origin);u.searchParams.set('reto',p);if(n)u.searchParams.set('de',n);open('https://wa.me/?text='+encodeURIComponent(`He hecho ${mil(p)} puntos en la arena de Laser Tag Vigo. A ver si me ganas: ${u.href}`),'_blank','noopener')});
