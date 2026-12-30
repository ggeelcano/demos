// Foto del tensor de D'Shila: fondo del todo blanco y un poco más de aire por arriba para que salga el tapón entero
const fs = require('fs'); let s = fs.readFileSync('recortes.cjs', 'utf8'); const ed = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error('«' + a + '» sale ' + n); s = s.replace(a, () => b); };
ed('FONDO={24780:246}', 'FONDO={24780:244},ARRIBA={24780:.06}');
ed(' const bw=x1-x0+1,bh=y1-y0+1;', ' if(ARRIBA[p.id])y0=Math.max(0,y0-Math.round((y1-y0)*ARRIBA[p.id]));const bw=x1-x0+1,bh=y1-y0+1;');
fs.writeFileSync('recortes.cjs', s); console.log('parche 13 puesto');
