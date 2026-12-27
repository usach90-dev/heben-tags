/* heben.com.ar · recordar-talle · documentación en la copia local del tag */
(function () {
  if (window.__HBN_RECTALLE__) return;
  window.__HBN_RECTALLE__ = 1.2;

  var CLAVE = "hbn_talle_rec";
  var ES_TALLE = /^\d{2}(\/\d{2})?$/;
  var ESPERA_MS = 4000;

  function evento(nombre, datos) {
    try { (function () { window.dataLayerTN.push(arguments); })("event", nombre, datos); } catch (e) {}
  }
  function leer() { try { return localStorage.getItem(CLAVE) || ""; } catch (e) { return ""; } }
  /* Un talle doble ("37/38", zuecos) no pisa un talle simple guardado que es
     una de sus mitades: el "37" sirve en todas las fichas y el "37/38" sólo
     en las de talle doble. */
  function guardar(t) {
    try {
      var prev = leer();
      if (t.indexOf("/") > 0 && prev && prev.indexOf("/") < 0 && t.split("/").indexOf(prev) >= 0) return;
      localStorage.setItem(CLAVE, t);
    } catch (e) {}
  }
  function txt(el) { return String((el && el.textContent) || "").replace(/\s+/g, " ").trim(); }

  /* El grupo de talles de calzado: el que tiene chips con números 33 a 45. */
  function grupoTalle() {
    var gs = document.querySelectorAll(".js-product-form .js-product-variants-group");
    for (var i = 0; i < gs.length; i++) {
      var chips = gs[i].querySelectorAll(".js-insta-variant");
      if (chips.length < 2) continue;
      var ok = true;
      for (var j = 0; j < chips.length; j++) if (!ES_TALLE.test(txt(chips[j]))) { ok = false; break; }
      if (ok) return gs[i];
    }
    return null;
  }

  function estilos() {
    if (document.getElementById("hbn-rt-css")) return;
    var s = document.createElement("style");
    s.id = "hbn-rt-css";
    s.textContent =
      /* v1.2 (27-dic-2026): borde punteado, sin aro ni punto rojo. El aro gris
         parecía un talle ya elegido y el punto se confundía con "últimos pares".
         Lleva #product_form .hbn-talles para ganarle al estilo de la fila de talles. */
      ".js-product-form .js-insta-variant.hbn-rt,#product_form .hbn-talles .js-insta-variant.hbn-rt{border:2px dashed #1a1a1a!important;box-shadow:none!important}" +
      ".hbn-rt-n{font-size:12.5px;line-height:1.35;color:#333;text-align:center;margin:10px 0 0;padding:0 6px}" +
      ".hbn-rt-n b{font-weight:700;color:#1a1a1a}";
    document.head.appendChild(s);
  }

  var marcado = null, nota = null, recordado = "";

  function limpiar() {
    if (marcado) marcado.classList.remove("hbn-rt");
    if (nota && nota.parentNode) nota.parentNode.removeChild(nota);
    marcado = null; nota = null;
  }

  /* El chip que corresponde al talle guardado. "37" también vale para un
     chip "37/38"; al revés no (de "37/38" no se adivina cuál de los dos). */
  function chipDe(grupo, talle) {
    var chips = grupo.querySelectorAll(".js-insta-variant");
    var i, t;
    for (i = 0; i < chips.length; i++) if (txt(chips[i]) === talle) return chips[i];
    if (talle.indexOf("/") < 0) {
      for (i = 0; i < chips.length; i++) {
        t = txt(chips[i]);
        if (t.indexOf("/") > 0 && t.split("/").indexOf(talle) >= 0) return chips[i];
      }
    }
    return null;
  }

  function mostrar(grupo, form) {
    var talle = leer();
    if (!talle || marcado) return;
    var chip = chipDe(grupo, talle);
    if (!chip || chip.classList.contains("btn-variant-no-stock")) return;
    estilos();
    chip.classList.add("hbn-rt");
    marcado = chip; recordado = txt(chip);
    nota = document.createElement("p");
    nota.className = "hbn-rt-n";
    nota.innerHTML = "¿Tu talle es <b></b>? Tocalo para elegirlo.";
    nota.querySelector("b").textContent = recordado;
    var fila = chip.closest(".row") || chip.parentNode;
    fila.parentNode.insertBefore(nota, fila.nextSibling);
    evento("hbn_talle_rec_ver", { talle: recordado });
    /* Si el formulario deja de estar pendiente por otro camino (calculadora,
       talle agotado), se saca el resaltado. */
    try {
      var mo = new MutationObserver(function () {
        if (!form.classList.contains("hbn-sd-pend")) { limpiar(); mo.disconnect(); }
      });
      mo.observe(form, { attributes: true, attributeFilter: ["class"] });
    } catch (e) {}
  }

  /* Guardar el talle en cada toque, y medir si confirmó el recordado. */
  document.addEventListener("click", function (e) {
    var chip = e.target && e.target.closest ? e.target.closest(".js-product-form .js-insta-variant") : null;
    if (!chip) return;
    var t = txt(chip);
    if (!ES_TALLE.test(t)) return;
    if (chip.classList.contains("btn-variant-no-stock")) return;   /* agotado: no es su compra */
    if (marcado) {
      if (chip === marcado) evento("hbn_talle_rec_ok", { talle: t });
      else evento("hbn_talle_rec_otro", { talle: t, recordado: recordado });
      limpiar();
    }
    guardar(t);
  }, true);

  /* Esperar al grupo de talles y a que tag-talle-sin-default marque el
     formulario como pendiente. Sin eso, no se dibuja nada. */
  var t0 = Date.now();
  (function intentar() {
    var g = grupoTalle();
    var f = g && g.closest(".js-product-form");
    if (g && f && f.classList.contains("hbn-sd-pend")) return mostrar(g, f);
    if (Date.now() - t0 < ESPERA_MS) setTimeout(intentar, 200);
  })();
})();
