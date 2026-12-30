const fs=require('fs');let p=fs.readFileSync('preparar.mjs','utf8');
const i=p.indexOf('// ---------- variantes ----------'),f=p.indexOf("pon('productos.json', OUT)");
p=p.slice(0,i)+fs.readFileSync('var-nuevo.txt','utf8')+p.slice(f);fs.writeFileSync('preparar.mjs',p);
const P=JSON.parse(fs.readFileSync('raw/productos.json','utf8')),q=P.find(x=>x.id===10256);console.log((q.short_description+q.description).replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').slice(0,700));
