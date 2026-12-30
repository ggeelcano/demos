// node hoja.cjs salida.jpg cols lado filtro   hoja de contactos con id y nombre corto
const s=require('C:/Users/josug/workspace/node_modules/sharp'),fs=require('fs');const [,,out,C,L,desde,hasta]=process.argv;const c=+C,l=+L;
const P=JSON.parse(fs.readFileSync('raw/productos.json','utf8')).slice(+desde,+hasta);
(async()=>{const h=Math.ceil(P.length/c)*(l+34);const comp=await Promise.all(P.map(async(p,i)=>{const x=(i%c)*l,y=Math.floor(i/c)*(l+34);const t=`<svg width="${l}" height="34"><rect width="100%" height="100%" fill="#fff"/><text x="2" y="12" font-size="11" font-family="Arial" font-weight="bold">${p.id}</text><text x="2" y="26" font-size="9.5" font-family="Arial">${p.name.replace(/&#\d+;|&\w+;|[<>&]/g,'').slice(0,34)}</text></svg>`;
const r=[{input:Buffer.from(t),left:x,top:y+l}];try{const {data,info}=await s('raw/p/'+p.id+'-1').flatten({background:'#fff'}).resize(l-4,l-4,{fit:'contain',background:'#fff'}).jpeg().toBuffer({resolveWithObject:true});r.push({input:data,left:x+2,top:y+2})}catch(e){}return r}));
await s({create:{width:c*l,height:h,channels:3,background:'#ddd'}}).composite(comp.flat()).jpeg({quality:78}).toFile(out);console.log(out,P.length)})();
