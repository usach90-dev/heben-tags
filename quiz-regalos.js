/* heben.com.ar · quiz-regalos · documentación en la copia local del tag */
(function () {
  "use strict";
  if (window.__HBN_QUIZ__) return;
  if (!/^\/quiz-regalos\/?$/.test(location.pathname)) return;
  window.__HBN_QUIZ__ = 1;

  /* ---------- CONFIGURACIÓN ---------- */
  var MODO = "todos";    /* "prueba" = sólo se ve entrando con ?hbn_quiz=1 (queda para esa pestaña) | "todos" */
  try {
    var qq = /[?&]hbn_quiz=([01])/.exec(location.search);
    if (qq) sessionStorage.setItem("hbn_quiz", qq[1]);
    if (MODO !== "todos" && sessionStorage.getItem("hbn_quiz") !== "1") return;
  } catch (e0) { if (MODO !== "todos") return; }

  /* fondo de arbolito (pedido del dueño, 10-dic): la imagen está subida en la propia página
     "Quiz regalos" de Tienda Nube (fiestas-2026/gen_quiz_arbolito.py la genera). Después de
     Fiestas: FONDO = "" y vuelve el verde liso (o cambiar el color en el CSS). */
  var FONDO = "//d1a9qnv764bsoo.cloudfront.net/stores/005/225/513/rte/quiz-fondo-arbolito.webp";
  var EYEBROW = "Regalos de Navidad";
  var TITULO = "Elegí tu regalo";
  var BAJADA = "Contanos para quién es y te ayudamos a elegir el par ideal.";
  /* v1.8 (idea del dueño, 10-dic-2026): primera pregunta "¿Para quién es el regalo?". No cambia qué
     pares salen: sirve para hablarle de "tu mamá" o "tu hermana" en vez de "ella" (antes no se
     entendía quién era) y, si es para ella misma (yo: true), todo pasa a segunda persona, no se
     ofrece "No sé su talle" ni la gift card. n = cómo se la nombra en las preguntas. */
  var QUIENES = [
    { k: "mama",      t: "Mi mamá",         n: "tu mamá" },
    { k: "hermana",   t: "Mi hermana",      n: "tu hermana" },
    { k: "amiga",     t: "Una amiga",       n: "tu amiga" },
    { k: "pareja",    t: "Mi pareja",       n: "tu pareja" },
    { k: "invisible", t: "Amigo invisible", n: "tu amiga invisible" },
    { k: "otra",      t: "Otra persona",    n: "ella" },
    { k: "yo",        t: "Me regalo a mí",  n: "vos", yo: true }
  ];
  var ESTILOS = [
    { k: "allday",   t: "No para en todo el día", d: "Quiere estar cómoda para caminar, trabajar y seguir",  cat: "All day",                 url: "/ediciones-ss27/all-day-1dg1f/",
      res: "Para la que no para ni un minuto", sub: "Pares cómodos para acompañarla de la mañana a la noche.",
      ty: "No paro en todo el día", dy: "Quiero estar cómoda para caminar, trabajar y seguir",
      resy: "Para vos, que no parás ni un minuto", suby: "Pares cómodos para acompañarte de la mañana a la noche." },
    { k: "classics", t: "Clásica", d: "Le gusta lo que combina con todo y usa mil veces",       cat: "Classics",                url: "/ediciones-ss27/classics-1xjrm/",
      res: "Un clásico que va a usar mil veces", sub: "Pares que combinan con todo: de esos regalos que no fallan.",
      ty: "Clásica", dy: "Me gusta lo que combina con todo y uso mil veces",
      resy: "Un clásico que vas a usar mil veces", suby: "Pares que combinan con todo, de los que no fallan." },
    { k: "iconos",   t: "Siempre con lo último", d: "Le encantan las últimas tendencias en moda y estrenar la nueva temporada",     cat: "Íconos de la temporada",  url: "/ediciones-ss27/iconos-de-la-temporada-d2ybw/",
      res: "Para la que siempre está con lo último", sub: "Los modelos que más se están usando esta temporada.",
      ty: "Siempre con lo último", dy: "Me encantan las últimas tendencias en moda y estrenar la nueva temporada",
      resy: "Para vos, que siempre estás con lo último", suby: "Los modelos que más se están usando esta temporada." },
    { k: "night",    t: "Le encanta arreglarse para salir", d: "Para brindar en Navidad, Año Nuevo y las noches de verano",         cat: "Summer Nights",           url: "/ediciones-ss27/summer-nights-1ngzn/",
      res: "Para brindar bien arriba", sub: "Pares para que estrene en Navidad, Año Nuevo y las noches de verano.",
      ty: "Me encanta arreglarme para salir", dy: "Para brindar en Navidad, Año Nuevo y las noches de verano",
      resy: "Para brindar bien arriba", suby: "Pares para que estrenes en Navidad, Año Nuevo y las noches de verano." },
    { k: "gift",     t: "No sé qué regalarle", d: "Te lo resolvemos: llevá una gift card y ella seguro encuentra algo",         gift: true }
  ];
  var PRESUPUESTOS = [
    { k: "40", t: "Hasta $40.000", max: 40000,  regalos: "/regalos/regalos-hasta-40-000/" },
    { k: "60", t: "Hasta $60.000", max: 60000,  regalos: "/regalos/regalos-hasta-60-000/" },
    { k: "80", t: "Hasta $80.000", max: 80000,  regalos: "/regalos/regalos-hasta-80-000/" },
    { k: "mas", t: "Sin tope",     max: 0,      regalos: "/regalos/regalos-desde-80-000/" }
  ];
  var TALLES = ["35", "36", "37", "38", "39", "40"];
  var MIN_TALLES = 4, MIN_PARES = 10, MIN_DEL_TALLE = 2;   /* qué es un par "sano" para recomendar (v1.6) */
  var CUANTOS = (window.matchMedia && window.matchMedia("(max-width: 767px)").matches) ? 4 : 3;   /* en celular van de a 2 por fila */
  var GIFT_URL = "/gift-card/";
  var NOTA_CAMBIOS = "Si no le queda, lo cambia: las compras web de Fiestas tienen cambio hasta el 31 de enero.";
  var NOTA_CAMBIOS_YO = "Si no te queda, lo cambiás: las compras web de Fiestas tienen cambio hasta el 31 de enero.";
  var NOTA_HASTA = new Date("2027-01-06T23:59:59-03:00");   /* pasada esta fecha la nota de cambios deja de mostrarse sola */
  var ROJO = "#c41828";

  /* ---------- utilidades ---------- */
  function el(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }
  function ga(nombre, datos) {
    try { (function () { window.dataLayerTN.push(arguments); })("event", nombre, datos || {}); } catch (e) {}
  }

  var CSS = [
    "body.hbn-qz-on .page-header{display:none}",
    "body.hbn-qz-on .user-content>*:not(#hbn-quiz){display:none}",
    "#hbn-quiz{font-family:inherit;color:#111;line-height:1.4;background:#14432a url(" + FONDO + ") center top/cover no-repeat;padding:26px 14px 34px;margin:0 -15px}",
    "#hbn-quiz *{box-sizing:border-box}",
    "#hbn-quiz h1,#hbn-quiz h2{margin:0}",
    ".hbn-qz-head{text-align:center;max-width:560px;margin:0 auto 18px}",
    ".hbn-qz-eye{display:inline-block;font-size:11px;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:#222;background:#faf0d6;border-radius:99px;padding:6px 14px}",
    ".hbn-qz-head h1{font-size:32px;font-weight:700;line-height:1.1;margin-top:10px;color:#fff;text-shadow:0 2px 10px rgba(0,40,20,.55)}",
    ".hbn-qz-head p{font-size:15px;color:#fff;margin:8px 0 0;text-shadow:0 1px 8px rgba(0,40,20,.6)}",
    ".hbn-qz-card{background:#fff;border-radius:18px;max-width:760px;margin:0 auto;padding:20px 16px 18px;box-shadow:0 10px 30px rgba(0,0,0,.08);min-height:420px}",
    ".hbn-qz-prog{display:flex;align-items:center;gap:12px;margin-bottom:18px}",
    ".hbn-qz-bar{flex:1;height:5px;border-radius:5px;background:#eee4e4;overflow:hidden}",
    ".hbn-qz-bar i{display:block;height:100%;background:" + ROJO + ";border-radius:5px;transition:width .3s ease}",
    ".hbn-qz-prog span{font-size:11px;letter-spacing:.14em;color:#777;text-transform:uppercase;white-space:nowrap}",
    ".hbn-qz-q{font-size:23px;font-weight:700;line-height:1.2}",
    ".hbn-qz-qs{font-size:14px;color:#666;margin:4px 0 0}",
    ".hbn-qz-ops{display:grid;grid-template-columns:1fr;gap:10px;margin-top:16px}",
    ".hbn-qz-op{display:block;width:100%;text-align:left;min-height:62px;padding:11px 14px;border:1.5px solid #d9d2c7;border-radius:12px;background:#fff;color:#111;font:inherit;cursor:pointer}",
    ".hbn-qz-op b{display:block;font-size:16px;font-weight:700}",
    ".hbn-qz-op span{display:block;font-size:13px;color:#666;margin-top:1px}",
    ".hbn-qz-op.hbn-qz-sel,.hbn-qz-op:active{border-color:#111;background:#111;color:#fff}",
    ".hbn-qz-op.hbn-qz-sel span,.hbn-qz-op:active span{color:#ddd}",
    ".hbn-qz-op.hbn-qz-alt{border-style:dashed;background:#faf8f5}",
    ".hbn-qz-ops.hbn-qz-tl{grid-template-columns:repeat(3,1fr)}",
    ".hbn-qz-tl .hbn-qz-op{text-align:center;min-height:56px;padding:8px}",
    ".hbn-qz-tl .hbn-qz-op b{font-size:19px}",
    ".hbn-qz-ops .hbn-qz-ancho{grid-column:1/-1}",
    ".hbn-qz-pie{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:18px;padding-top:14px;border-top:1px solid #eee}",
    ".hbn-qz-volver{border:0;background:none;font:inherit;font-size:13px;letter-spacing:.06em;text-transform:uppercase;color:#555;cursor:pointer;padding:10px 0;min-height:44px;text-decoration:underline}",
    ".hbn-qz-res-eye{font-size:11px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:" + ROJO + "}",
    ".hbn-qz-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px 10px;margin-top:16px}",
    ".hbn-qz-p{display:flex;flex-direction:column;min-width:0}",
    ".hbn-qz-p a.hbn-qz-ph{display:block;aspect-ratio:1/1;border-radius:12px;overflow:hidden;background:#f4efe8}",
    ".hbn-qz-p img{display:block;width:100%;height:100%;object-fit:cover}",
    ".hbn-qz-nom{font-size:13px;font-weight:700;letter-spacing:.03em;text-transform:uppercase;color:#111;text-decoration:none;margin-top:8px;line-height:1.25}",
    ".hbn-qz-pre{font-size:16px;font-weight:700;margin:3px 0 0}",
    ".hbn-qz-pre s{font-weight:400;color:#8a8278;font-size:13px;margin-right:6px}",
    ".hbn-qz-pre em{font-style:normal;background:" + ROJO + ";color:#fff;font-size:10px;font-weight:700;padding:2px 5px;border-radius:3px;margin-left:6px;vertical-align:middle;white-space:nowrap;display:inline-block}",
    ".hbn-qz-cuo{font-size:11px;color:#6b6258;margin:2px 0 0;min-height:14px}",
    ".hbn-qz-btn{display:block;width:100%;min-height:46px;margin-top:8px;border:0;border-radius:6px;background:" + ROJO + ";color:#fff;font:inherit;font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;cursor:pointer;text-align:center;text-decoration:none;line-height:1.2;padding:8px 6px;display:flex;align-items:center;justify-content:center}",
    ".hbn-qz-btn[disabled]{background:#b9b2a7}",
    ".hbn-qz-btn.hbn-qz-neg{background:#111}",
    ".hbn-qz-btn.hbn-qz-lin{background:#fff;color:#111;border:1.5px solid #111}",
    /* v1.4: el tema pinta de oscuro los links al pasar el mouse y el boton negro quedaba sin texto */
    "#hbn-quiz a.hbn-qz-btn,#hbn-quiz a.hbn-qz-btn:hover,#hbn-quiz a.hbn-qz-btn:focus,#hbn-quiz a.hbn-qz-btn:active,#hbn-quiz a.hbn-qz-btn:visited{color:#fff!important;text-decoration:none!important}",
    "#hbn-quiz a.hbn-qz-btn.hbn-qz-lin,#hbn-quiz a.hbn-qz-btn.hbn-qz-lin:hover,#hbn-quiz a.hbn-qz-btn.hbn-qz-lin:focus,#hbn-quiz a.hbn-qz-btn.hbn-qz-lin:active,#hbn-quiz a.hbn-qz-btn.hbn-qz-lin:visited{color:#111!important}",
    "#hbn-quiz .hbn-qz-btn:hover{opacity:.88}",
    ".hbn-qz-nota{font-size:13px;color:#444;background:#faf8f5;border:1px solid #e9e3da;border-radius:10px;padding:10px 12px;margin:16px 0 0}",
    ".hbn-qz-acc{display:grid;grid-template-columns:1fr;gap:8px;margin-top:14px}",
    ".hbn-qz-gift{margin-top:16px;border-radius:14px;background:#111;color:#fff;padding:18px 16px;text-align:center}",
    ".hbn-qz-gift b{display:block;font-size:18px}",
    ".hbn-qz-gift span{display:block;font-size:13px;color:#ccc;margin-top:4px}",
    ".hbn-qz-gift .hbn-qz-btn{max-width:300px;margin:12px auto 0}",
    ".hbn-qz-carga{text-align:center;color:#666;font-size:14px;padding:80px 0}",
    "@media(min-width:768px){",
    "#hbn-quiz{padding:44px 20px 56px;margin:0}",
    ".hbn-qz-head h1{font-size:42px}",
    ".hbn-qz-card{padding:30px 34px 26px}",
    ".hbn-qz-q{font-size:28px}",
    ".hbn-qz-ops{grid-template-columns:1fr 1fr}",
    ".hbn-qz-ops.hbn-qz-tl{grid-template-columns:repeat(6,1fr)}",
    ".hbn-qz-grid{grid-template-columns:repeat(3,1fr);gap:18px}",
    ".hbn-qz-acc{grid-template-columns:1fr 1fr}",
    ".hbn-qz-op:hover{border-color:#111}",
    "}"
  ].join("");

  /* ---------- leer las tarjetas de una categoría ---------- */
  var RE_TALLE = /^\d{2}(\s*\/\s*\d{2})?$/;
  var cache = {};

  function leer(card) {
    var cont = card.querySelector("[data-variants]");
    var a = card.querySelector('a[href*="/productos/"]');
    var nom = card.querySelector(".js-item-name");
    if (!cont || !a) return null;
    var vs;
    try { vs = JSON.parse(cont.getAttribute("data-variants")) || []; } catch (e) { return null; }
    var disp = vs.filter(function (v) { return v && v.available !== false && (v.stock == null || v.stock > 0); });
    if (!disp.length) return null;
    var kt = null;
    ["option0", "option1", "option2"].forEach(function (k) {
      if (kt === null && RE_TALLE.test(String(disp[0][k] == null ? "" : disp[0][k]).trim())) kt = k;
    });
    var im = card.querySelector("img");
    return {
      id: disp[0].product_id || card.getAttribute("data-product-id"),
      nombre: nom ? nom.textContent.trim() : (a.getAttribute("title") || ""),
      url: a.getAttribute("href"),
      imgCard: im ? (im.getAttribute("data-src") || im.getAttribute("src") || "") : "",
      kt: kt,
      vars: disp
    };
  }

  function bajar(url) {
    if (cache[url]) return cache[url];
    cache[url] = fetch(url, { credentials: "same-origin" })
      .then(function (r) { return r.ok ? r.text() : ""; })
      .then(function (html) {
        var lista = [], vistos = {};
        if (html) {
          var doc = new DOMParser().parseFromString(html, "text/html");
          var grilla = doc.querySelector('[data-store^="category-grid-"]');
          if (grilla) {
            [].forEach.call(grilla.querySelectorAll(".js-item-product"), function (card) {
              var it = leer(card);
              if (it && it.id && !vistos[it.id]) { vistos[it.id] = 1; lista.push(it); }
            });
          }
        }
        return lista;
      })
      ["catch"](function () { return []; });
    return cache[url];
  }

  function tieneTalle(v, kt, talle) {
    if (!kt) return false;
    var partes = String(v[kt]).split("/");
    for (var i = 0; i < partes.length; i++) if (partes[i].replace(/\s/g, "") === talle) return true;
    return false;
  }

  /* de un producto, la variante a mostrar según presupuesto y talle; null si no sirve */
  function elegirVariante(it, max, talle) {
    var vs = it.vars.filter(function (v) { return !max || Number(v.price_number) <= max; });
    if (talle) vs = vs.filter(function (v) { return tieneTalle(v, it.kt, talle); });
    if (!vs.length) return null;
    var v = vs[0];
    var st = function (x) { return x.stock == null ? 9999 : (Number(x.stock) || 0); };
    if (talle) {
      /* con talle: de los colores que lo tienen, el que más pares tiene de ese talle */
      vs.forEach(function (x) { if (st(x) > st(v)) v = x; });
    }
    if (!talle) {
      /* sin talle: el color con más stock, como en la vidriera */
      var suma = {}, mejor = null;
      var clave = function (x) { return ["option0", "option1", "option2"].map(function (k) { return k === it.kt ? "" : String(x[k]); }).join("|"); };
      vs.forEach(function (x) {
        var c = clave(x);
        suma[c] = (suma[c] || 0) + (x.stock == null ? 9999 : Number(x.stock) || 0);
        if (mejor === null || suma[c] > suma[mejor]) mejor = c;
      });
      for (var i = 0; i < vs.length; i++) if (clave(vs[i]) === mejor) { v = vs[i]; break; }
    }
    /* v1.6: salud del stock del color que se muestra: curva (talles con stock) y pares en total */
    var color = function (x) { return ["option0", "option1", "option2"].map(function (k) { return k === it.kt ? "" : String(x[k]); }).join("|"); };
    var cv = color(v), tallesOk = {}, nTalles = 0, pares = 0;
    it.vars.forEach(function (x) {
      if (color(x) !== cv) return;
      pares += st(x);
      var t = it.kt ? String(x[it.kt]).trim() : "u";
      if (!tallesOk[t]) { tallesOk[t] = 1; nTalles++; }
    });
    var sano = it.kt ? (nTalles >= MIN_TALLES && pares >= MIN_PARES && (!talle || st(v) >= MIN_DEL_TALLE)) : (pares >= 5);
    var img = String(v.image_url || it.imgCard || "");
    if (!img) return null;
    if (img.indexOf("//") === 0) img = "https:" + img;
    img = img.replace(/-\d+-\d+(\.\w+)$/, "-480-0$1");
    var cuota = "";
    try {
      var ins = JSON.parse(v.installments_data || "{}"), n = 0, valor = 0;
      Object.keys(ins).forEach(function (medio) {
        Object.keys(ins[medio]).forEach(function (q) {
          var c = ins[medio][q];
          if (c && c.without_interests && Number(q) > n) { n = Number(q); valor = c.installment_value; }
        });
      });
      if (n > 1) cuota = n + " cuotas sin interés de $" + Math.round(valor).toLocaleString("es-AR");
    } catch (e) {}
    return {
      id: it.id, vid: v.id, nombre: it.nombre, url: it.url, img: img, num: Number(v.price_number) || 0, sano: sano ? 1 : 0,
      precio: v.price_short || "",
      antes: (v.compare_at_price_number > v.price_number) ? (v.compare_at_price_short || "") : "",
      off: (v.compare_at_price_number > v.price_number && v.discount_percentage_number) ? v.discount_percentage_number : 0,
      cuota: cuota,
      talleTxt: it.kt ? String(v[it.kt]).trim() : ""
    };
  }

  function filtrar(lista, max, talle, yaEstan) {
    var out = [];
    lista.forEach(function (it) {
      if (yaEstan[it.id]) return;
      var p = elegirVariante(it, max, talle);
      if (p) { yaEstan[it.id] = 1; out.push(p); }
    });
    return out;
  }

  /* v1.5 (pedido del dueño, 10-dic-2026): que el resultado se acerque al monto elegido.
     Antes mostraba los primeros pares de la edición que entraran bajo el tope: con "Hasta $80.000"
     podía salir uno de $29.990. Ahora los precios se agrupan en franjas (hasta 40, 40-60, 60-80,
     más de 80) y van primero los de la franja más alta que permite el presupuesto; dentro de
     cada franja se respeta el orden de la edición (lo ordena GrokBot). El segundo color de un
     mismo modelo baja un escalón, para no mostrar DESTELLO NEGRO y DESTELLO SUELA juntos. */
  /* v1.6 (pedido del dueño, 10-dic-2026): que cada estilo dé un resultado distinto, sin recomendar
     pares con poco stock o curva rota. Primero van los pares "sanos" (MIN_TALLES talles con stock,
     MIN_PARES pares en total del color y MIN_DEL_TALLE pares del talle elegido); los que no llegan
     quedan al final, sólo de relleno. Entre los sanos de una misma franja de precio van primero
     los que están en menos ediciones (los propios de ese estilo); a igualdad, el orden de la
     edición, que es el de ventas (lo ordena GrokBot). */
  var FRANJAS = [40000, 60000, 80000];
  var enCuantas = {};   /* id de producto -> en cuántas ediciones aparece */
  function franja(num) {
    var f = 0;
    for (var i = 0; i < FRANJAS.length; i++) if (num > FRANJAS[i]) f = i + 1;
    return f;
  }
  function ordenar(pares) {
    var vistos = {};
    pares.forEach(function (p, i) {
      var m = String(p.nombre).replace(/^\s+/, "").split(/\s+/)[0].toUpperCase();
      p._rep = vistos[m] || 0; vistos[m] = p._rep + 1;
      p._i = i; p._f = franja(p.num) - p._rep; p._ex = enCuantas[p.id] || 1;
    });
    return pares.slice().sort(function (a, b) {
      return (b.sano - a.sano) || (b._f - a._f) || (a._ex - b._ex) || (a._rep - b._rep) || (a._i - b._i);
    });
  }
  /* cuántos pares caen en la franja más alta del presupuesto (sin tope: la de más de $60.000) */
  function enFranjaAlta(pares, max) {
    var tope = max ? franja(max) : 2, n = 0;
    pares.forEach(function (p) { if (p.sano && !p._rep && franja(p.num) >= tope) n++; });
    return n;
  }

  /* ---------- estado y pantalla ---------- */
  var resp = { quien: null, estilo: null, pres: null, talle: null };   /* talle: "37" | "" (no sabe) | null (sin responder) */
  var paso = 0, caja, card;

  function progreso(n, txt) {
    var p = el("div", "hbn-qz-prog"), bar = el("div", "hbn-qz-bar"), i = el("i");
    i.style.width = Math.round(n * 100) + "%";
    bar.appendChild(i); p.appendChild(bar); p.appendChild(el("span", null, txt));
    return p;
  }
  function opcion(titulo, desc, cls, alClic) {
    var b = el("button", "hbn-qz-op" + (cls ? " " + cls : ""));
    b.type = "button";
    b.appendChild(el("b", null, titulo));
    if (desc) b.appendChild(el("span", null, desc));
    b.addEventListener("click", alClic);
    return b;
  }
  function pie(conVolver) {
    var p = el("div", "hbn-qz-pie");
    if (conVolver) {
      var v = el("button", "hbn-qz-volver", "← Volver"); v.type = "button";
      v.addEventListener("click", function () { ir(paso - 1); });
      p.appendChild(v);
    }
    return p;
  }
  function arriba() {
    try {
      var y = caja.getBoundingClientRect().top + window.pageYOffset - 70;
      if (window.pageYOffset > y) window.scrollTo(0, y);
    } catch (e) {}
  }

  function ir(n) {
    paso = n;
    card.innerHTML = "";
    if (n === 0) pregQuien();
    else if (n === 1) pregEstilo();
    else if (n === 2) pregPres();
    else if (n === 3) pregTalle();
    else resultado();
    arriba();
  }

  function soyYo() { return !!(resp.quien && resp.quien.yo); }

  function pregQuien() {
    card.appendChild(progreso(1 / 4, "1 de 4"));
    card.appendChild(el("h2", "hbn-qz-q", "¿Para quién es el regalo?"));
    card.appendChild(el("p", "hbn-qz-qs", "Así te hacemos las preguntas justas."));
    var ops = el("div", "hbn-qz-ops");
    QUIENES.forEach(function (q) {
      ops.appendChild(opcion(q.t, "", (q.yo ? "hbn-qz-alt hbn-qz-ancho" : "") + (resp.quien === q ? " hbn-qz-sel" : ""), function () {
        if (resp.quien !== q) { resp.estilo = null; resp.talle = null; }
        resp.quien = q;
        ga("hbn_quiz_paso", { paso: 0, valor: q.k });
        ir(1);
      }));
    });
    card.appendChild(ops);
  }

  function pregEstilo() {
    var yo = soyYo();
    card.appendChild(progreso(2 / 4, "2 de 4"));
    card.appendChild(el("h2", "hbn-qz-q", yo ? "¿Cómo sos vos?" : "¿Cómo es " + resp.quien.n + "?"));
    card.appendChild(el("p", "hbn-qz-qs", yo ? "Elegí la que más se te parece." : "Elegí la que más se le parece."));
    var ops = el("div", "hbn-qz-ops");
    ESTILOS.forEach(function (e) {
      if (yo && e.gift) return;
      ops.appendChild(opcion(yo ? e.ty : e.t, yo ? e.dy : e.d, (e.gift ? "hbn-qz-alt" : "") + (resp.estilo === e ? " hbn-qz-sel" : ""), function () {
        resp.estilo = e;
        ga("hbn_quiz_paso", { paso: 1, valor: e.k });
        if (e.gift) { ir(4); return; }
        bajar(e.url);                       /* se adelanta la descarga mientras responde lo demás */
        ir(2);
      }));
    });
    card.appendChild(ops);
    card.appendChild(pie(true));
  }

  function pregPres() {
    card.appendChild(progreso(3 / 4, "3 de 4"));
    card.appendChild(el("h2", "hbn-qz-q", "¿Cuánto pensabas gastar?"));
    card.appendChild(el("p", "hbn-qz-qs", soyYo() ? "Así te mostramos sólo pares dentro de ese monto." : "Así te mostramos sólo regalos dentro de ese monto."));
    var ops = el("div", "hbn-qz-ops");
    PRESUPUESTOS.forEach(function (p) {
      ops.appendChild(opcion(p.t, "", resp.pres === p ? "hbn-qz-sel" : "", function () {
        resp.pres = p;
        ga("hbn_quiz_paso", { paso: 2, valor: p.k });
        ir(3);
      }));
    });
    card.appendChild(ops);
    card.appendChild(pie(true));
  }

  function pregTalle() {
    var yo = soyYo();
    card.appendChild(progreso(1, "4 de 4"));
    card.appendChild(el("h2", "hbn-qz-q", yo ? "¿Qué talle usás?" : "¿Sabés qué talle usa?"));
    card.appendChild(el("p", "hbn-qz-qs", yo ? "Te mostramos sólo pares con tu talle disponible." : "Si lo sabés, te mostramos sólo pares con su talle. Si no, no pasa nada: te ayudamos igual."));
    var ops = el("div", "hbn-qz-ops hbn-qz-tl");
    TALLES.forEach(function (t) {
      ops.appendChild(opcion(t, "", resp.talle === t ? "hbn-qz-sel" : "", function () {
        resp.talle = t;
        ga("hbn_quiz_paso", { paso: 3, valor: t });
        ir(4);
      }));
    });
    if (!yo) ops.appendChild(opcion("No sé su talle", "", "hbn-qz-alt hbn-qz-ancho" + (resp.talle === "" ? " hbn-qz-sel" : ""), function () {
      resp.talle = "";
      ga("hbn_quiz_paso", { paso: 3, valor: "no_sabe" });
      ir(4);
    }));
    card.appendChild(ops);
    card.appendChild(pie(true));
  }

  function boton(txt, href, cls) {
    var a = el("a", "hbn-qz-btn" + (cls ? " " + cls : ""), txt);
    a.href = href;
    return a;
  }
  function bloqueGift(titulo, texto, desde) {
    var g = el("div", "hbn-qz-gift");
    g.appendChild(el("b", null, titulo));
    g.appendChild(el("span", null, texto));
    var b = boton("Ver la gift card", GIFT_URL);
    b.addEventListener("click", function () { ga("hbn_quiz_click", { destino: "gift_card", desde: desde }); });
    g.appendChild(b);
    return g;
  }
  function otraVez() {
    var v = el("button", "hbn-qz-volver", "Responder de nuevo"); v.type = "button";
    v.addEventListener("click", function () {
      resp = { quien: null, estilo: null, pres: null, talle: null };
      ga("hbn_quiz_reiniciar", {});
      ir(0);
    });
    var p = el("div", "hbn-qz-pie"); p.appendChild(v);
    return p;
  }

  function resultado() {
    var e = resp.estilo, yo = soyYo(), quien = resp.quien ? resp.quien.k : "";
    card.appendChild(progreso(1, "Listo"));

    if (e.gift) {
      card.appendChild(el("div", "hbn-qz-res-eye", "Tu regalo ideal"));
      card.appendChild(el("h2", "hbn-qz-q", "Que elija ella"));
      card.appendChild(el("p", "hbn-qz-qs", "Con la gift card Heben elige el modelo, el color y el talle. Es digital: te llega por mail y se usa en la web o en cualquiera de los 18 locales."));
      card.appendChild(bloqueGift("Gift card Heben", "Vale 1 año · Desde $50.000", "no_se_que_regalar"));
      card.appendChild(otraVez());
      ga("hbn_quiz_resultado", { estilo: "gift", pares: 0, quien: quien });
      return;
    }

    var espera = el("div", "hbn-qz-carga", "Buscando los pares para ella…");
    card.appendChild(espera);
    var max = resp.pres.max, talle = resp.talle || "";
    var ya = {};
    Promise.all(ESTILOS.filter(function (x) { return !x.gift; }).map(function (x) { return bajar(x.url); })).then(function (todas) {
      enCuantas = {};
      todas.forEach(function (l) { l.forEach(function (it) { enCuantas[it.id] = (enCuantas[it.id] || 0) + 1; }); });
      return bajar(e.url);
    }).then(function (lista) {
      var pares = ordenar(filtrar(lista, max, talle, ya));
      if (enFranjaAlta(pares, max) >= CUANTOS) return pares;
      /* pocos pares cerca del monto en la primera página de la edición: sumar la segunda */
      return bajar(e.url + "page/2/").then(function (lista2) {
        return ordenar(pares.sort(function (a, b) { return a._i - b._i; }).concat(filtrar(lista2, max, talle, ya)));
      });
    }).then(function (pares) {
      if (pares.length >= CUANTOS) return pares;
      return bajar(resp.pres.regalos).then(function (extra) { return pares.concat(ordenar(filtrar(extra, max, talle, ya))); });
    }).then(function (pares) {
      if (paso !== 4 || resp.estilo !== e) return;      /* volvió atrás mientras cargaba */
      pares = pares.slice(0, CUANTOS);
      espera.remove();
      ga("hbn_quiz_resultado", { estilo: e.k, presupuesto: resp.pres.k, talle: talle || "no_sabe", pares: pares.length, quien: quien });

      card.appendChild(el("div", "hbn-qz-res-eye", yo ? "Tu par ideal" : "Tu regalo ideal"));
      if (!pares.length) {
        card.appendChild(el("h2", "hbn-qz-q", "No encontramos pares con esas respuestas"));
        card.appendChild(el("p", "hbn-qz-qs", "Probá con otro presupuesto o mirá la edición completa."));
      } else {
        card.appendChild(el("h2", "hbn-qz-q", yo ? e.resy : e.res));
        card.appendChild(el("p", "hbn-qz-qs", (yo ? e.suby : e.sub) + (talle ? " Todos con talle " + talle + " disponible." : "")));
        var grid = el("div", "hbn-qz-grid");
        pares.forEach(function (p, k) { grid.appendChild(tarjeta(p, k, talle)); });
        card.appendChild(grid);
        if (NOTA_CAMBIOS && new Date() <= NOTA_HASTA) card.appendChild(el("p", "hbn-qz-nota", yo ? NOTA_CAMBIOS_YO : NOTA_CAMBIOS));
      }

      var acc = el("div", "hbn-qz-acc");
      var b1 = boton("Ver todo " + e.cat, e.url, "hbn-qz-neg");
      b1.addEventListener("click", function () { ga("hbn_quiz_click", { destino: "categoria", estilo: e.k }); });
      var b2 = boton("Ver regalos " + resp.pres.t.toLowerCase(), resp.pres.regalos, "hbn-qz-lin");
      if (!resp.pres.max) b2.textContent = "Ver más regalos";
      b2.addEventListener("click", function () { ga("hbn_quiz_click", { destino: "regalos_precio", presupuesto: resp.pres.k }); });
      acc.appendChild(b1); acc.appendChild(b2);
      card.appendChild(acc);

      if (!yo) card.appendChild(talle
        ? bloqueGift("¿Preferís que elija ella?", "Regalale una gift card: elige modelo, color y talle.", "resultado")
        : bloqueGift("¿No sabés su talle?", "Con la gift card elige ella el modelo y el talle, en la web o en los locales.", "resultado_sin_talle"));
      card.appendChild(otraVez());
    });
  }

  function tarjeta(p, k, talle) {
    var d = el("div", "hbn-qz-p");
    var ph = el("a", "hbn-qz-ph"); ph.href = p.url;
    var im = document.createElement("img");
    im.alt = p.nombre; im.loading = "lazy"; im.decoding = "async"; im.width = 480; im.height = 480; im.src = p.img;
    ph.appendChild(im);
    var nom = el("a", "hbn-qz-nom", p.nombre); nom.href = p.url;
    var pre = el("p", "hbn-qz-pre");
    if (p.antes) pre.appendChild(el("s", null, p.antes));
    pre.appendChild(document.createTextNode(p.precio));
    if (p.off) pre.appendChild(el("em", null, p.off + "% OFF"));
    d.appendChild(ph); d.appendChild(nom); d.appendChild(pre);
    d.appendChild(el("p", "hbn-qz-cuo", p.cuota));
    [ph, nom].forEach(function (a) {
      a.addEventListener("click", function () { ga("hbn_quiz_click", { destino: "ficha", item_name: p.nombre, posicion: k + 1 }); });
    });
    if (talle) {
      var b = el("button", "hbn-qz-btn", "Agregar talle " + p.talleTxt); b.type = "button";
      b.addEventListener("click", function () { agregar(p, b, k); });
      d.appendChild(b);
    } else {
      var v = boton("Ver y elegir talle", p.url);
      v.addEventListener("click", function () { ga("hbn_quiz_click", { destino: "ficha", item_name: p.nombre, posicion: k + 1 }); });
      d.appendChild(v);
    }
    return d;
  }

  function agregar(p, btn, k) {
    if (btn.disabled) return;
    ga("hbn_quiz_agregar", { item_name: p.nombre, talle: p.talleTxt, posicion: k + 1 });
    if (!window.LS || !LS.addToCartEnhanced || !window.jQueryNuvem) { location.href = p.url; return; }
    var txt = btn.textContent;
    btn.disabled = true; btn.textContent = "Agregando…";
    var f = el("form"); f.method = "post"; f.action = "/comprar/"; f.style.display = "none";
    f.innerHTML = '<input name="add_to_cart" value="' + p.id + '"><input name="variant_id" value="' + p.vid +
                  '"><input name="quantity" value="1"><button type="button" class="js-addtocart"></button>';
    document.body.appendChild(f);
    var abrir = function () {
      var c = document.querySelector("#modal-cart");
      if (c && c.classList.contains("modal-show")) return;
      var a = document.querySelector('[data-toggle="#modal-cart"]');
      if (a) a.click();
    };
    var listo = function () {
      btn.textContent = "Agregado";
      setTimeout(abrir, 350);
      setTimeout(function () { f.remove(); btn.disabled = false; btn.textContent = txt; }, 2500);
    };
    var error = function () { f.remove(); btn.disabled = false; btn.textContent = txt; };
    try {
      LS.addToCartEnhanced(jQueryNuvem(f), "Agregado", "Agregando…", "No tenemos más stock de este producto.", false, listo, error);
    } catch (e) { error(); location.href = p.url; }
  }

  /* ---------- montaje ---------- */
  function montar() {
    caja = document.getElementById("hbn-quiz");
    if (!caja) {
      var page = document.querySelector(".user-content, .page-content, .js-page-content, [data-store='page'], main .container, main");
      if (!page) return;
      caja = document.createElement("div"); caja.id = "hbn-quiz"; page.appendChild(caja);
    }
    caja.innerHTML = "";
    var st = document.createElement("style"); st.id = "hbn-qz-css"; st.textContent = CSS; document.head.appendChild(st);
    document.body.classList.add("hbn-qz-on");
    var head = el("div", "hbn-qz-head");
    head.appendChild(el("div", "hbn-qz-eye", EYEBROW));
    head.appendChild(el("h1", null, TITULO));
    head.appendChild(el("p", null, BAJADA));
    card = el("div", "hbn-qz-card");
    caja.appendChild(head); caja.appendChild(card);
    ir(0);
    ga("hbn_quiz_ver", {});
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", montar); else montar();
})();
