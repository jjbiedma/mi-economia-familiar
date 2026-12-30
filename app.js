const monthNames=["Ene","Feb","Mar","Abr","May","Jun","Jul","Ago","Sep","Oct","Nov","Dic"];
const monthLong=["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];

/*
 V5 — selección multianual (2026–2040). Se preserva el almacenamiento de V4.

 GASTOS:
   Hoja mensual (Ene...Dic)
   Columnas A:D = Motivo | Importe | Fecha | Categoría

 INGRESOS:
   Hoja del año correspondiente (consolidado, cuando se adapte el sincronizador)
   La fecha determina el mes; el motivo determina la fila de ingreso
   y el mes determina la columna. La app registra cada movimiento online y mantiene una copia local de respaldo.
*/

const incomeMotives=[
  "Facturado (al TC de la Fact.)",
  "Alquiler Teodoro Garcia 2309",
  "Sueldo Maca"
];

const categories=[
  "Impuestos","Vivienda","Servicios","Alimentación","Sueldos","Transporte",
  "Salud","Colegio","Actividades Chicos","Varios","Personal","Ocio",
  "Gastos Extraordinarios","TC","Maca","Trabajo"
];

const expenseMotives=[
 "Ganancias","Bienes Personales","Intereses","Autonomos","IVA","Derecho Exp. De Servicios","Otros Impuestos",
 "Expensas Los Cerrillos","Expensas TG","Cosefa","Aysa","Edenor","Metrogas","ABL","ARBA Cerrillos","Municipalidad Pilar",
 "Supermercado","Carniceria","Verduleria","Sodero","Empleada","Empleada 2","Aportes Empleada","Transporte","Patente",
 "Patente Corolla","Nafta","Seguro","Mantenimiento Auto","Peaje","Estacionamiento","OSDE","OSDE Mackis y Chicos",
 "Colegio Los Robles","Colegio Mano Amiga","Ingles Particular","Comedia Musical","Psicopedagoga","Colonia","Niñera","Club",
 "Mantenimiento Casa","Jardinero","Varios","Librería","Peluquería","Masajes/Podología","Farmacia","Salud","Taxi","Café",
 "Comidas/Asados","Almuerzo J2","Fulbachas","Golf","Tenis","Regalo","Ropa","Entradas","Gastos Extraordinarios","Psicologo",
 "Facultad","Gimnasio","Actividades Chicos","Excursionistas","TC J2 Visa","TC J2 MasterCard","TC Brubank","Transferencias Maca",
 "Gastos Maca","Libros","Vacaciones","Gastos Casa Cerrillos","Gastos Trabajo J2","Mant. Cuenta BBVA",
 "Honorarios Contador (Juan Martin Bartolomé)","Patente Trailblazer",
 "Alquiler Teodoro Garcia 2309","Sueldo Maca"
];

const MIN_YEAR=2026, MAX_YEAR=2040;
const deviceToday=new Date();
let currentYear=Math.min(MAX_YEAR,Math.max(MIN_YEAR,deviceToday.getFullYear()));
let currentMonth=deviceToday.getFullYear()<MIN_YEAR?0:deviceToday.getFullYear()>MAX_YEAR?11:deviceToday.getMonth();
const localDemo=location.protocol==="file:";
let activeScreen="home";
let lastTodayPeriod=isoDate(deviceToday).slice(0,7);
let formType="expense";
let activeFilter="all";

function money(n){return new Intl.NumberFormat("es-AR",{style:"currency",currency:"ARS",maximumFractionDigits:2}).format(Number(n)||0)}
function isoDate(d){
  const x=new Date(d);
  const y=x.getFullYear();
  const m=String(x.getMonth()+1).padStart(2,"0");
  const day=String(x.getDate()).padStart(2,"0");
  return `${y}-${m}-${day}`;
}
function getMonthIndex(date){return Number(date.slice(5,7))-1}
function sheetForDate(date){return monthNames[getMonthIndex(date)]}
function monthLabel(){return `${monthLong[currentMonth]} ${currentYear}`}
// No cambiar el prefijo mef_v3_: contiene los movimientos históricos de V3/V4.
function storageKey(y,m){return `${localDemo?"mef_v5_demo":"mef_v3"}_${y}_${String(m+1).padStart(2,"0")}`}
function loadMonth(y=currentYear,m=currentMonth){return JSON.parse(localStorage.getItem(storageKey(y,m))||"[]")}
function saveMonth(y,m,data){localStorage.setItem(storageKey(y,m),JSON.stringify(data))}
function show(id){
  activeScreen=id;
  document.querySelectorAll(".screen").forEach(x=>x.classList.remove("active"));
  document.getElementById(id).classList.add("active");
  document.getElementById("periodPicker").hidden=!["home","movements","summary"].includes(id);
  render();
}
function setPeriod(y,m){
  if(!Number.isInteger(y)||!Number.isInteger(m)||y<MIN_YEAR||y>MAX_YEAR||m<0||m>11)return;
  currentYear=y; currentMonth=m; render();
}
function shiftMonth(delta){
  const index=currentYear*12+currentMonth+delta;
  setPeriod(Math.floor(index/12),((index%12)+12)%12);
}
function selectToday(){
  const d=new Date(), y=d.getFullYear();
  if(y<MIN_YEAR)setPeriod(MIN_YEAR,0);
  else if(y>MAX_YEAR)setPeriod(MAX_YEAR,11);
  else setPeriod(y,d.getMonth());
}
function validDate(date){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||getYear(date)<MIN_YEAR||getYear(date)>MAX_YEAR)return false;
  const [y,m,d]=date.split("-").map(Number);
  const parsed=new Date(y,m-1,d,12);
  return parsed.getFullYear()===y&&parsed.getMonth()===m-1&&parsed.getDate()===d;
}
function refreshFutureNotice(){
  const date=document.getElementById("dateInput").value;
  document.getElementById("futureNotice").hidden=localDemo||!validDate(date)||getYear(date)===2026;
  document.getElementById("futureConfirm").checked=false;
}

function render(){
  document.getElementById("homeMonth").textContent=monthLabel();
  document.getElementById("yearSelect").value=String(currentYear);
  document.getElementById("monthSelect").value=String(currentMonth);
  document.getElementById("targetWorkbook").textContent=`Gastos Mensuales - ${currentYear}.xlsx`;
  document.querySelector('[data-action="prevMonth"]').disabled=currentYear===MIN_YEAR&&currentMonth===0;
  document.querySelector('[data-action="nextMonth"]').disabled=currentYear===MAX_YEAR&&currentMonth===11;
  const data=loadMonth();
  const inc=data.filter(x=>x.type==="income").reduce((s,x)=>s+x.amount,0);
  const exp=data.filter(x=>x.type==="expense").reduce((s,x)=>s+x.amount,0);
  ["homeIncome","sumIncome"].forEach(id=>document.getElementById(id).textContent=money(inc));
  ["homeExpense","sumExpense"].forEach(id=>document.getElementById(id).textContent=money(exp));
  ["homeBalance","sumBalance"].forEach(id=>document.getElementById(id).textContent=money(inc-exp));

  const recent=[...data].sort((a,b)=>b.date.localeCompare(a.date)).slice(0,7);
  document.getElementById("homeMovements").innerHTML=recent.map(itemHTML).join("")||emptyHTML();
  document.getElementById("movementList").innerHTML=filtered(data).map(itemHTML).join("")||emptyHTML();
  document.getElementById("movementsTitle").textContent=`Movimientos – ${monthLabel()}`;
  document.getElementById("summaryTitle").textContent=`Resumen – ${monthLabel()}`;

  const sums={};
  data.filter(x=>x.type==="expense").forEach(x=>sums[x.category||"Sin categoría"]=(sums[x.category||"Sin categoría"]||0)+x.amount);
  document.getElementById("categorySummary").innerHTML=Object.entries(sums).sort((a,b)=>b[1]-a[1])
    .map(([k,v])=>`<div class="cat-row"><span>${esc(k)}</span><strong>${money(v)}</strong></div>`).join("")||"<div class='cat-row'>Sin gastos</div>";
  document.getElementById("categoryList").innerHTML=categories.map(c=>`<div class="movement"><div class="mtext"><strong>${esc(c)}</strong></div></div>`).join("");
}

function filtered(data){
  const q=(document.getElementById("searchInput")?.value||"").toLowerCase();
  return data.filter(x=>(activeFilter==="all"||x.type===activeFilter)&&(`${x.motivo} ${x.description||""}`.toLowerCase().includes(q)))
             .sort((a,b)=>b.date.localeCompare(a.date));
}
function emptyHTML(){return '<div class="movement"><div class="mtext">No hay movimientos para mostrar.</div></div>'}
function itemHTML(x){
  const sign=x.type==="income"?"+":"-";
  return `<div class="movement"><div class="dot">${x.type==="income"?"↗":"↘"}</div><div class="mtext"><strong>${esc(x.motivo)}</strong><small>${formatDate(x.date)}${x.description?" · "+esc(x.description):""}</small></div><div class="amount ${x.type==="income"?"positive":"negative"}">${sign}${money(x.amount)}</div></div>`;
}
function formatDate(s){const [y,m,d]=s.split("-");return `${d}/${m}`}
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[c]))}

function populateMotivos(){
  const sel=document.getElementById("motivoSelect");
  const list=formType==="income"?incomeMotives:expenseMotives;
  sel.innerHTML=list.slice().sort((a,b)=>a.localeCompare(b,"es")).map(x=>`<option>${esc(x)}</option>`).join("");
}
function openForm(type){
  formType=type;
  document.getElementById("formTitle").textContent=type==="income"?"Nuevo ingreso":"Nuevo gasto";
  const today=isoDate(new Date());
  const selected=`${currentYear}-${String(currentMonth+1).padStart(2,"0")}`;
  document.getElementById("dateInput").value=today.startsWith(selected)?today:`${selected}-01`;
  refreshFutureNotice();
  document.getElementById("descriptionInput").value="";
  document.getElementById("amountInput").value="";
  document.getElementById("formStatus").textContent="";
  populateMotivos();
  show("movementForm");
}

async function sendOnline(item){
  const payload={
    tipo:item.type==="income"?"ingreso":"gasto",
    fecha:item.date,
    motivo:item.motivo,
    descripcion:item.description||"",
    importe:item.amount
  };
  // Apps Script redirige su respuesta; no-cors permite enviar desde una app local/PWA.
  // La copia local queda como respaldo incluso si la red falla.
  await fetch(APP_CONFIG.apiUrl,{
    method:"POST",
    mode:"no-cors",
    headers:{"Content-Type":"text/plain;charset=utf-8"},
    body:JSON.stringify(payload)
  });
}

async function saveMovement(){
  const date=document.getElementById("dateInput").value;
  const motivo=document.getElementById("motivoSelect").value;
  const amount=Number(document.getElementById("amountInput").value);
  const description=document.getElementById("descriptionInput").value.trim();
  const status=document.getElementById("formStatus");
  if(!validDate(date)){
    status.textContent="Elegí una fecha válida entre 2026 y 2040.";
    return;
  }
  if(!localDemo&&getYear(date)>2026&&!document.getElementById("futureConfirm").checked){
    status.textContent="Confirmá primero que el sincronizador de 2026 está desactivado o reemplazado.";
    return;
  }
  if(!motivo||!Number.isFinite(amount)||!(amount>0)){
    status.textContent="Completá fecha, motivo e importe.";
    return;
  }

  const year=getYear(date), month=getMonthIndex(date);
  const item={
    id:Date.now(), date,motivo,description,amount,type:formType,
    syncStatus:"sending",
    destination:formType==="expense"
      ? {year,sheet:sheetForDate(date),columns:["Motivo","Importe","Fecha","Categoría"]}
      : {year,sheet:String(year),monthColumn:monthLong[month],incomeRow:motivo}
  };

  const old=loadMonth(year,month);
  saveMonth(year,month,[...old,item]);
  currentYear=year; currentMonth=month;
  if(localDemo){
    saveMonth(year,month,loadMonth(year,month).map(x=>x.id===item.id?{...x,syncStatus:"demo"}:x));
    status.textContent="Prueba guardada localmente. No se envió a Google Sheets.";
    show("home");
    return;
  }
  status.textContent="Guardando online…";
  document.getElementById("saveBtn").disabled=true;

  try{
    await sendOnline(item);
    const data=loadMonth(year,month).map(x=>x.id===item.id?{...x,syncStatus:"sent"}:x);
    saveMonth(year,month,data);
    status.textContent="Solicitud enviada. Verificá la recepción en Google Sheets.";
    setTimeout(()=>show("home"),1200);
  }catch(err){
    const data=loadMonth(year,month).map(x=>x.id===item.id?{...x,syncStatus:"pending"}:x);
    saveMonth(year,month,data);
    status.textContent="Guardado en el dispositivo, pero no se pudo enviar. Revisá la conexión.";
  }finally{
    document.getElementById("saveBtn").disabled=false;
  }
}
function getYear(date){return Number(date.slice(0,4))}

document.addEventListener("click",e=>{
  const a=e.target.closest("[data-action]");
  if(a){
    const x=a.dataset.action;
    if(x==="newIncome")openForm("income");
    else if(x==="newExpense")openForm("expense");
    else if(x==="home")show("home");
    else if(x==="movements")show("movements");
    else if(x==="prevMonth")shiftMonth(-1);
    else if(x==="nextMonth")shiftMonth(1);
    else if(x==="today")selectToday();
  }
  const nav=e.target.closest("[data-nav]");
  if(nav)show(nav.dataset.nav);
  const f=e.target.closest("[data-filter]");
  if(f){
    activeFilter=f.dataset.filter;
    document.querySelectorAll(".filter").forEach(b=>b.classList.toggle("active",b===f));
    render();
  }
});
document.getElementById("saveBtn").addEventListener("click",saveMovement);
document.getElementById("settingsBtn").addEventListener("click",()=>show("settings"));
document.getElementById("searchInput").addEventListener("input",render);

document.getElementById("yearSelect").innerHTML=Array.from({length:MAX_YEAR-MIN_YEAR+1},(_,i)=>`<option value="${MIN_YEAR+i}">${MIN_YEAR+i}</option>`).join("");
document.getElementById("monthSelect").innerHTML=monthLong.map((name,i)=>`<option value="${i}">${name}</option>`).join("");
document.getElementById("yearSelect").addEventListener("change",e=>setPeriod(Number(e.target.value),currentMonth));
document.getElementById("monthSelect").addEventListener("change",e=>setPeriod(currentYear,Number(e.target.value)));
document.getElementById("dateInput").addEventListener("change",refreshFutureNotice);
document.getElementById("localNotice").hidden=!localDemo;
document.addEventListener("visibilitychange",()=>{
  if(document.visibilityState!=="visible")return;
  const now=isoDate(new Date()).slice(0,7);
  const selected=`${currentYear}-${String(currentMonth+1).padStart(2,"0")}`;
  if(now!==lastTodayPeriod&&activeScreen!=="movementForm"&&selected===lastTodayPeriod)selectToday();
  lastTodayPeriod=now;
});
document.getElementById("dateInput").value=isoDate(new Date());
populateMotivos();
render();
