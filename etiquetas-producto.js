/* heben.com.ar · etiquetas sobre la foto en los listados: "6 cuotas sin interés" y "Cuero argentino" */
(function () {
  "use strict";
  if (window.__HBN_ETIQUETAS__) return;
  window.__HBN_ETIQUETAS__ = 1;

  /* ---- lo único que hay que tocar ---- */
  var CUOTAS_FIN = "2026-12-25T23:59:59-03:00";   /* pasada esta fecha, la de cuotas no sale más */
  var CUOTAS_MINIMO = 100000;                     /* pesos */
  var GAMUZA_DE_CUERO = ["AMBAR", "CERES", "ESTELLE", "RUMBA"];  /* dato del dueño, 17-dic-2026 */

  var hayCuotas = Date.now() <= new Date(CUOTAS_FIN).getTime();
  var css =
    ".hbn-et{position:absolute;right:8px;z-index:50;pointer-events:none;font-family:inherit;font-weight:700}" +
    ".hbn-et-6{right:4px;top:8px;padding:5px 6px;border-radius:6px;background:#c41828;color:#fff;font-size:10px;line-height:1.2;text-align:center}" +
    ".hbn-et-c{right:4px;bottom:8px;padding:2px;background:rgba(255,255,255,.85);color:#6b4423;font-size:10px;line-height:1.15;letter-spacing:.03em;text-align:right}";

  function esCuero(n) {
    n = n.toUpperCase();
    if (/\bECO|SINT|S[IÍ]MIL/.test(n)) return false;
    if (/\bCUERO\b/.test(n)) return true;
    return /\bGAMUZA\b/.test(n) && GAMUZA_DE_CUERO.indexOf(n.split(/\s+/)[0].replace("Á", "A")) > -1;
  }
  function poner(caja, clase, a, b) {
    var s = document.createElement("span");
    s.className = "hbn-et " + clase;
    s.appendChild(document.createTextNode(a));
    s.appendChild(document.createElement("br"));
    s.appendChild(document.createTextNode(b));
    caja.appendChild(s);
  }
  function pasar() {
    var links = document.querySelectorAll("a.js-product-item-image-link-private:not([data-hbn-et])");
    for (var i = 0; i < links.length; i++) {
      var a = links[i], caja = a.parentElement, item = a.closest(".js-item-product");
      a.setAttribute("data-hbn-et", "1");
      if (!caja || !item || caja.querySelector(".hbn-et")) continue;
      if (esCuero(a.getAttribute("title") || "")) poner(caja, "hbn-et-c", "CUERO", "ARGENTINO");
      var p = item.querySelector("[data-product-price]");
      if (hayCuotas && p && +p.getAttribute("data-product-price") >= CUOTAS_MINIMO * 100) poner(caja, "hbn-et-6", "6 cuotas", "sin interés");
    }
  }
  function arrancar() {
    var s = document.createElement("style"); s.id = "hbn-et-css"; s.textContent = css; document.head.appendChild(s);
    pasar();
    setInterval(pasar, 1500);      /* carruseles y listados que cargan después */
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", arrancar);
  else arrancar();
})();
