/* Portada: aplica lo que haya publicado el panel, mueve los vídeos y arranca la herramienta de acabados cuando se ve */
(() => {
const {$,$$,esc,cont}=INO;const vista=/[?&]vista=1/.test(location.search);
const mitad=(k,it)=>{const s=$(`[data-hueco="${k}"]`);if(!s)return;$('h2,h1',s).textContent=it.h;$('p',s).textContent=it.d;const b=$('.bot',s);b.textContent=it.b;b.href=cont.enlace(it.u);b.hidden=!it.b;return cont.pinta($('.medio',s),it)};
const novedades=c=>{const u=$('.nov');if(!u)return;const L=cont.vigentes(c);const sec=u.closest('section');sec.hidden=!L.length;u.dataset.n=Math.min(L.length,6);
 u.innerHTML=L.map((n,i)=>`<li data-id="${esc(n.id)}"><div class="f"></div><h3><a href="${esc(cont.enlace(n.u))}">${esc(n.h)}</a></h3><p>${esc(n.d)}</p></li>`).join('');return Promise.all(L.map((n,i)=>cont.pinta(u.children[i].firstElementChild,n)))};
const aplica=c=>Promise.all([mitad('p1',c.p1),mitad('p2',c.p2),mitad('mq',c.mq),novedades(c)]);
const boton=()=>{$$('.pausa').forEach(b=>{const p=cont.estaParado();b.innerHTML=(p?'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4v16l13-8z"/></svg>':'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>')+`<span>${p?'Reproducir vídeos':'Pausar vídeos'}</span>`;b.hidden=!$('.medio video')})};
$$('.pausa').forEach(b=>b.onclick=()=>{cont.para(!cont.estaParado());boton()});
if(vista){document.documentElement.classList.add('vista');
 document.addEventListener('click',e=>{const a=e.target.closest('a');if(a){e.preventDefault();const h=e.target.closest('[data-hueco],[data-id]');if(h)parent.postMessage({inosol:'elige',k:h.dataset.hueco||'nov',id:h.dataset.id||''},'*')}},true);
 addEventListener('message',async e=>{const d=e.data;if(!d||d.inosol!=='contenido')return;for(const m of d.medios||[])cont.memoria.set(m.id,m);const y=scrollY;await aplica(d.c);boton();const s=d.k==='nov'?$('.nov'):$(`[data-hueco="${d.k}"]`);$$('.elegido').forEach(x=>x.classList.remove('elegido'));const m=d.k==='nov'&&d.id?$(`.nov [data-id="${CSS.escape(d.id)}"]`):s;m?.classList.add('elegido');if(d.ir)m?.scrollIntoView({block:'center',behavior:'instant'});else scrollTo(0,y)});
 parent.postMessage({inosol:'lista'},'*')}
aplica(cont.lee()).then(boton);
/* la herramienta de acabados solo se carga al acercarse */
const ac=$('#acabados');if(ac){const o=new IntersectionObserver(e=>{if(e[0].isIntersecting){o.disconnect();const s=document.createElement('script');s.src=INO.RZ+'js/acabados.js?v='+INO.C.v;document.body.append(s)}},{rootMargin:'500px'});o.observe(ac)}
})();
