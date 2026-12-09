// node _tools/empalmar.js <archivo> <marca-inicio> <marca-fin> <trozo>  → sustituye [inicio, fin) por el trozo
const fs = require('fs'); const [f, a, b, t] = process.argv.slice(2);
let s = fs.readFileSync(f, 'utf8'); const i = s.indexOf(a), j = s.indexOf(b, i + 1);
if (i < 0 || j < 0) { console.error('no encuentro las marcas', i, j); process.exit(1); }
s = s.slice(0, i) + fs.readFileSync(t, 'utf8') + s.slice(j); fs.writeFileSync(f, s); console.log('empalmado', f);
