/* Maquinaria: filtro por trabajo o por tipo, y galería de cada máquina */
(() => {
const {$,$$}=INO;const L=$$('.mqs .mq[data-ta]'),B=$$('.tareas button');
if(B.length){const u=new URLSearchParams(location.search);let t=u.get('t')||'',a=u.get('a')||'';const nav=$(`.subnav a[href$="?t=${CSS.escape(t)}"]`);if(t&&!nav)t='';
 if(t){nav.setAttribute('aria-current','page');const c=$('.mq-cab');c.removeAttribute('data-hueco');c.classList.add('corto');$('.medio',c).remove();$('.pausa',c)?.remove();$('h1',c).textContent=nav.textContent;$('p',c).textContent='';document.title=nav.textContent+'. Inosol';nav.scrollIntoView({block:'nearest',inline:'center'})}
 const pinta=()=>{let n=0;for(const x of L){const ok=(!t||x.dataset.t===t)&&(!a||x.dataset.ta.split(' ').includes(a));x.hidden=!ok;n+=ok}$('[data-cuantas]').textContent=n===1?'1 máquina':n+' máquinas';B.forEach(b=>b.setAttribute('aria-pressed',b.dataset.ta===a&&(a!==''||!t)))};
 B.forEach(b=>b.onclick=()=>{a=b.dataset.ta;if(t){t='';$('.subnav a[aria-current]')?.removeAttribute('aria-current')}const p=new URLSearchParams();if(a)p.set('a',a);history.replaceState(null,'',location.pathname+(a?'?'+p:''));pinta()});pinta()}
$$('.gal-m [data-g]').forEach(b=>b.onclick=()=>{$$('.gal-m [data-g]').forEach(x=>x.setAttribute('aria-pressed',x===b));const i=$('.gal-g img');i.src=b.dataset.g;i.removeAttribute('width');i.removeAttribute('height');i.classList.toggle('lleno',b.dataset.l==='1')});
})();
