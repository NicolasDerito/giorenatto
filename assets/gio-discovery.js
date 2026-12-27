if(!document.querySelector("script[src*=gio-analytics]")){const a=document.createElement("script");a.src="/assets/gio-analytics.js?v=20261227r1";a.defer=true;document.head.append(a);}
(() => {
  const b=document.body,sku=b.dataset.sku,kind=b.dataset.category, live=document.getElementById('live');
  const root=location.origin, paths={"GIO-0265":"prendas/remera-lila-perrito-en-moto-gio-0265.html","GIO-0266":"prendas/remera-rosa-perrito-en-moto-gio-0266.html","GIO-0267":"prendas/vestido-amelia-baby-cotton-crudo-gio-0267.html","GIO-0268":"prendas/conjunto-ballerina-gio-0268.html","GIO-0269":"prendas/vestido-florcitas-gio-0269.html","GIO-0270":"prendas/ajuar-celeste-rosa-y-gris-talle-3-gio-0270.html"};
  const node=(tag,text)=>{const e=document.createElement(tag);if(text)e.textContent=text;return e};
  const photo=p=>p.img||p.colores?.find(c=>c.foto)?.foto||'';
  const combos=p=> (p.colores?.length?p.colores.map(c=>c.nombre):['']).flatMap(c=>(p.talles?.length?p.talles:['']).filter(t=>Number(p.stockVar?p.stockVar[c+'|'+t]:p.stock)>0).map(t=>[c,t]));
  const stock=p=>Number(p.precio)>0&&photo(p)&&combos(p).length>0;
  const price=p=>Math.ceil(Number(p.precio)*1.254751/100)*100; // mismo precio de lista que index.html
  const money=v=>new Intl.NumberFormat('es-AR',{style:'currency',currency:'ARS',maximumFractionDigits:0}).format(v);
  const kid=p=>{let ts=(p.talles||[]).map(String);return ts.some(t=>['8','10','12','14'].includes(t))||(!['Bodies','Enteritos','Ajuar'].includes(p.cat)&&ts.length>1&&ts.every(t=>['4','6','8','10','12','14'].includes(t))&&ts.some(t=>['4','6'].includes(t)));};
  fetch('/productos.json',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('catalog');return r.json()}).then(list=>{
    if(!Array.isArray(list))throw Error('catalog');
    if(sku){
      const p=list.find(x=>x.id===sku),buy=document.getElementById('buy');
      if(!p||!stock(p)){live.textContent='Esta prenda no está disponible en este momento. Consultanos o explorá otras opciones.';return;}
      const v=price(p);if(!Number.isFinite(v)||v<=0)throw Error('price');
      live.replaceChildren(node('strong',money(v)),node('div',money(Math.round(v*.8))+' por transferencia (20% OFF)'),node('div','3 cuotas sin interés de '+money(Math.round(v/3))));
      const choices=node('div','Disponibles: '+combos(p).map(([c,t])=>[c,t?'talle '+t:''].filter(Boolean).join(' · ')||'sin variantes').join(' | '));choices.className='variant-list';live.append(choices);
      buy.hidden=false;
      const struct=node('script');struct.type='application/ld+json';struct.textContent=JSON.stringify({'@context':'https://schema.org','@type':'Product','name':p.nombre,'description':p.desc,'sku':p.id,'image':[...new Set([photo(p),...(p.colores||[]).map(c=>c.foto),...(p.fotos||[])].filter(Boolean))].map(x=>new URL(x,root+'/').href),'offers':{'@type':'Offer','url':root+'/'+paths[p.id],'price':v,'priceCurrency':'ARS','availability':'https://schema.org/InStock','seller':{'@type':'Organization','name':'Giorenatto'}}});document.head.append(struct);
    } else if(kind){
      const items=list.filter(p=>stock(p)&&(kind==='bebe'?!kid(p):kind==='nino'?kid(p):p.cat===kind)).sort((a,b)=>b.id.localeCompare(a.id));
      live.textContent=items.length+' modelos disponibles. Elegí una prenda para consultar talles y comprar.';
      const grid=document.getElementById('cards');grid.replaceChildren(...items.map(p=>{const art=node('article'),a=node('a');a.href=paths[p.id]?'/'+paths[p.id]:'/?producto='+encodeURIComponent(p.id);const img=node('img');img.src='/'+photo(p);img.alt=p.nombre;img.width=600;img.height=750;img.loading='lazy';a.append(img,node('strong',p.nombre),node('span',money(price(p))+' · Ver talles →'));art.append(a);return art;}));
    }
  }).catch(()=>{live.textContent='No pudimos consultar el catálogo en este momento. Podés consultar por WhatsApp o intentar nuevamente.';});
})();
