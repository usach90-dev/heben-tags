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
  /* v11 (27-dic-2026), REDISEÑO A "fila compacta" (elegido por el dueño
     sobre maqueta; él lo vio en su iPhone y "estéticamente no estaba lindo"):
     - fondo blanco como la grilla (sin franja beige ni tarjetas blancas) y
       una línea fina abajo que lo separa de la grilla;
     - título a la izquierda y la bajada a la derecha, en un solo renglón;
     - la foto va sobre un recuadro beige redondeado. Las fotos tienen fondo
       blanco: con mix-blend-mode:multiply el blanco toma el beige del
       recuadro. Se recorta el 22% de arriba de la foto (es blanco vacío: la
       sandalia está apoyada abajo), así el recuadro no queda con beige de
       sobra arriba;
     - debajo sólo nombre y precio (el precio primero, el tachado al lado).
       Se ocultan SÓLO acá adentro: "N colores", el precio con transferencia,
       "Despacha hoy" y el cartel de la promo ("HASTA 10% OFF COMPRANDO EN
       CANTIDAD", que en una tarjeta angosta ocupaba tres renglones y tapaba
       la sandalia). Todo eso sigue igual en la grilla y en la ficha. El
       cartelito "% OFF" de precio rebajado y las estrellas quedan.
     ALTOS FIJOS (el CSS de la tienda reserva exactamente este alto; si se
     cambia un número acá, recalcular allá). C = ancho de la columna de la
     grilla (el 100% del ::before de la reserva):
       celular  tarjeta = 36% de (C - 15)        recuadro = 78% de la tarjeta
                bloque  = 6 + 20 + 12 + recuadro + 46 + 18
                        = 28.08% de C + 97.79px   (+ 18 de margen abajo)
       desktop  tarjeta = (C - 95) / 5.4          recuadro = 78% de la tarjeta
                bloque  = 10 + 24 + 16 + recuadro + 52 + 26
                        = 14.444% de C + 114.28px (+ 30 de margen abajo)
     El bloque de texto es de alto fijo y con overflow:hidden: los tags que
     agregan renglones a las tarjetas después no pueden estirar la fila. */
  var LINEA = "#e6e1da";
  var CSS = [
    /* margin-right:-15px: la fila llega hasta el borde derecho de la
       pantalla (la columna tiene 15px de padding a la derecha), así la
       tarjeta que asoma se corta contra el borde y no contra un margen. */
    ".hbn-tr{position:relative;background:#fff;padding:6px 0 18px;margin:0 -15px 18px 15px;box-sizing:border-box}",
    ".hbn-tr::after{content:'';position:absolute;left:-15px;right:0;bottom:0;height:1px;background:" + LINEA + "}",
    ".hbn-tr-hd{display:flex;align-items:baseline;justify-content:space-between;gap:10px;",
      "height:20px;margin:0 15px 12px 0;overflow:hidden}",
    ".hbn-tr-h{flex:0 0 auto;font-size:13px;letter-spacing:.16em;text-transform:uppercase;font-weight:700;",
      "margin:0;height:20px;line-height:20px;white-space:nowrap}",
    ".hbn-tr-s{flex:0 1 auto;min-width:0;font-size:11.5px;color:#6b6b6b;margin:0;height:20px;line-height:20px;",
      "white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
    ".hbn-tr-wrap{position:relative}",
    ".hbn-tr-row{display:flex;gap:10px;overflow-x:auto;scroll-snap-type:x proximity;",
      "-webkit-overflow-scrolling:touch;padding:0 15px 0 0}",
    ".hbn-tr-row::-webkit-scrollbar{height:0}",
    ".hbn-tr-row{scrollbar-width:none}",
    /* dos tarjetas y más de la mitad de la tercera: avisa que la fila sigue */
    ".hbn-tr-row>.js-item-product{flex:0 0 36%;max-width:36%;padding:0;margin:0;scroll-snap-align:start;background:none}",
    /* recuadro beige redondeado; el beige va también en las capas del
       slider porque tienen z-index (cada una arma su propio fondo para el
       multiply) */
    ".hbn-tr .product-item-image-container{background:" + BEIGE + ";border-radius:12px;overflow:hidden}",
    ".hbn-tr .product-item-slider-container,.hbn-tr .product-item-slider-wrapper,",
      ".hbn-tr .product-item-slider-slide{background:" + BEIGE + "}",
    ".hbn-tr .product-item-image-container img{mix-blend-mode:multiply}",
    /* el tema deja en cada tarjeta un .placeholder-fade gris que late (lo
       apaga cuando carga la foto secundaria, que en estas copias no carga
       nunca). Con la foto opaca no se veía; con multiply agrisaba el
       recuadro y lo hacía latir. (Lo encontró la segunda opinión.) */
    ".hbn-tr .placeholder-fade{display:none!important}",
    /* foto cuadrada, corrida 22% para arriba: el recuadro mide 78% del ancho */
    ".hbn-tr .product-item-image-container>.position-relative{padding-bottom:100%!important;margin-top:-22%}",
    /* carteles: el de la promo no va acá; el de "% OFF" baja lo que se
       recortó de la foto (su caja, .item-floating-elements, vive adentro de
       la foto corrida) y va en blanco para que se lea sobre el beige */
    ".hbn-tr .js-promotion-label-private{display:none!important}",
    ".hbn-tr .item-floating-elements{top:22%!important;left:6px!important;margin-top:6px}",
    ".hbn-tr .js-offer-label-private{background:#fff!important;margin:0!important}",
    /* las estrellas de las reseñas, un poco más chicas: en un recuadro de
       ~100 px el cartelito a tamaño normal tapaba la suela */
    ".hbn-tr [data-nubesdk-slot=\"product_grid_item_image_bottom_left\"]{transform:scale(.82);transform-origin:0 100%}",
    /* texto: nombre en un renglón y precio. Alto fijo. */
    ".hbn-tr .js-item-description{height:46px;overflow:hidden;box-sizing:border-box;padding:8px 0 0!important;text-align:left}",
    ".hbn-tr .js-item-name{font-size:12px;line-height:16px;height:16px;margin:0 0 2px!important;",
      "white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block}",
    ".hbn-tr .js-item-price-container{display:flex;align-items:baseline;gap:6px;margin:0!important;",
      "height:18px;line-height:18px;overflow:hidden;white-space:nowrap}",
    ".hbn-tr .js-price-display{order:-1;font-size:12.5px;font-weight:700;line-height:18px}",
    ".hbn-tr .js-compare-price-display{font-size:11px;color:#6b6b6b;line-height:18px;margin:0;opacity:1}",
    /* los lugares que NubeSDK deja para apps adentro del texto: hoy están
       vacíos, pero con el alto fijo cualquier app que los llene taparía el
       precio. Las estrellas no están acá: van sobre la foto. */
    ".hbn-tr .js-item-description .js-nubesdk-slot{display:none!important}",
    ".hbn-tr .hbn-ncol,.hbn-tr .hbn-dh,.hbn-tr .js-payment-discount-price-product-container,",
      ".hbn-tr .js-max-installments-container,.hbn-tr .js-item-quickshop{display:none!important}",
    /* flechas (sólo con mouse): a la altura del medio del recuadro */
    ".hbn-tr-nav{position:absolute;top:calc(50% - 26px);transform:translateY(-50%);width:38px;height:38px;border:0;",
      "border-radius:50%;background:#fff;box-shadow:0 1px 7px rgba(0,0,0,.25);color:#1a1a1a;font-size:1.25rem;",
      "line-height:1;cursor:pointer;z-index:101;display:none;align-items:center;justify-content:center;padding:0}",
    ".hbn-tr-nav.on{display:flex}",
    ".hbn-tr-prev{left:-6px}",
    ".hbn-tr-next{right:9px}",
    "@media(min-width:768px){",
      ".hbn-tr{padding:10px 0 26px;margin:0 -15px 30px 15px}",
      ".hbn-tr-hd{height:24px;margin-bottom:16px;justify-content:flex-start;gap:16px}",
      ".hbn-tr-h{font-size:15px;height:24px;line-height:24px}",
      ".hbn-tr-s{font-size:13px;height:24px;line-height:24px}",
      ".hbn-tr-row{gap:16px}",
      /* cinco y un pedazo, como en la v10 */
      ".hbn-tr-row>.js-item-product{flex-basis:calc((100% - 80px)/5.4);max-width:calc((100% - 80px)/5.4)}",
      ".hbn-tr .js-item-description{height:52px;padding-top:10px!important}",
      ".hbn-tr .js-item-name{font-size:13px;line-height:18px;height:18px}",
      ".hbn-tr .js-item-price-container{height:20px;line-height:20px}",
      ".hbn-tr .js-price-display{font-size:14px;line-height:20px}",
      ".hbn-tr .js-compare-price-display{font-size:12px;line-height:20px}",
      /* en desktop el recuadro es grande: las estrellas van a tamaño normal */
      ".hbn-tr [data-nubesdk-slot=\"product_grid_item_image_bottom_left\"]{transform:none}",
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
      '<div class="hbn-tr-hd"><h2 class="hbn-tr-h"></h2><p class="hbn-tr-s"></p></div>' +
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
