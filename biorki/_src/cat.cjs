const p=require('C:/Users/josug/workspace/node_modules/puppeteer-core'),fs=require('fs');const E=t=>new Promise(r=>setTimeout(r,t));
(async()=>{const b=await p.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:'new',args:['--mute-audio']});
const g=await b.newPage();await g.goto('https://biorki.com/',{waitUntil:'domcontentloaded',timeout:30000}).catch(e=>console.log(e.message));await E(5000);
const j=u=>g.evaluate(async u=>{const r=await fetch(u);return {s:r.status,t:r.headers.get('x-wp-total'),n:r.headers.get('x-wp-totalpages'),b:await r.text()}},u);
const A='/wp-json/wc/store/v1/';const f=await j(A+'products?per_page=100&page=1');console.log(f.s,f.t,f.n);
let P=f.s===200?JSON.parse(f.b):[];const n=+f.n||0;
for(let i=2;i<=n;i+=2){const R=await Promise.all([i,i+1].filter(x=>x<=n).map(x=>j(A+'products?per_page=100&page='+x)));for(const r of R){if(r.s===200)P.push(...JSON.parse(r.b));else console.log('fallo',r.s)}}
fs.writeFileSync('raw/productos.json',JSON.stringify(P));console.log('productos',P.length);
let C=[];for(let i=1;i<5;i++){const r=await j(A+'products/categories?per_page=100&page='+i);if(r.s!==200){console.log('cat',r.s,r.b.slice(0,100));break}const x=JSON.parse(r.b);C.push(...x);if(x.length<100)break}
fs.writeFileSync('raw/categorias.json',JSON.stringify(C));console.log('categorias',C.length);
for(const s of ['envios-y-devoluciones','gastos-envio','quienes-somos-2','pago-seguro-2','marcas','terminos-y-condiciones-de-uso']){const r=await j('/'+s+'/');fs.writeFileSync('raw/'+s+'.html',r.b);const t=r.b.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<header[\s\S]*?<\/header>|<nav[\s\S]*?<\/nav>/gi,'').replace(/<[^>]+>/g,' ').replace(/&nbsp;/g,' ').replace(/\s+/g,' ');console.log('##',s,r.s,t.length,'\n',t.slice(0,s==='terminos-y-condiciones-de-uso'?500:2300))}
await b.close()})().catch(e=>{console.log('ROTO',e.message);process.exit(1)});
