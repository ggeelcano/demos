const p=require('C:/Users/josug/workspace/node_modules/puppeteer-core'),fs=require('fs');const E=t=>new Promise(r=>setTimeout(r,t));
(async()=>{const b=await p.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:'new',args:['--mute-audio']});
const g=await b.newPage();await g.setViewport({width:1366,height:850});
await g.goto('https://www.biorki.com/',{waitUntil:'load',timeout:30000}).catch(e=>console.log(e.message));await E(8000);
console.log(g.url(),await g.title());await g.screenshot({path:'ref-actual.png'});
fs.writeFileSync('raw/home.html',await g.content());
const d=await g.evaluate(()=>({gen:[...document.querySelectorAll('meta[name=generator],meta[name=description]')].map(m=>m.content),t:document.body.innerText.slice(0,5000),l:[...new Set([...document.querySelectorAll('a[href]')].map(a=>(a.innerText.trim().slice(0,40)+' | '+a.href)))].slice(0,150),alto:document.documentElement.scrollHeight,im:[...document.images].map(i=>i.currentSrc+' '+i.naturalWidth+'x'+i.naturalHeight).slice(0,80)}));
console.log(JSON.stringify(d,null,0).replace(/\\n/g,'\n').replace(/","/g,'"\n"'));
await b.close()})();
