/* Convierte una entrada del diccionario en HTML con sus referencias cruzadas. Lo usan la web y el generador. */
globalThis.Definir = (() => {
const plano = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), clave = t => plano(t).replace(/[^a-z0-9]+/g, ' ').trim();
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const LATIN = /\b(Scomber scombrus|Scomber colias|Scomber japonicus|Scomberomorus tritor|Scorpaena scrofa|Penicillium roqueforti|Cucurbita ficifolia|Pollachius pollachius|Gadus chalcogrammus|Artemisia abrotanum|Rumex acetosa|Dicologlossa cuneata|Solea solea|Olea europaea|Malpighia emarginata|Cichorium intybus|Echinocactus platyacanthus|Lagenaria siceraria|Astragalus gummifer|Hibiscus sabdariffia|Persea americana|Helianthus tuberosus|Belone belone|Nigela sativa|Allium sativum|inserere)\b/g;
function crear({ e, a, f = {}, p: alt = {} }) {
  const FO = new Map(Object.values(f).flat().map(x => [clave(x.replace(/ \(.*/, '')), x]));
  const D = new Map(e.map(x => [clave(x[0]), x])), busca = t => { const k = clave(t); return D.get(k) || D.get(clave(a[k] || '')) || (k.endsWith('s') && k.length > 4 && D.get(k.slice(0, -1))) || null; };
  const enlace = (txt, yo) => { const x = busca(txt.replace(/\s*\(.*?\)/g, '')); const fo = !x && FO.get(clave(txt.replace(/\s*\(.*?\)/g, ''))); if (fo) return `<button type="button" class="ref" data-ir="${esc(fo)}">${esc(txt)}</button>`; return x && x[0] !== yo ? `<button type="button" class="ref" data-ir="${esc(x[0])}">${esc(txt)}</button>` : esc(txt); };
  /* palabras de la explicación que son otra entrada: se enlaza la primera vez que salen */
  const COMUN = new Set('agua aceite acero acidez acido acidos adelgazar aderezar adornar afinar aflojar agitar agrio abierto aguar ahumar agricultura agricultor acompanamiento abatir abanico afilar agarrar abeja abrir agalla afeitar cabeza cabra caballo intensiva integral'.split(' '));
  const SOLAS = new Set(e.map(x => clave(x[0])).filter(k => k.length > 4 && !k.includes(' ') && !COMUN.has(k)));
  const auto = (h, yo, usados) => h.replace(/(<button.*?<\/button>|<[^>]+>|&\w+;)|(?<!\p{L})([\p{L}]{5,})(?!\p{L})/gu, (t, tag, p) => { if (tag) { const m = tag.match(/data-ir="([^"]*)"/); if (m) usados.add(clave(m[1])); return tag; } const k = clave(p), x = SOLAS.has(k) || SOLAS.has(k.replace(/s$/, '')) ? busca(p) : null; if (!x || x[0] === yo || usados.has(clave(x[0]))) return t; usados.add(clave(x[0])); return enlace(p, yo); });
  function sentido(d, yo, usados = new Set()) {
    let rel = ''; const m = d.match(/^(.*?)\s*Artículos? relacionados?: ?(.*)$/s); if (m) { d = m[1]; rel = m[2].replace(/\.\s*$/, '').split(/\.\s+/).map(r => enlace(r.trim(), yo)).join(', '); }
    let h; const v = d.match(/^(.*?)(Ver(?: bajo)?: )([^.]+)\.\s*$/s);
    if (!v && d.length < 46 && !/[,;]/.test(d) && d.split(/\.\s*/).filter(Boolean).every(x => x.split(' ').length < 4)) h = d.replace(/\.\s*$/, '').split(/\.\s+/).map(x => enlace(x, yo)).join('. ') + '.';
    else if (v) h = esc(v[1]) + v[2] + enlace(v[3], yo) + '.';
    else h = esc(d).replace(/([\p{L}-]+)( \(v[eé]a[ns]+e\))/gu, (t, p, q) => enlace(p, yo) + q);
    return [auto(h.replace(LATIN, '<i lang="la">$1</i>'), yo, usados), rel];
  }
  function html([t, d]) {
    const ps = []; let resto = d.trim(), n = 1, antes = '';
    const i0 = resto.search(/(?<=^|[.)] )1\. /); if (i0 >= 0 && resto.indexOf(' 2. ') > i0) { antes = resto.slice(0, i0).trim(); resto = resto.slice(i0); while (true) { const s = resto.indexOf(` ${n + 1}. `); if (s < 0) { ps.push(resto.slice(3)); break; } ps.push(resto.slice(3, s)); resto = resto.slice(s + 1); n++; } }
    const us = new Set(), una = ps.length ? ps.map(p => sentido(p, t, us)) : [sentido(d.trim(), t, us)];
    return (antes ? `<p>${sentido(antes, t)[0]}</p>` : '') + (ps.length ? `<ol>${una.map(([h, r]) => `<li>${h}${r ? `<span class="rel">Artículos relacionados: ${r}</span>` : ''}</li>`).join('')}</ol>` : una.map(([h, r]) => `<p>${h}</p>${r ? `<p class="rel">Artículos relacionados: ${r}</p>` : ''}`).join(''));
  }
  return { html, busca, clave, plano, esc };
}
return { crear, clave, plano, esc };
})();
