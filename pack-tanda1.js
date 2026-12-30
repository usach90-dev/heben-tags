/* heben.com.ar · pack tanda 1 (Destello + Kira + Trek) · documentación en la copia local del tag */
(function () {
  if (window.__HBN_PACK1__) return;
  window.__HBN_PACK1__ = 1;
  if (!window.fetch || !window.LS) return;

  var PACK = {
    371241994: { m: "Destello", c: "Negro", u: "/productos/destello-negro-negro-1iy9f/" },
    374153133: { m: "Destello", c: "Suela", u: "/productos/destello-suela-ukijm/" },
    387958347: { m: "Destello", c: "Chocolate", u: "/productos/destello-chocolate-ccmpp/" },
    376322899: { m: "Kira", c: "Negro", u: "/productos/kira-negro-c8n88/" },
    375221703: { m: "Kira", c: "Chocolate", u: "/productos/kira-chocolate-jn0hl/" },
    374298210: { m: "Kira", c: "Arena", u: "/productos/kira-arena-1wpma/" },
    374298250: { m: "Kira", c: "Oliva", u: "/productos/kira-oliva-pepsh/" },
    382485952: { m: "Trek", c: "Negro", u: "/productos/trek-negro-mbyci/" }
  };
  var MODELOS = ["Destello", "Kira", "Trek"];
  var DESC = { 1: 0, 2: 0.07, 3: 0.10 };
  var ES_TALLE = /^\d{2}(\/\d{2})?$/;
  var ORD = ["segundo", "tercer"];

  function evento(nombre, datos) {
    try { (function () { window.dataLayerTN.push(arguments); })("event", nombre, datos || {}); } catch (e) {}
  }
  function el(tag, cls, txt) { var x = document.createElement(tag); if (cls) x.className = cls; if (txt != null) x.textContent = txt; return x; }
  function plata(n) { return "$" + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, "."); }
  function talleDe(v) { var o = [v.option0, v.option1, v.option2]; for (var i = 0; i < 3; i++) if (o[i] && ES_TALLE.test(String(o[i]))) return String(o[i]); return ""; }
  function hay(v) { return v.available !== false && (v.stock === null || v.stock === undefined || v.stock > 0); }
  function contiene(doble, t) { return doble === t || doble.split("/").indexOf(t.split("/")[0]) > -1; }

  var css = document.createElement("style");
  css.textContent =
    ".hbn-pk{margin:4px 0 12px;text-align:left}" +
    ".hbn-pk-o{display:flex;align-items:center;gap:10px;width:100%;margin:0 0 7px;padding:11px 12px;border:1.5px solid #d9d9d9;border-radius:12px;background:#fff;color:#1a1a1a;cursor:pointer;text-align:left;-webkit-appearance:none;appearance:none;font-family:inherit}" +
    ".hbn-pk-o.act{border-color:#1a1a1a;background:#faf7f5}" +
    ".hbn-pk-r{flex:0 0 18px;width:18px;height:18px;border:1.5px solid #9a9a9a;border-radius:50%;box-sizing:border-box}" +
    ".hbn-pk-o.act .hbn-pk-r{border:5.5px solid #1a1a1a}" +
    ".hbn-pk-n{flex:1 1 auto;font-size:14px;font-weight:700;line-height:1.25}" +
    ".hbn-pk-n small{display:block;font-size:11.5px;font-weight:400;color:#555}" +
    ".hbn-pk-d{display:inline-block;margin-left:6px;padding:2px 7px;border-radius:100px;background:#c41828;color:#fff;font-size:11px;font-weight:700;vertical-align:1px}" +
    ".hbn-pk-p{flex:0 0 auto;text-align:right;font-size:15px;font-weight:700;line-height:1.2}" +
    ".hbn-pk-p small{display:block;font-size:11.5px;font-weight:600;color:#1c7a3e}" +
    ".hbn-pk-s{margin:0 0 8px;padding:11px 10px 10px;border:1px solid #e3e3e3;border-radius:12px;background:#f7f7f7}" +
    ".hbn-pk-s h4{margin:0 0 8px;font-size:13px;font-weight:700;letter-spacing:.02em;text-transform:uppercase;color:#1a1a1a}" +
    ".hbn-pk-ms,.hbn-pk-cs,.hbn-pk-ts{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 9px}" +
    ".hbn-pk-m,.hbn-pk-t{height:34px;padding:0 13px;border:1px solid #c8c8c8;border-radius:100px;background:#fff;color:#1a1a1a;font-size:12.5px;font-weight:600;line-height:1;cursor:pointer;-webkit-appearance:none;appearance:none;font-family:inherit}" +
    ".hbn-pk-t{min-width:42px;padding:0 9px}" +
    ".hbn-pk-m.act,.hbn-pk-t.act{background:#1a1a1a;color:#fff;border-color:#1a1a1a}" +
    ".hbn-pk-t.no{color:#b5b5b5;border-color:#e6e6e6;background:#f4f4f4;text-decoration:line-through;cursor:default}" +
    ".hbn-pk-c{width:64px;padding:0 0 4px;border:1.5px solid #dcdcdc;border-radius:10px;background:#fff;overflow:hidden;cursor:pointer;font-size:10.5px;font-weight:600;color:#1a1a1a;line-height:1.2;-webkit-appearance:none;appearance:none;font-family:inherit}" +
    ".hbn-pk-c img{display:block;width:100%;height:62px;object-fit:cover;margin:0 0 3px}" +
    ".hbn-pk-c.act{border-color:#1a1a1a}" +
    ".hbn-pk-x{margin:0;font-size:11.5px;line-height:1.35;color:#555}" +
    ".hbn-pk-l{margin:0 0 9px;font-size:11.5px;line-height:1.35;color:#555}" +
    ".hbn-pk-b{display:block;width:100%;min-height:48px;margin:0 0 8px;padding:12px 10px;border:0;border-radius:4px;background:#c41828;color:#fff;font-size:14px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;cursor:pointer;-webkit-appearance:none;appearance:none;font-family:inherit}" +
    ".hbn-pk-b[disabled]{opacity:.6;cursor:default}" +
    ".hbn-pk-e{margin:0 0 8px;padding:8px 10px;border-radius:8px;background:#fdecee;color:#8f1220;font-size:12.5px;line-height:1.35}" +
    "form.hbn-pk-multi input.js-addtocart.js-prod-submit-form{display:none!important}" +
    ".hbn-pk-cart{margin:0 0 10px;padding:9px 11px;border-radius:10px;background:#f1f7f2;border:1px solid #cfe3d4;color:#1a1a1a;font-size:12.5px;line-height:1.35;text-align:left}" +
    ".hbn-pk-cart b{color:#1c7a3e}" +
    ".hbn-pk-ex{text-transform:none}" +
    ".hbn-pk-pr{margin-top:4px}";
  document.head.appendChild(css);

  /* ---------- etiqueta de la promo por cantidad (la dibuja Tienda Nube) ----------
     Pedido del dueño (30-dic-2026): en vez de "Hasta 10% OFF comprando en cantidad",
     "Llevá más, pagá menos" y abajo "Hasta 10% OFF extra". El porcentaje se lee de la etiqueta. */
  var retoques = [];
  function etiquetas() {
    var ls = document.querySelectorAll('.js-promotion-label-private[data-promotion-type="quantity-discounts"]');
    for (var i = 0; i < ls.length; i++) {
      var sp = ls[i].querySelectorAll("span");
      if (sp.length < 2 || !/en cantidad/i.test(sp[1].textContent) || !/OFF/i.test(sp[0].textContent)) continue;
      var pct = sp[0].textContent.replace(/\s+/g, " ").replace(/^\s+|\s+$/g, "");
      sp[0].textContent = "Llevá más, pagá menos";
      sp[1].textContent = pct + " extra";
      sp[1].className = "hbn-pk-ex";
    }
    /* en el carrito es otro elemento, sin spans: va en un solo renglón (con spans toma un estilo de botón) */
    var lc = document.querySelectorAll(".js-cart-item-promotion-label");
    for (var j = 0; j < lc.length; j++) {
      var m = /^\s*(.*?OFF)\s+comprando en cantidad\s*$/i.exec(lc[j].textContent);
      if (m) lc[j].textContent = "Llevá más, pagá menos · " + m[1] + " extra";
    }
  }
  retoques.push(etiquetas);
  function retocar() { for (var i = 0; i < retoques.length; i++) { try { retoques[i](); } catch (e) {} } }
  retocar();
  if (window.MutationObserver && document.body) {
    var pendR = 0;
    new MutationObserver(function () {
      if (pendR) return;
      pendR = setTimeout(function () { pendR = 0; retocar(); }, 150);
    }).observe(document.body, { childList: true, subtree: true });
  }

  /* ---------- leer otra ficha (variantes con stock y foto) ---------- */
  var fichas = {};
  function leer(pid) {
    if (fichas[pid]) return fichas[pid];
    fichas[pid] = fetch(PACK[pid].u, { credentials: "same-origin" }).then(function (r) { return r.text(); }).then(function (h) {
      var i = h.indexOf("LS.variants = [");
      if (i < 0) throw new Error("sin variantes");
      var fin = h.indexOf("\n", i);
      return JSON.parse(h.slice(i + 14, fin).replace(/;\s*$/, ""));
    }).catch(function (e) { delete fichas[pid]; throw e; });
    return fichas[pid];
  }

  /* ============================ FICHA ============================ */
  var form = document.querySelector("form.js-product-form");
  var inPid = form && form.querySelector('input[name="add_to_cart"]');
  var miPid = inPid ? Number(inPid.value) : 0;
  if (form && PACK[miPid] && Array.isArray(LS.variants)) armarFicha();

  function armarFicha() {
    var boton = form.querySelector("input.js-addtocart.js-prod-submit-form");
    if (!boton || !boton.parentElement) return;
    fichas[miPid] = Promise.resolve(LS.variants);

    var pares = 1;
    var huecos = [];          /* [{modelo, pid, vid, tocado}] */
    var caja = el("div", "hbn-pk");
    var opciones = el("div");
    var zona = el("div");
    caja.appendChild(opciones); caja.appendChild(zona);
    boton.parentElement.insertBefore(caja, boton);

    /* El cuadro "¡Llevá más, pagá menos!" de Tienda Nube baja a justo arriba del selector de pares
       (pedido del dueño, 30-dic-2026). Se mueve el nodo, no se copia. */
    function bajarPromo() {
      var pr = document.querySelector('.js-product-promo-container[data-promotion-type="quantity-discounts"]');
      if (!pr || !caja.parentElement || pr.nextSibling === caja) return;
      caja.parentElement.insertBefore(pr, caja);
      if (pr.className.indexOf("hbn-pk-pr") < 0) pr.className += " hbn-pk-pr";
    }
    retoques.push(bajarPromo);
    bajarPromo();

    function miVariante() {
      var i = form.querySelector('input[name="variant_id"]');
      var id = i ? Number(i.value) : 0;
      for (var k = 0; k < LS.variants.length; k++) if (LS.variants[k].id === id) return LS.variants[k];
      return LS.variants[0];
    }
    function talleElegido() { return !form.classList.contains("hbn-sd-pend"); }
    function precioBase() { return (miVariante().price_number_raw || 0) / 100; }

    function pintarOpciones() {
      opciones.innerHTML = "";
      var p = precioBase();
      [1, 2, 3].forEach(function (n) {
        var b = el("button", "hbn-pk-o" + (n === pares ? " act" : ""));
        b.type = "button";
        b.appendChild(el("span", "hbn-pk-r"));
        var nom = el("span", "hbn-pk-n", n === 1 ? "1 par" : n + " pares");
        if (n > 1) {
          nom.appendChild(el("span", "hbn-pk-d", "-" + Math.round(DESC[n] * 100) + "%"));
          nom.appendChild(el("small", "", "Destello, Kira o Trek, del color que quieras"));
        }
        b.appendChild(nom);
        var pr = el("span", "hbn-pk-p", plata(n * p * (1 - DESC[n])));
        if (n > 1) pr.appendChild(el("small", "", "Ahorrás " + plata(n * p * DESC[n])));
        b.appendChild(pr);
        b.addEventListener("click", function () {
          if (pares === n) return;
          pares = n;
          evento("hbn_pack_elegir", { pares: n });
          pintar();
        });
        opciones.appendChild(b);
      });
    }

    function hueco(i) {
      if (!huecos[i]) huecos[i] = { modelo: PACK[miPid].m, pid: 0, vid: 0, tocado: false };
      return huecos[i];
    }
    function pidsDe(modelo) {
      return Object.keys(PACK).map(Number).filter(function (p) { return PACK[p].m === modelo; });
    }

    function pintarHueco(i) {
      var h = hueco(i);
      var s = el("div", "hbn-pk-s");
      s.appendChild(el("h4", "", "Tu " + ORD[i] + " par"));

      var ms = el("div", "hbn-pk-ms");
      MODELOS.forEach(function (m) {
        var b = el("button", "hbn-pk-m" + (m === h.modelo ? " act" : ""), m);
        b.type = "button";
        b.addEventListener("click", function () { if (h.modelo === m) return; h.modelo = m; h.pid = 0; h.vid = 0; h.tocado = false; pintarZona(); });
        ms.appendChild(b);
      });
      s.appendChild(ms);

      var ids = pidsDe(h.modelo);
      /* color por defecto: otro color del mismo modelo, si hay */
      if (!h.pid) {
        var otros = ids.filter(function (p) { return p !== miPid; });
        h.pid = otros.length ? otros[0] : ids[0];
      }
      var cs = el("div", "hbn-pk-cs");
      var ts = el("div", "hbn-pk-ts");
      var nota = el("p", "hbn-pk-x");
      s.appendChild(cs); s.appendChild(ts); s.appendChild(nota);

      ids.forEach(function (p) {
        var b = el("button", "hbn-pk-c" + (p === h.pid ? " act" : ""));
        b.type = "button";
        var im = el("img"); im.alt = PACK[p].m + " " + PACK[p].c; im.loading = "lazy";
        b.appendChild(im); b.appendChild(document.createTextNode(PACK[p].c));
        leer(p).then(function (vs) {
          var u = "";
          for (var k = 0; k < vs.length; k++) if (vs[k].image_url) { u = vs[k].image_url; break; }
          if (u) im.src = String(u).replace(/-\d+-\d+\.(webp|jpg|jpeg|png)$/i, "-320-0.$1");
        }).catch(function () {});
        b.addEventListener("click", function () { if (h.pid === p) return; h.pid = p; h.vid = 0; h.tocado = false; pintarZona(); });
        cs.appendChild(b);
      });

      ts.appendChild(el("span", "hbn-pk-x", "Viendo talles…"));
      var pidPintado = h.pid;
      leer(h.pid).then(function (vs) {
        if (h.pid !== pidPintado || !ts.parentNode) return;
        ts.innerHTML = "";
        var mio = talleElegido() ? talleDe(miVariante()) : "";
        var lista = vs.filter(function (v) { return talleDe(v) && v.is_visible !== false; });
        /* marcar solo el mismo talle, mientras la clienta no haya tocado otro */
        if (!h.tocado) {
          h.vid = 0;
          if (mio) lista.forEach(function (v) { if (!h.vid && hay(v) && contiene(talleDe(v), mio)) h.vid = v.id; });
        } else {
          var sigue = lista.filter(function (v) { return v.id === h.vid && hay(v); });
          if (!sigue.length) h.vid = 0;
        }
        lista.forEach(function (v) {
          var t = talleDe(v);
          var b = el("button", "hbn-pk-t" + (hay(v) ? "" : " no") + (v.id === h.vid ? " act" : ""), t);
          b.type = "button";
          if (!hay(v)) { b.disabled = true; b.title = "Sin stock"; }
          else b.addEventListener("click", function () { h.vid = v.id; h.tocado = true; pintarZona(); });
          ts.appendChild(b);
        });
        var dobles = lista.some(function (v) { return talleDe(v).indexOf("/") > -1; });
        var marcada = lista.filter(function (v) { return v.id === h.vid; })[0];
        var txt = "";
        if (dobles) txt = "Kira viene en talle doble. ";
        if (marcada && !h.tocado && mio) txt += "Te marcamos el " + talleDe(marcada) + " porque arriba elegiste " + mio + ". Podés cambiarlo.";
        else if (!marcada) txt += mio && !h.tocado ? "De tu talle no queda en este color: elegí otro talle u otro color." : "Elegí el talle.";
        if (ids.length === 1) txt += (txt ? " " : "") + PACK[ids[0]].m + " viene sólo en " + PACK[ids[0]].c.toLowerCase() + ".";
        nota.textContent = txt;
        pintarBoton();
      }).catch(function () {
        if (!ts.parentNode) return;
        ts.innerHTML = "";
        nota.textContent = "No pudimos ver los talles. Probá de nuevo en un momento.";
      });
      return s;
    }

    var btn = null, aviso = null, ocupado = false, paso = 0;
    function pintarBoton() {
      if (!btn) return;
      var p = precioBase() * pares * (1 - DESC[pares]);
      btn.textContent = ocupado ? "Agregando " + paso + " de " + pares + "…" : "Agregar los " + pares + " pares · " + plata(p);
      btn.disabled = ocupado;
    }
    function decir(t, quieto) {
      if (!aviso) return;
      aviso.textContent = t || ""; aviso.style.display = t ? "" : "none";
      if (t && !quieto && aviso.scrollIntoView) {
        var r = aviso.getBoundingClientRect();
        if (r.top < 60 || r.bottom > window.innerHeight - 90) aviso.scrollIntoView({ block: "center", behavior: "smooth" });
      }
    }

    /* ---------- barra fija de abajo (app Wigy) ---------- */
    var BARRA = ".app-23370_wigy-boton";
    var textoBarra = null;
    function nodoTexto(b) {
      var w = document.createTreeWalker(b, NodeFilter.SHOW_TEXT, null, false), n;
      while ((n = w.nextNode())) if (n.nodeValue && n.nodeValue.replace(/\s+/g, "")) return n;
      return null;
    }
    function rotularBarra() {
      var b = document.querySelector(BARRA); if (!b) return;
      var n = nodoTexto(b); if (!n) return;
      var mio = /^Agregar los \d pares$/.test(n.nodeValue);
      if (pares > 1) {
        if (!mio) textoBarra = n.nodeValue;
        var q = "Agregar los " + pares + " pares";
        if (n.nodeValue !== q) n.nodeValue = q;
      } else if (mio) n.nodeValue = textoBarra || "Agregar al carrito";
    }
    document.addEventListener("click", function (e) {
      if (pares < 2 || !e.target || !e.target.closest) return;
      if (!e.target.closest(BARRA)) return;
      e.preventDefault(); e.stopImmediatePropagation();
      evento("hbn_pack_barra", { pares: pares });
      agregarPack();
    }, true);
    setInterval(rotularBarra, 1000);

    function pintarZona() {
      zona.innerHTML = ""; btn = null; aviso = null;
      form.classList.toggle("hbn-pk-multi", pares > 1);
      if (pares === 1) return;
      for (var i = 0; i < pares - 1; i++) zona.appendChild(pintarHueco(i));
      zona.appendChild(el("p", "hbn-pk-l", "El descuento se aplica solo en el carrito y se suma al 10% por transferencia."));
      aviso = el("div", "hbn-pk-e"); aviso.style.display = "none"; zona.appendChild(aviso);
      btn = el("button", "hbn-pk-b"); btn.type = "button";
      btn.addEventListener("click", agregarPack);
      zona.appendChild(btn);
      pintarBoton();
    }
    function pintar() { pintarOpciones(); pintarZona(); rotularBarra(); }

    /* ---------- agregar todo ---------- */
    function agregarUno(pid, vid) {
      return new Promise(function (ok, mal) {
        var f = el("form"); f.method = "post"; f.action = "/comprar/"; f.style.display = "none";
        f.innerHTML = '<input type="hidden" name="add_to_cart" value="' + pid + '"><input type="hidden" name="variant_id" value="' + vid + '"><input type="hidden" name="quantity" value="1"><button type="button" class="js-addtocart"></button>';
        document.body.appendChild(f);
        var listo = false;
        function fin(bien) { if (listo) return; listo = true; setTimeout(function () { if (f.parentNode) f.parentNode.removeChild(f); }, 500); bien ? ok() : mal(new Error("agregar")); }
        try {
          LS.addToCartEnhanced(window.jQueryNuvem(f), "Agregado", "Agregando…", "No tenemos más stock de este producto.", false, function () { fin(true); }, function () { fin(false); });
        } catch (e) { fin(false); }
        setTimeout(function () { fin(false); }, 12000);
      });
    }
    function espera(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

    function agregarPack() {
      if (ocupado) return;
      decir("");
      if (!talleElegido()) {
        decir("Primero elegí arriba el talle de tu primer par.", true);
        evento("hbn_pack_error", { motivo: "talle" });
        var ch = form.querySelector("a.js-insta-variant"); if (ch && ch.scrollIntoView) ch.scrollIntoView({ block: "center", behavior: "smooth" });
        return;
      }
      var mia = miVariante();
      var lista = [{ pid: miPid, vid: mia.id }];
      for (var i = 0; i < pares - 1; i++) {
        if (!huecos[i] || !huecos[i].vid) {
          decir("Falta elegir el talle de tu " + ORD[i] + " par.");
          evento("hbn_pack_error", { motivo: "falta" });
          return;
        }
        lista.push({ pid: huecos[i].pid, vid: huecos[i].vid });
      }
      ocupado = true; paso = 1; pintarBoton();
      /* stock: el mismo talle pedido más de una vez no puede pasar lo que hay */
      Promise.all(lista.map(function (x) { return leer(x.pid); })).then(function (todas) {
        var cuenta = {};
        for (var k = 0; k < lista.length; k++) {
          var v = null;
          for (var j = 0; j < todas[k].length; j++) if (todas[k][j].id === lista[k].vid) v = todas[k][j];
          cuenta[lista[k].vid] = (cuenta[lista[k].vid] || 0) + 1;
          if (!v || !hay(v) || (v.stock !== null && v.stock !== undefined && cuenta[lista[k].vid] > v.stock)) {
            var e = new Error("stock"); e.cual = PACK[lista[k].pid].m + " " + PACK[lista[k].pid].c + (v ? " " + talleDe(v) : ""); throw e;
          }
        }
        var cadena = Promise.resolve();
        lista.forEach(function (x, n) {
          cadena = cadena.then(function () { return n ? espera(500) : null; }).then(function () { paso = n + 1; pintarBoton(); return agregarUno(x.pid, x.vid); });
        });
        return cadena;
      }).then(function () {
        var mezcla = lista.some(function (x) { return PACK[x.pid].m !== PACK[miPid].m; }) ? 1 : 0;
        evento("hbn_pack_agregar", { pares: pares, mezcla: mezcla });
        ocupado = false; pintarBoton();
        /* mostrar el carrito, como hace la tienda al agregar un producto */
        var mc = document.getElementById("modal-cart");
        var abre = document.querySelector('.js-open-cart[data-toggle="#modal-cart"]') || document.querySelector('[data-toggle="#modal-cart"]');
        if (mc && abre && !mc.classList.contains("modal-show")) abre.click();
      }).catch(function (e) {
        ocupado = false; pintarBoton();
        if (e && e.message === "stock") { decir("No queda stock de " + e.cual + ". Elegí otro talle o color."); evento("hbn_pack_error", { motivo: "stock" }); }
        else { decir("No pudimos agregar todos los pares. Revisá tu carrito y probá de nuevo."); evento("hbn_pack_error", { motivo: "agregar" }); }
      });
    }

    /* al cambiar el talle o el color de arriba, rehacer precios y talle marcado */
    var ultimo = "";
    function mirar() {
      var k = miVariante().id + "|" + talleElegido();
      if (k === ultimo) return;
      ultimo = k; pintar();
    }
    form.addEventListener("change", function () { setTimeout(mirar, 60); });
    form.addEventListener("click", function (e) { if (!caja.contains(e.target)) setTimeout(mirar, 120); });
    mirar();
  }

  /* ============================ CARRITO ============================ */
  var modal = document.getElementById("modal-cart");
  if (modal) {
    var linea = null, texto = "";
    var revisar = function () {
      if (!modal.classList.contains("modal-show")) return;
      var n = 0;
      var filas = modal.querySelectorAll(".js-cart-item");
      for (var i = 0; i < filas.length; i++) {
        var m = /cart-item-(\d+)/.exec(filas[i].getAttribute("data-store") || "");
        if (!m || !PACK[Number(m[1])]) continue;
        var q = filas[i].querySelector("input.js-cart-quantity-input");
        n += q ? (parseInt(q.value, 10) || 1) : 1;
      }
      var t = n === 1 ? "Sumá otro par de Destello, Kira o Trek y tenés <b>7% OFF en los dos</b>."
            : n === 2 ? "Ya tenés 7% OFF. Con un par más de Destello, Kira o Trek, <b>10% OFF en los tres</b>."
            : "";
      var lista = modal.querySelector(".js-ajax-cart-list");
      if (!t || !lista) { if (linea && linea.parentNode) linea.parentNode.removeChild(linea); texto = ""; return; }
      if (!linea) linea = el("div", "hbn-pk-cart");
      if (t !== texto) { linea.innerHTML = t; texto = t; }
      if (linea.parentNode !== lista.parentNode || linea.nextSibling !== lista) lista.parentNode.insertBefore(linea, lista);
    };
    setInterval(revisar, 1500);
  }
})();
