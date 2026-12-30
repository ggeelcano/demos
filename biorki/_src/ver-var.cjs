const V=JSON.parse(require('fs').readFileSync('variaciones.json','utf8')),P=JSON.parse(require('fs').readFileSync('productos.json','utf8'));const o={};for(const v of Object.values(V))(o[v.padre]=o[v.padre]||[]).push(v.attrs.split(': ').slice(1).join(': ')+(v.img?'*':''));
for(const [p,l] of Object.entries(o)){const q=P.find(x=>x.id==p);console.log(q.name,'|',l.join(' ; '))}
