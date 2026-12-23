/* Dibujo de una banda abrasiva en perspectiva, con las proporciones que pida el cliente (sirve en la web y al construir la portada) */
globalThis.dibujaBanda=(an,la,{ancho=640,alto=330,color=[176,58,46],cotas=true}={})=>{
 const D=Math.max(Math.min(la*.16,170),14),recto=Math.max((la-Math.PI*D)/2,D*.4);          // el largo es la vuelta entera: dos rodillos y dos tramos rectos
 const mi=ancho<500?14:cotas?30:26,md=cotas?(ancho<500?134:146):26,mt=26,mb=cotas?50:26,cx=.62,cy=.42;const aw=ancho-mi-md,ah=alto-mt-mb;const e=Math.min(aw/(recto+D+an*cx),ah/(D+an*cy));
 const d=Math.max(D*e,15),r=d/2,re=recto*e,a=Math.max(an*e,3),vx=a*cx,vy=-a*cy;const ox=mi+Math.max(0,aw-(re+d+vx))/2+r,oy=mt+Math.max(0,ah-(d-vy))/2-vy+r;
 const N=26,P=[];const mete=(x,y,n)=>P.push([x,y,n]);
 for(let i=0;i<=8;i++)mete(ox+re*i/8,oy-r,-Math.PI/2);for(let i=1;i<=N;i++){const t=-Math.PI/2+Math.PI*i/N;mete(ox+re+Math.cos(t)*r,oy+Math.sin(t)*r,t)}
 for(let i=1;i<=8;i++)mete(ox+re-re*i/8,oy+r,Math.PI/2);for(let i=1;i<=N;i++){const t=Math.PI/2+Math.PI*i/N;mete(ox+Math.cos(t)*r,oy+Math.sin(t)*r,t)}
 const f=n=>n.toFixed(1),den=[],fue=[],tela=[196,176,146];const tono=(c,k)=>`rgb(${c.map(v=>Math.round(Math.max(0,Math.min(255,v*k)))).join()})`;
 for(let i=0;i<P.length-1;i++){const [x1,y1,n1]=P[i],[x2,y2,n2]=P[i+1],n=(n1+n2)/2,nx=Math.cos(n),ny=Math.sin(n),luz=.66+.42*Math.max(0,-ny*.85+nx*.2);const q=c=>`<path d="M${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}L${f(x2+vx)} ${f(y2+vy)}L${f(x1+vx)} ${f(y1+vy)}Z" fill="${c}" stroke="${c}" stroke-width=".7"/>`;
  if(nx*.45-ny*.9>0)fue.push(q(tono(color,luz*1.08)));else den.push(q(tono(tela,.62+.34*Math.max(0,ny*.7-nx*.5))))}
 let s=den.join('')+fue.join('')+`<path d="M${P.map(p=>f(p[0])+' '+f(p[1])).join('L')}Z" fill="none" stroke="rgba(30,20,16,.55)" stroke-width="1.6" stroke-linejoin="round"/>`;
 if(cotas){const tx=(x,y,t,an='middle')=>`<text x="${f(x)}" y="${f(y)}" text-anchor="${an}" font-family="Barlow,Arial,sans-serif" font-size="17" font-weight="600" fill="#1f2326">${t}</text>`;const L='stroke="#3f464c" stroke-width="1.4" fill="none"';
  // ancho: cota paralela al canto, por fuera del rodillo de la derecha
  const m=Math.hypot(vx,vy),nx=-vy/m,ny=vx/m,X=ox+re,p=k=>[X+nx*(r+k),oy+ny*(r+k)],[a1,b1]=p(5),[a2,b2]=p(21),[a3,b3]=p(13);
  s+=`<path d="M${f(a1)} ${f(b1)}L${f(a2)} ${f(b2)}M${f(a1+vx)} ${f(b1+vy)}L${f(a2+vx)} ${f(b2+vy)}M${f(a3)} ${f(b3)}L${f(a3+vx)} ${f(b3+vy)}" ${L}/>`+tx(Math.min(a3+vx/2+nx*12,ancho-120),b3+vy/2+ny*12+7,`Ancho ${an} mm`,'start');
  // largo: la vuelta entera, con una flecha que la recorre por dentro
  const g=Math.min(11,r*.36),h=r-g,xm=ox+re*.5;if(h>9)s+=`<path d="M${f(xm+7)} ${f(oy-h)}H${f(X)}A${f(h)} ${f(h)} 0 0 1 ${f(X)} ${f(oy+h)}H${f(ox)}A${f(h)} ${f(h)} 0 0 1 ${f(ox)} ${f(oy-h)}H${f(xm-9)}" ${L} stroke-dasharray="6 4"/><path d="M${f(xm-13)} ${f(oy-h-5)}l11 5l-11 5z" fill="#3f464c"/>`;
  const t=`Largo ${la.toLocaleString('es-ES',{useGrouping:'always'})} mm`,hu=2*r+vy;s+=hu>58&&re+d>240?tx(ox+re/2+vx*.25,oy+vy/2+6,t):tx(Math.max(ox+re/2,132),Math.min(alto-8,oy+r+34),t+', la vuelta entera')}
 return `<svg viewBox="0 0 ${ancho} ${alto}" role="img" aria-label="Banda de ${an} mm de ancho y ${la} mm de largo">${s}</svg>`};
