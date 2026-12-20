/* Solo funciones de presentación y agregados, sin escritura de datos de negocio. */
(function(){
  function tema(){
    try{return localStorage.getItem("gio_gestion_tema_v1")==="dark"?"dark":"light"}catch(e){return "light"}
  }
  function aplicar(t){
    document.documentElement.dataset.gioTheme=t;
    document.querySelectorAll("[data-gio-tema]").forEach(function(b){b.textContent=t==="dark"?"☀":"☾";b.setAttribute("aria-label",t==="dark"?"Cambiar a modo claro":"Cambiar a modo oscuro")});
  }
  aplicar(tema());
  document.addEventListener("click",function(e){
    if(!e.target.closest("[data-gio-tema]"))return;
    var t=tema()==="dark"?"light":"dark";
    try{localStorage.setItem("gio_gestion_tema_v1",t)}catch(err){}
    aplicar(t);
  });
  document.addEventListener("DOMContentLoaded",function(){aplicar(tema())});
  function variantes(p){
    return p.stockVar && Object.keys(p.stockVar).length
      ? Object.keys(p.stockVar).map(function(k){var v=p.stockVar[k];if(v===null||v===""||typeof v==="boolean")throw Error("Cantidad inválida");return Number(v)})
      : [Number(p.stock)];
  }
  function stock(productos){
    if(!Array.isArray(productos))throw Error("Catálogo inválido");
    var datos={productos:productos.length,unidades:0,agotados:0,bajos:0,variantes:0,variantesAgotadas:0,discrepancias:0};
    var ids=new Set();
    productos.forEach(function(p){
      if(!p||typeof p.id!=="string"||!p.id||ids.has(p.id))throw Error("IDs de producto inválidos o repetidos");
      ids.add(p.id);
      var v=variantes(p),total=v.reduce(function(a,n){if(!Number.isSafeInteger(n)||n<0)throw Error("Cantidad inválida");return a+n},0);
      if(!Number.isSafeInteger(Number(p.stock))||p.stock==null||p.stock===""||Number(p.stock)<0)throw Error("Stock inválido");
      if(total!==Number(p.stock))datos.discrepancias++;
      datos.unidades+=total;datos.variantes+=v.length;
      datos.variantesAgotadas+=v.filter(function(n){return n===0}).length;
      datos.bajos+=v.filter(function(n){return n>0&&n<=2}).length;
      if(total===0)datos.agotados++;
    });
    return datos;
  }
  window.GioGestion={stock:stock};
})();
