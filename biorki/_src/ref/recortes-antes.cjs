// Fotos recortadas al borde del producto (para la balda de la rutina, las categorías y las marcas), logo sin fondo, regalo y miniaturas de la portada
const s=require('C:/Users/josug/workspace/node_modules/sharp'),fs=require('fs');const R='../img/';for(const d of ['r','marca'])fs.mkdirSync(R+d,{recursive:true});
const P=JSON.parse(fs.readFileSync('productos.json','utf8'));const CORTE={25771:.942,25762:.886,25756:.932,25778:.909};
async function uno(p){const f=`raw/p/${p.id}-1`;if(!fs.existsSync(f))return null;const r=await s(f).flatten({background:'#fff'}).removeAlpha().raw().toBuffer({resolveWithObject:true}),d=r.data,{width:w,height:h,channels:c}=r.info;
 // color del fondo en las cuatro esquinas
 const m=(x0,y0)=>{const t=[0,0,0];for(let y=y0;y<y0+8;y++)for(let x=x0;x<x0+8;x++)for(let k=0;k<3;k++)t[k]+=d[(y*w+x)*c+k]/64;return t};const e=[m(1,1),m(w-9,1),m(1,h-9),m(w-9,h-9)],min=Math.min(...e.flat());if(min<232)return null;
 const base=Math.min(255,Math.max(min-1,232)),g=255/base,o=Buffer.alloc(w*h*3);let x0=w,x1=0,y0=h,y1=0;const fil=new Uint32Array(h),col=new Uint32Array(w);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*c,j=(y*w+x)*3;let mn=255;for(let k=0;k<3;k++){const v=Math.min(255,d[i+k]*g);o[j+k]=v;if(v<mn)mn=v}if(mn<236){fil[y]++;col[x]++}}
 for(let y=0;y<h;y++)if(fil[y]>w*.012){y0=Math.min(y0,y);y1=y}for(let x=0;x<w;x++)if(col[x]>h*.012){x0=Math.min(x0,x);x1=x}if(x1<=x0||y1<=y0)return null;
 // reflejo del suelo: fuera; y la sombra que sobresale por los lados se desvanece en vez de cortarse
 if(CORTE[p.id])y1=y0+Math.round((y1-y0)*CORTE[p.id]);{const yb=y0+Math.round((y1-y0)*.86);let a=w,b=0;for(let x=x0;x<=x1;x++){let n=0;for(let y=y0;y<yb;y++){const j=(y*w+x)*3;if(Math.min(o[j],o[j+1],o[j+2])<236)n++}if(n>(yb-y0)*.03){a=Math.min(a,x);b=Math.max(b,x)}}
  const izq=a-x0,der=x1-b;for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const d=x>b&&der>2?(x-b)/der:x<a&&izq>2?(a-x)/izq:0;if(d>0){const t=Math.min(1,d*1.15),q=t*t*(3-2*t),j=(y*w+x)*3;for(let k=0;k<3;k++)o[j+k]=o[j+k]+(255-o[j+k])*q}}}
 const bw=x1-x0+1,bh=y1-y0+1;if(bw>w*.985&&bh>h*.985)return null; // llena la foto entera: no es un producto suelto
 const i=await s(o,{raw:{width:w,height:h,channels:3}}).extract({left:x0,top:y0,width:bw,height:bh}).resize(380,520,{fit:'inside',withoutEnlargement:true}).webp({quality:84}).toFile(`${R}r/${p.id}.webp`);return [p.id,i.width,i.height]}
(async()=>{const out={};for(let k=0;k<P.length;k+=16)(await Promise.all(P.slice(k,k+16).map(p=>uno(p).catch(e=>(console.log(p.id,e.message),null))))).forEach(x=>{if(x)out[x[0]]=x.slice(1)});
 fs.writeFileSync('recortes.json',JSON.stringify(out));console.log('recortados',Object.keys(out).length,'de',P.length,'| sin recorte:',P.filter(p=>!out[p.id]).map(p=>p.id+' '+p.name).join(', '));
 // logo: el blanco pasa a transparente
 const l=await s('raw/logo.png').flatten({background:'#fff'}).removeAlpha().raw().toBuffer({resolveWithObject:true}),n=l.info.width*l.info.height;const mk=(f)=>{const q=Buffer.alloc(n*4);for(let i=0;i<n;i++){const c=[0,1,2].map(k=>l.data[i*3+k]),a=1-Math.min(...c)/255;for(let k=0;k<3;k++)q[i*4+k]=f?255:a?Math.max(0,Math.min(255,(c[k]-255*(1-a))/a)):0;q[i*4+3]=a*255}return s(q,{raw:{width:l.info.width,height:l.info.height,channels:4}})};
 const b=await mk(false).png().toBuffer();const t=await s(b).trim().png().toBuffer({resolveWithObject:true});console.log('logo',t.info.width,t.info.height);await s(t.data).toFile(R+'logo.png');await s(await s(await mk(true).png().toBuffer()).trim().png().toBuffer()).toFile(R+'logo-claro.png');
 // regalo: solo el neceser y las tres minitallas, sin la palabra «texto» que se les quedó encima
 const f='raw/p/29973-1',pa=await s(f).removeAlpha().extract({left:576,top:688,width:66,height:34}).toBuffer(),ma=await s({create:{width:66,height:34,channels:4,background:{r:0,g:0,b:0,alpha:0}}}).composite([{input:Buffer.from('<svg width="66" height="34"><rect x="7" y="7" width="52" height="20" rx="6" fill="#fff"/></svg>')}]).blur(3).png().toBuffer();
 const par=await s(pa).ensureAlpha().composite([{input:ma,blend:'dest-in'}]).png().toBuffer();const li=await s(f).removeAlpha().composite([{input:par,left:576,top:732},{input:Buffer.from('<svg width="1122" height="1402"><g stroke="#eef2f8" fill="#eef2f8" stroke-linecap="round"><path d="M588.5 750.2L586.7 761" stroke-width="2.7" fill="none"/><circle cx="603.4" cy="756.4" r="1.65" stroke="none"/></g></svg>'),left:0,top:0}]).png().toBuffer();
 await s(li).extract({left:0,top:545,width:1122,height:740}).webp({quality:84}).toFile(R+'regalo.webp');await s(li).extract({left:560,top:700,width:260,height:130}).resize(780).jpeg().toFile('ref/regalo-z.jpg');
 // icono de la pestaña: la hoja
 const cu=await s('raw/logo-cuadrado.jpg').metadata();console.log('cuadrado',cu.width,cu.height);await s('raw/logo-cuadrado.jpg').resize(400).toFile('ref/cuadrado.jpg');await s(R+'logo.png').flatten({background:'#dfe8d8'}).resize(900).jpeg().toFile('ref/logo-z.jpg')})();
