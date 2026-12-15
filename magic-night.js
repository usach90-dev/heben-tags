/* heben.com.ar · Magic Night · documentación en la copia local del tag */
(function () {
  "use strict";
  if (window.__HBN_UDE__) return;
  window.__HBN_UDE__ = 2;

  /* hora argentina = UTC-3 */
  var INICIO = Date.UTC(2026, 11, 15, 23, 0, 0);   /* 15/12 20:00 */
  var ENVIOS = Date.UTC(2026, 11, 16, 3, 0, 0);    /* 16/12 00:00 */
  var FIN = Date.UTC(2026, 11, 16, 12, 0, 0);      /* 16/12 09:00 */
  var IMG = window.__HBN_MN_IMG__ || (((document.currentScript || {}).src || "").replace(/[^\/]+$/, ""));

  /* prueba: ?hbn_mn=2026-12-15T20:00 (hora argentina); ?hbn_mn=off la apaga */
  var corre = 0;
  try {
    var q = /[?&]hbn_mn=([^&#]*)/.exec(location.search), K = "hbn_mn";
    if (q) {
      var p = /^(\d+)-(\d+)-(\d+)T(\d+):(\d+)(?::(\d+))?$/.exec(decodeURIComponent(q[1]));
      if (p) sessionStorage.setItem(K, Date.UTC(+p[1], p[2] - 1, +p[3], +p[4] + 3, +p[5], +(p[6] || 0)) - Date.now());
      else sessionStorage.removeItem(K);
    }
    corre = +(sessionStorage.getItem(K) || 0);
  } catch (e) {}
  function ahora() { return Date.now() + corre; }
  function enMagic() { var t = ahora(); return t >= INICIO && t < FIN; }
  var RETIRO = Date.UTC(2026, 11, 18, 3, 0, 0);    /* fin del jue 17/12 */
  if (ahora() >= RETIRO) return;

  /* pasada la medianoche del 15, la barra del admin ya no puede ofrecer envíos */
  function sinEnvios() {
    var m = document.querySelector(".section-adbar .adbar-message");
    if (!m) return false;
    var w = document.createTreeWalker(m, NodeFilter.SHOW_TEXT), n, hecho = false;
    while ((n = w.nextNode())) if (/ENVÍOS HASTA EL MAR 15\/12/.test(n.textContent)) {
      n.textContent = n.textContent.replace(/ENVÍOS HASTA EL MAR 15\/12\s*·\s*/, ""); hecho = true;
    }
    return hecho;
  }

  var css =
    ".hbn-ude-on>*:not(#hbn-ude){display:none!important}" +
    "#hbn-ude{display:grid;width:100%}" +
    "#hbn-ude a{grid-area:1/1;align-self:center;text-align:center;color:inherit;text-decoration:none;transition:opacity .4s ease}" +
    "#hbn-ude a.no{opacity:0;pointer-events:none;visibility:hidden}" +
    "#hbn-ude a.fuera{display:none}" +
    "#hbn-ude b{font-weight:800}" +
    "#hbn-ude .r{white-space:nowrap;font-variant-numeric:tabular-nums}" +
    "#hbn-ude .r span{display:inline-block;background:#c41828;color:#fff;padding:0 5px;border-radius:3px;margin:0 1px;font-size:12px;line-height:16px;font-weight:800;letter-spacing:0;vertical-align:top}" +
    "#hbn-ude .r em{font-style:normal}" +
    "#hbn-ude .r i{font-style:normal;font-size:8px;line-height:1;margin-left:2px;vertical-align:1px}" +
    "@media(max-width:389px){#hbn-ude .r i{display:none}}" +
    "@media(min-width:768px){#hbn-ude .r span{font-size:14px;line-height:20px;padding:0 7px;vertical-align:middle}}" +
    /* ficha: sin el renglón "Sumá $X para las 6 cuotas" y con la fecha de Magic Night */
    "html.hbn-mn #hbn-c6{display:none!important}" +
    "html.hbn-mn6 .hbn-hx{font-size:0!important}" +
    "html.hbn-mn6 .hbn-hx:after{content:'Con Visa y Mastercard cr\\e9 dito \\b7  Magic Night, hasta las 9 h';font-size:12px}";

  function dos(n) { return (n < 10 ? "0" : "") + n; }
  var RELOJ = "<span class='r'><span><em></em><i>HS</i></span><span><em></em><i>MIN</i></span><span><em></em><i>SEG</i></span></span>";

  /* ---------- barra ---------- */
  var msg = null, caja = null, aM, aE;
  function armarBarra() {
    msg = document.querySelector(".section-adbar .adbar-message");
    if (!msg) return false;
    caja = document.createElement("span");
    caja.id = "hbn-ude";
    caja.innerHTML =
      "<a class='m' href='/sale/'>✨ <b>MAGIC NIGHT:</b> 6 CUOTAS SIN INTERÉS EN TODA LA WEB, SIN MÍNIMO " + RELOJ + "</a>" +
      "<a class='e' href='/regalos/'>🎄 <b>HOY ÚLTIMO DÍA</b> PARA COMPRAR CON ENVÍO A DOMICILIO ANTES DE NAVIDAD " + RELOJ + "</a>";
    aM = caja.querySelector(".m"); aE = caja.querySelector(".e");
    aM.title = "Con tarjetas de crédito Visa y Mastercard, hasta el miércoles 16/12 a las 9 h";
    msg.appendChild(caja);
    msg.classList.add("hbn-ude-on");
    return true;
  }
  function pintarReloj(a, fin, t) {
    var s = Math.max(0, Math.floor((fin - t) / 1000)), e = a.querySelectorAll("em");
    var v = [dos(Math.floor(s / 3600)), dos(Math.floor(s % 3600 / 60)), dos(s % 60)];
    for (var k = 0; k < 3; k++) if (e[k].textContent !== v[k]) e[k].textContent = v[k];
  }
  function clase(a, c, si) { if (a.classList.contains(c) !== si) a.classList.toggle(c, si); }
  function barra(t) {
    var hayM = t >= INICIO, hayE = t < ENVIOS;
    var toca = hayM && hayE ? (Math.floor((t - INICIO) / 6000) % 2 === 0 ? "m" : "e") : (hayM ? "m" : "e");
    clase(aM, "fuera", !hayM); clase(aE, "fuera", !hayE);
    clase(aM, "no", toca !== "m"); clase(aE, "no", toca !== "e");
    if (hayM) pintarReloj(aM, FIN, t);
    if (hayE) pintarReloj(aE, ENVIOS, t);
  }

  /* ---------- textos e imágenes mientras dura Magic Night ---------- */
  var deshacer = [], desde = Date.now();
  function texto(nodo, nuevo) {
    var viejo = nodo.textContent;
    if (viejo === nuevo) return;
    nodo.textContent = nuevo;
    deshacer.push(function () { if (nodo.textContent === nuevo) nodo.textContent = viejo; });
  }
  function nombres() {
    [].forEach.call(document.querySelectorAll("a[href*='/sale/'],h1,.breadcrumbs,.breadcrumb"), function (z) {
      if (z.closest("#hbn-ude")) return;
      /* el menú con fotos busca "XMAS SALE" para decorarlo: se le da tiempo */
      if (z.classList.contains("nav-list-link") && !z.querySelector(".hbn-md") && Date.now() - desde < 6000) return;
      var w = document.createTreeWalker(z, NodeFilter.SHOW_TEXT), n;
      while ((n = w.nextNode())) if (/XMAS SALE/.test(n.textContent)) texto(n, n.textContent.replace(/XMAS SALE/g, "MAGIC NIGHT"));
    });
  }
  function imagen(img, url, ancho) {
    if (img.__mn || (img.getAttribute("src") || "") === url) return;
    img.__mn = 1;
    var at = ["src", "srcset", "data-src", "data-srcset"], antes = at.map(function (a) { return img.getAttribute(a); });
    at.forEach(function (a, i) { if (antes[i] !== null) img.setAttribute(a, /srcset/.test(a) ? url + " " + ancho + "w" : url); });
    deshacer.push(function () { at.forEach(function (a, i) { if (antes[i] !== null) img.setAttribute(a, antes[i]); }); img.__mn = 0; });
  }
  function imagenes() {
    if (!IMG) return;
    [].forEach.call(document.querySelectorAll(".section-slider-home a[href*='/sale/'] img"), function (i) {
      var compu = +i.getAttribute("width") > 1000;
      imagen(i, IMG + (compu ? "magic-night-compu.webp" : "magic-night-celu.webp"), compu ? 1580 : 820);
    });
    [].forEach.call(document.querySelectorAll("a.textbanner-link[href*='/sale/'] img"), function (i) {
      if (i.getAttribute("width") === i.getAttribute("height")) imagen(i, IMG + "magic-night-pastilla.webp", 800);
    });
  }
  function beneficios() {
    [].forEach.call(document.querySelectorAll(".section-informative-banners .service-item"), function (s) {
      var h = s.querySelector("h3"), p = s.querySelector("p");
      if (h && p && /6 cuotas/i.test(h.textContent)) texto(p, "En toda la web, sin mínimo, hasta las 9 h");
    });
  }
  var puesto = false;
  function magic() {
    var H = document.documentElement;
    if (!puesto) {
      puesto = true;
      H.classList.add("hbn-mn");
      /* el carrito recuerda las cuotas 6 horas: que no muestre las 3 de antes */
      try { var g = JSON.parse(localStorage.getItem("hbn_cuotas_n") || "null"); if (g && g.n < 6) localStorage.removeItem("hbn_cuotas_n"); } catch (e) {}
    }
    nombres(); imagenes(); beneficios();
    var k = document.querySelector("#hbn-px .hbn-hk");
    clase(H, "hbn-mn6", !!(k && /^6 /.test(k.textContent.trim())));
  }
  function terminar() {
    clearInterval(reloj);
    document.documentElement.classList.remove("hbn-mn", "hbn-mn6");
    deshacer.reverse().forEach(function (f) { try { f(); } catch (e) {} });
    if (msg) msg.classList.remove("hbn-ude-on");
    if (caja) caja.remove();
    sinEnvios();
  }

  /* ---------- reloj ---------- */
  var vuelta = 0, reloj;
  function tic() {
    var t = ahora();
    if (t >= FIN) return terminar();
    vuelta++;
    if (!caja && vuelta < 60) armarBarra();
    if (caja && vuelta % 2 === 1) barra(t);
    /* seguido al cargar; después cada 2 s, por lo que el tema dibuja más tarde */
    if (enMagic() && (vuelta < 24 || vuelta % 4 === 0)) { try { magic(); } catch (e) {} }
  }
  function arrancar() {
    if (ahora() >= FIN) {
      var i = 0, z = setInterval(function () { if (sinEnvios() || ++i > 40) clearInterval(z); }, 250);
      return;
    }
    var st = document.createElement("style");
    st.id = "hbn-ude-css"; st.textContent = css; document.head.appendChild(st);
    tic();
    reloj = setInterval(tic, 500);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", arrancar);
  else arrancar();
})();
