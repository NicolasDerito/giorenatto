/* Giorenatto 5.0 staging UX extras — no remote purchases */
(function(){
 const nav=document.getElementById('gio5-menu'); const toggle=document.getElementById('gio5-menu-btn');
 if(toggle && nav){
  const desktop=matchMedia('(min-width: 621px)');
  const setOpen=open=>{
   nav.hidden=!open;nav.classList.toggle('is-open',open);
   toggle.setAttribute('aria-expanded',String(open));
   toggle.setAttribute('aria-label',open?'Cerrar menú':'Abrir menú');
  };
  setOpen(false);
  desktop.addEventListener('change', ()=>setOpen(false));
  toggle.addEventListener('click',()=>setOpen(nav.hidden));
  nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{
   if(!desktop.matches){setOpen(false);toggle.focus({preventScroll:true});}
  }));
  document.addEventListener('click',e=>{
   if(!desktop.matches&&!nav.hidden&&!nav.contains(e.target)&&!toggle.contains(e.target))setOpen(false);
  });
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!nav.hidden&&(!desktop.matches||nav.contains(document.activeElement)||document.activeElement===toggle)){setOpen(false);toggle.focus()}});
 }
 const searchBtn=document.getElementById('gio5-search-btn');
 if(searchBtn)searchBtn.addEventListener('click',()=>{
  const searchBox=document.querySelector('.gio5-search'),q=document.getElementById('search');
  if(!searchBox||!q)return;
  const open=searchBox.classList.toggle('is-open');
  searchBtn.setAttribute('aria-expanded',String(open));
  if(open){if(nav&&!nav.hidden&&matchMedia('(max-width: 620px)').matches)toggle?.click();q.focus();}else q.blur();
 });
 // Fallbacks for missing original product imagery. Do NOT represent these as real merchandise.
 document.addEventListener('error',e=>{const im=e.target;if(!(im instanceof HTMLImageElement)||im.dataset.gio5Fallback)return;if((im.getAttribute('src')||'').includes('assets/products/')){im.dataset.gio5Fallback='true';im.src='assets/foto-pendiente.svg';im.classList.add('gio5-missing')}},true);
 document.querySelectorAll('img[src*="assets/products/"]').forEach(im=>{if(im.complete&&!im.naturalWidth){im.dispatchEvent(new Event('error'))}});
 // PRODUCTOS is declared later in the page's classic inline script; wait until parsing completes.
 document.addEventListener('DOMContentLoaded',()=>{
  const categoryMap={Bodies:['Bodies'],Conjuntos:['Conjuntos'],Enteritos:['Enteritos'],Vestidos:['Vestidos'],Accesorios:['Juguetes','Medias','Mantas']};
  const stockOf=p=>Object.values(p.stockVar||{}).length?Object.values(p.stockVar).reduce((n,v)=>n+(Number(v)||0),0):Number(p.stock)||0;
  const timers=[];
  document.querySelectorAll('.gio5-cat').forEach(card=>{const img=card.querySelector('img');if(!img)return;const label=(card.getAttribute('aria-label')||'').replace('Explorar ','');const names=categoryMap[label]||[];const products=PRODUCTOS.filter(p=>names.includes(p.cat)&&stockOf(p)>0).map(p=>({src:p.colores?.find(c=>c.foto)?.foto||p.img,name:p.nombre})).filter(p=>p.src&&!p.src.includes('foto-pendiente.svg'));if(!products.length)return;let index=-1;const show=()=>{index=(index+1)%products.length;const p=products[index];img.src=p.src;img.alt=p.name;img.dataset.stockPhoto='true'};show();if(products.length>1)timers.push(setInterval(show,3000));});
  window.addEventListener('pagehide',()=>timers.forEach(clearInterval),{once:true});
 });
})();

// Osito: buscador guiado local. No envía ni guarda los mensajes.
(function(){
 const help=document.getElementById("gioHelp"), launch=document.getElementById("gioHelpLaunch"), panel=document.getElementById("gioHelpPanel");
 const form=document.getElementById("gioHelpForm"), input=document.getElementById("gioHelpInput"), log=document.getElementById("gioHelpLog");
 if(!help||!launch||!panel||!form||!input||!log)return;
 const close=document.getElementById("gioHelpClose");
 const fallback=document.querySelector(".flotantes .wa-float");
 if(fallback)fallback.hidden=true;
 const oso=launch.querySelector(".gio-bear-dance");let frame=0;
 function bailar(){
  if(!oso||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  cancelAnimationFrame(frame);oso.classList.remove("is-dancing");
  frame=requestAnimationFrame(()=>{frame=requestAnimationFrame(()=>oso.classList.add("is-dancing"));});
 }
 oso?.addEventListener("animationend",e=>{if(e.animationName==="gio-bear-frames")oso.classList.remove("is-dancing");});
 help.hidden=false;
 bailar();
 launch.addEventListener("pointerenter",bailar);
 function toggle(open,focus=true){
  panel.hidden=!open;launch.setAttribute("aria-expanded",String(open));if(open)bailar();
  if(focus)(open?close:launch)?.focus({preventScroll:true});
 }
 launch.addEventListener("click",()=>toggle(panel.hidden));
 close?.addEventListener("click",()=>toggle(false));
 document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!panel.hidden&&help.contains(document.activeElement))toggle(false);});
 document.addEventListener("click",e=>{if(!panel.hidden&&!help.contains(e.target))toggle(false,false);});
 if(matchMedia("(hover:hover) and (pointer:fine)").matches){
  launch.addEventListener("pointermove",e=>{const b=launch.getBoundingClientRect();launch.style.setProperty("--gio-tilt",(Math.max(-7,Math.min(7,(e.clientX-b.left-b.width/2)/5)))+"deg");});
  launch.addEventListener("pointerleave",()=>launch.style.removeProperty("--gio-tilt"));
 }
 function agregarBurbuja(text,o){
  const e=document.createElement("p");e.className="gio-help-bubble"+(o?" is-visitor":"");e.textContent=text;log.append(e);
  while(log.children.length>24)log.firstElementChild.remove();
  log.scrollTop=log.scrollHeight;
 }
 function accion(label,fn){
  const b=document.createElement("button");b.type="button";b.className="gio-help-action";b.textContent=label;b.addEventListener("click",fn);log.append(b);log.scrollTop=log.scrollHeight;
 }
 const aliases={bodys:"body",bodis:"body",bodies:"body",enteritos:"enterito",ajuares:"ajuar",mantas:"manta",vestidos:"vestido",remeras:"remera",conjuntos:"conjunto",pantalones:"pantalon"};
 const stop=new Set("a al algo alguna algunas alguno algunos ahi bien buena buenas busco buscaba busca buscame con cual cuales cuesta cuesta de del decime donde el ella en es esta estan estas este hay hola idea ideas la las le lindo lo los mandame marcamelo me menos mi mira mirame modelo mostra mostrame necesitas necesito para por podes podrias precio prendas presentame puedo que queres queria quiero recomendacion recomendaciones recomendame recomendar regalo regalar se si son stock sugerime talle talles talla tallas tenes tienen tu un una unas unos ustedes vende venden ver vez vos cuanto sale hasta desde mejor muestra gustaria bueno paso puedes podés argentina pesos rs mil porfa favor disponible disponibles".split(" "));
 const regaloCats=["Ajuar","Conjuntos","Enteritos","Mantas"];
 let contexto=null,modo="";
 function precioTope(q){
  const found=q.match(/(?:hasta|menos de|presupuesto(?: de)?|\$)\s*\$?\s*(\d[\d.,]*)\s*(mil|k)?\b/i)||q.match(/^(\d[\d.,]*)\s*(mil|k)\b/i);
  if(!found)return 0;
  const n=Number(found[1].replace(/[.,]/g,""));
  return n>0? n*(found[2]?1000:1):0;
 }
 function opcionesProducto(p,terms,talle){
  const colores=p.colores?.length?p.colores.map(c=>c.nombre):[""];
  const talles=p.talles?.length?p.talles:[""];
  const out=[];
  colores.forEach(c=>talles.forEach(t=>{
   const v=talleVisible(p,t);
   const guiaMeses=!esNino(p)&&TALLE_EQ[String(t)]?textoBusqueda(TALLE_EQ[String(t)]):"";
   if(Number(stockCombo(p,c,t))<=0||talle&&textoBusqueda(v)!==talle&&textoBusqueda(t)!==talle&&guiaMeses!==talle)return;
   const corpus=textoBusqueda([p.nombre,p.cat,c,t,v].join(" "));
   if(terms.every(k=>corpus.includes(k)||k==="body"&&corpus.includes("bodies")))out.push({color:c,talle:v});
  }));
  return out;
 }
 function tarjeta(p,variantes){
   const e=document.createElement("div");e.className="gio-help-card";
   const raw=p.img||p.colores?.find(c=>c.foto)?.foto;
   let u;try{u=new URL(raw,location.href)}catch{}
   const im=document.createElement(u?.origin===location.origin&&u.pathname.startsWith("/assets/products/")?"img":"span");
   im.className="gio-help-thumb";
   if(im.tagName==="IMG"){im.src=u.href;im.alt="";im.loading="lazy";}
   const txt=document.createElement("div"), title=document.createElement("strong"), meta=document.createElement("small");
   title.textContent=p.nombre;
   const details=[...new Set(variantes.map(({color,talle})=>[color,talle].filter(Boolean).join(" · ")).filter(Boolean))];
   meta.textContent=[fmt(precioLista(p)),...details.slice(0,2)].join(" · ");
   txt.append(title,meta);
   const open=document.createElement("button");open.type="button";open.className="gio-help-action";open.textContent="Ver prenda";open.setAttribute("aria-label","Ver "+p.nombre);
   open.addEventListener("click",()=>{toggle(false,false);abrirModal(p.id);});
   e.append(im,txt,open);log.append(e);
 }
 function responder(text){
  const raw=textoBusqueda(text).replace(/[–—]/g,"-").replace(/\s+/g," ").trim();
  const q=raw.replace(/[^a-z0-9 -]/g," ").replace(/\s+/g," ").trim();
  const pedirGuia=/^(talles?|tallas?|guia de talles)$/.test(q);
  if(!q)return ["Contame qué buscás, o tocá «Ideas de regalo»."];
  if(/\b(cambios?|devolucion)\b/.test(q))return ["¿No le quedó? Hay cambios de talle o modelo dentro de 15 días, con etiqueta y sin uso. El equipo te ayuda a coordinar por WhatsApp."];
  if(/\b(seguimiento|mi pedido|mi compra|tracking)\b/.test(q))return ["No puedo ver pedidos ni datos personales. El equipo puede revisar tu compra por WhatsApp."];
  if(/\b(envios?|correo|entregas?|envian|mandan|despacho)\b/.test(q))return ["Enviamos a todo el país. En la compra podés calcular el costo con provincia y código postal antes de pagar. Si estás cerca, también podés retirar sin cargo en Quilmes."];
  if(/\b(retiro|retirar|direccion|ubicacion|local)\b/.test(q))return ["Retirás sin cargo en Outlet Quilmes, local G1, Av. Hipólito Yrigoyen 85. Te avisan cuando tu pedido esté listo."];
  if(/\b(pagos?|pagar|transferencia|cuotas|mercado pago)\b/.test(q))return ["En cada ficha ves el precio de lista y el de transferencia por separado. Podés pagar online con Mercado Pago o coordinar por WhatsApp una transferencia con 20% de descuento en prendas."];
  if(pedirGuia){return ["Los talles cambian según el modelo. Podés comparar las medidas en la guía o decirme qué prenda y talle estás buscando.",null,true];}
  if(/^(tengo un presupuesto|por presupuesto)$/.test(q)){
    modo=contexto?.gift?"regalo":"presupuesto";
    return ["¿Hasta cuánto querés gastar? Por ejemplo: «hasta $25.000». Si sabés el talle o el tipo de prenda, agregalo y te muestro opciones."];
  }
  if(/^(stock|disponibles?|hay stock|hola|buenas|gracias|buenos dias|buenas tardes)$/.test(q))return ["Decime qué estás buscando. Por ejemplo: «ajuar celeste», «enterito 3-6 meses» o «regalo para recién nacido hasta $25.000»."];
  let tope=precioTope(raw);
  const range=q.match(/\b(0|3|6|9|12|18|24)\s*(?:a|-)\s*(3|6|9|12|18|24|36)\s*(?:m|meses)?\b/);
  const numero=q.match(/\b(?:talle|talla|numero|num)\s*(\d{1,2})\b/);
  let talle=numero?numero[1]:range?range[1]+"-"+range[2]+"m":/\b(rn|recien nacido|recien nacida)\b/.test(q)?"rn":"";
  let gift=modo==="regalo"||/\b(regal[oa]r?|regalito|nacimiento|baby shower|primer regalo)\b/.test(q);
  let query=q.replace(/\b(recien nacido|recien nacida|rn|baby shower)\b/g," ");
  if(range)query=query.replace(range[0]," ");
  let terms=query.split(" ").filter(x=>x.length>1&&!stop.has(x)&&!/^[0-9-]+$/.test(x)&&!/^\d+[km]$/.test(x)&&x!=="meses").map(x=>aliases[x]||x);
  if(contexto&&(modo||tope||talle)&&terms.length===0&&!/\b(regalo|regalito)\b/.test(q)){talle=talle||contexto.talle;gift=gift||contexto.gift;terms=contexto.terms;}
  modo="";
  if(!terms.length&&!talle&&!gift&&!tope)return ["Para recomendarte algo, necesito un dato más: el talle, qué tipo de prenda buscás o cuánto querés gastar. Si preferís hablar con alguien, tenés WhatsApp acá abajo."];
  if(!gioCatalogListo)return ["Todavía no pude confirmar el stock del catálogo. Podés intentar de nuevo en un momento o consultar por WhatsApp."];
  contexto={talle,gift,terms};
  const productos=PRODUCTOS.filter(enVenta).filter(p=>!tope||precioLista(p)<=tope).map(p=>[p,opcionesProducto(p,terms,talle)]).filter(([,v])=>v.length);
  if(gift&&!terms.length)productos.sort(([a],[b])=>(Number(!regaloCats.includes(a.cat))-Number(!regaloCats.includes(b.cat)))||precioLista(a)-precioLista(b));
  else if(tope)productos.sort(([a],[b])=>precioLista(a)-precioLista(b));
  const seleccion=productos.slice(0,3);
  if(!seleccion.length)return ["No veo opciones con stock que cumplan esos filtros. Si tenés flexibilidad, probemos otro talle o presupuesto. También podés preguntarle al equipo por WhatsApp."];
  return [(gift?"Para regalar, miraría estas opciones":"Encontré estas opciones con stock")+(tope?" hasta "+fmt(tope)+" a precio de lista":"")+". Tocá «Ver prenda» para elegir el talle o el color.",seleccion];
 }
 function consulta(text){
   agregarBurbuja(text,true);
   const [mensaje,productos,guia]=responder(text);
   agregarBurbuja(mensaje,false);
   if(guia)accion("Abrir guía de talles",()=>{toggle(false,false);abrirTalles();});
   productos?.forEach(([p,v])=>tarjeta(p,v));
   while(log.children.length>24)log.firstElementChild.remove();log.scrollTop=log.scrollHeight;
 }
 form.addEventListener("submit",e=>{e.preventDefault();const text=input.value.trim();if(!text)return;input.value="";consulta(text);});
 help.querySelectorAll("[data-help-topic]").forEach(b=>b.addEventListener("click",()=>consulta(b.dataset.helpTopic)));
 document.getElementById("gioHelpHuman")?.addEventListener("click",()=>waConsulta());
})();
