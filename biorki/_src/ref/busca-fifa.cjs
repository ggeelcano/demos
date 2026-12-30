// Busca en las conversaciones de hoy el texto del correo propuesto para Crea tu carta fifa (solo lectura)
const fs = require('fs'), D = 'C:/Users/josug/.claude/projects/C--Users-josug/';
for (const f of ['3aca2101-30f1-4089-ae22-fd9f5f0d60f3', 'e28da3a1-fa41-458e-9518-3e1c0e8d2afd', 'f5cefa69-c5cd-4813-82a1-a571296b2874', 'a601c5b5-ebd4-4f9b-b362-93dccdec8518', '5870fd06-9d65-44cb-aea2-ca4956c996f0', '32ee2a96-616f-4692-bccf-16d15a2cf669']) {
  const l = fs.readFileSync(D + f + '.jsonl', 'utf8').split('\n').filter(Boolean); const out = [];
  for (const x of l) { let j; try { j = JSON.parse(x); } catch { continue; } const t = j.type, c = j.message?.content; if (t !== 'assistant' && t !== 'user') continue;
    const tx = typeof c === 'string' ? c : Array.isArray(c) ? c.filter(b => b.type === 'text').map(b => b.text).join('\n') : ''; if (!tx || tx.startsWith('<system')) continue;
    if (/carta ?fifa|crea tu carta/i.test(tx) || (t === 'user' && tx.length < 400)) out.push(`[${(j.timestamp || '').slice(11, 16)} ${t}] ${tx.slice(0, t === 'user' ? 300 : 2200)}`); }
  console.log('\n######## ' + f + ' (' + out.length + ')'); console.log(out.slice(-9).join('\n---\n'));
}
