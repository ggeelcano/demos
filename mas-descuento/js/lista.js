// Lista de la compra: de «2 leches, pan y medio kilo de tomates» a productos de la tienda.
// Primero mira el diccionario (lo que la gente quiere decir con cada palabra) y, si no está, busca en el catálogo.
window.LISTA = (() => {
  const D = `leche entera 19705;leche 19705;leche semidesnatada 19703;leche semi 19703;leche desnatada 19701;leche sin lactosa 18459;leche condensada 17787;leche evaporada 17771;leche de coco 18752;leche de avena 17991;bebida de avena 17991;huevo 18651;huevos frescos 18651
pan 20746;pan de barra 20746;barra de pan 20746;barra 20746;pan de molde 18019;pan bimbo 18019;pan rallado 18301;pan tostado 19089;tostadas 19089;pan de hamburguesa 18265;pan de perrito 18267;picos 17999;harina 17873;harina de trigo 17873;levadura 20428;harina pan 20478;harina de maiz 20478
aceite 18684;aceite de oliva 18684;aceite de girasol 21459;aceite de orujo 19005;vinagre 18091;sal 18093;sal gorda 19049;sal gruesa 19049;azucar 19671;edulcorante 18263;sacarina 18263;miel 21241;arroz 18389;arroz largo 18391;arroz basmati 21214;macarrones 18309;pasta 18309;espaguetis 18307;fideos 18305;lentejas 19065;garbanzos 19129;alubias 19131;judias blancas 19131
tomate frito 18233;tomate triturado 19373;atun 21445;latas de atun 21445;sardinas 18365;mejillones 18491;maiz 17901;guisantes 18409;champiñones 18113;pimientos del piquillo 21143;esparragos 18798;judias verdes 18407;aceitunas 19535
cafe 17839;cafe molido 17839;cafe soluble 18209;capsulas 18099;capsulas de cafe 18099;colacao 20319;cola cao 20319;nesquik 20462;cacao 18419;te 18171;manzanilla 18173;poleo 18167;tila 18165
galletas 18193;galletas maria 18193;cereales 18453;magdalenas 18828;donuts 20305;bizcocho 19551;mermelada 20101;nocilla 20321;crema de cacao 18417;chocolate 18427;tableta de chocolate 18427;kit kat 20690
yogur 19447;yogur natural 19447;yogur griego 17843;natillas 18047;flan 18053;arroz con leche 18043;nata 18273;margarina 17711;mantequilla 17711;queso 20724;queso en lonchas 20724;lonchas de queso 20724;queso rallado 20456;queso curado 19871;queso semicurado 19871;quesitos 20043;queso de untar 18089;queso fresco 18818
jamon york 19853;jamon cocido 19853;jamon 19885;jamon serrano 19885;chorizo 18103;salchichon 18105;mortadela 19901;pavo 19855;pechuga de pavo 19855;salchichas 19887;fuet 19613;espetec 19613;bacon 19859;beicon 19859
pizza 19899;croquetas 21606;lasaña 18117;tortilla de patatas 18271;tortilla 18271;nuggets 20157;patatas congeladas 20145;varitas de merluza 20155;varitas 20155;alas de pollo 18603;alitas de pollo 18603;alitas 18603;pollo asado 18523;empanadillas 18800;hielo 18551;helado 19013
manzanas 17683;platanos 17651;bananas 17651;naranjas 17661;mandarinas 17647;limones 17653;limon 17653;peras 20740;kiwis 20968;melocotones 20736;caqui 17659;tomates 17663;tomate 17663;tomate pera 20750;cebollas 17677;cebolla 17677;ajo 17665;ajos 17665;zanahorias 17655;pepinos 17649;pimiento verde 17675;pimiento 17675;pimiento rojo 17673;calabacin 17689;patatas 17657;lechuga 18087;ensalada 18087
agua 21499;garrafa de agua 21501;coca cola 20564;cocacola 20564;coca cola zero 20548;fanta 20570;cerveza 20752;cervezas 20752;mahou 19471;zumo 19973;zumo de naranja 19973;aquarius 20632;tonica 20556;vino 17957;vino tinto 17957;vino blanco 17959;cola 18359
patatas fritas 21710;pipas 18125;cacahuetes 18137;doritos 20023;palomitas 21632;pringles 20622;ketchup 18201;mayonesa 17953;mostaza 20267;caldo 19919;caldo de pollo 19919;avecrem 19913;pastillas de caldo 19913;pure 21694;pure de patatas 21694
papel higienico 18439;papel de cocina 20782;servilletas 18437;papel de aluminio 17801;papel aluminio 17801;papel de plata 17801;papel albal 17801;film 18217;papel film 18217;papel de horno 17797;bolsas de basura 18153;detergente 21216;suavizante 18595;lejia 18902;fairy 20356;lavavajillas 20356;pastillas lavavajillas 17921;friegasuelos 17905;fregasuelos 17905;limpiacristales 17965;estropajo 18065;estropajos 18065;bayeta 18077;bayetas 18077;fregona 18059;ambientador 18223;amoniaco 18999
gel 18381;gel de ducha 18381;champu 18377;pasta de dientes 20492;dentifrico 20492;cepillo de dientes 17723;desodorante 19817;jabon de manos 19309;jabon 19309;compresas 17939;tampones 20674;toallitas 20370;maquinillas 18401;cuchillas 18401
pienso de gato 17819;comida de gato 17819;pienso de perro 17823;pienso 17823;comida de perro 17823;arena de gato 18367;arena 18367;arepas 18814;tequeños 20814;platanitos 21625;malta 20408;postobon 20941;yuca 20810;panela 19669`;
  const VACIAS = new Set('de del la el los las un una unos unas para con en al a o paquete paquetes bote botes lata latas botella botellas bolsa bolsas caja cajas brik briks pack packs carton cartones unidad unidades ud uds bandeja tarro tarros algo poco poquito mas kilo kilos litro litros'.split(' '));
  const NUM = { un: 1, una: 1, uno: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, doce: 12, par: 2 };
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9.+%]+/g, ' ').replace(/\.(?!\d)/g, ' ').trim();
  const raiz = w => { if (w.length < 4 || /\d/.test(w)) return w; w = w.replace(/s$/, ''); return w.length > 3 ? w.replace(/e$/, '') : w; };
  const partes = s => norm(s).split(' ').filter(w => w && !VACIAS.has(w)).map(raiz), clave = ws => [...ws].sort().join(' ');
  const cerca = (a, b, max) => { // ¿se diferencian en max letras o menos? Dos letras cambiadas de sitio cuentan como una
    if (Math.abs(a.length - b.length) > max) return false; let e = null, f = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) { const g = [i]; let m = i; for (let j = 1; j <= b.length; j++) { g[j] = Math.min(f[j] + 1, g[j - 1] + 1, f[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (e && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) g[j] = Math.min(g[j], e[j - 2] + 1); if (g[j] < m) m = g[j]; } if (m > max) return false; e = f; f = g; } return f[b.length] <= max; };
  const dic = new Map(), simples = [];
  for (const x of D.split(/[;\n]/)) { const m = x.trim().match(/^(.*) (\d+)$/); if (!m) continue; const ws = partes(m[1]), k = clave(ws); if (!dic.has(k)) dic.set(k, { id: +m[2], ws }); if (ws.length === 1) simples.push([ws[0], +m[2]]); }

  function cantidad(t) { // «2 kg de patatas» → { n: 2, u: 'kg', t: 'patatas' }
    t = norm(t.replace(/(\d),(\d)/g, '$1.$2').replace(/½|1\/2/g, '0.5')); let n = null, u = '', m;
    if (m = t.match(/^media docena\b/)) { n = 6; u = 'ud'; t = t.slice(m[0].length); }
    else if (m = t.match(/^(una |un |\d+ )?docenas?\b/)) { n = 12 * (parseInt(m[1]) || 1); u = 'ud'; t = t.slice(m[0].length); }
    else if (m = t.match(/^medio (kilo|litro)\b/)) { n = 0.5; u = m[1] === 'kilo' ? 'kg' : 'L'; t = t.slice(m[0].length); }
    else {
      t = t.replace(/^(un|una|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|doce) (?=[a-z])/, (_, w) => NUM[w] + ' ').replace(/^1 par (de )?/, '2 ');
      if (m = t.match(/^(\d+(?:\.\d+)?) ?(kgs?|kilos?|k|grs?|gramos?|g|litros?|l|ml|cl|x)?(?= |$)/) || t.match(/ x ?(\d+)$/) || t.match(/ (\d+(?:\.\d+)?) ?(kgs?|kilos?|k|grs?|gramos?|g|litros?|l|ml|cl|uds?)?$/)) {
        n = +m[1]; const v = m[2] || ''; u = /^k/.test(v) ? 'kg' : /^g/.test(v) ? 'g' : /^l/.test(v) ? 'L' : v === 'ml' ? 'ml' : v === 'cl' ? 'cl' : ''; t = m.index ? t.slice(0, m.index) : t.slice(m[0].length);
        if (u === 'g') { n /= 1000; u = 'kg'; } if (u === 'ml') { n /= 1000; u = 'L'; } if (u === 'cl') { n /= 100; u = 'L'; }
      }
    }
    return { n, u, t: t.trim() };
  }
  function paquetes({ n, u }, p) { // cuántos envases hacen falta
    if (n == null) return 1; let q = n; const lleva = p.u ? p.p / p.u[0] : 0;
    if ((u === 'kg' || u === 'L') && lleva && (p.u[1] === 'kg' || p.u[1] === 'L')) q = Math.ceil(n / lleva - 0.12);
    else if (u === 'kg' || u === 'L') q = 1; else if (p.id === 18651) q = Math.ceil(n / 12);
    return Math.max(1, Math.min(48, Math.round(q)));
  }
  // buscar(texto) → productos ordenados por parecido, mirando solo el nombre
  function lee(texto, buscar, por) {
    let trozos = texto.replace(/(\d),(\d)/g, '$1.$2').split(/[,;\n•·]+|\s+y\s+|\s+e\s+(?=h?i)/i).map(s => s.replace(/^[\s\-*–]+|[\s.]+$/g, '')).filter(Boolean);
    const fijo = c => { const ws = partes(c.t); return !ws.length ? null : dic.get(clave(ws))?.id || buscar(c.t, 'exacto')[0]?.id || null; };
    const elige = c => {
      const e = fijo(c); if (e) return e; const ws = partes(c.t); if (!ws.length) return null;
      if (ws.length === 1) for (const [w, id] of simples) if (w.length > 3 && cerca(w, ws[0], w.length > 7 ? 2 : 1)) return id;
      let m = null; for (const d of dic.values()) if (d.ws.every(w => ws.includes(w)) && (!m || d.ws.length > m.ws.length)) m = d; if (m && ws.length > 1) return m.id;
      return buscar(c.t, 'nombre')[0]?.id || null;
    };
    trozos = trozos.flatMap(t => { if (partes(t).length < 2 || fijo(cantidad(t))) return t; const r = suelto(t); return r.filter(x => dic.has(clave(partes(cantidad(x).t)))).length > 1 ? r : t; }); // escrito seguido, sin comas
    return trozos.map(t => { const c = cantidad(t), id = elige(c), txt = t.replace(/(\d)\.(\d)/g, '$1,$2'); if (!id || !por.has(id)) return { txt, id: null };
      const p = por.get(id); return { txt, id, q: paquetes(c, p), alt: parecidos(p, c.t, buscar, por) }; });
  }
  function suelto(t) { const w = norm(t).split(' '), r = []; let i = 0; while (i < w.length) { let k = Math.min(4, w.length - i), ok = false; for (; k > 0; k--) if (dic.has(clave(partes(w.slice(i, i + k).join(' '))))) { ok = true; break; } r.push(w.slice(i, i + (ok ? k : 1)).join(' ')); i += ok ? k : 1; } 
    const j = []; for (const x of r) { if (/^\d+$/.test(j[j.length - 1] || '')) j[j.length - 1] += ' ' + x; else j.push(x); } return j.filter(x => partes(x).length); }
  function parecidos(p, txt, buscar, por) { // otras opciones para cambiar
    const hoja = p.c.slice().sort((a, b) => cuenta(a) - cuenta(b))[0], v = new Map([[p.id, p]]);
    for (const x of buscar(txt, 'nombre')) { if (v.size > 5) break; if (!x.t) v.set(x.id, x); }
    if (v.size < 5) for (const x of [...por.values()].filter(x => x.c.includes(hoja) && !x.t).sort((a, b) => a.p - b.p)) { if (v.size > 5) break; v.set(x.id, x); }
    return [...v.keys()];
  }
  const nCat = {}; const cuenta = s => nCat[s] ??= window.PRODUCTOS.reduce((n, p) => n + p.c.includes(s), 0);
  const directo = t => dic.get(clave(partes(t)))?.id;
  return { lee, directo, norm, raiz, partes, cerca, VACIAS, cuenta };
})();
