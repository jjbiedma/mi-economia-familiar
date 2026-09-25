const monthNames=["Ene","Feb","Mar","Abr","May","Jun","Jul","Ago","Sep","Oct","Nov","Dic"];
const monthLong=["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];

/*
 V4 — lógica adaptada al diseño de Gastos Mensuales - 2026.xlsx

 GASTOS:
   Hoja mensual (Ene...Dic)
   Columnas A:D = Motivo | Importe | Fecha | Categoría

 INGRESOS:
   Hoja 2026 (consolidado)
   La fecha determina el mes; el motivo determina la fila de ingreso
   y el mes determina la columna. La V4 registra cada movimiento online y mantiene una copia local de respaldo.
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

let currentMonth=new Date().getMonth();
let currentYear=2026;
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
function getMonthIndex(date){return new Date(date+"T12:00:00").getMonth()}
function sheetForDate(date){return monthNames[getMonthIndex(date)]}
function monthLabel(){return `${monthLong[currentMonth]} ${currentYear}`}
function storageKey(y,m){return `mef_v3_${y}_${String(m+1).padStart(2,"0")}`}
function loadMonth(y=currentYear,m=currentMonth){return JSON.parse(localStorage.getItem(storageKey(y,m))||"[]")}
function saveMonth(y,m,data){localStorage.setItem(storageKey(y,m),JSON.stringify(data))}
function show(id){document.querySelectorAll(".screen").forEach(x=>x.classList.remove("active"));document.getElementById(id).classList.add("active");render()}

function render(){
  document.getElementById("homeMonth").textContent=monthLabel();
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
  document.getElementById("dateInput").value=isoDate(new Date());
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
  if(!date||!motivo||!(amount>0)){
    status.textContent="Completá fecha, motivo e importe.";
    return;
  }

  const year=getYear(date), month=getMonthIndex(date);
  const item={
    id:Date.now(), date,motivo,description,amount,type:formType,
    syncStatus:"sending",
    destination:formType==="expense"
      ? {sheet:sheetForDate(date),columns:["Motivo","Importe","Fecha","Categoría"]}
      : {sheet:"2026",monthColumn:monthLong[month],incomeRow:motivo}
  };

  const old=loadMonth(year,month);
  saveMonth(year,month,[...old,item]);
  currentYear=year; currentMonth=month;
  status.textContent="Guardando online…";
  document.getElementById("saveBtn").disabled=true;

  try{
    await sendOnline(item);
    const data=loadMonth(year,month).map(x=>x.id===item.id?{...x,syncStatus:"sent"}:x);
    saveMonth(year,month,data);
    status.textContent="✓ Movimiento enviado. Verificalo en la hoja Movimientos.";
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
    else if(x==="prevMonth"){currentMonth=(currentMonth+11)%12;render()}
    else if(x==="nextMonth"){currentMonth=(currentMonth+1)%12;render()}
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
document.getElementById("connectExcelBtn").addEventListener("click",async()=>{
  const el=document.getElementById("connectionStatus");
  el.textContent="Probando envío…";
  try{
    await fetch(APP_CONFIG.apiUrl,{method:"POST",mode:"no-cors",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify({tipo:"gasto",fecha:"2026-09-25",motivo:"Supermercado",descripcion:"PRUEBA CONEXION V3",importe:1})});
    el.textContent="✓ Solicitud enviada. Buscá PRUEBA CONEXION V3 en Google Sheets.";
  }catch(e){ el.textContent="No se pudo enviar. Revisá Internet o la URL del despliegue."; }
});
document.getElementById("searchInput").addEventListener("input",render);

document.getElementById("dateInput").value=isoDate(new Date());
populateMotivos();
render();
