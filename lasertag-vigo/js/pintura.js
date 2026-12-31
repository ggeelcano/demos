// Pintura flúor a pincel: letras y dibujos trazados a mano, como los de los paneles de la arena.
const L={A:'0,6 2,0 4,6|.8,4 3.2,4',B:'0,0 0,6|~0,0 3,.2 3,2.6 0,2.9|~0,2.9 3.6,3.1 3.6,5.9 0,6',C:'~3.7,1 2,0 .2,1.6 .2,4.4 2,6 3.8,5',D:'0,0 0,6|~0,0 2.6,.2 3.8,3 2.6,5.8 0,6',E:'3.4,0 0,0 0,6 3.5,6|0,2.9 2.8,2.9',F:'3.4,0 0,0 0,6|0,2.9 2.8,2.9',G:'~3.7,1 2,0 .2,1.6 .2,4.4 2,6 3.7,5.2 3.7,3.4|2.2,3.4 3.9,3.4',H:'0,0 0,6|3.6,0 3.6,6|0,3 3.6,3',I:'.3,0 .3,6',J:'~2.8,0 2.8,4.6 1.4,6 0,4.8',K:'0,0 0,6|3.4,0 0,3.4|1.1,2.7 3.6,6',L:'0,0 0,6 3.2,6',M:'0,6 .4,0 2.3,3.6 4.2,0 4.6,6',N:'0,6 0,0 3.6,6 3.6,0',O:'~2,0 .1,1.6 .1,4.4 2,6 3.9,4.4 3.9,1.6 2,0 1.2,.4',P:'0,0 0,6|~0,0 3.4,.2 3.4,3 0,3.3',Q:'~2,0 .1,1.6 .1,4.4 2,6 3.9,4.4 3.9,1.6 2,0|2.4,4.2 4.1,6.3',R:'0,0 0,6|~0,0 3.4,.2 3.4,3 0,3.3|1.2,3.3 3.6,6',S:'~3.5,.8 1.8,-.1 .2,1.2 1.6,2.8 3.4,4 2.4,6 .1,5.2',T:'0,0 4,0|2,0 2,6',U:'~0,0 0,4.4 1.8,6 3.6,4.4 3.6,0',V:'0,0 1.9,6 3.8,0',W:'0,0 1.1,6 2.5,2 3.9,6 5,0',X:'0,0 3.6,6|3.6,0 0,6',Y:'0,0 1.9,3|3.8,0 1.9,3 1.6,6',Z:'0,0 3.6,0 0,6 3.7,6',
0:'~1.8,0 .1,1.6 .1,4.4 1.8,6 3.5,4.4 3.5,1.6 1.8,0 1.1,.4',1:'.1,1.3 1.4,0 1.4,6',2:'~.1,1.2 1.6,0 3.2,1.4 1.8,3.8 0,6|0,6 3.6,6',3:'~.2,.6 2,0 3,1.4 1.4,2.8|~1.4,2.8 3.6,3.6 3,5.8 0,5.6',4:'2.8,6 2.8,0 0,4.2 3.8,4.2',5:'3.3,0 .4,0 .2,2.6|~.2,2.6 2.6,2.2 3.6,4.2 2.2,6 0,5.5',6:'~3,.2 .8,1.8 .1,4.4 1.8,6 3.5,4.6 2,3 .3,3.9',7:'0,0 3.6,0 1.2,6',8:'~1.9,2.8 .3,1.5 1.9,0 3.4,1.5 1.9,2.8 .1,4.4 1.9,6 3.7,4.4 1.9,2.8',9:'~3.3,2.2 1.6,3.2 .2,1.7 1.7,0 3.3,1.4 3.2,3.6 2,6',
'.':'.2,5.9 .35,6','-':'0,3.2 2,3.2',':':'.2,1.8 .3,1.9|.2,4.9 .3,5',',':'.4,5.6 0,6.8','!':'.4,0 .3,4|.3,5.8 .4,5.9','?':'~.1,1.2 1.6,0 3,1.4 1.5,3 1.4,4.2|1.4,5.8 1.5,5.9','/':'0,6.4 2.6,-.4',"'":'.3,0 .1,1.3','&':'~3.6,6 .8,2 1.4,.1 2.6,1.2 .2,4.2 1.4,6 3.6,3.8'};
const TILDE={'Á':'A','É':'E','Í':'I','Ó':'O','Ú':'U','À':'A','È':'E','Ò':'O'};
const azar=s=>()=>((s=Math.imul(s^s>>>15,1|s)+0x6D2B79F5|0)>>>0)/4294967296;
const trozos=s=>s.split('|').map(t=>({c:t[0]==='~',p:t.replace('~','').split(' ').map(q=>q.split(',').map(Number))}));
function glifo(c){c=c.toUpperCase();let t=[];const b=TILDE[c]||(c==='Ñ'?'N':c==='Ü'?'U':c==='Ç'?'C':c);if(L[b])t=trozos(L[b]);let w=Math.max(.6,...t.flatMap(s=>s.p.map(q=>q[0])));if(c in TILDE)t.push({c:false,p:[[w*.42,-1],[w*.42+1,-2]]});if(c==='Ñ')t.push({c:true,p:[[.4,-1.1],[1.3,-1.7],[2.2,-1.1],[3.2,-1.7]]});if(c==='Ü')t.push({c:false,p:[[.9,-1.3],[1,-1.3]]},{c:false,p:[[2.7,-1.3],[2.8,-1.3]]});return {t,w}}
export const ancho=(txt,alto)=>{const e=alto/6;let x=0;for(const c of txt)x+=c===' '?2.4*e:(glifo(c).w+1.25)*e;return x-1.25*e};
// un trazo: pincel seco, con bordes irregulares y calvas
export function trazo(g,p,color,w,o={}){
  const r=azar(o.semilla||((p[0][0]*131+p[0][1]*977+p.length*7919)|0)),pts=[];
  if(o.curva&&p.length>2){for(let i=0;i<p.length-1;i++){const a=p[Math.max(0,i-1)],b=p[i],c=p[i+1],d=p[Math.min(p.length-1,i+2)];for(let k=0;k<12;k++){const t=k/12,t2=t*t,t3=t2*t;pts.push([0,1].map(q=>.5*(2*b[q]+(c[q]-a[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*t2+(3*b[q]-a[q]-3*c[q]+d[q])*t3)))}}pts.push(p.at(-1))}
  else for(let i=0;i<p.length-1;i++){const n=Math.max(2,Math.hypot(p[i+1][0]-p[i][0],p[i+1][1]-p[i][1])/(w*.6)|0);for(let k=0;k<n+(i===p.length-2);k++)pts.push([0,1].map(q=>p[i][q]+(p[i+1][q]-p[i][q])*k/n))}
  g.save();g.lineCap=g.lineJoin='round';g.strokeStyle=color;
  const tem=w*.07,jit=pts.map(q=>[q[0]+(r()-.5)*tem*2,q[1]+(r()-.5)*tem*2]);
  const linea=(dx,dy,lw,a)=>{g.globalAlpha=a;g.lineWidth=lw;g.beginPath();jit.forEach((q,i)=>i?g.lineTo(q[0]+dx,q[1]+dy):g.moveTo(q[0]+dx,q[1]+dy));g.stroke()};
  if(o.halo!==0){g.save();g.shadowColor=color;g.shadowBlur=w*(o.halo||1.1);linea(0,0,w*.7,.55);g.restore()}
  linea(0,0,w*.86,.8);for(let i=0;i<7;i++){const a=r()*6.28,d=r()*w*.34;linea(Math.cos(a)*d,Math.sin(a)*d,w*(.12+r()*.24),.42)}
  g.globalAlpha=.85;g.strokeStyle=o.fondo||'#050308';g.lineCap='butt';const largo=pts.length;for(let i=0;i<largo*(o.seco??.5);i++){const k=r()*(jit.length-1)|0,[x,y]=jit[k],[x2,y2]=jit[k+1],m=Math.hypot(x2-x,y2-y)||1,s=(r()-.5)*w*.9,l=w*(.2+r()*.9);const nx=-(y2-y)/m*s,ny=(x2-x)/m*s;g.globalAlpha=.25+r()*.5;g.lineWidth=w*(.015+r()*.05);g.beginPath();g.moveTo(x+nx,y+ny);g.lineTo(x+nx+(x2-x)/m*l,y+ny+(y2-y)/m*l);g.stroke()}
  g.restore();
}
export function escribe(g,txt,x,y,alto,color,o={}){const e=alto/6,w=o.grosor||alto*.13;let k=0;for(const c of txt){if(c===' '){x+=2.4*e;continue}const {t,w:an}=glifo(c),b=o.baila===0?0:Math.sin(k*2.1+1)*alto*.035;for(const s of t)trazo(g,s.p.map(q=>[x+q[0]*e,y+b+q[1]*e]),color,w,{...o,curva:s.c,semilla:(k+1)*7717+s.p.length*31});x+=(an+1.25)*e;k++}return x}
const en=(x,y,s,rot,g,f)=>{g.save();g.translate(x,y);g.rotate(rot||0);g.scale(s,s);f();g.restore()};
const lleno=(g,p,color)=>{g.save();g.fillStyle=color;g.globalAlpha=.88;g.beginPath();p.forEach((q,i)=>i?g.quadraticCurveTo(...q):g.moveTo(...q));g.closePath();g.fill();g.restore()};
// dibujos: unidad ~100 px de alto
export const dibujo={
  marciano(g,x,y,s,c,o={}){en(x,y,s,o.giro,g,()=>{const w=o.grosor||3.6;trazo(g,[[2,-50],[-22,-45],[-38,-26],[-40,-4],[-30,18],[-14,36],[3,51],[20,32],[36,10],[42,-12],[37,-32],[22,-46],[0,-50]],c,w,{curva:true,seco:.25});lleno(g,[[-27,-19],[-8,-17,-6,3],[-24,0,-27,-19]],c);lleno(g,[[28,-23],[8,-17,8,4],[26,-3,28,-23]],c);trazo(g,[[-10,20],[1,24],[12,20]],c,w*.8,{curva:true,seco:.2})})},
  estrella(g,x,y,s,c,o={}){en(x,y,s,o.giro,g,()=>{const w=o.grosor||9;trazo(g,[[-34,34],[2,-44],[26,38]],c,w);trazo(g,[[26,38],[-42,-12],[42,-14],[-34,34]],c,w)})},
  cruz(g,x,y,s,c,o={}){en(x,y,s,o.giro,g,()=>{const w=o.grosor||12;trazo(g,[[-30,40],[22,-44]],c,w);trazo(g,[[-38,-8],[36,14]],c,w);trazo(g,[[-8,-34],[10,30]],c,w)})},
  flecha(g,x,y,s,c,o={}){en(x,y,s,o.giro,g,()=>{const w=o.grosor||9;trazo(g,[[-44,0],[44,2]],c,w);trazo(g,[[-22,-20],[-46,0],[-22,20]],c,w)})},
  doble(g,x,y,s,c,o={}){en(x,y,s,o.giro,g,()=>{const w=o.grosor||15;trazo(g,[[-62,0],[62,1]],c,w);trazo(g,[[-44,-24],[-72,0],[-44,24]],c,w);trazo(g,[[44,-24],[72,1],[44,25]],c,w)})},
  radio(g,x,y,s,c,o={}){en(x,y,s,o.giro,g,()=>{g.fillStyle=c;g.globalAlpha=.9;g.beginPath();g.arc(0,0,8,0,7);g.fill();for(let i=0;i<3;i++){const a=i*2.094+.52;g.beginPath();g.arc(0,0,40,a,a+1.05);g.arc(0,0,14,a+1.05,a,true);g.closePath();g.fill()}})},
  conejo(g,x,y,s,c,o={}){en(x,y,s,o.giro,g,()=>{const w=o.grosor||6;trazo(g,[[-16,4],[-26,-44],[-8,-40],[-4,0]],c,w,{curva:true});trazo(g,[[4,0],[10,-44],[26,-36],[15,6]],c,w,{curva:true});trazo(g,[[-14,2],[-26,20],[-12,40],[14,40],[26,20],[12,2],[-12,2]],c,w,{curva:true});trazo(g,[[-9,17],[-8,19]],c,w*1.2);trazo(g,[[10,17],[11,19]],c,w*1.2);trazo(g,[[-6,29],[1,32],[8,28]],c,w*.8,{curva:true})})},
  cuadros(g,x,y,s,c,o={}){en(x,y,s,o.giro,g,()=>{const w=o.grosor||6;for(const [a,b,d,h] of [[-46,-34,34,26],[6,-32,32,24],[-34,14,70,36]])trazo(g,[[a,b],[a+d,b-2],[a+d-1,b+h],[a+1,b+h+1],[a,b]],c,w)})},
  brocha(g,x,y,s,c,o={}){en(x,y,s,o.giro,g,()=>{const r=azar(91);for(let i=0;i<16;i++){const yy=-30+i*4;trazo(g,[[-44+r()*26,yy+22],[8+r()*36,yy-24+r()*8]],c,2.2+r()*4,{seco:2.4,halo:.3})}})},
};
export const FLUOR={verde:'#2bff4e',naranja:'#ff4a1f',rojo:'#ff2438',amarillo:'#f4ff2a',cian:'#35f0ff',blanco:'#cfd6ff'};
