/* heben.com.ar · talles arriba de la categoría · documentación en la copia local del tag */
(function () {
  if (window.__HBN_TALLES_ARRIBA__) return;
  window.__HBN_TALLES_ARRIBA__ = true;
  if (!document.body || document.body.className.indexOf("template-category") === -1) return;

  var ID = "hbn-ta";

  function evento(nombre, datos) {
    try { (function () { window.dataLayerTN.push(arguments); })("event", nombre, datos || {}); } catch (e) {}
  }

  /* talles sueltos que ofrece el filtro de esta categoría */
  function tallesDelFiltro() {
    var els = document.querySelectorAll('[data-filter-name="Talle"]');
    var hay = {};
    for (var i = 0; i < els.length; i++) {
      var v = String(els[i].getAttribute("data-filter-value") || "");
      var partes = v.split("/");
      for (var j = 0; j < partes.length; j++) {
        var p = partes[j].replace(/\s/g, "");
        if (/^\d{2}$/.test(p)) {
          var n = parseInt(p, 10);
          if (n >= 33 && n <= 45) hay[n] = 1;
        }
      }
    }
    var lista = [];
    for (var k in hay) if (hay.hasOwnProperty(k)) lista.push(parseInt(k, 10));
    lista.sort(function (a, b) { return a - b; });
    return lista;
  }

  /* dirección de la categoría sin /page/N/ */
  function base() {
    return location.pathname.replace(/page\/\d+\/?$/, "");
  }

  /* otros parámetros de la dirección (sin Talle) */
  function otros() {
    var q = location.search.replace(/^\?/, "");
    if (!q) return [];
    var ps = q.split("&"), out = [];
    for (var i = 0; i < ps.length; i++) {
      if (ps[i] && !/^Talle=/i.test(ps[i])) out.push(ps[i]);
    }
    return out;
  }

  /* talles sueltos activos en la dirección (38|37%2F38 → 38) */
  function activos() {
    var m = location.search.match(/[?&]Talle=([^&]*)/i);
    var a = {};
    if (!m) return a;
    var v = m[1];
    try { v = decodeURIComponent(v); } catch (e) {}
    var ts = v.split("|");
    for (var i = 0; i < ts.length; i++) if (/^\d{2}$/.test(ts[i])) a[ts[i]] = 1;
    return a;
  }

  /* talles dobles del filtro que contienen a este (38 -> 37/38): sin sumarlos,
     el filtro de la tienda deja afuera los modelos que vienen en talle doble */
  function doblesDe(talle) {
    var els = document.querySelectorAll('[data-filter-name="Talle"]'), out = [];
    for (var i = 0; i < els.length; i++) {
      var v = String(els[i].getAttribute("data-filter-value") || "").replace(/\s/g, "");
      if (/^\d{2}\/\d{2}$/.test(v) && v.split("/").indexOf(String(talle)) > -1 && out.indexOf(v) < 0) out.push(v);
    }
    return out;
  }

  function direccion(talle) {
    var ps = otros();
    if (talle) {
      var ts = [String(talle)].concat(doblesDe(talle));
      for (var i = 0; i < ts.length; i++) ts[i] = encodeURIComponent(ts[i]);
      ps.push("Talle=" + ts.join("|"));
    }
    return base() + (ps.length ? "?" + ps.join("&") : "");
  }

  function armar(talles) {
    var act = activos();
    var d = document.createElement("div");
    d.id = ID;
    d.setAttribute("style", "margin:0 0 14px;padding:0 15px;font-family:inherit");
    var l = document.createElement("div");
    l.textContent = "Encontrá tu talle";
    l.setAttribute("style",
      "font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#666;margin:0 0 8px");
    d.appendChild(l);
    var r = document.createElement("div");
    r.setAttribute("style", "display:flex;gap:6px;" + (talles.length > 7 ? "overflow-x:auto;" : ""));
    for (var i = 0; i < talles.length; i++) {
      (function (t) {
        var on = !!act[String(t)];
        var a = document.createElement("a");
        a.href = direccion(on ? null : t);
        a.textContent = String(t);
        a.setAttribute("aria-label", on ? "Sacar el filtro de talle " + t : "Ver sólo talle " + t);
        a.setAttribute("style",
          (talles.length > 7 ? "flex:0 0 44px;" : "flex:1 1 0;max-width:56px;") +
          "text-align:center;padding:10px 0;border:1.5px solid " + (on ? "#1a1a1a" : "#c8c8c8") +
          ";border-radius:100px;background:" + (on ? "#1a1a1a" : "#fff") + ";color:" + (on ? "#fff" : "#111") +
          ";font-size:14px;font-weight:600;text-decoration:none;line-height:1");
        a.addEventListener("click", function () {
          evento("hbn_talle_arriba_click", { talle: String(t), categoria: base(), accion: on ? "sacar" : "poner" });
        });
        r.appendChild(a);
      })(talles[i]);
    }
    d.appendChild(r);
    return d;
  }

  /* arriba de Trending si existe; si no, arriba de la grilla */
  function colocar(fila) {
    var tabla = document.querySelector(".template-category .js-product-table");
    if (!tabla) return false;
    var tr = document.getElementById("hbn-trending");
    var ancla = (tr && tr.parentNode === tabla.parentNode) ? tr : tabla;
    /* si hay algo entre medio que también es hermano y va antes (Trending
       llega tarde), el ancla es el primero de los dos */
    if (fila.nextSibling !== ancla || fila.parentNode !== ancla.parentNode) {
      ancla.parentNode.insertBefore(fila, ancla);
    }
    return true;
  }

  /* con un talle ya filtrado la fila "Todo esto hay en talle NN" ocupa este lugar */
  if (/[?&]Talle=/i.test(location.search)) return;

  /* una sola fila de talles arriba: la de talle-categoria ("¿Te mostramos lo que hay en
     tu talle?", desde la página 2) quedaba duplicada debajo de esta. Se esconde sólo la de
     arriba y sólo sin talle elegido; la del final de la página 1 sigue igual. */
  try {
    var st = document.createElement("style");
    st.textContent = "html:not(.hbn-tc-on) .hbn-tc:not(.hbn-tc-fin){display:none!important}";
    (document.head || document.documentElement).appendChild(st);
  } catch (e) {}

  var fila = null, vueltas = 0;
  function paso() {
    if (!fila) {
      var ts = tallesDelFiltro();
      if (ts.length >= 2) fila = armar(ts);
    }
    if (fila) colocar(fila);
    /* el filtro y Trending pueden llegar tarde: se repasa unos segundos */
    if (++vueltas < 30) setTimeout(paso, 400);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", paso);
  else paso();
})();
