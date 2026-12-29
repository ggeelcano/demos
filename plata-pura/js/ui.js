// Lo que usan igual el navegador y montar.mjs: precios, fotos y tarjetas. Sin tocar el documento.
export const TIPOS = { anillos: 'Anillos', pulseras: 'Pulseras', pendientes: 'Pendientes', colgantes: 'Colgantes' };
export const SIGNOS = { union: 'La unión', fuerza: 'La fuerza', comienzo: 'Un comienzo', luz: 'La luz', naturaleza: 'La naturaleza', equilibrio: 'El equilibrio', movimiento: 'El movimiento', origen: 'El origen', calma: 'La calma', proteccion: 'La protección' };
export const euros = n => n.toLocaleString('es-ES', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2, useGrouping: 'always' }) + '\u00a0€';
export const ruta = (f, g) => `img/j/${f}${g ? '' : '-m'}.webp`;
export const foco = (j, f) => { const c = j.focos?.[f]; return c ? `${Math.round(c[0] * 100)}% ${Math.round(c[1] * 100)}%` : '50% 50%'; };
// foto de una joya; medidas = atributo sizes. j.px trae el ancho real de las que miden menos de 1280
export const foto = (j, f, { clase = '', medidas = '(max-width:760px) 50vw,(max-width:1040px) 33vw,25vw', alt, ya } = {}) => `<img${clase ? ` class="${clase}"` : ''} src="${ruta(f)}" srcset="${ruta(f)} ${Math.min(640, j.px?.[f] || 640)}w,${ruta(f, 1)} ${j.px?.[f] || 1280}w" sizes="${medidas}" alt="${alt ?? j.alts?.[f] ?? ''}" width="640" height="800" style="object-position:${foco(j, f)}"${ya ? '' : ' loading="lazy"'} decoding="async">`;
export const tarjeta = (j, { h = 'h3', medidas, ya } = {}) => `<li class="jo" data-id="${j.id}"><a href="joya.html?id=${j.id}"><span class="fo">${foto(j, j.foto, { clase: 'f1', medidas, ya })}${j.puesta ? foto(j, j.puesta, { clase: 'f2', medidas, alt: '' }) : ''}</span><${h} class="no">${j.nombre}</${h}><span class="pr">${j.agotado ? `${euros(j.precio)}, agotado` : euros(j.precio)}</span></a></li>`;
export const opciones = op => [op.talla && `talla ${op.talla}`, op.perla && `perla ${op.perla.toLowerCase()}`, op.cordon && `cordón de ${op.cordon}`].filter(Boolean).join(', ').replace(/^./, c => c.toUpperCase());
