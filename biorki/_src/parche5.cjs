// La sombra gris que el recorte cortaba en seco por los lados se desvanece hacia el borde, sin tocar el envase
const fs=require('fs');let c=fs.readFileSync('recortes.cjs','utf8');
const a=" const bw=x1-x0+1,bh=y1-y0+1;if(bw>w*.985&&bh>h*.985)return null;";if(c.split(a).length!==2)throw new Error('no encuentro el sitio');
const n=` // sombra que sigue fuera del recorte: se desvanece hacia el borde. Se busca desde el borde hacia dentro y se para donde empieza el envase
 {const L=new Float32Array(w*h),S=new Float32Array(w*h);for(let i=0;i<w*h;i++){const j=i*3;L[i]=(o[j]+o[j+1]+o[j+2])/3;S[i]=Math.max(o[j],o[j+1],o[j+2])-Math.min(o[j],o[j+1],o[j+2])}
  const D=Math.max(12,Math.round((x1-x0)*.13)),gris=i=>L[i]>112&&L[i]<253&&S[i]<24;
  for(const der of [0,1]){const xb=der?x1:x0,paso=der?-1:1,fuera=Math.max(0,Math.min(w-1,xb-paso*4)),borde=fuera===0||fuera===w-1,m=new Uint8Array(w*h),q=[];let filas=0,osc=0;
   for(let y=y0;y<=y1;y++){const i=y*w+xb,f=y*w+fuera;if(gris(i)&&L[i]<250&&(borde||(L[f]<251&&Math.abs(L[f]-L[i])<20))){m[i]=1;q.push(i);filas++;osc=Math.max(osc,255-L[i])}}
   if(filas<(y1-y0)*.03||osc<7)continue;
   while(q.length){const i=q.pop(),x=i%w,y=(i-x)/w;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const X=x+dx,Y=y+dy;if(Y<y0||Y>y1||(X-xb)*paso<0||(X-xb)*paso>D)continue;const k=Y*w+X;if(!m[k]&&gris(k)&&Math.abs(L[k]-L[i])<7){m[k]=1;q.push(k)}}}
   for(let v=0;v<2;v++){const t=[];for(let y=y0+1;y<y1;y++)for(let e=0;e<=D;e++){const x=xb+paso*e;if(x<1||x>w-2)continue;const i=y*w+x;if(!m[i]&&L[i]>112&&m[i-1]+m[i+1]+m[i-w]+m[i+w]+m[i-w-1]+m[i-w+1]+m[i+w-1]+m[i+w+1]>=5)t.push(i)}t.forEach(i=>m[i]=1)}
   for(let y=y0;y<=y1;y++)for(let e=0;e<=D;e++){const x=xb+paso*e,i=y*w+x;if(x<0||x>=w||!m[i])continue;const t=e/D,s1=t*t*(3-2*t);for(let k=0;k<3;k++){const j=i*3+k;o[j]=255-(255-o[j])*s1}}
   (uno.lim=uno.lim||[]).push([p.id,der?'der':'izq',filas,Math.round(osc)])}}
`;
c=c.replace(a,()=>n+a);
// carpeta de salida por argumento, para comparar antes de cambiar los buenos
c=c.replace("const R='../img/';","const R=process.argv[2]||'../img/';").replace("fs.writeFileSync('recortes.json',JSON.stringify(out));","if(!process.argv[2])fs.writeFileSync('recortes.json',JSON.stringify(out));fs.writeFileSync('ref/sombras.json',JSON.stringify(uno.lim||[]));console.log('sombras desvanecidas en',new Set((uno.lim||[]).map(x=>x[0])).size,'fotos');");
fs.writeFileSync('recortes.cjs',c);console.log('parcheado');
