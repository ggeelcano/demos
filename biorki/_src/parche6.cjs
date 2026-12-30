const fs=require('fs');let c=fs.readFileSync('recortes.cjs','utf8');const cambia=(a,b)=>{if(c.split(a).length!==2)throw new Error('no único: '+a.slice(0,50));c=c.replace(a,()=>b)};
cambia("25778:.909};","25778:.909,27467:.789,27477:.904};\n// fotos con el fondo gris ya pegado de origen: FUERZA busca la sombra aunque fuera haya blanco; FONDO es el gris que pasa a blanco. NO: envases blancos a los que se les iría el contorno (2, ningún lado; 1, solo el izquierdo)\nconst FUERZA=new Set([10965,27477]),FONDO={24780:236},NO={27424:2,24459:2,20869:2,19465:2,25946:2,23718:2,22113:1,27993:1,29742:1};");
cambia("const base=Math.min(255,Math.max(min-1,232))","const base=FONDO[p.id]||Math.min(255,Math.max(min-1,232))");
cambia("for(const der of [0,1]){const xb","for(const der of [0,1]){if(NO[p.id]>1-der)continue;const xb");
cambia("(borde||(L[f]","(borde||FUERZA.has(p.id)||(L[f]");
fs.writeFileSync('recortes.cjs',c);console.log('bien');
