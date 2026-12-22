/* Lo que comparten todas las páginas: un solo horario para toda la web, el aviso de abierto o cerrado,
   los números de la revista y el descuento del mes. */
(() => {
  // Horario de la consulta. Se cambia aquí y cambia en toda la web (cabecera, citas y contacto).
  const HORARIO = {
    1: [['9:00', '14:30'], ['16:00', '19:00']],
    2: [['11:00', '14:30'], ['16:00', '19:00']],
    3: [['9:00', '13:30']],
    4: [['9:00', '14:30'], ['16:00', '19:00']],
    5: [['9:00', '13:30']],
  };
  const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const FIJOS = ['1-1', '1-6', '5-1', '6-9', '8-15', '10-12', '11-1', '12-8', '12-25'];
  const min = h => { const [a, b] = h.split(':').map(Number); return a * 60 + b; };

  // la hora de Murcia, se mire la web desde donde se mire
  const ahora = () => {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Madrid', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date()).map(x => [x.type, +x.value]));
    return new Date(p.year, p.month - 1, p.day, p.hour, p.minute);
  };
  const pascua = a => {
    const c = Math.floor(a / 100), n = a % 19, k = Math.floor((c - 17) / 25);
    let i = (c - Math.floor(c / 4) - Math.floor((c - k) / 3) + 19 * n + 15) % 30;
    i -= Math.floor(i / 28) * (1 - Math.floor(i / 28) * Math.floor(29 / (i + 1)) * Math.floor((21 - n) / 11));
    const j = (a + Math.floor(a / 4) + i + 2 - c + Math.floor(c / 4)) % 7, l = i - j, m = 3 + Math.floor((l + 40) / 44);
    return new Date(a, m - 1, l + 28 - 31 * Math.floor(m / 4));
  };
  const festivo = d => {
    if (FIJOS.includes(`${d.getMonth() + 1}-${d.getDate()}`)) return true;
    const p = pascua(d.getFullYear()), dif = Math.round((d - p) / 864e5);
    return dif === -3 || dif === -2;                        // Jueves y Viernes Santo
  };
  const tramos = d => festivo(d) ? [] : HORARIO[d.getDay()] || [];
  const masDias = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

  function estado() {
    const t = ahora(), m = t.getHours() * 60 + t.getMinutes();
    for (const [a, b] of tramos(t)) {
      if (m >= min(a) && m < min(b)) return { abierto: true, txt: `Consulta abierta ahora, hasta las ${b}`, corto: `Abierto hasta las ${b}` };
      if (m < min(a)) return { abierto: false, txt: `Consulta cerrada ahora. Abre hoy a las ${a}`, corto: `Cerrado. Abre hoy a las ${a}` };
    }
    for (let n = 1; n < 15; n++) {
      const d = masDias(t, n), tr = tramos(d);
      const cuando = `Abre ${n === 1 ? 'mañana' : 'el ' + DIAS[d.getDay()]} a las ${tr[0]?.[0]}`;
      if (tr.length) return { abierto: false, txt: `Consulta cerrada ahora. ${cuando}`, corto: `Cerrado. ${cuando}` };
    }
    return { abierto: false, txt: '', corto: '' };
  }

  // Los números de la revista: título, mes y qué hay en cada página
  const REVISTAS = [
    { n: 4, mes: 'Diciembre de 2026', t: 'Navidad saludable y equilibrio', pdf: '2026/12/Revista-Diciembre-2026-Tu-Salud-Integral.pdf', p: ['Portada', 'La Navidad no tiene que ser perfecta para ser saludable', '¿Qué le ocurre a tu cuerpo durante las fiestas?', 'Hábitos que te ayudan a mantener el equilibrio', 'Alimentación consciente en Navidad', 'Respiración consciente para encontrar tu equilibrio', 'Energía y vitalidad para disfrutar de cada momento', 'Suplementos para estas fiestas', '7 reglas para disfrutar de una Navidad en equilibrio', 'Terapia del mes: Mora Nova', 'Mentoría Equilibrio Integral', 'Gracias por acompañarme esta Navidad'] },
    { n: 3, mes: 'Noviembre de 2026', t: 'Estrés, cortisol y sistema nervioso', pdf: '2026/12/Revista-Tu-Salud-Integral-Noviembre-2026.pdf', p: ['Portada', 'No siempre podemos eliminar el estrés, pero podemos aprender a regularlo', '¿Qué le ocurre a tu cuerpo cuando vives bajo estrés?', '¿Vive tu organismo en modo alerta?', 'Alimenta también tu sistema nervioso', 'Tu respiración puede convertirse en una señal de calma', 'No todo cansancio se soluciona haciendo más', 'Suplemento del mes: Ergystress', '7 hábitos para regular tu sistema nervioso', 'Terapia del mes: NESA Xsignal', 'Equilibrio Integral, profesionales y clínicas', '¿Cuánto tiempo hace que no te permites parar?'] },
    { n: 2, mes: 'Octubre de 2026', t: 'Sistema inmunitario', pdf: '2026/12/Revista-Tu-Salud-Integral-Octubre-2026-1.pdf', p: ['Portada', 'Cuidar tus defensas empieza mucho antes de enfermar', 'La alimentación como base de una vida saludable', 'Factores que pueden condicionar tus defensas', 'Alimentación para un sistema inmunitario fuerte', 'Respiración consciente', 'Cuatro pilares que tu organismo necesita cada día', 'Apoyo nutricional en otoño', '7 hábitos para preparar tu organismo para el otoño-invierno', 'Terapia del mes: par biomagnético', 'Cuidarte es un proceso, no una intervención aislada', 'Este otoño, empieza por cuidar el terreno'] },
    { n: 1, mes: 'Septiembre de 2026', t: 'Inflamación crónica silenciosa', pdf: '2026/12/Revista-Tu-Salud-Integral_Septiembre-2026-1.pdf', p: ['Portada', 'Editorial: bienvenido a un nuevo comienzo', 'Inflamación silenciosa', '¿Cómo reconocer la inflamación silenciosa?', 'Alimentación antiinflamatoria', 'Respiración consciente', 'Recupera tu energía después del verano', 'Estrategias para controlar el estrés en la vuelta a la rutina', 'Suplemento recomendado del mes: Ergymag', 'Neuromodulación no invasiva NESA', 'Mentoría Equilibrio Integral', 'Gracias por acompañarnos este mes'] },
  ];
  const pag = (n, p, tam = '') => `img/revista/${n}-${String(p).padStart(2, '0')}${tam}.webp`;

  // El descuento que anuncia la revista de diciembre (página 8), aplicado de verdad en la tienda hasta fin de mes
  const OFERTA = { ids: ['ergylase-plus', 'ergyprotect-conf'], pct: 15, fin: new Date(2027, 0, 1) };
  const enOferta = ahora() < OFERTA.fin;
  if (enOferta) for (const p of window.PRODUCTOS || []) if (OFERTA.ids.includes(p.s)) { p.dest = 1; p.r = p.p; p.p = Math.round(p.p * (100 - OFERTA.pct) + 1e-6) / 100; }

  const LECTURA = { digestion: [4, 3], estres: [3, 4], vitalidad: [3, 7], inmunidad: [2, 4], articulaciones: [1, 5], circulacion: [2, 7], intelectual: [3, 5], detox: [2, 3] };

  window.CASA = {
    LECTURA, HORARIO, DIAS, MESES, REVISTAS, OFERTA, enOferta, ahora, tramos, masDias, min, pag, estado,
    WA: '34649916302',
    wa: txt => `https://wa.me/34649916302?text=${encodeURIComponent(txt)}`,
  };

  // aviso de la barra de arriba (el hueco lo pinta el motor en la cabecera)
  document.addEventListener('DOMContentLoaded', () => {
    // en la tienda y en cada ficha, el artículo de la revista que habla de lo mismo
    const donde = document.body.dataset.pag, q = new URLSearchParams(location.search);
    const prod = donde === 'producto' && (window.PRODUCTOS.find(p => p.s === q.get('p')) || window.PRODUCTOS[0]);
    const cat = donde === 'tienda' ? q.get('c') : prod ? prod.c.find(c => LECTURA[c]) : '';
    if (LECTURA[cat]) {
      const [n, p] = LECTURA[cat], r = REVISTAS.find(x => x.n === n);
      document.querySelector(prod ? '.f-info' : '.cat-cab').insertAdjacentHTML('beforeend', `<a class="lee" href="revista.html?n=${n}&p=${p}"><img src="${pag(n, p, '-m')}" alt="" width="170" height="255"><span>En la revista de ${r.mes.split(' ')[0].toLowerCase()} escribo sobre esto:<b>${r.p[p - 1]}</b><u>Leer el artículo</u></span></a>`);
    }
    const e = estado();
    document.querySelectorAll('[data-abierto]').forEach(x => { x.innerHTML = `<i class="a-l">${e.txt}</i><i class="a-c">${e.corto}</i>`; });
    const hoy = ahora().getDay();
    document.querySelectorAll('[data-horario]').forEach(t => {
      t.innerHTML = [1, 2, 3, 4, 5, 6, 0].map(d => `<tr${d === hoy ? ' class="hoy"' : ''}><th scope="row">${DIAS[d][0].toUpperCase() + DIAS[d].slice(1)}</th><td>${(HORARIO[d] || []).map(([a, b]) => `<span>${a} a ${b}</span>`).join('') || 'Cerrado'}</td></tr>`).join('');
    });
  });
})();
