/* Interfaz del Daily Flash. Cálculos: flash.js · Servidor: api.js · Reglas: config.js */
{
const $=i=>document.getElementById(i),{MESES,CAMPOS,KEYS,mesId,diasMes}=DF;
const e=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const S={db:{},pp:{},cod:{},H:FLASH_CONFIG.habitaciones,fecha:null,per:0,dr:{},rep:{},ppd:{},listo:0};
let base=null,dl=null,ocupado=false;
const ymd=()=>S.fecha.split('-').map(Number);
const N=(n,d=0)=>n==null||!isFinite(n)?'–':n.toLocaleString('es-MX',{minimumFractionDigits:d,maximumFractionDigits:d});
const PC=n=>n==null?'–':(n*100).toLocaleString('es-MX',{minimumFractionDigits:1,maximumFractionDigits:1})+'%';
const largo=s=>{const[y,m,d]=s.split('-').map(Number);return d+' de '+MESES[m-1].toLowerCase()+' de '+y};
const corto=s=>{const[,m,d]=s.split('-').map(Number);return d+' '+MESES[m-1].slice(0,3).toLowerCase()};
const hoy=()=>{const d=new Date;return DF.iso([d.getFullYear(),d.getMonth()+1,d.getDate()])};
const guardado=s=>{const[y,m,d]=s.split('-').map(Number);return DF.dia(S.db,y,m,d)};
const valor=s=>({...(guardado(s)||{}),...(S.dr[s]||{})});
const di=(t,mal)=>{$('msg').textContent=t;$('msg').hidden=!t;$('msg').classList.toggle('bad',!!mal)};
const vista=()=>{const h=location.hash.slice(1);return['flash','captura','historico','presupuesto'].includes(h)?h:'flash'};
const poner=(k,v)=>{(S.dr[S.fecha]??={})[k]=v};

/* ---------- cabecera ---------- */
function cabeza(F){
 const[y,m,d]=ymd(),sem=new Date(y,m-1,d).toLocaleDateString('es-MX',{weekday:'long'});
 $('tit').textContent=sem[0].toUpperCase()+sem.slice(1)+' '+largo(S.fecha);$('fecha').value=S.fecha;
 $('kp').innerHTML=[[PC(F.R.ocu[0]),'Ocupación'],[F.R.tar[0]==null?'–':'$'+N(F.R.tar[0]),'Tarifa promedio'],['$'+N(F.R.tot[0]),'Ingreso del día'],['$'+N(F.R.tot[1]),'Ingreso del mes']].map(k=>`<div><b>${k[0]}</b><span>${k[1]}</span></div>`).join('');
 let h='';for(let i=1;i<=diasMes(y,m);i++){const r=(DF.dia(S.db,y,m,i)?.pag||0)/S.H,a=(DF.dia(S.db,y-1,m,i)?.pag||0)/S.H;
  h+=`<button data-d="${mesId(y,m)}-${DF.p2(i)}" class="${i===d?'on':''} ${i%5===0&&Math.abs(i-d)>1?'lab':''}" aria-label="${i}: ${PC(r)}" title="${i}: ${PC(r)} · año anterior ${PC(a)}"><i style="height:${r*82}%"></i>${a?`<u style="bottom:calc(20px + ${a*82}%)"></u>`:''}<em>${i}</em></button>`}
 $('bars').innerHTML=h;
}
/* ---------- flash ---------- */
const FILAS=[['Estadístico'],['pag','Hab. pagando',0],['ocu','% Ocupación','%'],['tar','Tarifa promedio',0],['efe','Tarifa efectiva',0],['ing','Ingreso hotel ($)',0],['Eventos'],['pax','PAX',0],['con','Consumo promedio',0],['evi','Ingreso ($)',0],['Resumen de ingresos'],['ing','Habitaciones hotel',0],['evi','Eventos',0],['otr','Otros ingresos',0],['tot','Total',0,1]];
const CHI=[['Huéspedes',[['hue','Huéspedes'],['hpr','Huéspedes promedio',2],['lle','Llegadas'],['est','Estancia promedio',2]]],['Estatus de habitaciones',[['pag','Habitaciones pagando'],['usos','Usos casa'],['cort','Cortesías'],['ooo','Fuera de servicio'],['vac','Vacías'],['sum','Total']]],['No shows y caminados',[['nsc','No shows cobrados'],['nsn','No shows no cobrados'],['cam','Caminados']]],['Grupos y origen',[['gru','Habitaciones grupos'],['nac','Nacional'],['ext','Extranjero']]]];
const celdas=(F,k,i)=>{const r=F.R[k][i],p=F.P[k]?.[i]??null,a=F.A[k][i];return[r,p,r==null||p==null?null:r-p,a,r==null||a==null?null:r-a]};
function pintaFlash(F){
 const[y]=ymd(),x=guardado(S.fecha),fm=(v,t)=>t==='%'?PC(v):N(v);
 $('falta').hidden=x?.pag!=null;$('falta').textContent='Este día no está capturado; la columna Hoy sale en cero y los acumulados llegan al último día guardado.';
 $('tf').className='p'+S.per;document.querySelectorAll('[data-p]').forEach(b=>b.classList.toggle('on',+b.dataset.p===S.per));
 $('tf').innerHTML='<thead><tr class="g"><th class="name"></th>'+['Hoy','Mes a la fecha','Año a la fecha'].map((t,i)=>`<th colspan="5" class="c${i}">${t}</th>`).join('')+'</tr><tr><th class="name">Concepto</th>'+[0,1,2].map(i=>['Real','Ppto.','Var.',y-1,'Var.'].map(t=>`<th class="c${i}">${t}</th>`).join('')).join('')+'</tr></thead><tbody>'+
 FILAS.map(f=>f.length===1?`<tr class="sec"><td class="name">${f[0]}</td>${[0,1,2].map(i=>`<td colspan="5" class="c${i}"></td>`).join('')}</tr>`:`<tr class="${f[3]?'tot':''}"><td class="name">${f[1]}</td>`+[0,1,2].map(i=>celdas(F,f[0],i).map((v,j)=>`<td class="c${i} ${'r a v a v'.split(' ')[j]} ${j%2===0&&j&&v<0?'neg':''}">${fm(v,f[2])}</td>`).join('')).join('')+'</tr>').join('')+'</tbody>';
 const q=[x?.p1,x?.p2,x?.p3].map(v=>v??0);
 $('est').innerHTML=CHI.map(([t,r])=>`<div><table><thead><tr><th>${t}</th><th>Hoy</th><th>Mes</th><th>Año</th></tr></thead><tbody>${r.map(([k,n,d])=>`<tr><td>${n}</td>${[0,1,2].map(i=>`<td>${N(F.R[k][i],d||0)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`).join('')+
 `<div><table><thead><tr><th>Pronóstico</th><th>Hoy</th><th>Mañana</th><th>P. mañana</th></tr></thead><tbody><tr><td>Hab. ocupadas</td>${q.map(v=>`<td>${N(v)}</td>`).join('')}</tr><tr><td>% Ocupación</td>${q.map(v=>`<td>${PC(v/S.H)}</td>`).join('')}</tr></tbody></table></div>`;
 const t=(h,c,r)=>r?.length?`<h3 style="margin-top:24px">${h}</h3><div class="scroll"><table><thead><tr>${c.map(a=>`<th style="text-align:left">${a[1]}</th>`).join('')}</tr></thead><tbody>${r.map(o=>`<tr>${c.map(a=>`<td style="text-align:left">${e(o[a[0]])}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`:'';
 $('adi').innerHTML=t('Cortesías y usos casa',DET.hab,x?.hab)+t('Eventos del día',DET.eve,x?.eve)+(x?.obs?`<h3 style="margin-top:24px">Observaciones</h3><p style="white-space:pre-wrap">${e(x.obs)}</p>`:'');
}
/* ---------- captura ---------- */
const DET={hab:[['no','N° hab.'],['uc','UC/C'],['nom','Nombre'],['emp','Empresa'],['aut','Autoriza']],eve:[['no','No.'],['tipo','Tipo de evento'],['sal','Salón'],['pax','PAX'],['cli','Cliente | Compañía']]};
const aNum=t=>{t=String(t).replace(/[$,\s]/g,'');return t===''?null:isFinite(+t)?+t:NaN};
const plata=c=>c.$?2:0,ver=(c,v)=>v==null?'':N(v,plata(c)||(Number.isInteger(v)?0:2));
function pintaCaptura(){
 const x=valor(S.fecha),g=[...new Set(CAMPOS.map(c=>c.g))];$('ct').textContent='Captura del '+largo(S.fecha);
 $('form').innerHTML=g.map(t=>`<div><h3>${t}</h3>${CAMPOS.filter(c=>c.g===t).map(c=>`<div class="f" data-f="${c.k}"><label for="c-${c.k}">${c.n}<small>${c.src}</small></label><input id="c-${c.k}" data-k="${c.k}" inputmode="decimal" autocomplete="off" value="${ver(c,x[c.k])}"></div>`).join('')}</div>`).join('');
 detalle('hab');detalle('eve');$('obs').value=x.obs||'';vivo();
}
function detalle(t){const r=valor(S.fecha)[t]||[];$('d-'+t).innerHTML=r.length?`<thead><tr>${DET[t].map(c=>`<th>${c[1]}</th>`).join('')}<th></th></tr></thead><tbody>${r.map((o,i)=>`<tr>${DET[t].map(c=>`<td>${c[0]==='uc'?`<select data-t="${t}" data-i="${i}" data-c="uc" aria-label="UC/C">${['C','UC'].map(v=>`<option ${o.uc===v?'selected':''}>${v}</option>`).join('')}</select>`:`<input data-t="${t}" data-i="${i}" data-c="${c[0]}" aria-label="${c[1]}" value="${e(o[c[0]])}">`}</td>`).join('')}<td><button class="b" data-del="${t}" data-i="${i}">Quitar</button></td></tr>`).join('')}</tbody>`:''}
function vivo(){
 {const o=guardado(S.fecha)?.fa;$('orig').hidden=!o;$('orig').innerHTML=o?`Reporte guardado: <a href="/api/dia/${S.fecha}/fa" download>${e(o)}</a>`:''}
 const s=S.fecha,x=valor(s),g=guardado(s)||{},n=k=>+x[k]||0,v=S.H-n('pag')-n('cort')-n('usos')-n('ooo');
 for(const c of CAMPOS){const f=document.querySelector(`[data-f=${c.k}]`);if(!f)continue;const ch=(x[c.k]??null)!==(g[c.k]??null);f.classList.toggle('ch',ch);f.querySelector('small').textContent=c.src+(ch&&g[c.k]!=null?' · guardado: '+ver(c,g[c.k]):'')}
 $('cua').innerHTML=x.pag==null?'':[['pag','Pagando','#1d2bd8'],['cort','Cortesías','#a8480b'],['usos','Usos casa','#6d28a8'],['ooo','Fuera de servicio','#55586a']].filter(c=>n(c[0])).map(c=>`<i title="${c[1]} ${n(c[0])}" style="width:${n(c[0])/S.H*100}%;background:${c[2]}">${n(c[0])/S.H>.12?c[1]+' ':''}${n(c[0])}</i>`).join('');
 $('cuat').textContent=x.pag==null?'Sin datos de habitaciones todavía.':`${N(n('pag'))} pagando + ${n('cort')} cortesías + ${n('usos')} usos casa + ${n('ooo')} fuera de servicio + ${v} vacías = ${S.H}`;
 const a=DF.alertas(x,S.H),rp=S.rep[s];if(rp?.vacias!=null&&rp.vacias!==v)a.push(`HotelKey reporta ${rp.vacias} vacías y aquí salen ${v}.`);
 $('ale').innerHTML=a.length?`<div class="aviso bad"><ul>${a.map(t=>`<li>${e(t)}</li>`).join('')}</ul></div>`:'';
 const fal=CAMPOS.filter(c=>x[c.k]==null).map(c=>c.n.toLowerCase());
 $('est2').textContent=(S.dr[s]?'Cambios sin guardar. ':'')+(fal.length?(fal.length>6?`Faltan ${fal.length} datos.`:'Falta: '+fal.join(', ')+'.'):'Los 19 datos están completos.');
 const nn=rp?.faltan?.length;$('guarda').disabled=ocupado||!S.dr[s]||!!nn;$('desc').disabled=!S.dr[s];
 $('cods').innerHTML=nn?`<div class="aviso" style="margin:12px 0"><b>Códigos sin categoría</b><p class="sm">Elige dónde va cada uno; la página lo recordará.</p>${rp.faltan.map(c=>`<div class="row" style="margin-top:8px"><span>${e(c.cod)} ${e(c.nom)}, $${N(c.neto,2)}</span><select data-cod="${e(c.cod)}" aria-label="Categoría de ${e(c.cod)}"><option value="">Categoría…</option><option value="hotel">Ingreso hotel (ROOM_RENT)</option><option value="eventos">Eventos (ME)</option><option value="otros">Otros (SUNDRY, LAU, OUTLET)</option><option value="no">No se captura</option></select></div>`).join('')}</div>`:'';
 const u=!S.dr[s]&&pend(g.sug);$('sug').innerHTML=u?`<div class="aviso row sp" style="margin:12px 0"><span>Corrección pendiente: ${Object.keys(u).map(k=>{const c=CAMPOS.find(c=>c.k===k);return c?`${c.n.toLowerCase()} de ${ver(c,g[k])} a ${ver(c,u[k])}`:''}).join('; ')}.</span><button class="b" id="apl">Aplicar corrección</button></div>`:'';
 const L=Object.keys(S.dr).sort();$('lote').innerHTML=L.length>1?`<span class="sm">Sin guardar:</span>${L.map(q=>`<button class="b" data-d="${q}" ${q===s?'aria-current="true" style="border-color:var(--blue);border-width:2px"':''}>${corto(q)}</button>`).join('')}<button class="b p" id="todos" ${ocupado?'disabled':''}>Guardar los ${L.length} días</button>`:'';
}
function ingresos(s){const r=S.rep[s],c=DF.clasifica(r.cargos,r.cuartos,S.cod);r.faltan=c.faltan;Object.assign(S.dr[s]??={},{ing:c.ing,evi:c.evi,otr:c.otr})}
function origen(s){const x=valor(s);if(x.pag!=null&&x.ext!=null)(S.dr[s]??={}).nac=x.pag-x.ext}
function limpia(s){const g=guardado(s)||{},r=S.dr[s];if(!r)return;for(const k in r)if(!S.rep[s]&&KEYS.includes(k)&&(r[k]??null)===(g[k]??null))delete r[k];if(!Object.keys(r).length)delete S.dr[s]}
const LIB={xlsx:'xlsxlib.js',pdf:'pdflib.js',tab:'pdftabla.js'},lib={};
const carga=n=>lib[n]??=new Promise((ok,no)=>{const s=document.createElement('script');s.src=LIB[n];s.onload=ok;s.onerror=()=>{delete lib[n];no(Error('No se pudo cargar una librería; revisa la conexión.'))};document.head.append(s)});
async function lee(files){
 di('Leyendo reportes…');const ok=[],mal=[],fc=[];
 try{await carga('xlsx')}catch(x){return di(x.message,1)}
 for(const f of files)try{
  const w=XLSX.read(await f.arrayBuffer(),{type:'array'});let r=null;
  for(const n of w.SheetNames){const q=XLSX.utils.sheet_to_json(w.Sheets[n],{header:1,raw:true,blankrows:true});if(r=DF.leeFinalAudit(q)||DF.leeForecast(q))break}
  if(!r)throw Error('no reconocí el formato; captura esos datos a mano.');
  if(r.filas){fc.push([f.name,r]);continue}
  r.archivo=f;S.rep[r.fecha]=r;Object.assign(S.dr[r.fecha]??={},r.datos);ingresos(r.fecha);origen(r.fecha);ok.push(r.fecha);
 }catch(x){mal.push(f.name+': '+x.message)}
 if(ok.length)S.fecha=ok.sort()[0];
 for(const[n,r]of fc){const o=DF.deForecast(r,S.fecha);if(Object.keys(o).length){Object.assign(S.dr[S.fecha]??={},o);ok.push('f')}else mal.push(n+': no trae el '+largo(S.fecha)+'.')}
 pinta();const t=ok.filter(q=>q!=='f');
 di([t.length?'Final Audit leído: '+t.map(corto).join(', ')+'.':'',ok.includes('f')?'Pronóstico y grupos aplicados al '+corto(S.fecha)+'; compáralos con el reporte.':'',...mal].filter(Boolean).join(' '),mal.length);
}
const pend=u=>u&&Object.keys(u).some(k=>u[k]!=null)?Object.fromEntries(Object.entries(u).filter(q=>q[1]!=null)):null;
function resto(s){const u=pend(guardado(s)?.sug),r=S.dr[s];if(!u)return null;const o={};let n=0;for(const k in u){if(k in r)o[k]=null;else{o[k]=u[k];n++}}return n?o:null}
async function guarda(L){
 if(!base)return di('Sin conexión con la base de datos; tus cambios siguen aquí.',1);
 ocupado=true;vivo();let n=0;
 for(const s of L){if(S.rep[s]?.faltan?.length){di('El '+corto(s)+' tiene códigos sin categoría.',1);S.fecha=s;break}
  try{const[y,m,d]=s.split('-').map(Number),ref=base.doc('dias/'+mesId(y,m)),b={dias:{[d]:{...S.dr[s],sug:resto(s),act:new Date().toISOString()}}},q=await ref.get();
   if(q.exists)await ref.update(b);else if(q.metadata?.fromCache)throw{code:'unavailable'};else await ref.set(b);
   const arch=S.rep[s]?.archivo;if(arch)await FlashAPI.reporte(s,arch);const o=S.db[mesId(y,m)]||{dias:{}};S.db[mesId(y,m)]={dias:{...o.dias,[d]:{...(o.dias[d]||{}),...b.dias[d],...(arch?{fa:arch.name}:{})}}};delete S.dr[s];delete S.rep[s];n++;
  }catch(x){di('No se guardó el '+corto(s)+(x.code==='invalid_argument'?': '+x.message:'. Intenta de nuevo; tus cambios siguen aquí.'),1);S.fecha=s;break}}
 ocupado=false;if(n===L.length)di(n===1?'Guardado: '+largo(L[0])+'.':n+' días guardados.');pinta();
}
/* ---------- histórico ---------- */
const anios=()=>[...new Set([...Object.keys(S.db).map(k=>+k.slice(0,4)),...Object.keys(S.pp).map(Number),+hoy().slice(0,4)])].sort((a,b)=>b-a);
function pintaHist(){
 const[y,m]=[+$('hy').value,+$('hm').value],D=S.db[mesId(y,m)]?.dias||{},M=Math.max(diasMes(y,m),...Object.keys(D).map(Number)),ds=[...Array(M)].map((_,i)=>i+1);
 $('th').innerHTML='<thead><tr><th class="name">Concepto</th><th>Total</th>'+ds.map(d=>`<th><button class="b" style="padding:4px 8px;min-width:44px" ${d>diasMes(y,m)?'disabled':`data-d="${mesId(y,m)}-${DF.p2(d)}" data-ir="1"`}>${d}</button></th>`).join('')+'</tr></thead><tbody>'+CAMPOS.map(c=>`<tr><td class="name">${c.n}</td><td><b>${N(DF.suma(S.db,y,m,c.k),plata(c))}</b></td>${ds.map(d=>`<td>${D[d]?.[c.k]==null?'':N(D[d][c.k],plata(c))}</td>`).join('')}</tr>`).join('')+'</tbody>';
 const L=[];let ini=null,fin=null;const cierra=()=>{if(ini)L.push([ini,ini===fin?'Sin capturar.':'Sin capturar hasta el '+corto(fin)+'.']);ini=null};
 const a=hoy(),tope=y<+a.slice(0,4)?y+'-12-31':DF.suma1(a,-1);
 for(let s=y+'-01-01';s<=tope;s=DF.suma1(s,1)){const x=guardado(s);if(x?.pag==null){ini??=s;fin=s;continue}cierra();DF.alertas(x,S.H).forEach(t=>L.push([s,t]));if(pend(x.sug))L.push([s,'Tiene una corrección pendiente de aplicar.'])}cierra();
 const f=S.db[y+'-02']?.dias?.[29];if(f&&diasMes(y,2)<29)L.push([null,`29 de febrero no existe en ${y}, pero el Excel trae ahí $${N(f.evi||0,2)} de eventos y $${N(f.otr||0,2)} de otros ingresos que sí suman al acumulado.`]);
 $('rev').innerHTML=L.length?`<table><tbody>${L.map(([s,t])=>`<tr><td style="width:90px">${s?`<button class="b" data-d="${s}" data-ir="1">${corto(s)}</button>`:'29 feb'}</td><td style="text-align:left;white-space:normal">${e(t)}</td></tr>`).join('')}</tbody></table>`:'<p>Nada por revisar en este año.</p>';
}
/* ---------- presupuesto ---------- */
const PC5=[['pag','Hab. pagando'],['ing','Ingreso hotel ($)'],['evi','Eventos ingreso ($)'],['pax','Eventos PAX'],['otr','Otros ingresos ($)']];
const ppDe=y=>S.ppd[y]||S.pp[y]||{};
function pintaPp(){const y=+$('py').value,p=ppDe(y);
 $('tp').innerHTML='<thead><tr><th>Mes</th>'+PC5.map(c=>`<th style="text-align:right">${c[1]}</th>`).join('')+'</tr></thead><tbody>'+MESES.map((m,i)=>`<tr><td class="name">${m}</td>${PC5.map(c=>`<td><input style="text-align:right" inputmode="decimal" data-pp="${c[0]}" data-i="${i}" aria-label="${c[1]} ${m}" value="${p[c[0]]?.[i]==null?'':N(p[c[0]][i],Number.isInteger(p[c[0]][i])?0:2)}"></td>`).join('')}</tr>`).join('')+'<tr id="ppt"></tr></tbody>';totPp()}
function totPp(){const y=+$('py').value,p=ppDe(y);$('ppt').innerHTML='<td class="name"><b>Total</b></td>'+PC5.map(c=>`<td><b>${N((p[c[0]]||[]).reduce((a,b)=>a+(+b||0),0))}</b></td>`).join('');$('pg').disabled=!S.ppd[y];$('pcop').disabled=!S.pp[y-1]}
/* ---------- descargas ---------- */
async function baja(f){if(!dl)return di('La descarga no está disponible.',1);
 try{di('Preparando archivo…');const[nom,data]=await f();await dl.save({filename:nom,data});di('')}catch(x){di(x.code==='declined'?'':'No se pudo descargar. '+(x.code?'':x.message),x.code!=='declined')}}
const flash=()=>{const[y,m,d]=ymd();return DF.flash(S.db,S.pp[y],y,m,d,S.H)};
async function aPDF(){
 await carga('pdf');await carga('tab');const F=flash(),[y]=ymd(),x=guardado(S.fecha)||{},D=new jspdf.jsPDF({orientation:'landscape',unit:'mm',format:'letter'});
 D.setFont('helvetica','bold').setFontSize(13).text('Daily Flash correspondiente al '+largo(S.fecha),10,11);D.setFont('helvetica','normal').setFontSize(8).text(''+FLASH_CONFIG.hotel+'. Formato: BY-CN-FR-001. Habitaciones del hotel: '+S.H,10,15.5);
 const st={fontSize:6.8,cellPadding:.75,halign:'right',lineColor:[215,216,224],lineWidth:.1,textColor:20},hd={fillColor:[29,43,216],textColor:255,halign:'center'};
 const neg=h=>{if(h.section==='body'&&typeof h.cell.raw==='string'&&/^-/.test(h.cell.raw))h.cell.styles.textColor=[192,24,24]};
 D.autoTable({startY:18,margin:{left:10,right:10},theme:'grid',styles:st,headStyles:hd,columnStyles:{0:{halign:'left',cellWidth:31}},didParseCell:neg,
  head:[['',...['Hoy','Mes a la fecha','Año a la fecha'].map(t=>({content:t,colSpan:5}))],['Concepto',...[0,1,2].flatMap(()=>['Real','Ppto.','Var.',String(y-1),'Var.'])]],
  body:FILAS.map(f=>f.length===1?[{content:f[0],colSpan:16,styles:{halign:'left',fontStyle:'bold',fillColor:[238,239,248]}}]:[f[1],...[0,1,2].flatMap(i=>celdas(F,f[0],i).map(v=>f[2]==='%'?PC(v):N(v)))])});
 const y0=D.lastAutoTable.finalY+4,ch=(tits,xx,w)=>{D.autoTable({startY:y0,margin:{left:xx,right:0},tableWidth:w,theme:'grid',styles:st,headStyles:hd,columnStyles:{0:{halign:'left'}},head:[['','Hoy','Mes','Año']],body:tits.flatMap(([t,r])=>[[{content:t,colSpan:4,styles:{halign:'left',fontStyle:'bold',fillColor:[238,239,248]}}],...r.map(([k,n,d])=>[n,...[0,1,2].map(i=>N(F.R[k][i],d||0))])])});return D.lastAutoTable.finalY};
 const f1=ch(CHI.slice(0,2),10,84),f2=ch(CHI.slice(2),98,84);const q=[x.p1,x.p2,x.p3].map(v=>v||0);
 D.autoTable({startY:y0,margin:{left:186,right:10},theme:'grid',styles:st,headStyles:hd,columnStyles:{0:{halign:'left'}},head:[['Pronóstico','Hoy','Mañana','P. mañana']],body:[['Hab. ocupadas',...q.map(v=>N(v))],['% Ocupación',...q.map(v=>PC(v/S.H))]]});
 let yy=Math.max(f1,f2,D.lastAutoTable.finalY)+4;
 for(const[t,k]of[['Cortesías y usos casa','hab'],['Eventos del día','eve']])if(x[k]?.length){D.autoTable({startY:yy,margin:{left:10,right:10},theme:'grid',styles:{...st,halign:'left'},headStyles:{...hd,halign:'left'},head:[[{content:t,colSpan:5}],DET[k].map(c=>c[1])],body:x[k].map(o=>DET[k].map(c=>o[c[0]]??''))});yy=D.lastAutoTable.finalY+4}
 if(x.obs)D.autoTable({startY:yy,margin:{left:10,right:10},theme:'grid',styles:{...st,halign:'left'},headStyles:{...hd,halign:'left'},head:[['Observaciones']],body:[[x.obs]]});
 return['Daily Flash demo '+S.fecha+'.pdf',D.output('blob')];
}
async function aXLS(){
 await carga('xlsx');const F=flash(),[y]=ymd(),W=XLSX.utils.book_new(),hoja=(n,a)=>XLSX.utils.book_append_sheet(W,Object.assign(XLSX.utils.aoa_to_sheet(a),{'!cols':[{wch:28}]}),n),x=guardado(S.fecha)||{};
 hoja('Daily Flash',[['Daily Flash correspondiente al '+largo(S.fecha)],[''+FLASH_CONFIG.hotel+'','BY-CN-FR-001'],[],['','Hoy','','','','','Mes a la fecha','','','','','Año a la fecha'],['Concepto',...[0,1,2].flatMap(()=>['Real','Presupuesto','VAR','Año anterior','VAR'])],...FILAS.map(f=>f.length===1?[f[0]]:[f[1],...[0,1,2].flatMap(i=>celdas(F,f[0],i))]),[],['','Hoy','Mes','Año'],...CHI.flatMap(([t,r])=>[[t],...r.map(([k,n])=>[n,...F.R[k]])]),[],['Pronóstico','Hoy','Mañana','P. mañana'],['Hab. ocupadas',x.p1,x.p2,x.p3],...['hab','eve'].flatMap(k=>x[k]?.length?[[],[k==='hab'?'Cortesías y usos casa':'Eventos del día'],DET[k].map(c=>c[1]),...x[k].map(o=>DET[k].map(c=>o[c[0]]??''))]:[]),[],['Observaciones',x.obs||'']]);
 for(const[n,a]of[['Real '+y,y],['Año Ant. '+(y-1),y-1]]){const c=[];for(let m=1;m<=12;m++){const D=S.db[mesId(a,m)]?.dias||{};for(let d=1;d<=Math.max(diasMes(a,m),...Object.keys(D).map(Number));d++)c.push([m,d,D[d]])}
  hoja(n,[['Mes',...c.map(q=>MESES[q[0]-1])],['Día',...c.map(q=>q[1])],...CAMPOS.map(k=>[k.n,...c.map(q=>q[2]?.[k.k]??null)])])}
 hoja('Presupuesto '+y,[['Concepto',...MESES],...PC5.map(c=>[c[1],...(S.pp[y]?.[c[0]]||[])])]);
 return['Daily Flash demo '+S.fecha+'.xlsx',new Blob([XLSX.write(W,{type:'array',bookType:'xlsx'})])];
}
/* ---------- general ---------- */
function pinta(){
 if(!S.listo)return;const v=vista();document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('on',a.hash==='#'+v));for(const q of['flash','captura','historico','presupuesto'])$('v-'+q).hidden=q!==v;
 const F=flash();cabeza(F);const sel=(id,l,x)=>{const o=$(id),c=o.value||x;o.innerHTML=l.map(q=>`<option value="${q[0]}">${q[1]}</option>`).join('');o.value=c},[y,m]=ymd();
 sel('hy',anios().map(a=>[a,a]),y);sel('hm',MESES.map((n,i)=>[i+1,n]),m);sel('py',[...new Set([...anios(),anios()[0]+1])].sort((a,b)=>b-a).map(a=>[a,a]),y);
 if(v==='flash')pintaFlash(F);if(v==='captura')pintaCaptura();if(v==='historico')pintaHist();if(v==='presupuesto')pintaPp();
}
const ir=(s,cap)=>{if(!s)return;S.fecha=s;const[y,m]=ymd();$('hy').value=y;$('hm').value=m;if(cap&&vista()!=='captura')location.hash='captura';else pinta()};
addEventListener('hashchange',()=>{di('');pinta()});
document.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;const t=b.dataset;
 if(t.d){ir(t.d,t.ir);if(t.ir)scrollTo(0,0)}else if(t.p){S.per=+t.p;pinta()}
 else if(t.add){const r=[...(valor(S.fecha)[t.add]||[])];r.push(t.add==='hab'?{uc:'C'}:{no:r.length+1});poner(t.add,r);detalle(t.add);vivo()}
 else if(t.del){const r=[...valor(S.fecha)[t.del]];r.splice(+t.i,1);poner(t.del,r);if(t.del==='eve')sumaPax(r);detalle(t.del);vivo()}
 else if(b.id==='apl'){S.dr[S.fecha]={...pend(guardado(S.fecha).sug)};pintaCaptura();di('Corrección puesta en el formulario. Revisa y guarda.')}
 else if(b.id==='todos')guarda(Object.keys(S.dr).sort())});
const sumaPax=r=>{const n=r.reduce((a,o)=>a+(aNum(o.pax??'')||0),0);poner('pax',n);$('c-pax').value=N(n)};
document.addEventListener('input',ev=>{const t=ev.target,d=t.dataset;
 if(d.k){const n=aNum(t.value);t.setAttribute('aria-invalid',Number.isNaN(n));if(Number.isNaN(n)){$('est2').textContent='Escribe solo números.';$('guarda').disabled=true;return}
  poner(d.k,n);if(d.k==='pag'||d.k==='ext'){origen(S.fecha);const x=valor(S.fecha);$('c-nac').value=x.nac==null?'':N(x.nac)}limpia(S.fecha);vivo()}
 else if(d.t){const r=(valor(S.fecha)[d.t]||[]).map(o=>({...o}));r[+d.i][d.c]=t.value;poner(d.t,r);if(d.c==='pax')sumaPax(r);vivo()}
 else if(t.id==='obs'){poner('obs',t.value);vivo()}
 else if(d.pp){const n=aNum(t.value),y=+$('py').value;if(Number.isNaN(n))return di('Escribe solo números.',1);const p=S.ppd[y]??=structuredClone(S.pp[y]||{});(p[d.pp]??=Array(12).fill(null))[+d.i]=n;totPp()}});
document.addEventListener('change',async ev=>{const t=ev.target;
 if(t.id==='fecha')ir(t.value);else if(t.id==='hy'||t.id==='hm')pintaHist();else if(t.id==='py')pintaPp();
 else if(t.id==='file'){const f=[...t.files];t.value='';if(f.length)lee(f)}
 else if(t.dataset.cod&&t.value){S.cod={...S.cod,[t.dataset.cod]:t.value};for(const s in S.rep)ingresos(s);pintaCaptura();try{const r=base.doc('config/codigos'),q=await r.get();q.exists?await r.update({map:{[t.dataset.cod]:t.value}}):await r.set({map:S.cod})}catch{di('La categoría se usó, pero no se pudo guardar para la próxima vez.',1)}}});
$('ant').onclick=()=>ir(DF.suma1(S.fecha,-1));$('sig').onclick=()=>ir(DF.suma1(S.fecha,1));
$('pend').onclick=()=>{let s=S.fecha.slice(0,4)+'-01-01';while(guardado(s)?.pag!=null||S.dr[s])s=DF.suma1(s,1);ir(s)};
$('guarda').onclick=()=>guarda([S.fecha]);$('desc').onclick=()=>{delete S.dr[S.fecha];delete S.rep[S.fecha];pintaCaptura();di('Cambios descartados.')};
$('pdf').onclick=()=>baja(aPDF);$('xls').onclick=()=>baja(aXLS);
$('pcop').onclick=()=>{const y=+$('py').value;S.ppd[y]=structuredClone(S.pp[y-1]);pintaPp()};
$('pg').onclick=async()=>{const y=+$('py').value;if(!base)return di('Sin conexión con la base de datos.',1);$('pg').disabled=true;try{await base.doc('presupuesto/'+y).set(S.ppd[y]);S.pp[y]=S.ppd[y];delete S.ppd[y];di('Presupuesto '+y+' guardado.');pinta()}catch(x){di('No se guardó el presupuesto. Intenta de nuevo.',1);$('pg').disabled=false}};
const dz=$('drop');for(const n of['dragover','dragleave','drop'])dz.addEventListener(n,ev=>{ev.preventDefault();dz.classList.toggle('over',n==='dragover');if(n==='drop'&&ev.dataTransfer.files.length)lee([...ev.dataTransfer.files])});

async function arranca(prev){
 if(prev?.dr){S.dr=prev.dr;S.rep=prev.rep||{};S.ppd=prev.ppd||{};S.fecha=prev.fecha;S.per=prev.per||0}
 const lento=setTimeout(()=>{$('estado').textContent='Todavía no responde la base de datos. Sigo intentando…'},10000);
 dl=FlashAPI.descargas;base=await FlashAPI.abrir();
 if(!base){clearTimeout(lento);$('estado').textContent='No responde el servidor del Daily Flash. Recarga la página; si sigue igual, avisa a Sistemas.';return}
 const v={d:0,p:0},err=()=>{clearTimeout(lento);$('estado').hidden=false;$('estado').textContent='Se perdió la conexión con la base de datos. Recarga la página.'};
 const llega=q=>{if(!v.d||!v.p)return;clearTimeout(lento);$('estado').hidden=true;S.listo=1;
  if(!S.fecha){let u=null;for(const id of Object.keys(S.db).sort()){for(const d of Object.keys(S.db[id].dias||{}).map(Number).sort((a,b)=>a-b))if(S.db[id].dias[d].pag!=null)u=id+'-'+DF.p2(d)}S.fecha=u||hoy()}
  const a=document.activeElement;if(a&&a.matches('main input,main textarea,main select')){cabeza(flash());return}pinta()};
 base.collection('dias').onSnapshot(s=>{if(s.empty&&s.metadata.fromCache)return;S.db={};s.docs.forEach(d=>S.db[d.id]=d.data());v.d=1;llega()},err);
 base.collection('presupuesto').onSnapshot(s=>{if(s.empty&&s.metadata.fromCache)return;S.pp={};s.docs.forEach(d=>S.pp[d.id]=d.data());v.p=1;llega()},err);
 base.collection('config').onSnapshot(s=>{s.docs.forEach(d=>{if(d.id==='codigos')S.cod={...(d.data().map||{})};if(d.id==='hotel')S.H=d.data().hab||163});llega()},err);
}
addEventListener('beforeunload',ev=>{if(Object.keys(S.dr).length||Object.keys(S.ppd).length)ev.preventDefault()});
arranca();
}
