// Cuánto tarda su portada en enseñar algo, en ordenador y en móvil
const p=require('C:/Users/josug/workspace/node_modules/puppeteer-core');const E=t=>new Promise(r=>setTimeout(r,t));
(async()=>{const b=await p.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:'new',args:['--mute-audio','--use-angle=d3d11','--enable-gpu']});
const una=async(n,w,h,mov)=>{const g=await b.newPage();await g.setViewport({width:w,height:h,isMobile:mov,hasTouch:mov});
await g.goto('https://biorki.com/gastos-envio/',{waitUntil:'domcontentloaded',timeout:30000}).catch(()=>{});await E(4500);
let kb=0,pet=0;g.on('response',async r=>{pet++;kb+=+(r.headers()['content-length']||0)/1024});
const t0=Date.now();g.goto('https://biorki.com/',{waitUntil:'load',timeout:45000}).then(()=>console.log(n,'load',Date.now()-t0)).catch(e=>console.log(n,e.message));
let visto=0;for(let i=0;i<40;i++){await E(500);const r=await g.evaluate(()=>{const e=document.elementFromPoint(innerWidth/2,innerHeight/2);const l=[...document.querySelectorAll('[class*=loader],[id*=loader],[class*=preload],[id*=preload]')].filter(x=>{const s=getComputedStyle(x),b=x.getBoundingClientRect();return s.display!=='none'&&s.visibility!=='hidden'&&+s.opacity>0&&b.width>innerWidth*.9&&b.height>innerHeight*.9}).map(x=>x.id+'.'+x.className);return {e:e&&(e.tagName+'.'+String(e.className).slice(0,40)),l:l.slice(0,3)}}).catch(()=>null);
if(r&&!r.l.length&&r.e&&!visto){visto=Date.now()-t0;console.log(n,'se quita el cargador a los',visto,'ms',JSON.stringify(r))}if([3,9,19].includes(i))await g.screenshot({path:`ref/act-${n}-${(i+1)/2}s.png`}).catch(()=>{});if(visto&&i>19)break}
if(!visto)console.log(n,'a los 20 s sigue el cargador');console.log(n,'peticiones',pet,'KB declarados',Math.round(kb));await g.screenshot({path:`ref/act-${n}-fin.png`})};
await Promise.all([una('pc',1366,850,false),una('mv',390,844,true)]);await b.close()})();
