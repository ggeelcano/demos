const p=require('C:/Users/josug/workspace/node_modules/puppeteer-core'),fs=require('fs');const E=t=>new Promise(r=>setTimeout(r,t));
(async()=>{const b=await p.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:'new',args:['--mute-audio']});
const g=await b.newPage();await g.goto('https://karicia.com/?s=retinol',{waitUntil:'domcontentloaded',timeout:25000});await E(2000);
const l=await g.evaluate(()=>[...document.querySelectorAll('a[href*="/producto/"]')].map(a=>a.href).filter((x,i,a)=>a.indexOf(x)===i));console.log(l.join('\n'));
const q=await g.evaluate(async()=>{const r=await fetch('/wp-json/wc/store/v1/products?search=retinol&per_page=10');if(!r.ok)return r.status;return (await r.json()).map(x=>[x.name,x.permalink,x.images.map(i=>i.src)])});console.log(JSON.stringify(q,null,1).slice(0,2500));
const probar=['https://karicia.com/wp-content/uploads/2025/09/Caja_y_Producto_Crema_Sublime_Revitalizante.png',...(Array.isArray(q)?q.flatMap(x=>x[2]):[])];
fs.mkdirSync('raw/kar',{recursive:true});
for(const u of [...new Set(probar)].slice(0,8)){const d=await g.evaluate(async u=>{const r=await fetch(u);if(!r.ok)return 'X'+r.status;const b=await r.blob();return await new Promise(z=>{const f=new FileReader();f.onload=()=>z(f.result);f.readAsDataURL(b)})},u).catch(e=>'X'+e.message);if(d[0]==='X'){console.log(u,d);continue}const n=u.split('/').pop();fs.writeFileSync('raw/kar/'+n,Buffer.from(d.split(',')[1],'base64'));const m=await require('C:/Users/josug/workspace/node_modules/sharp')('raw/kar/'+n).metadata();console.log(n,m.width,m.height,m.hasAlpha)}
await b.close()})();
