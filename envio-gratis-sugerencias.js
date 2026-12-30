/* heben.com.ar · envio-gratis-sugerencias · documentación en la copia local del tag */
(function () {
  "use strict";
  if (window.__HBN_ENVIO_GRATIS__) return;
  window.__HBN_ENVIO_GRATIS__ = 4.2;

  /* v3.5 · PROMO 6 CUOTAS SIN INTERÉS. Para extenderla o cortarla se cambia
     SÓLO esta fecha (hora Argentina). Pasada, el tag queda como la v3.4. */
  var CUOTAS_FIN = "2027-01-10T23:59:59-03:00";
  /* Magic Night: del 15/12 20:00 al 16/12 09:00 (AR) las 6 cuotas van sin mínimo. ?hbn_mn= simula la hora (ver magic-night.js) */
  var MN = (function () { var c = 0; try { c = +(sessionStorage.getItem("hbn_mn") || 0); } catch (e) {} var t = Date.now() + c; return t >= Date.UTC(2026, 11, 15, 23) && t < Date.UTC(2026, 11, 16, 12); })();
  var CUOTAS_MINIMO = MN ? 0 : 100000;       /* pesos, por carrito */
  var CUOTAS_N = 6;
  var CUOTAS_HASTA = MN ? " · Magic Night" : (Date.now() < new Date("2027-01-01T00:00:00-03:00").getTime() ? " · hasta el jue 31/12" : (Date.now() < new Date("2027-01-04T00:00:00-03:00").getTime() ? " · hasta el dom 3/1" : " · hasta el dom 10/1"));   /* v3.6: si cambia CUOTAS_FIN, cambiar también este texto */
  var TITULO_C = "Sumá esto y pagá en " + CUOTAS_N + " cuotas sin interés";
  var TITULO_C_CERCA = "Lo que más te acerca a las " + CUOTAS_N + " cuotas sin interés";
  var TEXTO_C_OK = "Ya tenés " + CUOTAS_N + " cuotas sin interés" + CUOTAS_HASTA;
  var cuotasFinMs = new Date(CUOTAS_FIN).getTime();

  var TOPE = 60000;                 /* pesos: si falta más que esto, no molesta */
  var MONTO_DESDE = 0.5;            /* v3.2: la barra dice cuánto falta desde esta parte del mínimo (0 = siempre) */
  var MAX_ITEMS = 6;                /* v3.3: la fila desliza, como "Completá tu compra" */
  var OCULTAR_NATIVO = true;
  var TITULO = "Sumá esto y el envío te queda gratis";
  var TITULO_CERCA = "Lo que más te acerca al envío gratis";
  var ID = "hbn-eg2";
  var CLASE_ON = "hbn-eg-on";

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };

  /* Todas las filas tienen ALTO FIJO: de eso depende que el esqueleto y el
     bloque final midan lo mismo. Si se cambia un alto acá, cambia en los dos. */
  var css = "" +
    /* v3.3: mismo aspecto que la fila "Completá tu compra" (tarjetas de 128 px,
       sin caja gris, botón redondo "+" sobre la foto). Sigue todo con alto fijo. */
    "#" + ID + "{margin:-10px 0 18px;padding:0;border:0;background:none;font-size:12px;line-height:16px}" +
    "#" + ID + " .hbn-eg-t{font-weight:600;margin:0;padding:0;font-size:.9rem;height:20px;line-height:20px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
    "#" + ID + " .hbn-eg-s{color:#666;margin:1px 0 9px;padding:0;font-size:11px;height:14px;line-height:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
    "#" + ID + " .hbn-eg-l{list-style:none;margin:0;padding:0 0 6px;display:flex;gap:10px;overflow-x:auto;-webkit-overflow-scrolling:touch;scroll-snap-type:x proximity;scrollbar-width:none}" +
    "#" + ID + " .hbn-eg-l::-webkit-scrollbar{display:none}" +
    "#" + ID + " .hbn-eg-i{flex:0 0 128px;max-width:128px;min-width:0;margin:0;padding:0;position:relative;display:block;text-align:left;scroll-snap-align:start}" +
    "#" + ID + " .hbn-eg-img{display:block;box-sizing:border-box;width:128px;height:128px;margin:0 0 6px;border:1px solid #ececec;border-radius:8px;object-fit:contain;background:#fff}" +
    "#" + ID + " .hbn-eg-n{width:100%;min-width:0}" +
    "#" + ID + " .hbn-eg-n a{color:inherit;text-decoration:none;display:block;height:16px;line-height:16px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:12px}" +
    "#" + ID + " .hbn-eg-p{font-weight:700;font-size:12px;height:16px;line-height:16px;white-space:nowrap;overflow:hidden}" +
    "#" + ID + " .hbn-eg-a{color:#999;font-weight:400;font-size:11px;margin-right:4px}" +
    "#" + ID + " .hbn-eg-f{color:#888;font-size:10px;font-weight:400;height:12px;line-height:12px;white-space:nowrap;overflow:hidden}" +
    /* botón: círculo de 30 px sobre la esquina de la foto, con 44 px para el
       dedo (el ::after agranda el área sin agrandar el círculo). El texto
       ("Agregar", "Agregando…", "Agregado") queda para lectores de pantalla:
       a la vista va "+" y, al terminar, el tilde. */
    "#" + ID + " .hbn-eg-b{position:absolute;top:92px;right:6px;z-index:2;display:block;box-sizing:border-box;width:30px;height:30px;margin:0;padding:0;border:0;border-radius:50%;background:none;box-shadow:none;font:inherit;color:inherit;text-decoration:none;cursor:pointer;-webkit-tap-highlight-color:transparent;-webkit-appearance:none;appearance:none}" +
    "#" + ID + " .hbn-eg-b::after{content:'';position:absolute;top:-7px;right:-7px;bottom:-7px;left:-7px}" +
    "#" + ID + " .hbn-eg-b span{display:block;width:30px;height:30px;line-height:30px;border-radius:50%;font-size:0;letter-spacing:0;text-align:center;white-space:nowrap;overflow:hidden;background:#1a1a1a;color:#fff;box-shadow:0 1px 5px rgba(0,0,0,.25)}" +
    "#" + ID + " .hbn-eg-b span::before{content:'+';font:400 20px/30px Onest,Helvetica,Arial,sans-serif}" +
    "#" + ID + " .hbn-eg-b[disabled]{cursor:default}" +
    "#" + ID + " .hbn-eg-b[disabled] span{opacity:.5}" +
    "#" + ID + " .hbn-eg-b.hbn-eg-ok span{opacity:1}" +
    "#" + ID + " .hbn-eg-b.hbn-eg-ok span::before{content:'✓';font-size:15px}" +
    /* esqueleto: las mismas cajas, en gris y sin texto */
    "#" + ID + ".hbn-eg-sk .hbn-eg-img{background:#f1f1f1;border-color:#f1f1f1}" +
    "#" + ID + ".hbn-eg-sk .hbn-eg-n a{background:linear-gradient(#ececec,#ececec) left center/82% 9px no-repeat}" +
    "#" + ID + ".hbn-eg-sk .hbn-eg-p{background:linear-gradient(#ececec,#ececec) left center/46% 9px no-repeat}" +
    "#" + ID + ".hbn-eg-sk .hbn-eg-b{display:none}" +
    /* v3.5: renglón "Ya tenés 6 cuotas sin interés". Alto fijo, como todo. */
    "#" + ID + " .hbn-eg-6{margin:0 0 8px;padding:0;height:20px;line-height:20px;font-size:12px;font-weight:600;color:#1a1a1a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
    "#" + ID + " .hbn-eg-6::before{content:'✓';display:inline-block;margin-right:6px;font-weight:700;color:#c41828}" +
    "#" + ID + " .hbn-eg-6:last-child{margin-bottom:0}" +
    /* la otra fila del carrito no se muestra mientras está este bloque (o su esqueleto) */
    "#modal-cart." + CLASE_ON + " #hbn-completa{display:none!important}";

  /* v3.4: aviso de cambios del carrito en gris (ver encabezado). Siempre puesto. */
  try {
    if (!document.getElementById(ID + "-aviso-css")) {
      var sa = document.createElement("style"); sa.id = ID + "-aviso-css";
      sa.textContent = "#modal-cart #cart-shipping-container .js-shipping-calculator-response .alert.alert-warning{color:#1a1a1a!important;border-color:#e6e6e6!important;background:#faf8f6!important}";
      (document.head || document.documentElement).appendChild(sa);
    }
  } catch (e) {}

  /* ---------- datos ---------- */
  function centavos(sel, attr) {
    var e = $(sel); if (!e) return null;
    var v = parseFloat(e.getAttribute(attr)); return isNaN(v) ? null : v;
  }
  function netoCarrito() {
    var sub = centavos(".js-cart-subtotal", "data-priceraw");
    if (sub === null) return null;
    return sub - (centavos(".js-cart-discount", "data-priceraw") || 0);
  }
  /* v3.7: centavos de los renglones que NO se envían (gift cards). Sólo si
     además hay algo que sí se envía; si no, 0 y todo queda como lo deja el tema. */
  function noEnviable() {
    var t = 0, hayEnv = false;
    $$(".js-cart-item").forEach(function (r) {
      if (!r.classList.contains("js-cart-item-non-shippable")) { hayEnv = true; return; }
      var s = $(".js-cart-item-subtotal", r);
      var v = s ? String(s.textContent || s.getAttribute("data-component-value") || "") : "";
      var m = v.replace(/[^\d,]/g, "").split(",");
      var p = parseInt(m[0], 10);
      if (isNaN(p)) return;
      t += p * 100 + (m[1] ? (parseInt((m[1] + "0").slice(0, 2), 10) || 0) : 0);
    });
    return hayEnv ? t : 0;
  }
  /* lo que cuenta para el mínimo del envío gratis */
  function netoEnvio() {
    var neto = netoCarrito();
    if (neto === null) return null;
    var ne = 0;
    try { ne = noEnviable(); } catch (e) {}
    return Math.max(0, neto - ne);
  }
  function faltaCentavos() {
    var min = centavos(".js-ship-free-min", "data-pricemin");
    var neto = netoEnvio();
    if (min === null || neto === null || min <= 0) return null;
    return min - neto;
  }
  function hayItems() {
    if ($(".js-ajax-cart-list")) return $$(".js-cart-item").length > 0;
    try { return LS.cart.items.length > 0; } catch (e) { return false; }
  }
  /* lo que falta, sólo si el bloque corresponde; si no, null */
  function faltaSiCorresponde() {
    if (!$(".js-ship-free-rest")) return null;
    var falta = faltaCentavos();
    if (falta === null || falta <= 0 || falta > TOPE * 100) return null;
    return hayItems() ? falta : null;
  }
  /* v3.5 · 6 cuotas sin interés. Devuelve null (promo vencida, carrito vacío
     o sin dato), { falta: centavos } si todavía no llega, o { ok: true }.
     tnCuotas es lo último que dijo Tienda Nube para ESTE carrito (se lee en
     enganchar, de la respuesta del carrito) y tiene la última palabra. */
  var tnCuotas = null;
  function cuotasActiva() { return !isNaN(cuotasFinMs) && Date.now() < cuotasFinMs; }
  function cuotasEstado() {
    if (!cuotasActiva() || !$(".js-ship-free-rest") || !hayItems()) return null;
    var neto = netoCarrito();
    if (neto === null || neto <= 0) return null;
    var falta = CUOTAS_MINIMO * 100 - neto;
    if (falta > 0) return (tnCuotas !== null && tnCuotas >= CUOTAS_N) ? null : { falta: falta };
    return (tnCuotas !== null && tnCuotas < CUOTAS_N) ? null : { ok: true };
  }
  /* v2: del carrito dibujado (data-store="cart-item-<id de producto>"). LS.cart.items
     queda viejo cuando se saca un producto; sólo se usa si el tema no trae el dato. */
  function enCarrito() {
    var ids = {}, n = 0;
    $$('.js-cart-item[data-store^="cart-item-"]').forEach(function (r) {
      var id = parseInt(r.getAttribute("data-store").replace("cart-item-", ""), 10);
      if (id) { ids[id] = 1; n++; }
    });
    if (!n) { try { (LS.cart.items || []).forEach(function (i) { if (i.product && i.product.id) ids[i.product.id] = 1; }); } catch (e) {} }
    return ids;
  }
  function esTalle(v) { return /^\d{2}(\/\d{2})?$/.test(String(v || "").trim()); }

  /* ===== CATEGORÍA COMPARTIDA · v1 · idéntico en tag-completa-compra y tag-envio-gratis-sugerencias ===== */
  var CTC = window.__HBN_CTC__;
  if (!CTC || CTC.v !== 1) CTC = window.__HBN_CTC__ = (function () {
    var RUTA = "/completa-tu-compra/", GRILLA = 41776389, CLAVE = "hbn_ctc1";
    var FRESCO = 10 * 60000;      /* la categoría guardada se da por buena */
    var VIEJO = 60 * 60000;       /* vencida se puede usar mientras se renueva */
    var ESPERA = 6000;            /* tope de un pedido (y de los esqueletos) */
    var REINTENTO = 60000;        /* sin volver a pedir después de una falla */
    var mem = null, leido = false, firma = "", rev = 0, fallo = 0, pidiendo = false, programado = false, oyentes = [];

    function hay(v) { return !!v.available && v.is_visible !== false && (v.stock === null || v.stock === undefined || Number(v.stock) > 0); }
    /* del HTML de la categoría a una lista corta. null si no es la categoría
       (la página de 404 de esta tienda trae productos cualquiera) */
    function parsear(html) {
      var d = new DOMParser().parseFromString(html, "text/html");
      var grilla = d.querySelector('[data-store="category-grid-' + GRILLA + '"]');
      if (!grilla) return null;
      var out = [];
      [].forEach.call(grilla.querySelectorAll(".js-item-product"), function (c) {
        var pid = parseInt(c.getAttribute("data-product-id"), 10);
        var cont = c.querySelector("[data-variants]");
        var a = c.querySelector('a[href*="/productos/"]');
        var n = c.querySelector(".js-item-name");
        var nombre = ((n || a || {}).textContent || (a && a.getAttribute("title")) || "").trim();
        if (!pid || !cont || !a || !nombre) return;
        var vars = [];
        try { vars = JSON.parse(cont.getAttribute("data-variants") || "[]") || []; } catch (e) {}
        if (!vars.length) return;
        out.push({
          id: pid, nombre: nombre, url: a.getAttribute("href").split("?")[0],
          vars: vars.map(function (v) {
            return { id: v.id, precio: v.price_number_raw, antes: (v.compare_at_price_number_raw > v.price_number_raw) ? v.compare_at_price_number_raw : 0,
              img: v.image_url || "", o: [v.option0, v.option1, v.option2], ok: hay(v) };
          })
        });
      });
      return out;
    }
    /* instantáneo: {t, p, rev} o null. rev sólo cambia si cambió el contenido */
    function datos() {
      if (!mem && !leido) {
        leido = true;                 /* sessionStorage se lee una sola vez por página */
        try {
          var c = JSON.parse(sessionStorage.getItem(CLAVE) || "null");
          if (c && c.t && c.p && c.p.length !== undefined) { mem = c; firma = JSON.stringify(c.p); rev = mem.rev = (c.rev || 1); }
        } catch (e) {}
      }
      if (mem && Date.now() - mem.t > VIEJO) mem = null;
      return mem;
    }
    function fresco(c) { return !!c && Date.now() - c.t < FRESCO; }
    function falla() { return !!fallo && Date.now() - fallo < REINTENTO; }
    function avisar() { oyentes.slice().forEach(function (f) { try { f(); } catch (e) {} }); }
    /* un solo pedido a la vez; al terminar (bien, mal o por tiempo) avisa a los tags */
    function pedir() {
      if (pidiendo || fresco(datos()) || falla()) return;
      pidiendo = true;
      var ctl = window.AbortController ? new AbortController() : null;
      var corte = setTimeout(function () { fallo = Date.now(); if (ctl) ctl.abort(); avisar(); }, ESPERA);
      fetch(RUTA, ctl ? { credentials: "same-origin", signal: ctl.signal } : { credentials: "same-origin" })
        .then(function (r) { if (!r.ok) throw 0; return r.text(); })
        .then(function (html) {
          var p = parsear(html);
          if (!p) throw 0;
          var f = JSON.stringify(p);
          if (mem && f === firma) mem.t = Date.now();
          else { firma = f; rev++; mem = { t: Date.now(), p: p, rev: rev }; }
          fallo = 0;
          try { sessionStorage.setItem(CLAVE, JSON.stringify(mem)); } catch (e) {}
        })
        .catch(function () { fallo = Date.now(); })
        .then(function () { clearTimeout(corte); pidiendo = false; avisar(); });
    }
    function carritoAbierto() {
      var m = document.getElementById("modal-cart");
      return !!m && m.classList.contains("modal-show");
    }
    /* con el carrito cerrado no hay apuro: cuando la página terminó de cargar
       y el navegador está libre, para no competir con las fotos */
    function pedirSinApuro() {
      if (pidiendo || programado || falla() || fresco(datos())) return;
      if (carritoAbierto()) return pedir();
      programado = true;
      var ya = function () { programado = false; pedir(); };
      var libre = function () {
        if (window.requestIdleCallback) requestIdleCallback(ya, { timeout: 3000 }); else setTimeout(ya, 1200);
      };
      if (document.readyState === "complete") libre(); else window.addEventListener("load", libre);
    }
    return { v: 1, datos: datos, fresco: fresco, falla: falla, pedir: pedir, pedirSinApuro: pedirSinApuro,
      pidiendo: function () { return pidiendo; }, alCambiar: function (f) { oyentes.push(f); } };
  })();
  /* ===== fin CATEGORÍA COMPARTIDA ===== */

  /* v3: la categoría sale del bloque compartido (lista corta por producto, con
     todas las variantes). Acá se pasa a lo que usa este tag: sin gift cards,
     sólo variantes con stock, y si el producto lleva talle. Se rehace sólo
     cuando cambian los datos (d.rev). */
  var adaptado = { rev: -1, p: [] };
  function productos(d) {
    if (adaptado.rev === d.rev) return adaptado.p;
    var out = [];
    d.p.forEach(function (x) {
      if (/gift\s*card/i.test(x.nombre)) return;
      var talle = false;
      var disp = x.vars.filter(function (v) {
        if (esTalle(v.o[0]) || esTalle(v.o[1]) || esTalle(v.o[2])) talle = true;
        return v.ok;
      }).map(function (v) {
        return { id: v.id, precio: v.precio, antes: v.antes, img: v.img, opcion: v.o.filter(Boolean).join(" / ") };
      });
      if (disp.length) out.push({ id: x.id, nombre: x.nombre, url: x.url, talle: talle, variantes: disp });
    });
    adaptado = { rev: d.rev, p: out };
    return out;
  }

  /* elige, por producto, la variante más barata que cubre; si ninguna, la más cara */
  function elegir(productos, falta, excluir) {
    var lista = [];
    productos.forEach(function (p) {
      if (excluir[p.id]) return;
      var vs = p.variantes.slice().sort(function (a, b) { return a.precio - b.precio; });
      var v = null;
      for (var i = 0; i < vs.length; i++) if (vs[i].precio >= falta) { v = vs[i]; break; }
      if (!v) v = vs[vs.length - 1];
      lista.push({ p: p, v: v, cubre: v.precio >= falta });
    });
    /* v3.4 (8-dic-2026, pedido del dueño): si sumando una DESTELLO se llega al
       envío gratis, va primera (se vende mucho y es barata); NEGRO antes que
       SUELA. Si no alcanza, queda en el orden de siempre. */
    function pri(x) {
      if (!x.cubre || !/^\s*DESTELLO\b/i.test(x.p.nombre)) return 9;
      return /\bNEGRO\b/i.test(x.p.nombre) ? 0 : 1;
    }
    lista.sort(function (a, b) {
      if (pri(a) !== pri(b)) return pri(a) - pri(b);
      if (a.cubre !== b.cubre) return a.cubre ? -1 : 1;
      return a.cubre ? a.v.precio - b.v.precio : b.v.precio - a.v.precio;
    });
    return lista.slice(0, MAX_ITEMS);
  }

  /* ---------- UI ---------- */
  /* "$49.990", como lo muestra la tienda (LS.formatToCurrency da "$ 49.990,00") */
  function plata(c) {
    return "$" + Math.round(c / 100).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  }
  function miniatura(u) {
    if (!u) return "";
    u = u.replace(/-1024-1024\.(webp|jpe?g|png)$/i, "-320-0.$1");
    return u.indexOf("//") === 0 ? "https:" + u : u;
  }
  function el(tag, cls, txt) {
    var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e;
  }
  function ga(nombre, params) {
    try { if (window.dataLayerTN) (function () { window.dataLayerTN.push(arguments); })("event", nombre, params); } catch (e) {}
  }
  /* v3.1: acá había una función nativo() que buscaba dentro del carrito un
     título "Completá tu compra" y le ponía display:none al contenedor que lo
     envolvía. Con la fila de tag-completa-compra v5 (que ya no trae tarjetas
     del tema adentro) ese recorrido no encontraba dónde frenar y terminaba
     escondiendo el FORM ENTERO del carrito: carrito en blanco. Se sacó. Este
     tag ya no le toca el style a nada que no sea suyo: la otra fila se
     esconde sólo con la clase hbn-eg-on y la regla CSS de arriba. */
  var encendido = false;
  function encender(si) {
    if (encendido === si) return;
    encendido = si;
    var modal = $("#modal-cart");
    if (modal && OCULTAR_NATIVO) modal.classList.toggle(CLASE_ON, si);
  }
  function quitar() {
    var e = document.getElementById(ID); if (e) e.remove();
    encender(false);
  }
  /* la caja, siempre pegada debajo de la barra de envío gratis */
  function caja() {
    var barra = $(".js-ship-free-rest"); if (!barra) return null;
    if (!document.getElementById(ID + "-css")) { var s = el("style"); s.id = ID + "-css"; s.textContent = css; document.head.appendChild(s); }
    var box = document.getElementById(ID);
    if (!box) { box = el("div"); box.id = ID; }
    /* v3.1: alcanza con que esté en el mismo contenedor, después de la barra
       (4 = "viene después"); no se pelea con otro código por quedar pegada. */
    if (box.parentNode !== barra.parentNode || !(barra.compareDocumentPosition(box) & 4)) barra.parentNode.insertBefore(box, barra.nextSibling);
    return box;
  }
  function boton(tag, texto) {
    var b = el(tag, "hbn-eg-b"); b.appendChild(el("span", null, texto)); return b;
  }

  /* v2: lugar reservado mientras llega la categoría. Mismas cajas y mismos
     altos que el bloque final; se rellena en pintar() sin mover nada. */
  /* v3.5: obj es "envio" o "cuotas" (a qué empuja el bloque); ok6 = va
     arriba el renglón "Ya tenés 6 cuotas sin interés". */
  function bajada(falta, obj) {
    return "Te faltan " + plata(falta) + (obj === "cuotas" ? " para las " + CUOTAS_N + " cuotas" + CUOTAS_HASTA : " para el envío gratis");
  }
  function esqueleto(falta, obj, ok6) {
    var box = caja(); if (!box) return quitar();
    var clave = "s|" + obj + "|" + (ok6 ? 1 : 0) + "|" + falta;
    if (box.__clave === clave) return encender(true);
    box.__clave = clave;
    box.className = "hbn-eg-sk";
    box.innerHTML = "";
    if (ok6) box.appendChild(el("p", "hbn-eg-6", TEXTO_C_OK));
    box.appendChild(el("p", "hbn-eg-t", obj === "cuotas" ? TITULO_C : TITULO));
    box.appendChild(el("p", "hbn-eg-s", bajada(falta, obj)));
    var ul = el("ul", "hbn-eg-l");
    for (var i = 0; i < MAX_ITEMS; i++) {
      var li = el("li", "hbn-eg-i");
      li.appendChild(el("div", "hbn-eg-img"));
      var n = el("div", "hbn-eg-n"); n.appendChild(el("a")); n.appendChild(el("div", "hbn-eg-p"));
      li.appendChild(n);
      li.appendChild(boton("div", ""));
      ul.appendChild(li);
    }
    box.appendChild(ul);
    encender(true);
  }

  var ultimoVisto = null;
  /* v3.5: sólo el renglón "Ya tenés 6 cuotas sin interés", sin sugerencias.
     NO enciende hbn-eg-on: la fila "Completá tu compra" se sigue viendo. */
  function soloOk6() {
    var box = caja(); if (!box) return quitar();
    encender(false);
    if (box.__clave === "ok6") return;
    box.__clave = "ok6";
    box.className = "";
    box.innerHTML = "";
    box.appendChild(el("p", "hbn-eg-6", TEXTO_C_OK));
  }
  function pintar(falta, items, obj, ok6) {
    var box = caja(); if (!box) return quitar();
    var clave = "p|" + obj + "|" + (ok6 ? 1 : 0) + "|" + falta + "|" + items.map(function (i) { return i.v.id; }).join(",");
    if (box.__clave === clave) return encender(true);   /* ya está dibujado así: no tocar */
    box.__clave = clave;
    box.className = "";
    box.innerHTML = "";
    var cubre = items.length && items[0].cubre;
    var deCuotas = obj === "cuotas";
    if (ok6) box.appendChild(el("p", "hbn-eg-6", TEXTO_C_OK));
    box.appendChild(el("p", "hbn-eg-t", deCuotas ? (cubre ? TITULO_C : TITULO_C_CERCA) : (cubre ? TITULO : TITULO_CERCA)));
    box.appendChild(el("p", "hbn-eg-s", bajada(falta, obj)));
    var ul = el("ul", "hbn-eg-l");
    items.forEach(function (it) {
      var li = el("li", "hbn-eg-i");
      var img = el("img", "hbn-eg-img"); img.src = miniatura(it.v.img); img.alt = ""; img.loading = "lazy";
      var n = el("div", "hbn-eg-n");
      var a = el("a", null, it.p.nombre + (it.p.variantes.length > 1 && !it.p.talle && it.v.opcion ? " " + it.v.opcion : "")); a.href = it.p.url; a.title = a.textContent;
      var pr = el("div", "hbn-eg-p");
      if (it.v.antes) pr.appendChild(el("s", "hbn-eg-a", plata(it.v.antes)));
      pr.appendChild(document.createTextNode(plata(it.v.precio)));
      n.appendChild(a); n.appendChild(pr);
      /* único renglón que no está en el esqueleto (+12 px): sólo cuando ningún
         producto de la categoría cubre lo que falta */
      if (!it.cubre) n.appendChild(el("div", "hbn-eg-f", "te faltarían " + plata(falta - it.v.precio)));
      li.appendChild(img); li.appendChild(n);
      if (it.p.talle) {
        var lk = boton("a", "Elegir talle"); lk.href = it.p.url; lk.setAttribute("aria-label", "Elegir talle de " + it.p.nombre); li.appendChild(lk);
      } else {
        var b = boton("button", "Agregar"); b.type = "button"; b.setAttribute("aria-label", "Agregar " + it.p.nombre);
        b.addEventListener("click", function () { agregar(it, b, falta, obj); });
        li.appendChild(b);
      }
      ul.appendChild(li);
    });
    box.appendChild(ul);
    encender(true);
    if (clave !== ultimoVisto) { ultimoVisto = clave; ga(deCuotas ? "hbn_cuotas6_ver" : "hbn_envio_gratis_ver", { falta: Math.round(falta / 100), cubre: cubre ? 1 : 0, items: items.map(function (i) { return i.p.nombre; }).join("|") }); }
  }

  function agregar(it, btn, falta, obj) {
    if (!window.LS || !LS.addToCartEnhanced || !window.jQueryNuvem) { location.href = it.p.url; return; }
    if (btn.disabled) return;
    var txt = btn.firstChild;
    btn.disabled = true; txt.textContent = "Agregando…";
    var f = el("form"); f.method = "post"; f.action = "/comprar/"; f.style.display = "none";
    f.innerHTML = '<input name="add_to_cart" value="' + it.p.id + '"><input name="variant_id" value="' + it.v.id + '"><input name="quantity" value="1"><button type="button" class="js-addtocart"></button>';
    document.body.appendChild(f);                    /* fuera del modal, a propósito */
    ga(obj === "cuotas" ? "hbn_cuotas6_agregar" : "hbn_envio_gratis_agregar", { item_name: it.p.nombre, price: Math.round(it.v.precio / 100), falta: Math.round(falta / 100) });
    var listo = function () { txt.textContent = "Agregado"; btn.classList.add("hbn-eg-ok"); setTimeout(function () { f.remove(); revisar(); }, 300); };
    var error = function () { btn.disabled = false; txt.textContent = "Agregar"; f.remove(); };
    try {
      LS.addToCartEnhanced(jQueryNuvem(f), "Agregado", "Agregando…", "No tenemos más stock de este producto.", false, listo, error);
    } catch (e) { error(); location.href = it.p.url; }
  }

  /* ===== v4 · LO QUE ESTUVISTE MIRANDO =====
     Los productos que miró esta clienta (los anota el tag de vistos en
     localStorage "hbn_vistos", con el talle si lo tocó) van primeros en la
     fila, con el talle a elección sin salir del carrito. También llenan el
     carrito vacío. Si no miró nada, todo sigue como en la v3.72.
     Talles, precio y stock se guardan en "hbn_mir1" al mirar la ficha y se
     dan por buenos MIR_FRESCO; vencidos, se releen de la ficha al abrir el
     carrito. Nada de esto sale del navegador de la clienta. */
  var MIR = "hbn_mir1", MIR_FRESCO = 30 * 60000, MIR_DIAS = 30, MIR_MAX = 4, MIR_FILA = 8;
  var TITULO_M = "Lo que estuviste mirando";
  var mirMem = null, mirFallo = {}, mirPidiendo = false;

  var cssM = "" +
    ".hbn-mi .hbn-mi-l{list-style:none;margin:0;padding:0 0 6px;display:flex;gap:10px;overflow-x:auto;-webkit-overflow-scrolling:touch;scroll-snap-type:x proximity;scrollbar-width:none}" +
    ".hbn-mi .hbn-mi-l::-webkit-scrollbar{display:none}" +
    ".hbn-mi .hbn-mi-i{flex:0 0 138px;width:138px;min-width:0;margin:0;padding:0;display:block;text-align:left;scroll-snap-align:start;font-size:12px;line-height:16px}" +
    ".hbn-mi .hbn-mi-f{position:relative;display:block;box-sizing:border-box;width:100%;height:138px;margin:0 0 6px;border:1px solid #ececec;border-radius:8px;background:#fff;overflow:hidden}" +
    ".hbn-mi .hbn-mi-f img{display:block;width:100%;height:100%;object-fit:cover;margin:0}" +
    ".hbn-mi .hbn-mi-n{display:block;height:16px;font-size:12px;line-height:16px;color:inherit;text-decoration:none;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
    ".hbn-mi .hbn-mi-p{height:16px;font-weight:700;white-space:nowrap;overflow:hidden}" +
    ".hbn-mi .hbn-mi-p s{color:#767676;font-weight:400;font-size:11px;margin-right:4px}" +
    ".hbn-mi .hbn-mi-g{height:15px;font-size:10.5px;line-height:15px;color:#767676;white-space:nowrap;overflow:hidden}" +
    ".hbn-mi .hbn-mi-g.ok{color:#1c7a3e;font-weight:700}" +
    ".hbn-mi .hbn-mi-b{position:relative;display:block;box-sizing:border-box;width:100%;height:36px;margin:6px 0 4px;padding:0 4px;border:0;border-radius:18px;background:#1a1a1a;color:#fff;box-shadow:none;font:600 12px/36px inherit;font-family:inherit;letter-spacing:0;text-transform:none;text-align:center;text-decoration:none;white-space:nowrap;cursor:pointer;-webkit-appearance:none;appearance:none}" +
    ".hbn-mi .hbn-mi-b::after{content:'';position:absolute;top:-4px;bottom:-4px;left:0;right:0}" +
    ".hbn-mi .hbn-mi-b[disabled]{opacity:.6;cursor:default}" +
    ".hbn-mi .hbn-mi-b.ok{opacity:1;background:#1c7a3e}" +
    ".hbn-mi .hbn-mi-tl{position:absolute;left:0;right:0;bottom:0;box-sizing:border-box;max-height:100%;overflow-y:auto;padding:6px 4px;display:flex;flex-wrap:wrap;gap:4px;justify-content:center;background:rgba(255,255,255,.97);border-top:1px solid #e4e4e4}" +
    ".hbn-mi .hbn-mi-tl button{box-sizing:border-box;flex:0 0 40px;min-width:0;width:40px;height:40px;margin:0;padding:0;border:1px solid #1a1a1a;border-radius:8px;background:#fff;color:#1a1a1a;font:600 12px/1 inherit;font-family:inherit;letter-spacing:0;text-align:center;cursor:pointer;-webkit-appearance:none;appearance:none}" +
    ".hbn-mi .hbn-mi-tl button[disabled]{border-color:#ddd;color:#aaa;font-weight:400;text-decoration:line-through;cursor:default}" +
    ".hbn-mi .hbn-mi-sk .hbn-mi-f{background:#f1f1f1;border-color:#f1f1f1}" +
    ".hbn-mi .hbn-mi-sk .hbn-mi-n{background:linear-gradient(#ececec,#ececec) left center/82% 9px no-repeat}" +
    ".hbn-mi .hbn-mi-sk .hbn-mi-p{background:linear-gradient(#ececec,#ececec) left center/46% 9px no-repeat}" +
    ".hbn-mi .hbn-mi-sk .hbn-mi-b{background:#ececec}" +
    "#hbn-mi-vacio{margin:26px 0 20px;color:#1a1a1a}" +
    "#hbn-mi-vacio .hbn-mi-vt{margin:0;padding:0;font-size:17px;line-height:22px;font-weight:600}" +
    "#hbn-mi-vacio .hbn-mi-vs{margin:2px 0 12px;padding:0;font-size:12px;line-height:16px;color:#666}" +
    "#hbn-mi-vacio .hbn-mi-l{flex-wrap:wrap;gap:18px 12px;overflow:visible}" +
    "#hbn-mi-vacio .hbn-mi-i{flex:0 0 calc(50% - 6px);width:calc(50% - 6px)}" +
    "#hbn-mi-vacio .hbn-mi-f{height:150px}" +
    "#hbn-mi-vacio .hbn-mi-g{display:none}";
  function estiloM() {
    if (document.getElementById("hbn-mi-css")) return;
    var s = el("style"); s.id = "hbn-mi-css"; s.textContent = cssM; document.head.appendChild(s);
  }
  function norm(u) {
    return String(u || "").replace(/[?#].*$/, "").replace(/^(https?:)?\/\/[^\/]+/, "").replace(/\/+$/, "").toLowerCase();
  }
  function carritoAbierto() {
    var m = document.getElementById("modal-cart");
    return !!m && m.classList.contains("modal-show");
  }
  /* variantes del tema -> lo mínimo. multi = hay algo más que el talle para elegir */
  function compactar(id, vars) {
    var grupos = {}, n = 0, conTalle = false;
    var vs = vars.map(function (v) {
      var t = "", resto = [];
      (v.o || [v.option0, v.option1, v.option2]).forEach(function (o) {
        if (!o) return;
        if (esTalle(o)) { t = String(o).trim(); conTalle = true; } else resto.push(o);
      });
      var k = resto.join("|"); if (!grupos[k]) { grupos[k] = 1; n++; }
      var p = v.o ? v.precio : v.price_number_raw;
      var a = v.o ? v.antes : v.compare_at_price_number_raw;
      var vis = v.o ? true : v.is_visible !== false;
      var ok = v.o ? v.ok : (!!v.available && vis && (v.stock === null || v.stock === undefined || Number(v.stock) > 0));
      return { id: v.id, t: t, p: p || 0, a: a > p ? a : 0, ok: ok && p > 0, vis: vis };
    }).filter(function (v) { return v.vis; });
    vs.sort(function (x, y) { return parseInt(x.t, 10) - parseInt(y.t, 10) || 0; });
    return { id: id, multi: n > 1, talle: conTalle, v: vs };
  }
  function mirLeer() {
    if (mirMem) return mirMem;
    try { mirMem = JSON.parse(localStorage.getItem(MIR) || "{}") || {}; } catch (e) { mirMem = {}; }
    return mirMem;
  }
  function mirGuardar(k, x) {
    var m = mirLeer(); x.t = Date.now(); m[k] = x;
    var ks = Object.keys(m).sort(function (a, b) { return m[b].t - m[a].t; });
    ks.slice(12).forEach(function (z) { delete m[z]; });
    try { localStorage.setItem(MIR, JSON.stringify(m)); } catch (e) {}
  }
  /* en la ficha: guardar talles, precio y stock de lo que está mirando */
  function anotarFicha() {
    if (!/^\/productos\//.test(location.pathname) || !window.LS || !LS.product || !LS.product.id || !LS.variants || !LS.variants.length) return;
    if (String(LS.variants[0].product_id) !== String(LS.product.id)) return;
    var can = document.querySelector('link[rel="canonical"]');
    mirGuardar(norm(can ? can.href : location.href), compactar(LS.product.id, LS.variants));
  }
  function leerVistos() {
    try {
      var x = JSON.parse(localStorage.getItem("hbn_vistos") || "[]");
      var corte = Date.now() - MIR_DIAS * 86400000;
      return Array.isArray(x) ? x.filter(function (p) { return p && p.u && p.n && p.i && p.t > corte && !/gift\s*card/i.test(p.n); }) : [];
    } catch (e) { return []; }
  }
  /* los que se pueden ofrecer: ni agotados ni ya puestos en el carrito.
     x = null: hay que releer la ficha (mientras tanto va una tarjeta gris) */
  function mirados(excluir) {
    var m = mirLeer(), urls = {}, out = [];
    $$(".js-cart-item a[href]").forEach(function (a) { urls[norm(a.getAttribute("href"))] = 1; });
    leerVistos().some(function (p) {
      var k = norm(p.u), x = m[k];
      if (urls[k] || (x && excluir[x.id]) || (mirFallo[k] && Date.now() - mirFallo[k] < 60000)) return false;
      var fresco = x && Date.now() - x.t < MIR_FRESCO;
      if (fresco && !x.v.some(function (v) { return v.ok; })) return false;
      out.push({ k: k, u: p.u, nombre: p.n, img: p.i.replace(/-640-0\.(webp|jpe?g|png)$/i, "-320-0.$1"), tocado: p.s || "", x: fresco ? x : null, visto: 1 });
      return out.length >= MIR_MAX;
    });
    return out;
  }
  /* relee las fichas vencidas, de a una y sólo con el carrito abierto */
  function refrescar() {
    if (mirPidiendo || !carritoAbierto()) return;
    var f = mirados(hayItems() ? enCarrito() : {}).filter(function (c) { return !c.x; })[0];
    if (!f) return;
    mirPidiendo = true;
    var ctl = window.AbortController ? new AbortController() : null;
    var corte = setTimeout(function () { if (ctl) ctl.abort(); }, 6000);
    fetch(f.k + "/", ctl ? { credentials: "same-origin", signal: ctl.signal } : { credentials: "same-origin" })
      .then(function (r) { if (!r.ok) throw 0; return r.text(); })
      .then(function (h) {
        var id = /LS\.product\s*=\s*\{\s*id\s*:\s*(\d+)/.exec(h), i = h.indexOf("LS.variants = [");
        if (!id || i < 0) throw 0;
        var t = h.slice(i + 14, h.indexOf("\n", i)).replace(/;\s*$/, "");
        mirGuardar(f.k, compactar(parseInt(id[1], 10), JSON.parse(t)));
      })
      .catch(function () { mirFallo[f.k] = Date.now(); })
      .then(function () { clearTimeout(corte); mirPidiendo = false; actualizar(); refrescar(); });
  }
  function varianteDe(c) {
    if (c.fija) return c.fija;
    var ok = c.x.v.filter(function (v) { return v.ok; });
    return ok.filter(function (v) { return c.tocado && v.t === c.tocado; })[0] || ok[0];
  }
  function gris() {
    var li = el("li", "hbn-mi-i hbn-mi-sk");
    li.appendChild(el("div", "hbn-mi-f")); li.appendChild(el("div", "hbn-mi-n")); li.appendChild(el("div", "hbn-mi-p"));
    li.appendChild(el("div", "hbn-mi-g")); li.appendChild(el("div", "hbn-mi-b"));
    return li;
  }
  function sumar(c, v, btn, lugar) {
    if (btn.disabled) return;
    if (!window.LS || !LS.addToCartEnhanced || !window.jQueryNuvem) { location.href = c.u; return; }
    var antes = btn.textContent;
    btn.disabled = true; btn.textContent = "Agregando…";
    var f = el("form"); f.method = "post"; f.action = "/comprar/"; f.style.display = "none";
    f.innerHTML = '<input name="add_to_cart" value="' + c.x.id + '"><input name="variant_id" value="' + v.id + '"><input name="quantity" value="1"><button type="button" class="js-addtocart"></button>';
    document.body.appendChild(f);                    /* fuera del modal, a propósito */
    ga("hbn_mirados_agregar", { item_name: c.nombre, price: Math.round(v.p / 100), talle: v.t, lugar: lugar, origen: c.visto ? "mirado" : "categoria" });
    var listo = function () { btn.textContent = "✓ Agregado"; btn.classList.add("ok"); setTimeout(function () { f.remove(); revisar(); }, 300); };
    var error = function () { btn.disabled = false; btn.textContent = antes; f.remove(); };
    try { LS.addToCartEnhanced(jQueryNuvem(f), "Agregado", "Agregando…", "No tenemos más stock de este producto.", false, listo, error); }
    catch (e) { error(); location.href = c.u; }
  }
  function tarjeta(c, falta, obj, lugar) {
    var v = varianteDe(c), li = el("li", "hbn-mi-i");
    var foto = el("a", "hbn-mi-f"); foto.href = c.u; foto.tabIndex = -1; foto.setAttribute("aria-hidden", "true");
    var caja = el("div"); caja.style.position = "relative";
    var img = el("img"); img.src = c.img; img.alt = ""; img.loading = "lazy"; foto.appendChild(img);
    caja.appendChild(foto); li.appendChild(caja);
    var a = el("a", "hbn-mi-n", c.nombre); a.href = c.u; a.title = c.nombre; li.appendChild(a);
    var pr = el("div", "hbn-mi-p"); if (v.a) pr.appendChild(el("s", null, plata(v.a)));
    pr.appendChild(document.createTextNode(plata(v.p))); li.appendChild(pr);
    var llega = falta !== null && v.p >= falta;
    li.appendChild(el("div", "hbn-mi-g" + (llega ? " ok" : ""), falta === null || (!llega && falta - v.p > TOPE * 100) ? "" : llega ? (obj === "cuotas" ? "✓ Llegás a las " + CUOTAS_N + " cuotas" : "✓ Llegás al envío gratis") : "te faltarían " + plata(falta - v.p)));
    if (c.x.multi && !c.fija) {
      var lk = el("a", "hbn-mi-b", "Ver opciones"); lk.href = c.u; lk.setAttribute("aria-label", "Ver opciones de " + c.nombre); li.appendChild(lk);
      return li;
    }
    var b = el("button", "hbn-mi-b"); b.type = "button"; li.appendChild(b);
    if (!c.x.talle || c.fija) {
      b.textContent = "Agregar"; b.setAttribute("aria-label", "Agregar " + c.nombre);
      b.addEventListener("click", function () { sumar(c, v, b, lugar); });
      return li;
    }
    if (c.tocado && v.t === c.tocado) {
      b.textContent = "Sumar talle " + v.t;
      b.addEventListener("click", function () { sumar(c, v, b, lugar); });
      return li;
    }
    b.textContent = "Elegir talle"; b.setAttribute("aria-expanded", "false");
    b.addEventListener("click", function () {
      var tl = $(".hbn-mi-tl", caja);
      if (tl) { tl.remove(); b.textContent = "Elegir talle"; b.setAttribute("aria-expanded", "false"); setTimeout(actualizar, 0); return; }
      tl = el("div", "hbn-mi-tl"); tl.setAttribute("role", "group"); tl.setAttribute("aria-label", "Talles de " + c.nombre);
      var vs = c.x.v; if (vs.length > 6) vs = vs.filter(function (z) { return z.ok; });
      vs.forEach(function (z) {
        var t = el("button", null, z.t); t.type = "button"; t.setAttribute("aria-label", "Talle " + z.t + (z.ok ? "" : ", agotado"));
        if (!z.ok) t.disabled = true;
        else t.addEventListener("click", function () { tl.remove(); sumar(c, z, b, lugar); });
        tl.appendChild(t);
      });
      caja.appendChild(tl); b.textContent = "Elegí tu talle"; b.setAttribute("aria-expanded", "true");
      ga("hbn_mirados_talle", { item_name: c.nombre, lugar: lugar });
    });
    return li;
  }
  function firmaM(cs) {
    return cs.map(function (c) {
      return c ? c.k + (c.x ? ":" + c.tocado + (c.fija ? c.fija.id : "") + c.x.v.map(function (v) { return v.id + (v.ok ? "+" : "-") + v.p; }).join(",") : "~") : "?";
    }).join("|");
  }
  var ultimaFila = "";
  function filaMirados(vis, falta, obj, ok6) {
    var box = caja(); if (!box) return quitar();
    estiloM();
    var cubre = function (c) { return c.x && varianteDe(c).p >= falta ? 0 : 1; };
    var cs = vis.map(function (c, i) { return { c: c, i: i }; }).sort(function (a, b) { return cubre(a.c) - cubre(b.c) || a.i - b.i; }).map(function (z) { return z.c; });
    var exc = enCarrito(), ya = {};
    vis.forEach(function (c) { ya[c.k] = 1; if (c.x) exc[c.x.id] = 1; });
    var d = CTC.datos();
    if (d) {
      if (!CTC.fresco(d)) CTC.pedirSinApuro();
      var crudo = {}; d.p.forEach(function (p) { crudo[p.id] = p; });
      elegir(productos(d), falta, exc).slice(0, MIR_FILA - cs.length).forEach(function (it) {
        var k = norm(it.p.url); if (ya[k]) return;
        var x = compactar(it.p.id, crudo[it.p.id].vars);
        var c = { k: k, u: it.p.url, nombre: it.p.nombre, img: miniatura(it.v.img), tocado: "", x: x };
        if (x.multi && !x.talle) {                   /* colores de cartera o cinto: la misma variante que elegía la v3 */
          c.fija = x.v.filter(function (v) { return v.id === it.v.id; })[0]; c.nombre += " " + it.v.opcion;
        }
        cs.push(c);
      });
    } else if (!CTC.falla()) { CTC.pedirSinApuro(); cs.push(null, null); }
    var clave = "m|" + obj + "|" + (ok6 ? 1 : 0) + "|" + falta + "|" + firmaM(cs);
    if (carritoAbierto()) {
      refrescar();
      var f = vis.map(function (c) { return c.nombre; }).join("|");
      if (f !== ultimaFila) { ultimaFila = f; ga("hbn_mirados_ver", { lugar: "fila", items: f, falta: Math.round(falta / 100) }); }
    }
    if (box.__clave === clave) return encender(true);
    /* está eligiendo talle y el carrito no cambió: no redibujar debajo del dedo */
    if (box.__firme === falta && $(".hbn-mi-tl", box)) return encender(true);
    box.__clave = clave; box.__firme = falta;
    var rueda = $(".hbn-mi-l", box), x0 = rueda ? rueda.scrollLeft : 0;
    box.className = "hbn-mi"; box.innerHTML = "";
    if (ok6) box.appendChild(el("p", "hbn-eg-6", TEXTO_C_OK));
    box.appendChild(el("p", "hbn-eg-t", TITULO_M));
    box.appendChild(el("p", "hbn-eg-s", bajada(falta, obj)));
    var ul = el("ul", "hbn-mi-l");
    cs.forEach(function (c) { ul.appendChild(c && c.x ? tarjeta(c, falta, obj, "fila") : gris()); });
    box.appendChild(ul);
    if (x0) ul.scrollLeft = x0;
    encender(true);
  }
  /* carrito vacío: hoy es una pantalla casi en blanco. Va dentro de la caja
     del mensaje del tema, que el tema muestra y esconde solo. */
  var ultimoVacio = "";
  function vacio() {
    var cont = $("#modal-cart .js-empty-ajax-cart"); if (!cont) return;
    var box = document.getElementById("hbn-mi-vacio");
    var vis = hayItems() ? [] : mirados({});
    if (!vis.length) { if (box) box.remove(); return; }
    estiloM();
    var clave = firmaM(vis);
    if (!box) { box = el("div", "hbn-mi"); box.id = "hbn-mi-vacio"; cont.appendChild(box); }
    if (box.__clave !== clave && !$(".hbn-mi-tl", box)) {
      box.__clave = clave; box.innerHTML = "";
      box.appendChild(el("p", "hbn-mi-vt", "Seguí donde lo dejaste"));
      box.appendChild(el("p", "hbn-mi-vs", "Lo último que estuviste mirando"));
      var ul = el("ul", "hbn-mi-l");
      vis.forEach(function (c) { ul.appendChild(c.x ? tarjeta(c, null, "", "vacio") : gris()); });
      box.appendChild(ul);
    }
    if (carritoAbierto()) {
      refrescar();
      var f = vis.map(function (c) { return c.nombre; }).join("|");
      if (f !== ultimoVacio) { ultimoVacio = f; ga("hbn_mirados_ver", { lugar: "vacio", items: f }); }
    }
  }
  /* ===== fin v4 ===== */

  /* ---------- cuándo ---------- */
  /* v2: decide EN EL MOMENTO, sin esperar. Es barato (lee cuatro atributos y
     no redibuja si nada cambió), así que puede correr en cada cambio del carrito. */
  /* v3.2: el monto que falta en la barra del tema (ver encabezado) */
  function barraMonto() {
    var msgs = $$(".js-ship-free-rest-message");
    if (!msgs.length) return;
    var min = centavos(".js-ship-free-min", "data-pricemin");
    var neto = netoEnvio();
    if (min === null || neto === null || min <= 0) return;
    var falta = min - neto;
    if (falta <= 0 || !hayItems()) return;           /* logrado o vacío: lo que ponga el tema */
    var txt = plata(falta);
    /* v3.7: hay gift card en el carrito y el tema la contó: se corrige la barra entera */
    var corregir = false;
    try { corregir = noEnviable() > 0; } catch (e) {}
    /* OJO: en el carrito hay DOS barras (la del regalo va primero): sólo la del envío.
       v3.72: si este tag tocó el ancho (marca __hbnW), lo sigue manteniendo aunque la
       gift card ya no esté: al quitarla, el tema redibuja la barra cuando el renglón
       todavía está y el ancho quedaba viejo (26,5% en vez de 93,2%). */
    var act = $(".js-ship-free-rest .js-bar-progress-active");
    if (act && (corregir || act.__hbnW)) {
      var ancho = Math.max(0, Math.min(100, Math.round(neto / min * 1000) / 10)) + "%";
      if (act.style.width !== ancho) act.style.width = ancho;
      act.__hbnW = 1;
    }
    msgs.forEach(function (msg) {
      if (corregir) {
        var quiere = neto >= min * MONTO_DESDE ? "amount" : "condition";
        var d = $(".js-ship-free-dif", msg);
        if (d && d.textContent !== txt) d.textContent = txt;
        if (!msg.classList.contains(quiere) || msg.classList.contains("success")) {
          msg.classList.remove("condition", "success", "amount"); msg.classList.add(quiere);
        }
        return;
      }
      var esMonto = msg.classList.contains("amount");
      if (!esMonto && neto < min * MONTO_DESDE) return;   /* lejos: queda el texto del tema */
      var dif = $(".js-ship-free-dif", msg);
      if (!dif) return;
      if (dif.textContent !== txt) dif.textContent = txt;
      if (!esMonto) { msg.classList.remove("condition", "success"); msg.classList.add("amount"); }
    });
  }
  /* v4.1 (22-dic-2026, pedido del dueño): con UN solo par de DESTELLO o TREK
     en el carrito (el caso de las compras de $29.990 solas), este bloque no
     se muestra y deja el lugar a la fila "Llevala también en otro color" de
     completa-compra v6.3. Con dos pares o cualquier otra cosa en el carrito,
     todo sigue como en la v4. Sólo cede si ese otro tag está cargado. */
  var FAMILIA_COLOR = { DESTELLO: 1, TREK: 1, KIRA: 1 };   /* v4.2: KIRA sumada (22-dic) */
  function cedeAColores() {
    if (!(window.__HBN_COMPLETA__ >= 6.3)) return false;
    var filas = $$(".js-cart-item");
    if (filas.length !== 1) return false;
    var t = String(filas[0].textContent || "").trim();
    if (!FAMILIA_COLOR[t.split(/[\s(]+/)[0].toUpperCase()]) return false;
    var m = /\(([^()]*)\)/.exec(t);
    if (!m || !esTalle(m[1].split(",").pop())) return false;
    var q = filas[0].querySelector('input.js-cart-quantity-input, input[type="number"]');
    return !q || (parseInt(q.value, 10) || 1) === 1;
  }
  function actualizar() {
    try { barraMonto(); } catch (e) {}
    try { vacio(); } catch (e) {}
    try { if (cedeAColores()) return quitar(); } catch (e) {}
    var falta = faltaSiCorresponde();
    /* v3.5: a qué empuja el bloque. Con la promo vencida c6 es null y lo que
       sigue es, paso por paso, la v3.4. */
    var c6 = null;
    try { c6 = cuotasEstado(); } catch (e) {}
    var ok6 = !!(c6 && c6.ok);
    var obj = "envio";
    if (c6 && c6.falta && (falta === null || c6.falta < falta)) { obj = "cuotas"; falta = c6.falta; }
    /* v4: si miró algo, la fila arranca con eso. Se muestra aunque falte más
       que TOPE (no es "comprá de más": es lo que ya estaba mirando) y no
       cuando ya llegó al envío gratis. */
    try {
      var fv = falta;
      if (fv === null && $(".js-ship-free-rest") && hayItems()) { var fc = faltaCentavos(); if (fc > 0) fv = fc; }
      var vis = fv === null ? [] : mirados(enCarrito());
      if (vis.length) return filaMirados(vis, fv, obj, ok6);
    } catch (e) {}
    var sinBloque = ok6 ? soloOk6 : quitar;          /* sin sugerencias: queda el renglón, o nada */
    if (falta === null) return sinBloque();
    var d = CTC.datos();
    if (d) {
      var items = elegir(productos(d), falta, enCarrito());
      if (!CTC.fresco(d)) CTC.pedirSinApuro();       /* se usa lo guardado y se renueva por detrás */
      if (!items.length) return sinBloque();
      return pintar(falta, items, obj, ok6);
    }
    if (CTC.falla()) return sinBloque();             /* sin datos y sin red: no se reserva nada */
    esqueleto(falta, obj, ok6);
    CTC.pedirSinApuro();
  }
  /* una pasada ya y otra a los 250 ms, por si el tema escribe el subtotal después */
  var timer = null;
  function revisar() {
    actualizar();
    clearTimeout(timer);
    timer = setTimeout(actualizar, 250);
  }

  /* v2: adelantar el pedido de la categoría. Al apoyar el dedo en "Agregar al
     carrito" (si con ese producto el carrito queda a tiro del envío gratis) o
     en la bolsa (si ya lo está). Un solo listener, no hace nada más. */
  function adelantar(e) {
    var t = e.target && e.target.closest && e.target.closest('.js-addtocart, [data-toggle="#modal-cart"]');
    if (!t || CTC.pidiendo() || CTC.fresco(CTC.datos()) || CTC.falla()) return;
    var min = centavos(".js-ship-free-min", "data-pricemin");
    if (!min || min <= 0) return;
    var neto = netoCarrito() || 0;
    var precio = 0;
    if (t.classList.contains("js-addtocart")) {
      var cont = t.closest(".js-product-container, .js-item-product");
      var pe = (cont && cont.querySelector(".js-price-display[data-product-price]")) || document.getElementById("price_display");
      precio = pe ? parseFloat(pe.getAttribute("data-product-price")) : NaN;
      if (isNaN(precio)) { if (min - neto > 0) CTC.pedir(); return; }   /* sin precio a mano: pedir si todavía no hay envío gratis */
    } else if (!hayItems()) return;
    var falta = min - neto - precio;
    if (falta > 0 && falta <= TOPE * 100) return CTC.pedir();
    /* v3.5: también si el carrito va a quedar por debajo del mínimo de las 6 cuotas */
    if (cuotasActiva() && neto + precio > 0 && neto + precio < CUOTAS_MINIMO * 100) CTC.pedir();
  }

  function enganchar() {
    if (window.LS && typeof LS.freeShippingProgress === "function" && !LS.freeShippingProgress.__hbn2) {
      var orig = LS.freeShippingProgress;
      LS.freeShippingProgress = function () { var r = orig.apply(this, arguments); revisar(); return r; };
      LS.freeShippingProgress.__hbn2 = 1;
    }
    /* v3.5: leer (sólo leer) cuántas cuotas sin interés dice Tienda Nube para
       este carrito. La función del tema corre igual y primero; tag-cuotas-
       carrito la envuelve de la misma forma y no se molestan. */
    if (window.LS && typeof LS.refreshTotals === "function" && !LS.refreshTotals.__hbnEg6) {
      var origRT = LS.refreshTotals;
      LS.refreshTotals = function (r) {
        var res = origRT.apply(this, arguments);
        try {
          var b = r && r.cart && r.cart.best_installments_data;
          if (b) { tnCuotas = parseInt(b.max_installments_without_interest, 10) || 1; revisar(); }
        } catch (e) {}
        return res;
      };
      LS.refreshTotals.__hbnEg6 = 1;
      /* conservar las marcas de otros tags que ya la habían envuelto */
      if (origRT.__hbnCuotas) LS.refreshTotals.__hbnCuotas = origRT.__hbnCuotas;
    }
    if (!enganchar.hecho) {
      enganchar.hecho = 1;
      var lista = $(".js-ajax-cart-list");
      if (lista && window.MutationObserver) new MutationObserver(revisar).observe(lista, { childList: true, subtree: true });
      var barra = $(".js-ship-free-rest");
      if (barra && window.MutationObserver) new MutationObserver(revisar).observe(barra, { attributes: true, subtree: true, characterData: true });
      CTC.alCambiar(actualizar);                     /* llegó (o falló) la categoría: volver a decidir */
      document.addEventListener("pointerdown", adelantar, { capture: true, passive: true });
      var modal = document.getElementById("modal-cart");
      if (modal && window.MutationObserver) {        /* v4: al abrir el carrito, releer lo vencido */
        var abierto = false;
        new MutationObserver(function () { var a = carritoAbierto(); if (a !== abierto) { abierto = a; if (a) revisar(); } }).observe(modal, { attributes: true, attributeFilter: ["class"] });
      }
      try { anotarFicha(); } catch (e) {}
    }
    revisar();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", enganchar);
  else enganchar();
  /* si LS carga después del tag (corta sola: 10 s como mucho) */
  var intentos = 0, esperar = setInterval(function () {
    if (window.LS && LS.freeShippingProgress && !LS.freeShippingProgress.__hbn2) enganchar();
    if ((window.LS && LS.freeShippingProgress && LS.freeShippingProgress.__hbn2) || ++intentos > 40) clearInterval(esperar);
  }, 250);
})();
