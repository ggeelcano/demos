/* Secciones propias de Biorki. Se carga antes que app.js, que las pide con window.__sec(id) */
(() => {
  const P = window.PRODUCTOS, C = window.CATS, REC = window.REC || {}, T = window.TIENDA, porId = new Map(P.map(p => [p.id, p]));
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const eur = n => n.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: 'always' }) + ' €';
  const url = p => 'producto.html?p=' + encodeURIComponent(p.s), urlCat = s => 'tienda.html?c=' + s, urlMarca = m => 'tienda.html?m=' + encodeURIComponent(m);
  const rec = (id, cl = '') => { const m = REC[id]; return m ? `<img${cl ? ` class="${cl}"` : ''} src="img/r/${id}.webp" alt="" width="${m[0]}" height="${m[1]}" loading="lazy">` : ''; };
  // la variante más barata que se puede comprar
  const barata = p => { const l = (p.v || []).filter(v => v.st !== 'ago'); return l.length ? l.reduce((a, b) => b.p < a.p ? b : a) : null; };
  const precio = p => { const v = barata(p); return v ? v.p : p.p; }, normal = p => { const v = barata(p); return v ? v.r : p.r; };

  // los cinco envases en 3D, con lo que dice su ficha
  const ENV = [
    { k: 'verde', id: 25749, corto: 'Hialurónico', d: 'Sérum de día con ácido hialurónico. Hidrata, suaviza y vale para todo tipo de piel.' },
    { k: 'roja', id: 25762, corto: 'Colágeno', d: 'Con péptido de colágeno, ácido hialurónico, aloe vera y manteca de karité. Para la mañana y la noche.' },
    { k: 'karicia', id: 27993, corto: 'Bio-retinol', d: 'Con bio-retinol vegetal, alga fucus y liquen de Islandia. Se puede usar todo el año.' },
    { k: 'azul', id: 25742, corto: 'Élixir de noche', d: 'Con colágeno de acacia, resveratrol, argán, lavanda y palo de rosa. Para cuando la piel se regenera.' },
    { k: 'dulka', id: 10318, corto: 'Leche virginal', d: 'Con benjuí, aciano, violeta y savias de bambú. Limpia, tonifica y calma en un solo paso.' },
  ].filter(e => porId.has(e.id));
  const compra = e => { const p = porId.get(e.id), v = barata(p), n = (p.v || []).length > 1; return `<p class="marca">${esc(p.b)}</p><h2><a href="${url(p)}">${esc(p.n)}</a></h2><p class="esc-d">${esc(e.d)}</p>
    <div class="esc-c"><p class="precio">${n ? '<span class="desde">desde</span>' : ''}${eur(precio(p))}${normal(p) > precio(p) ? `<del><span class="vh">Antes </span>${eur(normal(p))}</del>` : ''}</p>${n ? `<a class="btn" href="${url(p)}">Elegir tamaño</a>` : `<button class="btn" type="button" data-add="${p.id}" data-var="${v ? v.id : 0}">Añadir a la cesta</button>`}</div>`; };

  // ---------- rutina ----------
  const PIEL = ['Grasa', 'Mixta', 'Normal', 'Seca', 'Sensible', 'Madura'];
  const TRATA = ['Arrugas', 'Flacidez', 'Manchas', 'Acné', 'Deshidratación', 'Rosácea'];
  const PELO = ['Cabello seco', 'Cabello graso', 'Cabello fino', 'Cabello teñido', 'Rizos', 'Caída', 'Caspa y picor'];
  const PASOS = [
    { k: 'limpiar', t: 'Limpiar', c: 'cara-limpiar', m: 22, no: /pack|muselina|jab[oó]n de|saho|exfoliante|peeling|mascarilla|savias de oro (rosas|espliego)/i },
    { k: 'serum', t: 'Tratar', c: 'cara-serum', m: 34, no: /savias de oro/i },
    { k: 'hidratar', t: 'Hidratar', c: 'cara-crema', m: 36, no: /color|aceite|after|b[aá]lsamo|micronizado|mascarilla|solar/i, fuera: p => p.c.includes('cara-solar') && /spf/i.test(p.n) },
    { k: 'proteger', t: 'Proteger', c: 'cara-solar', m: 26, si: /spf ?(1[5-9]|[2-9]\d)/i, no: /autobronce|b[aá]lsamo|foundation/i },
    { k: 'tonico', t: 'Tonificar', c: 'cara-tonico', m: 22, no: /desmaquillante|limpiador|leche virginal/i, extra: 'Añadir un tónico' },
    { k: 'ojos', t: 'Contorno de ojos', c: 'cara-ojos', m: 32, si: /ojos|contorno|eye|parches/i, extra: 'Añadir un contorno de ojos' },
  ];
  const FUERA = new Set([19553, 19549, 19551, 11108, 20130, 11579, 18723, 18662, 28138]);
  // para cada paso, los productos ordenados: primero los de su piel y lo que quiere mejorar, a un precio normal y sin repetir marca
  function candidatos(paso, piel, trata, usadas) {
    return P.filter(p => p.st !== 'ago' && REC[p.id] && p.c.includes(paso.c) && !FUERA.has(p.id) && !p.c.some(c => c === 'cara-kits' || c === 'regalos') && !/^(pack|set|rutina|ritual|reto|soluci|limpieza nocturna|tratamiento para)/i.test(p.n) && (!paso.si || paso.si.test(p.n)) && !(paso.no && paso.no.test(p.n)) && !paso.fuera?.(p))
      .map(p => { const x = p.x || [], deOtra = PIEL.some(k => x.includes(k)) && !x.includes(piel); return { p, s: (x.includes(piel) ? 6 : 0) + (trata && x.includes(trata) ? 5 : 0) - (deOtra ? 5 : 0) - Math.abs(Math.log(precio(p) / paso.m)) * 1.5 - (precio(p) > paso.m * 3 ? 6 : 0) - (usadas?.has(p.b) ? 1.4 : 0) }; })
      .sort((a, b) => b.s - a.s).filter((o, i) => i < 3 || o.s > 1.5).slice(0, 12).map(o => o.p);
  }
  const por = (p, piel, trata) => { const x = p.x || [], l = []; if (PIEL.filter(k => x.includes(k)).length >= 5) l.push('todo tipo de piel'); else if (x.includes(piel)) l.push('piel ' + piel.toLowerCase()); if (trata && x.includes(trata)) l.push(trata.toLowerCase()); return l.length ? 'Para ' + l.join(' y ') : ''; };

  // ---------- categorías ----------
  const FAM = [['cara', '#f4d9d6', [25771, 22115, 20449]], ['cuerpo', '#dce6c4', [26084, 23143, 26400]], ['cabello', '#cfdaf0', [27213, 25822, 25833]], ['maquillaje', '#ecd9cc', [26651, 10498, 10587]], ['solares', '#f8e6a6', [18222, 10771, 23718]], ['ninos', '#cfe9e3', [10233, 10227, 10231]], ['hombre', '#d9d8d1', [17554, 10272, 10479]], ['casa', '#dfd3ea', [21725, 21720, 26435]], ['regalos', '#f3dcc0', [27486, 25502, 27477]]];
  const cat = s => C.find(c => c.s === s), cuantos = s => { const h = new Set([s, ...C.filter(c => c.pa === s).map(c => c.s)]); return P.filter(p => p.c.some(c => h.has(c))).length; };
  const hijas = s => C.filter(c => c.pa === s && P.some(p => p.c.includes(c.s)));
  // ---------- marcas ----------
  const FOTOM = { 'Natura Siberica': 24415, 'Esse Skincare': 20449, 'Henna Morena': 27213, 'Dulkamara Bamboo': 10318, Yipsophilia: 24965, Bioearth: 22115, Huygens: 25749, 'Lily Lolo': 10498, 'Wooden Spoon': 18222, Noah: 23777, Bema: 11444, Karicia: 23001, Cerabella: 21725, 'Kure Bazaar': 26020, 'Charlotte Bio': 26651, Münnah: 25371, Acemelia: 24926, 'Uvas Frescas': 11147, 'Jane Apothecary': 20875, 'Little Siberica': 10911, Phytorelax: 11020, Georganics: 23299, 'Petit & Jolie': 10233, 'Lab Biome': 25502, 'Organic Shop': 25237 };
  const MARCAS = (() => { const m = new Map(); P.forEach(p => { if (p.b && p.b !== 'Biorki') m.set(p.b, (m.get(p.b) || 0) + 1); }); return [...m].sort((a, b) => a[0].localeCompare(b[0], 'es')).map(([n, k]) => ({ n, k, f: REC[FOTOM[n]] ? FOTOM[n] : P.find(p => p.b === n && REC[p.id])?.id })); })();

  const S = {
    escena: () => `<section class="esc" aria-label="Cosmética natural en Biorki"><canvas class="esc-l" role="img" aria-label="Cinco envases de la tienda en 3D sobre un fondo de color. El de delante gira"></canvas>
      <div class="cont esc-in"><div class="esc-t"><h1>Cosmética natural, ecológica y vegana</h1><p>Más de 400 productos de ${MARCAS.length} marcas que hemos probado antes de venderlas. Ninguna experimenta con animales.</p></div>
        <div class="esc-hueco"><img src="img/r/${ENV[0].id}.webp" alt="" width="190" height="420"></div>
        <div class="esc-p" aria-live="polite">${compra(ENV[0])}</div>
        <div class="esc-m" role="group" aria-label="Elige un producto para verlo en 3D">${ENV.map((e, i) => `<button type="button" data-i="${i}" aria-pressed="${!i}" style="--c:var(--e-${e.k})"><img src="img/r/${e.id}.webp" alt="" width="72" height="72"><span>${esc(e.corto)}</span></button>`).join('')}</div>
      </div></section>`,
    servicio: () => `<section class="serv" aria-label="Lo que te conviene saber"><div class="cont"><ul><li><b>Envío gratis desde ${T.envioGratis} €</b>A la Península, en 24 o 48 horas</li><li><b>Un neceser de regalo</b>Si tu pedido pasa de ${T.regalo} €</li><li><b>Recogida en Pamplona</b>En Avda. Sancho el Fuerte, 69</li><li><b>Te ayudamos a elegir</b><a href="https://wa.me/${T.whatsapp}" target="_blank" rel="noopener">Escríbenos por WhatsApp</a></li></ul></div></section>`,
    rutina: () => `<section class="rut" id="rutina" aria-labelledby="rut-t"><div class="cont"><div class="rut-cab"><h2 id="rut-t">Monta tu rutina</h2><p>Dinos cómo es tu piel y qué te gustaría mejorar. Te proponemos un producto para cada paso y cambias los que quieras.</p></div>
      <form class="rut-q" onsubmit="return false"><fieldset><legend>Mi piel es</legend><div>${PIEL.map((k, i) => `<label><input type="radio" name="piel" value="${k}"${i === 3 ? ' checked' : ''}><span>${k}</span></label>`).join('')}</div></fieldset>
        <fieldset><legend>Quiero mejorar</legend><div><label><input type="radio" name="trata" value="" checked><span>Nada en concreto</span></label>${TRATA.map(k => `<label><input type="radio" name="trata" value="${k}"><span>${k}</span></label>`).join('')}</div></fieldset></form>
      <ol class="balda" aria-label="Tu rutina">${PASOS.map((s, i) => `<li class="paso" data-i="${i}"></li>`).join('')}</ol>
      <div class="rut-pie"><div class="rut-s" aria-live="polite"></div><button class="btn rut-b" type="button">Añadir a la cesta</button></div>
      <p class="rut-n">Es una orientación. Si tienes un problema de piel, consulta antes con tu dermatólogo.</p></div></section>`,
    familias: () => `<section class="fami" aria-labelledby="fam-t"><div class="cont"><h2 id="fam-t">Compra por categoría</h2><ul class="pans">${FAM.map(([s, c, f], i) => `<li class="pan${i ? '' : ' act'}" style="--c:${c}"><a class="pan-a" href="${urlCat(s)}"><span class="pan-n">${esc(cat(s).n)}</span><span class="pan-f" aria-hidden="true">${f.map(id => rec(id)).join('')}</span></a>
      <div class="pan-s">${hijas(s).length ? `<ul>${hijas(s).slice(0, 7).map(h => `<li><a href="${urlCat(h.s)}">${esc(h.n)}</a></li>`).join('')}</ul>` : ''}<a class="pan-v" href="${urlCat(s)}">Ver los ${cuantos(s)} productos</a></div></li>`).join('')}</ul></div></section>`,
    marcas: () => `<section class="marc" aria-labelledby="mar-t"><div class="cont"><h2 id="mar-t">Las marcas que tenemos</h2><ul>${MARCAS.map(m => `<li><a href="${urlMarca(m.n)}"${m.f ? ` data-f="${m.f}"` : ''} data-k="${m.k}">${esc(m.n)}</a></li>`).join('')}</ul>${fotoMarca(MARCAS.find(m => m.n === 'Matarrania') || MARCAS[0])}</div></section>`,
    final: () => `<section class="fin" aria-label="Regalo y tienda"><div class="cont"><div class="fin-r"><img src="img/regalo.webp" alt="Neceser azul de Esse con tres minitallas: contorno de labios, Barrier Rescue y crema de manos" width="1122" height="740" loading="lazy"><h2>Un neceser Skin Rescue de regalo</h2><p>En pedidos de más de ${T.regalo} €. Trae las minitallas de Barrier Rescue y Hand Cream y un Lip Conditioner. Está valorado en 76 € y es hasta fin de existencias.</p></div>
      <div class="fin-t"><h2>También estamos en Pamplona</h2><p class="fin-d">Avda. Sancho el Fuerte, 69</p><p>Ven a vernos, pregúntanos lo que quieras o recoge aquí tu pedido.</p><ul><li><a href="https://www.google.com/maps/search/?api=1&query=Biorki+Avenida+Sancho+el+Fuerte+69+Pamplona" target="_blank" rel="noopener">Cómo llegar</a></li><li><a href="https://wa.me/${T.whatsapp}" target="_blank" rel="noopener">WhatsApp 630 145 533</a></li><li><a href="tel:848413378">848 41 33 78</a></li></ul></div></div></section>`,
  };
  window.__sec = id => S[id]();
  window.__tarjExtra = p => p.tam ? `<p class="tam">${esc(p.tam)}</p>` : '';
  // filtros por piel, por lo que trata y por tipo de cabello: dentro de un grupo suman, entre grupos se cruzan
  const GR = [['Tipo de piel', PIEL], ['Qué quieres tratar', ['Arrugas', 'Flacidez', 'Manchas', 'Acné', 'Deshidratación', 'Rosácea', 'Dermatitis', 'Bolsas y ojeras']], ['Tu cabello', PELO]];
  window.__casa = (p, xs) => GR.every(([, l]) => { const m = xs.filter(x => l.includes(x)); return !m.length || m.some(x => (p.x || []).includes(x)); });
  window.__necesita = (b, l, xs) => GR.map(([t, k]) => { const h = k.map(x => [x, b.filter(p => (p.x || []).includes(x)).length]).filter(([x, n]) => n || xs.includes(x)); return h.length > 1 ? `<div class="grupo"><h2>${t}</h2>${h.map(([x, n]) => `<label><input type="checkbox" value="${esc(x)}" data-f="x"${xs.includes(x) ? ' checked' : ''}> ${esc(x)} <small>${n}</small></label>`).join('')}</div>` : ''; }).join('');
  // en la cesta: lo que falta para el regalo
  window.__sugiere = (c, st) => { const f = T.regalo - st; return `<div class="regalito${f <= 0 ? ' si' : ''}">${f > 0 ? `Con <b>${eur(f)}</b> más te llevas de regalo un neceser Skin Rescue.` : '<b>Tu pedido lleva de regalo un neceser Skin Rescue.</b>'}</div>`; };
  const fotoMarca = m => `<div class="marc-f" aria-hidden="true"><div class="marc-i">${rec(m.f)}</div><p><b>${esc(m.n)}</b>${m.k} ${m.k === 1 ? 'producto' : 'productos'}</p></div>`;
  window.__BK = { P, porId, REC, ENV, PASOS, PIEL, TRATA, MARCAS, candidatos, por, compra, barata, precio, normal, esc, eur, url, urlMarca, rec, fotoMarca };
})();
