// Decoración del SXC sobre lienzo. Coordenadas en metros del propio coche: x hacia el morro, y hacia arriba, z a la derecha
import {LOGO} from './logo.js';
export const AT={W:2.64,H:3.60};
export const COLORES={rojo:{n:'Rojo Yacar',uno:'#c4101e',osc:'#2b2c2f',base:'#eceae6'},azul:{n:'Azul',uno:'#1650a8',osc:'#1f2430',base:'#f0efec'},verde:{n:'Verde lima',uno:'#a9c613',osc:'#1f3a86',base:'#f0efec'},naranja:{n:'Naranja',uno:'#ea5b0c',osc:'#2b2c30',base:'#f0efec'},gris:{n:'Gris y amarillo',uno:'#f2b705',osc:'#4a4c50',base:'#f0efec'}};
export const PRESET={color:'rojo',num:'16',nombre:'D. Calviño'};
const azar=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const P2={};const ruta=k=>P2[k]??=new Path2D(LOGO[k]);
const poli=(x,P,c)=>{x.fillStyle=c;x.beginPath();P.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.closePath();x.fill()};
// astilla: trazo fino que se afila en los dos extremos
const astilla=(x,p,d,l,w,c,r)=>{const n=[-d[1],d[0]],k=(r()-.5)*.25;x.fillStyle=c;x.beginPath();x.moveTo(p[0],p[1]);x.quadraticCurveTo(p[0]+d[0]*l*.45+n[0]*(w+k*w),p[1]+d[1]*l*.45+n[1]*(w+k*w),p[0]+d[0]*l,p[1]+d[1]*l);x.quadraticCurveTo(p[0]+d[0]*l*.4-n[0]*w*.55,p[1]+d[1]*l*.4-n[1]*w*.55,p[0],p[1]);x.fill()};
// mancha: polígono cuyo borde abierto se deshace en brochazos hacia d
function mancha(x,borde,resto,d,amp,c,r,{paso=.011,gotas=.5}={}){const n=[-d[1],d[0]],P=[];const G=[];for(let i=0;i<borde.length-1;i++){const a=borde[i],b=borde[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),N=Math.max(1,Math.round(L/paso));for(let k=0;k<N;k++){const t=(k+(r()-.5)*.5)/N,q=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],e=[(b[0]-a[0])/L,(b[1]-a[1])/L];const s=r()<.60?amp*Math.pow(r(),2.1):amp*.06*r(),w=paso*(.35+.55*r());const j=-amp*.10*r();P.push([q[0]-e[0]*w+d[0]*j,q[1]-e[1]*w+d[1]*j]);if(s>amp*.10){P.push([q[0]-e[0]*w*.35+d[0]*s*.72,q[1]-e[1]*w*.35+d[1]*s*.72],[q[0]+d[0]*s,q[1]+d[1]*s],[q[0]+e[0]*w*.45+d[0]*s*.55,q[1]+e[1]*w*.45+d[1]*s*.55]);if(r()<gotas)G.push([q,s])}P.push([q[0]+e[0]*w+d[0]*j,q[1]+e[1]*w+d[1]*j])}}
 poli(x,[...P,...resto],c);for(const [q,s] of G){let t=s+amp*(.05+.1*r());for(let k=0;k<1+r()*3;k++){const l=amp*(.05+.22*r()*r()),w=.0012+.0032*r(),o=(r()-.5)*.012;astilla(x,[q[0]+d[0]*t+n[0]*o,q[1]+d[1]*t+n[1]*o],d,l,w,c,r);t+=l+amp*(.03+.12*r())}}}
const lluvia=(x,zona,d,n,c,r,{l=[.03,.16],w=[.0015,.006]}={})=>{for(let i=0;i<n;i++){const u=r(),v=r(),p=zona(u,v),q=r();astilla(x,p,d,l[0]+(l[1]-l[0])*q*q,w[0]+(w[1]-w[0])*r()*r(),c,r)}};
const cuad=(a,b,c,d)=>(u,v)=>[0,1].map(j=>(1-u)*(1-v)*a[j]+u*(1-v)*b[j]+u*v*c[j]+(1-u)*v*d[j]);
// CROSS con trazo de esquinas redondeadas, a juego con el RACING del logo
function cross(x,c){const L=[[262,'C'],[430,'R'],[598,'O'],[766,'S'],[934,'S']],w=88,y0=231,y1=272,ym=251.5,r=13;x.save();x.strokeStyle=c;x.lineWidth=11;x.lineJoin='round';x.lineCap='butt';for(const [a,k] of L){const b=a+w,p=new Path2D();if(k==='C'){p.moveTo(b,y0);p.lineTo(a+r,y0);p.quadraticCurveTo(a,y0,a,y0+r);p.lineTo(a,y1-r);p.quadraticCurveTo(a,y1,a+r,y1);p.lineTo(b,y1)}else if(k==='R'){p.moveTo(a,y1+5);p.lineTo(a,y0);p.lineTo(b-r,y0);p.quadraticCurveTo(b,y0,b,y0+r*.8);p.quadraticCurveTo(b,ym+4,b-r,ym+4);p.lineTo(a+22,ym+4);p.moveTo(a+40,ym+4);p.lineTo(b+2,y1+3)}else if(k==='O'){p.moveTo(a+r,y0);p.lineTo(b-r,y0);p.quadraticCurveTo(b,y0,b,y0+r);p.lineTo(b,y1-r);p.quadraticCurveTo(b,y1,b-r,y1);p.lineTo(a+r,y1);p.quadraticCurveTo(a,y1,a,y1-r);p.lineTo(a,y0+r);p.quadraticCurveTo(a,y0,a+r,y0);p.closePath()}else{p.moveTo(b,y0);p.lineTo(a+r,y0);p.quadraticCurveTo(a,y0,a,y0+r*.8);p.quadraticCurveTo(a,ym,a+r,ym);p.lineTo(b-r,ym);p.quadraticCurveTo(b,ym,b,ym+r*.8);p.quadraticCurveTo(b,y1,b-r,y1);p.lineTo(a,y1)}x.stroke(p)}x.restore()}
export function rotulo(x,cx,cy,w,ang,{c='#f3f2ef',aguja='#c4101e',sub='#c4101e',conCross=true}={}){const k=w/LOGO.w;x.save();x.translate(cx,cy);x.rotate(ang);x.scale(k,k);x.translate(-LOGO.w/2,-LOGO.h/2);x.fillStyle=c;x.fill(ruta('yacar'),'evenodd');x.fillStyle=aguja;x.fill(ruta('aguja'),'evenodd');if(conCross)cross(x,sub);x.restore()}
const texto=(x,t,cx,cy,h,ang,c,{fam='Saira',peso=700,est='75%',tr=0,max,al='center'}={})=>{x.save();x.translate(cx,cy);x.rotate(ang);const k=h/100;x.scale(k,k);x.font=`${peso} 138px ${fam}`;try{x.fontStretch=est==='75%'?'condensed':est==='62%'?'extra-condensed':'normal';x.letterSpacing=tr+'px'}catch(e){}x.textAlign=al;x.textBaseline='alphabetic';x.fillStyle=c;if(max){const w=x.measureText(t).width*k;if(w>max)x.scale(max/w,1)}x.fillText(t,0,50);x.restore()};
// contorno de los dos rebajes del capó, igual que en el modelo
const gota=s=>{const o=[],c=t=>.168-.092*t,w=t=>.052-.026*t;for(let i=0;i<=10;i++){const t=-.0+i/10;o.push([-.475+t*.475,s*(c(t)+w(t))])}for(let i=1;i<8;i++){const a=Math.PI/2-i/8*Math.PI;o.push([0+Math.cos(a)*.030,s*(c(1)+Math.sin(a)*w(1))])}for(let i=10;i>=0;i--){const t=i/10;o.push([-.475+t*.475,s*(c(t)-w(t))])}for(let i=1;i<8;i++){const a=-Math.PI/2-i/8*Math.PI;o.push([-.475+Math.cos(a)*.052,s*(c(0)+Math.sin(a)*w(0))])}return o};
// dorsal y nombre del piloto
function rotula(x,D,base){for(const s of [1,-1]){const q=s>0?[2.36-1.262,1.26-1.1455]:[.27+1.262,2.38-1.1455];texto(x,D.nombre.toUpperCase(),q[0],q[1],.0265,s*.102,base,{peso:500,est:'100%',tr:10,max:.50})}
 x.save();x.translate(2.36,2.66);const f=-Math.PI/2;texto(x,D.num,-.125,0,.098,f,'#c8dc1e',{est:'62%',max:.150});texto(x,D.nombre,-.592,0,.026,f,base,{peso:600,est:'100%',max:.30});x.restore();
 texto(x,D.num,.44,4.135-.708,.150,0,'#f39a16',{est:'62%',max:.135});texto(x,D.num,1.840,3.234,.135,0,'#c8dc1e',{est:'62%',max:.185})}
// fondo: imagen ya horneada (rápida) o, si falta, dibujada aquí. solo: sin dorsal ni nombre
export function lienzo(px,d={}){const D={...PRESET,...d},C=typeof D.color==='string'?COLORES[D.color]:D.color,{uno,osc,base}=C,neg='#17181a',gr='#9a9b9e';const cv=document.createElement('canvas');cv.width=px;cv.height=Math.round(px*AT.H/AT.W);const x=cv.getContext('2d');x.scale(px/AT.W,px/AT.W);if(D.fondo){x.drawImage(D.fondo,0,0,AT.W,AT.H);if(!D.solo)rotula(x,D,base);return cv}x.fillStyle=base;x.fillRect(0,0,AT.W,AT.H);
 for(const s of [1,-1]){x.save();x.beginPath();x.rect(0,s>0?0:1.125,2.64,1.125);x.clip();x.translate(s>0?2.36:.27,s>0?1.26:2.38);x.scale(s,-1);const r=azar(41);const d=[.92,-.39],e=[-.92,.39];
  // lateral bajo: rojo, y el carbón que sube desde abajo
  poli(x,[[.24,.16],[.24,.47],[-.13,.515],[-.474,.63],[-1.0,.575],[-1.58,.65],[-1.58,.16]],uno);
  mancha(x,[[-1.60,.560],[-1.32,.520],[-1.02,.490],[-.78,.455],[-.60,.400],[-.46,.330],[-.38,.255],[-.30,.17]],[[-.30,.14],[-1.62,.14]],[.80,.60],.105,osc,r,{paso:.012});
  lluvia(x,cuad([-1.50,.50],[-.95,.46],[-.85,.52],[-1.45,.60]),d,70,osc,r,{l:[.04,.20],w:[.002,.008]});lluvia(x,cuad([-1.52,.18],[-1.15,.18],[-1.0,.30],[-1.50,.36]),d,46,uno,r,{l:[.05,.24],w:[.002,.011]});lluvia(x,cuad([-.62,.18],[-.30,.18],[-.26,.36],[-.52,.42]),e,40,osc,r,{l:[.03,.16],w:[.002,.007]});
  lluvia(x,cuad([-.50,.44],[-.12,.36],[-.06,.50],[-.44,.60]),d,34,base,r,{l:[.05,.22],w:[.002,.010]});lluvia(x,cuad([-.20,.22],[.12,.22],[.14,.34],[-.14,.40]),d,18,base,r,{l:[.03,.15],w:[.002,.007]});
  // moldura del capó y cintura
  poli(x,[[.24,.44],[.24,.50],[.201,.482],[-.132,.60],[-.647,.80],[-.70,.70],[-1.60,.70],[-1.60,.615],[-1.496,.618],[-1.001,.554],[-.474,.611],[-.132,.495]],base);
  mancha(x,[[-.86,.70],[-.80,.64],[-.72,.572]],[[-1.0,.54],[-1.62,.60],[-1.62,.72]],[.97,-.22],.20,uno,r,{paso:.010});lluvia(x,cuad([-1.10,.575],[-.70,.60],[-.66,.66],[-1.05,.66]),[.98,-.18],22,osc,r,{l:[.04,.20],w:[.0012,.005]});lluvia(x,cuad([-1.30,.60],[-1.0,.585],[-.95,.655],[-1.25,.66]),[.98,-.18],10,base,r,{l:[.04,.16],w:[.001,.004]});
  mancha(x,[[.05,.515],[.10,.47],[.14,.43]],[[.26,.42],[.26,.51]],[-.93,.36],.13,uno,r,{paso:.008});
  // montante, larguero del techo y poste
  poli(x,[[-.60,.83],[-.66,.72],[-.76,.72],[-.96,1.09],[-1.60,1.158],[-1.66,1.17],[-1.76,1.23],[-1.60,1.215],[-.948,1.146]],osc);poli(x,[[-.60,.84],[-.62,.70],[-.75,.66],[-.80,.76],[-.72,.90]],base);
  mancha(x,[[-.70,.93],[-.74,.88],[-.82,.80]],[[-.76,.69],[-.60,.70],[-.60,.84]],[-.52,.85],.12,base,r,{paso:.009});
  mancha(x,[[-1.50,1.20],[-1.49,1.15],[-1.47,1.11]],[[-1.66,1.11],[-1.78,1.24]],[.97,-.1],.13,uno,r,{paso:.009});
  poli(x,[[-1.44,.70],[-1.56,1.155],[-1.67,1.165],[-1.57,.67]],base);mancha(x,[[-1.44,.90],[-1.60,.84]],[[-1.60,.66],[-1.42,.66]],[-.1,.99],.13,osc,r,{paso:.010});lluvia(x,cuad([-1.60,.90],[-1.50,.90],[-1.54,1.12],[-1.63,1.12]),[-.24,.97],16,osc,r,{l:[.04,.16],w:[.002,.006]});lluvia(x,cuad([-1.56,.70],[-1.47,.70],[-1.52,.86],[-1.58,.86]),[-.24,.97],9,uno,r,{l:[.04,.14],w:[.002,.007]});
  // aleta trasera: blanco arriba, rojo en diagonal y carbón
  poli(x,[[-1.58,.66],[-1.66,1.25],[-2.36,1.25],[-2.36,.60],[-1.60,.60]],base);
  mancha(x,[[-2.30,1.06],[-2.02,1.01],[-1.84,.95],[-1.70,.83]],[[-1.58,.66],[-2.36,.60]],[.60,.80],.13,uno,r,{paso:.012});
  mancha(x,[[-2.34,.985],[-2.12,.955],[-1.96,.915],[-1.84,.86],[-1.80,.80]],[[-1.86,.76],[-2.02,.785],[-2.34,.80]],[.80,.60],.10,osc,r,{paso:.011});
  lluvia(x,cuad([-2.22,.96],[-1.86,.86],[-1.74,1.02],[-2.10,1.08]),[.80,.60],52,base,r,{l:[.05,.24],w:[.002,.011]});lluvia(x,cuad([-1.98,.80],[-1.66,.72],[-1.64,.86],[-1.88,.90]),[.80,.60],30,osc,r,{l:[.05,.18],w:[.002,.010]});lluvia(x,cuad([-2.05,1.05],[-1.75,1.08],[-1.72,1.13],[-1.95,1.11]),[.80,.60],14,uno,r,{l:[.03,.14],w:[.002,.007]});
  // curva doble que llevan pintada en la aleta
  x.lineCap='round';for(const [k,w,c] of [[0,.013,base],[.030,.005,base]]){x.strokeStyle=c;x.lineWidth=w;x.beginPath();x.moveTo(-2.19,.835-k*.4);x.bezierCurveTo(-2.05,.93-k,-1.86,.90-k,-1.665,.715-k*.2);x.stroke()}
  x.restore();
  const pos=(a,b)=>s>0?[2.36+a,1.26-b]:[.27-a,2.38-b];
  let q=pos(-.985,.372);rotulo(x,q[0],q[1],.70,s*.045,{aguja:uno,sub:uno===osc?base:uno});
  q=pos(-1.995,.948);rotulo(x,q[0],q[1],.185,s*-.12,{c:base,aguja:uno,conCross:false})}
 // planta: capó, parabrisas y techo
 x.save();x.beginPath();x.rect(0,2.25,2.64,.82);x.clip();x.translate(2.36,2.66);{const r=azar(7);
  poli(x,[[.23,-.105],[.23,.105],[.2035,.103],[-.5385,.2425],[-.629,.262],[-.66,.262],[-.66,-.262],[-.629,-.262],[-.5385,-.2425],[.2035,-.103]],osc);
  // gris cepillado
  lluvia(x,cuad([-.50,-.16],[-.05,-.07],[-.05,.07],[-.50,.16]),[.995,.05],90,'#4d4f54',r,{l:[.05,.25],w:[.001,.006]});lluvia(x,cuad([-.50,-.10],[-.12,-.06],[-.12,.06],[-.50,.10]),[.995,-.04],26,gr,r,{l:[.02,.13],w:[.0008,.0022]});
  mancha(x,[[.030,-.17],[.005,-.06],[.018,.06],[.030,.17]],[[.25,.17],[.25,-.17]],[-1,0],.12,uno,r,{paso:.010});mancha(x,[[.120,-.16],[.100,-.05],[.104,.05],[.120,.16]],[[.25,.16],[.25,-.16]],[-1,0],.10,base,r,{paso:.009});poli(x,[[.176,-.16],[.176,.16],[.25,.16],[.25,-.16]],uno);
  for(const s of [1,-1]){const g=gota(s);poli(x,g,'#25262a');x.strokeStyle=base;x.lineWidth=.0042;x.lineJoin='round';x.beginPath();g.forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));x.closePath();x.stroke()}
  // zona exterior del capó en blanco
  for(const s of [1,-1])poli(x,[[.24,s*.108],[.24,s*.17],[-.12,s*.24],[-.66,s*.37],[-.70,s*.30],[-.632,s*.262],[-.5385,s*.2425],[.2035,s*.103]],base);
  // montantes, visera y techo
  poli(x,[[-.63,-.27],[-.63,.27],[-1.80,.27],[-1.80,-.27]],osc);mancha(x,[[-1.36,-.22],[-1.30,-.07],[-1.33,.07],[-1.36,.22]],[[-1.80,.22],[-1.80,-.22]],[1,0],.22,uno,r,{paso:.012});mancha(x,[[-1.58,-.22],[-1.54,-.06],[-1.55,.08],[-1.58,.22]],[[-1.80,.22],[-1.80,-.22]],[1,0],.16,base,r,{paso:.011});poli(x,[[-1.75,-.42],[-2.36,-.42],[-2.36,.42],[-1.75,.42]],base);
  const f=-Math.PI/2;rotulo(x,-.372,0,.245,f,{c:base,aguja:uno,conCross:false});texto(x,'yacarcross.es',-.912,0,.026,f,base,{peso:500,est:'100%',max:.24});}
 x.restore();
 // trasera: laterales grises, lengüeta con el dorsal
 x.save();x.beginPath();x.rect(0,3.075,.90,.53);x.clip();x.translate(.44,4.135);x.scale(1,-1);{const r=azar(19);poli(x,[[-.44,.50],[.44,.50],[.44,1.08],[-.44,1.08]],base);for(const s of [1,-1]){mancha(x,[[s*.36,.90],[s*.27,.875],[s*.18,.86]],[[s*.09,.80],[s*.09,.50],[s*.42,.50],[s*.42,.90]],[s*.5,.86],.07,osc,r,{paso:.010});poli(x,[[s*.102,.848],[s*.139,.753],[s*.114,.560],[s*.074,.560]],osc);lluvia(x,cuad([s*.10,.86],[s*.20,.88],[s*.19,1.0],[s*.09,.96]),[s*.6,.8],12,uno,r,{l:[.03,.10],w:[.002,.007]})}poli(x,[[-.080,.99],[.080,.99],[.102,.848],[.074,.55],[-.074,.55],[-.102,.848]],uno)}
 x.restore();
 // portanúmeros de carbono con el dorsal
 {const X0=1.50,Y0=3.075;x.save();x.beginPath();x.rect(X0,Y0,.70,.40);x.clip();x.fillStyle='#17181a';x.fillRect(X0,Y0,.70,.40);for(let i=0;i<140;i++)for(let j=0;j<80;j++){x.fillStyle=(i+j)%4<2?'#1e1f22':'#121315';x.fillRect(X0+i*.005,Y0+j*.005,.005,.005)}x.restore();poli(x,[[1.735,3.142],[1.945,3.142],[1.945,3.326],[1.735,3.326]],'#0f0f10');x.strokeStyle=base;x.lineWidth=.003;x.strokeRect(1.739,3.146,.202,.176)}
 // filetes en cantos y pliegues
 if(D.fil){x.strokeStyle=base;x.lineCap='butt';x.lineJoin='round';const t=(L,w)=>{x.lineWidth=w;x.beginPath();for(const l of L){x.moveTo(l[0]/1e3,l[1]/1e3);for(let i=2;i<l.length;i+=2)x.lineTo(l[i]/1e3,l[i+1]/1e3)}x.stroke()};t(D.fil.canto,.013);t(D.fil.pliegue,.0052)}
 if(!D.solo)rotula(x,D,base);return cv}
