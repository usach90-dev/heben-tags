/* heben.com.ar · una sola barra de objetivos en el carrito: 6 cuotas, envío gratis y regalo */
(function () {
  "use strict";
  if (window.__HBN_METAS__) return;
  window.__HBN_METAS__ = 1;

  /* ---- lo único que hay que tocar ---- */
  var CUOTAS_FIN = "2026-12-24T23:59:59-03:00";   /* pasada esta fecha la meta de cuotas desaparece */
  var CUOTAS_MINIMO = 100000;                     /* pesos */
  var REGALO_MINIMO = 200000;                     /* pesos; sólo si el tema no dice cuánto falta */
  /* El mínimo del envío gratis y el avance del regalo los da Tienda Nube (barras nativas, escondidas). */

  var ON = "hbn-bm-on", ID = "hbn-metas";
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }

  var oculto = "position:absolute!important;width:1px!important;height:1px!important;margin:0!important;padding:0!important;overflow:hidden!important;opacity:0!important;pointer-events:none!important";
  var css =
    "." + ON + " .js-ship-free-rest,." + ON + " .js-gift-promotion-progress{" + oculto + "}" +
    "." + ON + " #hbn-eg2 .hbn-eg-6,." + ON + " #hbn-eg2 .hbn-eg-s{display:none!important}" +
    "." + ON + " #hbn-eg2{margin-top:0!important}" +
    "." + ON + " #hbn-eg2 .hbn-eg-t{margin-bottom:9px!important}" +
    "#" + ID + "{margin:14px 0 20px;color:#1a1a1a}" +
    "#" + ID + " .bm-t{margin:0 0 20px;padding:0;font-size:14px;line-height:19px;min-height:19px}" +
    "#" + ID + " .bm-t b{font-weight:700}" +
    "#" + ID + " .bm-b{position:relative;height:4px;margin:0 28px 48px 2px;border-radius:3px;background:#e4e4e4}" +
    "#" + ID + " .bm-a{height:100%;border-radius:3px;background:#1a1a1a;transition:width .6s ease}" +
    "#" + ID + " .bm-m{position:absolute;top:-12px;width:64px;margin-left:-32px;text-align:center}" +
    "#" + ID + " .bm-c{display:block;box-sizing:border-box;width:28px;height:28px;margin:0 auto 5px;padding:5px;border:1.5px solid #cfcfcf;border-radius:50%;background:#fff;transition:background .3s ease .3s,border-color .3s ease .3s}" +
    "#" + ID + " svg{display:block;width:15px;height:15px;fill:none;stroke:#777;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}" +
    "#" + ID + " .bm-l{display:block;font-size:10.5px;line-height:1.2;color:#6b6b6b}" +
    "#" + ID + " .bm-ok .bm-c{background:#1a1a1a;border-color:#1a1a1a}" +
    "#" + ID + " .bm-ok svg{stroke:#fff;stroke-width:2.4}" +
    "#" + ID + " .bm-ok .bm-l{color:#1a1a1a;font-weight:600}";

  var DIBUJO = {
    ok: '<path d="M5 12.5l4.5 4.5L19 7.500"/>',
    cuotas: '<path d="M2 5h20v14H2zM2 10h20"/>',
    envio: '<path d="M2 6h12v10H2zM14 9h4l4 4v3h-8z"/><circle cx="6.5" cy="17.500" r="2"/><circle cx="17.500" cy="17.500" r="2"/>',
    regalo: '<path d="M3 9h18v4H3zM5 13h14v8H5zM12 9v12M12 9C9 9 7 7.500 7.500 5.500S11 4 12 9c1-5 4-5.500 4.500-3.500S15 9 12 9"/>'
  };

  /* ---------- datos (en centavos) ---------- */
  function num(sel, attr) { var e = $(sel), v = e ? parseFloat(e.getAttribute(attr)) : NaN; return isNaN(v) ? null : v; }
  function precio(t) {
    var m = String(t || "").replace(/[^\d,]/g, "").split(","), p = parseInt(m[0], 10);
    return isNaN(p) ? null : p * 100 + (m[1] ? parseInt((m[1] + "0").slice(0, 2), 10) || 0 : 0);
  }
  function plata(c) { return "$" + String(Math.ceil(c / 100)).replace(/\B(?=(\d{3})+(?!\d))/g, "."); }
  function neto() { var s = num(".js-cart-subtotal", "data-priceraw"); return s === null ? null : s - (num(".js-cart-discount", "data-priceraw") || 0); }
  /* las gift cards no se envían: no cuentan para el envío gratis */
  function noEnviable() {
    var t = 0, hay = false;
    $$(".js-cart-item").forEach(function (r) {
      if (!r.classList.contains("js-cart-item-non-shippable")) { hay = true; return; }
      var s = $(".js-cart-item-subtotal", r); t += (s && precio(s.textContent || s.getAttribute("data-component-value"))) || 0;
    });
    return hay ? t : 0;
  }

  var tnCuotas = null;      /* lo que dice Tienda Nube para este carrito tiene la última palabra */
  function metas() {
    var n = neto();
    if (n === null || n <= 0 || !$$(".js-cart-item").length) return null;
    var barra = $(".js-ship-free-rest"), cont = barra && barra.parentElement;
    var minEnvio = num(".js-ship-free-min", "data-pricemin");
    if (!barra || !minEnvio || minEnvio <= 0 || barra.style.display === "none" || getComputedStyle(cont).display === "none") return null;
    var l = [], g = $(".js-gift-promotion-progress");

    if (Date.now() < new Date(CUOTAS_FIN).getTime()) {
      var mc = CUOTAS_MINIMO * 100;
      if (tnCuotas === null || (n >= mc) === (tnCuotas >= 6))
        l.push({ k: "cuotas", min: mc, va: n, falta: mc - n, l: "6 cuotas<br>sin interés", y: "tenés <b>6 cuotas sin interés</b>", s: "<b>6 cuotas sin interés</b>" });
    }
    var ne = Math.max(0, n - noEnviable());
    l.push({ k: "envio", min: minEnvio, va: ne, falta: minEnvio - ne, l: "Envío<br>gratis", y: "tenés <b>envío gratis</b>", s: "<b>Envío gratis</b>" });

    if (g && g.style.display !== "none" && g.getAttribute("data-state")) {
      var ganado = +g.getAttribute("data-reached-tier-count") > 0, pc = parseFloat(g.getAttribute("data-progress-percentage"));
      var a = $(".js-gift-promotion-progress-amount", g), f = a ? precio(a.textContent) : null;
      if (!ganado && (f === null || isNaN(pc))) return null;         /* no sé cuánto falta: que hablen las barras del tema */
      var mr = ganado ? REGALO_MINIMO * 100 : n + f;
      var frase = $(".js-gift-progress-title-replacement-no-gifts", g), q = frase ? frase.textContent.split("de regalo ")[1] : "";
      q = (q || "un regalo").replace(/[<>&]/g, "").trim();
      l.push({ k: "regalo", min: mr, va: n, falta: ganado ? 0 : f, q: q, l: (/perfume/i.test(q) ? "Perfume" : "Regalo") + "<br>" + (/perfume/i.test(q) ? "de regalo" : "gratis"), y: "llevate <b>" + q + "</b> de regalo", s: "<b>" + q.charAt(0).toUpperCase() + q.slice(1) + "</b> de regalo" });
    }
    l.sort(function (x, y) { return x.min - y.min; });
    return l;
  }

  /* ---------- dibujo ---------- */
  var clave = "";
  function frase(l) {
    var prox = null, regalo = null;
    l.forEach(function (m) { if (m.falta > 0 && (!prox || m.falta < prox.falta)) prox = m; if (m.k === "regalo") regalo = m; });
    if (!prox) return regalo ? "<b>¡Conseguiste todo!</b> Te llevás " + regalo.q : "<b>¡Genial!</b> Tenés envío gratis";
    if (prox.va < prox.min / 2) return prox.s + " desde " + plata(prox.min);   /* lejos: no se le pide una suma grande */
    return "Sumá <b>" + plata(prox.falta) + "</b> y " + prox.y;
  }
  function apagar() { document.documentElement.classList.remove(ON); var e = document.getElementById(ID); if (e) e.style.display = "none"; }
  function dibujar() {
    var l; try { l = metas(); } catch (e) { l = null; }
    if (!l || !l.length) return apagar();
    var barra = $(".js-ship-free-rest"), box = document.getElementById(ID);
    if (!box) {
      var st = document.createElement("style"); st.id = ID + "-css"; st.textContent = css; document.head.appendChild(st);
      box = document.createElement("div"); box.id = ID; clave = "";
    }
    if (box.nextElementSibling !== barra) barra.parentNode.insertBefore(box, barra);
    box.style.display = "";
    document.documentElement.classList.add(ON);

    var tope = l[l.length - 1].min, forma = l.map(function (m) { return m.k + m.min; }).join("|");
    if (forma !== clave) {
      clave = forma;
      box.innerHTML = '<p class="bm-t" aria-live="polite"></p><div class="bm-b"><div class="bm-a" style="width:0"></div>' + l.map(function (m) {
        return '<div class="bm-m" data-k="' + m.k + '" style="left:' + (m.min / tope * 100) + '%"><span class="bm-c"><svg viewBox="0 0 24 24" aria-hidden="true"></svg></span><span class="bm-l">' + m.l + "</span></div>";
      }).join("") + "</div>";
    }
    var t = $(".bm-t", box), h = frase(l);
    if (t.__h !== h) { t.__h = h; t.innerHTML = h; }
    /* la línea nunca pasa una meta que todavía no está, ni queda antes de una lograda */
    var w = l[l.length - 1].va / tope * 100;
    l.forEach(function (m) { var x = m.min / tope * 100; if (m.falta > 0) w = Math.min(w, x - 4); });
    l.forEach(function (m) { var x = m.min / tope * 100; if (m.falta <= 0) w = Math.max(w, x); });
    w = Math.max(0, Math.min(100, Math.round(w * 10) / 10)) + "%";
    var b = $(".bm-a", box); if (b.style.width !== w) b.style.width = w;
    l.forEach(function (m) {
      var e = $('[data-k="' + m.k + '"]', box), ok = m.falta <= 0, d = ok ? "ok" : m.k;
      if (e.__d === d) return;
      e.__d = d; e.classList.toggle("bm-ok", ok); $("svg", e).innerHTML = DIBUJO[d];
    });
  }

  /* ---------- cuándo ---------- */
  var t1, t2;
  function revisar() { clearTimeout(t1); clearTimeout(t2); t1 = setTimeout(dibujar, 30); t2 = setTimeout(dibujar, 500); }
  function mirar(sel, op) { var e = $(sel); if (e) new MutationObserver(revisar).observe(e, op); }
  function arrancar() {
    if (!window.MutationObserver || !$(".js-ship-free-rest")) return;
    mirar(".js-ajax-cart-list", { childList: true, subtree: true });
    mirar(".js-ship-free-rest", { attributes: true, subtree: true, characterData: true, childList: true });
    mirar(".js-gift-promotion-progress", { attributes: true, subtree: true, characterData: true, childList: true });
    mirar(".js-cart-subtotal", { attributes: true });
    mirar("#modal-cart", { attributes: true, attributeFilter: ["class"] });
    var n = 0, iv = setInterval(function () {
      if (window.LS && typeof LS.refreshTotals === "function" && !LS.refreshTotals.__hbnMetas) {
        var o = LS.refreshTotals, k;
        LS.refreshTotals = function (r) {
          var x = o.apply(this, arguments);
          try { var b = r && r.cart && r.cart.best_installments_data; if (b) tnCuotas = parseInt(b.max_installments_without_interest, 10) || 1; } catch (e) {}
          revisar(); return x;
        };
        for (k in o) if (Object.prototype.hasOwnProperty.call(o, k)) LS.refreshTotals[k] = o[k];   /* marcas de otros tags */
        LS.refreshTotals.__hbnMetas = 1; clearInterval(iv);
      } else if (++n > 40) clearInterval(iv);
    }, 250);
    revisar();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", arrancar);
  else arrancar();
})();
