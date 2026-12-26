/* heben.com.ar · home en celular: fila "Miralas puestas" con videos cortos de los modelos puestos */
(function () {
  "use strict";
  if (window.__HBN_PUESTAS__) return;
  window.__HBN_PUESTAS__ = 1;

  /* ---- lo único que hay que tocar ---- */
  var BASE = "https://cdn.jsdelivr.net/gh/usach90-dev/heben-tags@1b2891370e85b2cd92154a4d6ae17adb872173ca/puestas/";
  /* [archivo, nombre, dirección de la ficha, precio de lista] · el precio de hoy y el stock se leen de la ficha */
  var MODELOS = [
    ["destello-negro", "DESTELLO NEGRO", "/productos/destello-negro-negro-1iy9f/", 49900],
    ["chispa-natural", "CHISPA NATURAL", "/productos/chispa-natural-ksx32/", 79900],
    ["naya-chocolate", "NAYA CHOCOLATE", "/productos/naya-chocolate-wbe0i/", 69900],
    ["garbo-negro", "GARBO NEGRO", "/productos/garbo-negro-8y6hq/", 79900],
    ["loto-natural", "LOTO NATURAL", "/productos/loto-natural-jppy0/", 59900],
    ["quimera-chocolate", "QUIMERA CHOCOLATE", "/productos/quimera-chocolate-1r610/", 79900],
    ["soho-beige", "SOHO BEIGE", "/productos/soho-beige-95p9z/", 79900],
    ["nereida-negro", "NEREIDA NEGRO", "/productos/nereida-negro-czh1o/", 59900]
  ];
  var MINIMO = 3;                 /* con menos modelos con stock, la fila no se muestra */
  var CACHE = "hbn_puestas_v1", CACHE_MIN = 10;

  if (!document.body || document.body.className.indexOf("template-home") === -1) return;
  if (!window.matchMedia || !window.matchMedia("(max-width: 767px)").matches) return;
  if (!window.fetch || !window.IntersectionObserver) return;

  var quieto = false;
  try {
    quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !!(navigator.connection && navigator.connection.saveData);
  } catch (e) {}

  var css =
    "#hbn-puestas{padding:30px 0 30px 16px;border-top:1px solid #e6e6e6;background:#fff;color:#1a1a1a;font-family:inherit;text-align:left}" +
    "#hbn-puestas h2{font-size:18px;font-weight:700;margin:0;letter-spacing:.2px;line-height:1.2;text-transform:none}" +
    "#hbn-puestas .hp-d{font-size:13px;color:#5d5d5d;margin:4px 0 14px;line-height:1.3}" +
    "#hbn-puestas .hp-r{display:flex;gap:12px;overflow-x:auto;-webkit-overflow-scrolling:touch;scroll-snap-type:x proximity;padding-right:16px;scrollbar-width:none}" +
    "#hbn-puestas .hp-r::-webkit-scrollbar{display:none}" +
    "#hbn-puestas .hp-c{flex:0 0 164px;scroll-snap-align:start}" +
    "#hbn-puestas .hp-v{position:relative;display:block;width:164px;height:248px;padding:0;border:0;border-radius:10px;overflow:hidden;background:#d9d2cb center/cover no-repeat;cursor:pointer}" +
    "#hbn-puestas .hp-v video{position:absolute;left:0;top:0;width:100%;height:100%;object-fit:cover;display:block;pointer-events:none}" +
    "#hbn-puestas .hp-pl{position:absolute;right:8px;bottom:8px;width:34px;height:34px;border-radius:50%;background:rgba(255,255,255,.92)}" +
    "#hbn-puestas .hp-pl:after{content:'';position:absolute;left:13px;top:10px;border-style:solid;border-width:7px 0 7px 11px;border-color:transparent transparent transparent #1a1a1a}" +
    "#hbn-puestas a{color:#1a1a1a;text-decoration:none;display:block}" +
    "#hbn-puestas .hp-n{font-size:13px;margin-top:9px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.3}" +
    "#hbn-puestas .hp-p{font-size:15px;font-weight:700;margin-top:2px;line-height:1.3;min-height:20px}" +
    "#hbn-puestas .hp-p s,#hbn-puestas-o .hp-p s{font-size:12px;font-weight:400;color:#8a8a8a;margin-left:4px}" +
    "#hbn-puestas .hp-q{font-size:11px;color:#5d5d5d;margin-top:2px;white-space:nowrap;line-height:1.3;min-height:15px}" +
    "#hbn-puestas .hp-b{margin-top:9px;border:1px solid #1a1a1a;border-radius:4px;text-align:center;font-size:12px;font-weight:600;letter-spacing:.6px;padding:9px 0;line-height:1.2}" +
    "#hbn-puestas-o{position:fixed;left:0;top:0;right:0;bottom:0;z-index:2147483000;background:#2a2623;font-family:inherit;color:#1a1a1a;text-align:left;display:flex;flex-direction:column}" +
    /* el video termina arriba del recuadro y se recorta desde arriba: el calzado (abajo) nunca queda tapado */
    "#hbn-puestas-o video{display:block;flex:1 1 0;min-height:0;width:100%;object-fit:cover;object-position:center bottom;background:center bottom/cover no-repeat}" +
    "#hbn-puestas-o .hp-x{position:absolute;top:14px;right:14px;width:40px;height:40px;border:0;border-radius:50%;background:rgba(255,255,255,.92);font-size:20px;line-height:40px;padding:0;color:#1a1a1a;cursor:pointer}" +
    "#hbn-puestas-o .hp-k{flex:0 0 auto;background:#fff;padding:14px 14px 18px}" +
    "#hbn-puestas-o .hp-n{font-size:15px;line-height:1.3}" +
    "#hbn-puestas-o .hp-p{font-size:19px;font-weight:700;margin-top:2px;line-height:1.3}" +
    "#hbn-puestas-o .hp-p s{font-size:14px}" +
    "#hbn-puestas-o .hp-q{font-size:13px;color:#5d5d5d;margin-top:2px;line-height:1.3}" +
    "#hbn-puestas-o .hp-b{display:block;margin-top:10px;background:#c41828;color:#fff;border-radius:4px;text-align:center;font-size:14px;font-weight:600;letter-spacing:.6px;padding:13px 0;text-decoration:none;line-height:1.2}";

  function aGA4(nombre, datos) {
    try {
      window.dataLayerTN = window.dataLayerTN || [];
      (function () { window.dataLayerTN.push(arguments); })("event", nombre, datos || {});
    } catch (e) {}
  }
  function pesos(n) { return "$" + String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, "."); }
  function el(tag, clase, texto) {
    var e = document.createElement(tag);
    if (clase) e.className = clase;
    if (texto != null) e.textContent = texto;
    return e;
  }

  /* ---- precio y stock: vienen en los primeros 4 KB de la ficha, se corta la bajada ahí ---- */
  var memoria = {};
  try {
    var g = JSON.parse(sessionStorage.getItem(CACHE) || "null");
    if (g && Date.now() - g.t < CACHE_MIN * 60000) memoria = g.d || {};
  } catch (e) {}
  function guardar() {
    try { sessionStorage.setItem(CACHE, JSON.stringify({ t: Date.now(), d: memoria })); } catch (e) {}
  }
  function leer(txt) {
    var p = txt.match(/tiendanube:price"\s+content="([\d.]+)"/), s = txt.match(/tiendanube:stock"\s+content="(-?\d*)"/);
    if (!p) return null;
    /* stock vacío = sin límite */
    return { precio: +p[1], stock: !s || s[1] === "" ? 99 : +s[1] };
  }
  function datos(url) {
    if (memoria[url]) return Promise.resolve(memoria[url]);
    var ctl = window.AbortController ? new AbortController() : null;
    return fetch(url, { credentials: "same-origin", signal: ctl ? ctl.signal : undefined }).then(function (r) {
      if (!r.ok) throw 0;
      if (!r.body || !r.body.getReader || !window.TextDecoder) return r.text().then(leer);
      var rd = r.body.getReader(), dec = new TextDecoder(), acc = "";
      function paso() {
        return rd.read().then(function (x) {
          if (x.value) acc += dec.decode(x.value, { stream: true });
          var d = leer(acc);
          if (d || x.done || acc.length > 60000 || acc.indexOf("</head>") > -1) {
            try { if (ctl) ctl.abort(); else rd.cancel(); } catch (e) {}
            return d || leer(acc);
          }
          return paso();
        });
      }
      return paso();
    }).then(function (d) {
      if (d) { memoria[url] = d; guardar(); }
      return d;
    });
  }

  /* ---- la ventana grande ---- */
  var abierta = null;
  function cerrar(desdeAtras) {
    if (!abierta) return;
    /* si se cerró con la X, se saca del historial el paso que se agregó al abrir */
    try { if (desdeAtras !== true && history.state && history.state.hbnPuestas) history.back(); } catch (e) {}
    try { abierta.querySelector("video").pause(); } catch (e) {}
    if (abierta.parentNode) abierta.parentNode.removeChild(abierta);
    abierta = null;
    document.documentElement.style.overflow = "";
    sonar();
  }
  function abrir(m, t) {
    cerrar();
    var o = el("div"); o.id = "hbn-puestas-o";
    o.setAttribute("role", "dialog"); o.setAttribute("aria-label", m[1]);
    var v = document.createElement("video");
    v.muted = true; v.loop = true; v.autoplay = true; v.playsInline = true;
    v.setAttribute("muted", ""); v.setAttribute("playsinline", ""); v.setAttribute("loop", "");
    v.style.backgroundImage = "url(" + BASE + m[0] + ".jpg)";
    v.src = BASE + m[0] + "-g.mp4";
    var x = el("button", "hp-x", "✕"); x.type = "button"; x.setAttribute("aria-label", "Cerrar");
    var k = el("div", "hp-k");
    k.appendChild(el("div", "hp-n", m[1]));
    if (t.precio) { k.appendChild(t.precio.cloneNode(true)); k.appendChild(t.cuota.cloneNode(true)); }
    var b = el("a", "hp-b", "ELEGIR TALLE"); b.href = m[2];
    b.addEventListener("click", function () { aGA4("hbn_puestas_click", { modelo: m[1], origen: "grande" }); });
    k.appendChild(b);
    o.appendChild(v); o.appendChild(x); o.appendChild(k);
    x.addEventListener("click", function () { cerrar(); });
    document.body.appendChild(o);
    document.documentElement.style.overflow = "hidden";
    abierta = o;
    /* el botón "atrás" del teléfono cierra el video en vez de salir del home */
    try { history.pushState({ hbnPuestas: 1 }, ""); } catch (e) {}
    pausarTodos();
    try { var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); } catch (e) {}
    aGA4("hbn_puestas_abrir", { modelo: m[1] });
  }
  document.addEventListener("keydown", function (e) { if (e.keyCode === 27) cerrar(); });
  window.addEventListener("popstate", function () { cerrar(true); });

  /* ---- la fila ---- */
  var tarjetas = [], visibles = [];
  function pausarTodos() {
    for (var i = 0; i < tarjetas.length; i++) { try { if (tarjetas[i].video) tarjetas[i].video.pause(); } catch (e) {} }
  }
  function sonar() {
    if (quieto || abierta) return;
    for (var i = 0; i < tarjetas.length; i++) {
      var t = tarjetas[i];
      if (!t.viva) continue;
      if (visibles.indexOf(t.caja) > -1) {
        if (!t.video) {
          var v = document.createElement("video");
          v.muted = true; v.loop = true; v.playsInline = true; v.preload = "auto";
          v.setAttribute("muted", ""); v.setAttribute("playsinline", ""); v.setAttribute("loop", "");
          v.setAttribute("aria-hidden", "true");
          v.src = BASE + t.m[0] + ".mp4";
          t.caja.appendChild(v);
          t.video = v;
        }
        try { var pr = t.video.play(); if (pr && pr.catch) pr.catch(function () {}); } catch (e) {}
      } else if (t.video) {
        try { t.video.pause(); } catch (e) {}
      }
    }
  }

  function armar(antes) {
    var st = el("style"); st.id = "hbn-puestas-css"; st.textContent = css; document.head.appendChild(st);
    var sec = el("section"); sec.id = "hbn-puestas";
    sec.appendChild(el("h2", null, "MIRALAS PUESTAS"));
    sec.appendChild(el("div", "hp-d", "Tocá un video para verlo más grande"));
    var fila = el("div", "hp-r");
    sec.appendChild(fila);
    sec.style.display = "none";

    MODELOS.forEach(function (m) {
      var c = el("div", "hp-c");
      var caja = el("button", "hp-v"); caja.type = "button";
      caja.setAttribute("aria-label", "Ver el video de " + m[1]);
      caja.style.backgroundImage = "url(" + BASE + m[0] + ".jpg)";
      if (quieto) caja.appendChild(el("span", "hp-pl"));
      var a = el("a"); a.href = m[2];
      var t = { m: m, caja: caja, c: c, viva: false, video: null, precio: null, cuota: null };
      a.appendChild(el("div", "hp-n", m[1]));
      t.precioEl = el("div", "hp-p"); t.cuotaEl = el("div", "hp-q");
      a.appendChild(t.precioEl); a.appendChild(t.cuotaEl);
      a.appendChild(el("div", "hp-b", "ELEGIR TALLE"));
      a.addEventListener("click", function () { aGA4("hbn_puestas_click", { modelo: m[1], origen: "fila" }); });
      caja.addEventListener("click", function () { abrir(m, t); });
      c.appendChild(caja); c.appendChild(a);
      tarjetas.push(t);
    });

    antes.parentNode.insertBefore(sec, antes);

    /* primero se confirma precio y stock; recién ahí aparece la fila */
    var faltan = tarjetas.length;
    function listo() {
      if (--faltan > 0) return;
      var vivas = tarjetas.filter(function (t) { return t.viva; });
      if (vivas.length < MINIMO) { if (sec.parentNode) sec.parentNode.removeChild(sec); return; }
      vivas.forEach(function (t) { fila.appendChild(t.c); });
      sec.style.display = "";
      var visto = false;
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          var i = visibles.indexOf(e.target);
          if (e.isIntersecting && i === -1) visibles.push(e.target);
          if (!e.isIntersecting && i > -1) visibles.splice(i, 1);
          if (e.isIntersecting && !visto) { visto = true; aGA4("hbn_puestas_ver", { modelos: vivas.length }); }
        });
        sonar();
      }, { rootMargin: "150px 40px", threshold: 0.01 });
      vivas.forEach(function (t) { io.observe(t.caja); });
      var deslizo = false;
      fila.addEventListener("scroll", function () {
        if (!deslizo && fila.scrollLeft > 60) { deslizo = true; aGA4("hbn_puestas_deslizar", {}); }
      }, { passive: true });
    }
    tarjetas.forEach(function (t) {
      datos(t.m[2]).then(function (d) {
        if (d && d.stock > 0 && d.precio > 0) {
          t.viva = true;
          t.precioEl.textContent = pesos(d.precio);
          if (t.m[3] > d.precio + 100) t.precioEl.appendChild(el("s", null, pesos(t.m[3])));
          t.cuotaEl.textContent = "3 cuotas sin interés de " + pesos(d.precio / 3);
          t.precio = t.precioEl; t.cuota = t.cuotaEl;
        }
      }).catch(function () {}).then(listo);
    });
  }

  /* se arma recién cuando la clienta empieza a bajar, para no pesar en la primera pantalla */
  function arrancar() {
    var antes = document.querySelector('section[data-store="home-products-sale"]') ||
      document.querySelector("section.section-featured-home");
    if (!antes || !antes.parentNode) return;
    var hecho = false;
    function ir() {
      if (hecho) return; hecho = true;
      window.removeEventListener("scroll", ir);
      try { armar(antes); } catch (e) {}
    }
    if (window.pageYOffset > 50) ir();
    else { window.addEventListener("scroll", ir, { passive: true }); setTimeout(ir, 6000); }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", arrancar);
  else arrancar();
})();
