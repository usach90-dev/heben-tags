/* heben.com.ar · cambiar-talle-carrito · documentación en la copia local del tag */
(function () {
  if (window.__HBN_CAMBIARTALLE__) return;
  window.__HBN_CAMBIARTALLE__ = 1.1;

  var ES_TALLE = /^\d{2}(\/\d{2})?$/;
  var FRESCO = 3 * 60 * 1000;

  var raiz = document.getElementById("modal-cart");
  if (!raiz || !window.MutationObserver || !window.fetch) return;

  function evento(nombre, datos) {
    try { (function () { window.dataLayerTN.push(arguments); })("event", nombre, datos || {}); } catch (e) {}
  }
  function el(tag, cls, txt) { var x = document.createElement(tag); if (cls) x.className = cls; if (txt != null) x.textContent = txt; return x; }

  var s = document.createElement("style");
  s.textContent =
    /* v1.1 (27-dic-2026): talle destacado. El texto del tema "(CUERO, VACA NEGRO, 38)"
       se esconde (no se borra: de ahí se lee el talle) y se dibuja color · material
       en gris y "Talle 38" en una pastilla negra. */
    ".hbn-ct-h{display:none!important}" +
    ".hbn-ct-c{display:block;margin-top:2px;font-size:12px;line-height:1.3;color:#666;text-transform:none;letter-spacing:0}" +
    ".hbn-ct-g{display:inline-block;margin:6px 8px 0 0;padding:5px 12px;border-radius:100px;background:#1a1a1a;color:#fff;font-size:13px;font-weight:700;letter-spacing:.02em;line-height:1;white-space:nowrap}" +
    ".hbn-ct-g+.hbn-ct-a{margin-left:0}" +
    ".hbn-ct-a{display:inline-block;margin-left:6px;font-size:12px;font-weight:700;color:#1a1a1a!important;text-decoration:underline!important;cursor:pointer;white-space:nowrap}" +
    ".hbn-ct-p{margin:8px 0 2px;padding:9px 8px;background:#f6f6f6;border:1px solid #e3e3e3;border-radius:10px;text-align:left}" +
    ".hbn-ct-p p{margin:0 2px 7px;font-size:12px;line-height:1.3;color:#444}" +
    ".hbn-ct-ts{display:flex;flex-wrap:wrap;gap:6px}" +
    ".hbn-ct-t{min-width:40px;height:36px;padding:0 8px;border:1px solid #c8c8c8;border-radius:100px;background:#fff;color:#1a1a1a;font-size:12.5px;font-weight:600;line-height:1;cursor:pointer;-webkit-appearance:none;appearance:none}" +
    ".hbn-ct-t.act{background:#1a1a1a;color:#fff;border-color:#1a1a1a;cursor:default}" +
    ".hbn-ct-t.no{color:#b5b5b5;border-style:dashed;text-decoration:line-through;background:#fafafa;cursor:default}" +
    ".hbn-ct-p.oc .hbn-ct-t{opacity:.45;pointer-events:none}" +
    ".hbn-ct-m{margin:8px 0 2px;padding:8px 10px;border-radius:8px;font-size:12.5px;line-height:1.3;text-align:left;border:1px solid #cfe3d3;background:#f1f8f2;color:#1a1a1a}" +
    ".hbn-ct-m.mal{border-color:#ecd2d2;background:#fbf1f1}";
  document.head.appendChild(s);

  var cache = {};        /* url de ficha -> {t, v:[{id, o:[..], stock, ok, vis}]} */
  var pidiendo = false;
  var abierto = null;    /* id de variante cuyo panel está abierto */
  var ocupado = false;   /* hay un cambio en curso */
  var aviso = null;      /* {vid, txt, mal, hasta} */

  function abiertoElCarrito() { return raiz.classList.contains("modal-show"); }   /* cerrado: display none, sin esa clase */

  function datosFila(f) {
    var a = f.querySelector('a[href*="/productos/"]');
    var sm = f.querySelector('[data-component="name.short-variant-name"]');
    if (!a || !sm) return null;
    var href = a.getAttribute("href") || "";
    var m = /[?&]variant=(\d+)/.exec(href);
    var mm = /\(([^()]*)\)/.exec(String(sm.textContent || ""));
    var t = mm ? mm[1].split(",").pop().replace(/\s+/g, "") : "";
    if (!m || !ES_TALLE.test(t)) return null;
    var inp = f.querySelector("input.js-cart-quantity-input");
    var q = parseInt(inp && inp.value, 10);
    var resto = mm[1].split(",").slice(0, -1).map(function (x) {
      return x.replace(/\s+/g, " ").trim().toLowerCase().replace(/(^|\s)([a-z\u00e0-\u00ff])/g, function (z, a, b) { return a + b.toUpperCase(); });
    }).filter(Boolean).reverse().join(" \u00b7 ");
    return {
      fila: f, sm: sm, vid: m[1], talle: t, resto: resto,
      url: href.split("?")[0].split("#")[0],
      item: f.getAttribute("data-item-id"),
      pid: String(f.getAttribute("data-store") || "").replace(/\D/g, ""),
      cant: q > 0 ? q : 1
    };
  }
  function filas() {
    var out = [];
    var fs = raiz.querySelectorAll(".js-cart-item");
    for (var i = 0; i < fs.length; i++) { var d = datosFila(fs[i]); if (d) out.push(d); }
    return out;
  }

  /* variantes hermanas (todo igual menos el talle), ordenadas por talle */
  function hermanas(d) {
    var c = cache[d.url];
    if (!c) return null;
    var yo = null, i;
    for (i = 0; i < c.v.length; i++) if (String(c.v[i].id) === d.vid) yo = c.v[i];
    if (!yo) return [];
    var idx = -1;
    for (i = 0; i < yo.o.length; i++) if (yo.o[i] && ES_TALLE.test(String(yo.o[i]).replace(/\s+/g, ""))) idx = i;
    if (idx < 0) return [];
    var out = c.v.filter(function (v) {
      if (!v.vis) return false;
      for (var k = 0; k < 3; k++) if (k !== idx && String(v.o[k] || "") !== String(yo.o[k] || "")) return false;
      return !!v.o[idx];
    }).map(function (v) {
      return { id: String(v.id), t: String(v.o[idx]).replace(/\s+/g, ""), ok: v.ok, stock: v.stock, act: String(v.id) === d.vid };
    });
    out.sort(function (x, y) { return parseInt(x.t, 10) - parseInt(y.t, 10) || 0; });
    return out;
  }
  function hayOtro(d) {
    var h = hermanas(d);
    return !!h && h.some(function (v) { return !v.act && v.ok; });
  }

  /* lee las fichas que falten, de a una y sólo con el carrito abierto */
  function pedir() {
    if (pidiendo || !abiertoElCarrito()) return;
    var ahora = Date.now();
    var f = filas().filter(function (d) { var c = cache[d.url]; return !c || (ahora - c.t > FRESCO && !c.fallo) || (c.fallo && ahora - c.t > 60000); })[0];
    if (!f) return;
    pidiendo = true;
    var ctl = window.AbortController ? new AbortController() : null;
    var corte = setTimeout(function () { if (ctl) ctl.abort(); }, 7000);
    fetch(f.url, ctl ? { credentials: "same-origin", signal: ctl.signal } : { credentials: "same-origin" })
      .then(function (r) { if (!r.ok) throw 0; return r.text(); })
      .then(function (h) {
        var i = h.indexOf("LS.variants = [");
        if (i < 0) throw 0;
        var t = h.slice(i + 14, h.indexOf("\n", i)).replace(/;\s*$/, "");
        var vs = JSON.parse(t).map(function (v) {
          var vis = v.is_visible !== false;
          var hay = v.stock === null || v.stock === undefined || Number(v.stock) > 0;
          return { id: v.id, o: [v.option0, v.option1, v.option2], stock: (v.stock === null || v.stock === undefined) ? null : Number(v.stock), ok: !!v.available && vis && hay, vis: vis };
        });
        cache[f.url] = { t: Date.now(), v: vs };
      })
      .catch(function () { cache[f.url] = { t: Date.now(), v: [], fallo: 1 }; })
      .then(function () { clearTimeout(corte); pidiendo = false; luego(); });
  }

  function panel(d) {
    var p = el("div", "hbn-ct-p" + (ocupado ? " oc" : ""));
    p.setAttribute("data-vid", d.vid);
    p.appendChild(el("p", null, ocupado ? "Cambiando el talle…" : "Elegí el talle que querés:"));
    var ts = el("div", "hbn-ct-ts");
    hermanas(d).forEach(function (v) {
      var b = el("button", "hbn-ct-t" + (v.act ? " act" : v.ok ? "" : " no"), v.t);
      b.type = "button";
      if (v.act) b.setAttribute("aria-pressed", "true");
      else if (!v.ok) { b.disabled = true; b.title = "Agotado"; }
      else b.addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); cambiar(d, v); });
      ts.appendChild(b);
    });
    p.appendChild(ts);
    return p;
  }

  function pintar() {
    if (aviso && Date.now() > aviso.hasta) aviso = null;
    filas().forEach(function (d) {
      var caja = d.sm.parentNode;
      var a = caja.querySelector(".hbn-ct-a"), p = caja.querySelector(".hbn-ct-p"), m = caja.querySelector(".hbn-ct-m");
      /* talle destacado: sólo se toca el DOM si falta o cambió (pintar corre en cada mutación) */
      var c = caja.querySelector(".hbn-ct-c"), g = caja.querySelector(".hbn-ct-g");
      if (!d.sm.classList.contains("hbn-ct-h")) d.sm.classList.add("hbn-ct-h");
      if (d.resto) {
        if (!c) { c = el("span", "hbn-ct-c", d.resto); caja.insertBefore(c, d.sm.nextSibling); }
        else if (c.textContent !== d.resto) c.textContent = d.resto;
      } else if (c) { c.parentNode.removeChild(c); c = null; }
      var gt = "Talle " + d.talle;
      if (!g) { g = el("span", "hbn-ct-g", gt); caja.insertBefore(g, (c || d.sm).nextSibling); }
      else if (g.textContent !== gt) g.textContent = gt;
      if (a && g.nextSibling !== a) caja.insertBefore(a, g.nextSibling);   /* el link va al lado de la pastilla */
      var mostrar = hayOtro(d);
      if (mostrar && !a) {
        a = el("a", "hbn-ct-a", "Cambiar talle"); a.href = "#"; a.setAttribute("role", "button");
        a.addEventListener("click", function (e) {
          e.preventDefault(); e.stopPropagation();
          if (ocupado) return;
          var dd = datosFila(d.fila); if (!dd) return;
          if (abierto === dd.vid) abierto = null;
          else { abierto = dd.vid; aviso = null; evento("hbn_cambiar_talle_abrir", { talle: dd.talle }); }
          pintar();
        });
        caja.insertBefore(a, g.nextSibling);
      } else if (!mostrar && a) { a.parentNode.removeChild(a); a = null; }

      var quiere = mostrar && abierto === d.vid;
      if (p && (!quiere || p.getAttribute("data-vid") !== d.vid || p.classList.contains("oc") !== ocupado)) { p.parentNode.removeChild(p); p = null; }
      if (quiere && !p) { caja.insertBefore(panel(d), a.nextSibling); }

      var toca = aviso && aviso.vid === d.vid;
      if (m && (!toca || m.textContent !== aviso.txt)) { m.parentNode.removeChild(m); m = null; }
      if (toca && !m) {
        m = el("div", "hbn-ct-m" + (aviso.mal ? " mal" : ""), aviso.txt);
        var ref = caja.querySelector(".hbn-ct-p") || a || d.sm;
        caja.insertBefore(m, ref.nextSibling);
      }
    });
  }

  function avisar(vid, txt, mal, ms) {
    aviso = { vid: vid, txt: txt, mal: !!mal, hasta: Date.now() + (ms || 5000) };
    setTimeout(luego, (ms || 5000) + 100);
  }

  /* cantidad de una variante que ya está en el carrito */
  function enCarrito(vid) {
    var n = 0;
    filas().forEach(function (d) { if (d.vid === vid) n += d.cant; });
    return n;
  }
  function filaDeItem(item) { return raiz.querySelector('.js-cart-item[data-item-id="' + item + '"]'); }

  /* saca el renglón viejo; el carrito puede estar bloqueado un instante
     después de agregar, así que se reintenta */
  function quitar(item, hecho) {
    var n = 0;
    (function intento() {
      if (!filaDeItem(item)) return hecho(true);
      if (n >= 6) return hecho(false);
      n++;
      try { window.LS.removeItem(Number(item), true); } catch (e) {}
      setTimeout(intento, 1500);
    })();
  }

  function cambiar(d, v) {
    if (ocupado) return;
    d = datosFila(d.fila) || d;                         /* cantidad al día */
    if (!window.LS || !LS.addToCartEnhanced || !LS.removeItem || !window.jQueryNuvem || !d.pid || !d.item) { location.href = d.url; return; }
    if (v.stock !== null && v.stock - enCarrito(v.id) < d.cant) {
      evento("hbn_cambiar_talle_error", { motivo: "stock", de: d.talle, a: v.t });
      var q = Math.max(0, v.stock - enCarrito(v.id));
      avisar(d.vid, q === 0 ? "No queda stock del talle " + v.t + ". No cambiamos nada." : "Del talle " + v.t + " " + (q === 1 ? "queda 1 solo par" : "quedan " + q + " pares") + " y tenés " + d.cant + ". No cambiamos nada.", true, 7000);
      pintar();
      return;
    }
    ocupado = true; aviso = null; pintar();
    var f = el("form"); f.method = "post"; f.action = "/comprar/"; f.style.display = "none";
    f.innerHTML = '<input name="add_to_cart" value="' + d.pid + '"><input name="variant_id" value="' + v.id + '"><input name="quantity" value="' + d.cant + '"><button type="button" class="js-addtocart"></button>';
    document.body.appendChild(f);                        /* fuera del modal, a propósito */
    var cerrado = false;
    var fin = function () { if (f.parentNode) f.parentNode.removeChild(f); };
    var listo = function () {
      if (cerrado) return; cerrado = true;
      setTimeout(function () {
        fin();
        quitar(d.item, function (ok) {
          ocupado = false; abierto = null;
          if (ok) { evento("hbn_cambiar_talle_ok", { de: d.talle, a: v.t, cantidad: d.cant }); avisar(v.id, "\u2713 Listo, te lo cambiamos al talle " + v.t, false, 5000); }
          else { evento("hbn_cambiar_talle_error", { motivo: "quitar", de: d.talle, a: v.t }); avisar(d.vid, "Agregamos el talle " + v.t + ". Sacá el " + d.talle + " con el tacho.", true, 9000); }
          pintar();
        });
      }, 400);
    };
    var error = function () {
      if (cerrado) return; cerrado = true;
      fin(); ocupado = false;
      evento("hbn_cambiar_talle_error", { motivo: "agregar", de: d.talle, a: v.t });
      avisar(d.vid, "No pudimos cambiar el talle. Tu carrito quedó como estaba.", true, 7000);
      pintar();
    };
    try { LS.addToCartEnhanced(jQueryNuvem(f), "Agregado", "Agregando…", "No tenemos más stock de este producto.", false, listo, error); }
    catch (e) { error(); }
    /* si el tema nunca contesta, no dejar el panel trabado */
    setTimeout(function () { if (!cerrado) error(); }, 15000);
  }

  var pend = null;
  function luego() { if (pend) return; pend = setTimeout(function () { pend = null; try { pintar(); pedir(); } catch (e) {} }, 200); }

  luego();
  new MutationObserver(luego).observe(raiz, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "style"] });
})();
