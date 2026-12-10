// «Monta tu SUPER73»: qué piezas reales de la tienda valen para cada modelo, con su variante y su precio.
export const MOD = [
  { id: 'miami-orange', n: 'Z Miami Astro Orange', serie: 'ZM', horq: 'aire', c: ['#ee5a0c', '#1b1b1c'], v: 57338651935107, p: 2699, a: 3499, h: 'super73-z-miami-astro-orange-edicion-especial' },
  { id: 'zx-panthro', n: 'ZX Panthro Blue', serie: 'ZX', horq: 'fija', c: ['#456484', '#1b1b1c'], v: 58028770361731, p: 2500, a: 3399, h: 'super73-zx-panthro-blue' },
  { id: 'zx-palladium', n: 'ZX Palladium', serie: 'ZX', horq: 'aire', c: ['#5c6066', '#8b4a25'], v: 56925386047875, p: 2649, a: 3499, h: 'super73-zx-bandit-edicion-especial-copia' },
  { id: 'zx-bandit', n: 'ZX Bandit', serie: 'ZX', horq: 'aire', c: ['#1a1b1d', '#a98c62'], v: 56652003115395, p: 2649, a: 3499, h: 'super73-zx-bandit-edicion-especial' },
  { id: 'miami-bandit', n: 'Z Miami Bandit', serie: 'ZM', horq: 'aire', c: ['#1a1b1d', '#c2a375'], v: 62963643711875, p: 2299, a: 3499, h: 'super73-z-miami-bandit-edicion-especial' },
  { id: 'adv-sand', n: 'Z Adventure Sandstorm', serie: 'ZA', horq: 'usd', c: ['#978a78', '#1c1d1f'], v: 57338829930883, p: 3159, a: 3987, h: 'super73-z-adventure-sandstorm' },
  { id: 'adv-bandit', n: 'Z Adventure Bandit', serie: 'ZA', horq: 'usd', c: ['#1a1b1d', '#a98c62'], v: 57706727866755, p: 3599, a: 4099, h: 'super73-z-adventure-bandit-special-edition' },
  { id: 'adv-palladium', n: 'Z Adventure Palladium', serie: 'ZA', horq: 'usd', c: ['#5c6066', '#8b4a25'], v: 57706960781699, p: 3599, a: 4099, h: 'super73-z-adventure-palladium-special-edition' },
];
// orden pensado para que lo primero que se vea sea lo más llamativo
const ORDEN = ['smily', 'astro-orange-camouflage', 'purple-jungle', 'shogun', 'space-invaders', 'joker', 'colorful-camouflage', 'back-to-college', 'paint-splash-camouflage', 'blizzard', 'snowshadow-style', 'greenzone', 'prism-lines', 'pantone-lines', 'danger-zone', 'reptile', 'gold-lines', 'halo-rear', 'big-in-japan', 'amsterdam', 'polkadot-grey', 'gold-polkadot', 'neon-lines', 'earthlines', 'abstract', 'snowflake', 'dark-camouflage', 'dark-lines', 'c1x-style', 'blackout-style', 'black'];
const NOM = { smily: 'Smily', 'astro-orange-camouflage': 'Astro Orange Camo', 'purple-jungle': 'Purple Jungle', shogun: 'Shogun', 'space-invaders': 'Space Invaders', joker: 'Joker', 'colorful-camouflage': 'Colorful Camo', 'back-to-college': 'Back to College', 'paint-splash-camouflage': 'Paint Splash', blizzard: 'Blizzard', 'snowshadow-style': 'Snowshadow', greenzone: 'Greenzone', 'prism-lines': 'Prism Lines', 'pantone-lines': 'Pantone Lines', 'danger-zone': 'Danger Zone', reptile: 'Reptile', 'gold-lines': 'Gold Lines', 'halo-rear': 'Halo Rear', 'big-in-japan': 'Big in Japan', amsterdam: 'Amsterdam', 'polkadot-grey': 'Polkadot Grey', 'gold-polkadot': 'Gold Polkadot', 'neon-lines': 'Neon Lines', earthlines: 'Earthlines', abstract: 'Abstract', snowflake: 'Snowflake', 'dark-camouflage': 'Dark Camo', 'dark-lines': 'Dark Lines', 'c1x-style': 'C1X Style', 'blackout-style': 'Blackout', black: 'Black' };
export const DISCOS = (P) => ORDEN.map(s => { const x = P.find(p => p.h === `disco-aero-super73-${s}-forty-customs`); return { s, n: NOM[s], v: x?.v[0].i, p: x?.p || 190, a: x?.c || 209, h: x?.h }; }).filter(d => d.v);

export const PIEZAS = {
  guardaT: (m) => m.serie === 'ZM' ? { n: 'Guardabarros trasero', v: 62465376420227, p: 82, a: 92, h: 'guardabarros-trasero-talla-completa-super73-z-miami' } : { n: 'Guardabarros trasero', v: 62465403126147, p: 95, a: 110, h: 'guardabarros-trasero-talla-completa-super73-zx-z-adventure' },
  guardaD: (m) => ({ aire: { n: 'Guardabarros delantero', d: 'para horquilla de aire', v: 62465109885315, p: 80, a: 99, h: 'guardabarros-delantero-horquilla-aire-super73-s2-zx-se-bandit-z-miami-se' }, fija: { n: 'Guardabarros delantero', d: 'para horquilla fija', v: 62464785121667, p: 80, a: 0, h: 'guardabarros-delantero-horquilla-fija-super73-zx-z-miami-zg-z1-sg1' }, usd: { n: 'Guardabarros delantero', d: 'para horquilla USD', v: 62464455704963, p: 80, a: 0, h: 'guardabarros-delantero-horquilla-usd-super73' } })[m.horq],
  cesta: (m) => m.serie === 'ZM' ? { n: 'Cesta de cuadro Erban', v: 57292182389123, p: 335, a: 449, h: 'irvlabs-erban-super-73-z-miami' } : { n: 'Cesta de cuadro Erban', v: 57292158108035, p: 355, a: 499, h: 'irvlabs-erban-zx-z-adventure-basket' },
  faro: (m) => ({ n: 'Faro Forty Customs 5.7', v: m.serie === 'ZA' ? 56942285488515 : 56942285521283, p: 174.99, a: 196.99, h: 'faro-delantero-forty-customs-5-7' }),
  barra: () => ({ n: 'Barra de luces y placa', v: 56942301774211, p: 119.99, a: 139.99, h: 'combinacion-de-barra-de-luces-y-placa-frontal-forty-customs-transforma-tu-super73' }),
  dcdc: () => ({ n: 'Módulo DC-DC', d: 'lo necesitan las ZX y Z Miami', v: 62464186745219, p: 85, a: 99, h: 'modulo-dc-dc-forty-customs-2-0-plug-n-play-super73-zx-z-miami' }),
  estriberas: (m, c) => ({ n: 'Estriberas plegables', d: c, v: { plateado: 56565010465155, rojo: 56565010497923, negro: 56565010530691, azul: 56565010563459 }[c], p: 70, a: 0, h: 'estriberas-s73' }),
  bandeja: (m) => m.serie === 'ZA' ? { n: 'Bandeja delantera F.U.T.', v: 57292237341059, p: 209, a: 379, h: 'irvlabs-front-utility-tray-f-u-t' } : null,
  gps: () => ({ n: 'Módulo GPS y antirrobo', v: 62740558807427, p: 429, a: 499, h: 'modulo-iot-master-v10-para-super73-gps-y-seguridad' }),
};
export const COLOR_EST = { rojo: '#d3222a', azul: '#2f7fd6', plateado: '#c9ced3', negro: '#2a2c2f' };

// Lista de artículos del montaje
export function lista(st, discos) {
  const m = MOD.find(x => x.id === st.modelo), out = [{ k: 'modelo', n: 'SUPER73 ' + m.n, v: m.v, p: m.p, a: m.a, h: m.h }];
  if (st.disco) { const d = discos.find(x => x.s === st.disco); if (d) out.push({ k: 'disco', n: 'Disco Aero ' + d.n, d: 'rueda trasera', v: d.v, p: d.p, a: d.a, h: d.h }); }
  if (st.guardaT) out.push({ k: 'guardaT', ...PIEZAS.guardaT(m) });
  if (st.guardaD) out.push({ k: 'guardaD', ...PIEZAS.guardaD(m) });
  if (st.cesta) out.push({ k: 'cesta', ...PIEZAS.cesta(m) });
  if (st.bandeja && PIEZAS.bandeja(m)) out.push({ k: 'bandeja', ...PIEZAS.bandeja(m) });
  if (st.luces !== 'serie') { out.push({ k: 'luces', ...PIEZAS[st.luces](m) }); if (m.serie !== 'ZA') out.push({ k: 'dcdc', ...PIEZAS.dcdc() }); }
  if (st.estriberas) out.push({ k: 'estriberas', ...PIEZAS.estriberas(m, st.estriberas) });
  if (st.gps) out.push({ k: 'gps', ...PIEZAS.gps() });
  return out;
}
export const VACIO = { modelo: 'miami-orange', disco: null, guardaT: false, guardaD: false, cesta: false, bandeja: false, luces: 'serie', estriberas: null, gps: false };
export const aEnlace = (st) => [st.modelo, st.disco || '-', (st.guardaT ? 't' : '') + (st.guardaD ? 'd' : '') + (st.cesta ? 'c' : '') + (st.bandeja ? 'b' : '') + (st.gps ? 'g' : '') || '-', st.luces, st.estriberas || '-'].join('.');
export function deEnlace(txt) {
  const [m, d, x = '', l, e] = (txt || '').split('.'); if (!MOD.some(k => k.id === m)) return null;
  return { modelo: m, disco: ORDEN.includes(d) ? d : null, guardaT: x.includes('t'), guardaD: x.includes('d'), cesta: x.includes('c'), bandeja: x.includes('b'), gps: x.includes('g'), luces: ['faro', 'barra'].includes(l) ? l : 'serie', estriberas: COLOR_EST[e] ? e : null };
}
