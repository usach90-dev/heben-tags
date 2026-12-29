/* =====================================================================
   HEBEN · Etiquetas en las opciones de envío  (v1, 29-dic-2026)
   GTM: etiqueta "HBN - Etiquetas de envio" (cargador a heben-tags/etiquetas-envio.js)
   Marca: __HBN_EE

   POR QUÉ
   La lista de envíos (carrito y calculadora de la ficha) muestra varias
   opciones parecidas sin ayuda para elegir. Idea tomada de Negro Oscuro
   (competencia/tiendanube-2026-12-28.md, idea 15). Elegida por Alan el
   29-dic-2026.

   QUÉ HACE
   Lee las opciones que YA dibujó Tienda Nube (precio en data-price, fecha
   en el texto) y agrega:
   · "Llega antes": sólo entre opciones que no son locales Heben, si hay
     dos o más con fecha y UNA sola llega primero (por fecha "hasta"; si
     empatan, por fecha "desde"; si siguen empatadas, no pone nada).
   · "Más económico": sólo si NO hay ninguna opción gratis, hay dos o más
     pagas y UNA sola es la más barata.
   · Nota arriba de los locales Heben (sólo si el código postal tiene):
     "Retirar en un local Heben es gratis. Te avisamos por WhatsApp y mail
     cuando está listo." (texto de Alan, 29-dic-2026)
   No calcula, no promete fechas propias, no cambia precios ni la opción
   elegida. Si Tienda Nube cambia el HTML y no encuentra algo, no hace nada.

   PARA SACARLO: pausar la etiqueta en GTM.
   ===================================================================== */
(function () {
  if (window.__HBN_EE) return;
  window.__HBN_EE = 1;

  var NOTA = "<b>Retirar en un local Heben es gratis.</b> Te avisamos por WhatsApp y mail cuando está listo.";

  var css = document.createElement("style");
  css.id = "hbn-ee-css";
  css.textContent =
    ".hbn-ee{display:inline-block;margin:6px 6px 0 0;padding:3px 9px;border-radius:999px;background:#1a1a1a;color:#fff;font-size:10.5px;line-height:1.4;letter-spacing:.08em;text-transform:uppercase;font-weight:600}" +
    ".hbn-ee-nota{margin:2px 0 14px;padding:10px 12px;border-radius:8px;background:#f6f4f1;color:#1a1a1a;font-size:13px;line-height:1.4;text-align:left}" +
    ".hbn-ee-nota b{font-weight:600}";
  document.head.appendChild(css);

  function fechas(t) {
    var r = [], re = /(\d{1,2})\/(\d{1,2})/g, x, hoy = new Date();
    while ((x = re.exec(t))) {
      var d = +x[1], mo = +x[2] - 1, y = hoy.getFullYear();
      if (mo < hoy.getMonth() - 6) y++;           /* 04/01 visto en diciembre es del año que viene */
      r.push(new Date(y, mo, d).getTime());
    }
    return r;
  }

  function precioDeTexto(li) {
    var c = li.querySelector('[data-component="option.price"]');
    if (!c) return NaN;
    var p = c.querySelector("p") || c;
    var t = (p.textContent || "").replace(/\s+/g, " ").trim();
    if (/gratis/i.test(t)) return 0;
    var m = t.match(/\$\s*([\d.]+)(?:,(\d{1,2}))?/);
    if (!m) return NaN;
    return parseFloat(m[1].replace(/\./g, "") + "." + (m[2] || "0"));
  }

  function leer(resp) {
    var ops = [];
    var lis = resp.querySelectorAll("li.js-shipping-list-item");
    for (var i = 0; i < lis.length; i++) {
      var li = lis[i];
      /* En el carrito cada opción trae un <input> con data-price y data-code.
         En la calculadora de la ficha no hay input: el código está en
         data-store del <li> y el precio sólo como texto ("$10.699,92" o "Gratis"). */
      var inp = li.querySelector("input.js-shipping-method");
      var code = inp ? (inp.getAttribute("data-code") || "") : (li.getAttribute("data-store") || "").replace("shipping-calculator-item-", "");
      var precio = inp ? parseFloat(inp.getAttribute("data-price")) : precioDeTexto(li);
      if (!code || isNaN(precio)) return null;    /* no entiendo la lista: no toco nada */
      var f = li.querySelector('[data-component="option.date"]');
      var fs = f ? fechas(f.textContent) : [];
      var donde = li.querySelector(".radio-button-text .col") || li.querySelector(".radio-button-label");
      if (!donde) return null;
      ops.push({ li: li, code: code, precio: precio, local: code.indexOf("pickup-point_") === 0,
                 desde: fs[0], hasta: fs[fs.length - 1], donde: donde });
    }
    return ops;
  }

  function decidir(ops) {
    var plan = { eco: null, antes: null, nota: null }, i;
    var pagas = [], gratis = 0, correo = [];
    for (i = 0; i < ops.length; i++) {
      if (ops[i].precio > 0) pagas.push(ops[i]); else gratis++;
      if (!ops[i].local && ops[i].hasta) correo.push(ops[i]);
      if (ops[i].local && !plan.nota) plan.nota = ops[i];
    }
    if (!gratis && pagas.length > 1) {
      var min = Infinity, n = 0, cual = null;
      for (i = 0; i < pagas.length; i++) if (pagas[i].precio < min) min = pagas[i].precio;
      for (i = 0; i < pagas.length; i++) if (pagas[i].precio === min) { n++; cual = pagas[i]; }
      if (n === 1) plan.eco = cual;
    }
    if (correo.length > 1) {
      var c = correo.slice().sort(function (a, b) { return (a.hasta - b.hasta) || (a.desde - b.desde); });
      if (c[0].hasta < c[1].hasta || (c[0].hasta === c[1].hasta && c[0].desde < c[1].desde)) plan.antes = c[0];
    }
    return plan;
  }

  function firma(plan, ops) {
    return ops.length + "|" + (plan.eco ? plan.eco.code : "") + "|" + (plan.antes ? plan.antes.code : "") + "|" + (plan.nota ? plan.nota.code : "");
  }

  function pill(o, texto) {
    var s = document.createElement("span");
    s.className = "hbn-ee";
    s.textContent = texto;
    o.donde.appendChild(s);
  }

  var avisado = {};
  function evento(resp, plan) {
    var lugar = resp.closest && resp.closest("#modal-cart") ? "carrito" : "ficha";
    var que = (plan.antes ? "antes " : "") + (plan.eco ? "economico " : "") + (plan.nota ? "nota" : "");
    que = que.replace(/\s+$/, "");
    if (!que || avisado[lugar + que] || !window.dataLayerTN) return;
    avisado[lugar + que] = 1;
    try { (function () { window.dataLayerTN.push(arguments); })("event", "hbn_envio_etiqueta", { hbn_lugar: lugar, hbn_etiquetas: que }); } catch (e) {}
  }

  function procesar() {
    var resps = document.querySelectorAll(".js-shipping-calculator-response");
    for (var r = 0; r < resps.length; r++) {
      var resp = resps[r];
      try {
        var ops = leer(resp);
        var puestos = resp.querySelectorAll(".hbn-ee, .hbn-ee-nota");
        if (!ops || !ops.length) {
          for (var k = 0; k < puestos.length; k++) puestos[k].parentNode.removeChild(puestos[k]);
          continue;
        }
        var plan = decidir(ops), fi = firma(plan, ops);
        var esperados = (plan.eco ? 1 : 0) + (plan.antes ? 1 : 0) + (plan.nota ? 1 : 0);
        if (resp.getAttribute("data-hbn-ee") === fi && puestos.length === esperados) continue;   /* ya está bien */
        for (var j = 0; j < puestos.length; j++) puestos[j].parentNode.removeChild(puestos[j]);
        if (plan.antes) pill(plan.antes, "Llega antes");
        if (plan.eco) pill(plan.eco, "Más económico");
        if (plan.nota) {
          var ul = plan.nota.li.parentNode;
          if (ul && ul.parentNode) {
            var n = document.createElement("div");
            n.className = "hbn-ee-nota";
            n.innerHTML = NOTA;
            ul.parentNode.insertBefore(n, ul);
          }
        }
        resp.setAttribute("data-hbn-ee", fi);
        evento(resp, plan);
      } catch (e) {}
    }
  }

  var t = null;
  function pedir() { if (t) return; t = setTimeout(function () { t = null; procesar(); }, 200); }
  procesar();
  try { new MutationObserver(pedir).observe(document.body, { childList: true, subtree: true }); } catch (e) {}
})();
