/* heben.com.ar · foto en grilla · documentación en la copia local del tag */
(function () {
  if (window.__HBN_GRILLA_FOTO__) return;
  window.__HBN_GRILLA_FOTO__ = true;

  var IMG = "https://cdn.jsdelivr.net/gh/usach90-dev/heben-tags@b20d574df8526dd98c1dcc7cb5591827a74d72d7/grilla/";
  var FOTOS = [
    { pid: 374190674, nombre: "Nox Chocolate",     url: "/productos/nox-chocolate-fdvfr/",     img: "nox-chocolate.webp" },
    { pid: 371548210, nombre: "Quimera Chocolate", url: "/productos/quimera-chocolate-1r610/", img: "quimera-chocolate.webp" },
    { pid: 374210606, nombre: "Loto Natural",      url: "/productos/loto-natural-jppy0/",      img: "loto-natural.webp" },
    { pid: 371273834, nombre: "Ímpetu Natural",    url: "/productos/impetu-natural-fh3vf/",    img: "impetu-natural.webp" }
  ];
  var DESPUES_DE = 4;      // productos antes de la foto
  var MIN_TALLES = 2;      // talles con stock para que valga mostrarla
  var CACHE_MIN = 30;

  var m = location.pathname.match(/^\/sandalias\/(?:page\/(\d+)\/?)?$/);
  if (!m) return;
  if (window.innerWidth >= 768) return;
  var pagina = m[1] ? parseInt(m[1], 10) : 1;
  var foto = FOTOS[pagina - 1];
  if (!foto) return;

  function evento(nombre, datos) {
    try { (function () { window.dataLayerTN.push(arguments); })("event", nombre, datos || {}); } catch (e) {}
  }
  function plata(n) {
    return "$" + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  }

  function leerFicha() {
    var clave = "hbnGrillaFoto:" + foto.pid;
    try {
      var g = JSON.parse(sessionStorage.getItem(clave) || "null");
      if (g && Date.now() - g.t < CACHE_MIN * 60000) return Promise.resolve(g);
    } catch (e) {}
    return fetch(foto.url, { credentials: "same-origin" })
      .then(function (r) { if (!r.ok) throw 0; return r.text(); })
      .then(function (h) {
        var i = h.indexOf("LS.variants = [");
        if (i < 0) throw 0;
        var fin = h.indexOf("\n", i);
        var txt = h.slice(i + 14, fin).trim().replace(/;$/, "");
        var vs = JSON.parse(txt), talles = 0, precio = 0;
        for (var k = 0; k < vs.length; k++) {
          var v = vs[k];
          if (v.available && (v.stock === null || v.stock > 0)) {
            talles++;
            if (!precio) precio = (v.price_number_raw || 0) / 100;
          }
        }
        var d = { t: Date.now(), talles: talles, precio: precio };
        try { sessionStorage.setItem(clave, JSON.stringify(d)); } catch (e) {}
        return d;
      });
  }

  function estilos() {
    if (document.getElementById("hbn-gf-css")) return;
    var s = document.createElement("style");
    s.id = "hbn-gf-css";
    s.textContent =
      ".hbn-gf{margin:0 0 22px;padding-right:0!important}" +
      ".hbn-gf a{display:block;position:relative;overflow:hidden;background:#e9e4dc;padding-top:125%;text-decoration:none;color:#fff}" +
      ".hbn-gf img{position:absolute;left:0;top:0;width:100%;height:100%;object-fit:cover;display:block}" +
      ".hbn-gf-pie{position:absolute;left:0;right:0;bottom:0;display:flex;align-items:flex-end;justify-content:space-between;gap:10px;padding:44px 12px 12px;background:linear-gradient(rgba(0,0,0,0),rgba(0,0,0,.6))}" +
      ".hbn-gf-pie b{display:block;font-size:15px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;line-height:1.2}" +
      ".hbn-gf-pie span{display:block;font-size:13px;margin-top:2px}" +
      ".hbn-gf-pie i{font-style:normal;flex:0 0 auto;padding:7px 12px;border:1px solid #fff;border-radius:100px;font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;white-space:nowrap}";
    document.head.appendChild(s);
  }

  function insertar(d) {
    if (!d || d.talles < MIN_TALLES) return;
    var tabla = document.querySelector(".template-category .js-product-table");
    if (!tabla || tabla.querySelector(".hbn-gf")) return;
    var items = tabla.querySelectorAll(".js-item-product");
    if (items.length <= DESPUES_DE) return;
    estilos();
    var div = document.createElement("div");
    div.className = "col-12 hbn-gf";
    var a = document.createElement("a");
    a.href = foto.url;
    a.setAttribute("aria-label", "Ver " + foto.nombre);
    var img = document.createElement("img");
    img.src = IMG + foto.img;
    img.alt = foto.nombre + " puesta";
    img.loading = "lazy";
    img.width = 900; img.height = 1125;
    img.onerror = function () { div.parentNode && div.parentNode.removeChild(div); };
    var pie = document.createElement("div");
    pie.className = "hbn-gf-pie";
    var izq = document.createElement("div");
    var b = document.createElement("b"); b.textContent = foto.nombre;
    izq.appendChild(b);
    if (d.precio) { var sp = document.createElement("span"); sp.textContent = plata(d.precio); izq.appendChild(sp); }
    var bt = document.createElement("i"); bt.textContent = "Ver este modelo →";
    pie.appendChild(izq); pie.appendChild(bt);
    a.appendChild(img); a.appendChild(pie); div.appendChild(a);
    tabla.insertBefore(div, items[DESPUES_DE]);

    var datos = { modelo: foto.nombre, pagina: pagina };
    a.addEventListener("click", function () { evento("hbn_grilla_foto_click", datos); });
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (es) {
        if (es[0].isIntersecting) { evento("hbn_grilla_foto_ver", datos); io.disconnect(); }
      }, { threshold: 0.5 });
      io.observe(div);
    }
  }

  function arrancar() { leerFicha().then(insertar).catch(function () {}); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", arrancar);
  else arrancar();
})();
