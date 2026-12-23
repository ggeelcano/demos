/* Secciones propias de Sniperarchery. Se carga antes que app.js, que las pide con window.__sec(id) */
(() => {
  const P = window.PRODUCTOS, porId = new Map(P.map(p => [p.id, p])), WEB = 'https://www.sniperarchery.com';
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const eur = n => n.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: 'always' }) + ' €';
  const url = id => 'producto.html?p=' + encodeURIComponent(porId.get(id).s), enl = (id, t) => `<a href="${url(id)}">${esc(t || porId.get(id).n)}</a>`;

  // modelos y accesorios del configurador: id = producto suelto, k = pieza del 3D
  const MODELOS = { basic: { id: 18684, completa: 18566, t: '5.1 Basic', d: 'Gira 360º en un eje. Trabajas en horizontal y en vertical.' }, pro: { id: 18731, completa: 18544, t: '5.1 Pro', d: 'Gira en dos ejes. Puedes llevar puestos varios accesorios y cambiar de uno a otro girando la máquina.' } };
  const PIEZAS = [
    { k: 'garras', id: 18757, d: 'Comprimen las palas para cambiar cuerdas y cables' }, { k: 'synchro', id: 18680, d: 'Sincroniza las poleas y nivela el visor' },
    { k: 'disparador', id: 18733, d: 'Va en el synchro, para la prueba del papel' }, { k: 'bastidor', id: 18667, d: 'Fabrica y pretensa cuerdas, yokes y loops' },
    { k: 'rodillo', id: 29039, d: 'Sujeta los arcos de pala muy curvada' }, { k: 'bipode', id: 18735, d: 'Sustituye a la mesa o la pared' },
  ];
  const MODOS = [
    { t: 'Prensa', h: 'Cambia cuerdas y cables', d: 'Las garras se inclinan hasta coger bien la pala, sea doble o sencilla. Cierras con el volante y el arco queda comprimido y sujeto.', con: [18757], f: [['prensa', 'Arco compuesto comprimido en la prensa 5.1 Pro']], nota: `Si tienes un Hoyt Defiant o Hyperedge, necesitas las ${enl(18681)}.` },
    { t: 'Soporte', h: 'Ajusta visor y reposaflechas', d: 'Giras la máquina hasta ponerla en vertical y el arco se queda quieto, con las dos manos libres. Sirve para el visor, el reposaflechas y el punto de enfleche.', con: [18757], f: [['soporte', 'La prensa en vertical con el arco sujeto, vista de lado y de frente']] },
    { t: 'Synchro', h: 'Sincroniza las poleas', d: 'Abres el arco con la manivela y compruebas si las dos poleas llegan a la vez. El apoyo de nailon mantiene el cuerpo nivelado, y también sirve para el 2º y el 3º eje del visor.', con: [18680], f: [['synchro1', 'Arco abierto en la prensa, en horizontal', 'Horizontal'], ['synchro2', 'Arco abierto con la prensa inclinada hacia abajo', 'Hacia abajo'], ['synchro3', 'Arco abierto con la prensa inclinada hacia arriba', 'Hacia arriba']] },
    { t: 'Banco de tiro', h: 'Haz la prueba del papel sin tu mano', d: 'Con el disparador puesto en el synchro, el arco dispara completamente quieto. Así el papel te enseña cómo está el arco, sin el torque de la mano.', con: [18680, 18733], f: [['tiro', 'Disparador enganchado a la cuerda y a la prensa']] },
    { t: 'Cuerdas', h: 'Fabrica tus cuerdas', d: 'Atornillas las dos placas a la máquina y das la tensión con el volante. Salen cuerdas, yokes y loops, y puedes dejarlas pretensadas.', con: [18667], f: [['cuerdas', 'Bastidor de cuerdas montado en la prensa con una cuerda tensada']] },
  ];
  const COMPARA = [
    { id: 21774, f: 'c-elite', t: 'Elite', v: ['Fijada a una mesa o con dos sargentos', 'Fija', 'Sí, en una misma pieza', 'No', 'No', 'No'] },
    { id: 18566, f: 'c-basic', t: '5.1 Basic completa', v: ['En mesa, en pared o en el bípode', '360º en un eje', 'Sí, en una misma pieza', 'Sí', 'Sí', 'Sí'] },
    { id: 18544, f: 'c-pro', t: '5.1 Pro completa', v: ['En mesa, en pared o en el bípode', '360º en dos ejes', 'Sí, por separado', 'Sí', 'Sí', 'Sí'] },
  ];
  const FILAS = ['Dónde se monta', 'Giro', 'Garras y synchro', 'Disparador', 'Bastidor de cuerdas', 'Caja de madera'];
  const GUIAS = [['Sincronización de poleas', 'sincronizacion-de-poleas'], ['Alineación de poleas', 'alineacion-de-poleas'], ['Ajuste del 2º y el 3º eje del visor', 'ajuste-del-2o-y-3o-eje-del-visor'], ['Prueba del papel', 'prueba-del-papel'], ['Walk-back tuning', 'walk-back-tuning'], ['Ajuste de puntas de caza', 'ajuste-puntas-de-caza'], ['Instalación del reposaflechas', 'instalacion-de-reposaflechas'], ['Instalación del peep', 'instalacion-del-peep'], ['Instalación de nocks', '__trashed-2'], ['Fabricación del loop', '34108'], ['Cambio de cuerda y cables', 'cambio-de-cuerda-y-cables']];
  const VIDEOS = [['7w5EHz7rHmg', 'Sincronización de poleas'], ['nmGZ6Pq3Rtw', 'Colocación del peep'], ['DyzK-UMr8eE', 'Punto de enfleche y loop']];
  const lista = () => `<ul class="guias-l">${GUIAS.map(([t, s]) => `<li><a href="${WEB}/${s}/" target="_blank" rel="noopener">${esc(t)}</a></li>`).join('')}</ul>`;
  const videos = () => `<div class="videos">${VIDEOS.map(([v, t]) => `<div class="video"><button type="button" data-video="${v}" aria-label="Ver el vídeo: ${esc(t)}"><img src="img/v-${v}.webp" alt="" width="640" height="360" loading="lazy"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg></button><p>${esc(t)}</p></div>`).join('')}</div>`;

  const SEC = {
    monta: () => `<section class="monta" id="monta"><div class="cont m-cols">
      <div class="m-izq"><h1>La prensa 5.1, con los accesorios que tú uses</h1><p class="m-sub">Haces cinco tipos de ajuste del arco con la misma máquina. Marca los accesorios y los ves puestos.</p><div class="m-hueco"></div></div>
      <div class="m3d"><canvas tabindex="0" role="img" aria-label="Prensa Sniperarchery 5.1 en tres dimensiones con los accesorios marcados. Gírala con las flechas izquierda y derecha."></canvas><img class="m3d-foto" src="img/c-pro.webp" alt="Prensa Sniperarchery 5.1 Pro" width="1400" height="400"><p class="m3d-ayuda" aria-hidden="true">Arrastra para girarla</p></div>
      <form class="m-panel" aria-label="Monta tu prensa">
        <fieldset class="m-modelo"><legend>Elige la máquina</legend><div>${Object.entries(MODELOS).map(([k, m]) => `<label><input type="radio" name="modelo" value="${k}"${k === 'pro' ? ' checked' : ''}><span><b>${m.t}</b><small>${eur(porId.get(m.id).p)}</small></span></label>`).join('')}</div><p class="m-modelo-d"></p></fieldset>
        <fieldset class="m-acc"><legend>Añade accesorios</legend>${PIEZAS.map(x => `<label><input type="checkbox" value="${x.k}"><span><b>${esc(porId.get(x.id).n)}</b><small>${esc(x.d)}</small></span><em>${eur(porId.get(x.id).p)}</em></label>`).join('')}</fieldset>
        <div class="m-aviso" aria-live="polite"></div>
        <div class="m-total"><p class="m-suma"><span>Total con IVA</span><b></b></p><button class="btn" type="submit">Añadir a la cesta</button></div>
      </form></div></section>`,
    modos: () => `<section class="sec modos"><div class="cont"><div class="sec-cab"><h2>Cinco ajustes con una sola herramienta</h2></div>
      <div class="mo-tabs" role="tablist" aria-label="Modos de uso">${MODOS.map((m, i) => `<button type="button" role="tab" id="mo-t${i}" aria-controls="mo-p" aria-selected="${!i}" tabindex="${i ? -1 : 0}">${m.t}</button>`).join('')}</div>
      <div class="mo-p" id="mo-p" role="tabpanel" aria-labelledby="mo-t0"></div></div></section>`,
    detalle: () => `<section class="sec detalle"><div class="cont"><div class="sec-cab"><h2>La 5.1 de cerca</h2></div><div class="de-cols">
      <figure class="de-g"><div class="de-f"><img src="img/d-volante.webp" alt="El volante y las garras de la 5.1 Basic con un arco montado" loading="lazy" width="1500" height="1024"></div><figcaption><b>Metal y rodamiento</b>Está fabricada en metal y lleva un rodamiento, para que trabaje con suavidad.</figcaption></figure>
      <figure><div class="de-f"><img src="img/d-garras.webp" alt="Las dos garras estándar" loading="lazy" width="1129" height="492"></div><figcaption><b>Garras que se inclinan</b>La placa tiene varias posiciones para seguir la forma de la pala. Una garra queda fija y la otra la ajustas con el pomo.</figcaption></figure>
      <figure><div class="de-f"><img src="img/d-caja.webp" alt="Caja de madera con asas de cuerda y el logotipo de Sniperarchery" loading="lazy" width="1300" height="391"></div><figcaption><b>En su caja de madera</b>La Basic y la Pro vienen con su caja, para guardar la prensa y las herramientas o llevártelas.</figcaption></figure></div></div></section>`,
    compara: () => `<section class="sec compara"><div class="cont"><div class="sec-cab"><h2>Qué prensa te va</h2><p>Las tres hacen los ajustes más comunes. Cambia dónde la montas, cómo gira y qué trae.</p></div>
      <div class="co-cols">${COMPARA.map(c => `<article><a class="co-f" href="${url(c.id)}" tabindex="-1" aria-hidden="true"><img src="img/${c.f}.webp" alt="" loading="lazy"></a><h3>${enl(c.id, c.t)}</h3><p class="precio">${eur(porId.get(c.id).p)}</p><dl>${FILAS.map((f, i) => `<div${c.v[i] === 'No' ? ' class="no"' : ''}><dt>${f}</dt><dd>${c.v[i]}</dd></div>`).join('')}</dl><button class="btn negro" type="button" data-add="${c.id}" data-var="0">Añadir a la cesta</button></article>`).join('')}</div></div></section>`,
    disparo: () => `<section class="sec disparo"><div class="cont di-cols"><div class="di-f"><img src="img/disparo.webp" alt="Arco compuesto montado y abierto en la máquina de disparo" loading="lazy" width="900" height="506"></div>
      <div class="di-t"><h2>${enl(18686, 'Máquina de disparo')}</h2><p>Para calibrar visores y flechas sin que cuente tu pulso. Abre el arco sobre guías de acero inoxidable y para siempre a la misma distancia.</p><ul><li>Se regula en altura y en deriva con los pomos de detrás</li><li>Lleva freno, para no pasarse nunca de apertura</li><li>Trabaja con arcos de mucha potencia</li><li>Incluye bípode con bandeja, herramienta de montaje y caja de madera</li></ul>
      <p class="precio">${eur(porId.get(18686).p)}</p><div class="di-b"><button class="btn negro" type="button" data-add="18686" data-var="0">Añadir a la cesta</button><a class="btn bsec" href="${url(18691)}">Ver el bastidor para la prueba del papel</a></div></div></div></section>`,
    guias: () => `<section class="sec gris guias"><div class="cont"><div class="sec-cab"><h2>Aprende a ajustar tu arco</h2><p>Nuestras guías paso a paso y tres vídeos para empezar.</p></div>${videos()}${lista()}</div></section>`,
    guiasLista: () => videos() + lista(),
    nosotros: () => `<section class="nosotros"><img src="img/bosque.webp" alt="Un arquero apunta con su arco compuesto a un ciervo de tiro 3D en el bosque" loading="lazy" width="2000" height="786"><div class="cont"><h2>Más de 20 años en el tiro con arco</h2><div><p>Sniperarchery nació para cubrir lo que entendíamos que era un vacío de mercado: dotar al arquero de las mejores herramientas para el tiro con arco.</p><p>Estamos en Huelma, Jaén, y te lo enviamos directamente de fábrica a cualquier país.</p><p class="no-b"><a class="btn claro" href="info.html?p=nosotros">Quiénes somos</a><a href="info.html?p=contacto">Pregúntanos por tu arco</a></p></div></div></section>`,
  };
  window.__sec = id => SEC[id](); window.__tarjExtra = () => ''; window.__sugiere = () => '';
  window.__SA = { P, porId, esc, eur, url, enl, MODELOS, PIEZAS, MODOS };
})();
