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
    n.textContent = "Medidas aproximadas: pueden variar un poco según el modelo. Medí tu pie descalza, del talón al dedo más largo. Si estás entre dos talles, elegí el mayor.";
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
