/* heben.com.ar · talle-agotado · documentación en la copia local del tag */
(function () {
  "use strict";

  if (window.__HBN_AGOTADO__) return;   /* GTM a veces inyecta dos veces */
  window.__HBN_AGOTADO__ = 1;
  if (!document.body || !/template-product/.test(document.body.className)) return;

  var PARAM = "hbn_talle";      /* ?hbn_talle=38 al llegar al color hermano */
  var CACHE = {};               /* url -> {talles:{}, nombre, foto, precio} */

  /* Orden en que se ofrecen los colores: primero el que MÁS stock tiene en
     ese talle. La razón es comercial, no estética: con stock profundo la
     compra se cierra en el momento, mientras que si arriba va el color que
     tiene una sola unidad, la venta queda jugada a que no dude. Además
     empuja lo que hay que rotar, se trate de un color que no sale o de uno
     que se acaba de reponer.
     La lista de abajo desempata cuando dos colores tienen el mismo stock,
     cosa frecuente acá porque se manejan pocas unidades por talle.

     Sale de contar los pares disponibles por color en VERANO 2027 - SS'27
     (/new-drop/) el 15-oct-2026: 197 productos, 5.253 pares.

     Van los colores BASE, no los nombres completos: cada compuesto cae en
     su familia. "LUREX NEGRO", "VACA NEGRO" y "NEGRO BEIGE" son negro;
     "ANACONDA CHOCOLATE" y "CHOCOLATE GAMUZA" son chocolate; "ANACONDA
     SUELA" es suela. Por eso alcanza con buscar el texto adentro del
     nombre, y por eso el orden de la lista importa: gana el primero que
     coincida. "choco" cubre también "VACA CHOCO", que no dice "chocolate".

     Totales por familia: negro 2.046 pares (38,9%), chocolate 1.234
     (23,5%), suela 564 (10,7%), natural 396 (7,5%), oro 249, visón 202,
     plata 164. Del resto ninguno pasa de 90.
     Lo que no figure va último, en el orden que da Huapps. */
  var PRIORIDAD = [
    "negro", "choco", "suela", "natural", "oro", "vison", "plata",
    "platino", "verde", "oliva", "beige", "arena", "tabaco",
    "animal print", "anaconda", "blanco", "cognac"
  ];

  /* Desde cuánto stock avisamos que queda poco. Con 3 o más no decimos
     nada: inventar urgencia donde no la hay es el mismo error que un
     "más vendido" falso. */
  var POCO_STOCK = 2;

  /* ---------- utilidades ---------------------------------------------- */

  function esc(t) {
    return String(t == null ? "" : t)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function aGA4(nombre, datos) {
    /* GA4 y Ads los carga Tienda Nube con gtag sobre su propia capa
       (dataLayerTN); window.gtag no existe y un push al dataLayer de GTM no
       llega. Tiene que ser un objeto arguments de verdad: con un array
       plano gtag lo ignora en silencio. */
    try {
      window.dataLayerTN = window.dataLayerTN || [];
      (function () { window.dataLayerTN.push(arguments); })("event", nombre, datos || {});
    } catch (e) {}
  }

  function grupoTalles() {
    var g = document.querySelectorAll("#product_form .js-product-variants-group");
    for (var i = 0; i < g.length; i++) {
      var l = g[i].querySelector(".form-label");
      if (!l || !/talle/i.test(l.textContent) || /tama(ñ|n)o/i.test(l.textContent)) continue;
      /* Mismo guardia que el tag de la fila de talles: tiene que haber un
         número de calzado, para no activarse en cintos con talle 90/95. */
      var ch = g[i].querySelectorAll(".js-insta-variant");
      for (var j = 0; j < ch.length; j++) {
        if (/\b(3[3-9]|4[0-5])\b/.test(ch[j].textContent || "")) return g[i];
      }
    }
    return null;
  }

  /* Los colores hermanos los publica la app Huapps en la ficha. Si no está
     o el modelo no fue vinculado, no hay nada que ofrecer. */
  function hermanos() {
    var caja = document.querySelector(".huapps-parent-id");
    if (!caja) return [];
    var aquiAhora = location.pathname.replace(/\/+$/, "");
    var vistos = {}, out = [];
    var enlaces = caja.querySelectorAll('a[href*="/productos/"]');
    for (var i = 0; i < enlaces.length; i++) {
      var href = enlaces[i].getAttribute("href") || "";
      var ruta = href.replace(/^https?:\/\/[^/]+/, "").replace(/[?#].*$/, "").replace(/\/+$/, "");
      if (!ruta || ruta === aquiAhora || vistos[ruta]) continue;
      vistos[ruta] = 1;
      out.push(ruta + "/");
    }
    return out;
  }

  /* ---------- leer la ficha de un color hermano ------------------------ */

  /* Recorta el array de LS.variants contando corchetes y respetando las
     comillas: un JSON.parse sobre un recorte "hasta el primer ]" se rompe
     en cuanto una descripción trae un corchete. */
  function recortarVariantes(html) {
    var i = html.indexOf("LS.variants");
    if (i < 0) return null;
    var j = html.indexOf("[", i);
    if (j < 0) return null;
    var prof = 0, k = j, enStr = false, q = "";
    for (; k < html.length; k++) {
      var c = html[k];
      if (enStr) {
        if (c === "\\") { k++; continue; }
        if (c === q) enStr = false;
        continue;
      }
      if (c === '"' || c === "'") { enStr = true; q = c; continue; }
      if (c === "[") prof++;
      else if (c === "]") { prof--; if (prof === 0) { k++; break; } }
    }
    try { return JSON.parse(html.slice(j, k)); } catch (e) { return null; }
  }

  /* Cuál de option0/1/2 es el talle (o el color) cambia por producto, así
     que se deduce del orden de los grupos de variantes de esa misma ficha. */
  function indiceOpcion(doc, patron, porDefecto) {
    var g = doc.querySelectorAll("#product_form .js-product-variants-group");
    for (var i = 0; i < g.length; i++) {
      var l = g[i].querySelector(".form-label");
      if (l && patron.test(l.textContent)) return i;
    }
    return porDefecto;
  }
  function indiceTalle(doc) { return indiceOpcion(doc, /talle/i, 1); }
  function indiceColor(doc) { return indiceOpcion(doc, /color/i, 0); }

  function leerHermano(url) {
    if (CACHE[url]) return Promise.resolve(CACHE[url]);
    return fetch(url, { credentials: "omit" })
      .then(function (r) { return r.ok ? r.text() : null; })
      .then(function (html) {
        if (!html) return null;
        var doc = new DOMParser().parseFromString(html, "text/html");
        var vars = recortarVariantes(html);
        if (!vars) return null;
        var idx = indiceTalle(doc);
        var idxc = indiceColor(doc);
        var talles = {}, variantes = {}, foto = "", precio = "", color = "", pid = 0;
        for (var i = 0; i < vars.length; i++) {
          var v = vars[i];
          var t = String(v["option" + idx] || "").trim();
          if (!t) continue;
          if (!pid && v.product_id) pid = v.product_id;
          /* Guardamos el stock, no un sí/no: con eso avisamos "última" o
             "quedan 2" sin pedir ningún dato extra. stock null = sin
             control de stock, o sea que hay. */
          if (v.available && v.stock !== 0) {
            talles[t] = (v.stock == null ? 99 : v.stock);
            /* y los valores de cada opción de esa variante (talle, color,
               material...), que es lo que el formulario de compra manda */
            var ops = [];
            for (var k = 0; k < 3; k++) {
              var val = v["option" + k];
              if (val != null && String(val) !== "") ops[k] = String(val);
            }
            variantes[t] = { id: v.id, ops: ops };
          }
          if (!precio && v.price_short) precio = v.price_short;
          if (!color) color = String(v["option" + idxc] || "").trim();
          if (!foto && v.image_url) foto = v.image_url;
        }
        var og = doc.querySelector('meta[property="og:image"]');
        if (!foto && og) foto = og.content || "";
        if (foto.indexOf("//") === 0) foto = "https:" + foto;
        foto = foto.replace(/^http:/, "https:").replace(/-\d+-\d+(\.\w+)$/, "-320-0$1");
        var h1 = doc.querySelector("h1");
        var dato = {
          url: url,
          pid: pid,
          nombre: h1 ? (h1.textContent || "").trim() : "Otro color",
          color: color || (h1 ? (h1.textContent || "").trim() : "Otro color"),
          talles: talles,
          variantes: variantes,
          foto: foto,
          precio: precio
        };
        CACHE[url] = dato;
        return dato;
      })
      .catch(function () { return null; });
  }

  /* ---------- el popup -------------------------------------------------- */

  var CSS = [
    ".hbn-ag-fondo{position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:99998;",
      "display:flex;align-items:flex-end;justify-content:center}",
    "@media(min-width:768px){.hbn-ag-fondo{align-items:center}}",
    ".hbn-ag-caja{background:#fff;width:100%;max-width:440px;max-height:88vh;overflow-y:auto;",
      "border-radius:16px 16px 0 0;padding:22px 18px 24px;position:relative}",
    "@media(min-width:768px){.hbn-ag-caja{border-radius:14px}}",
    ".hbn-ag-x{position:absolute;top:10px;right:10px;width:36px;height:36px;border:0;",
      "background:none;font-size:1.6rem;line-height:1;cursor:pointer;color:#555;padding:0}",
    ".hbn-ag-h{font-size:1.05rem;font-weight:600;margin:0 0 4px;padding-right:30px}",
    ".hbn-ag-cap{text-transform:capitalize}",
    ".hbn-ag-sub{font-size:.85rem;opacity:.75;margin:0 0 16px;line-height:1.4}",
    ".hbn-ag-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:12px}",
    "@media(min-width:420px){.hbn-ag-grid{grid-template-columns:repeat(3,1fr)}}",
    ".hbn-ag-c{text-decoration:none;color:inherit;display:block;position:relative}",
    /* Chapita de escasez. Dice un número real traído de la ficha de ese
       color, no un rótulo fijo: si hay 3 o más, no aparece. */
    ".hbn-ag-ultima{position:absolute;top:7px;left:7px;background:#c41828;color:#fff;",
      "font-size:.6rem;font-weight:700;letter-spacing:.04em;padding:3px 7px;border-radius:4px}",
    ".hbn-ag-c img{width:100%;aspect-ratio:1/1;object-fit:cover;display:block;",
      "border-radius:10px;background:#f3f3f3;border:2px solid #e8e8e8;transition:border-color .15s}",
    ".hbn-ag-c:hover img,.hbn-ag-c:active img{border-color:#c41828}",
    /* Sólo el color, centrado. El nombre del modelo ya lo sabe: lo está
       mirando. Repetir "VITAL" en cada tarjeta era puro ruido. */
    ".hbn-ag-color{font-size:.88rem;font-weight:600;margin:8px 0 2px;text-align:center;",
      "text-transform:capitalize}",
    ".hbn-ag-ok{font-size:.74rem;margin:0;text-align:center;color:#1a7f4a;font-weight:600}",
    /* v1.2: la tarjeta agrega al carrito. Mientras agrega se atenúa y el
       verde pasa a "Agregando…"; "Ver fotos" es el link chico a la ficha. */
    ".hbn-ag-c.hbn-ag-agregando{opacity:.55;pointer-events:none}",
    ".hbn-ag-c.hbn-ag-agregando .hbn-ag-ok{color:#666}",
    ".hbn-ag-ver{display:block;text-align:center;font-size:.72rem;color:#777;margin:4px 0 0;",
      "text-decoration:underline}",
    ".hbn-ag-form{display:none!important}",
    /* El precio sólo aparece si es distinto al que está viendo. */
    ".hbn-ag-p{font-size:.78rem;font-weight:600;margin:3px 0 0;text-align:center}",
    ".hbn-ag-pista{font-size:.78rem;opacity:.7;text-align:center;margin:16px 0 0}",
    ".hbn-ag-talle{background:#1a1a1a;color:#fff;border-radius:20px;padding:1px 9px;",
      "font-weight:600;white-space:nowrap}",
    ".hbn-ag-cargando{font-size:.85rem;opacity:.7;padding:18px 0;text-align:center}",
    ".hbn-ag-nada{font-size:.85rem;line-height:1.45;margin:0 0 14px}",
    /* el botón de aviso: acción principal cuando no hay nada que ofrecer */
    ".hbn-ag-avisar{display:block;width:100%;background:#c41828;color:#fff;border:0;",
      "border-radius:8px;padding:14px;font-size:.92rem;font-weight:600;cursor:pointer;",
      "font-family:inherit}",
    ".hbn-ag-avisar-sec{display:block;width:100%;margin-top:14px;padding-top:14px;",
      "border-top:1px solid #eee;background:none;border-left:0;border-right:0;border-bottom:0;",
      "font-size:.8rem;color:#666;cursor:pointer;font-family:inherit;text-align:center}",
    ".hbn-ag-avisar-sec u{color:#c41828}",
    ".hbn-ag-wa{display:inline-block;margin-top:10px;font-size:.85rem;font-weight:600;color:#c41828}"
  ].join("");

  function estilos() {
    if (document.getElementById("hbn-ag-css")) return;
    var s = document.createElement("style");
    s.id = "hbn-ag-css";
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  function cerrarPopup() {
    var f = document.getElementById("hbn-ag-popup");
    if (f && f.parentNode) f.parentNode.removeChild(f);
    document.body.style.overflow = "";
  }

  function abrirPopup(talle, colorActual) {
    cerrarPopup();
    estilos();

    var fondo = document.createElement("div");
    fondo.id = "hbn-ag-popup";
    fondo.className = "hbn-ag-fondo";
    fondo.innerHTML =
      '<div class="hbn-ag-caja" role="dialog" aria-modal="true">' +
        '<button type="button" class="hbn-ag-x" aria-label="Cerrar">&times;</button>' +
        '<p class="hbn-ag-h">Se agotó' +
          (colorActual ? ' en <span class="hbn-ag-cap">' + esc(colorActual) + "</span>" : "") + "</p>" +
        '<p class="hbn-ag-sub hbn-ag-estado">Buscando el talle ' + esc(talle) +
          " en los otros colores…</p>" +
        '<div class="hbn-ag-cuerpo"><p class="hbn-ag-cargando">Un segundo…</p></div>' +
      "</div>";
    document.body.appendChild(fondo);
    document.body.style.overflow = "hidden";

    fondo.querySelector(".hbn-ag-x").addEventListener("click", cerrarPopup);
    fondo.addEventListener("click", function (ev) { if (ev.target === fondo) cerrarPopup(); });
    document.addEventListener("keydown", function esc2(ev) {
      if (ev.key === "Escape") { cerrarPopup(); document.removeEventListener("keydown", esc2); }
    });

    return fondo;
  }

  /* Dispara el "Avísame cuando haya stock" de la app de stock que ya tiene
     la tienda. Las apps de stock (Notificaciones de Stock y Nuby) montan su
     botón por el Nube SDK en el hueco de abajo de "Agregar al carrito", y
     recién cuando hay una variante sin stock elegida: como la clienta acaba
     de tocar el talle agotado, el tema ya la seleccionó y el formulario abre
     con la variante exacta.
     v1.1 (28-oct-2026): la v1 buscaba el id #stock-notification-request-message,
     que la app dejó de usar al pasar al Nube SDK. Nunca aparecía y a los 3 s
     se abría WhatsApp, que es lo que vio el dueño. Ahora se busca el botón
     por su texto adentro de los huecos del Nube SDK, se espera hasta 6 s, y
     si igual no hay app, WhatsApp abre con el pedido ya escrito. */
  function botonAviso() {
    var viejo = document.getElementById("stock-notification-request-message");
    if (viejo) return viejo;
    var huecos = document.querySelectorAll('[id^="nube-sdk-slot-"], .js-nubesdk-slot');
    var pinta = /av[ií]s|notif|dispon|stock/i;
    for (var i = 0; i < huecos.length; i++) {
      var bs = huecos[i].querySelectorAll("button, a");
      for (var j = 0; j < bs.length; j++) {
        if (pinta.test(bs[j].textContent || "") && bs[j].offsetParent !== null) return bs[j];
      }
    }
    return null;
  }

  function avisarme(talle) {
    aGA4("hbn_talle_agotado_avisar", { talle: talle });
    cerrarPopup();
    var intentos = 0;
    var reloj = setInterval(function () {
      var b = botonAviso();
      if (b) {
        clearInterval(reloj);
        b.click();
        return;
      }
      /* si la app no está en esta ficha, al menos que no quede en la nada */
      if (++intentos > 24) {
        clearInterval(reloj);
        var nom = document.querySelector(".js-product-name");
        var texto = "Hola! Quiero que me avisen cuando vuelva el talle " + talle +
                    (nom ? " de " + (nom.textContent || "").trim() : "") + ".";
        window.open("https://wa.me/5491121550849?text=" + encodeURIComponent(texto), "_blank", "noopener");
      }
    }, 250);
  }

  function pintarResultado(fondo, talle, encontrados, precioActual) {
    var estado = fondo.querySelector(".hbn-ag-estado");
    var cuerpo = fondo.querySelector(".hbn-ag-cuerpo");
    if (!estado || !cuerpo) return;

    if (!encontrados.length) {
      estado.textContent = "Ese talle tampoco está en los otros colores.";
      cuerpo.innerHTML =
        '<p class="hbn-ag-nada">Dejanos tu mail y te escribimos apenas vuelva a entrar el talle ' +
        esc(talle) + ".</p>" +
        '<button type="button" class="hbn-ag-avisar">Avisame cuando haya stock</button>';
      cuerpo.querySelector(".hbn-ag-avisar").addEventListener("click", function () {
        avisarme(talle);
      });
      return;
    }

    estado.innerHTML = "Pero el talle " +
      '<span class="hbn-ag-talle">' + esc(talle) + "</span> lo tenés " +
      (encontrados.length === 1 ? "en este color:" : "en estos colores:");

    /* Primero el de más stock en ESE talle; a igual stock, la lista de
       prioridad. Ojo que esto deja la chapita "Última" en la última
       tarjeta, que es justamente donde tiene que estar: arriba va la
       opción segura, al final la que se está por acabar. */
    /* Busca el color base adentro del nombre y se queda con el primero que
       coincida, así cada compuesto cae en su familia: "LUREX NEGRO" es
       negro, "ANACONDA CHOCOLATE" es chocolate. Un color nuevo que se llame
       "NEGRO MATE" también entra solo, sin tocar la lista. */
    function rango(d) {
      var c = (d.color || "").toLowerCase().trim();
      for (var k = 0; k < PRIORIDAD.length; k++) {
        if (c.indexOf(PRIORIDAD[k]) !== -1) return k;
      }
      return PRIORIDAD.length;
    }
    encontrados.sort(function (a, b) {
      var sa = a.talles[talle] || 0, sb = b.talles[talle] || 0;
      if (sb !== sa) return sb - sa;
      return rango(a) - rango(b);
    });

    var html = '<div class="hbn-ag-grid">';
    for (var i = 0; i < encontrados.length; i++) {
      var d = encontrados[i];
      var quedan = d.talles[talle];
      var destino = d.url + "?" + PARAM + "=" + encodeURIComponent(talle);
      /* El precio sólo si cambia. En un mismo modelo todos los colores
         valen igual, así que repetirlo en cada tarjeta no aporta nada; pero
         si alguno está en oferta, callarlo sería engañoso. */
      var otroPrecio = d.precio && precioActual && d.precio !== precioActual;
      html += '<div class="hbn-ag-col">' +
              '<a class="hbn-ag-c" href="' + esc(destino) + '" data-n="' + esc(d.nombre) + '" data-i="' + i + '">' +
                '<img src="' + esc(d.foto) + '" alt="' + esc(d.color) + '" loading="lazy">' +
                (quedan === 1 ? '<span class="hbn-ag-ultima">Última</span>' :
                 quedan <= POCO_STOCK ? '<span class="hbn-ag-ultima">Quedan ' + quedan + "</span>" : "") +
                '<p class="hbn-ag-color">' + esc(d.color.toLowerCase()) + "</p>" +
                '<p class="hbn-ag-ok">&#10003; Hay en tu talle</p>' +
                (otroPrecio ? '<p class="hbn-ag-p">' + esc(d.precio) + "</p>" : "") +
              "</a>" +
              '<a class="hbn-ag-ver" href="' + esc(destino) + '" data-n="' + esc(d.nombre) + '">Ver fotos</a>' +
              "</div>";
    }
    html += "</div>";
    html += '<p class="hbn-ag-pista">Tocá un color y va al carrito con tu talle.</p>';
    /* Puede querer ESTE color igual, no otro: segunda opción discreta. */
    html += '<button type="button" class="hbn-ag-avisar-sec">¿La querés en este color? ' +
            "<u>Avisame cuando vuelva</u></button>";
    cuerpo.innerHTML = html;

    cuerpo.addEventListener("click", function (ev) {
      if (ev.target.closest(".hbn-ag-avisar-sec")) { avisarme(talle); return; }
      var ver = ev.target.closest(".hbn-ag-ver");
      if (ver) {
        aGA4("hbn_talle_agotado_click", { talle: talle, destino: ver.getAttribute("data-n") || "" });
        return;   /* navega normal a la ficha */
      }
      var a = ev.target.closest(".hbn-ag-c");
      if (!a) return;
      var d = encontrados[Number(a.getAttribute("data-i"))];
      if (!d || !d.pid || !d.variantes[talle]) return;   /* sin datos: navega como antes */
      ev.preventDefault();
      agregarHermano(d, talle, a);
    });
  }

  /* ---------- agregar el color hermano al carrito (v1.2) --------------- */

  /* Arma un formulario de compra como el del tema para el producto hermano
     y aprieta su botón: el tema hace el resto (LS.addToCartEnhanced),
     actualiza el carrito y lo abre. Si en 6 s el contador del carrito no
     subió, la manda a la ficha con el talle elegido, como hacía la v1. */
  function cantidadCarrito() {
    var n = 0;
    [].forEach.call(document.querySelectorAll(".js-cart-widget-amount"), function (e) {
      n = Math.max(n, parseInt(e.textContent, 10) || 0);
    });
    return n;
  }

  function agregarHermano(d, talle, tarjeta) {
    var vr = d.variantes[talle];
    var destino = d.url + "?" + PARAM + "=" + encodeURIComponent(talle);
    aGA4("hbn_talle_agotado_click", { talle: talle, destino: d.nombre });

    var viejo = document.getElementById("hbn-ag-form");
    if (viejo) viejo.parentNode.removeChild(viejo);
    var caja = document.createElement("div");
    caja.id = "hbn-ag-form";
    caja.className = "js-product-container hbn-ag-form";
    var html = '<form class="js-product-form" method="post" action="/comprar/">' +
               '<input type="hidden" name="add_to_cart" value="' + esc(d.pid) + '">';
    for (var k = 0; k < vr.ops.length; k++) {
      if (vr.ops[k] == null) continue;
      html += '<select class="js-variation-option" name="variation[' + k + ']">' +
              '<option value="' + esc(vr.ops[k]) + '" selected>' + esc(vr.ops[k]) + "</option></select>";
    }
    html += '<input type="hidden" name="quantity" value="1" class="js-quantity-input">' +
            '<span class="js-product-name">' + esc(d.nombre) + "</span>" +
            '<span class="js-price-display">' + esc(d.precio) + "</span>" +
            '<input type="submit" class="js-addtocart" value="Agregar al carrito">' +
            "</form>";
    caja.innerHTML = html;
    document.body.appendChild(caja);

    var btn = caja.querySelector(".js-addtocart");
    var ok = tarjeta.querySelector(".hbn-ag-ok");
    tarjeta.classList.add("hbn-ag-agregando");
    if (ok) ok.textContent = "Agregando…";

    var antes = cantidadCarrito(), n = 0;
    btn.click();
    var reloj = setInterval(function () {
      n++;
      var listo = cantidadCarrito() > antes;
      if (!listo && n < 40) return;
      clearInterval(reloj);
      if (caja.parentNode) caja.parentNode.removeChild(caja);
      if (listo) {
        aGA4("hbn_talle_agotado_agregado", { talle: talle, producto: d.nombre });
        cerrarPopup();   /* el tema ya abrió el carrito con el par adentro */
        return;
      }
      /* no se pudo (sin stock justo ahora, o el tema no respondió): a la
         ficha con el talle elegido, que es lo que hacía la v1 */
      location.href = destino;
    }, 150);
  }

  /* ---------- al tocar un talle agotado -------------------------------- */

  function alTocarAgotado(chip) {
    var grupo = grupoTalles();
    if (!grupo || !grupo.contains(chip)) return;

    var talle = (chip.textContent || "").trim();
    if (!talle) return;

    var otros = hermanos();
    if (!otros.length) return;   /* sin hermanos no hay nada que ofrecer */

    /* El color y el precio de ESTA ficha salen del LS.variants que el tema
       deja como global. La etiqueta de Huapps diría "VITAL CHOCOLATE CUERO"
       y en el título queremos sólo "CHOCOLATE": el modelo ya lo está
       mirando, repetirlo alarga el texto sin agregar nada. */
    var colorActual = "", precioActual = "";
    try {
      var mias = (window.LS && window.LS.variants) || [];
      if (mias.length) {
        var ic = indiceColor(document);
        colorActual = String(mias[0]["option" + ic] || "").trim();
        precioActual = mias[0].price_short || "";
      }
    } catch (e) {}
    if (!colorActual) {
      var etiqueta = document.querySelector(".js-huapps-parent-id-label-info");
      colorActual = etiqueta ? (etiqueta.textContent || "").trim() : "";
    }

    var fondo = abrirPopup(talle, colorActual.toLowerCase());
    aGA4("hbn_talle_agotado_popup", { talle: talle, color: colorActual, hermanos: otros.length });

    Promise.all(otros.map(leerHermano)).then(function (datos) {
      if (!document.getElementById("hbn-ag-popup")) return;   /* lo cerró antes */
      var hay = [];
      for (var i = 0; i < datos.length; i++) {
        if (datos[i] && datos[i].talles[talle]) hay.push(datos[i]);
      }
      pintarResultado(fondo, talle, hay, precioActual);
    });
  }

  /* Delegado en el formulario: el tema repinta los chips al cambiar de
     variante, así que escuchar en cada chip se perdería en el primer
     repintado. */
  document.addEventListener("click", function (ev) {
    var chip = ev.target.closest(".js-insta-variant");
    if (!chip || !chip.closest("#product_form")) return;
    if (!/btn-variant-no-stock/.test(chip.className)) return;
    alTocarAgotado(chip);
  }, true);

  /* ---------- al llegar desde el popup --------------------------------- */

  /* El color hermano se abre con ?hbn_talle=38: hay que dejarle el talle ya
     elegido, que es la mitad de la gracia. Los chips tardan en aparecer, así
     que se reintenta un rato. */
  /* v1.3 (16-nov-2026) — el arreglo
     La v1.2 tocaba el chip UNA vez, apenas aparecía, y cortaba. Si el tema
     todavía no estaba escuchando los clicks, el toque se perdía y la ficha
     quedaba con el talle más chico marcado en vez del pedido. Medido el
     16-nov-2026 con la v1.2 publicada: 2 de 16 cargas con ?hbn_talle=38
     terminaron en 36.
     Ahora, después de tocar, se COMPRUEBA que quedó: el chip con .selected y
     el <select> escondido (que es lo que el tema manda al carrito) en ese
     valor. Si no quedó, se vuelve a tocar en la vuelta siguiente (cada
     250 ms, hasta 15 s). Reglas:
       · si ya está marcado, no se toca nada;
       · si la clienta toca cualquier talle mientras tanto, se corta: manda ella;
       · un talle agotado se toca una sola vez, como antes: cada toque sobre
         un agotado abre el popup de arriba y no hay que abrirlo en loop;
       · el evento hbn_talle_agotado_llegada se manda una sola vez, cuando el
         talle quedó marcado (o al tocar el agotado). */
  (function preseleccionar() {
    var m = location.search.match(new RegExp("[?&]" + PARAM + "=([^&]+)"));
    if (!m) return;
    var buscado;
    try { buscado = decodeURIComponent(m[1]).trim(); } catch (e) { return; }
    if (!buscado) return;

    var intentos = 0, tocandoYo = false, tocoElla = false, reloj = null;

    /* cualquier toque sobre un chip de la ficha que no sea el nuestro */
    function alTocar(ev) {
      if (tocandoYo) return;
      var c = ev.target && ev.target.closest ? ev.target.closest(".js-insta-variant") : null;
      if (c && c.closest("#product_form")) tocoElla = true;
    }
    document.addEventListener("click", alTocar, true);

    function terminar() {
      clearInterval(reloj);
      document.removeEventListener("click", alTocar, true);
    }

    function listo(grupo) {
      terminar();
      try {
        grupo.scrollIntoView({ block: "center", behavior: "smooth" });
      } catch (e) {}
      aGA4("hbn_talle_agotado_llegada", { talle: buscado });
    }

    function quedoMarcado(grupo, chip) {
      if (!/(^|\s)selected(\s|$)/.test(chip.className)) return false;
      var sel = grupo.querySelector('select[name^="variation"]');
      if (!sel) return true;
      return String(sel.value) === String(chip.getAttribute("data-option") || buscado);
    }

    reloj = setInterval(function () {
      if (tocoElla || ++intentos > 60) { terminar(); return; }
      var grupo = grupoTalles();
      if (!grupo) return;
      var chips = grupo.querySelectorAll(".js-insta-variant"), chip = null;
      for (var i = 0; i < chips.length; i++) {
        if ((chips[i].textContent || "").trim() === buscado) { chip = chips[i]; break; }
      }
      if (!chip) return;

      if (quedoMarcado(grupo, chip)) { listo(grupo); return; }

      var agotado = /btn-variant-no-stock/.test(chip.className);
      tocandoYo = true;
      try { chip.click(); } catch (e) {}
      tocandoYo = false;

      if (agotado || quedoMarcado(grupo, chip)) listo(grupo);
      /* si no quedó, la próxima vuelta lo vuelve a tocar */
    }, 250);
  })();
})();
