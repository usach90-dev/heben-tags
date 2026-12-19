/* heben.com.ar · menú del celular: cuatro accesos de ayuda al final de la lista (pedido, cambios, locales, WhatsApp) */
(function () {
  "use strict";
  if (window.__HBN_ACCESOS__) return;
  window.__HBN_ACCESOS__ = 1;

  /* ---- lo único que hay que tocar ---- */
  var WA = "https://wa.me/5491121550849";
  var ACCESOS = [
    ["pedido", "Seguí tu pedido", WA + "?text=" + encodeURIComponent("Hola! Quiero saber cómo viene mi pedido. Mi número de pedido es: "), "ped", 1],
    ["cambios", "Cambios", "/cambios/", "cam", 0],
    ["locales", "Locales", "/locales/", "loc", 0],
    ["whatsapp", "WhatsApp", WA + "?text=" + encodeURIComponent("Hola! Tengo una consulta."), "wa", 1]
  ];
  var IC = {
    ped: '<path d="M3 7h11v9H3zM14 10h4l3 3v3h-7zM7 19a2 2 0 100-4 2 2 0 000 4zM17 19a2 2 0 100-4 2 2 0 000 4z"/>',
    cam: '<path d="M4 9h14l-3-3M20 15H6l3 3"/>',
    loc: '<path d="M12 21s7-6.2 7-11a7 7 0 10-14 0c0 4.8 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>',
    wa: '<path d="M4 20l1.3-4A8 8 0 118 18.7z"/>'
  };

  function armar() {
    var nav = document.querySelector("#nav-hamburger .nav-primary");
    if (!nav || nav.querySelector(".hbn-acc")) return !!nav;
    var st = document.createElement("style");
    st.textContent =
      ".hbn-acc{margin:18px 0 8px;padding:16px 16px 18px;border-top:1px solid #e3e1dc;background:#faf9f7;font-family:inherit}" +
      ".hbn-acc small{display:block;font-size:11px;letter-spacing:1.2px;color:#777;font-weight:600;margin:0 0 10px;text-transform:uppercase}" +
      ".hbn-acc-g{display:grid;grid-template-columns:1fr 1fr;gap:8px}" +
      ".hbn-acc a{display:flex;align-items:center;gap:7px;min-height:44px;background:#fff;border:1px solid #dcdcdc;border-radius:10px;padding:10px 9px;font-size:13px;font-weight:600;line-height:1.2;white-space:nowrap;color:#1a1a1a!important;text-decoration:none!important;text-transform:none;letter-spacing:0}" +
      ".hbn-acc a svg{width:20px;height:20px;flex:none;stroke:#1a1a1a;fill:none;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}" +
      ".hbn-acc a.hbn-acc-wa{background:#1a1a1a;border-color:#1a1a1a;color:#fff!important}.hbn-acc a.hbn-acc-wa svg{stroke:#fff}" +
      "@media(min-width:768px){.hbn-acc{display:none}}";
    document.head.appendChild(st);
    var d = document.createElement("div");
    d.className = "hbn-acc";
    var h = '<small>¿Necesitás ayuda?</small><div class="hbn-acc-g">';
    for (var i = 0; i < ACCESOS.length; i++) {
      var a = ACCESOS[i];
      h += '<a href="' + a[2] + '" data-hbn-acc="' + a[0] + '"' + (a[4] ? ' target="_blank" rel="noopener"' : "") +
        (a[0] === "whatsapp" ? ' class="hbn-acc-wa"' : "") + '><svg viewBox="0 0 24 24" aria-hidden="true">' + IC[a[3]] + "</svg>" + a[1] + "</a>";
    }
    d.innerHTML = h + "</div>";
    nav.appendChild(d);
    d.addEventListener("click", function (e) {
      var a = e.target.closest ? e.target.closest("a[data-hbn-acc]") : null;
      if (!a || !window.dataLayerTN) return;
      (function () { window.dataLayerTN.push(arguments); })("event", "hbn_menu_acceso", { acceso: a.getAttribute("data-hbn-acc") });
    });
    return true;
  }

  try {
    if (!armar()) document.addEventListener("DOMContentLoaded", function () { try { armar(); } catch (e) {} });
  } catch (e) {}
})();
