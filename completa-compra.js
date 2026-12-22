/* heben.com.ar · completa-compra · documentación en la copia local del tag */
(function () {
  "use strict";

  if (window.__HBN_COMPLETA__) return;   /* GTM a veces inyecta dos veces */
  window.__HBN_COMPLETA__ = 6.4;

  /* v6: orden de la fila (ver encabezado). Primera palabra del nombre. */
  var PRIMERO = "CINTO";
  var SEGUNDO = "DESTELLO";   /* v6.1 (8-dic-2026, pedido del dueño): se vende mucho y es barata */
  var CRUZADA = { DESTELLO: "KIRA", KIRA: "DESTELLO" };

  /* v6.3: modelos que se ofrecen "en tu talle" cuando ya hay uno en el carrito */
  var FAMILIA = { DESTELLO: 1, TREK: 1, KIRA: 1 };   /* v6.4: KIRA sumada (22-dic) */
  var TITULO_COLOR = "Llevala también en otro color";
  var TITULO_PAR = "Sumá otro par en tu talle";

  var TITULO = "Completá tu compra";
  var CLASE_EG = "hbn-eg-on";            /* la pone el tag de envío gratis en #modal-cart */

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

  /* Título, foto, nombre y precio tienen ALTO FIJO: de eso depende que el
     esqueleto y la fila midan lo mismo. Si se cambia un alto, cambia en los dos. */
  var CSS = [
    ".hbn-cc{margin:6px 0 14px;padding:14px 0 4px;border-top:1px solid rgba(0,0,0,.08)}",
    ".hbn-cc-h{font-size:.9rem;font-weight:600;margin:0 0 10px;padding:0;height:24px;line-height:24px;white-space:nowrap;overflow:hidden}",
    ".hbn-cc-row{display:flex;gap:10px;overflow-x:auto;scroll-snap-type:x proximity;padding-bottom:6px;scrollbar-width:none}",
    ".hbn-cc-row::-webkit-scrollbar{height:0}",
    ".hbn-cc-c{flex:0 0 128px;max-width:128px;scroll-snap-align:start;position:relative;font-size:12px;line-height:16px}",
    ".hbn-cc-c.hbn-cc-ya{display:none}",
    ".hbn-cc-foto{position:relative;display:block;box-sizing:border-box;width:128px;height:128px;background:#fff;border:1px solid #ececec;border-radius:8px;overflow:hidden}",
    ".hbn-cc-foto img{width:100%;height:100%;object-fit:contain;display:block}",
    ".hbn-cc-n{margin:6px 0 2px;height:32px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;color:inherit;text-decoration:none}",
    ".hbn-cc-p{font-weight:700;height:16px;white-space:nowrap;overflow:hidden}",
    ".hbn-cc-p s{font-weight:400;opacity:.55;margin-right:4px}",
    ".hbn-cc-mas{position:absolute;right:6px;bottom:6px;z-index:2;width:30px;height:30px;border-radius:50%;border:0;padding:0;",
      "background:#1a1a1a;color:#fff;font:400 20px/30px Onest,Helvetica,Arial,sans-serif;text-align:center;cursor:pointer;",
      "box-shadow:0 1px 5px rgba(0,0,0,.25)}",
    /* v5: 44 px para el dedo sin agrandar el círculo */
    ".hbn-cc-mas::after{content:'';position:absolute;top:-7px;right:-7px;bottom:-7px;left:-7px}",
    ".hbn-cc-mas.hbn-cc-carga{opacity:.5}",
    /* v6.3: etiqueta "Talle 37" y color sin ese talle */
    ".hbn-cc-talle{position:absolute;left:6px;top:6px;z-index:2;display:none;padding:0 8px;border:1px solid #1a1a1a;border-radius:100px;",
      "background:#fff;color:#1a1a1a;font:700 11px/18px Onest,Helvetica,Arial,sans-serif;white-space:nowrap}",
    ".hbn-cc-c.hbn-cc-dir .hbn-cc-talle{display:block}",
    ".hbn-cc-c.hbn-cc-sin{display:none}",
    /* las opciones (talle/tamaño) aparecen sobre la parte de abajo de la foto */
    ".hbn-cc-op{position:absolute;left:0;right:0;bottom:0;z-index:3;background:rgba(255,255,255,.96);padding:6px 4px 7px;",
      "display:none;flex-wrap:wrap;gap:4px;justify-content:center;border-top:1px solid #eee}",
    ".hbn-cc-c.hbn-cc-abierto .hbn-cc-op{display:flex}",
    ".hbn-cc-c.hbn-cc-abierto .hbn-cc-mas{display:none}",
    ".hbn-cc-o{min-width:28px;height:26px;padding:0 5px;border:1px solid #1a1a1a;border-radius:100px;background:#fff;color:#1a1a1a;",
      "font:600 11px/24px Onest,Helvetica,Arial,sans-serif;cursor:pointer}",
    ".hbn-cc-o:disabled{border-color:#e2e2e2;color:#bdbdbd;text-decoration:line-through;cursor:default}",
    ".hbn-cc-o.hbn-cc-carga{opacity:.45}",
    ".hbn-cc-ok{position:absolute;top:0;left:0;width:128px;height:128px;z-index:4;display:none;align-items:center;justify-content:center;",
      "background:rgba(255,255,255,.85);font-size:13px;font-weight:700;border-radius:8px}",
    ".hbn-cc-c.hbn-cc-listo .hbn-cc-ok{display:flex}",
    ".hbn-cc-oculto{display:none!important}",
    /* v5: esqueleto, las mismas cajas en gris */
    ".hbn-cc-sk .hbn-cc-foto{background:#f1f1f1;border-color:#f1f1f1}",
    ".hbn-cc-sk .hbn-cc-n{background:linear-gradient(#ececec,#ececec) left 4px/82% 9px no-repeat}",
    ".hbn-cc-sk .hbn-cc-p{background:linear-gradient(#ececec,#ececec) left center/46% 9px no-repeat}",
    /* v5: mientras está el bloque de envío gratis, esta fila no se ve (ver COORDINACIÓN) */
    "#modal-cart." + CLASE_EG + " #hbn-completa{display:none!important}",
    /* v2: flechas. En la v1 la fila sólo se deslizaba con el dedo; en la
       compu, sin barra de scroll y sin flechas, quedaba trabada (lo vio el
       dueño en vivo). Van centradas en la foto (128px -> 64) y aparecen sólo
       si hay para dónde ir. En el celular no hacen falta. */
    ".hbn-cc-wrap{position:relative}",
    ".hbn-cc-nav{position:absolute;top:64px;transform:translateY(-50%);z-index:5;width:32px;height:32px;border:0;border-radius:50%;",
      "background:#fff;box-shadow:0 1px 6px rgba(0,0,0,.25);color:#1a1a1a;font-size:1.2rem;line-height:1;cursor:pointer;",
      "display:none;align-items:center;justify-content:center;padding:0}",
    ".hbn-cc-nav.on{display:flex}",
    ".hbn-cc-prev{left:-4px}",
    ".hbn-cc-next{right:-4px}",
    "@media(hover:none){.hbn-cc-nav{display:none!important}}",
    /* v4: barra fija con el total e "Iniciar compra" al pie del carrito.
       sticky dentro de #modal-cart, que es el que scrollea: se queda abajo
       mientras el botón real del tema está fuera de la vista. */
    "#hbn-cc-fijo{position:sticky;bottom:0;z-index:20;display:flex;align-items:center;gap:14px;",
      "padding:10px 16px calc(10px + env(safe-area-inset-bottom));background:#fff;",
      "box-shadow:0 -2px 10px rgba(0,0,0,.12);transition:transform .2s,opacity .2s}",
    "#hbn-cc-fijo.hbn-cc-quieto{transform:translateY(100%);opacity:0;pointer-events:none}",
    "#hbn-cc-fijo.hbn-cc-vacio{display:none}",
    ".hbn-cc-fijo-t{display:flex;flex-direction:column;line-height:1.15;white-space:nowrap}",
    ".hbn-cc-fijo-t small{font-size:11px;opacity:.65}",
    ".hbn-cc-fijo-t b{font-size:16px}",
    ".hbn-cc-fijo-b{flex:1;margin:0!important}"
  ].join("");

  function estilos() {
    if (document.getElementById("hbn-cc-css")) return;
    var s = document.createElement("style");
    s.id = "hbn-cc-css";
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  function ruta(u) {
    try { return new URL(u, location.href).pathname.replace(/\/+$/, "/"); } catch (e) { return ""; }
  }
  function el(tag, cls, txt) {
    var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e;
  }
  /* "$49.990", como lo muestra la tienda */
  function plata(c) {
    return "$" + Math.round(c / 100).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  }

  /* Qué hay que elegir en este producto:
     null = nada (agrega directo); {ops, disp} = una opción; "ficha" = más de una.
     v5: sale de las variantes (antes, de los <select> de la tarjeta del tema). */
  function eleccion(vars) {
    var multi = [];
    for (var k = 0; k < 3; k++) {
      var vistos = {}, n = 0;
      vars.forEach(function (v) { var x = v.o[k]; if (x != null && x !== "" && !vistos[x]) { vistos[x] = 1; n++; } });
      if (n > 1) multi.push(k);
    }
    if (!multi.length) return null;
    if (multi.length > 1) return "ficha";
    var it = multi[0], ops = [], disp = {};
    vars.forEach(function (v) {
      var x = String(v.o[it]);
      if (ops.indexOf(x) < 0) ops.push(x);
      if (v.ok && !disp[x]) disp[x] = v;
    });
    return { ops: ops, disp: disp };
  }

  function medir(nombre, opcion, directo) {
    try {
      (function () { window.dataLayerTN.push(arguments); })("event", "hbn_completa_agregar",
        { producto: nombre, opcion: opcion || "", directo: directo ? 1 : 0 });
    } catch (e) {}
  }

  /* v4.1: el tema, al terminar de agregar, llama a modalOpen('#modal-cart')
     para abrir el carrito ("Abrir el carrito" en Diseño). Pero modalOpen es
     un interruptor: si el carrito ya está abierto, lo CIERRA. Agregar desde
     esta fila, que vive adentro del carrito abierto, lo cerraba en la cara de
     la clienta. Mientras dura un agregado nuestro, esa llamada se ignora si
     el carrito ya está abierto. Fuera de esa ventana modalOpen queda igual.
     (Con el form fuera del modal de la v5 el tema ya no la llama, pero la
     protección queda por si una actualización del tema lo cambia.) */
  var sostener = 0;
  function protegerCarrito() {
    var orig = window.modalOpen;
    if (typeof orig !== "function" || orig.__hbn5) return;
    var envuelta = function (id) {
      if (id === "#modal-cart" && Date.now() < sostener) {
        var m = document.getElementById("modal-cart");
        if (m && m.classList.contains("modal-show")) return;
      }
      return orig.apply(this, arguments);
    };
    envuelta.__hbn5 = 1;
    envuelta.__hbn = 1;
    window.modalOpen = envuelta;
  }

  /* v5: agrega la variante con la función del tema (LS.addToCartEnhanced)
     sobre un form oculto FUERA del modal: si estuviera adentro, Rio cerraría
     el carrito al terminar. El tema redibuja el carrito y manda sus eventos.
     El "Agregado" sólo aparece si el tema confirma que entró. */
  function agregar(c, p, v, boton, valor, directo) {
    if (boton.classList.contains("hbn-cc-carga")) return;
    if (!window.LS || !LS.addToCartEnhanced || !window.jQueryNuvem) { location.href = p.url; return; }
    boton.classList.add("hbn-cc-carga");
    protegerCarrito();
    sostener = Date.now() + 8000;
    var f = el("form"); f.method = "post"; f.action = "/comprar/"; f.style.display = "none";
    var campo = function (n, x) { var i = el("input"); i.name = n; i.value = x; f.appendChild(i); };
    campo("add_to_cart", p.id); campo("variant_id", v.id); campo("quantity", 1);
    var b = el("button", "js-addtocart"); b.type = "button"; f.appendChild(b);
    document.body.appendChild(f);                    /* fuera del modal, a propósito */
    var fin = function (ok) {
      setTimeout(function () { f.remove(); }, 300);
      boton.classList.remove("hbn-cc-carga");
      c.classList.remove("hbn-cc-abierto");
      if (!ok) return;
      medir(p.nombre, valor, directo);
      c.classList.add("hbn-cc-listo");
      setTimeout(function () { c.classList.remove("hbn-cc-listo"); decidir(); }, 1300);
    };
    try {
      LS.addToCartEnhanced(jQueryNuvem(f), "Agregado", "Agregando…", "No tenemos más stock de este producto.", false,
        function () { fin(true); }, function () { fin(false); });
    } catch (e) { fin(false); location.href = p.url; }
  }

  /* la tarjeta de un producto; null si no tiene nada con stock */
  function mini(p) {
    var conStock = p.vars.filter(function (v) { return v.ok; });
    if (!conStock.length) return null;
    var base = p.vars[0].ok ? p.vars[0] : conStock[0];
    var src = "";
    for (var i = 0; i < p.vars.length; i++) { if (p.vars[i].img) { src = p.vars[i].img.replace(/-\d+-\d+(\.\w+)$/, "-480-0$1"); break; } }

    var c = el("div", "hbn-cc-c");
    c.setAttribute("data-id", p.id);
    c.setAttribute("data-ruta", ruta(p.url));
    c.setAttribute("data-n", p.nombre);
    c.__p = p;                 /* v6.3: marcarEnCarrito() busca acá el talle */

    var foto = el("a", "hbn-cc-foto");
    foto.href = p.url;
    var im = el("img");
    im.src = src.replace(/^\/\//, "https://");
    im.alt = p.nombre;
    im.loading = "lazy";
    foto.appendChild(im);
    c.appendChild(foto);

    var n = el("a", "hbn-cc-n", p.nombre);
    n.href = p.url;
    c.appendChild(n);

    var pr = el("div", "hbn-cc-p");
    if (base.antes) pr.appendChild(el("s", null, plata(base.antes)));
    pr.appendChild(document.createTextNode(plata(base.precio)));
    c.appendChild(pr);

    c.appendChild(el("div", "hbn-cc-ok", "Agregado"));

    var elec = eleccion(p.vars);
    var mas = el("button", "hbn-cc-mas", "+");
    mas.type = "button";
    mas.setAttribute("aria-label", "Agregar " + p.nombre);
    foto.appendChild(mas);
    foto.appendChild(el("span", "hbn-cc-talle"));   /* v6.3 */

    if (elec && elec !== "ficha") {
      var op = el("div", "hbn-cc-op");
      elec.ops.forEach(function (x) {
        var b = el("button", "hbn-cc-o", x);
        b.type = "button";
        if (!elec.disp[x]) b.disabled = true;
        b.addEventListener("click", function (e) {
          e.preventDefault(); e.stopPropagation();
          agregar(c, p, elec.disp[x], b, x);
        });
        op.appendChild(b);
      });
      op.addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); });
      foto.appendChild(op);
    }

    mas.addEventListener("click", function (e) {
      e.preventDefault(); e.stopPropagation();
      /* v6.3: con el talle del carrito ya resuelto, agrega ese talle directo */
      if (c.__dir && c.__dir.ok) { agregar(c, p, c.__dir, mas, c.__dirT, true); return; }
      if (elec === "ficha") { location.href = p.url; return; }
      if (elec) { c.classList.add("hbn-cc-abierto"); return; }
      agregar(c, p, conStock[0], mas, "");
    });
    return c;
  }

  var caja = null;        /* #hbn-completa: una sola, sirve de esqueleto y de fila */
  var revCaja = -1;       /* qué versión de los datos tiene dibujada (-1 = esqueleto o nada) */
  var calentado = false;  /* alguien tocó "Agregar al carrito" o la bolsa: el carrito está por abrirse */

  function flechas(c) {
    var fila = c.querySelector(".hbn-cc-row");
    var izq = c.querySelector(".hbn-cc-prev"), der = c.querySelector(".hbn-cc-next");
    function estado() {
      var max = fila.scrollWidth - fila.clientWidth;
      izq.classList.toggle("on", fila.scrollLeft > 4);
      der.classList.toggle("on", fila.scrollLeft < max - 4);
    }
    function mover(dir) {
      var paso = Math.round(fila.clientWidth * 0.8);
      if (fila.scrollBy) fila.scrollBy({ left: dir * paso, behavior: "smooth" });
      else fila.scrollLeft += dir * paso;
      /* además del evento scroll: si el navegador lo demora, las flechas
         quedan desfasadas (la de "volver" sin aparecer) */
      setTimeout(estado, 450);
    }
    izq.addEventListener("click", function (e) { e.preventDefault(); mover(-1); });
    der.addEventListener("click", function (e) { e.preventDefault(); mover(1); });
    fila.addEventListener("scroll", estado, { passive: true });
    window.addEventListener("resize", estado);
    c.__estado = estado;
  }

  /* v6.3: el título cambia según lo que haya en el carrito; siempre en dos <span> */
  function titular(c, t) {
    if (c.__titulo === t) return;
    c.__titulo = t;
    var h = c.querySelector(".hbn-cc-h"), corte = t.lastIndexOf(" ");
    h.textContent = "";
    h.appendChild(el("span", null, t.slice(0, corte)));
    h.appendChild(document.createTextNode(" "));
    h.appendChild(el("span", null, t.slice(corte + 1)));
  }

  function armazon() {
    estilos();
    var c = el("div", "hbn-cc");
    c.id = "hbn-completa";
    /* v5.1: el título va partido en dos <span> A PROPÓSITO. La v1 del tag de
       envío gratis (y cualquier código que busque el texto "Completá tu
       compra" en un elemento sin hijos) subía desde ese título por los padres
       para esconder el contenedor y, con esta fila sin tarjetas del tema
       adentro, terminaba escondiendo el form entero del carrito. Así no hay
       ningún elemento sin hijos que tenga el texto completo. */
    var h = el("p", "hbn-cc-h");
    c.appendChild(h);
    titular(c, TITULO);
    var w = el("div", "hbn-cc-wrap");
    w.appendChild(el("div", "hbn-cc-row"));
    var a = el("button", "hbn-cc-nav hbn-cc-prev", "‹"); a.type = "button"; a.setAttribute("aria-label", "Ver anteriores");
    var s = el("button", "hbn-cc-nav hbn-cc-next", "›"); s.type = "button"; s.setAttribute("aria-label", "Ver más");
    w.appendChild(a); w.appendChild(s);
    c.appendChild(w);
    flechas(c);
    return c;
  }
  /* v5: lugar reservado mientras llega la categoría: mismas cajas, mismo alto */
  function esqueleto() {
    if (!caja) caja = armazon();
    var fila = caja.querySelector(".hbn-cc-row");
    fila.innerHTML = "";
    for (var i = 0; i < 3; i++) {
      var c = el("div", "hbn-cc-c");
      c.appendChild(el("div", "hbn-cc-foto")); c.appendChild(el("div", "hbn-cc-n")); c.appendChild(el("div", "hbn-cc-p"));
      fila.appendChild(c);
    }
    caja.classList.add("hbn-cc-sk");
    revCaja = -1;
  }
  function construir(d) {
    if (!caja) caja = armazon();
    var fila = caja.querySelector(".hbn-cc-row");
    fila.innerHTML = "";
    d.p.forEach(function (p) { var m = mini(p); if (m) fila.appendChild(m); });
    caja.classList.remove("hbn-cc-sk");
    revCaja = d.rev;
  }
  function soltar() {
    if (caja && caja.parentNode) caja.parentNode.removeChild(caja);
    caja = null; revCaja = -1;
  }

  /* Esconde lo que ya está en el carrito y la fila entera si el carrito está
     vacío o si no queda nada para ofrecer. No toca nada si nada cambió. */
  var timerFlechas = null;
  /* v6: "DESTELLO NEGRO (FULL PLASTIC, 39)" -> "DESTELLO" */
  function modelo(t) {
    return String(t || "").trim().split(/[\s(]+/)[0].toUpperCase();
  }
  /* v6.3: "DESTELLO NEGRO (FULL PLASTIC, NEGRO, 37)" -> "37"; "" si no se puede leer */
  function talleDe(t) {
    var m = /\(([^()]*)\)/.exec(String(t || ""));
    if (!m) return "";
    var x = m[1].split(",").pop().trim();
    return /^\d{2}(\/\d{2})?$/.test(x) ? x : "";
  }
  function marcarEnCarrito(modal) {
    if (!caja) return;
    var items = modal.querySelectorAll(".js-cart-item");
    var en = {}, enId = {}, pareja = {}, hayPar = false;
    var famEn = {}, talles = {}, nTalles = 0, sinLeer = false;   /* v6.3 */
    [].forEach.call(items, function (it) {
      var st = it.getAttribute("data-store") || "";
      if (st.indexOf("cart-item-") === 0) enId[st.replace("cart-item-", "")] = 1;
      [].forEach.call(it.querySelectorAll('a[href*="/productos/"]'), function (a) { en[ruta(a.href)] = 1; });
      /* v6: qué modelo "pareja" corresponde a lo que hay en el carrito */
      var mc = modelo(it.textContent);
      if (mc === SEGUNDO) hayPar = true;        /* v6.1: ya lleva un DESTELLO */
      if (FAMILIA[mc]) {                        /* v6.3: modelo y talle de lo que lleva */
        famEn[mc] = 1;
        var tl = talleDe(it.textContent);
        if (!tl) sinLeer = true; else if (!talles[tl]) { talles[tl] = 1; nTalles++; }
      }
      var m = CRUZADA[mc];
      if (m) pareja[m] = 1;
    });
    /* v6.3: un solo talle entre los DESTELLO/TREK del carrito, o nada */
    var talle = (!sinLeer && nTalles === 1) ? Object.keys(talles)[0] : "";
    var directas = 0, otroModelo = false;
    var visibles = 0;
    [].forEach.call(caja.querySelectorAll(".hbn-cc-c"), function (c, i) {
      var ya = !!(enId[c.getAttribute("data-id")] || en[c.getAttribute("data-ruta")]) && !c.classList.contains("hbn-cc-listo");
      if (c.classList.contains("hbn-cc-ya") !== ya) c.classList.toggle("hbn-cc-ya", ya);
      /* v6: CINTO primero, después la pareja, después el orden de la categoría */
      var mod = modelo(c.getAttribute("data-n"));
      /* v6.3: esta tarjeta, ¿se puede agregar directo en el talle del carrito? */
      var dir = null, sin = false;
      if (talle && FAMILIA[mod] && c.__p) {
        var hayTalle = false;
        c.__p.vars.forEach(function (v) {
          if (v.o.indexOf(talle) < 0) return;
          hayTalle = true;
          if (v.ok && !dir) dir = v;
        });
        sin = hayTalle && !dir;
      }
      c.__dir = dir; c.__dirT = dir ? talle : "";
      if (c.classList.contains("hbn-cc-dir") !== !!dir) c.classList.toggle("hbn-cc-dir", !!dir);
      if (c.classList.contains("hbn-cc-sin") !== sin) c.classList.toggle("hbn-cc-sin", sin);
      if (dir) {
        var chip = c.querySelector(".hbn-cc-talle"), ct = "Talle " + talle;
        if (chip && chip.textContent !== ct) chip.textContent = ct;
        if (c.classList.contains("hbn-cc-abierto")) c.classList.remove("hbn-cc-abierto");
        if (!ya) { directas++; if (!famEn[mod]) otroModelo = true; }
      }
      if (!ya && !sin) visibles++;
      /* v6.1: si no lleva ningún DESTELLO, DESTELLO va segunda (después del CINTO) */
      /* v6.2: DESTELLO NEGRO antes que la SUELA (pedido del dueño, 8-dic) */
      var negro = /\bNEGRO\b/i.test(c.getAttribute("data-n") || "");
      /* v6.3: las que se agregan directo van antes que todo (order negativo) */
      var o = String(dir ? (negro ? -2 : -1) : mod === PRIMERO ? 0 : pareja[mod] ? 1 : (mod === SEGUNDO && !hayPar) ? (negro ? 2 : 3) : 10 + i);
      if (c.style.order !== o) c.style.order = o;
    });
    titular(caja, !directas ? TITULO : otroModelo ? TITULO_PAR : TITULO_COLOR);
    var firmaOrden = JSON.stringify(pareja) + "|" + talle + "|" + directas;
    if (caja.__orden !== firmaOrden) {   /* cambió la pareja o el modo: volver al principio de la fila */
      caja.__orden = firmaOrden;
      var fila = caja.querySelector(".hbn-cc-row");
      if (fila) fila.scrollLeft = 0;
    }
    var oculto = !items.length || !visibles;
    if (caja.classList.contains("hbn-cc-oculto") !== oculto) caja.classList.toggle("hbn-cc-oculto", oculto);
    /* al esconder o mostrar tarjetas cambia el ancho de la fila: recalcular
       las flechas (con un respiro, el carrito puede estar abriéndose) */
    if (caja.__estado) {
      caja.__estado();
      clearTimeout(timerFlechas);
      timerFlechas = setTimeout(function () { if (caja && caja.__estado) caja.__estado(); }, 400);
    }
  }

  /* v5: el corazón. Corre en cada cambio del carrito (lo llama el observer
     de la barra fija) y decide en el momento: fila, esqueleto o nada. Es
     barato y no toca el DOM si ya está como tiene que estar. */
  function decidir() {
    var modal = document.getElementById("modal-cart");
    if (!modal) return;
    var lista = modal.querySelector(".js-ajax-cart-list");
    var hay = modal.querySelectorAll(".js-cart-item").length > 0;
    if (!hay || !lista) {                                 /* carrito vacío: ni fila ni hueco */
      if (caja && !caja.classList.contains("hbn-cc-oculto")) caja.classList.add("hbn-cc-oculto");
      return;
    }
    if (!calentado && !modal.classList.contains("modal-show")) return;   /* nadie lo está por ver */
    var d = CTC.datos();
    if (d) {
      if (revCaja !== d.rev) construir(d);
      if (!CTC.fresco(d)) CTC.pedirSinApuro();            /* se usa lo guardado y se renueva por detrás */
    } else if (CTC.falla()) {
      if (revCaja === -1) return soltar();                /* sin datos y sin red: no se reserva nada */
    } else {
      if (!caja) esqueleto();
      CTC.pedir();
    }
    if (!caja) return;
    /* v5.1: alcanza con que esté en el mismo contenedor, después de la lista
       (4 = "viene después"). No se exige que quede PEGADA: si otro código
       insiste en poner algo propio en ese lugar, dos observers peleando por el
       mismo hueco se llaman uno al otro sin fin y cuelgan la página. */
    if (caja.parentNode !== lista.parentNode || !(lista.compareDocumentPosition(caja) & 4)) lista.parentNode.insertBefore(caja, lista.nextSibling);
    marcarEnCarrito(modal);
  }

  /* v4: barra fija "Iniciar compra". En el celular, con la fila de
     sugerencias y dos productos, el botón del tema queda debajo del pliegue
     (el pie del carrito no es fijo). La barra aparece sólo mientras el botón
     real no se ve, y al tocarla aprieta ese mismo botón: el checkout y sus
     eventos siguen siendo los del tema. No depende de que la fila cargue. */
  function barra(modal) {
    estilos();
    var b = document.createElement("div");
    b.id = "hbn-cc-fijo";
    b.className = "hbn-cc-vacio";
    b.innerHTML = '<div class="hbn-cc-fijo-t"><small>Total</small><b></b></div>' +
      '<button type="button" class="btn btn-primary hbn-cc-fijo-b">Iniciar compra</button>';
    modal.appendChild(b);
    var monto = b.querySelector("b");

    function real() { return modal.querySelector('[data-component="cart.checkout-button"]'); }

    b.querySelector("button").addEventListener("click", function () {
      var r = real();
      if (!r) return;
      try { (function () { window.dataLayerTN.push(arguments); })("event", "hbn_checkout_fijo", {}); } catch (e) {}
      r.click();
    });

    var espera = null;
    function revisar() {
      espera = null;
      if (b.parentNode !== modal) modal.appendChild(b);
      var r = real();
      var lleno = modal.querySelectorAll(".js-cart-item").length > 0 && r && r.offsetParent;
      b.classList.toggle("hbn-cc-vacio", !lleno);
      if (!lleno) return;
      var t = modal.querySelector(".js-cart-total");
      var txt = t ? t.textContent.trim() : "";
      if (monto.textContent !== txt) monto.textContent = txt;
      /* el botón real se ve entero si su borde de abajo entra en la pantalla;
         con la barra a la vista, además tiene que quedar por encima de ella */
      var fondo = modal.getBoundingClientRect().bottom;
      var alto = b.classList.contains("hbn-cc-quieto") ? 0 : b.offsetHeight;
      b.classList.toggle("hbn-cc-quieto", r.getBoundingClientRect().bottom <= fondo - alto);
    }
    function pedir() { if (!espera) espera = setTimeout(revisar, 60); }
    modal.addEventListener("scroll", pedir, { passive: true });
    window.addEventListener("resize", pedir);
    /* v5: este observer (el único que queda) también decide la fila, en el
       momento: cuando el tema redibuja la lista y cuando el carrito se abre
       (cambio de clase del modal). */
    new MutationObserver(function () { decidir(); pedir(); })
      .observe(modal, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "style"] });
    revisar();
  }

  /* v5: al apoyar el dedo en "Agregar al carrito" o en la bolsa el carrito
     está por abrirse: se adelanta el pedido de la categoría (si lo guardado
     no está fresco) y, si el carrito ya tiene productos, se prepara la fila. */
  function calentar(e) {
    var t = e.target && e.target.closest && e.target.closest('[data-toggle="#modal-cart"], .js-cart-notification-close, .js-alert-added-to-cart a, .js-alert-added-to-cart .btn, .js-addtocart');
    if (!t) return;
    calentado = true;
    if (t.classList.contains("js-addtocart")) CTC.pedir();   /* no hace nada si está fresco, pidiendo o falló recién */
    decidir();
  }

  function arrancar() {
    var modal = document.getElementById("modal-cart");
    if (!modal) return;
    barra(modal);
    CTC.alCambiar(decidir);
    document.addEventListener("pointerdown", calentar, { capture: true, passive: true });
    document.addEventListener("click", calentar, true);
    decidir();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", arrancar);
  else arrancar();
})();
