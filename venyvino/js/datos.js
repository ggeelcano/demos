// Vinos, etiquetas y precios de MUESTRA. Los sitios (D.O.) y uvas son reales; las botellas no existen.
export const DESCORCHE = 5;
export const VINOS = [
  { id: 'toro', nombre: 'Toro', tipo: 'tinto', uva: 'Tinta de Toro', crianza: 'Crianza', ano: 2022, grado: '14,5', precio: 13.5, forma: 'bordelesa', papel: '#f7f4ec', tinta: '#7d1128', cap: '#7d1128', sem: 11, sabe: 'Fruta negra madura, regaliz y un final largo.', frase: 'Con cecina y queso curado' },
  { id: 'ribera', nombre: 'Ribera del Duero', tipo: 'tinto', uva: 'Tempranillo', crianza: 'Crianza', ano: 2021, grado: '14', precio: 17.9, forma: 'bordelesa', papel: '#fbfaf7', tinta: '#22262b', cap: '#17181a', sem: 23, sabe: 'Mora, tostados y un punto de cacao.', frase: 'Con jamón ibérico' },
  { id: 'rioja', nombre: 'Rioja', tipo: 'tinto', uva: 'Tempranillo y graciano', crianza: 'Reserva', ano: 2018, grado: '13,5', precio: 19.5, forma: 'bordelesa', papel: '#f3ead6', tinta: '#5a2a16', cap: '#8a6a2c', sem: 37, sabe: 'Fruta roja, vainilla y cuero suave.', frase: 'Con la tabla de embutidos' },
  { id: 'bierzo', nombre: 'Bierzo', tipo: 'tinto', uva: 'Mencía', crianza: 'Joven', ano: 2024, grado: '13', precio: 12.8, forma: 'borgona', papel: '#f6f5f1', tinta: '#2f4a3a', cap: '#2f4a3a', sem: 41, sabe: 'Cereza fresca, violetas y mucha pizarra.', frase: 'Con pulpo' },
  { id: 'gredos', nombre: 'Sierra de Gredos', tipo: 'tinto', uva: 'Garnacha', crianza: 'Viñas viejas', ano: 2023, grado: '14', precio: 16.5, forma: 'borgona', papel: '#ffffff', tinta: '#b23a2a', cap: '#c9c4b8', sem: 59, sabe: 'Ligero de color, frambuesa y monte bajo.', frase: 'Con queso de cabra' },
  { id: 'jumilla', nombre: 'Jumilla', tipo: 'tinto', uva: 'Monastrell', crianza: 'Roble', ano: 2023, grado: '14,5', precio: 9.9, forma: 'bordelesa', papel: '#f4ede0', tinta: '#a2461c', cap: '#a2461c', sem: 67, sabe: 'Ciruela, especias y cuerpo de sol.', frase: 'Con lomo y chorizo' },
  { id: 'rueda', nombre: 'Rueda', tipo: 'blanco', uva: 'Verdejo', crianza: 'Sobre lías', ano: 2025, grado: '13', precio: 9.5, forma: 'bordelesa', papel: '#fdfdfb', tinta: '#4c6b2f', cap: '#d8d2bf', sem: 73, sabe: 'Hinojo, pomelo y un amargo final muy limpio.', frase: 'Con gildas' },
  { id: 'rias', nombre: 'Rías Baixas', tipo: 'blanco', uva: 'Albariño', crianza: 'Joven', ano: 2025, grado: '12,5', precio: 15.9, forma: 'borgona', papel: '#fbfcfd', tinta: '#1f4f6e', cap: '#1f4f6e', sem: 83, sabe: 'Melocotón, piel de limón y sal.', frase: 'Con ventresca' },
  { id: 'valdeorras', nombre: 'Valdeorras', tipo: 'blanco', uva: 'Godello', crianza: 'Fermentado en barrica', ano: 2024, grado: '13,5', precio: 17.5, forma: 'borgona', papel: '#f4f1e6', tinta: '#5b5438', cap: '#b9a24c', sem: 97, sabe: 'Manzana asada, mantequilla y buena acidez.', frase: 'Con quesos cremosos' },
  { id: 'navarra', nombre: 'Navarra', tipo: 'rosado', uva: 'Garnacha', crianza: 'De lágrima', ano: 2025, grado: '13', precio: 8.9, forma: 'borgona', papel: '#ffffff', tinta: '#b8395c', cap: '#e3a6ac', sem: 101, sabe: 'Fresa, granada y trago largo.', frase: 'Con ensaladilla' },
  { id: 'cava', nombre: 'Cava', tipo: 'espumoso', uva: 'Xarel·lo, macabeo y parellada', crianza: 'Brut nature, reserva', ano: 2022, grado: '12', precio: 14.9, forma: 'espumoso', papel: '#f8f6ef', tinta: '#2b2b2b', cap: '#c2a24e', sem: 113, sabe: 'Panadería, manzana verde y burbuja fina.', frase: 'Con todo lo que lleve sal' },
  { id: 'vermut', nombre: 'Vermut rojo', tipo: 'vermut', uva: 'Macerado en hierbas', crianza: 'De grifo, embotellado', ano: null, grado: '15', precio: 11.5, forma: 'bordelesa', papel: '#f2dfc0', tinta: '#7a1f1a', cap: '#7a1f1a', sem: 127, sabe: 'Canela, naranja amarga y ajenjo.', frase: 'Con una gilda, el domingo' },
];
export const OTROS = [
  { id: 'queso-azul', nombre: 'Queso azul de corteza natural', tipo: 'despensa', formato: 'Cuña de 250 g, al corte', precio: 8.9, foto: 'quesos', sabe: 'Lo cortamos en el momento y lo envasamos al vacío.' },
  { id: 'ventresca', nombre: 'Ventresca El Capricho, Santoña', tipo: 'despensa', formato: 'Lata', precio: 12.5, foto: 'conservas', sabe: 'Lomos enteros en aceite. Para abrir y poner en la mesa.' },
  { id: 'pimiento', nombre: 'Mermelada de pimiento rojo Lorusso', tipo: 'despensa', formato: 'Tarro de 305 g', precio: 6.9, foto: 'mermeladas', sabe: 'Dulce con un punto picante. Va con queso de cabra y con embutido.' },
  { id: 'regalo', nombre: 'Caja de regalo para una botella', tipo: 'regalo', formato: 'Caja rígida con viruta y tarjeta', precio: 4.5, foto: 'regalo', sabe: 'Eliges la botella y ponemos tu tarjeta.' },
];
export const TODO = [...VINOS, ...OTROS];
export const TIPOS = { tinto: 'Tintos', blanco: 'Blancos', rosado: 'Rosados', espumoso: 'Cava', vermut: 'Vermut', despensa: 'Queso y conservas', regalo: 'Para regalar' };
// Lo que sirven en la barra, sacado de su web y de las opiniones de sus clientes. El vino recomendado es de muestra.
export const PLATOS = [
  { id: 'gildas', nombre: 'Gildas', nota: 'Aceituna, anchoa y piparra', foto: 'gildas', vinos: ['rueda', 'vermut', 'cava'] },
  { id: 'quesos', nombre: 'Tabla de quesos', nota: 'Del mostrador', foto: 'quesos', vinos: ['toro', 'valdeorras', 'gredos'] },
  { id: 'embutidos', nombre: 'Tabla de embutidos', nota: 'Lomo, mortadela trufada', vinos: ['jumilla', 'rioja', 'navarra'] },
  { id: 'jamon', nombre: 'Jamón ibérico', nota: '', vinos: ['ribera', 'cava', 'rioja'] },
  { id: 'cecina', nombre: 'Cecina', nota: '', vinos: ['toro', 'rioja', 'jumilla'] },
  { id: 'ventresca', nombre: 'Ventresca con pimientos', nota: 'Pimiento asado y rúcula', foto: 'ensalada', vinos: ['rias', 'rueda', 'cava'] },
  { id: 'pulpo', nombre: 'Pulpo', nota: '', vinos: ['bierzo', 'rias', 'valdeorras'] },
  { id: 'ensaladilla', nombre: 'Ensaladilla rusa', nota: 'Entera o media', vinos: ['navarra', 'rueda', 'bierzo'] },
  { id: 'focaccia', nombre: 'Focaccia', nota: '', vinos: ['gredos', 'navarra', 'vermut'] },
];
export const euros = n => n.toFixed(2).replace('.', ',') + ' €';
// horario publicado en las fichas del local (domingo = 0)
export const HORARIO = { 0: ['12:00', '17:00'], 1: null, 2: ['12:00', '01:00'], 3: ['12:00', '01:00'], 4: ['12:00', '01:00'], 5: ['12:00', '01:30'], 6: ['12:00', '01:30'] };
