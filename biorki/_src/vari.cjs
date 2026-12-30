// Variantes (tamaños y tonos), tres fichas de muestra y comprobaciones de su web actual, desde una pestaña normal
const p=require('C:/Users/josug/workspace/node_modules/puppeteer-core'),fs=require('fs');const E=t=>new Promise(r=>setTimeout(r,t));
(async()=>{const b=await p.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:'new',args:['--mute-audio']});
const g=await b.newPage();await g.goto('https://biorki.com/gastos-envio/',{waitUntil:'domcontentloaded',timeout:30000}).catch(e=>console.log(e.message));await E(5000);
const j=u=>g.evaluate(async u=>{const r=await fetch(u);return {s:r.status,t:r.headers.get('x-wp-total'),n:+r.headers.get('x-wp-totalpages'),b:await r.text()}},u);
const A='/wp-json/wc/store/v1/products?type=variation&per_page=100&page=';let V=[];const f=await j(A+1);console.log('variaciones',f.s,f.t,f.n);if(f.s===200){V=JSON.parse(f.b);for(let i=2;i<=f.n;i++){const r=await j(A+i);if(r.s===200)V.push(...JSON.parse(r.b))}}
fs.writeFileSync('raw/variaciones.json',JSON.stringify(V));console.log('bajadas',V.length);
const H=await Promise.all(['producto/huy-crema-reafirmante-colageno-huygens-50-ml','producto/crema-complex-color-dulkamara-bamboo-60-ml','producto/hydrating-mist-esse-skincare-100-ml','newsletter','shop/lista-deseos'].map(async u=>[u,await j('/'+u+'/')]));for(const [u,r] of H){fs.writeFileSync('raw/f-'+u.split('/').pop()+'.html',r.b);console.log(u,r.s,r.b.length)}
await b.close()})().catch(e=>{console.log('ROTO',e.message);process.exit(1)});
