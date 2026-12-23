// Datos de la tienda: todo sacado de masdescuento.es. Los precios y los nombres de producto están en datos.js.
window.TIENDA = {
  nombre: 'Más Descuento', tel: '642 829 680', telHref: 'tel:+34642829680', mail: 'info@masdescuento.es',
  dir: 'Avenida Pío XII 113', ciudad: '45600 Talavera de la Reina (Toledo)',
  mapa: 'https://www.google.com/maps/dir/?api=1&destination=Avenida+Pio+XII+113,+45600+Talavera+de+la+Reina',
  facebook: 'https://www.facebook.com/masdescuentotalavera', instagram: 'https://www.instagram.com/masdescuento',
  horario: { lab: [['10:00', '14:30'], ['17:30', '22:00']], fin: [['10:30', '14:30'], ['18:00', '23:00']] }, // lab: de lunes a jueves. fin: viernes, sábado, domingo y festivos
  festivos: ['2026-12-25', '2027-01-01', '2027-01-06', '2027-03-26', '2027-05-01', '2027-10-12', '2027-11-01', '2027-12-06', '2027-12-08', '2027-12-25'],
  envio: 3.5, minutos: 30,
  // pasillos en el orden en que se recorre la tienda, con su nombre corto
  pasillos: [['frutas-verduras-y-ensaladas', 'Fruta y verdura'], ['carniceria', 'Carne'], ['pescados-y-mariscos', 'Pescado'], ['charcuteria-y-quesos', 'Embutido y queso'], ['leche-huevos-y-mantequilla', 'Leche y huevos'], ['yogures-y-postres', 'Yogures y postres'], ['panes-harinas-masas-y-hojaldres', 'Pan y harina'], ['bolleria-galletas-y-cereales', 'Galletas y bollos'], ['cafe-cacao-e-infusiones', 'Café y cacao'],
    ['azucar-edulcorantes-mermeladas-y-miel', 'Azúcar y mermelada'], ['arroz-pastas-y-legumbres', 'Arroz y pasta'], ['aceites-salsas-y-alinos', 'Aceite y salsas'], ['conservas', 'Conservas'], ['caldos-pures-y-sopas', 'Caldos y sopas'], ['sal-y-especias', 'Sal y especias'], ['pizzas-y-platos-preparados', 'Platos preparados'], ['congelados', 'Congelados'], ['patatas-fritas-frutos-secos-y-encurtidos', 'Patatas y picoteo'],
    ['dulces-chocolates-y-bombones', 'Chocolate y dulces'], ['bebidas', 'Bebidas'], ['productos-latinos', 'Productos latinos'], ['bebe', 'Bebé'], ['higiene', 'Higiene'], ['limpieza-y-hogar', 'Limpieza'], ['comida-para-mascotas', 'Mascotas'], ['telefonia', 'Tarjetas SIM'], ['otros', 'Otros']],
  menu: [['Bebidas', 'c=bebidas'], ['Embutido y queso', 'c=charcuteria-y-quesos'], ['Limpieza', 'c=limpieza-y-hogar'], ['Productos latinos', 'c=productos-latinos'], ['A 1 € o menos', 'f=euro'], ['Bebidas ya frías', 'f=fria'], ['Marca ifa', 'f=ifa']],
  // carro de la portada: lo voluminoso primero (va a la bandeja de abajo), después lo alto y lo ligero encima
  ejemplo: [18439, 18431, 20564, 18684, 20746, 18991, 20243, 20319, 20271, 20251, 18193, 18019, 19447, 20889, 19471, 18651, 17651, 21710],
  // mismo producto en marca ifa (o Molen, su cerveza): sirve para bajar la cuenta de cualquier carro
  ifa: { 20564: 18359, 20554: 18359, 20548: 18017, 20540: 17933, 20319: 18419, 20317: 18419, 20462: 18419, 20889: 18201, 20243: 18389, 19589: 18389, 21471: 18391, 20251: 18309, 20247: 18309, 20249: 18307, 20271: 18233, 20263: 18233, 21710: 17757, 20321: 18417, 20065: 17839, 19471: 18447, 19475: 18447, 19525: 18447, 19595: 18447, 19733: 18447, 20093: 17953 },
  euro: [20746, 19471, 18784, 18093, 20912, 18902, 20195, 17699, 17771, 18999, 18337, 18447],
  hechas: [
    { t: 'Los desayunos de la semana', items: [[18991, 2], [17839, 1], [18193, 1], [18453, 1], [18019, 1], [20101, 1], [19977, 1]] },
    { t: 'Macarrones para toda la casa', items: [[18309, 2], [18233, 1], [20103, 1], [20456, 1], [17677, 1], [18103, 1]] },
    { t: 'Noche de arepas', items: [[20478, 1], [18818, 1], [18752, 1], [21625, 1], [20408, 4], [20941, 1]] },
    { t: 'La casa limpia', items: [[18431, 1], [17905, 1], [20356, 1], [18065, 1], [18077, 1], [18153, 1], [20782, 1]] },
  ],
  latinos: [20478, 18814, 20814, 18818, 21625, 20408, 20941, 20810, 18774, 19669, 20396, 21160],
  frias: [20564, 19471, 19281, 18447, 20570, 20546, 19733, 17681, 19407, 19937, 20053, 18513],
  servicios: ['Recargas de móviles nacionales e internacionales y tarjetas SIM prepago de Movistar, Vodafone, Orange, Simyo, Lebara, Lycamobile y Más Móvil.', 'Punto oficial de DIGI: telefonía móvil, fibra, TV y teléfono fijo.', 'Envíos de dinero nacionales e internacionales con Europhil.'],
  legal: [['Aviso legal', 'https://masdescuento.es/aviso-legal/'], ['Política de privacidad', 'https://masdescuento.es/politica-de-privacidad/']],
};
