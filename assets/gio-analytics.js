/* Medición opcional de Giorenatto; modo de consentimiento básico, sin publicidad. */
(() => {
 "use strict";
 if(window.__gioAnalyticsReady)return;
 window.__gioAnalyticsReady=true;
 const ID="G-5XV99WXSMK",KEY="gio_analytics_choice_v1",TTL=180*86400000;
 const allowedHost=["giorenatto.com.ar","www.giorenatto.com.ar"].includes(location.hostname);
 const acceptedParams=new Set(["producto","categoria","edad","nuevos","utm_source","utm_medium","utm_campaign","utm_content","utm_term"]);
 // Do not initialise tags in management pages, on payment-return URLs or arbitrary page paths.
 const isPublic=/^\/(?:index\.html|nosotros\.html|ropa-bebes\.html|ropa-kids\.html|bodies-bebe\.html|ajuares-bebe\.html|vestidos-infantiles\.html|ideas-para-reyes\.html|cambios-y-devoluciones\.html|medicion\.html)?$|^\/prendas\/[a-z0-9-]+\.html$/.test(location.pathname);
 if(!allowedHost||!isPublic)return;
 const blockKey="ga-disable-"+ID;
 window[blockKey]=true;
 let active=false, initialized=false, panel, status;
 const read=()=>{try{const v=JSON.parse(localStorage.getItem(KEY)||"null");return v&&["yes","no"].includes(v.choice)&&Date.now()-v.ts<TTL&&Date.now()>=v.ts?v.choice:null;}catch{return null;}};
 const persist=choice=>{try{localStorage.setItem(KEY,JSON.stringify({choice,ts:Date.now()}));return read()===choice;}catch{return false;}};
 const eraseCookies=()=>{
   for(const name of document.cookie.split(";").map(c=>c.split("=")[0].trim()).filter(n=>n==="_ga"||n.startsWith("_ga_"))){
    for(const d of ["","; domain=giorenatto.com.ar","; domain=.giorenatto.com.ar","; domain="+location.hostname])document.cookie=name+"=; Max-Age=0; path=/; SameSite=Lax; Secure"+d;
   }
 };
 const safePage=location.origin+location.pathname;
 const campaign={};const urlParams=new URLSearchParams(location.search);
 const campaignFields={utm_source:["instagram","facebook","whatsapp","google"],utm_medium:["organic_social","organic","referral"],utm_campaign:["reyes_2027","verano_2027","nuevos_ingresos"],utm_content:["story_florcitas","story_waffle","reel_perrito","story_rayas","story_rosa","carousel_looks"]};
 const fieldNames={utm_source:"campaign_source",utm_medium:"campaign_medium",utm_campaign:"campaign_name",utm_content:"campaign_content"};
 for(const [key,allowed] of Object.entries(campaignFields)){const value=urlParams.get(key);if(allowed.includes(value))campaign[fieldNames[key]]=value;}

 let safeRef="";
 try{if(document.referrer){const r=new URL(document.referrer);if(r.protocol==="https:"||r.protocol==="http:")safeRef=r.origin;}}catch{}
 const adDenied={ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied"};
 const safeId=v=>typeof v==="string"&&/^GIO-\d{4,6}$/.test(v)?v:undefined;
 const safeNumber=v=>Number.isFinite(Number(v))&&Number(v)>=0&&Number(v)<=1e9?Number(v):undefined;
 const item=(p={})=>{
   const id=safeId(p.item_id);if(!id)return null;
   const o={item_id:id};const v=safeNumber(p.price??p.value);if(v!==undefined)o.price=v;
   const q=safeNumber(p.quantity??1);if(q&&q<=100)o.quantity=q;
   return o;
 };
 const fire=(name,data)=>{if(!active||read()!=="yes"||window[blockKey]||typeof window.gtag!=="function")return;window.gtag("event",name,{...data,send_to:ID,page_location:safePage,page_referrer:safeRef});};
 window.gioAnalyticsTrack=(n,p={})=>{
  if(!active||read()!=="yes")return;
  if(n==="view_item"||n==="add_to_cart"){const i=item(p);if(!i)return;const d={items:[i],currency:"ARS"};if(i.price!==undefined)d.value=i.price;fire(n,d);}
  else if(n==="begin_checkout"){const items=(Array.isArray(p.items)?p.items:[]).map(item).filter(Boolean);if(items.length){const d={items,currency:"ARS"};if(items.every(x=>x.price!==undefined))d.value=items.reduce((a,b)=>a+b.price*(b.quantity||1),0);fire(n,d);}}
  else if(n==="whatsapp_click"){const origin=["producto","consulta","pedido","catalogo","coleccion"].includes(p.origen)?p.origen:"consulta";const i=safeId(p.item_id);fire(n,i?{origen:origin,item_id:i}:{origen:origin});}
 };
 const validLocation=()=>[...new URLSearchParams(location.search).keys()].every(k=>acceptedParams.has(k));
 function enable(){
  if(read()!=="yes"||!validLocation()||active)return;
  window[blockKey]=false;
  active=true;
  if(!initialized){
   initialized=true;
   window.dataLayer=window.dataLayer||[];
   window.gtag=window.gtag||function(){window.dataLayer.push(arguments);};
   window.gtag("consent","default",{...adDenied,analytics_storage:"denied"});
   window.gtag("consent","update",{...adDenied,analytics_storage:"granted"});
   window.gtag("set",{allow_google_signals:false,allow_ad_personalization_signals:false,ads_data_redaction:true,url_passthrough:false});
   window.gtag("js",new Date());
   window.gtag("config",ID,{send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,cookie_update:false,cookie_expires:180*86400,cookie_flags:"SameSite=Lax;Secure",page_location:safePage,page_referrer:safeRef,...campaign});
   const script=document.createElement("script");script.async=true;script.id="gioGoogleAnalytics";script.src="https://www.googletagmanager.com/gtag/js?id="+ID;document.head.append(script);
  }else window.gtag("consent","update",{...adDenied,analytics_storage:"granted"});
  fire("page_view",{page_title:document.title.substring(0,150),...campaign});
  const product=safeId(document.body.dataset.sku);
  if(product)window.gioAnalyticsTrack("view_item",{item_id:product});
 }
 function disable(){active=false;window[blockKey]=true;eraseCookies();}
 function close(){if(panel)panel.hidden=true;}
 function choice(value){
  if(value==="no")disable();
  if(!persist(value)){disable();status.textContent="No pudimos guardar tu elección. La medición queda desactivada.";return;}
  if(value==="yes")enable();
  close();
 }
 const el=(tag,text,cls)=>{const x=document.createElement(tag);if(text)x.textContent=text;if(cls)x.className=cls;return x;};
 function open(focus=false){
  panel.hidden=false;
  status.textContent=read()==="yes"?"La medición está habilitada. Podés rechazarla en cualquier momento.":read()==="no"?"La medición está desactivada. Podés habilitarla si querés.":"Elegí si querés permitir la medición.";
  if(focus)panel.querySelector("button").focus();
 }
 const css=el("style");css.textContent=`
 #gioConsent[hidden]{display:none!important}
 #gioConsent{position:fixed;left:16px;bottom:16px;z-index:74;max-width:360px;width:calc(100% - 32px);padding:14px 16px;border:1px solid #e3d7d5;border-radius:10px;background:#fffdf9;color:#49373b;font:500 13px/1.45 system-ui,sans-serif;box-shadow:0 8px 30px #38212c24;text-align:left}
 #gioConsent strong{display:block;font:600 18px/1.2 Georgia,serif;margin-bottom:5px}
 #gioConsent p{margin:6px 0;color:#65585b}
 #gioConsent a{text-decoration:underline;color:#805465}
 .gioConsentActions{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:10px}
 .gioConsentActions button{min-height:44px;padding:8px 6px;border:1px solid #80636b;border-radius:6px;background:#fff;color:#584045;font:700 13px/1.2 system-ui,sans-serif;cursor:pointer}
 .gioConsentActions button:hover{background:#f5ecee}
 #gioConsent button:focus-visible,#gioConsentPref:focus-visible{outline:2px solid #965d71;outline-offset:3px}
 #gioConsentPref{border:0;background:none;text-decoration:underline;text-underline-offset:3px;font:600 .8rem system-ui,sans-serif;cursor:pointer;color:inherit;padding:8px}
 .gioConsentFooter{margin-top:14px;padding:6px;text-align:center;font:500 .78rem system-ui,sans-serif}
 .gioConsentFooter a{color:inherit;text-decoration:underline}
 body.bloqueo-scroll #gioConsent,body:has(#drawer.open) #gioConsent,body:has(#modalOv.open) #gioConsent,body:has(#tallesOv.open) #gioConsent{display:none!important}
 @media(max-width:620px){#gioConsent{left:8px;bottom:8px;width:calc(100% - 16px);max-width:none;padding:10px 12px}#gioConsent strong{font-size:16px}}
 `;
 document.head.append(css);
 panel=el("aside");panel.id="gioConsent";panel.hidden=true;panel.setAttribute("aria-label","Preferencias de medición");
 panel.append(el("strong","Tu privacidad importa"),el("p","Usamos Google Analytics solo si aceptás, para mejorar la tienda. Podés comprar igual sin permitirlo."));
 const policy=el("a","Más sobre la medición y privacidad");policy.href="/medicion.html";panel.append(policy);
 status=el("p");status.setAttribute("role","status");panel.append(status);
 const actions=el("div",null,"gioConsentActions");
 const no=el("button","Rechazar");no.type="button";no.addEventListener("click",()=>choice("no"));
 const yes=el("button","Aceptar medición");yes.type="button";yes.addEventListener("click",()=>choice("yes"));actions.append(no,yes);panel.append(actions);document.body.append(panel);
 const footer=el("div",null,"gioConsentFooter");const pref=el("button","Preferencias de medición");pref.id="gioConsentPref";pref.type="button";pref.addEventListener("click",()=>open(true));const link=el("a","Privacidad y medición");link.href="/medicion.html";footer.append(pref,document.createTextNode(" · "),link);(document.querySelector("footer")||document.body).append(footer);
 document.addEventListener("click",event=>{const a=event.target.closest?.("a[href]");if(!a||a.hasAttribute("onclick"))return;try{if(new URL(a.href).hostname==="wa.me")window.gioAnalyticsTrack("whatsapp_click",{origen:document.body.dataset.sku?"producto":document.body.dataset.category?"coleccion":"consulta",item_id:document.body.dataset.sku});}catch{}},true);
 window.addEventListener("storage",e=>{if(e.key!==KEY)return;if(read()==="yes"){enable();close();}else{disable();if(!read())open();else close();}});
 if(read()==="yes"){enable();close();}else{disable();if(read()!=="no")open();}
 if(location.hash==="#medicion")open(true);
})();
