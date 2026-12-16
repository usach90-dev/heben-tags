/* heben.com.ar · talle-categoria · v1 (16-dic-2026)
   1) Con un talle filtrado (?Talle=), esconde los modelos que lo tienen agotado: el filtro de
      Tienda Nube los muestra igual. El stock sale de data-variants, que ya viene en cada tarjeta.
   2) Fila de talles: al final de la página 1 (antes de "Ver más productos"), arriba de los
      productos desde la página 2, y arriba también cuando ya hay un talle elegido.
   Usa el filtro de la tienda (misma dirección) y suma el talle doble: 37 -> 37|37/38.
   No toca carrito ni ficha. Sin filtro de talle en la página (carteras, perfumes) no hace nada.
   GA4: hbn_talle_cat_ver {lugar} y hbn_talle_cat {talle, lugar, categoria}. */
(function () {
  "use strict";
  if (window.__HBN_TALLE_CAT__) return;
  window.__HBN_TALLE_CAT__ = 1;

  var SIMPLE = /^\d{2}$/, DOBLE = /^\d{2}\/\d{2}$/;
  function todos(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function ga(n, p) { try { if (window.dataLayerTN) (function () { window.dataLayerTN.push(arguments); })("event", n, p); } catch (e) {} }

  function tallesUrl() {
    var r = [];
    location.search.replace(/^\?/, "").split("&").forEach(function (p) {
      if (p.indexOf("Talle=") !== 0) return;
      p.slice(6).split(/\||%7C/i).forEach(function (t) { try { t = decodeURIComponent(t); } catch (e) {} if (t) r.push(t); });
    });
    return r;
  }
  var elegidos = tallesUrl();
  var simples = elegidos.filter(function (t) { return SIMPLE.test(t); });

  var css = "" +
    /* con talle elegido, los productos quedan arriba: Trending no está filtrado por talle */
    "html.hbn-tc-on #hbn-trending{display:none!important}" +
    ".hbn-tc{box-sizing:border-box;width:100%;max-width:560px;margin:0;padding:14px 15px 18px;color:#1a1a1a;text-align:left}" +
    ".hbn-tc-t{margin:0 0 10px;padding:0;font-size:14px;line-height:20px;font-weight:600;letter-spacing:0;text-transform:none}" +
    ".hbn-tc-x{margin:0 0 0 8px;padding:6px 0;border:0;background:none;color:#555;font:inherit;font-size:12px;font-weight:400;text-decoration:underline;cursor:pointer}" +
    ".hbn-tc-l{display:flex;flex-wrap:wrap;gap:6px}" +
    ".hbn-tc-b{box-sizing:border-box;flex:1 1 40px;max-width:76px;min-width:0;height:44px;margin:0;padding:0;border:1px solid #bdb7ae;border-radius:8px;background:#fff;color:#1a1a1a;font:inherit;font-size:14px;font-weight:500;line-height:1;text-align:center;letter-spacing:0;cursor:pointer;-webkit-appearance:none;appearance:none}" +
    ".hbn-tc-b[aria-pressed=true]{border-color:#1a1a1a;background:#1a1a1a;color:#fff;font-weight:700}" +
    ".hbn-tc-fin{margin:26px auto 0;padding-bottom:0}" +
    ".hbn-tc-fin .hbn-tc-t{text-align:center}.hbn-tc-fin .hbn-tc-l{justify-content:center}" +
    ".hbn-tc-no{display:none!important}" +
    ".hbn-tc-v{margin:0;padding:18px 15px 0;font-size:14px;line-height:20px;text-align:center;color:#555}";
  var st = el("style"); st.textContent = css; (document.head || document.documentElement).appendChild(st);
  if (simples.length) document.documentElement.classList.add("hbn-tc-on");

  function pagina() { var m = /\/page\/(\d+)/.exec(location.pathname); return m ? +m[1] : 1; }
  function categoria() { return location.pathname.replace(/\/page\/\d+/, "").replace(/^\/|\/$/g, ""); }
  function ir(talles) {
    var resto = location.search.replace(/^\?/, "").split("&").filter(function (p) { return p && p.indexOf("Talle=") !== 0 && !/^m?page=/.test(p); });
    if (talles.length) resto.push("Talle=" + talles.map(encodeURIComponent).join("|"));
    location.href = location.pathname.replace(/\/page\/\d+\/?/, "/") + (resto.length ? "?" + resto.join("&") : "");
  }

  function esconderAgotados(tabla) {
    var quedan = 0, total = 0;
    todos(".js-item-product", tabla).forEach(function (c) {
      total++;
      var cont = c.querySelector("[data-variants]"), vs;
      try { vs = JSON.parse(cont.getAttribute("data-variants")); } catch (e) { vs = null; }
      if (!vs || !vs.length) { quedan++; return; }      /* ante la duda, se muestra */
      var hay = vs.some(function (v) {
        if (!v.available || v.is_visible === false || !(v.stock === null || v.stock === undefined || Number(v.stock) > 0)) return false;
        return [v.option0, v.option1, v.option2].some(function (o) {
          o = String(o || "").trim();
          return elegidos.indexOf(o) > -1 || (DOBLE.test(o) && o.split("/").some(function (t) { return elegidos.indexOf(t) > -1; }));
        });
      });
      c.classList.toggle("hbn-tc-no", !hay);
      if (hay) quedan++;
    });
    return { quedan: quedan, total: total };
  }

  /* si en esta página hubo agotados, mirar las que siguen (3 como mucho): si ninguna
     tiene modelos de ese talle, se saca "Ver más productos", que llevaba a una página vacía */
  function mirarAdelante(tabla) {
    var sig = tabla.nextElementSibling;
    var act = pagina(), re = new RegExp("/page/" + (act + 1) + "(/|\\?|$)");
    var boton = sig && todos("a[href]", sig).filter(function (a) { return re.test(a.getAttribute("href")); })[0];
    if (!boton || !window.fetch) return;
    var base = location.pathname.replace(/\/page\/\d+\/?/, "/");
    (function ver(n) {
      fetch(base + "page/" + n + "/" + location.search, { credentials: "same-origin" }).then(function (x) { if (!x.ok) throw 0; return x.text(); }).then(function (h) {
        var d = new DOMParser().parseFromString(h, "text/html"), t = d.querySelector(".js-category-body .js-product-table, .js-product-table");
        if (!t) return;
        var q = esconderAgotados(t);
        if (q.quedan) return;                        /* hay: el botón queda */
        if (d.querySelector('a[href*="/page/' + (n + 1) + '"]')) { if (n - act < 3) ver(n + 1); return; }
        boton.style.setProperty("display", "none", "important");
        todos(".hbn-pag-num", sig).forEach(function (e) { e.style.display = "none"; });
      }).catch(function () {});
    })(act + 1);
  }

  function fila(lugar, lista, dobles) {
    var box = el("div", "hbn-tc" + (lugar === "final" ? " hbn-tc-fin" : ""));
    var t = el("p", "hbn-tc-t", simples.length ? "Todo esto hay en talle " + simples.join(" y ") : "¿Te mostramos lo que hay en tu talle?");
    if (simples.length) {
      var x = el("button", "hbn-tc-x", "Ver todos los talles"); x.type = "button";
      x.addEventListener("click", function () { ga("hbn_talle_cat", { talle: "todos", lugar: lugar, categoria: categoria() }); ir([]); });
      t.appendChild(x);
    }
    box.appendChild(t);
    var l = el("div", "hbn-tc-l"); l.setAttribute("role", "group"); l.setAttribute("aria-label", "Talles");
    lista.forEach(function (n) {
      var b = el("button", "hbn-tc-b", n); b.type = "button";
      var on = simples.indexOf(n) > -1;
      b.setAttribute("aria-pressed", on ? "true" : "false"); b.setAttribute("aria-label", "Talle " + n);
      b.addEventListener("click", function () {
        ga("hbn_talle_cat", { talle: n, lugar: lugar, categoria: categoria() });
        if (on) return ir([]);
        ir([n].concat(dobles.filter(function (d) { return d.split("/").indexOf(n) > -1; })));
      });
      l.appendChild(b);
    });
    box.appendChild(l);
    if (window.IntersectionObserver) {
      var io = new IntersectionObserver(function (e) {
        if (e[0].isIntersecting) { io.disconnect(); ga("hbn_talle_cat_ver", { lugar: lugar, categoria: categoria() }); }
      }, { threshold: 0.6 });
      io.observe(box);
    }
    return box;
  }

  function arrancar() {
    var tabla = document.querySelector(".js-category-body .js-product-table, .js-product-table");
    if (!tabla) return document.documentElement.classList.remove("hbn-tc-on");
    var vals = [];
    todos('.js-filter-checkbox[data-filter-name="Talle"]').forEach(function (o) {
      var v = o.getAttribute("data-filter-value"); if (vals.indexOf(v) < 0) vals.push(v);
    });
    var lista = vals.filter(function (v) { return SIMPLE.test(v); }).sort();
    var dobles = vals.filter(function (v) { return DOBLE.test(v); });

    if (elegidos.length) {
      var r = esconderAgotados(tabla);
      if (!r.quedan && r.total) tabla.parentNode.insertBefore(el("p", "hbn-tc-v", "No hay más modelos con stock en tu talle."), tabla);
      if (r.quedan < r.total) setTimeout(function () { mirarAdelante(tabla); }, 1200);
    }
    if (simples.length) {
      simples.forEach(function (s) { if (lista.indexOf(s) < 0) lista.push(s); });
      lista.sort();
      tabla.parentNode.insertBefore(fila("filtrado", lista, dobles), tabla.parentNode.querySelector(".hbn-tc-v") || tabla);
      /* la fila ya dice qué talle está elegido: el chip de la tienda se repite */
      todos('.chip.js-remove-filter[data-filter-name="Talle"]').forEach(function (c) { c.style.display = "none"; });
      var otros = todos(".chip.js-remove-filter").some(function (c) { return c.getAttribute("data-filter-name") !== "Talle"; });
      if (!otros) todos(".js-remove-all-filters").forEach(function (a) { if (!a.closest(".modal")) a.style.setProperty("display", "none", "important"); });
      return;
    }
    if (lista.length < 3) return;
    if (pagina() > 1) { tabla.parentNode.insertBefore(fila("arriba", lista, dobles), tabla); return; }
    var sig = tabla.nextElementSibling;
    if (sig && sig.querySelector('a[href*="/page/"]')) tabla.parentNode.insertBefore(fila("final", lista, dobles), sig);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", arrancar);
  else arrancar();
})();
