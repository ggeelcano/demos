// Colores de la tienda: muestras de hilo, parecidos y las secciones propias de la portada.
// Va antes de app.js: deja preparado lo que la portada, las tarjetas y la cesta necesitan para pintarse.
(() => {
  const L = window.LANAS, P = window.PRODUCTOS;
  const porId = new Map(P.map(p => [p.id, p]));
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const eur = n => n.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
  const lin = c => c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4;
  const oklab = h => {
    const [r, g, b] = [0, 2, 4].map(i => lin(parseInt(h.slice(i, i + 2), 16) / 255));
    const l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b);
    return [.2104542553 * l + .793617785 * m - .0040720468 * s, 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .808675766 * s];
  };
  const FAM = L.fam, MULTI = FAM.indexOf('multi');
  const NOM = { rojo: 'Rojos', rosa: 'Rosas', naranja: 'Naranjas', amarillo: 'Amarillos', verde: 'Verdes', turquesa: 'Turquesas', azul: 'Azules', morado: 'Morados', marron: 'Marrones', crema: 'Cremas', blanco: 'Blancos', gris: 'Grises', negro: 'Negros', multi: 'Multicolor' };
  const nTira = {}; L.col.forEach(c => { nTira[c[1]] = (nTira[c[1]] || 0) + 1; });
  const COL = L.col.map((c, i) => {
    const p = porId.get(c[1]), v = p?.v?.find(x => x.id === c[0]), [l, a, b] = oklab(c[2]);
    return { i, id: c[0], pid: c[1], hex: '#' + c[2], f: c[3], k: c[4], p, v, n: v?.a || '', pr: v?.p || 0, l, a, b };
  });
  const porVar = new Map(COL.map(c => [c.id, c])), porProd = new Map();
  COL.forEach(c => { if (!porProd.has(c.pid)) porProd.set(c.pid, []); porProd.get(c.pid).push(c); });
  // cada lana tiene una tira con todas sus muestras: doce por fila
  const pos = c => { const n = nTira[c.pid], cols = Math.min(n, 12), fil = Math.ceil(n / 12); return { cols, fil, x: c.k % cols, y: c.k / cols | 0 }; };
  const eje = (n, k, m = 1.05) => [+(n * m * 100).toFixed(2), +((k * m + (m - 1) / 2) / (n * m - 1) * 100).toFixed(3)];   // 1,05: un pelo de aumento para que no asome la muestra de al lado
  const estilo = c => { const q = pos(c), [w, x] = eje(q.cols, q.x), [h, y] = eje(q.fil, q.y); return `background-color:${c.hex};background-image:url(img/c/${c.pid}.webp);background-size:${w}% ${h}%;background-position:${x}% ${y}%`; };
  const muestra = (c, clase = '') => `<span class="mu${clase ? ' ' + clase : ''}" style="${estilo(c)}" aria-hidden="true"></span>`;
  // la primera fila de la tira, para enseñar de un vistazo los colores de una lana
  const tira = pid => { const n = nTira[pid]; if (!n) return ''; const cols = Math.min(n, 12), fil = Math.ceil(n / 12); return `<span class="tira" style="--c:${cols};--f:${fil}"><img src="img/c/${pid}.webp" alt="" loading="lazy" width="${cols * 72}" height="${fil * 72}"></span>`; };
  const nomCol = c => c.n || 'Color único';
  const url = (p, extra = '') => `producto.html?p=${encodeURIComponent(p.s)}${extra}`;
  const hay = c => c.p && c.v && c.v.st !== 'ago';
  const dist = (x, c) => Math.hypot((x.l - c.l) * .9, (x.a - c.a) * 1.5, (x.b - c.b) * 1.5);
  // los tonos más cercanos en otras lanas
  function parecidos(c, n = 1e9, unoPorLana = true) {
    const m = c.f === MULTI, vis = new Set([c.pid]);
    return COL.filter(x => hay(x) && x.pid !== c.pid && (x.f === MULTI) === m).map(x => [dist(x, c), x]).sort((a, b) => a[0] - b[0])
      .filter(([, x]) => !unoPorLana || (!vis.has(x.pid) && vis.add(x.pid))).slice(0, n).map(x => x[1]);
  }
  const filaColor = c => `<li class="tc"><a class="tc-m" href="${url(c.p, '&v=' + c.id)}" tabindex="-1" aria-hidden="true">${muestra(c)}</a>
    <div class="tc-t"><a href="${url(c.p, '&v=' + c.id)}">${esc(c.p.n)}</a><span>${esc(nomCol(c))}</span><b>${eur(c.pr)}</b></div>
    <button class="btn bsec" type="button" data-add="${c.pid}" data-var="${c.id}" aria-label="Añadir ${esc(c.p.n)}, ${esc(nomCol(c))}">Añadir</button></li>`;
  const cuentaFam = FAM.map((f, i) => COL.filter(c => c.f === i && hay(c)).length);
  const botonesFam = () => `<div class="fams-c" role="group" aria-label="Elegir una gama de color">${FAM.map((f, i) => `<button type="button" class="fam-c" data-f="${f}" aria-pressed="false">${muestra(COL[L.rep[f]])}<span>${NOM[f]}</span><small>${cuentaFam[i]}</small></button>`).join('')}</div>`;
  const muro = prio => `<div class="muro"><picture><source media="(max-width:700px)" srcset="img/muro-m.webp" width="792" height="1232"><img src="img/muro-e.webp" alt="Muestrario con los hilos de la tienda ordenados por color" width="2352" height="672"${prio ? ' fetchpriority="high"' : ''}></picture><canvas aria-hidden="true"></canvas><div class="muro-ficha" aria-hidden="true" hidden></div></div>`;

  // ---------- patrones con su lana ----------
  const PAT = [
    { id: 49472, corto: 'Chal Koral Pop', foto: 'img/pat-koral.webp', wh: [900, 1125], alt: 'Chal Koral Pop en tonos coral, azul y mostaza, colgado en una percha', lana: 49098, ini: 49102, n: 1, regalo: true, txt: 'Sale entero de un solo ovillo de mohair. Si te llevas el ovillo, el patrón te lo regalo.', datos: [['Lana', '1 ovillo de Casasol Mohair Pop'], ['Ganchillo', '6 mm'], ['Medidas', '166 cm de ancho y 60 de largo']] },
    { id: 39032, corto: 'Vestido Alice', foto: 'img/pat-alice.webp', wh: [705, 698], alt: 'Vestido Alice de bambú, a rayas en crema, teja y rosa', lana: 33432, talla: 'M', n: 5, mezcla: [[33443, 2], [33441, 1], [33455, 1], [33451, 1], [33453, 1]], txt: 'Un vestido de verano en bambú, fresco y con mucha caída. El punto cruzado se adapta, así que vale de la 38 a la 46.', datos: [['Lana', '5 ovillos de Casasol Bambú M en un solo color, o 6 si lo haces como el de la foto'], ['Ganchillo', '3 mm'], ['Medidas', '82 cm de largo']] },
    { id: 38225, corto: 'Pichi Alba', foto: 'img/pat-pichi.webp', wh: [705, 705], alt: 'Pichi Alba de niña en tonos rosas, con tirantes trenzados', lana: 29814, ini: 29820, n: 1, regalo: true, txt: 'Con saber punto del derecho, del revés y elástico te basta. El patrón va de regalo con el ovillo.', datos: [['Lana', '1 ovillo de Cake Squishy'], ['Agujas', 'Circulares de 3,5 mm'], ['Tallas', '1-2, 3-4 y 5-6 años']] },
    { id: 31932, corto: 'Playeros de bebé', foto: 'img/pat-playeros.webp', wh: [705, 705], alt: 'Playeros de bebé a ganchillo en rosa, con cordones beis', lana: 30756, n: 0, mezcla: [[49141, 1], [30827, 1], [34810, 1]], txt: 'Llevan muy poco hilo y quedan monísimos en una cajita de regalo. En el patrón tienes el vídeo del paso a paso.', datos: [['Lana', '3 ovillos de algodón Drops Loves You 7, uno de cada color'], ['Ganchillo', '2,5 y 3 mm'], ['Tallas', 'Prematuro y 0-3 meses']] },
  ].filter(x => porId.get(x.id) && porId.get(x.lana));

  const SECC = {
    ovillo() {
      const pid = 51522, p = porId.get(pid), cs = porProd.get(pid), ini = porVar.get(51576) || cs[0];
      return `<section class="ov" aria-labelledby="ov-h" style="--tono:${ini.hex}">
        <canvas class="ov-lienzo" role="img" aria-label="Ovillo de lana en 3D que se tiñe con el color que elijas"></canvas>
        <div class="ov-tacto" aria-hidden="true"></div>
        <div class="ov-cab"><h1 id="ov-h">Elige el color y ponte a tejer</h1><p>Tengo más de 2.000 colores de lana y algodón en stock, y una guía con más de 1.500 patrones gratis para estrenarlos.</p></div>
        <div class="ov-caja"><div class="ov-lana"><h2><a href="${url(p)}">Melissa Cotton</a></h2><p>Mitad algodón, mitad acrílico. 130 metros por ovillo.</p></div>
          <div class="ov-cols" role="group" aria-label="Colores de Melissa Cotton">${cs.map(c => `<button type="button" data-v="${c.id}" aria-pressed="${c === ini}" aria-label="${esc(nomCol(c))}" title="${esc(nomCol(c))}">${muestra(c)}</button>`).join('')}</div>
          <div class="ov-compra"><p class="ov-el" aria-live="polite"><b>${esc(nomCol(ini))}</b><span>${eur(ini.pr)}</span></p><button class="btn" type="button" data-add="${pid}" data-var="${ini.id}">Añadir a la cesta</button><a class="ov-otras" href="colores.html?c=${ini.id}">Este tono en otras lanas</a></div></div>
        <button class="ov-parar" type="button" aria-pressed="false">Parar el ovillo</button>
      </section>`;
    },
    muro() {
      return `<section class="muro-sec" aria-labelledby="muro-h" data-muro="portada"><div class="cont muro-cab"><h2 id="muro-h">Busca por color</h2><p>Estos son los hilos de la tienda, uno al lado de otro. Toca el tono que buscas y te digo qué lanas lo tienen.</p></div>
        ${muro()}<div class="cont">${botonesFam()}<div class="res"></div><p class="vh" role="status"></p></div></section>`;
    },
    patrones() {
      return `<section class="sec pat" aria-labelledby="pat-h"><div class="cont"><div class="sec-cab"><h2 id="pat-h">El patrón y su lana, juntos</h2><p>Te preparo el pedido con los ovillos que pide cada patrón. Tú eliges el color.</p><a href="tienda.html?c=patrones">Ver todos los patrones</a></div>
        <div class="pat-in"><div class="pat-lista" role="tablist" aria-label="Patrones">${PAT.map((x, k) => `<button type="button" role="tab" id="pt-${k}" aria-controls="pat-panel" aria-selected="${!k}"${k ? ' tabindex="-1"' : ''} data-k="${k}"><img src="${x.foto}" alt="" width="64" height="64" loading="lazy"><span>${esc(x.corto)}</span></button>`).join('')}</div>
        <div class="pat-panel" id="pat-panel" role="tabpanel" aria-labelledby="pt-0" tabindex="0"></div></div></div></section>`;
    },
    calcula() {
      const mat = [['algodon', 'Algodón'], ['acrilico', 'Acrílico'], ['lana', 'Lana'], ['merino', 'Merino'], ['alpaca', 'Alpaca'], ['mohair', 'Mohair'], ['bambu', 'Bambú'], ['lino', 'Lino'], ['seda', 'Seda']];
      const ag = [2, 2.5, 3, 3.5, 4, 4.5, 5, 5.5, 6, 7, 8, 10, 12];
      return `<section class="sec gris calc" aria-labelledby="calc-h"><div class="cont calc-in"><div class="calc-iz"><h2 id="calc-h">¿Cuántos ovillos necesito?</h2><p>Copia aquí lo que pide tu patrón. Te digo cuántos ovillos harían falta de cada lana y lo que te costarían.</p>
        <form class="calc-f"><div><label for="c-ov">Ovillos que pide</label><input id="c-ov" type="number" min="1" max="60" step="1" value="5" inputmode="numeric"></div><div><label for="c-m">Metros de cada ovillo</label><input id="c-m" type="number" min="10" max="2000" step="1" value="210" inputmode="numeric"></div>
        <div><label for="c-ag">Aguja o ganchillo</label><select id="c-ag"><option value="">Me da igual</option>${ag.map(a => `<option value="${a}"${a === 3.5 ? ' selected' : ''}>${String(a).replace('.', ',')} mm</option>`).join('')}</select></div>
        <div><label for="c-mat">Material</label><select id="c-mat"><option value="">Cualquiera</option>${mat.map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select></div></form><p class="calc-tot" aria-live="polite"></p></div>
        <div class="calc-res"></div></div></section>`;
    },
    guia() {
      const its = [['Amigurumis', 'amigurumis', 274], ['Bebés', 'bebes', 220], ['Mujer', 'mujer', 273], ['Chales', 'chales', 106], ['Bolsos', 'bolsos', 76], ['Gorros', 'gorros', 76], ['Hogar', 'hogar', 106], ['Navidad', 'navidad', 58]];
      return `<section class="sec guia" aria-labelledby="gu-h"><div class="cont"><div class="guia-cab"><div><h2 id="gu-h">Más de 1.500 patrones gratis</h2><p>Llevo años guardando los patrones gratis en castellano que más me gustan. Busca lo que te apetezca tejer.</p></div>
        <form class="guia-f" action="patrones-gratis.html" role="search"><label class="vh" for="gq">Buscar un patrón gratis</label><input id="gq" name="q" type="search" placeholder="Chaqueta de bebé, cactus, posavasos…"><button class="btn" type="submit">Buscar</button></form></div>
        <ul class="guia-t">${its.map(([t, s, n]) => `<li><a href="patrones-gratis.html?g=${encodeURIComponent(t)}"><img src="img/gu-${s}.webp" alt="" width="520" height="520" loading="lazy"><b>${t}</b><small>${n} patrones</small></a></li>`).join('')}</ul></div></section>`;
    },
    marisol() {
      return `<section class="sec gris yo" aria-labelledby="yo-h"><div class="cont yo-in"><img src="img/marisol.webp" alt="Marisol" width="160" height="160" loading="lazy"><div><h2 id="yo-h">Soy Marisol</h2>
        <p>Tejo desde 2010. Aprendí casi todo sola, con vídeos, y acabé dando clase de punto y ganchillo durante más de ocho años en unos grandes almacenes y en varias mercerías.</p>
        <p>Vivo en Seseña, donde un grupo de tejedoras nos juntamos todas las semanas. La tienda la abrí en abril de 2022. Mi sueño era vivir rodeada de lanas, hilos y agujas.</p><p><a class="btn bsec" href="info.html?p=sobre">Conóceme</a></p></div></div></section>`;
    },
  };

  // quien escribe «azul» o «lila» en el buscador ve la gama entera
  const VOZ = { rojo: /^(roj[oa]s?|granates?|burdeos|cerezas?)$/, rosa: /^(rosas?|fucsias?)$/, naranja: /^(naranjas?|corales?|mandarinas?)$/, amarillo: /^(amarill[oa]s?|mostazas?|ocres?)$/, verde: /^(verdes?|mentas?|olivas?)$/, turquesa: /^(turquesas?|aguamarinas?)$/, azul: /^(azul(es)?|celestes?|marinos?)$/, morado: /^(morad[oa]s?|lilas?|violetas?|malvas?|lavandas?)$/, marron: /^(marron(es)?|chocolates?|camel|tostados?)$/, crema: /^(cremas?|beiges?|beis|crudos?|arenas?)$/, blanco: /^(blanc[oa]s?)$/, gris: /^(gris(es)?|platas?)$/, negro: /^(negr[oa]s?)$/, multi: /^(multicolor(es)?|matizad[oa]s?|degradados?|jaspead[oa]s?)$/ };
  const gamaDe = q => FAM.find(f => q.split(/\s+/).some(w => VOZ[f]?.test(w)));
  window.__sugColor = q => [gamaDe(q)].filter(Boolean).map(f => `<a href="colores.html?f=${f}">${muestra(COL[L.rep[f]])}<div><div class="s-n">${NOM[f]}</div><div class="s-p">Ver los ${cuentaFam[FAM.indexOf(f)]} colores de esta gama</div></div></a>`).join('');
  window.__sec = id => SECC[id]();
  window.__tarjExtra = p => nTira[p.id] > 1 ? `<p class="t-cols">${tira(p.id)}<span>${nTira[p.id]} colores</span></p>` : '';
  window.__fotoLinea = x => { const c = x.v && porVar.get(x.v.id); return c ? muestra(c, 'l-mu') : ''; };
  window.__L = { L, COL, FAM, NOM, MULTI, PAT, porId, porVar, porProd, nTira, pos, estilo, muestra, tira, nomCol, url, hay, dist, parecidos, filaColor, botonesFam, muro, cuentaFam, gamaDe, esc, eur };
})();
