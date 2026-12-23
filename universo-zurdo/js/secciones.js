/* Secciones propias de Universo Zurdo. Se carga antes que app.js, que las pide con window.__sec(id) */
(() => {
  const P = window.PRODUCTOS, C = window.CATS;
  const porId = new Map(P.map(p => [p.id, p]));
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const eur = n => n.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
  const url = p => 'producto.html?p=' + encodeURIComponent(p.s);
  const madre = new Map(C.map(c => [c.s, c.pa])), nomCat = new Map(C.map(c => [c.s, c.n]));
  const raiz = s => { while (madre.get(s)) s = madre.get(s); return s; };
  const enRama = (p, s) => (p.c || []).some(x => { while (x) { if (x === s) return true; x = madre.get(x); } return false; });
  const cuenta = s => P.filter(p => enRama(p, s)).length;
  const precio = p => p.v ? Math.min(...p.v.map(v => v.p)) : p.p;
  const normal = p => p.v ? p.v.find(v => v.p === precio(p)).r : p.r;

  // en el móvil, los botones van en el lado de la mano que lo sujeta: de serie, la izquierda
  let mano = 'i'; try { mano = localStorage.getItem('mano-uz') || 'i'; } catch { /* sin almacenamiento */ }
  document.documentElement.dataset.mano = mano;

  // qué cambia en cada cosa para que valga con la izquierda (sacado de sus propias fichas)
  const CAMBIA = [
    { t: 'Tijeras', id: 386, h: 'Las hojas van al revés', d: 'La de arriba queda al otro lado de la línea. Ves por dónde cortas y el papel no se dobla.' },
    { t: 'Reglas', id: 693, h: 'Los números van de derecha a izquierda', d: 'Trazas la línea hacia la izquierda y la mano no tapa la medida.', ids: [4728, 4726, 4723, 4719, 701, 697, 693, 672, 238] },
    { t: 'Sacapuntas', id: 703, h: 'La cuchilla está puesta al revés', d: 'Giras el lápiz con la izquierda, en sentido contrario a las agujas del reloj, y no se rompe la punta.', ids: [703] },
    { t: 'Sacacorchos', id: 427, h: 'La espiral gira hacia el otro lado', d: 'Entra en el corcho con el giro que le sale solo a la mano izquierda.', ids: [427] },
    { t: 'Flexómetro', id: 234, h: 'La cinta está impresa al revés', d: 'Lo coges con la izquierda y lees los números del derecho.', ids: [234] },
    { t: 'Plumas', id: 642, h: 'El plumín va reforzado', d: 'No se abre al empujarlo sobre el papel, y la punta es más suave para no rasgarlo.', ids: [642, 645, 638, 649] },
    { t: 'Barajas', id: 170, h: 'Cada carta tiene el número en las cuatro esquinas', d: 'Las abres en abanico hacia tu lado y sigues viendo lo que llevas.', ids: [170, 176] },
    { t: 'Flauta', id: 662, h: 'La parte de abajo se gira', d: 'El último agujero se coloca donde cae tu meñique.', ids: [662] },
    { t: 'Cuadernos', id: 678, h: 'Las líneas están pensadas para la mano izquierda', d: 'Escribes sin forzar la muñeca y sin mancharte la palma de tinta.', ids: [678] },
    { t: 'Carpetas', id: 629, h: 'La pinza está a la izquierda', d: 'Es de cartón reciclado y trae un bloc de notas.', ids: [629] },
    { t: 'Llanas y paletas', id: 6699, h: 'El mango y el filo van invertidos', d: 'Extiendes y cortas la masa con la izquierda.', ids: [6699, 256, 258] },
  ];
  const deZurdo = p => CAMBIA.find(x => (x.ids || []).includes(p.id)) || (enRama(p, 'tijeras') && ![6167, 1856].includes(p.id) ? CAMBIA[0] : null);

  // el estuche del cole: cada fila, un producto real; op = varias versiones del mismo
  const COLE = [
    { k: 'infantil', t: 'Infantil', e: 'de 3 a 6 años', items: [
      { id: 6585, d: 'Se abre sola después de cada corte' }, { id: 520, d: 'Triangulares, con la punta reforzada' }, { id: 703, d: 'Con la cuchilla del lado bueno' },
      { op: [[725, 'Niño'], [723, 'Niña']], n: 'Planilla de escritura', d: 'Cómo colocar el papel y coger el lápiz' }, { id: 1688, d: 'Coloca los dedos al escribir' }, { op: [[6582, 'Azul'], [606, 'Rosa']], n: 'Bolígrafo BIC Kids', d: 'Para empezar, desde los 4 años' }],
      mas: [130, 122, 789] },
    { k: 'primaria', t: 'Primaria', e: 'de 6 a 12 años', items: [
      { id: 333, d: 'Con la punta redondeada' }, { id: 569, d: 'Con molduras para los dedos de la izquierda' }, { id: 526, d: 'Los mismos lápices, en colores' }, { id: 693, d: 'Los números van de derecha a izquierda' },
      { id: 703, d: 'Con la cuchilla del lado bueno' }, { id: 721, d: 'Marca dónde va el papel y dónde la mano' }, { id: 662, d: 'La parte de abajo se gira hacia el meñique' }, { id: 674, d: 'Dibuja círculos de hasta 12 cm sin pincharse' }],
      mas: [155, 168, 783] },
    { k: 'eso', t: 'ESO', e: 'desde los 12 años', items: [
      { id: 5316, d: 'De acero inoxidable, para casa y para clase' }, { op: [[6793, 'Naranja'], [6799, 'Rosa']], n: 'Roller Stabilo Easy para zurdos', d: 'La tinta se desliza con poca presión' }, { op: [[642, 'Azul'], [645, 'Rosa']], n: 'Pluma translúcida para zurdos', d: 'De regalo, borratintas y cartuchos' },
      { id: 672, d: 'Regla, escuadra y transportador' }, { id: 678, d: 'Para escribir sin arrastrar la tinta' }, { id: 596, d: 'Azul, negro y rojo' }, { id: 629, d: 'Con la pinza a la izquierda' }],
      mas: [783, 168, 691] },
  ];

  const foto = (p, w = 200, extra = '') => `<img src="${esc(p.i[0])}" alt="" loading="lazy" width="${w}" height="${w}"${extra}>`;
  const FAMS = [['tijeras', 'Cortar'], ['papeleria', 'Escribir'], ['cocina-para-zurdos', 'Cocinar'], ['herramientas', 'Arreglar'], ['musica', 'Tocar'], ['juegos-y-deporte', 'Jugar'], ['libros', 'Leer'], ['orgullo-zurdo', 'Presumir'], ['kit-para-zurdos', 'Regalar'], ['ayudas-complementarias-para-zudos-patologicos', 'Forzar menos']];
  const FF = window.TIENDA.indice.fotos;

  const S = {
    corte: () => {
      const p = porId.get(386);
      return `<section class="corte"><div class="cont corte-txt">
          <h1>Cosas para zurdos a precio de diestros</h1>
          <div class="corte-der"><p>Tijeras que dejan ver la línea y reglas que cuentan de derecha a izquierda. Lo probamos todo antes de venderlo.</p>
            <div class="corte-bot"><a class="btn negro" href="tienda.html?c=tijeras">Ver las tijeras</a><a class="btn bsec" href="#cole">Material para el cole</a></div></div>
          <div class="prueba"><fieldset class="dos"><legend class="vh">Con qué tijera cortamos</legend>
            <label><input type="radio" name="tij" value="z" checked><span>Tijera de zurdo</span></label><label><input type="radio" name="tij" value="d"><span>Tijera de diestro</span></label></fieldset>
            <p class="prueba-t" aria-live="polite"></p></div></div>
        <div class="mesa"><div class="bajo"><div class="cont"><p>La tijera que está cortando cuesta <b>${eur(precio(p))}</b></p><button class="btn negro" type="button" data-add="386" data-var="0" aria-label="Añadir a la cesta: ${esc(p.n)}">Añadir a la cesta</button></div></div>
          <canvas aria-hidden="true"></canvas></div></section>`;
    },
    familias: () => `<section class="hago"><div class="cont"><h2>¿Qué haces con la izquierda?</h2><ul>${FAMS.map(([s, v]) => `<li><a href="tienda.html?c=${s}">${foto(porId.get(FF[s]), 220)}<span><b>${v}</b><small>${esc(nomCat.get(s))} (${cuenta(s)})</small></span></a></li>`).join('')}</ul></div></section>`,
    mano: () => `<section class="mano"><div class="cont"><p class="mano-t"></p><button class="btn claro" type="button" data-mano></button></div></section>`,
    cole: () => `<section class="sec cole" id="cole"><div class="cont"><div class="cole-cab"><h2>El material del cole, de una vez</h2><p>Elige el curso, quita lo que ya tengas en casa y mételo todo junto en la cesta.</p>
        <fieldset class="dos tres"><legend class="vh">Curso</legend>${COLE.map((c, k) => `<label><input type="radio" name="curso" value="${c.k}"${k === 1 ? ' checked' : ''}><span>${c.t} <small>${c.e}</small></span></label>`).join('')}</fieldset></div>
        <div class="cole-cuerpo"><div class="cole-lista"></div><aside class="cole-res" aria-label="Lo que llevas elegido"></aside></div></div></section>`,
    cambia: () => `<section class="sec cambia"><div class="cont"><h2>Qué cambia en cada cosa</h2><div class="cambia-cuerpo">
        <ul class="cambia-lista">${CAMBIA.map((x, k) => `<li><button type="button" aria-pressed="${!k}" aria-controls="cambia-v" data-k="${k}">${x.t}</button></li>`).join('')}</ul>
        <div class="cambia-v" id="cambia-v" aria-live="polite"></div></div></div></section>`,
    orgullo: () => {
      const L = [778, 836, 736, 771, 757, 783, 802];
      return `<section class="sec orgullo"><div class="cont"><div class="sec-cab"><h2>Orgullo zurdo</h2><p>Tazas, camisetas y bolsas para presumir de mano izquierda.</p><a href="tienda.html?c=orgullo-zurdo">Ver las ${cuenta('orgullo-zurdo')} cosas</a></div>
        <ul>${L.map(id => { const p = porId.get(id); return `<li><a href="${url(p)}"><span class="o-img${p.fit ? ' cubre' : ''}">${foto(p, 420)}</span><span class="o-n">${esc(p.n).replace(/a-diestrar»/, '<span class="junto">a-diestrar»</span>')}</span><b>${eur(precio(p))}</b></a></li>`; }).join('')}</ul></div></section>`;
    },
    nosotros: () => `<section class="sec nosotros"><div class="cont"><p class="n-fin">Nuestro fin es vender artículos de zurdos a precio de personas diestras.</p>
        <div><p>Yo abro las latas con la mano derecha, mi hermana zurda es incapaz. Ella afila fenomenalmente los lápices, yo imposible. Cada zurdo es un mundo, y por eso antes de poner algo a la venta lo probamos.</p>
        <p class="n-bot"><a class="btn negro" href="info.html?p=nosotros">Quiénes somos</a><a class="n-tel" href="tel:963919897">963 919 897</a></p></div></div></section>`,
  };
  window.__sec = id => S[id]();
  window.__tarjExtra = p => { const a = normal(p) - precio(p); return a > .004 && p.st !== 'ago' ? `<p class="ahorras">Ahorras ${eur(a)}</p>` : ''; };
  // en la cesta: algo que ayude a llegar al envío gratis, de lo que pega con lo que ya se lleva
  const SUG = {
    tijeras: [693, 703, 427, 5316], papeleria: [386, 703, 693, 130], 'cocina-para-zurdos': [450, 427, 409, 5288], herramientas: [234, 289, 238], musica: [146, 158, 789],
    libros: [783, 703, 386], 'juegos-y-deporte': [170, 168, 783], 'orgullo-zurdo': [783, 691, 771], 'kit-para-zurdos': [427, 693, 783], 'ayudas-complementarias-para-zudos-patologicos': [409, 394, 2479],
  };
  const VALE = [234, 783, 427, 130, 346, 371, 6581, 5173, 386];
  window.__sugiere = (c, st) => {
    const falta = window.TIENDA.envioGratis - st; if (falta <= 0 || !c.length) return '';
    const ya = new Set(c.map(l => l.id)), ids = [];
    c.forEach(l => { const p = porId.get(l.id); if (p && p.c && p.c.length) (SUG[raiz(p.c[0])] || []).forEach(id => ids.push(id)); });
    const l = [...new Set([...ids, ...VALE])].filter(id => !ya.has(id)).map(id => porId.get(id)).filter(p => p && p.st !== 'ago' && !p.v);
    const justo = l.filter(p => precio(p) >= falta && precio(p) <= falta + 9).sort((a, z) => precio(a) - precio(z))[0];
    const util = l.find(p => p !== justo && precio(p) <= falta && precio(p) >= falta * .25); // que de verdad acerque
    const dos = [...new Set([justo, util, ...l].filter(Boolean))].slice(0, 2); if (!dos.length) return '';
    return `<div class="sugiere"><h3>Para llegar al envío gratis</h3><ul>${dos.map(p => `<li>${foto(p, 54)}<div><a href="${url(p)}">${esc(p.n)}</a><small>${eur(precio(p))}</small></div><button class="btn bsec" type="button" data-add="${p.id}" data-var="0" aria-label="Añadir ${esc(p.n)}">Añadir</button></li>`).join('')}</ul></div>`;
  };
  window.__UZ = { P, porId, esc, eur, url, precio, normal, enRama, raiz, CAMBIA, COLE, deZurdo, foto };
})();
