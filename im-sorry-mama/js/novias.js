import {$,P,tarj,plazo} from './comun.js';
$('.reja').innerHTML=P.filter(p=>p.f.includes('novias')).map(tarj).join('');const i=$('#boda');i.min=new Date().toISOString().slice(0,10);i.addEventListener('change',()=>{$('.fecha [role=status]').textContent=plazo(i.value)});$('.fecha form').addEventListener('submit',e=>e.preventDefault());
