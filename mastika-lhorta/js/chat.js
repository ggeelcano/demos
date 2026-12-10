// Asistente de la muestra: contesta con los datos reales de la tienda (catálogo, cajas, reparto y preguntas frecuentes).
import { CAJAS, PROD, TODO, eur, esc, llano, ZONAS, zonaDe, PUNTOS, proximos } from './tienda.js';
const $ = s => document.querySelector(s);
const SUG = ['¿Qué lleva la caja mixta pareja?', '¿Llegáis a Paterna?', '¿Cuándo me llega si pido hoy?', '¿Qué cultiváis vosotros?', 'Me ha llegado un tomate pocho'];
const raiz = w => w.replace(/(es|s)$/, '');
const NO = new Set('que cual cuanto cuanta vale cuesta precio tienes teneis hay una unos unas los las del con para por esta este quiero kilo kilos lleva caja cajas verdura verduras fruta frutas eco ecologico ecologica bono bonos casa pack'.split(' '));
function busca(q) { const ws = q.split(/[^a-z0-9]+/).filter(w => w.length > 2 && !NO.has(w)).map(raiz); if (!ws.length) return []; return PROD.map(p => ({ p, n: ws.filter(w => llano(p.n).split(/[^a-z0-9]+/).some(x => raiz(x) === w || (w.length > 4 && x.startsWith(w)))).length })).filter(x => x.n).sort((a, b) => b.n - a.n).map(x => x.p); }
function cajaDe(q) { const t = /famil/.test(q) ? 'famil' : /pareja|dos|2/.test(q) ? 'pareja|1-2' : /individual|solo|una persona|1/.test(q) ? 'individual|1-2' : ''; const m = /mixta/.test(q) ? 'mixta' : /completa/.test(q) ? 'completa' : /fruta/.test(q) ? 'fruta' : /verdura/.test(q) ? 'verdura' : ''; if (!m && !t) return null; const l = CAJAS.filter(c => { const n = llano(c.n); return (!m || n.includes(m)) && (!t || new RegExp(t).test(n)); }); return l[0] || CAJAS.find(c => llano(c.n).includes(m)); }
const lista = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' y ' + l.at(-1);
const cb = (id, t) => `<br><button data-anade="${id}">${t}</button>`;
let espera = null;
export function responde(txt, textoZona) {
  const q = llano(txt);
  if (espera === 'queja') { espera = null; return 'Gracias. Ya se lo he pasado a Bruno con lo que me cuentas, para que no tengas que repetirlo. Te escribe él hoy mismo.'; }
  if (/(poch|podrid|mal estado|roto|rota|aplastad|falta|no ha llegado|no me ha llegado|queja|reclam|incidencia|devol)/.test(q)) { espera = 'queja'; return 'Vaya, lo siento. Eso lo tiene que ver Bruno. Dime el nombre con el que hiciste el pedido y, si puedes, qué ha llegado mal. Se lo paso con todo apuntado.'; }
  if (/(hablar con|persona|bruno|telefono|llamar|whatsapp)/.test(q) && !/premi/.test(q)) return 'Puedes llamar o escribir por WhatsApp al <a href="tel:+34633790865">633 79 08 65</a>, de lunes a viernes de 9 a 20 h y los sábados de 10 a 14 h.';
  if (/^(hola|bon dia|buenas|buenos)/.test(q) && q.length < 22) return 'Hola. ¿Qué necesitas saber? Puedo decirte qué llevan las cajas, si llegamos a tu casa o cuánto vale cualquier cosa.';
  if (/(gracias|gracies)/.test(q)) return 'A ti. Si te falta algo, aquí sigo.';
  const zon = zonaDe(txt); if (/(llegais|repart|envi|lleva(is|n)? a|servis|vivo en|mandais|arribeu)/.test(q) && zon) return textoZona(txt.replace(/^.*?\b(llegáis|llegais|repartís|repartis|enviáis|enviais|vivo en|a|en)\s+/i, '').replace(/[?¿.!]/g, '').trim());
  if (/(baleares|mallorca|ibiza|menorca|canarias|tenerife|ceuta|melilla|fuera de espana|portugal)/.test(q)) return 'Ahí todavía no llegamos. Enviamos a toda la península.';
  if (/(recog|punto)/.test(q)) return `Los miércoles, gratis, en ${lista(PUNTOS.map(p => `<b>${esc(p[0])}</b> (${esc(p[1])}, de ${p[2]})`))}.`;
  if (/(minimo)/.test(q)) return 'El pedido mínimo son 10 €.';
  if (/(cuando|que dia|pido hoy|llega|hasta cuando|antelacion)/.test(q) && !/llegais/.test(q)) { const d = proximos(2); return `Si pides hoy te llega el <b>${d[0].t}</b>, o el día que elijas a partir de ahí. Repartimos de martes a viernes. Para el miércoles, por ejemplo, hay que pedir antes de la medianoche del lunes.`; }
  if (/(envio|enviar|reparto|transporte|portes)/.test(q)) return 'En Valencia ciudad y l\'Horta Sud son 5 €, y 6 € en pueblos como Paterna, Torrent o Manises. Al resto de la península va con MRW, desde 5,20 €. Dime tu pueblo y te lo concreto.';
  if (/(caja).*(vacia|devolver|retorn)|vacia/.test(q)) return 'Guárdala y nos la llevamos cuando te traigamos el siguiente pedido. Las reutilizamos.';
  if (/(cambiar|quitar|no me gusta|alergi|sustitu)/.test(q) && !/pedido/.test(q)) return 'Sí, puedes cambiar lo que no te guste. En «Tu caja», pulsa <b>Cambiar algo</b>.<br><button data-ir="#cajas">Ir a las cajas</button>';
  if (/(pag(o|ar|a)|tarjeta|bizum|domicilia)/.test(q)) return 'Con tarjeta al hacer el pedido. Si eres socio del Club Kuídate, también por domiciliación.';
  if (/(descuento|cupon|codigo|oferta|promo)/.test(q)) return 'Si te apuntas al boletín te llega un cupón del 20 % para el primer pedido. Dura diez días. Y en el Club Kuídate tienes siempre un 5 %.';
  if (/(club|suscri|soci)/.test(q)) return 'La suscripción a la caja individual son 55 € al mes si la quieres cada semana, o 27,50 € cada quince días. Entras en el Club Kuídate, con un 5 % menos en el resto de compras y un 10 % en los cursos.<br><button data-ir="#club">Ver el club</button>';
  if (/(cultiva|propia|vuestr|vosotros)/.test(q) && !/pag|llam/.test(q)) { const l = PROD.filter(p => p.x).map(p => p.n.toLowerCase()); return `Ahora mismo tenemos ${l.length} productos de nuestros campos: ${esc(lista([...l.slice(0, 9)]))}, entre otros. El resto es de agricultores ecológicos de la zona.`; }
  if (/(certific|ecologic|pesticid|quimic|caecv|sello)/.test(q)) return 'Todo es ecológico. Estamos inscritos en el Comité de Agricultura Ecológica de la Comunidad Valenciana con el código ES-ECO-020-CV.';
  if (/(donde estais|direccion|visitar|ver los campos)/.test(q)) return 'En el Camí del Brosquil, 2D, en Castellar-Oliveral. Si quieres ver los campos, llámanos antes al 633 79 08 65.';
  if (/(taller|curso|huerto|visita)/.test(q)) return 'Hacemos visitas para recolectar tu verdura, talleres de cultivo y huertos en colegios. Te digo la fecha del próximo si llamas al 633 79 08 65.<br><button data-ir="#formacion">Ver talleres</button>';
  if (/caja|cesta|familia|pareja/.test(q) && !/navid/.test(q)) { const c = cajaDe(q); if (c) return `La <b>${esc(c.n.toLowerCase())}</b> cuesta ${eur(c.p)}. Esta semana lleva ${esc(lista(c.cont.map(([id]) => TODO.get(id).n.toLowerCase())))}.${cb(c.id, 'Añadir a la cesta')}`; return `Tenemos ocho, desde ${eur(Math.min(...CAJAS.map(c => c.p)))}. ¿Para cuántos sois y la quieres solo de verdura o también con fruta?`; }
  const l = busca(q); if (l.length) { const p = l[0]; if (p.ag) return `${esc(p.n)} está agotado ahora mismo.`; const otros = l.slice(1, 4).map(x => `${x.n.toLowerCase()} (${eur(x.p)}${x.u ? '/kg' : ''})`); return `<b>${esc(p.n)}</b>, ${p.desde ? 'desde ' : ''}${eur(p.p)}${p.u ? ' el kilo' : ''}${p.x ? ', de nuestra cosecha' : ''}.${otros.length ? ` También tenemos ${esc(lista(otros))}.` : ''}${cb(p.id, 'Añadir a la cesta')}`; }
  if (zon) return textoZona(zon.l);
  return 'Eso prefiero que te lo diga Bruno. Le paso la pregunta y te contesta él. Si te corre prisa, el teléfono es el <a href="tel:+34633790865">633 79 08 65</a>.';
}
export function montarChat({ anade, textoZona }) {
  const b = $('#chat-b'), c = $('#chat'), log = $('#chat-log'), f = $('#chat-f'), i = $('#chat-i'); let empezado = false;
  const di = (h, yo) => { const d = document.createElement('div'); d.className = 'ms' + (yo ? ' yo' : ''); if (yo) d.textContent = h; else d.innerHTML = h; log.appendChild(d); log.scrollTop = log.scrollHeight; };
  const contesta = t => { const e = document.createElement('div'); e.className = 'ms esc'; e.innerHTML = '<i></i><i></i><i></i>'; log.appendChild(e); log.scrollTop = log.scrollHeight; setTimeout(() => { e.remove(); di(responde(t, textoZona)); }, 650); };
  const manda = t => { t = t.trim(); if (!t) return; di(t, true); contesta(t); };
  const abre = o => { c.hidden = !o; b.setAttribute('aria-expanded', o); if (o && !empezado) { empezado = true; di('Hola. Soy el asistente de Mastika l\'Horta. Pregúntame por las cajas, los precios o si llegamos a tu casa.'); $('#chat-sug').innerHTML = SUG.map(s => `<button>${s}</button>`).join(''); } if (o && matchMedia('(pointer: fine)').matches) i.focus(); if (!o) b.focus(); };
  b.onclick = () => abre(c.hidden); $('#chat-x').onclick = () => abre(false); c.onkeydown = e => { if (e.key === 'Escape') abre(false); };
  $('#chat-sug').onclick = e => { if (e.target.tagName === 'BUTTON') manda(e.target.textContent); }; f.onsubmit = e => { e.preventDefault(); manda(i.value); i.value = ''; };
  log.onclick = e => { const x = e.target.closest('button'); if (!x) return; if (x.dataset.anade) anade(+x.dataset.anade); if (x.dataset.ir) { abre(false); document.querySelector(x.dataset.ir).scrollIntoView(); } };
}
