/* heben.com.ar · fila de ayudas de talle y tabla de medidas · documentación en la copia local del tag */
(function () {
  if (!document.body || document.body.className.indexOf("template-product") === -1) return;
  if (window.__HBN_TALLES) return;
  window.__HBN_TALLES = 1;

  var ID = "hbn-fila-talles";

  /* Los perfumes tienen TAMAÑO (10ml / 50ml), no talle: ahí no va ni la tabla de
     medidas ni la calculadora. El tag de etiquetado marca ese caso con hbn-tamanio. */
  function esProductoConTalle() {
    var grupos = document.querySelectorAll("#product_form .js-product-variants-group");
    for (var i = 0; i < grupos.length; i++) {
      var l = grupos[i].querySelector(".form-label");
      if (!l || !/talle/i.test(l.textContent) || /tama(ñ|n)o/i.test(l.textContent)) continue;
      /* Además de la etiqueta, los botones tienen que tener un número de
         calzado. Los cintos hoy no traen selector de talle y por eso nunca
         aparecía la fila, pero si les cargan 90/95/100 con la etiqueta
         "TALLE" se colaría una tabla de medidas de zapatos. */
      var chips = grupos[i].querySelectorAll(".js-insta-variant");
      for (var j = 0; j < chips.length; j++) {
        if (/\b(3[3-9]|4[0-5])\b/.test(chips[j].textContent || "")) return true;
      }
    }
    return false;
  }

  function botonTabla() {
    var slot = document.querySelector("#nube-sdk-slot-after_product_detail_price");
    if (!slot) return null;
    var bs = [].slice.call(slot.querySelectorAll("button"));
    for (var i = 0; i < bs.length; i++) {
      if (/tabla de talles/i.test(bs[i].textContent || "")) return bs[i];
    }
    return null;
  }


  /* ---- Envío a GA4 ----------------------------------------------------
     GA4 (G-PM7F5LLQED) y Google Ads (AW-931366063) NO los carga GTM: los
     carga Tiendanube con gtag sobre una capa propia llamada dataLayerTN.
     Por eso un push al dataLayer de GTM no llega a ningún lado mientras no
     haya un activador + tag de GA4 adentro de GTM. Mandarlo acá es directo
     y no arriesga duplicar page_view por crear una segunda configuración.
     OJO: hay que pushear un objeto `arguments` de verdad, no un array;
     con un array gtag lo ignora (probado). ------------------------------ */
  function aGA4(nombre, datos) {
    try {
      window.dataLayerTN = window.dataLayerTN || [];
      (function () { window.dataLayerTN.push(arguments); })("event", nombre, datos || {});
    } catch (e) {}
  }

  function link(texto, fuerte, alTocar) {
    var a = document.createElement("a");
    a.href = "#";
    a.setAttribute("style",
      "font-size:12px;line-height:1.2;color:#666;text-decoration:underline;" +
      "text-underline-offset:2px;padding:10px 0;display:inline-flex;align-items:center;" +
      (fuerte ? "font-weight:600;color:#1a1a1a;" : ""));
    a.textContent = texto;
    a.addEventListener("click", function (e) {
      e.preventDefault();
      try {
        var cual = fuerte ? "calculadora" : "tabla";
        window.dataLayer = window.dataLayer || [];
        window.dataLayer.push({ event: "hbn_ayuda_talle", ayuda: cual });
        aGA4("hbn_ayuda_talle", { ayuda: cual });
      } catch (err) {}
      alTocar();
    });
    return a;
  }

  /* ---- Tabla de medidas propia (v6) -----------------------------------
     Mismos números que la calculadora (tag-cual-es-mi-talle). */
  var MEDIDAS = [
    [35, "22,7", "23"], [36, "23,3", "23,5"], [37, "24", "24,2"], [38, "24,7", "25"],
    [39, "25,2", "25,7"], [40, "25,7", "26,3"], [41, "26,3", "27"]
  ];
  var ID_TABLA = "hbn-tabla-medidas";

  function armarTabla() {
    var p = document.createElement("div");
    p.id = ID_TABLA;
    p.hidden = true;
    p.setAttribute("style",
      "margin:4px 0 14px;padding:16px 14px;background:#f7f7f7;border:1px solid #e4e4e4;" +
      "border-radius:12px;color:#111;font-family:inherit");
    var cab = document.createElement("div");
    cab.setAttribute("style", "display:flex;justify-content:space-between;align-items:center;margin:0 0 10px");
    var t = document.createElement("b");
    t.textContent = "Tabla de medidas";
    t.setAttribute("style", "font-size:14px;letter-spacing:.04em;text-transform:uppercase");
    var x = document.createElement("button");
    x.type = "button"; x.textContent = "×"; x.setAttribute("aria-label", "Cerrar");
    x.setAttribute("style", "border:0;background:none;font-size:22px;line-height:1;color:#666;cursor:pointer;padding:0 4px");
    x.addEventListener("click", function () { p.hidden = true; });
    cab.appendChild(t); cab.appendChild(x); p.appendChild(cab);

    /* "Cómo medirte": animación dibujada de 3 pasos (28-dic-2026, idea de Bucco). Sin video ni imágenes externas. */
    if (!document.getElementById("hbn-cm-css")) {
      var st = document.createElement("style");
      st.id = "hbn-cm-css";
      st.textContent = "  .hbn-cm{display:flex;gap:12px;align-items:center;background:#fff;border-radius:8px;padding:12px 12px 12px 8px;margin:0 0 12px}.hbn-cm svg{flex:0 0 118px;width:118px;height:160px;display:block}.hbn-cm-t{font-size:12px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;margin:0 0 8px}.hbn-cm ol{list-style:none;margin:0;padding:0}.hbn-cm li{position:relative;padding:0 0 0 26px;margin:0 0 8px;font-size:13px;line-height:1.35;color:#9a9a9a;animation:12s linear infinite}.hbn-cm li:last-child{margin:0}.hbn-cm li i{position:absolute;left:0;top:0;width:19px;height:19px;border-radius:50%;background:#d9d9d9;color:#fff;font:700 11px/19px Helvetica,Arial,sans-serif;text-align:center;animation:12s linear infinite}.hbn-cm li:nth-child(1){animation-name:hbnCmL1}.hbn-cm li:nth-child(1) i{animation-name:hbnCmN1}.hbn-cm li:nth-child(2){animation-name:hbnCmL2}.hbn-cm li:nth-child(2) i{animation-name:hbnCmN2}.hbn-cm li:nth-child(3){animation-name:hbnCmL3}.hbn-cm li:nth-child(3) i{animation-name:hbnCmN3}@keyframes hbnCmL1{0%,29%{color:#111}31%,100%{color:#9a9a9a}}@keyframes hbnCmN1{0%,29%{background:#c41828}31%,100%{background:#d9d9d9}}@keyframes hbnCmL2{0%,29%{color:#9a9a9a}31%,64%{color:#111}66%,100%{color:#9a9a9a}}@keyframes hbnCmN2{0%,29%{background:#d9d9d9}31%,64%{background:#c41828}66%,100%{background:#d9d9d9}}@keyframes hbnCmL3{0%,64%{color:#9a9a9a}66%,97%{color:#111}100%{color:#9a9a9a}}@keyframes hbnCmN3{0%,64%{background:#d9d9d9}66%,97%{background:#c41828}100%{background:#d9d9d9}}.hbn-cm svg *{animation:12s linear infinite}.hbn-cm .hoja{animation-name:hbnCmHoja}.hbn-cm .pie-d{animation-name:hbnCmPie}.hbn-cm .marca{stroke-dasharray:40;animation-name:hbnCmMarca}.hbn-cm .lapiz{animation-name:hbnCmLapiz}.hbn-cm .cota{stroke-dasharray:126;animation-name:hbnCmCota}.hbn-cm .tope{animation-name:hbnCmTope}.hbn-cm .cm{animation-name:hbnCmCm}@keyframes hbnCmHoja{0%{opacity:0;transform:translateY(-14px)}9%,96%{opacity:1;transform:none}100%{opacity:0}}@keyframes hbnCmPie{0%,30%{opacity:0;transform:translateY(-12px)}40%,64%{opacity:1;transform:none}71%,96%{opacity:.22;transform:none}100%{opacity:0}}@keyframes hbnCmMarca{0%,48%{stroke-dashoffset:40;opacity:1}58%,96%{stroke-dashoffset:0;opacity:1}100%{stroke-dashoffset:0;opacity:0}}@keyframes hbnCmLapiz{0%,45%{opacity:0;transform:translateX(0)}48%{opacity:1;transform:translateX(0)}58%{opacity:1;transform:translateX(40px)}62%,100%{opacity:0;transform:translateX(40px)}}@keyframes hbnCmCota{0%,70%{stroke-dashoffset:126;opacity:1}84%,96%{stroke-dashoffset:0;opacity:1}100%{stroke-dashoffset:0;opacity:0}}@keyframes hbnCmTope{0%,69%{opacity:0}72%,96%{opacity:1}100%{opacity:0}}@keyframes hbnCmCm{0%,84%{opacity:0}88%,96%{opacity:1}100%{opacity:0}}@media (prefers-reduced-motion:reduce){.hbn-cm li,.hbn-cm li i,.hbn-cm svg *{animation:none!important}.hbn-cm li{color:#111}.hbn-cm li i{background:#c41828}.hbn-cm .pie-d{opacity:.22}.hbn-cm .lapiz{opacity:0}}";
      document.head.appendChild(st);
    }
    var cm = document.createElement("div");
    cm.innerHTML = "<div class=\"hbn-cm\" role=\"img\" aria-label=\"Cómo medirte el pie: apoyá una hoja contra la pared, parate descalza con el talón contra la pared, marcá el dedo más largo y medí de la pared a la marca.\"><svg viewBox=\"0 0 118 160\" aria-hidden=\"true\"><rect x=\"6\" y=\"143\" width=\"106\" height=\"9\" rx=\"2\" fill=\"#1a1a1a\"/><text x=\"59\" y=\"150\" text-anchor=\"middle\" font-family=\"Helvetica,Arial,sans-serif\" font-size=\"6.5\" font-weight=\"700\" letter-spacing=\".8\" fill=\"#fff\">PARED</text><g class=\"hoja\"><rect x=\"20\" y=\"14\" width=\"62\" height=\"129\" fill=\"#fff\" stroke=\"#bdbdbd\" stroke-width=\"1.2\"/></g><g class=\"pie-d\" fill=\"#e9c9b4\" stroke=\"#b98d73\" stroke-width=\"1.2\" stroke-linejoin=\"round\"><path d=\"M51 143 C40 143 35 133 37 119 C39 106 37 96 35 84 C33 70 34 58 40 52 C46 46 62 46 68 54 C73 61 71 74 69 86 C67 98 67 108 68 119 C69 133 62 143 51 143 Z\"/><ellipse cx=\"41.5\" cy=\"44\" rx=\"6.2\" ry=\"8.2\"/><ellipse cx=\"52.5\" cy=\"42.5\" rx=\"4.2\" ry=\"5.6\"/><ellipse cx=\"60.5\" cy=\"45\" rx=\"3.7\" ry=\"4.9\"/><ellipse cx=\"66.5\" cy=\"49.5\" rx=\"3.2\" ry=\"4.2\"/><ellipse cx=\"70.5\" cy=\"55.5\" rx=\"2.7\" ry=\"3.5\"/></g><line class=\"marca\" x1=\"24\" y1=\"35.5\" x2=\"64\" y2=\"35.5\" stroke=\"#c41828\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><g class=\"lapiz\"><path d=\"M24 35.5 l4 -9 l4 2 z\" fill=\"#1a1a1a\"/><rect x=\"27.2\" y=\"6\" width=\"4.6\" height=\"21\" rx=\"1\" transform=\"rotate(14 29.5 27)\" fill=\"#f0b429\"/></g><line class=\"cota\" x1=\"96\" y1=\"143\" x2=\"96\" y2=\"35.5\" stroke=\"#c41828\" stroke-width=\"1.6\"/><g class=\"tope\" stroke=\"#c41828\" stroke-width=\"1.6\" stroke-linecap=\"round\"><line x1=\"91\" y1=\"35.5\" x2=\"101\" y2=\"35.5\"/><line x1=\"91\" y1=\"142.5\" x2=\"101\" y2=\"142.5\"/></g><g class=\"cm\"><rect x=\"80\" y=\"80\" width=\"33\" height=\"16\" rx=\"8\" fill=\"#c41828\"/><text x=\"96.5\" y=\"91.3\" text-anchor=\"middle\" font-family=\"Helvetica,Arial,sans-serif\" font-size=\"8.6\" font-weight=\"700\" fill=\"#fff\">24 cm</text></g></svg><div><p class=\"hbn-cm-t\">Cómo medirte</p><ol><li><i>1</i>Apoyá una hoja en el piso, contra la pared.</li><li><i>2</i>Parate descalza con el talón contra la pared y marcá tu dedo más largo.</li><li><i>3</i>Medí de la pared a la marca. Ese número es el de la tabla.</li></ol></div></div>";
    if (cm.firstChild) p.appendChild(cm.firstChild);

    var tb = document.createElement("table");
    tb.setAttribute("style", "width:100%;border-collapse:collapse;background:#fff;border-radius:8px;overflow:hidden;table-layout:fixed");
    function fila(celdas, cab) {
      var tr = document.createElement("tr");
      for (var i = 0; i < celdas.length; i++) {
        var c = document.createElement(cab ? "th" : "td");
        c.textContent = celdas[i];
        c.setAttribute("style",
          "padding:9px 6px;text-align:center;border-bottom:1px solid #eee;line-height:1.25;" +
          (cab ? "font-size:11px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:#666;background:#fafafa;"
               : "font-size:14px;" + (i === 0 ? "font-weight:700;" : "")));
        tr.appendChild(c);
      }
      tb.appendChild(tr);
    }
    fila(["Talle", "Tu pie mide hasta", "Plantilla del calzado"], true);
    for (var k = 0; k < MEDIDAS.length; k++) {
      fila([String(MEDIDAS[k][0]), MEDIDAS[k][1] + " cm", MEDIDAS[k][2] + " cm"], false);
    }
    p.appendChild(tb);

    var n = document.createElement("p");
    n.setAttribute("style", "font-size:12px;line-height:1.45;color:#555;margin:10px 0 0");
    n.textContent = "Medidas aproximadas: pueden variar un poco según el modelo. Medí los dos pies y usá el más largo. Si estás entre dos talles, elegí el mayor.";
    p.appendChild(n);
    return p;
  }

  function abrirTabla() {
    var p = document.getElementById(ID_TABLA);
    if (!p) {
      p = armarTabla();
      /* va debajo del panel de la calculadora si existe; si no, debajo de la fila */
      var ancla = document.getElementById("hbn-mt") || document.getElementById(ID);
      if (!ancla) return;
      ancla.parentNode.insertBefore(p, ancla.nextSibling);
    }
    p.hidden = !p.hidden;
    if (!p.hidden) {
      var calc = document.getElementById("hbn-mt");
      if (calc) calc.hidden = true;
      try { p.scrollIntoView({ behavior: "smooth", block: "nearest" }); } catch (e) {}
    }
  }

  function pintar(rs, tabla) {
    var ancla = document.querySelector("#product_form .hbn-talles")
             || document.querySelector("#product_form .js-product-variants");
    if (!ancla) return;

    var vieja = document.getElementById(ID);
    if (vieja) vieja.remove();

    var fila = document.createElement("div");
    fila.id = ID;
    fila.setAttribute("style",
      "display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:6px 0 10px;" +
      "font-family:Onest,Helvetica,Arial,sans-serif");

    if (rs) {
      fila.appendChild(link("📐 Calculá tu talle", true, function () { var t = document.getElementById(ID_TABLA); if (t) t.hidden = true; rs.click(); }));
    }
    if (rs) {
      var sep = document.createElement("span");
      sep.setAttribute("style", "color:#c9c9c9;font-size:12px");
      sep.textContent = "·";
      fila.appendChild(sep);
    }
    fila.appendChild(link("Tabla de medidas", false, abrirTabla));

    ancla.parentNode.insertBefore(fila, ancla.nextSibling);
  }

  /* los originales quedan en el DOM —para no romper las apps— pero ocultos */
  function ocultar(el) {
    if (el && el.style.display !== "none") {
      var caja = el.closest(".nube-box") || el;
      caja.style.display = "none";
    }
  }

  /* Las dos apps cargan a destiempo: ReadySize suele llegar primero y Wigy después.
     Por eso NO alcanza con dibujar una vez. Se guarda una firma de qué widgets hay
     y se vuelve a dibujar cada vez que cambia; si no, el que llega tarde queda
     oculto por ocultar() y nunca entra en el renglón. */
  var firma = "";
  var intentos = 0;
  var reloj = setInterval(function () {
    var rs = document.getElementById("btn-readysize");
    var tabla = botonTabla();
    var caja = document.querySelector("#product_form .hbn-talles")
            || document.querySelector("#product_form .js-product-variants");
    if (!caja) { if (++intentos > 75) clearInterval(reloj); return; }

    /* perfume u otro producto sin talle: no dibujar nada y salir */
    if (!esProductoConTalle()) { clearInterval(reloj); return; }

    var f = (rs ? "r" : "") + "t";   /* v6: la tabla es propia, siempre está */
    if (f && (f !== firma || !document.getElementById(ID))) {
      firma = f;
      pintar(rs, tabla);           /* primero se dibuja... */
    }
    if (rs) ocultar(rs);           /* ...y recién ahí se esconde el original */
    if (tabla) ocultar(tabla);

    if (++intentos > 75) clearInterval(reloj);
  }, 400);
})();
