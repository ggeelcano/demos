// Amplía el estante de la rutina para mirar los bordes de los recortes
const puppeteer=require('C:/Users/josug/workspace/node_modules/puppeteer'),B='http://localhost:8510/demos/biorki/',O='../_capturas/',esp=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await puppeteer.launch({headless:'new',args:['--mute-audio','--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist']});
const p=await b.newPage();await p.setViewport({width:1440,height:900,deviceScaleFactor:2});await p.goto(B,{waitUntil:'load'});await esp(500);await p.$eval('.rut',e=>e.scrollIntoView({behavior:'instant'}));await p.click('input[name=piel][value=Grasa]');await p.click('input[name=trata][value="Acné"]');await esp(1300);
await p.$eval('.paso',e=>e.scrollIntoView({behavior:'instant',block:'center'}));await esp(500);await p.screenshot({path:O+'m-jabon.png'});
const r=await p.$eval('.paso img',e=>{const q=e.getBoundingClientRect();return{x:q.x,y:q.y,w:q.width,h:q.height,src:e.getAttribute('src'),mix:getComputedStyle(e).mixBlendMode}});console.log(JSON.stringify(r));
const s=require('C:/Users/josug/workspace/node_modules/sharp');await s(O+'m-jabon.png').extract({left:Math.max(0,Math.round(r.x*2)-60),top:Math.max(0,Math.round(r.y*2)-20),width:Math.round(r.w*2)+140,height:Math.round(r.h*2)+60}).resize({width:1000}).png().toFile(O+'m-jabon-z.png');
b.process().kill('SIGKILL');process.exit(0)})();
