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
  setOpen(desktop.matches);
  desktop.addEventListener('change', e=>setOpen(e.matches));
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
 help.hidden=false;
 function toggle(open,focus=true){
  panel.hidden=!open;launch.setAttribute("aria-expanded",String(open));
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
 const stop=new Set("a al bien buenas con cual cuales de del el en es esta estan estas este hay hola la las los me necesito para por puedo quiero se si son su sus tatu talla tallas talle tenes tienen tu un una unos unas vos venden venden stock disponible disponibles tienen precio sale cuanto busco favor saber saber".split(" "));
 function responder(text){
  const q=textoBusqueda(text).replace(/[^a-z0-9 -]/g," ").replace(/\s+/g," ").trim();
  if(!q)return "Escribime una prenda o tocá un tema para empezar.";
  if(/(^| )(envio|envios|correo|entrega|entregas|envian|mandan)( |$)/.test(q))return "Hacemos envíos a todo el país. El costo se calcula con tu provincia y código postal antes de pagar. También podés retirar sin cargo en Quilmes.";
  if(/(^| )(retiro|retirar|retirolo|local|direccion|ubicacion|quilmes)( |$)/.test(q))return "Podés retirar sin cargo en Outlet Quilmes, local G1, Av. Hipólito Yrigoyen 85. La tienda te avisa cuando tu pedido está listo.";
  if(/(^| )(pago|pagos|pagar|transferencia|cuotas|mercado pago)( |$)/.test(q))return "Podés pagar online con Mercado Pago o coordinar por WhatsApp una transferencia con 20% de descuento en prendas. La ficha muestra los dos importes antes de agregar al carrito.";
  if(/(^| )(cambio|cambios|devolucion)( |$)/.test(q))return "Hay cambios por talle o modelo dentro de 15 días, con etiqueta y sin uso. Para coordinar, escribinos por WhatsApp.";
  if(/^(stock|disponibles?|hay stock)$/.test(q))return "Decime el nombre o tipo de prenda. Por ejemplo: «ajuar celeste» o «enterito 3-6».";
  if(/^(talles?|tallas?|guia de talles)( |$)/.test(q)&&q.split(" ").length<=4){accion("Abrir guía de talles",()=>{toggle(false,false);abrirTalles();});return "Los talles varían según el modelo. Mirá la guía de medidas o escribime el nombre de la prenda para ver qué talles tiene.";}
  const terms=q.split(" ").filter(x=>x.length>1&&!stop.has(x)).map(x=>({bodys:"body",bodis:"body",enteritos:"enterito",ajuares:"ajuar"}[x]||x));
  let opciones=terms.length?PRODUCTOS.filter(enVenta).filter(p=>{
    const colores=p.colores?.length?p.colores.map(c=>c.nombre):[""];
    const talles=p.talles?.length?p.talles:[""];
    return colores.some(color=>talles.some(talle=>{
      if(Number(stockCombo(p,color,talle))<=0)return false;
      const t=textoBusqueda([p.nombre,p.cat,color,talle,talleVisible(p,talle)].join(" "));
      return terms.every(k=>t.includes(k)||k==="body"&&t.includes("bodies"));
    }));
  }).slice(0,3):[];
  if(opciones.length){
    opciones.forEach(p=>accion("Ver "+p.nombre,()=>{toggle(false,false);abrirModal(p.id);}));
    return "Encontré estas opciones con stock en el catálogo:\n"+opciones.map(p=>{
      const ts=(p.talles||[]).filter(t=>hayVariante(p,t)).map(t=>talleVisible(p,t));
      return "• "+p.nombre+(ts.length?" · "+ts.join(", "):"")+" · "+fmt(precioLista(p));
    }).join("\n")+"\nAbrí la ficha para confirmar el color y talle.";
  }
  if(/^(hola|buenas|gracias|buenos dias|buenas tardes)$/.test(q))return "¡Hola! Puedo ayudarte con stock, talles, envíos, retiro o medios de pago.";
  return "No encontré una respuesta segura para eso. Probá con el nombre de una prenda o tocá «Prefiero hablar por WhatsApp» para que te ayude una persona.";
 }
 function consulta(text){
   agregarBurbuja(text,true);
   const before=log.children.length;
   const respuesta=responder(text);
   const acciones=[...log.children].slice(before);
   agregarBurbuja(respuesta,false);
   acciones.forEach(n=>log.append(n));while(log.children.length>24)log.firstElementChild.remove();log.scrollTop=log.scrollHeight;
 }
 form.addEventListener("submit",e=>{e.preventDefault();const text=input.value.trim();if(!text)return;input.value="";consulta(text);});
 help.querySelectorAll("[data-help-topic]").forEach(b=>b.addEventListener("click",()=>consulta(b.dataset.helpTopic)));
 document.getElementById("gioHelpHuman")?.addEventListener("click",()=>waConsulta());
})();
