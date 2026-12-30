import fs from 'node:fs';const c=(await import('./tienda.mjs')).default,P=JSON.parse(fs.readFileSync('productos.json','utf8'));
let n=0;for(const p of P){const f={};c.build.ajuste(f,p);p.cd=f.cd;p.d=c.build.descripcion(p);if(!f.cd&&!p.d)n++}console.log('sin ningún texto',n);
for(const p of P.filter((_,i)=>i%11===3))console.log(p.id,p.name,'>>',p.cd||'(nada)');
const raros=P.filter(p=>/&|<|\[|http|www|Biorki en|undefined|  /.test(p.cd||''));console.log('RAROS',raros.map(p=>p.id+': '+p.cd).join('\n'));
