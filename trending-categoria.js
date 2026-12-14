/* heben.com.ar · trending-categoria · documentación en la copia local del tag */
(function () {
  "use strict";

  if (window.__HBN_TRENDING__) return;   /* GTM a veces inyecta dos veces */
  window.__HBN_TRENDING__ = 1;

  /* ruta de la categoría → categoría de donde salen los destacados.
     "id" es el id de la categoría fuente: con él se confirma que la
     respuesta es esa categoría. Si la URL deja de existir, Tienda Nube
     devuelve una página de 404 CON productos cualquiera, y sin este control
     el carrusel mostraría cualquier cosa sin que nadie se dé cuenta. */
  /* La bajada es "Las favoritas de la temporada" y no "Las más vendidas":
     desde el 27-oct cada carrusel mezcla más vendidos (2/3) con productos de
     mucho stock que hay que sacar (1/3), así que "más vendidas" no sería
     cierto para todos. */
  /* "vendidos": cuántos de cada carrusel son más vendidos; el resto son
     los de mucho stock. Tiene que coincidir con lo que arma la tarea diaria
     (8 + 4, y 3 + 5 en Zapatillas). Sirve para intercalarlos (ver
     intercalar()). */
  var CATEGORIAS = {
    "/sandalias/": { url: "/trending-sandalias/", id: 41769224, titulo: "Trending now",
                     bajada: "Las favoritas de la temporada", vendidos: 8 },
    /* VERANO 2027 - SS'27 vive en /new-drop/ (la URL quedó de antes) */
    "/new-drop/":  { url: "/trending-verano-2027/", id: 41774723, titulo: "Trending now",
                     bajada: "Las favoritas de la temporada", vendidos: 8 },
    /* OJO: ZUECOS vive en /mocasin/, no en /zuecos/ (que da 404). En la v4
       estaba "/zuecos/" y el carrusel nunca aparecía. Las rutas hay que
       sacarlas del href del menú, no deducirlas del nombre. */
    "/mocasin/":   { url: "/trending-zuecos/", id: 41774725, titulo: "Trending now",
                     bajada: "Las favoritas de la temporada", vendidos: 8 },
    "/zapatillas/": { url: "/trending-zapatillas/", id: 41774726, titulo: "Trending now",
                     bajada: "Las favoritas de la temporada", vendidos: 3 },
    /* v7: CYBER FEST (del 28-oct al 9-nov-2026). Carrusel propio y no uno
       de los otros cuatro porque sólo la mitad de cada uno está en Cyber:
       acá todo lo que se muestra tiene descuento. Cuando termine el Cyber y
       la categoría CYBER FEST vuelva a ocultarse, esta línea no hace nada
       (la página da 404 y el tag ni corre), así que no hace falta sacarla.
       17-nov: /cyber-fest/ hoy redirige (301) a /sale/, así que esta línea
       no se usa y el CSS no le reserva lugar. Se deja para el próximo Cyber:
       si vuelve, sumar al CSS la grilla de la categoría CYBER FEST. */
    "/cyber-fest/": { url: "/trending-cyber-fest/", id: 41801168, titulo: "Trending now",
                     bajada: "Las más vendidas de la última hora", vendidos: 8,
                     /* rotar: pozo de 2 páginas; los primeros 16 del pozo
                        (orden best-selling) son los vendidos, el resto stock */
                     rotar: { paginas: 2, vendidos: 16 } }
  };
  var MAX = 12;

  /* v10: dónde más se muestra el carrusel. Las dos en false = como siempre
     (sólo en la página 1 sin filtros).
     EL COSTO DE false: el CSS no puede distinguir la página 2 ni una página
     con filtro (el HTML antes de la grilla es idéntico, comparado el
     17-nov), así que ahí también reserva el lugar, y la reserva se cierra
     cuando corre este tag: la grilla salta para ARRIBA ~450 px (CLS 0,33
     medido en /sandalias/page/2/). Con true en las dos no salta ninguna.
     EN_PAGINAS: también en /sandalias/page/2/ en adelante.
     CON_FILTROS: también con talle, color o precio puestos (el carrusel no
       respeta el filtro: muestra los mismos destacados).
     Lo decide el dueño. */
  var EN_PAGINAS = true;   /* 17-nov: true para que la reserva del CSS no salte en page/2 */
  var CON_FILTROS = true;  /* 17-nov: idem con filtros (el CSS no distingue) */

  /* v10: marcas en <html> para el CSS de la reserva (ver la cabecera).
     <html> existe siempre, aunque la página todavía se esté armando. */
  var raiz = document.documentElement;
  function marcar(cl) {
    raiz.classList.remove("hbn-tr-esperar");
    raiz.classList.add(cl);
  }

  var body = document.body;
  if (!body || !/template-category/.test(body.className)) return;

  var ruta = location.pathname.replace(/\/?$/, "/");
  if (EN_PAGINAS) ruta = ruta.replace(/page\/\d+\/$/, "");   /* /sandalias/page/2/ */
  var conf = CATEGORIAS[ruta];
  if (!conf) { marcar("hbn-tr-no"); return; }

  /* Sólo con la categoría "limpia". Con un filtro puesto (talle, color,
     precio) la clienta ya está buscando algo puntual, y una fila de
     destacados que no respeta su filtro es ruido arriba de lo que pidió.
     El orden (sort_by), la paginación y los parámetros que agregan las
     campañas, los buscadores y las redes no cuentan.
     OJO con gtm_debug: lo agrega la Vista previa de GTM. En la v1 no estaba
     en la lista, se tomaba como filtro y el carrusel no aparecía justo en la
     Vista previa. */
  /* v9 (13-nov-2026): "limit" tampoco es un filtro. Lo agrega el tag
     tag-productos-por-pagina.html (48 por página); sin esto el carrusel
     desaparecía en cuanto la URL llevaba ?limit=48. */
  var IGNORAR = /^(limit|sort_by|mpage|page|utm_[a-z_]+|gtm_[a-z_]+|_gl|_ga[a-z_]*|fbclid|gclid|gbraid|wbraid|dclid|msclkid|ttclid|srsltid|igshid|mc_[a-z]+|ref)(=|$)/i;
  var params = location.search.replace(/^\?/, "").split("&").filter(function (p) {
    return p && !IGNORAR.test(p);
  });
  if (params.length && !CON_FILTROS) { marcar("hbn-tr-no"); return; }

  /* Va a haber carrusel: se congela la reserva hasta que llegue. Si en
     25 s no llegó (la categoría no responde), se cierra igual: una franja
     vacía para siempre es peor que el salto. Y una vez cerrada, el
     carrusel ya no se inserta aunque llegue después: si no, serían dos
     saltos (la reserva que se cierra y el carrusel que empuja). */
  raiz.classList.add("hbn-tr-esperar");
  var vencido = false;
  var plazo = setTimeout(function () { vencido = true; marcar("hbn-tr-no"); }, 25000);

  /* v3: que se distinga de la grilla de abajo. En la v2 era la misma tarjeta,
     del mismo tamaño y sobre el mismo blanco, y se leía como una fila más
     (así lo vio el dueño en la Vista previa). Ahora, como en Sarkany:
     - franja beige de borde a borde (el #f4f1ed de la barra de beneficios y
       de "Seguí donde lo dejaste"); las fotos tienen fondo blanco, así que
       las tarjetas quedan como recuadros blancos sobre el beige;
     - título centrado y espaciado, con una bajada que dice qué es;
     - tarjetas más chicas que las de la grilla (cinco y un pedazo en desktop);
     - tarjeta más limpia: sin la línea de cuotas ni el botón COMPRAR. */
  var BEIGE = "#f4f1ed";
  /* v10, ALTOS FIJOS. El alto del carrusel tiene que ser exactamente el
     que reserva el CSS de la tienda, así que nada adentro puede depender
     del contenido:
       celular  franja = 24 + 21 + 4 + 21 + 16 + (F + 176 + 4) + 18
                       = F + 284   (+ 30 de margen abajo)
       desktop  franja = 34 + 25 + 4 + 23 + 22 + (F + 176 + 4) + 26
                       = F + 314   (+ 40 de margen abajo)
     F = lado de la foto (cuadrada) = ancho de la tarjeta: 40% del ancho
     del carrusel en el celular, (ancho - 80)/5.4 en desktop. 176 = bloque
     de texto de la tarjeta, igual en los dos (en tablet, 800 px, las
     tarjetas miden ~125 px, más angostas que en el celular, y con 142 se
     cortaba el texto) (nombre en 2 renglones como máximo +
     "N colores" + precio tachado + precio + transferencia + "Despacha
     hoy"; medido el 17-nov: 173,8 / 124,8 con nombre de 2 / 1 renglón).
     Sin margen arriba (hasta la v9 tenía 8 / 10, pero se juntaba con el de
     la sección y no se veía; adentro de la columna sí sumaría).
     Si se cambia cualquiera de estos números, recalcular el CSS. */
  var CSS = [
    /* Fondo de borde a borde sin salirse del contenedor: el box-shadow pinta
       el beige hacia los costados y el clip-path lo recorta arriba y abajo.
       Con width:100vw la página tendría scroll horizontal en Windows, porque
       100vw incluye el ancho de la barra de scroll. */
    ".hbn-tr{background:" + BEIGE + ";box-shadow:0 0 0 100vmax " + BEIGE + ";clip-path:inset(0 -100vmax);",
      "padding:24px 0 18px;margin:0 0 30px 15px;box-sizing:border-box}",
    /* v10: renglón de alto fijo (line-height en px, una sola línea): con la
       fuente de reemplazo, antes de que cargue Onest, el alto cambiaba. */
    ".hbn-tr-h{text-align:center;font-size:1.05rem;letter-spacing:.2em;text-transform:uppercase;",
      "font-weight:500;margin:0 0 4px;height:21px;line-height:21px;white-space:nowrap;overflow:hidden}",
    ".hbn-tr-s{text-align:center;font-size:.8rem;opacity:.65;margin:0 0 16px;",
      "height:21px;line-height:21px;white-space:nowrap;overflow:hidden}",
    ".hbn-tr-wrap{position:relative}",
    /* Igual que en "Seguí donde lo dejaste": sin scroll-padding el snap pega
       la primera tarjeta contra el borde y se come el margen. */
    ".hbn-tr-row{display:flex;gap:12px;overflow-x:auto;scroll-snap-type:x proximity;",
      "-webkit-overflow-scrolling:touch;padding-bottom:4px}",
    ".hbn-tr-row::-webkit-scrollbar{height:0}",
    ".hbn-tr-row{scrollbar-width:none}",
    /* Las tarjetas traen col-6 / col-md-3 del tema (anchos de grilla): se
       las sacamos y les damos el ancho acá. En el celular entran dos y un
       pedazo de la tercera, que es lo que avisa que la fila sigue. */
    ".hbn-tr-row>.js-item-product{flex:0 0 40%;max-width:40%;padding:0;margin:0;scroll-snap-align:start}",
    /* Fondo blanco en la tarjeta entera, no sólo en la foto: la fila es flex
       y estira todas las tarjetas a la altura de la más alta, así que los
       recuadros quedan parejos aunque un nombre ocupe dos renglones o haya
       precio tachado. Con el blanco sólo adentro quedaban escalonados. */
    ".hbn-tr-row>.js-item-product{background:#fff}",
    ".hbn-tr .product-item-image-container{background:#fff}",
    /* v10: foto siempre cuadrada (hoy todas las de TRENDING lo son, pero
       una foto vertical estiraría la fila) y bloque de texto de alto fijo:
       los tags de "N colores" y "Despacha hoy" agregan renglones DESPUÉS
       de insertar el carrusel, y sin esto la fila crecía y movía la grilla. */
    ".hbn-tr .product-item-image-container>.position-relative{padding-bottom:100%!important}",
    ".hbn-tr .js-item-description{height:176px;overflow:hidden;box-sizing:border-box}",
    /* nombre: dos renglones como máximo (16px cada uno), con "…" */
    ".hbn-tr .js-item-name{font-size:.8rem;margin-bottom:4px!important;line-height:16px;max-height:32px;",
      "overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}",
    ".hbn-tr .js-item-price-container{margin-bottom:0!important}",
    /* v10: "Se despacha HOY" en un renglón: en celulares de 360 px pasaba a
       dos y quedaba cortado contra el borde del bloque de alto fijo. */
    ".hbn-tr .hbn-dh{white-space:nowrap;overflow:hidden;font-size:.72rem}",
    ".hbn-tr .js-max-installments-container,.hbn-tr .js-item-quickshop{display:none!important}",
    ".hbn-tr-nav{position:absolute;top:38%;transform:translateY(-50%);width:38px;height:38px;border:0;",
      "border-radius:50%;background:#fff;box-shadow:0 1px 7px rgba(0,0,0,.25);color:#1a1a1a;font-size:1.25rem;",
      "line-height:1;cursor:pointer;z-index:101;display:none;align-items:center;justify-content:center;padding:0}",
    ".hbn-tr-nav.on{display:flex}",
    ".hbn-tr-prev{left:-6px}",
    ".hbn-tr-next{right:-6px}",
    "@media(min-width:768px){",
      ".hbn-tr{padding:34px 0 26px;margin:0 0 40px 15px}",
      ".hbn-tr-h{font-size:1.25rem;height:25px;line-height:25px}",
      ".hbn-tr-s{font-size:.85rem;margin-bottom:22px;height:23px;line-height:23px}",
      ".hbn-tr-row{gap:16px}",
      /* cinco y un pedazo: más chicas que las cuatro de la grilla, y el
         pedazo avisa que desliza */
      ".hbn-tr-row>.js-item-product{flex-basis:calc((100% - 80px)/5.4);max-width:calc((100% - 80px)/5.4)}",
    "}",
    /* En el celular no van flechas: se desliza con el dedo y el pedazo de
       la tercera tarjeta ya avisa que hay más. */
    "@media(hover:none){.hbn-tr-nav{display:none!important}}"
  ].join("");

  function estilos() {
    if (document.getElementById("hbn-tr-css")) return;
    var s = document.createElement("style");
    s.id = "hbn-tr-css";
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  /* Una tarjeta sin ninguna variante con stock no se muestra: en una fila
     de destacados, una sandalia agotada es una promesa que no se cumple. */
  function conStock(card) {
    var cont = card.querySelector("[data-variants]");
    if (!cont) return true;
    try {
      var v = JSON.parse(cont.getAttribute("data-variants")) || [];
      return v.some(function (x) {
        return x && x.available !== false && (x.stock == null || x.stock > 0);
      });
    } catch (e) { return true; }
  }

  /* Deja la tarjeta lista para vivir fuera de la grilla. */
  function preparar(card) {
    card.className = card.className.replace(/\bcol(-[a-z]+)?-\d+\b/g, "").replace(/\s+/g, " ");
    card.classList.add("hbn-tr-item");

    /* data-transition="fade-in-up": el tema arranca esas tarjetas
       invisibles y las muestra con su propio observador, que no conoce a
       las que agregamos después. Sin sacarlo quedarían en blanco. */
    card.removeAttribute("data-transition");
    [].forEach.call(card.querySelectorAll("[data-transition]"), function (e) {
      e.removeAttribute("data-transition");
    });

    /* El slider de fotos de cada tarjeta lo arranca el JS del tema al
       cargar la página, y a las copias no las arranca. Dejamos sólo la
       primera foto (con su foto de hover, que es CSS puro) y sacamos el
       resto de las fotos, las flechitas y los puntitos: sin el slider
       quedarían muertos. */
    var slides = card.querySelectorAll(".js-product-item-slider-slide-private");
    for (var i = 1; i < slides.length; i++) slides[i].parentNode.removeChild(slides[i]);
    [].forEach.call(card.querySelectorAll(
      ".js-product-item-prev-container-private, .js-product-item-next-container-private, " +
      ".js-product-item-slider-pagination-container-private, .js-product-item-more-images-message-private"
    ), function (e) { e.parentNode.removeChild(e); });

    /* La primera foto viene con fetchpriority="high" porque en su página
       es la primera de la grilla. Acá no es la foto principal de la página. */
    [].forEach.call(card.querySelectorAll("img[fetchpriority]"), function (img) {
      img.removeAttribute("fetchpriority");
      img.setAttribute("loading", "lazy");
    });

    /* Las otras imágenes vienen con lazyload (src = gif de 1x1 y la foto en
       data-srcset). lazysizes vigila el documento y las carga solo cuando
       entran en pantalla, así que no hay que hacer nada más. */
    return card;
  }

  /* Intercala los de mucho stock entre los más vendidos (v6, pedido del
     dueño). La categoría TRENDING se pide ordenada por ventas
     (?sort_by=best-selling), así que los más vendidos quedan adelante y los
     de mucho stock, que venden poco, al final. Se toman los primeros
     "vendidos" como un grupo y el resto como el otro, y se reparten parejo
     empezando siempre por un más vendido:
       8 + 4  ->  V V S  V V S  V V S  V V S
       3 + 5  ->  V S V S S V S S
     Se hace acá y no ordenando la categoría a mano en el admin porque la
     tarea diaria cambia los productos y ese orden manual se desarmaría. */
  function intercalar(cards, vendidos) {
    var V = cards.slice(0, Math.min(vendidos, cards.length));
    var S = cards.slice(V.length);
    var n = cards.length, out = [], v = 0, s = 0;
    for (var k = 0; k < n; k++) {
      var toca = Math.floor((k + 1) * S.length / n) > Math.floor(k * S.length / n);
      if (toca && s < S.length) out.push(S[s++]);
      else if (v < V.length) out.push(V[v++]);
      else out.push(S[s++]);
    }
    return out;
  }

  /* v8: sorteo determinístico por hora (mulberry32). Misma semilla para
     todas las clientas durante la misma hora, distinta a la hora siguiente. */
  function azar(semilla) {
    var a = semilla >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function mezclar(arr, rnd) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rnd() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  /* Del pozo (ordenado por ventas) saca "vendidos" (conf.vendidos) de entre
     los primeros rotar.vendidos, y el resto hasta MAX de entre los de stock.
     Si un grupo no alcanza, se completa con el otro. Devuelve V + S en ese
     orden, listos para intercalar(). */
  function elegir(cards) {
    var hora = Math.floor(Date.now() / 3600000);
    var rnd = azar(hora * 2654435761 + conf.id);
    var V = mezclar(cards.slice(0, conf.rotar.vendidos), rnd);
    var S = mezclar(cards.slice(conf.rotar.vendidos), rnd);
    var nV = Math.min(conf.vendidos, V.length);
    var nS = Math.min(MAX - nV, S.length);
    if (nV + nS < MAX) nV = Math.min(MAX - nS, V.length);
    return { cards: V.slice(0, nV).concat(S.slice(0, nS)), vendidos: nV };
  }

  function armar(htmls) {
    var cards = [], vistos = {};
    htmls.forEach(function (html) {
      if (!html) return;
      var doc = new DOMParser().parseFromString(html, "text/html");
      /* Control: que la respuesta sea la categoría fuente y no una 404. */
      var grilla = doc.querySelector('[data-store="category-grid-' + conf.id + '"]');
      if (!grilla) return;
      [].forEach.call(grilla.querySelectorAll(".js-item-product"), function (card) {
        var id = card.getAttribute("data-product-id") || "";
        if (id && vistos[id]) return;   /* la página 2 puede repetir la 1 */
        vistos[id] = 1;
        if (conStock(card)) cards.push(card);
      });
    });
    if (cards.length < 3) return null;   /* con una o dos no vale la fila */

    var vendidos = conf.vendidos;
    if (conf.rotar) {
      var sel = elegir(cards);
      cards = sel.cards; vendidos = sel.vendidos;
    } else {
      cards = cards.slice(0, MAX);
    }
    if (vendidos) cards = intercalar(cards, vendidos);

    estilos();

    var caja = document.createElement("section");
    caja.id = "hbn-trending";
    caja.className = "hbn-tr";
    caja.innerHTML =
      '<h2 class="hbn-tr-h"></h2><p class="hbn-tr-s"></p>' +
      '<div class="hbn-tr-wrap"><div class="hbn-tr-row"></div>' +
      '<button type="button" class="hbn-tr-nav hbn-tr-prev" aria-label="Ver anteriores">&#8249;</button>' +
      '<button type="button" class="hbn-tr-nav hbn-tr-next" aria-label="Ver más">&#8250;</button>' +
      "</div>";
    caja.querySelector(".hbn-tr-h").textContent = conf.titulo;
    var baj = caja.querySelector(".hbn-tr-s");
    if (conf.bajada) baj.textContent = conf.bajada;
    else baj.parentNode.removeChild(baj);

    var fila = caja.querySelector(".hbn-tr-row");
    cards.forEach(function (c) { fila.appendChild(document.importNode(preparar(c), true)); });
    return caja;
  }

  /* Va arriba de la grilla. v10: ADENTRO de la columna de la grilla
     ([data-store="category-grid-…"], la que contiene .js-product-table), en
     el mismo lugar donde el CSS pone la reserva (su ::before). Hasta la v9
     iba un nivel más arriba (primer hijo de .js-category-body
     .container-fluid); probado el 17-nov: ahí, aunque las tarjetas quedaban
     quietas, la columna entera bajaba y Chrome lo contaba como salto (CLS
     0,33). La columna no tiene padding a la izquierda y sí 15 px a la
     derecha, así que el carrusel lleva margin-left:15px (en el CSS de
     arriba) para quedar con el mismo ancho y lugar que antes. */
  function insertar(caja) {
    var col = document.querySelector('.js-category-body [data-store^="category-grid-"]');
    if (!col) {
      var tabla = document.querySelector(".js-product-table");
      col = tabla && tabla.parentNode;
    }
    if (!col) return false;
    col.insertBefore(caja, col.firstChild);
    /* v10: en el mismo paso (sin dejar pintar en el medio) se saca la
       reserva del CSS: el carrusel queda exactamente donde estaba ella. */
    clearTimeout(plazo);
    marcar("hbn-tr-listo");
    return true;
  }

  function activar(caja) {
    var fila = caja.querySelector(".hbn-tr-row");
    var bIzq = caja.querySelector(".hbn-tr-prev");
    var bDer = caja.querySelector(".hbn-tr-next");

    /* Las flechas aparecen sólo cuando hay para dónde ir. */
    function estado() {
      var max = fila.scrollWidth - fila.clientWidth;
      bIzq.classList.toggle("on", fila.scrollLeft > 4);
      bDer.classList.toggle("on", fila.scrollLeft < max - 4);
    }
    function mover(dir) {
      var paso = Math.round(fila.clientWidth * 0.8);
      if (fila.scrollBy) fila.scrollBy({ left: dir * paso, behavior: "smooth" });
      else fila.scrollLeft += dir * paso;
    }
    bIzq.addEventListener("click", function () { mover(-1); });
    bDer.addEventListener("click", function () { mover(1); });
    fila.addEventListener("scroll", estado, { passive: true });
    window.addEventListener("resize", estado);
    estado();

    /* Medición: clic a una tarjeta del carrusel. GA4 lo carga Tienda Nube
       sobre dataLayerTN; tiene que ser un objeto arguments de verdad, con un
       array plano gtag lo ignora en silencio. */
    fila.addEventListener("click", function (ev) {
      var a = ev.target.closest('a[href*="/productos/"]');
      if (!a) return;
      var card = a.closest(".js-item-product");
      var nom = card && card.querySelector(".js-item-name");
      try {
        (function () { window.dataLayerTN.push(arguments); })("event", "hbn_trending_click", {
          categoria: ruta.replace(/\//g, ""),
          producto: nom ? (nom.textContent || "").trim() : "",
          posicion: [].indexOf.call(fila.children, card) + 1
        });
      } catch (e) {}
    });
  }

  function arrancar() {
    if (document.getElementById("hbn-trending")) return;
    /* sort_by explícito: hoy es el orden por defecto de la tienda, pero
       intercalar() depende de él y no tiene que romperse si alguien cambia
       el orden por defecto. */
    var paginas = (conf.rotar && conf.rotar.paginas) || 1;
    var pedidos = [];
    for (var p = 1; p <= paginas; p++) {
      pedidos.push(
        fetch(conf.url + "?sort_by=best-selling" + (p > 1 ? "&page=" + p : ""), { credentials: "same-origin" })
          .then(function (r) { return r.ok ? r.text() : ""; })
          .catch(function () { return ""; })   /* una página que falla no tira el resto */
      );
    }
    Promise.all(pedidos)
      .then(function (htmls) {
        if (document.getElementById("hbn-trending") || vencido) return;
        var caja = armar(htmls);
        if (caja && insertar(caja)) activar(caja);
        else marcar("hbn-tr-no");   /* v10: sin carrusel, se cierra la reserva */
      })
      .catch(function () { marcar("hbn-tr-no"); });   /* si falla, la categoría queda como siempre */
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", arrancar);
  else arrancar();
})();
