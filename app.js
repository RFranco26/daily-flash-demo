/* Interfaz del Daily Flash. Cálculos: flash.js · Datos: api.js · Reglas: config.js */
{
const $=i=>document.getElementById(i),{MESES,CAMPOS,KEYS,mesId,diasMes}=DF;
const e=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const S={db:{},pp:{},cod:{},H:FLASH_CONFIG.habitaciones,fecha:null,per:1,dr:{},rep:{},fc:{},ar:{},ppd:{},edp:0,edc:0,listo:0};
let base=null,dl=null,ocupado=false,reloj;
const ymd=()=>S.fecha.split('-').map(Number);
const N=(n,d=0)=>n==null||!isFinite(n)?'–':n.toLocaleString('es-MX',{minimumFractionDigits:d,maximumFractionDigits:d});
const PC=n=>n==null||!isFinite(n)?'–':(n*100).toLocaleString('es-MX',{minimumFractionDigits:1,maximumFractionDigits:1})+'%';
const largo=s=>{const[y,m,d]=s.split('-').map(Number);return d+' de '+MESES[m-1].toLowerCase()+' de '+y};
const corto=s=>{const[,m,d]=s.split('-').map(Number);return d+' '+MESES[m-1].slice(0,3).toLowerCase()};
const semana=(s,f)=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d).toLocaleDateString('es-MX',{weekday:f})};
const hoy=()=>{const d=new Date;return DF.iso([d.getFullYear(),d.getMonth()+1,d.getDate()])};
const guardado=s=>{const[y,m,d]=s.split('-').map(Number);return DF.dia(S.db,y,m,d)};
const valor=s=>({...(guardado(s)||{}),...(S.dr[s]||{})});
const di=(t,mal)=>{clearTimeout(reloj);$('msg').hidden=!t;$('msg').firstElementChild.textContent=t;$('msg').classList.toggle('bad',!!mal);if(t&&!mal)reloj=setTimeout(()=>di(''),7000)};
const VISTAS=['flash','captura','historico','presupuesto'],vista=()=>{const h=location.hash.slice(1);return VISTAS.includes(h)?h:'flash'};
const poner=(k,v)=>{(S.dr[S.fecha]??={})[k]=v};
const faltan=x=>CAMPOS.filter(c=>x?.[c.k]==null);

/* ---------- día ---------- */
function cabeza(){
 const s=S.fecha,x=valor(s),n=faltan(x).length,sem=semana(s,'long');$('tit').textContent=sem[0].toUpperCase()+sem.slice(1)+' '+largo(s);$('fecha').value=s;
 $('chip').textContent=S.dr[s]?'Cambios sin guardar':x.pag==null?(s>=hoy()?'Aún sin cierre':'Sin capturar'):n?`Guardado, ${n===1?'falta 1 dato':'faltan '+n+' datos'}`:'Completo';$('chip').classList.toggle('no',!!(S.dr[s]||n));
}
/* ---------- flash ---------- */
const FILAS=[['Estadístico'],['pag','Hab. pagando',0],['ocu','% Ocupación','%'],['tar','Tarifa promedio',0],['efe','Tarifa efectiva',0],['ing','Ingreso hotel ($)',0],['Eventos'],['pax','PAX',0],['con','Consumo promedio',0],['evi','Ingreso ($)',0],['Resumen de ingresos'],['ing','Habitaciones hotel',0],['evi','Eventos',0],['otr','Otros ingresos',0],['tot','Total',0,1]];
const CHI=[['Huéspedes',[['hue','Huéspedes'],['hpr','Huéspedes promedio',2],['lle','Llegadas'],['est','Estancia promedio',2]]],['Estatus de habitaciones',[['pag','Habitaciones pagando'],['usos','Usos casa'],['cort','Cortesías'],['ooo','Fuera de servicio'],['vac','Vacías'],['sum','Total']]],['No shows y caminados',[['nsc','No shows cobrados'],['nsn','No shows no cobrados'],['cam','Caminados']]],['Grupos y origen',[['gru','Habitaciones grupos'],['nac','Nacional'],['ext','Extranjero']]]];
const celdas=(F,k,i)=>{const r=F.R[k][i],p=F.P[k]?.[i]??null,a=F.A[k][i];return[r,p,r==null||p==null?null:r-p,a,r==null||a==null?null:r-a]};
const VER=[['Habitaciones'],['pag','Hab. pagando',0],['ocu','Ocupación','%'],['tar','Tarifa promedio',0],['efe','Tarifa efectiva',0],['Ingresos'],['ing','Habitaciones',0],['evi','Eventos',0],['otr','Otros ingresos',0],['tot','Total',0,1],['Eventos'],['pax','PAX',0],['con','Consumo promedio',0]];
const signo=(v,t)=>v==null||!isFinite(v)?'–':(v>0?'+':v<0?'−':'')+(t==='%'?N(Math.abs(v*100),1)+' pts':N(Math.abs(v)));
const peso=(v,t)=>t==='%'?signo(v,t):signo(v,t).replace(/\d/,'$$$&');
const tono=(v,t)=>v==null||Math.abs(v)<(t==='%'?.0005:.5)?'':v>0?'good':'bad';
const rel=(d,b)=>d==null||!b?null:d/b;
const pct=v=>v==null?'–':(v>0?'+':v<0?'−':'')+N(Math.abs(v*100),0)+'%';
function barras(){
 const[y,m,d]=ymd(),a=hoy();let h='';
 for(let i=1;i<=diasMes(y,m);i++){const s=mesId(y,m)+'-'+DF.p2(i),x=guardado(s),r=x?.pag==null?null:x.pag/S.H,b=(DF.dia(S.db,y-1,m,i)?.pag||0)/S.H,f=r==null&&s<a,t=semana(s,'short')+' '+i+': '+(r==null?(f?'sin capturar':'sin cierre'):PC(r))+(b?', año anterior '+PC(b):'');
  h+=`<button data-d="${s}" class="${i===d?'on':''} ${f?'fal':''} ${i%5===0&&Math.abs(i-d)>1?'lab':''}" ${i===d?'aria-current="date"':''} aria-label="${t}" title="${t}">${r!=null?`<i style="height:${r*128}px"></i>`:f?'<i></i>':''}${b?`<u style="bottom:${21+b*128}px"></u>`:''}<em>${i}</em></button>`}
 $('bars').innerHTML=h;
}
function frase(F,i){
 const[y,m]=ymd(),t=F.R.tot[i],a=rel(t-F.P.tot[i],F.P.tot[i]),b=F.A.tot[i]==null?null:rel(t-F.A.tot[i],F.A.tot[i]),q=['El día cerró','Diciembre va','El año va'][i].replace('Diciembre',MESES[m-1]);
 const p=(v,n)=>`<b class="${tono(v,'%')}">${Math.abs(v)<.005?'iguales':N(Math.abs(v*100),0)+'% '+(v>0?'arriba':'abajo')}</b> ${Math.abs(v)<.005?(n[0]==='p'?'al':'a'):n[0]==='p'?'del':'de'} ${n}`;
 const l=[a!=null&&F.P.tot[i]?p(a,'presupuesto'):'',b!=null?p(b,String(y-1)):''].filter(Boolean);return l.length?`${q} con ingresos ${l.join(' y ')}.`:'';
}
function pintaFlash(){
 const[y]=ymd(),F=flash(),i=Math.min(S.per,2),x=guardado(S.fecha),tres=S.per===3,sin=x?.pag==null;
 document.querySelectorAll('[data-p]').forEach(b=>{b.classList.toggle('on',+b.dataset.p===S.per);b.setAttribute('aria-pressed',+b.dataset.p===S.per)});
 $('falta').hidden=!sin;$('falta').firstElementChild.textContent='Este día no está capturado. Los acumulados llegan al último día guardado.';
 const j=tres?1:i;$('frase').innerHTML=j===0&&sin?'':frase(F,j);
 $('kp').innerHTML=[['ocu','Ocupación','%'],['tar','Tarifa promedio',0],['efe','Tarifa efectiva',0],['tot','Ingreso total',0]].map(([k,n,t])=>{const c=celdas(F,k,j);return`<div><span class="mut sm">${n}${tres?' del mes':''}</span><strong>${t==='%'?PC(c[0]):c[0]==null?'–':'$'+N(c[0])}</strong><dl><dt>Presupuesto</dt><dd class="${tono(c[2],t)}">${peso(c[2],t)}</dd><dt>${y-1}</dt><dd class="${tono(c[4],t)}">${peso(c[4],t)}</dd></dl></div>`}).join('');
 barras();const T=$('tf');T.className=tres?'t3':'';
 if(tres)T.innerHTML='<thead><tr class="g"><th class="name"></th>'+['Hoy','Mes a la fecha','Año a la fecha'].map(t=>`<th colspan="5" class="ini">${t}</th>`).join('')+'</tr><tr><th class="name">Concepto</th>'+[0,1,2].map(()=>['Real','Ppto.','Var.',y-1,'Var.'].map((t,q)=>`<th class="${q?'':'ini'}">${t}</th>`).join('')).join('')+'</tr></thead><tbody>'+VER.map(f=>f.length===1?`<tr class="sec"><td class="name">${f[0]}</td><td colspan="15"></td></tr>`:`<tr class="${f[3]?'tot':''}"><td class="name">${f[1]}</td>${[0,1,2].map(k=>celdas(F,f[0],k).map((v,q)=>`<td class="${['r ini','a','','a',''][q]} ${q===2||q===4?tono(v,f[2]):''}">${q===2||q===4?signo(v,f[2]).replace(' pts',''):f[2]==='%'?PC(v):N(v)}</td>`).join('')).join('')}</tr>`).join('')+'</tbody>';
 else T.innerHTML=`<thead><tr><th class="name">${['Hoy','Mes a la fecha','Año a la fecha'][i]}</th><th>Real</th><th class="a">Presupuesto</th><th>vs. ppto.</th><th class="pc">%</th><th class="a">${y-1}</th><th>vs. ${y-1}</th><th class="pc">%</th></tr></thead><tbody>`+VER.map(f=>{if(f.length===1)return`<tr class="sec"><td class="name">${f[0]}</td><td colspan="7"></td></tr>`;const c=celdas(F,f[0],i),t=f[2],v=q=>t==='%'?PC(q):N(q);return`<tr class="${f[3]?'tot':''}"><td class="name">${f[1]}</td><td class="r">${v(c[0])}</td><td class="a">${v(c[1])}</td><td class="${tono(c[2],t)}">${signo(c[2],t)}</td><td class="pc ${tono(c[2],t)}">${t==='%'?'':pct(rel(c[2],c[1]))}</td><td class="a">${v(c[3])}</td><td class="${tono(c[4],t)}">${signo(c[4],t)}</td><td class="pc ${tono(c[4],t)}">${t==='%'?'':pct(rel(c[4],c[3]))}</td></tr>`}).join('')+'</tbody>';
 const q=[x?.p1,x?.p2,x?.p3];
 $('est').innerHTML=CHI.map(([t,r])=>`<div class="scroll"><table><thead><tr><th>${t}</th><th>Hoy</th><th>Mes</th><th>Año</th></tr></thead><tbody>${r.map(([k,n,d])=>`<tr><td>${n}</td>${[0,1,2].map(i=>`<td>${N(F.R[k][i],d||0)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`).join('')+
 `<div class="scroll"><table><thead><tr><th>Pronóstico</th><th>Hoy</th><th>Mañana</th><th>Pasado</th></tr></thead><tbody><tr><td>Hab. ocupadas</td>${q.map(v=>`<td>${N(v)}</td>`).join('')}</tr><tr><td>Ocupación</td>${q.map(v=>`<td>${v==null?'–':PC(v/S.H)}</td>`).join('')}</tr></tbody></table></div>`;
 const t=(h,c,r)=>r?.length?`<h2 style="margin:36px 0 6px">${h}</h2><div class="scroll"><table><thead><tr>${c.map(a=>`<th style="text-align:left">${a[1]}</th>`).join('')}</tr></thead><tbody>${r.map(o=>`<tr>${c.map(a=>`<td style="text-align:left">${e(o[a[0]])}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`:'';
 $('adi').innerHTML=t('Cortesías y usos casa',DET.hab,x?.hab)+t('Eventos del día',DET.eve,x?.eve)+(x?.obs?`<h2 style="margin:36px 0 6px">Observaciones</h2><p style="white-space:pre-wrap;max-width:70ch">${e(x.obs)}</p>`:'');
}
/* ---------- captura ---------- */
const DET={hab:[['no','N° hab.'],['uc','UC/C'],['nom','Nombre'],['emp','Empresa'],['aut','Autoriza']],eve:[['no','No.'],['tipo','Tipo de evento'],['sal','Salón'],['pax','PAX'],['cli','Cliente | Compañía']]};
const MANUAL=['p1','p2','p3','gru','ext','nac','nsc','nsn','cam','pax'],AYUDA={p1:'Forecast: Total Rooms Sold Allocated, hoy',p2:'Misma columna, mañana',p3:'Misma columna, pasado mañana',gru:'Forecast: Group Rooms Picked Up',ext:'International Guest: habitaciones',nac:'Se calcula: pagando − extranjero',nsc:'Lo da recepción',nsn:'Lo da recepción',cam:'Lo da recepción',pax:'Personas en eventos del día'};
// Lo que viene de un reporte se bloquea: se corrige subiendo el reporte correcto o, a mano, con la clave
const DEL_FA=['pag','cort','usos','ooo','hue','lle','ing','evi','otr'];
const bloq=(s,k)=>DEL_FA.includes(k)||k==='nac'||(valor(s).rep?.fk||'').split(',').includes(k);
const autoNac=x=>x.pag!=null&&x.ext!=null?x.pag-x.ext:null;
const forzados=s=>{const g=guardado(s)||{},r=S.dr[s]||{},a=S.ar[s]||{};return KEYS.filter(k=>k in r&&(r[k]??null)!==(g[k]??null)&&bloq(s,k)&&!(k in a&&a[k]===r[k])&&!(k==='nac'&&(r.nac??null)===autoNac(valor(s))))};
const aNum=t=>{t=String(t).replace(/[$,\s]/g,'');return t===''?null:isFinite(+t)?+t:NaN};
const plata=c=>c.$?2:0,ver=(c,v)=>v==null?'':N(v,plata(c)||(Number.isInteger(v)?0:2));
function pintaCaptura(){
 const x=valor(S.fecha),campo=c=>`<div class="f" data-f="${c.k}"><label for="c-${c.k}">${c.n}<small></small></label><input id="c-${c.k}" data-k="${c.k}" inputmode="decimal" autocomplete="off" enterkeyhint="next" value="${ver(c,x[c.k])}"></div>`,col=l=>'<div>'+l.map(k=>campo(CAMPOS.find(c=>c.k===k))).join('')+'</div>';
 $('fm').innerHTML=col(['p1','p2','p3','gru','pax'])+col(['ext','nac','nsc','nsn','cam']);$('fa').innerHTML=col(['pag','cort','usos','ooo','hue','lle'])+col(['ing','evi','otr']);
 detalle('hab');detalle('eve');$('obs').value=x.obs||'';$('x-hab').open=!!x.hab?.length;$('x-eve').open=!!x.eve?.length;$('x-obs').open=!!x.obs;vivo();
}
function detalle(t){const r=valor(S.fecha)[t]||[];$('d-'+t).innerHTML=r.length?`<thead><tr>${DET[t].map(c=>`<th>${c[1]}</th>`).join('')}<th></th></tr></thead><tbody>${r.map((o,i)=>`<tr>${DET[t].map(c=>`<td>${c[0]==='uc'?`<select data-t="${t}" data-i="${i}" data-c="uc" aria-label="UC/C">${['C','UC'].map(v=>`<option ${o.uc===v?'selected':''}>${v}</option>`).join('')}</select>`:`<input data-t="${t}" data-i="${i}" data-c="${c[0]}" aria-label="${c[1]}" value="${e(o[c[0]])}">`}</td>`).join('')}<td><button class="b" data-del="${t}" data-i="${i}">Quitar</button></td></tr>`).join('')}</tbody>`:''}
function vivo(){
 const s=S.fecha,x=valor(s),g=guardado(s)||{},n=k=>+x[k]||0,v=S.H-n('pag')-n('cort')-n('usos')-n('ooo'),rp=S.rep[s],fr=reportes(s,x,g),fal=faltan(x),nn=rp?.faltan?.length;cabeza();
 for(const c of CAMPOS){const f=document.querySelector(`[data-f=${c.k}]`);if(!f)continue;const ch=!!S.dr[s]&&(x[c.k]??null)!==(g[c.k]??null);f.classList.toggle('ch',ch&&g[c.k]!=null);f.classList.toggle('vac',x[c.k]==null&&x.pag!=null&&c.k!=='nac');
  const bl=bloq(s,c.k);f.classList.toggle('blq',bl&&!S.edc);f.querySelector('input').readOnly=bl&&!S.edc;
  f.querySelector('small').textContent=ch&&g[c.k]!=null?'Antes decía '+ver(c,g[c.k]):bl&&c.src==='Forecast'?'Del Forecast':AYUDA[c.k]||''}
 $('edc').textContent=S.edc?'Bloquear de nuevo':conClave()?'Modificar con clave':'Modificar';$('edt').textContent=S.edc?'Desbloqueado: puedes corregir a mano. Se bloquea otra vez al guardar.':'Vienen del reporte y están bloqueados. Si algo está mal, sube el reporte correcto.';$('edt').classList.toggle('no',!!S.edc);
 $('dropt').textContent=rp?'Final Audit leído. Revisa y guarda.':g.pag!=null?'Este día ya está guardado. Suelta otro reporte para actualizarlo.':'Suelta aquí el Final Audit de HotelKey';
 $('prog').firstElementChild.style.width=(19-fal.length)/19*100+'%';$('est2').textContent=fal.length?`${19-fal.length} de 19 datos. `+(fal.length<=4?'Falta: '+fal.map(c=>c.n.toLowerCase()).join(', ')+'.':''):'Los 19 datos están completos.';
 const P=[['pag','Pagando','#1d2bd8'],['cort','Cortesías','#b4560c'],['usos','Usos casa','#7a35b5'],['ooo','Fuera de servicio','#6a6e7e']];
 $('cua').innerHTML=x.pag==null?'':P.map(c=>`<span title="${c[1]} ${n(c[0])}" style="width:${n(c[0])/S.H*100}%;background:${c[2]}"></span>`).join('');
 $('cuat').innerHTML=x.pag==null?'<span class="mut" style="grid-column:1/-1">Aparece al subir el Final Audit.</span>':P.map(c=>`<s style="background:${c[2]}"></s><span>${c[1]}</span><b>${n(c[0])}</b>`).join('')+`<s style="background:var(--line)"></s><span>Vacías</span><b class="${v<0?'bad':''}">${v}</b><s></s><span class="mut">Total del hotel</span><span class="mut">${S.H}</span>`;
 const a=x.pag==null?[]:DF.alertas(x,S.H);if(x.pag!=null&&rp?.vacias!=null&&rp.vacias!==v)a.push(`HotelKey reporta ${rp.vacias} vacías y aquí salen ${v}.`);if(x.pag!=null&&fr.length)a.push((fr.length>1?'Faltan: ':'Falta: ')+fr.join(', ')+'.');if(nn)a.unshift('Hay códigos de cargo sin categoría; elígela en el paso 1.');
 $('ale').innerHTML=a.length?`<div class="aviso"><b>Revisa antes de guardar</b><ul>${a.map(t=>`<li>${e(t)}</li>`).join('')}</ul></div>`:x.pag!=null?'<p class="sm good" style="margin-top:14px">El cuadre coincide, sin avisos.</p>':'';
 $('guarda').disabled=ocupado||!S.dr[s]||!!nn;$('guarda').textContent=ocupado?'Guardando…':S.dr[s]&&fal.length?'Guardar incompleto':S.dr[s]||x.pag==null?'Guardar día':'Sin cambios por guardar';$('desc').hidden=!S.dr[s];$('ceros').hidden=!['nsc','nsn','cam'].some(k=>x[k]==null);
 const ch=n('cort')+n('usos'),lh=(x.hab||[]).length;$('x-hab').firstElementChild.textContent='Cortesías y usos casa'+(ch?`: ${lh} de ${ch} registradas`:'');$('x-eve').firstElementChild.textContent='Eventos del día'+(x.eve?.length?': '+x.eve.length:n('evi')?': hay ingreso, falta registrar el evento':'');
 $('cods').innerHTML=nn?`<div class="aviso" style="margin-top:14px"><b>Código de cargo nuevo</b><p class="sm">Elige dónde se suma. La página lo recordará.</p>${rp.faltan.map(c=>`<div class="row" style="margin-top:8px"><span>${e(c.cod)} ${e(c.nom)}, $${N(c.neto,2)}</span><select data-cod="${e(c.cod)}" aria-label="Categoría de ${e(c.cod)}"><option value="">Categoría…</option><option value="hotel">Ingreso hotel (ROOM_RENT)</option><option value="eventos">Eventos (ME)</option><option value="otros">Otros (SUNDRY, LAU, OUTLET)</option><option value="no">No se captura</option></select></div>`).join('')}</div>`:'';
 const u=!S.dr[s]&&pend(g.sug);$('sug').innerHTML=u?`<div class="aviso row sp" style="margin-bottom:20px"><span><b>Corrección pendiente.</b> ${Object.keys(u).map(k=>{const c=CAMPOS.find(c=>c.k===k);return c?`${c.n}: ${ver(c,g[k])} → ${ver(c,u[k])}`:''}).join('; ')}.</span><button class="b" id="apl">Aplicar corrección</button></div>`:'';
 const L=Object.keys(S.dr).sort();$('lote').innerHTML=L.length>1?`<span class="sm">Días sin guardar:</span>${L.map(q=>`<button class="b" data-d="${q}" ${q===s?'aria-current="true" style="border-color:var(--blue);border-width:2px"':''}>${corto(q)}</button>`).join('')}<button class="b p" id="todos" ${ocupado?'disabled':''}>Guardar los ${L.length} días</button>`:'';
}
function ingresos(s){const r=S.rep[s],c=DF.clasifica(r.cargos,r.cuartos,S.cod);r.faltan=c.faltan;const v={ing:c.ing,evi:c.evi,otr:c.otr};Object.assign(S.dr[s]??={},v);Object.assign(S.ar[s]??={},v)}
function origen(s){const x=valor(s);if(x.pag!=null&&x.ext!=null)(S.dr[s]??={}).nac=x.pag-x.ext}
function limpia(s){const g=guardado(s)||{},r=S.dr[s];if(!r)return;for(const k in r)if(!S.rep[s]&&KEYS.includes(k)&&(r[k]??null)===(g[k]??null))delete r[k];if(!Object.keys(r).length)delete S.dr[s]}
const LIB=FlashAPI.librerias||{xlsx:'xlsxlib.js',pdf:'pdflib.js',tab:'pdftabla.js'},lib={};
const carga=n=>lib[n]??=new Promise((ok,no)=>{const s=document.createElement('script');s.src=LIB[n];s.onload=ok;s.onerror=()=>{delete lib[n];no(Error('No se pudo cargar una librería; revisa la conexión.'))};document.head.append(s)});
async function lee(files){
 di('Leyendo reportes…');const ok=[],mal=[],fc=[],abierto=S.fecha;
 try{await carga('xlsx')}catch(x){return di(x.message,1)}
 for(const f of files)try{
  if(!/\.xlsx$/i.test(f.name))throw Error('expórtalo de HotelKey en Excel (.xlsx).');
  const w=XLSX.read(await f.arrayBuffer(),{type:'array'});let r=null;
  for(const n of w.SheetNames){const q=XLSX.utils.sheet_to_json(w.Sheets[n],{header:1,raw:true,blankrows:true});if(r=DF.leeFinalAudit(q)||DF.leeForecast(q))break}
  if(!r)throw Error('no reconocí el formato; captura esos datos a mano.');
  if(r.filas){fc.push([f,r]);continue}
  if(r.fecha>hoy())throw Error('trae una fecha futura, '+largo(r.fecha)+'.');
  r.archivo=f;S.rep[r.fecha]=r;Object.assign(S.dr[r.fecha]??={},r.datos);S.ar[r.fecha]={...(S.ar[r.fecha]||{}),...r.datos};marca(r.fecha,'fa',f.name);ingresos(r.fecha);origen(r.fecha);ok.push(r.fecha);
 }catch(x){mal.push(f.name+': '+x.message)}
 if(ok.length&&!ok.includes(S.fecha))S.fecha=ok.sort()[0];
 for(const[f,r]of fc){const o=DF.deForecast(r,S.fecha),n=Object.keys(o).length;if(n){Object.assign(S.dr[S.fecha]??={},o);Object.assign(S.ar[S.fecha]??={},o);marca(S.fecha,'fc',f.name);S.dr[S.fecha].rep.fk=Object.keys(o).join();S.fc[S.fecha]=f;ok.push('f');if(n<4)mal.push(f.name+': no trae los tres días de pronóstico.')}else mal.push(f.name+': no trae el '+largo(S.fecha)+'; revisa que sea del mismo día.')}
 pinta();const t=ok.filter(q=>q!=='f').sort();
 di([t.length?'Final Audit leído: '+t.map(corto).join(', ')+'.':'',S.fecha!==abierto?`Tenías abierto el ${corto(abierto)}; el reporte es del ${corto(S.fecha)} y te cambié a ese día.`:'',ok.includes('f')?'Pronóstico y grupos aplicados al '+corto(S.fecha)+'; compáralos con el reporte.':'',...mal].filter(Boolean).join(' '),mal.length);
}
function marca(s,t,n){(S.dr[s]??={}).rep={...(valor(s).rep||{}),[t]:n.slice(0,120)}}
const pend=u=>u&&Object.keys(u).some(k=>u[k]!=null)?Object.fromEntries(Object.entries(u).filter(q=>q[1]!=null)):null;
function resto(s){const u=pend(guardado(s)?.sug),r=S.dr[s];if(!u)return null;const o={};let n=0;for(const k in u){if(k in r)o[k]=null;else{o[k]=u[k];n++}}return n?o:null}
// Reemplazar un dato ya guardado siempre se confirma, con el antes y el después a la vista
const reemplazos=s=>{const g=guardado(s)||{},r=S.dr[s]||{};return CAMPOS.filter(c=>c.k in r&&g[c.k]!=null&&g[c.k]!==r[c.k]).map(c=>[c,g[c.k],r[c.k]])};
function confirma(L){
 const R=L.map(s=>[s,reemplazos(s)]).filter(q=>q[1].length);if(!R.length)return Promise.resolve(true);
 $('cfl').innerHTML=R.map(([s,l])=>`<h3 style="margin:14px 0 2px">${largo(s)}</h3><table><thead><tr><th>Dato</th><th>Guardado</th><th>Nuevo</th></tr></thead><tbody>${l.map(([c,a,b])=>`<tr><td>${c.n}</td><td class="mut">${ver(c,a)}</td><td><b>${b==null?'vacío':ver(c,b)}</b></td></tr>`).join('')}</tbody></table>`).join('');
 return new Promise(ok=>{const D=$('cf');D.returnValue='';D.onclose=()=>ok(D.returnValue==='si');D.showModal()});
}
const olvidaDia=s=>{delete S.dr[s];delete S.rep[s];delete S.fc[s];delete S.ar[s]};
async function guarda(L){
 if(!base)return di('Sin conexión con la base de datos; tus cambios siguen aquí.',1);
 const vi=Object.fromEntries(L.map(s=>[s,guardado(s)?.act||'inicial'])),cam=new Set(L.filter(s=>reemplazos(s).length));
 const fz=new Set(L.filter(s=>forzados(s).length));if(fz.size&&!await pideCaptura())return di('No se guardó nada. Los datos del reporte solo se cambian a mano con la clave.',1);
 if(!await confirma(L))return di('No se guardó nada. Tus cambios siguen en pantalla.');
 ocupado=true;vivo();let n=0;
 for(const s of L){if(S.rep[s]?.faltan?.length){di('El '+corto(s)+' tiene códigos sin categoría.',1);S.fecha=s;break}
  try{const[y,m,d]=s.split('-').map(Number),ref=base.doc('dias/'+mesId(y,m)),b={dias:{[d]:{...S.dr[s],sug:resto(s),act:new Date().toISOString()}}},q=await ref.get();
   const ya=q.data?.()?.dias?.[d];if(cam.has(s)&&ya&&(ya.act||'inicial')!==vi[s])throw{code:'conflicto'};
   if(FlashAPI.guardaDia)await FlashAPI.guardaDia(s,b.dias[d],cam.has(s)?vi[s]:'',fz.has(s)?clave:null,{fa:S.rep[s]?.archivo,fc:S.fc[s]});
   else if(q.exists)await ref.update(b);else if(q.metadata?.fromCache)throw{code:'unavailable'};else await ref.set(b);
   const x={};if(FlashAPI.guardaDia)for(const[t,a]of[['fa',S.rep[s]?.archivo],['fc',S.fc[s]]])if(a)x[t]=a.name;
   const o=S.db[mesId(y,m)]||{dias:{}};S.db[mesId(y,m)]={dias:{...o.dias,[d]:{...(o.dias[d]||{}),...b.dias[d],...x}}};olvidaDia(s);n++;
  }catch(x){if(x.code==='clave')cierraCaptura();di(x.code==='conflicto'?'Alguien guardó el '+corto(s)+' mientras lo editabas. Ya se muestra lo que guardó; revisa y vuelve a guardar.':'No se guardó el '+corto(s)+(x.code==='clave'?': '+x.message+'.':x.code==='invalid_argument'?': '+(FlashAPI.sinPermiso||x.message):'. Intenta de nuevo; tus cambios siguen aquí.'),1);S.fecha=s;if(x.code==='conflicto')await FlashAPI.relee?.();break}}
 ocupado=false;if(n===L.length)cierraCaptura();if(n===L.length)di(n===1?'Guardado: '+largo(L[0])+'.':n+' días guardados.');pinta();
}
// pide la clave para tocar a mano un dato del reporte; donde no hay clave (Claude) decide el permiso de la página
function pideCaptura(){
 if(!conClave()||clave)return Promise.resolve(true);
 return new Promise(ok=>{const D=$('ck');$('ckc').value='';$('cka').textContent=FlashAPI.pistaClave||'';
  $('ckf').onsubmit=async ev=>{ev.preventDefault();const c=$('ckc').value;if(!c)return;try{await FlashAPI.entraPpto(c);clave=c;cuenta();D.close()}catch(x){$('ckc').value='';$('cka').textContent=x.message;$('ckc').focus()}};
  $('ckx').onclick=()=>D.close();D.onclose=()=>{$('ckc').value='';ok(!!clave)};D.showModal();$('ckc').focus()});
}
function cierraCaptura(){S.edc=0;if(!S.edp)olvida()}
function reportes(s,x,g){
 const n=k=>x[k]!=null,r=x.rep||{},d=S.dr[s]?.rep||{},link=t=>g[t]&&FlashAPI.enlaceReporte?` <a href="${FlashAPI.enlaceReporte(s,t)}" download>Descargar</a>`:'';
 const L=[['Final Audit',n('pag'),r.fa,S.rep[s]||d.fa&&d.fa!==g.rep?.fa,link('fa'),'Falta. De aquí salen habitaciones, huéspedes e ingresos.'],['Occupancy Forecast and History',['p1','p2','p3','gru'].every(n),r.fc,S.fc[s]||d.fc&&d.fc!==g.rep?.fc,link('fc'),'Falta. Súbelo o captura pronósticos y grupos en el paso 2.'],['International Guest Report',n('ext'),'',0,'','Falta. Captura las habitaciones con extranjeros en el paso 2.']];
 $('reps').innerHTML=L.map(([t,ok,a,nu,l,f])=>`<li class="${ok?'si':''}"><b>${t}</b><span class="sm mut">${ok?(nu?'Leído: '+e(a||'')+', sin guardar.':a?'Guardado: '+e(a)+'.':'Datos capturados, sin archivo.')+l:f}</span></li>`).join('');
 return L.filter(q=>!q[1]).map(q=>q[0]);
}
/* ---------- histórico ---------- */
const anios=()=>[...new Set([...Object.keys(S.db).map(k=>+k.slice(0,4)),...Object.keys(S.pp).map(Number),+hoy().slice(0,4)])].sort((a,b)=>b-a);
const BR={pag:'Pagando',cort:'Cort.',usos:'Casa',ooo:'F. serv.',hue:'Huésp.',lle:'Llegadas',ing:'Ingreso hotel',evi:'Eventos',otr:'Otros',p1:'P. hoy',p2:'P. mañana',p3:'P. pasado',gru:'Grupos',ext:'Extr.',nac:'Nac.',nsc:'NS cobr.',nsn:'NS no cobr.',cam:'Camin.',pax:'PAX'};
function porRevisar(y){
 const L=[],a=hoy(),tope=y<+a.slice(0,4)?y+'-12-31':DF.suma1(a,-1);let ini=null,fin=null;const cierra=()=>{if(ini)L.push([ini,ini===fin?'Sin capturar.':'Sin capturar hasta el '+corto(fin)+'.']);ini=null};
 for(let s=y+'-01-01';s<=tope;s=DF.suma1(s,1)){const x=guardado(s);if(x?.pag==null){ini??=s;fin=s;continue}cierra();DF.alertas(x,S.H).forEach(t=>L.push([s,t]));if(pend(x.sug))L.push([s,'Tiene una corrección pendiente de aplicar.']);const n=faltan(x);if(n.length)L.push([s,'Incompleto. Falta: '+n.map(c=>c.n.toLowerCase()).join(', ')+'.'])}cierra();
 const f=S.db[y+'-02']?.dias?.[29];if(f&&diasMes(y,2)<29)L.push([null,`29 de febrero no existe en ${y}, pero el Excel trae ahí $${N(f.evi||0,2)} de eventos y $${N(f.otr||0,2)} de otros ingresos que sí suman al acumulado.`]);return L.reverse();
}
// el respaldo falla en silencio si nadie lo mira: aquí se ve
function avisoResp(){
 if(!FlashAPI.respaldo)return null;const r=FlashAPI.respaldo();if(!r)return[false,'Respaldo en la NAS: todavía no se ha hecho ninguno. Avisa a Sistemas.'];
 const t=r.ultimo_ok&&new Date(r.ultimo_ok),h=t?(Date.now()-t)/36e5:1/0,c=t?t.toLocaleString('es-MX',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}):'ninguno';
 return r.resultado==='OK'&&h<26?[true,'Respaldado en la NAS: '+c]:[false,`El respaldo en la NAS necesita atención (${r.resultado==='OK'?'lleva más de un día sin correr':r.detalle}). Último correcto: ${c}. Avisa a Sistemas.`];
}
function pintaHist(){
 const[y,m]=[+$('hy').value,+$('hm').value],D=S.db[mesId(y,m)]?.dias||{},M=Math.max(diasMes(y,m),...Object.keys(D).map(Number)),L=porRevisar(y);
 $('th').innerHTML='<thead><tr><th class="name">Día</th>'+CAMPOS.map(c=>`<th title="${c.n}">${BR[c.k]}</th>`).join('')+'</tr></thead><tbody>'+[...Array(M)].map((_,i)=>{const d=i+1,s=mesId(y,m)+'-'+DF.p2(d),ok=d<=diasMes(y,m),x=D[d],w=ok?semana(s,'short'):'';return`<tr class="${/^(sáb|dom)/.test(w)?'fin':''} ${s===S.fecha?'hoy':''} ${x?.pag==null?'no':''}"><td class="name">${ok?`<button class="b" data-d="${s}" data-ir="1">${d} ${w}</button>`:d+' (no existe)'}</td>${x?CAMPOS.map(c=>`<td>${x[c.k]==null?'':N(x[c.k])}</td>`).join(''):`<td colspan="19" style="text-align:left">${s<hoy()?'Sin capturar':''}</td>`}</tr>`}).join('')+'</tbody><tfoot><tr><td class="name">Total</td>'+CAMPOS.map(c=>`<td>${/^p[123]$/.test(c.k)?'':N(DF.suma(S.db,y,m,c.k))}</td>`).join('')+'</tr></tfoot>';
 const r=avisoResp();$('resp').hidden=!r;if(r){$('resp').textContent=r[1];$('resp').classList.toggle('no',!r[0])}
 $('revb').firstElementChild.textContent=L.length?`${L.length} ${L.length===1?'punto':'puntos'} por revisar en ${y}`:`Nada por revisar en ${y}`;
 $('rev').innerHTML=L.length?`<table><tbody>${L.map(([s,t])=>`<tr><td>${s?`<button class="b" data-d="${s}" data-ir="1">${corto(s)}</button>`:'29 feb'}</td><td>${e(t)}</td></tr>`).join('')}</tbody></table>`:'';
}
/* ---------- presupuesto ---------- */
const PC5=[['pag','Hab. pagando'],['ing','Ingreso hotel ($)'],['evi','Eventos ingreso ($)'],['pax','Eventos PAX'],['otr','Otros ingresos ($)']];
const ppDe=y=>S.ppd[y]||S.pp[y]||{};
let clave=null,trasClave=null,quieto; // la clave vive solo en memoria y se olvida al guardar, cancelar o tras 10 minutos
const conClave=()=>!!FlashAPI.clavePpto;
const olvida=()=>{clave=null;clearTimeout(quieto)},cuenta=()=>{clearTimeout(quieto);if(clave||S.edp)quieto=setTimeout(()=>{olvida();if(S.edc){S.edc=0;if(vista()==='captura')vivo()}if(S.edp&&!Object.keys(S.ppd).length){S.edp=0;if(vista()==='presupuesto')pintaPp()}},600000)};
function pideClave(f){trasClave=f;$('pcl').hidden=false;$('clave').value='';$('pcla').textContent=FlashAPI.pistaClave||'';$('clave').focus()}
function cierraClave(){$('pcl').hidden=true;$('clave').value='';trasClave=null}
function pintaPp(){const y=+$('py').value,p=ppDe(y),ed=S.edp,v=n=>n==null?'':N(n,Number.isInteger(n)?0:2);
 $('ped').hidden=ed;for(const i of['pcop','pcan','pg'])$(i).hidden=!ed;$('pest').textContent=ed?'Editando. Los cambios se aplican al guardar.':'Protegido, solo lectura';$('pest').classList.toggle('no',!!ed);
 $('tp').innerHTML='<thead><tr><th>Mes</th>'+PC5.map(c=>`<th style="text-align:right">${c[1]}</th>`).join('')+'<th style="text-align:right">Ocupación</th><th style="text-align:right">Tarifa</th></tr></thead><tbody>'+MESES.map((m,i)=>`<tr><td class="name">${m}</td>${PC5.map(c=>ed?`<td><input style="text-align:right" inputmode="decimal" data-pp="${c[0]}" data-i="${i}" aria-label="${c[1]} ${m}" value="${v(p[c[0]]?.[i])}"></td>`:`<td style="padding:10px 6px">${v(p[c[0]]?.[i])||'–'}</td>`).join('')}<td data-o="${i}"></td><td data-a="${i}"></td></tr>`).join('')+'<tr id="ppt"></tr></tbody>';totPp()}
function totPp(){const y=+$('py').value,p=ppDe(y),s=k=>(p[k]||[]).reduce((a,b)=>a+(+b||0),0),o=(h,n)=>h?PC(h/S.H/n):'–',t=(g,h)=>g&&h?'$'+N(g/h):'–';
 MESES.forEach((_,i)=>{document.querySelector(`[data-o="${i}"]`).textContent=o(p.pag?.[i],diasMes(y,i+1));document.querySelector(`[data-a="${i}"]`).textContent=t(p.ing?.[i],p.pag?.[i])});
 $('ppt').innerHTML='<td class="name"><b>Total</b></td>'+PC5.map(c=>`<td><b>${N(s(c[0]))}</b></td>`).join('')+`<td><b>${o(s('pag'),DF.diaAnio(y,12,31))}</b></td><td><b>${t(s('ing'),s('pag'))}</b></td>`;$('pg').disabled=!S.ppd[y];$('pcop').disabled=!S.pp[y-1]}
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
 if(!S.listo)return;const v=vista();document.querySelectorAll('nav a').forEach(a=>{const o=a.hash==='#'+v;a.classList.toggle('on',o);o?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')});for(const q of VISTAS)$('v-'+q).hidden=q!==v;$('dia').hidden=v!=='flash'&&v!=='captura';
 cabeza();const sel=(id,l,x)=>{const o=$(id),c=o.value||x;o.innerHTML=l.map(q=>`<option value="${q[0]}">${q[1]}</option>`).join('');o.value=c},[y,m]=ymd();
 sel('hy',anios().map(a=>[a,a]),y);sel('hm',MESES.map((n,i)=>[i+1,n]),m);sel('py',[...new Set([...anios(),anios()[0]+1])].sort((a,b)=>b-a).map(a=>[a,a]),y);
 const n=porRevisar(+hoy().slice(0,4)).length+(avisoResp()?.[0]===false?1:0);$('npend').hidden=!n;$('npend').textContent=n;$('npend').title=n+' por revisar';
 if(v==='flash')pintaFlash();if(v==='captura')pintaCaptura();if(v==='historico')pintaHist();if(v==='presupuesto')pintaPp();
}
const ir=(s,cap)=>{if(!s)return;S.fecha=s;const[y,m]=ymd();$('hy').value=y;$('hm').value=m;if(cap&&vista()!=='captura')location.hash='captura';else pinta()};
addEventListener('hashchange',()=>{if(S.edc)cierraCaptura();if(S.edp&&!Object.keys(S.ppd).length){S.edp=0;olvida()}cierraClave();pinta();scrollTo(0,0)});
document.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;const t=b.dataset;
 if(t.d){const y=scrollY;ir(t.d,t.ir);if(!t.ir)scrollTo(0,y)}else if(t.p){S.per=+t.p;pinta()}
 else if(t.add){const r=[...(valor(S.fecha)[t.add]||[])];r.push(t.add==='hab'?{uc:'C'}:{no:r.length+1});poner(t.add,r);detalle(t.add);vivo();$('d-'+t.add).querySelector('tr:last-child input').focus()}
 else if(t.del){const r=[...valor(S.fecha)[t.del]];r.splice(+t.i,1);poner(t.del,r);if(t.del==='eve')sumaPax(r);detalle(t.del);vivo()}
 else if(b.id==='apl'){S.dr[S.fecha]={...pend(guardado(S.fecha).sug)};pintaCaptura();di('Corrección puesta en el formulario. Revisa y guarda.')}
 else if(b.id==='todos')guarda(Object.keys(S.dr).sort());
 else if(b.id==='ceros'){for(const k of['nsc','nsn','cam'])if(valor(S.fecha)[k]==null){poner(k,0);$('c-'+k).value='0'}vivo()}
 else if(b.id==='edc'){if(S.edc){cierraCaptura();vivo()}else pideCaptura().then(q=>{if(q){S.edc=1;vivo();$('c-pag').focus()}})}
 else if(b.id==='ircap')ir(S.fecha,1);
 else if(b.parentNode===$('msg'))di('')});
const sumaPax=r=>{const n=r.reduce((a,o)=>a+(aNum(o.pax??'')||0),0);poner('pax',n);$('c-pax').value=N(n)};
document.addEventListener('focusin',ev=>{if(ev.target.dataset?.k)ev.target.select()});
document.addEventListener('keydown',ev=>{if(ev.key!=='Enter'||!ev.target.dataset?.k)return;ev.preventDefault();const l=[...document.querySelectorAll('[data-k]')].filter(i=>!i.readOnly||i===ev.target);(l[l.indexOf(ev.target)+1]||$('guarda')).focus()});
document.addEventListener('input',ev=>{const t=ev.target,d=t.dataset;
 if(d.k){const n=aNum(t.value);t.setAttribute('aria-invalid',Number.isNaN(n));if(Number.isNaN(n)){$('est2').textContent='Escribe solo números en '+CAMPOS.find(c=>c.k===d.k).n.toLowerCase()+'.';$('guarda').disabled=true;return}
  poner(d.k,n);if(S.edc)cuenta();if(d.k==='pag'||d.k==='ext'){origen(S.fecha);if(d.k==='ext'&&n==null)poner('nac',null);const x=valor(S.fecha);$('c-nac').value=x.nac==null?'':N(x.nac)}limpia(S.fecha);vivo()}
 else if(d.t){const r=(valor(S.fecha)[d.t]||[]).map(o=>({...o}));r[+d.i][d.c]=t.value;poner(d.t,r);if(d.c==='pax')sumaPax(r);vivo()}
 else if(t.id==='obs'){poner('obs',t.value);vivo()}
 else if(d.pp){const n=aNum(t.value),y=+$('py').value;if(Number.isNaN(n))return di('Escribe solo números.',1);const p=S.ppd[y]??=structuredClone(S.pp[y]||{});(p[d.pp]??=Array(12).fill(null))[+d.i]=n;totPp();cuenta()}});
document.addEventListener('change',async ev=>{const t=ev.target;
 if(t.id==='fecha')ir(t.value);else if(t.id==='hy'||t.id==='hm')pintaHist();else if(t.id==='py')pintaPp();
 else if(t.id==='file'){const f=[...t.files];t.value='';if(f.length)lee(f)}
 else if(t.dataset.cod&&t.value){S.cod={...S.cod,[t.dataset.cod]:t.value};for(const s in S.rep)ingresos(s);pintaCaptura();try{const r=base.doc('config/codigos'),q=await r.get();q.exists?await r.update({map:{[t.dataset.cod]:t.value}}):await r.set({map:S.cod})}catch{di('La categoría se usó, pero no se pudo guardar para la próxima vez.',1)}}});
$('ant').onclick=()=>ir(DF.suma1(S.fecha,-1));$('sig').onclick=()=>ir(DF.suma1(S.fecha,1));
$('guarda').onclick=()=>guarda([S.fecha]);$('desc').onclick=()=>{olvidaDia(S.fecha);pintaCaptura();di('Cambios descartados.')};
$('pdf').onclick=()=>baja(aPDF);$('xls').onclick=()=>baja(aXLS);
$('pcop').onclick=()=>{const y=+$('py').value;S.ppd[y]=structuredClone(S.pp[y-1]);pintaPp()};
const abre=()=>{S.edp=1;cuenta();pintaPp()};
$('ped').onclick=()=>conClave()?pideClave(abre):abre();
$('pcan').onclick=()=>{S.ppd={};S.edp=0;olvida();cierraClave();pintaPp()};$('pclx').onclick=cierraClave;
$('pcl').onsubmit=async ev=>{ev.preventDefault();const c=$('clave').value;if(!c)return;try{await FlashAPI.entraPpto(c);clave=c;const f=trasClave;cierraClave();f?.()}catch(x){$('clave').value='';$('pcla').textContent=x.message;$('clave').focus()}};
$('pg').onclick=async()=>{const y=+$('py').value;if(!S.ppd[y])return;if(!base)return di('Sin conexión con la base de datos.',1);if(conClave()&&!clave)return pideClave(()=>$('pg').onclick());
 $('pg').disabled=true;try{if(conClave())await FlashAPI.guardaPpto(y,S.ppd[y],clave);else await base.doc('presupuesto/'+y).set(S.ppd[y]);S.pp[y]=S.ppd[y];delete S.ppd[y];if(!Object.keys(S.ppd).length){S.edp=0;olvida()}di('Presupuesto '+y+' guardado'+(S.edp?'.':' y protegido de nuevo.'));pinta()}
 catch(x){if(x.code==='clave')olvida();di('No se guardó el presupuesto. '+(x.code==='clave'?x.message:x.code==='invalid_argument'?'Solo el dueño y los editores pueden cambiarlo.':'Intenta de nuevo.'),1);$('pg').disabled=false}};
for(const n of['dragover','drop'])addEventListener(n,ev=>{if(ev.target.closest?.('#drop'))return;ev.preventDefault();if(ev.dataTransfer)ev.dataTransfer.dropEffect='none';if(n==='drop')di('Los reportes se suben solo en Captura.',1)}); // fuera del recuadro no se recibe nada
const dz=$('drop');for(const n of['dragover','dragleave','drop'])dz.addEventListener(n,ev=>{ev.preventDefault();dz.classList.toggle('over',n==='dragover');if(n==='drop'&&ev.dataTransfer.files.length)lee([...ev.dataTransfer.files])});
async function arranca(prev){
 if(prev?.dr){S.dr=prev.dr;S.rep=prev.rep||{};S.ar=prev.ar||{};S.ppd=prev.ppd||{};S.fecha=prev.fecha;S.per=prev.per??1;S.edp=Object.keys(S.ppd).length?1:0}
 const lento=setTimeout(()=>{$('estado').textContent='Todavía no responde la base de datos. Sigo intentando…'},10000);
 dl=FlashAPI.descargas;base=await FlashAPI.abrir();
 if(!base){clearTimeout(lento);$('estado').textContent=FlashAPI.sinDatos||'No responde el servidor del Daily Flash. Recarga la página; si sigue igual, avisa a Sistemas.';return}
 const v={d:0,p:0},err=()=>{clearTimeout(lento);$('estado').hidden=false;$('estado').textContent='Se perdió la conexión con la base de datos. Recarga la página.'};
 const llega=()=>{if(!v.d||!v.p)return;clearTimeout(lento);$('estado').hidden=true;S.listo=1;
  if(!S.fecha){let u=null;for(const id of Object.keys(S.db).sort())for(const d of Object.keys(S.db[id].dias||{}).map(Number).sort((a,b)=>a-b))if(S.db[id].dias[d].pag!=null)u=id+'-'+DF.p2(d);S.fecha=u||hoy()}
  const a=document.activeElement;if(a&&a.matches('main input,main textarea,main select'))return cabeza();pinta()};
 const oye=(c,f)=>base.collection(c).onSnapshot(s=>{if(c!=='config'&&s.empty&&s.metadata.fromCache)return;f(s);llega()},err);
 oye('dias',s=>{S.db={};s.docs.forEach(d=>S.db[d.id]=d.data());v.d=1});oye('presupuesto',s=>{S.pp={};s.docs.forEach(d=>S.pp[d.id]=d.data());v.p=1});
 oye('config',s=>s.docs.forEach(d=>{if(d.id==='codigos')S.cod={...(d.data().map||{})};if(d.id==='hotel')S.H=d.data().hab||S.H}));
}
const estado=()=>({dr:S.dr,ar:S.ar,ppd:S.ppd,fecha:S.fecha,per:S.per,rep:Object.fromEntries(Object.entries(S.rep).map(([k,{archivo,...r}])=>[k,r]))});
if(FlashAPI.inicia)FlashAPI.inicia(arranca,estado);
else{addEventListener('beforeunload',ev=>{if(Object.keys(S.dr).length||Object.keys(S.ppd).length)ev.preventDefault()});arranca()}
}
