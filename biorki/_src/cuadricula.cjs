// originales de Huygens con regla: para ver dónde acaba el frasco y empieza el reflejo
const s=require('C:/Users/josug/workspace/node_modules/sharp');
(async()=>{const ids=[25771,25749,25762,25759,25756,25780,25778];const cs=[];let x=0;const AN=260,AL=560;
for(const i of ids){const f=`raw/p/${i}-1`,r=await s(f).flatten({background:'#fff'}).removeAlpha().raw().toBuffer({resolveWithObject:true}),d=r.data,w=r.info.width,h=r.info.height;let y0=h,y1=0;for(let y=0;y<h;y++){let n=0;for(let q=0;q<w;q++){const k=(y*w+q)*3;if(Math.min(d[k],d[k+1],d[k+2])<234)n++}if(n>w*.012){y0=Math.min(y0,y);y1=y}}
const b=await s(f).flatten({background:'#fff'}).extract({left:Math.round(w*.2),top:Math.round(y0+(y1-y0)*.6),width:Math.round(w*.6),height:Math.min(h-Math.round(y0+(y1-y0)*.6),Math.round((y1-y0)*.4))}).resize(AN,AL,{fit:'fill'}).toBuffer();
let svg=`<svg width="${AN}" height="${AL}">`;for(let k=0;k<=20;k++){const y=k/20*AL;svg+=`<line x1="0" x2="${k%2?10:20}" y1="${y}" y2="${y}" stroke="#d00"/>${k%2?'':`<text x="22" y="${y+4}" font-size="11" fill="#d00">${(.6+.4*k/20).toFixed(2)}</text>`}`}svg+=`<text x="120" y="14" font-size="13" fill="#00c">${i}</text></svg>`;
cs.push({input:b,left:x,top:0},{input:Buffer.from(svg),left:x,top:0});x+=AN+6}
await s({create:{width:x,height:AL,channels:3,background:'#fff'}}).composite(cs).jpeg({quality:92}).toFile('ref/cuadricula.jpg')})()
