// Marcas: la foto en su propio hueco a la derecha, en vez de perseguir al ratón y tapar nombres
const fs=require('fs');const ed=(f,l)=>{let s=fs.readFileSync(f,'utf8');for(const [a,b] of l){if(s.split(a).length!==2)throw new Error(f+': «'+a.slice(0,60)+'» sale '+(s.split(a).length-1));s=s.replace(a,()=>b)}fs.writeFileSync(f,s)};
ed('../js/secciones.js',[
 ["data-f=\"${m.f}\"` : ''}>${esc(m.n)}</a></li>`).join('')}</ul></div><div class=\"marc-f\" aria-hidden=\"true\"></div></section>`","data-f=\"${m.f}\"` : ''} data-k=\"${m.k}\">${esc(m.n)}</a></li>`).join('')}</ul>${fotoMarca(MARCAS.find(m => m.n === 'Matarrania') || MARCAS[0])}</div></section>`"],
 ["  window.__BK = {","  const fotoMarca = m => `<div class=\"marc-f\" aria-hidden=\"true\"><div class=\"marc-i\">${rec(m.f)}</div><p><b>${esc(m.n)}</b>${m.k} ${m.k === 1 ? 'producto' : 'productos'}</p></div>`;\n  window.__BK = {"],
 ["urlMarca, rec };","urlMarca, rec, fotoMarca };"]]);
let p=fs.readFileSync('../js/portada.js','utf8');const a=p.indexOf('  // ---------- marcas: la foto sigue al ratón ----------'),b=p.indexOf("  const az = $('[data-crudo=az]');");if(a<0||b<a)throw new Error('marcas');
p=p.slice(0,a)+`  // ---------- marcas: al pasar por un nombre, su foto sale en el hueco de la derecha ----------
  const mar = $('.marc');
  if (mar) {
    let act = '', reloj = 0;
    // la foto nueva se carga entera antes de quitar la anterior, y no salta si solo se cruza por encima de un nombre
    const pon = e => { const a = e.target.closest('a[data-f]'), v = $('.marc-f', mar); if (!a || getComputedStyle(v).display === 'none') return; clearTimeout(reloj); if (a.textContent === act) return;
      reloj = setTimeout(async () => { const n = act = a.textContent, d = document.createElement('div'); d.innerHTML = fotoMarca({ n, k: +a.dataset.k, f: a.dataset.f }); const i = $('img', d); if (i) { i.loading = 'eager'; await i.decode().catch(() => {}); } if (n === act) $('.marc-f', mar).replaceWith(d.firstChild); }, 60); };
    mar.addEventListener('pointerover', pon); mar.addEventListener('focusin', pon);
  }
`+p.slice(b);
if(p.split('urlMarca, rec } = K;').length!==2)throw new Error('K');p=p.replace('urlMarca, rec } = K;','urlMarca, rec, fotoMarca } = K;');fs.writeFileSync('../js/portada.js',p);
let c=fs.readFileSync('estilos.css','utf8');const x=c.indexOf('.marc{position:relative;'),y=c.indexOf('\n',x);if(x<0)throw new Error('css');
c=c.slice(0,x)+`.marc{padding:78px 0 40px}.marc h2{margin-bottom:18px}.marc ul{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:2px 34px}.marc li a{display:block;font-size:clamp(24px,2.35vw,34px);line-height:1.42;letter-spacing:-.018em;text-decoration:none;color:var(--texto);transition:color .2s}.marc ul:hover a{color:#66725f}.marc ul a:hover,.marc ul a:focus-visible{color:var(--verde-t)}.marc-f{display:none}@media (min-width:1100px) and (hover:hover){.marc .cont{display:grid;grid-template-columns:minmax(0,1fr) 292px;column-gap:56px;grid-template-rows:auto 1fr}.marc h2{grid-column:1/-1}.marc-f{display:flex;flex-direction:column;background:var(--fondo-2);border-radius:4px;padding:26px 24px 18px;min-height:380px}.marc-i{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;animation:marca .35s cubic-bezier(.2,.7,.3,1)}.marc-i img{max-width:100%;max-height:300px;width:auto;height:auto;mix-blend-mode:multiply}.marc-f p{margin:18px 0 0;font-size:16px;color:var(--gris)}.marc-f b{display:block;font-weight:500;font-size:19px;line-height:1.25;color:var(--texto)}}@keyframes marca{from{opacity:0;transform:translateY(14px)}}@media (prefers-reduced-motion:reduce){.marc-i{animation:none}}`+c.slice(y);
fs.writeFileSync('estilos.css',c);console.log('parche 7 puesto');
