/* heben.com.ar · pedilo de regalo · documentación en la copia local del tag */
(function () {
  if (window.__HBN_REGALO__) return;
  window.__HBN_REGALO__ = 1;

  var TEXTO_LINK = "¿Querés que te lo regalen? Pedilo";
  var ES_TALLE = /^\d{2}(\/\d{2})?$/;
  var NO_VA = { 361811884: 1 };

  var form = document.querySelector("form.js-product-form");
  if (!form || !window.LS || !Array.isArray(LS.variants) || !LS.variants.length) return;
  var boton = form.querySelector("input.js-addtocart.js-prod-submit-form");
  var inPid = form.querySelector('input[name="add_to_cart"]');
  if (!boton || !boton.parentElement || !inPid) return;
  if (NO_VA[Number(inPid.value)]) return;
  if (/gift/i.test(location.pathname)) return;

  function evento(nombre, datos) {
    try { (function () { window.dataLayerTN.push(arguments); })("event", nombre, datos || {}); } catch (e) {}
  }
  function el(tag, cls, txt) { var x = document.createElement(tag); if (cls) x.className = cls; if (txt != null) x.textContent = txt; return x; }
  function talleDe(v) { var o = [v.option0, v.option1, v.option2]; for (var i = 0; i < 3; i++) if (o[i] && ES_TALLE.test(String(o[i]))) return String(o[i]); return ""; }
  function hay(v) { return v.available !== false && (v.stock === null || v.stock === undefined || v.stock > 0); }
  function porId(id) { for (var k = 0; k < LS.variants.length; k++) if (LS.variants[k].id === Number(id)) return LS.variants[k]; return null; }
  function nombreLindo() {
    var h = document.querySelector("h1");
    var t = (h ? h.textContent : document.title).replace(/\s+/g, " ").trim().toLowerCase();
    return t.replace(/(^|\s)([a-záéíóúñ])/g, function (m, a, b) { return a + b.toUpperCase(); });
  }
  var conTalles = LS.variants.some(function (v) { return !!talleDe(v); });
  function miVariante() {
    var i = form.querySelector('input[name="variant_id"]');
    return (i && porId(i.value)) || LS.variants[0];
  }
  function talleElegido() { return !conTalles || !form.classList.contains("hbn-sd-pend"); }

  var css = document.createElement("style");
  css.textContent =
    ".hbn-rg-l{display:flex;align-items:center;justify-content:center;gap:6px;width:100%;margin:12px 0 4px;padding:4px 0;border:0;background:none;color:#1a1a1a;font-size:13px;font-weight:600;line-height:1.3;cursor:pointer;-webkit-appearance:none;appearance:none;font-family:inherit}" +
    ".hbn-rg-l span{text-decoration:underline;text-underline-offset:3px}" +
    ".hbn-rg-l svg{width:15px;height:15px;flex:0 0 15px}" +
    ".hbn-rg-p{margin:8px 0 10px;padding:12px;border:1px solid #e3e3e3;border-radius:12px;background:#f6f6f6;text-align:left}" +
    ".hbn-rg-p h4{margin:0 0 4px;font-size:14px;font-weight:700;color:#1a1a1a;text-transform:none;letter-spacing:0}" +
    ".hbn-rg-p p{margin:0 0 10px;font-size:12.5px;line-height:1.4;color:#555}" +
    ".hbn-rg-r{display:flex;align-items:center;gap:10px;margin:0 0 10px;padding:7px;border:1px solid #e3e3e3;border-radius:10px;background:#fff}" +
    ".hbn-rg-r img{width:52px;height:52px;border-radius:7px;object-fit:cover;flex:0 0 52px;background:#f3f1ed}" +
    ".hbn-rg-r b{display:block;font-size:13px;line-height:1.25;color:#1a1a1a}" +
    ".hbn-rg-r small{font-size:12px;color:#555}" +
    ".hbn-rg-f{margin:0 0 10px;padding:8px 10px;border:1px solid #f0d49a;border-radius:8px;background:#fff6e5;color:#7a5200;font-size:12.5px;line-height:1.35}" +
    ".hbn-rg-i{display:block;width:100%;height:40px;margin:0 0 9px;padding:0 11px;border:1px solid #c8c8c8;border-radius:8px;background:#fff;color:#1a1a1a;font-size:16px;font-family:inherit;box-sizing:border-box}" +
    ".hbn-rg-w{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:44px;padding:10px 8px;border:0;border-radius:100px;background:#1fa855;color:#fff;font-size:13.5px;font-weight:700;cursor:pointer;-webkit-appearance:none;appearance:none;font-family:inherit}" +
    ".hbn-rg-w[disabled]{opacity:.45;cursor:default}" +
    ".hbn-rg-w svg{width:18px;height:18px}" +
    ".hbn-rg-c{display:block;width:100%;margin:8px 0 0;padding:4px 0;border:0;background:none;color:#1a1a1a;font-size:12.5px;font-weight:600;text-decoration:underline;cursor:pointer;-webkit-appearance:none;appearance:none;font-family:inherit}" +
    ".hbn-rg-a{margin:0 0 12px;padding:10px 11px;border:1px solid #cfe3d4;border-radius:10px;background:#f1f7f2;color:#1a1a1a;font-size:13px;line-height:1.4;text-align:left}" +
    ".hbn-rg-a b{color:#1c7a3e}" +
    ".hbn-rg-a.no{border-color:#f0d49a;background:#fff6e5}.hbn-rg-a.no b{color:#7a5200}";
  document.head.appendChild(css);

  var GIFT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="9" width="18" height="12" rx="1.5"/><path d="M2 6.5h20V9H2zM12 6.5V21M12 6.5c-1.5-4-6-3.5-5-1 .6 1.3 3 1 5 1zm0 0c1.5-4 6-3.5 5-1-.6 1.3-3 1-5 1z"/></svg>';
  var WA = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 20.5l1.3-4.3A8.5 8.5 0 1 1 8 19.4z"/></svg>';

  var qs = new URLSearchParams(location.search);

  /* =============== QUIEN RECIBE EL LINK (regalo=1) =============== */
  if (qs.get("regalo") === "1") {
    var pedida = porId(qs.get("variant"));
    var t = pedida ? talleDe(pedida) : "";
    var enStock = pedida ? hay(pedida) : true;
    var aviso = el("div", "hbn-rg-a" + (enStock ? "" : " no"));
    if (!pedida || !t) aviso.innerHTML = "<b>Te lo pidieron de regalo.</b> Elegí el talle y agregalo al carrito.";
    else if (enStock) aviso.innerHTML = "<b>Te lo pidieron de regalo.</b> Ya está elegido el talle " + t + ": sólo falta agregarlo.";
    else aviso.innerHTML = "<b>Te lo pidieron de regalo en talle " + t + ".</b> Ese talle se agotó en este color.";
    boton.parentElement.insertBefore(aviso, boton.parentElement.firstChild);
    evento("hbn_regalo_llega", { stock: enStock ? 1 : 0 });

    /* marcar el talle pedido, cuando los botones de talle ya están */
    if (pedida && t && enStock) {
      var intentos = 0;
      var marcar = function () {
        intentos++;
        var ya = miVariante();
        if (ya && ya.id === pedida.id && !form.classList.contains("hbn-sd-pend")) return;
        var chips = form.querySelectorAll("a.js-insta-variant");
        for (var i = 0; i < chips.length; i++) {
          if (chips[i].textContent.replace(/\s+/g, "") === t) { chips[i].click(); break; }
        }
        if (intentos < 8) setTimeout(marcar, 700);
      };
      setTimeout(marcar, 600);
    }
    boton.addEventListener("click", function () { evento("hbn_regalo_agrega", {}); });
    return;
  }

  /* =================== LA QUE PIDE EL REGALO =================== */
  var link = el("button", "hbn-rg-l");
  link.type = "button";
  link.innerHTML = GIFT;
  link.appendChild(el("span", "", TEXTO_LINK));
  var panel = null;

  function urlRegalo() {
    var v = miVariante();
    var u = location.origin + location.pathname + "?";
    if (talleElegido() && v) u += "variant=" + v.id + "&";
    return u + "regalo=1&utm_source=whatsapp&utm_medium=referral&utm_campaign=pedilo_de_regalo";
  }
  function mensaje(nombre) {
    var v = miVariante();
    var t = talleElegido() && v ? talleDe(v) : "";
    var m = "Te ahorro el trabajo de adivinar \uD83D\uDE09\n\n" +
      "Vi esto en Heben y me enamor\u00e9:\n" +
      "*" + nombreLindo() + (t ? ", talle " + t : "") + "*\n" +
      urlRegalo() + "\n\n" +
      "Y si no me queda, tranqui: el primer cambio es gratis.\n\n" +
      "Con amor (y cero indirectas)";
    return m + (nombre ? ",\n" + nombre : "");
  }

  function pintarPanel() {
    if (!panel) return;
    var nombreAntes = panel.querySelector(".hbn-rg-i") ? panel.querySelector(".hbn-rg-i").value : "";
    panel.innerHTML = "";
    panel.appendChild(el("h4", "", "¿Quién te lo regala?"));
    panel.appendChild(el("p", "", "Mandale este producto" + (conTalles ? " con tu talle" : "") + ". Le llega el link listo para comprar."));
    var v = miVariante();
    var listo = talleElegido();
    if (!listo) panel.appendChild(el("div", "hbn-rg-f", "Elegí tu talle arriba para que sepa cuál pedir."));
    else {
      var r = el("div", "hbn-rg-r");
      var foto = "";
      for (var k = 0; k < LS.variants.length; k++) if (LS.variants[k].image_url) { foto = LS.variants[k].image_url; break; }
      if (v && v.image_url) foto = v.image_url;
      if (foto) { var im = el("img"); im.alt = ""; im.src = String(foto).replace(/-\d+-\d+\.(webp|jpg|jpeg|png)$/i, "-320-0.$1"); r.appendChild(im); }
      var d = el("div");
      d.appendChild(el("b", "", nombreLindo()));
      var t = v ? talleDe(v) : "";
      if (t) d.appendChild(el("small", "", "Talle " + t));
      r.appendChild(d);
      panel.appendChild(r);
    }
    var inp = el("input", "hbn-rg-i");
    inp.type = "text"; inp.maxLength = 30; inp.placeholder = "Tu nombre (opcional)"; inp.autocomplete = "given-name"; inp.value = nombreAntes;
    inp.setAttribute("aria-label", "Tu nombre (opcional)");
    panel.appendChild(inp);
    var w = el("button", "hbn-rg-w");
    w.type = "button"; w.innerHTML = WA; w.appendChild(document.createTextNode("Enviar por WhatsApp"));
    w.disabled = !listo;
    w.addEventListener("click", function () {
      if (!talleElegido()) return;
      evento("hbn_regalo_enviar", { con_talle: conTalles ? 1 : 0 });
      window.open("https://wa.me/?text=" + encodeURIComponent(mensaje(inp.value.replace(/\s+/g, " ").trim())), "_blank", "noopener");
    });
    panel.appendChild(w);
    var c = el("button", "hbn-rg-c", "Copiar el link");
    c.type = "button";
    c.addEventListener("click", function () {
      if (!talleElegido()) return;
      var u = urlRegalo();
      var hecho = function () { c.textContent = "Link copiado"; setTimeout(function () { c.textContent = "Copiar el link"; }, 2500); evento("hbn_regalo_copiar", {}); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(u).then(hecho, function () { window.prompt("Copiá el link:", u); });
      else window.prompt("Copiá el link:", u);
    });
    if (listo) panel.appendChild(c);
  }

  link.addEventListener("click", function () {
    if (panel) { panel.parentNode.removeChild(panel); panel = null; return; }
    panel = el("div", "hbn-rg-p");
    link.parentNode.insertBefore(panel, link.nextSibling);
    pintarPanel();
    evento("hbn_regalo_abrir", {});
  });

  /* va después del botón rojo (y de lo que otros tags hayan puesto pegado a él) */
  boton.parentElement.appendChild(link);

  /* si cambia el talle con el panel abierto, actualizarlo */
  var ultimo = "";
  function mirar() {
    if (!panel) return;
    var k = (miVariante() || {}).id + "|" + talleElegido();
    if (k === ultimo) return;
    ultimo = k; pintarPanel();
  }
  form.addEventListener("change", function () { setTimeout(mirar, 80); });
  form.addEventListener("click", function (e) { if (!panel || !panel.contains(e.target)) setTimeout(mirar, 150); });
})();
