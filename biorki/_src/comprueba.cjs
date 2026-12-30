// Lo que me faltaba por confirmar en su web: categoría Perfume, cabecera en el móvil y qué cobra de envío la cesta
const pp=require('C:/Users/josug/workspace/node_modules/puppeteer-core');
(async()=>{const b=await pp.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:'new',args:['--mute-audio']});
try{
 const p=await b.newPage();await p.setViewport({width:1440,height:900});
 await p.goto('https://biorki.com/gastos-envio/',{waitUntil:'domcontentloaded',timeout:40000});await new Promise(r=>setTimeout(r,5000));
 const r=await p.evaluate(async()=>{
  const o={};const j=async(u,op)=>{const x=await fetch(u,op);return{s:x.status,h:Object.fromEntries(x.headers),d:await x.json().catch(()=>null)}};
  const cats=(await j('/wp-json/wc/store/v1/products/categories?per_page=100&search=perfume')).d;o.cats=(cats||[]).map(c=>[c.id,c.slug,c.name,c.count,c.parent]);
  const perf=(cats||[]).find(c=>/^perfume/.test(c.slug));if(perf){const l=(await j('/wp-json/wc/store/v1/products?per_page=100&category='+perf.id)).d||[];o.total=l.length;o.solo=l.filter(x=>x.categories.length===1).length;o.ej=l.filter(x=>x.categories.length===1).slice(0,60).map(x=>x.name);o.enlace=perf.permalink}
  // cesta: un visitante que mete un producto y pone su código postal (no se hace ningún pedido)
  const c0=await j('/wp-json/wc/store/v1/cart');const n=c0.h['nonce']||c0.h['x-wc-store-api-nonce'],tk=c0.h['cart-token'];const H={'content-type':'application/json',nonce:n,...(tk?{'cart-token':tk}:{})};
  const prueba=async(id,q,cp,st)=>{const a=await j('/wp-json/wc/store/v1/cart/add-item',{method:'POST',headers:H,body:JSON.stringify({id,quantity:q})});const u=await j('/wp-json/wc/store/v1/cart/update-customer',{method:'POST',headers:H,body:JSON.stringify({shipping_address:{country:'ES',postcode:cp,state:st,city:'x',first_name:'a',last_name:'b',address_1:'c'}})});
   const d=u.d||{};const out={est:a.s+'/'+u.s,items:d.totals?.total_items,imp:d.totals?.total_items_tax,envio:d.totals?.total_shipping,envioIva:d.totals?.total_shipping_tax,tarifas:(d.shipping_rates||[]).flatMap(z=>z.shipping_rates.map(t=>[t.name,t.price,t.taxes,t.selected])),msg:d.message};
   for(const it of d.items||[])await j('/wp-json/wc/store/v1/cart/remove-item',{method:'POST',headers:H,body:JSON.stringify({key:it.key})});return out};
  o.envio={};
  o.envio.penin_9=await prueba(28294,1,'31007','NA');o.envio.penin_36=await prueba(25749,1,'31007','NA');o.envio.penin_47=await prueba(25762,1,'31007','NA');o.envio.penin_54=await prueba(28294,6,'31007','NA');o.envio.penin_63=await prueba(28294,7,'31007','NA');o.envio.bale=await prueba(28294,1,'07001','PM');o.envio.cana=await prueba(28294,1,'35001','GC');
  return o});
 console.log(JSON.stringify(r,null,1));
 const m=await b.newPage();await m.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});await m.goto('https://biorki.com/',{waitUntil:'load',timeout:45000}).catch(e=>console.log('móvil',e.message));await new Promise(r=>setTimeout(r,6000));await m.screenshot({path:'ref/su-movil.jpg',type:'jpeg',quality:80});
 if(r.enlace){await p.goto(r.enlace,{waitUntil:'domcontentloaded',timeout:40000});await new Promise(r=>setTimeout(r,3500));await p.screenshot({path:'ref/su-perfume.jpg',type:'jpeg',quality:70})}
}finally{await b.close()}})().catch(e=>{console.log('ERROR',e.message);process.exit(1)});
