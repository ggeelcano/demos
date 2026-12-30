// Buscador de artículos: sin tildes y por palabras sueltas
const b = document.querySelector('[data-blog]'), f = b.querySelector('form'), q = f.querySelector('#busca'), L = [...b.querySelectorAll('.arts li')], n = b.querySelector('[data-n]'), v = b.querySelector('[data-vacio]');
const llano = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), T = L.map(l => llano(l.textContent));
const filtra = () => { const P = llano(q.value).split(/\s+/).filter(Boolean), c = new FormData(f).get('c'); let k = 0; L.forEach((l, i) => { const si = (!c || l.dataset.c.split(' ').includes(c)) && P.every(p => T[i].includes(p)); l.hidden = !si; k += si; }); n.textContent = k === 1 ? '1 artículo' : `${k} artículos`; v.hidden = k > 0; };
f.addEventListener('input', filtra); f.addEventListener('submit', e => { e.preventDefault(); q.blur(); });
