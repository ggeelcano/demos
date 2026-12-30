// Cambios de texto exactos en un archivo: node cambia.cjs <archivo> <json con [[antes, después], …]>
const fs = require('fs'), [f, j] = process.argv.slice(2);
let s = fs.readFileSync(f, 'utf8');
for (const [a, b] of JSON.parse(fs.readFileSync(j, 'utf8'))) { const n = s.split(a).length - 1; if (n !== 1) throw new Error(`«${a.slice(0, 80)}» sale ${n} veces en ${f}`); s = s.replace(a, () => b); }
fs.writeFileSync(f, s); console.log('cambiado', f);
