/* heben.com.ar · ya-en-carrito · documentación en la copia local del tag */
(function () {
  if (window.__HBN_YACARRITO__) return;
  window.__HBN_YACARRITO__ = 1.1;

  var ES_TALLE = /^\d{2}(\/\d{2})?$/;

  function evento(nombre, datos) {
    try { (function () { window.dataLayerTN.push(arguments); })("event", nombre, datos || {}); } catch (e) {}
  }

  var form = document.querySelector("form.js-product-form");
  if (!form) return;
  var inp = form.querySelector('input[name="add_to_cart"]');
  var boton = form.querySelector(".js-addtocart");
  var id = inp && String(inp.value || "").replace(/\D/g, "");
  if (!id || !boton || !boton.parentNode) return;

  var s = document.createElement("style");
  s.textContent =
    ".hbn-yc{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:0 0 10px;padding:10px 12px;border:1px solid #cfe3d3;background:#f1f8f2;border-radius:8px;font-size:13px;line-height:1.3;color:#1a1a1a;text-align:left}" +
    ".hbn-yc i{font-style:normal;font-weight:800;color:#1c7a3a;margin-right:6px}" +
    ".hbn-yc b{font-weight:700}" +
    ".hbn-yc a{color:#1a1a1a!important;font-weight:700;text-decoration:underline!important;white-space:nowrap;cursor:pointer}";
  document.head.appendChild(s);

  var caja = null, visto = false, ultimo = "";

  /* Talles de este producto que están en el carrito, sin repetir. */
  function talles() {
    var filas = document.querySelectorAll('.js-cart-item[data-store="cart-item-' + id + '"]');
    if (!filas.length) return null;
    var out = [];
    for (var i = 0; i < filas.length; i++) {
      var sm = filas[i].querySelector('[data-component="name.short-variant-name"]');
      var m = /\(([^()]*)\)/.exec(String((sm && sm.textContent) || ""));
      var t = m ? m[1].split(",").pop().replace(/\s+/g, "") : "";
      if (ES_TALLE.test(t) && out.indexOf(t) < 0) out.push(t);
    }
    out.sort();
    return out;
  }

  function abrirCarrito(e) {
    e.preventDefault();
    evento("hbn_ya_carrito_clic");
    var a = document.querySelector('a.js-open-cart[data-toggle="#modal-cart"], a.js-modal-open[data-toggle="#modal-cart"]');
    if (a) a.click();
  }

  function pintar() {
    var ts = talles();
    var clave = ts ? "s:" + ts.join(",") : "";
    if (clave === ultimo) return;
    ultimo = clave;
    if (!ts) { if (caja && caja.parentNode) caja.parentNode.removeChild(caja); return; }
    if (!caja) {
      caja = document.createElement("div");
      caja.className = "hbn-yc";
      caja.innerHTML = "<span><i>\u2713</i><span class='hbn-yc-t'></span></span><a href='#'>Ver carrito</a>";
      caja.querySelector("a").addEventListener("click", abrirCarrito);
    }
    var txt = caja.querySelector(".hbn-yc-t");
    txt.textContent = "Ya lo tenés en tu carrito";
    if (ts.length) {
      txt.appendChild(document.createTextNode(" en talle "));
      var b = document.createElement("b");
      b.textContent = ts.length > 1 ? ts.slice(0, -1).join(", ") + " y " + ts[ts.length - 1] : ts[0];
      txt.appendChild(b);
    }
    if (!caja.parentNode) boton.parentNode.insertBefore(caja, boton);
    if (!visto) { visto = true; evento("hbn_ya_carrito_ver"); }
  }

  var pend = null;
  function luego() { if (pend) return; pend = setTimeout(function () { pend = null; try { pintar(); } catch (e) {} }, 250); }

  try { pintar(); } catch (e) {}

  /* El carrito cambia sin recargar (agregar, quitar): se vuelve a mirar.
     Se observa el contenedor del carrito; si no está, no se observa nada y
     el aviso se actualiza en la próxima página. */
  var raiz = document.getElementById("modal-cart") || document.querySelector(".js-ajax-cart-list");
  if (raiz && window.MutationObserver) new MutationObserver(luego).observe(raiz, { childList: true, subtree: true });
})();
