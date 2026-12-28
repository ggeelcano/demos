// Ficha de un vino: vino.html?v=id
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], V = window.VINOS, id = new URLSearchParams(location.search).get('v'), k = Math.max(0, V.findIndex(v => v.id === id)), v = V[k], F = $('#ficha');
document.title = `${v.n} ${v.a}, ${v.tipo.toLowerCase()} de ${v.uva} | Baldovar 923`;
F.style.setProperty('--vino', v.bg); F.classList.toggle('osc', !!v.osc);
$('#vn').textContent = v.n.toLowerCase(); $('#vt').textContent = `${v.tipo}, ${v.uva}, ${v.a}`; $('#vf').textContent = v.f; $('#vp').textContent = v.p + ' €'; $('#vs').dataset.suma = v.id; $('#vx').textContent = v.extra; $('#mig').textContent = v.n;
$('#vpt').innerHTML = v.pts.map(([g, n, a]) => `<span><b>${n}</b> ${g}${a ? ` <small>(añada ${a})</small>` : ''}</span>`).join('');
const fila = (a, b) => b ? `<div><dt>${a}</dt><dd>${b}</dd></div>` : '';
$('#tec').innerHTML = fila('Añada', v.a) + fila('Uva', v.uva) + fila('Altitud de las viñas', v.alt) + fila('Suelo', v.sue) + fila('Viticultura', 'Ecológica y biodinámica') + fila('Crianza', v.cri) + fila('Alcohol', v.alc) + fila('Botella', '75 cl') + fila('Botellas de esta añada', v.bot) + fila('Denominación', 'DO Valencia');
$('#cata').innerHTML = fila('A la vista', v.cata[0]) + fila('En nariz', v.cata[1]) + fila('En boca', v.cata[2]) + fila('Con qué va', v.va) + fila('Cómo servirlo', v.serv);
const W = [['3D', null], ['Botella', `img/w/${v.id}-1.webp`], ['Detalle', `img/w/${v.id}-2.webp`], ['Contraetiqueta', `img/3d/tras-${v.id}.webp`]], cv = $('#bot'), gr = $('#grande');
$('#mini').innerHTML = W.map(([t, u], i) => `<button type="button" data-f="${i}" aria-pressed="${!i}" aria-label="${i ? t : 'Botella en 3D'}">${u ? `<img src="${u}" alt="" width="64" height="64">` : '<span>3D</span>'}</button>`).join('');
$('#mini').addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (!b) return; const i = +b.dataset.f; $$('#mini button').forEach(x => x.setAttribute('aria-pressed', x === b)); gr.hidden = !i; cv.style.visibility = i ? 'hidden' : ''; $('.mano').hidden = !!i; if (i) { gr.src = W[i][1]; gr.alt = `${v.n}, ${W[i][0].toLowerCase()}`; gr.className = i === 3 ? 'tras' : ''; } });
const otros = [1, 2, 3, 4].map(d => V[(k + d) % V.length]); $('#otros').innerHTML = otros.map(o => `<li><a href="vino.html?v=${o.id}"><span class="fo" style="background:${o.bg}"><img src="img/w/${o.id}-1.webp" width="900" height="900" alt="" loading="lazy"></span><b class="mq">${o.n.toLowerCase()}</b><span class="gr">${o.tipo}, ${o.uva}</span><span>${o.p} €</span></a></li>`).join('');
async function arranca() {
  const q = $('.quieta'); q.src = 'img/w/rec-' + v.id + '.webp';
  try { const { crear } = await import('./botella3d.js?v=' + window.VER); window.BOT = await crear(cv, { orden: [v.id], sola: true, fondos: { [v.id]: v.bg }, zona: (w, h) => ({ x: w / 2, y: h * .485, alto: h * .86, gap: 200, vec: 0 }) }); cv.style.opacity = 1; q.hidden = true; }
  catch (e) { console.warn('Sin 3D:', e.message); $('.mano').hidden = true; }
}
if (document.readyState === 'complete') arranca(); else addEventListener('load', arranca);
