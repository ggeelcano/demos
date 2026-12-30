// Baja las fotos originales de cada producto desde una pestaña normal de Chrome (4 a la vez)
const p=require('C:/Users/josug/workspace/node_modules/puppeteer-core'),fs=require('fs');const E=t=>new Promise(r=>setTimeout(r,t));
(async()=>{const P=JSON.parse(fs.readFileSync('raw/productos.json','utf8'));const L=[];
for(const x of P)x.images.slice(0,3).forEach((i,k)=>L.push([i.src,`${x.id}-${k+1}`]));
const falta=L.filter(([,n])=>!fs.existsSync('raw/p/'+n));console.log('fotos',L.length,'faltan',falta.length);
const b=await p.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:'new',args:['--mute-audio']});
const g=await b.newPage();await g.goto('https://biorki.com/gastos-envio/',{waitUntil:'domcontentloaded',timeout:30000}).catch(e=>console.log(e.message));await E(5000);
let k=0,mal=0;const baja=async()=>{while(k<falta.length){const [u,n]=falta[k++];try{const d=await g.evaluate(async u=>{const r=await fetch(u);if(!r.ok)return 'X'+r.status;const b=await r.blob();return await new Promise(z=>{const f=new FileReader();f.onload=()=>z(f.result);f.readAsDataURL(b)})},u);if(d[0]==='X'){mal++;console.log(n,d,u);continue}fs.writeFileSync('raw/p/'+n,Buffer.from(d.split(',')[1],'base64'))}catch(e){mal++;console.log(n,e.message.slice(0,80))}}};
await Promise.all([baja(),baja(),baja(),baja()]);await b.close();console.log('bajadas',fs.readdirSync('raw/p').length,'mal',mal)})();
