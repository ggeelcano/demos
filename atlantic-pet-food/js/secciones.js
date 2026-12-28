/* Secciones propias de Atlantic Pet. Se carga antes que app.js, que las pide con window.__sec(id) */
(() => {
  const P = window.PRODUCTOS, X = window.EXTRA, TI = window.TIENDAS, porSlug = new Map(P.map(p => [p.s, p])), porId = new Map(P.map(p => [p.id, p]));
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const eur = n => n.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: 'always' }) + ' €';
  const de = s => (s || '').replace('% ', '% de '), frase = l => { const t = l.join(', ').toLowerCase(); return t && t[0].toUpperCase() + t.slice(1); };
  const url = p => 'producto.html?p=' + encodeURIComponent(p.s), kg = (p, v) => X[p.id].kg[v], alKilo = (p, v) => v.p / kg(p, v.id);
  // las recetas con saco en 3D: color del escenario y del lateral
  const SACOS = [
    { s: 'green-grassland', nombre: 'Green Grassland', cara: 'Adultos', c: '#cfe0a8', lado: '#2f7a22', lado2: '#174a12' },
    { s: 'mini-light-senior', nombre: 'Mini Light\n& Senior', cara: 'Mini sénior', c: '#b9dcd8', lado: '#107f86', lado2: '#0a4d55' },
    { s: 'puppy-green-grassland', nombre: 'Puppy Green\nGrassland', cara: 'Cachorros', c: '#dde0a2', lado: '#76802a', lado2: '#474e18' },
    { s: 'wilderness-puppy-ml', nombre: 'Wilderness\nPuppy', cara: 'Cachorro grande', c: '#d6cbe8', lado: '#5f4b85', lado2: '#3a2d57' },
    { s: 'cat-sterilized-rabbit', nombre: 'Sterilised\nRabbit', cara: 'Esterilizados', c: '#b5d9e0', lado: '#0d7486', lado2: '#074756' },
    { s: 'cat-sterilized-salmon', nombre: 'Sterilised\nSalmon', cara: 'Esterilizados', c: '#bdd2f0', lado: '#1f5197', lado2: '#12305f' },
    { s: 'cat-exquisite-turkey', nombre: 'Exquisite\nTurkey', cara: 'Adultos', c: '#f0d1ab', lado: '#8f4f1f', lado2: '#5a2f10' },
    { s: 'cat-kitten', nombre: 'Kitten Salmon\n& Chicken', cara: 'Gatitos', c: '#ebc6ea', lado: '#96409b', lado2: '#5d2462' },
  ].filter(r => porSlug.has(r.s));

  const caras = (l, t) => `<fieldset class="caras"><legend>${t}</legend><div>${l.map(r => `<label class="cara" style="--c:${r.lado}"><input type="radio" name="receta" value="${r.s}"${r === SACOS[0] ? ' checked' : ''}><img src="img/saco/${r.s}-c.webp" alt="" width="132" height="132"><span>${esc(porSlug.get(r.s).n)}</span></label>`).join('')}</div></fieldset>`;
  const saco = () => `<section class="hero-s" id="saco" style="--c:${SACOS[0].c}"><div class="cont hs-in">
      <div class="hs-txt"><h1>Pienso natural canario, ahora también en la Península</h1><p>Carne y pescado frescos para perros y gatos. Elige su receta.</p>
        <div class="hs-caras">${caras(SACOS.slice(0, 4), 'Perros')}${caras(SACOS.slice(4), 'Gatos')}</div></div>
      <div class="saco3d"><canvas tabindex="0" role="img" aria-label="Saco de Atlantic Pet en 3D. Gíralo con las flechas del teclado"></canvas><img class="s-foto" src="img/saco/green-grassland-f.webp" alt="" width="620" height="1144"></div>
      <form class="hs-compra" aria-live="polite"></form></div></section>`;

  // la tarjeta de compra de la cabecera
  const compra = p => { const e = X[p.id], v = p.v, gr = v.at(-1), pq = v[0]; return `<h2><a href="${url(p)}">${esc(p.n)}</a></h2><p class="hc-d">${esc([de(p.pct), frase(e.para.filter(x => x !== 'Medianos y grandes').slice(0, 3))].filter(Boolean).join('. '))}</p>
      <fieldset><legend class="vh">Formato</legend>${v.map((x, i) => `<label class="fm"><input type="radio" name="fm" value="${x.id}"${i === v.length - 1 ? ' checked' : ''}><span><b>${esc(x.a)}</b><small>${eur(alKilo(p, x))} el kilo</small></span><i>${eur(x.p)}</i></label>`).join('')}</fieldset>
      <button class="btn" type="submit">Añadir a la cesta</button>${v.length > 1 ? `<p class="hc-n">Con el de ${esc(gr.a)} te ahorras ${eur(alKilo(p, pq) - alKilo(p, gr))} por kilo.</p>` : ''}<a class="hc-r" href="#racion" data-racion="${p.s}">${e.r ? '¿Cuánto le dura?' : 'Ver la ficha'}</a>`; };

  const dos = () => `<section class="dos" aria-label="Perros y gatos">${[['perros', 'Perros', 'Para adultos, cachorros, sénior y razas mini', 'Un perro mira hacia arriba junto a su cuenco de pienso', 1400, 1227], ['gatos', 'Gatos', 'Para adultos, esterilizados y gatitos', 'Un gato atigrado tumbado en una silla de madera', 1400, 934]].map(([k, t, d, a, w, h]) => `<a class="dos-${k}" href="tienda.html?c=${k}"><img src="img/${k}.webp" alt="${a}" width="${w}" height="${h}" loading="lazy"><div><h2>${t}</h2><p>${d}</p><span class="btn blanco">Ver todo para ${k}</span></div></a>`).join('')}</section>`;

  const conR = esp => P.filter(p => X[p.id].r && X[p.id].esp === esp && !p.c.includes('perro-pates'));
  const racion = () => `<section class="sec racion" id="racion"><div class="cont"><div class="ra-cols">
      <form class="ra-f"><h2>¿Cuánto le dura el saco?</h2><p>Con la tabla de raciones de cada receta, tú solo pones cuánto pesa.</p>
        <fieldset class="seg"><legend class="vh">¿Perro o gato?</legend><label><input type="radio" name="esp" value="perro" checked><span>Perro</span></label><label><input type="radio" name="esp" value="gato"><span>Gato</span></label></fieldset>
        <div class="campo"><label for="ra-p">Receta</label><select id="ra-p" name="p"></select></div>
        <div class="campo ra-peso"><label for="ra-k">Peso</label><output for="ra-k"></output><input id="ra-k" name="k" type="range"></div>
        <fieldset class="ra-act"><legend>Cómo es</legend><div></div></fieldset></form>
      <div class="ra-r" aria-live="polite"></div></div></div></section>`;

  const G = [['perro', 'perro-recetas', 'Recetas', 41, 'carne', 'El equilibrio de cada día', 1], ['perro', 'perro-gf-recetas', 'Grain Free Recetas', 42, 'ingredientes cárnicos', 'Carne fresca deshuesada, cero cereales', 1], ['perro', 'perro-ultra', 'Grain Free Ultra', 70, 'carne', 'Hipoalergénica y monoproteica', 1], ['perro', 'perro-experience', 'Experience', 82, 'carne y pescado', 'Carne fresca, prensada en frío'], ['gato', 'gato-recetas', 'Recetas', 43, 'carne', 'Para todos los días', 1], ['gato', 'gato-ultra', 'Ultra Grain Free', 85, 'proteína animal', 'Para gatos exigentes']];
  const fila = ([, c, n, pc, dq, d, tope]) => { const l = P.filter(p => p.c.includes(c)), min = Math.min(...l.flatMap(p => p.v.map(v => alKilo(p, v)))), f = l.find(p => p.dest) || l[0]; return `<li><a href="tienda.html?c=${c}"><img src="${f.i[0]}" alt="" width="900" height="760" loading="lazy"><div class="ga-n"><h4>${n}</h4><p>${d}</p></div><div class="ga-b"><p>${tope ? 'Hasta ' : ''}<b>${pc} %</b> de ${dq}</p><span><i style="width:${pc}%"></i></span></div><p class="ga-k"><small>El kilo, desde</small>${eur(min)}</p></a></li>`; };
  const gamas = () => `<section class="sec gamas" id="gamas"><div class="cont"><div class="sec-cab"><h2>Compara las gamas</h2><p>Cuánta carne lleva cada una y a cuánto sale el kilo.</p></div>${[['perro', 'Para perros'], ['gato', 'Para gatos']].map(([e, t]) => `<h3>${t}</h3><ul>${G.filter(g => g[0] === e).map(fila).join('')}</ul>`).join('')}</div></section>`;

  const cocina = () => `<section class="cocina"><div class="cont co-cols"><img src="img/cocina.webp" alt="Carne troceada con verduras y especias sobre una tabla" width="1000" height="1000" loading="lazy"><div><h2>Cómo se cocina</h2><p class="co-e">Carne y pescado frescos, y nada de harinas cárnicas en Experience.</p><dl><div><dt>Cocción lenta</dt><dd>A baja temperatura. Es la técnica de Grain Free Ultra.</dd></div><div><dt>Prensado en frío</dt><dd>Con 100 % de carne fresca. Así se hace Experience.</dd></div></dl><h3>Por qué lleva lo que lleva</h3><ul><li><b>Calabaza</b> fibra para una digestión regular</li><li><b>Mejillón de labio verde</b> para las articulaciones</li><li><b>Aceite de salmón</b> omega-3 para la piel, el pelo y el corazón</li><li><b>Tapioca</b> un hidrato muy digestible, sin gluten</li></ul></div></div></section>`;

  const OP = [['Rebeca G.', 'Tras probar hasta 4 marcas del mercado de pienso para perros ninguna le sentaba bien a mi cachorrita de pastor alemán, hasta que probamos a darle el pienso de conejo y todo fue genial, dejó de tener problemas de gases y las heces por fin las hacía bien.'], ['Stefano F.', 'He probado la gama gato Sterilized Salmon Grain Free y a mi gato le encanta. Me gusta que sea sin cereales y que tenga un 85% de proteína animal, algo que se nota mucho en su energía y en el brillo del pelo.'], ['Mireia M.', 'Gestiono una protectora de animales y todos nuestros gatos y perros de acogida, y por supuesto los míos, están encantados con el sabor de Atlantic Pet. Vamos variando entre salmón y conejo, siempre grain free, y a todo les gusta.']];
  const opiniones = () => `<section class="sec opiniones"><div class="cont"><div class="sec-cab"><h2>4,7 de 5 en Google</h2><p>59 reseñas de quienes ya se lo dan en Canarias.</p></div><div class="op-l">${OP.map(([n, t]) => `<figure><blockquote>${esc(t)}</blockquote><figcaption>${n}</figcaption></figure>`).join('')}</div></div></section>`;

  const ISLAS = ['Tenerife', 'Gran Canaria', 'Fuerteventura', 'Lanzarote', 'La Palma', 'El Hierro'], n = i => TI.filter(t => t.i === i).length;
  const canarias = () => `<section class="sec canarias"><div class="cont ca-cols"><div><h2>¿Vives en Canarias?</h2><p>Allí nos tienes en más de 130 tiendas y clínicas veterinarias. Busca la que te pilla más cerca.</p><a class="btn" href="info.html?p=canarias">Buscar mi tienda</a></div><ul>${ISLAS.map(i => `<li><a href="info.html?p=canarias&i=${encodeURIComponent(i)}"><span>${i}</span><b>${n(i)}</b></a></li>`).join('')}</ul></div></section>`;
  const buscador = () => `<p class="ent">Llama antes para confirmar que tienen tu receta y tu formato.</p><form class="bt" role="search"><div class="campo"><label for="bt-q">Municipio, calle o código postal</label><input id="bt-q" type="search" autocomplete="off"></div><div class="campo"><label for="bt-i">Isla</label><select id="bt-i"><option value="">Todas</option>${ISLAS.map(i => `<option>${i}</option>`).join('')}</select></div><button class="btn bsec" type="button" data-cerca>Las más cercanas a mí</button></form><h2 class="bt-n" aria-live="polite"></h2><ul class="bt-l"></ul><button class="btn bsec bt-mas" type="button" hidden>Ver más tiendas</button>`;

  const proximas = () => { const g = new Map(); window.OTROS.forEach(o => { if (!g.has(o.g)) g.set(o.g, []); g.get(o.g).push(o); }); return `<p class="ent">Estas recetas ya están en las tiendas de Canarias. En la Península todavía no se venden.</p>${[...g].map(([t, l]) => `<h2>${esc(t.replace(/ · /g, ', '))}</h2><ul class="px">${l.map(o => `<li><img src="img/${o.f}.webp" alt="" width="420" height="360" loading="lazy"><span>${esc(o.n)}</span></li>`).join('')}</ul>`).join('')}`; };

  const S = { saco, dos, racion, gamas, cocina, opiniones, canarias, buscador, proximas };
  window.__sec = id => S[id]();
  // lo que el motor pide: necesidad en la tarjeta, filtro y pedidos que se repiten
  window.__tarjExtra = p => { const l = X[p.id].para, m = l.filter(x => !/^(Adultos|Medianos y grandes)$/.test(x)); return `<p class="t-pct">${esc(frase((m.length ? m : l).slice(0, 2)))}</p>`; };
  const NEC = ['Cachorros', 'Gatitos', 'Adultos', 'Sénior', 'Esterilizados', 'Razas mini', 'Medianos y grandes', 'Digestión sensible', 'Hipoalergénico', 'Piel y pelo', 'Control de peso', 'Articulaciones', 'Alta energía', 'Salud urinaria', 'Bolas de pelo'];
  window.__necesita = (base, l, x) => `<div class="grupo"><h2>Qué necesita</h2><div class="marcas">${NEC.filter(n => base.some(p => p.x.includes(n))).map(n => { const k = l.filter(p => p.x.includes(n)).length; return `<label><input type="checkbox" value="${n}" data-f="x"${x.includes(n) ? ' checked' : ''}${k ? '' : ' disabled'}> ${n} <small>${k}</small></label>`; }).join('')}</div></div><button class="btn f-ver" type="button" onclick="window.__cerrarTodo()">Ver ${l.length} ${l.length === 1 ? 'producto' : 'productos'}</button>`;
  const REP = 'atlantic-repite', leeR = () => { try { return JSON.parse(localStorage.getItem(REP)) || {}; } catch { return {}; } };
  window.__rep = v => { const s = leeR()[v]; return s ? `<div class="l-rep">Se repite ${s === 1 ? 'cada semana' : `cada ${s} semanas`}<button type="button" data-norepetir="${v}">No repetir</button></div>` : ''; };
  window.__rep.fuera = v => { const r = leeR(); delete r[v]; localStorage.setItem(REP, JSON.stringify(r)); };
  window.__AP = { de, P, X, TI, SACOS, porSlug, porId, esc, eur, url, alKilo, kg, compra, conR };
})();
