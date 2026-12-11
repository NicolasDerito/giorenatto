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
  nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{if(a.getAttribute('href')==='#arriba'){window.gio5SelectedCategory='';document.querySelectorAll('.cat-group').forEach(g=>g.style.display='');}if(!desktop.matches)setOpen(false)}));
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!nav.hidden&&(!desktop.matches||nav.contains(document.activeElement)||document.activeElement===toggle)){setOpen(false);toggle.focus()}});
 }
 const searchBtn=document.getElementById('gio5-search-btn');
 if(searchBtn)searchBtn.addEventListener('click',()=>{
  const searchBox=document.querySelector('.gio5-search'),q=document.getElementById('search');
  if(!searchBox||!q)return;
  const open=searchBox.classList.toggle('is-open');
  searchBtn.setAttribute('aria-expanded',String(open));
  if(open)q.focus();else q.blur();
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
function gio5Filtrar(cat){
 try{
  const classes={Accesorios:['Juguetes','Medias','Mantas']};window.gio5SelectedCategory=cat||'';
  const names=classes[cat]||[cat];
  document.querySelectorAll('.cat-group').forEach(group=>{const key=group.id.replace('cat-','');const shown=!cat||names.some(n=>n.toLowerCase().normalize('NFD').replace(/[^a-z]/g,'')===key);group.style.display=shown?'':'none'});
  const section=document.getElementById('catalogo');section?.scrollIntoView({behavior:'smooth'});
  document.querySelectorAll('.gio5-cat').forEach(a=>a.classList.toggle('is-selected',a.textContent.trim().startsWith(cat==='Bodies'?'Bodys':cat)));
 }catch(err){console.warn('Filtro de categorías:',err)}
}
// Reapply selected category if the admin JSON rerenders the list.
const gio5Observer=new MutationObserver(()=>{const cat=window.gio5SelectedCategory;if(!cat)return;const cats=cat==='Accesorios'?['Juguetes','Medias','Mantas']:[cat];document.querySelectorAll('.cat-group').forEach(el=>{el.style.display=cats.some(n=>'cat-'+n.toLowerCase().normalize('NFD').replace(/[^a-z]/g,'')===el.id)?'':'none'})});
const gio5Groups=document.getElementById('grupos');if(gio5Groups)gio5Observer.observe(gio5Groups,{childList:true});
