/* HEBEN · Tarjeta de regalo para compartir (v1.2, 19-dic-2026: dedicatoria más grande y centrada para que no quede tanto blanco, rayita roja; v1.1: monto más chico y opción de no mostrarlo)
   Página /tarjeta-de-regalo/: quien compró una gift card completa De / Para / mensaje
   y se arma una imagen con diseño Heben para mandar por WhatsApp o descargar.
   Nada de lo que se escribe sale del teléfono: la imagen se dibuja en un canvas.
   Código y monto pueden venir cargados desde el mail en el hash (#c=CODIGO&m=100000&v=2027-12-19);
   el hash se borra de la barra apenas se lee. */
(function () {
  if (window.__HBN_TARJETA__) return;
  if (!/^\/tarjeta-de-regalo\/?$/.test(location.pathname)) return;
  window.__HBN_TARJETA__ = 1;

  var MONTOS = [50000, 80000, 100000, 150000];
  var LOCALES = "18 locales";
  var ROJO = "#c41828";
  var W = 1080, H = 1350;

  /* ---------- datos que vienen del mail ---------- */
  var pre = {};
  try {
    ((location.search || "").replace(/^\?/, "") + "&" + (location.hash || "").replace(/^#/, "")).split("&").forEach(function (p) {
      var i = p.indexOf("="); if (i > 0) pre[p.slice(0, i)] = decodeURIComponent(p.slice(i + 1).replace(/\+/g, " "));
    });
    if ((location.hash || pre.c) && history.replaceState) history.replaceState(null, "", location.pathname);
  } catch (e) {}
  var preMonto = parseInt(String(pre.m || "").replace(/[.,]\d{1,2}$/, "").replace(/\D/g, ""), 10) || 0;
  var preVence = /^\d{4}-\d{2}-\d{2}/.test(pre.v || "") ? pre.v.slice(8, 10) + "/" + pre.v.slice(5, 7) + "/" + pre.v.slice(0, 4) : "";

  function plata(n) { return "$" + String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, "."); }
  function evento(accion) {
    try { if (window.dataLayerTN) (function () { window.dataLayerTN.push(arguments); })("event", "hbn_tarjeta_regalo", { accion: accion }); } catch (e) {}
  }

  /* ---------- estilos ---------- */
  var css = "" +
    "#hbn-tr,#hbn-tr *{box-sizing:border-box}#hbn-tr{max-width:520px;margin:0 auto;padding:8px 16px 40px;font-family:inherit;color:#111;text-align:left}" +
    "#hbn-tr h1{font-size:24px;font-weight:800;line-height:1.15;margin:8px 0 6px}" +
    "#hbn-tr .hbn-tr-l{font-size:14px;color:#555;margin:0 0 14px}" +
    "#hbn-tr label{display:block;font-size:12px;font-weight:700;margin:12px 0 4px;text-transform:none;letter-spacing:0}" +
    "#hbn-tr input,#hbn-tr textarea,#hbn-tr select{width:100%;border:1.5px solid #d9d4cc;border-radius:10px;padding:11px 12px;font-size:16px;font-family:inherit;background:#fff;color:#111;margin:0;height:auto;box-shadow:none;-webkit-appearance:none;appearance:none}" +
    "#hbn-tr textarea{height:70px;resize:none}" +
    "#hbn-tr .hbn-tr-row{display:flex;gap:10px}#hbn-tr .hbn-tr-row>div{flex:1;min-width:0}" +
    "#hbn-tr .hbn-tr-chips{display:flex;gap:8px}" +
    "#hbn-tr .hbn-tr-chip{flex:1;text-align:center;border:1.5px solid #d9d4cc;border-radius:10px;padding:10px 0;font-size:13px;font-weight:600;background:#fff;color:#111;cursor:pointer}" +
    "#hbn-tr .hbn-tr-chip.on{border-color:#111;background:#111;color:#fff}" +
    "#hbn-tr canvas{display:block;width:100%;max-width:360px;height:auto;margin:18px auto 6px;border-radius:14px;box-shadow:0 6px 24px rgba(0,0,0,.12)}" +
    "#hbn-tr .hbn-tr-btn{display:block;width:100%;text-align:center;border-radius:30px;padding:15px;font-weight:700;font-size:15px;margin-top:10px;border:1.5px solid #111;background:#fff;color:#111;cursor:pointer;font-family:inherit}" +
    "#hbn-tr .hbn-tr-wa{background:#1fa855;border-color:#1fa855;color:#fff}" +
    "#hbn-tr .hbn-tr-nota{font-size:12px;color:#777;text-align:center;margin-top:12px}" +
    "#hbn-tr .hbn-tr-aviso{font-size:13px;color:#111;background:#faf8f5;border-radius:10px;padding:10px 12px;margin-top:10px;display:none}" +
    "#hbn-tr label.hbn-tr-tilde{display:flex;align-items:center;gap:10px;font-size:14px;font-weight:600;margin:14px 0 2px;cursor:pointer}" +
    "#hbn-tr label.hbn-tr-tilde input{width:20px;height:20px;flex:0 0 20px;padding:0;margin:0;border-radius:5px;-webkit-appearance:checkbox;appearance:auto;accent-color:#111}" +
    "#hbn-tr .hbn-tr-ayuda{font-size:12px;color:#777;margin-top:4px}";
  var st = document.createElement("style"); st.id = "hbn-tr-css"; st.textContent = css; document.head.appendChild(st);

  /* ---------- estructura ---------- */
  var opciones = MONTOS.map(function (m) { return '<option value="' + m + '">' + plata(m) + "</option>"; }).join("");
  var html = '' +
    '<h1>Armá tu tarjeta de regalo</h1>' +
    '<p class="hbn-tr-l">Completá los nombres y mandala por WhatsApp, o descargala para imprimir.</p>' +
    '<div class="hbn-tr-row"><div><label for="hbn-tr-de">De parte de</label><input id="hbn-tr-de" maxlength="24" autocomplete="off" placeholder="Tu nombre"></div>' +
    '<div><label for="hbn-tr-para">Para</label><input id="hbn-tr-para" maxlength="24" autocomplete="off" placeholder="Su nombre"></div></div>' +
    '<label for="hbn-tr-msg">Mensaje (opcional)</label><textarea id="hbn-tr-msg" maxlength="90" placeholder="Unas palabras para acompañar el regalo"></textarea>' +
    '<div class="hbn-tr-row"><div><label for="hbn-tr-cod">Código de la gift card</label><input id="hbn-tr-cod" maxlength="30" autocomplete="off" autocapitalize="characters" placeholder="El que te llegó por mail"></div>' +
    '<div><label for="hbn-tr-monto">Monto</label><select id="hbn-tr-monto">' + opciones + '</select></div></div>' +
    '<div class="hbn-tr-ayuda">El código está en el mail que te mandamos al acreditarse el pago.</div>' +
    '<label class="hbn-tr-tilde"><input type="checkbox" id="hbn-tr-ver" checked> Mostrar el monto en la tarjeta</label>' +
    '<label>Fondo</label><div class="hbn-tr-chips"><button type="button" class="hbn-tr-chip on" data-f="a">Claro</button><button type="button" class="hbn-tr-chip" data-f="b">Negro</button></div>' +
    '<canvas id="hbn-tr-cv" width="' + W + '" height="' + H + '" aria-label="Vista previa de la tarjeta de regalo"></canvas>' +
    '<button type="button" class="hbn-tr-btn hbn-tr-wa" id="hbn-tr-enviar">Enviar por WhatsApp</button>' +
    '<button type="button" class="hbn-tr-btn" id="hbn-tr-bajar">Descargar imagen</button>' +
    '<div class="hbn-tr-aviso" id="hbn-tr-aviso"></div>' +
    '<div class="hbn-tr-nota">Lo que escribís no se guarda: la tarjeta se arma en tu teléfono.</div>';

  function montar() {
    if (document.getElementById("hbn-tr")) return true;
    var page = document.querySelector(".user-content, .page-content, .js-page-content, [data-store='page'], main .container, main");
    if (!page) return false;
    var box = document.createElement("div"); box.id = "hbn-tr"; box.innerHTML = html;
    page.insertBefore(box, page.firstChild);
    iniciar(box);
    return true;
  }

  function iniciar(box) {
    var $ = function (id) { return document.getElementById(id); };
    var cv = $("hbn-tr-cv"), ctx = cv.getContext("2d");
    var fondo = "a";
    if (pre.c) $("hbn-tr-cod").value = String(pre.c).slice(0, 30);
    if (preMonto) {
      var sel = $("hbn-tr-monto");
      if (MONTOS.indexOf(preMonto) < 0) { var o = document.createElement("option"); o.value = preMonto; o.textContent = plata(preMonto); sel.appendChild(o); }
      sel.value = String(preMonto);
    } else $("hbn-tr-monto").value = "100000";

    var SANS = (getComputedStyle(document.body).fontFamily || "Onest") + ",Arial,sans-serif";
    var SERIF = '"Bodoni Moda","Bodoni 72",Didot,Georgia,serif';

    function renglones(txt, font, maxW, maxL) {
      ctx.font = font;
      var out = [], linea = "";
      txt.split(/\s+/).forEach(function (p) {
        var prueba = linea ? linea + " " + p : p;
        if (ctx.measureText(prueba).width <= maxW || !linea) linea = prueba; else { out.push(linea); linea = p; }
      });
      if (linea) out.push(linea);
      return out.slice(0, maxL);
    }
    function ajustar(txt, peso, fam, size, maxW, min) {
      do { ctx.font = peso + " " + size + "px " + fam; if (ctx.measureText(txt).width <= maxW) break; size -= 4; } while (size > min);
      return size;
    }

    function dibujar() {
      var de = $("hbn-tr-de").value.trim(), para = $("hbn-tr-para").value.trim(), msg = $("hbn-tr-msg").value.trim();
      var cod = $("hbn-tr-cod").value.trim().toUpperCase(), monto = parseInt($("hbn-tr-monto").value, 10) || 0, verMonto = $("hbn-tr-ver").checked;
      var osc = fondo === "b", fg = osc ? "#ffffff" : "#111111", bg = osc ? "#1a1a1a" : "#faf8f5";
      var suave = function (a) { return osc ? "rgba(255,255,255," + a + ")" : "rgba(17,17,17," + a + ")"; };
      var X = 78;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
      /* círculo rojo */
      ctx.fillStyle = ROJO; ctx.beginPath(); ctx.arc(W - 90, 90, 250, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.textAlign = "right"; ctx.textBaseline = "alphabetic";
      ctx.font = "700 27px " + SANS;
      espaciado("GIFT", W - 58, 92, 4, "right"); espaciado("CARD", W - 58, 128, 4, "right");
      /* marca */
      ctx.textAlign = "left"; ctx.fillStyle = fg;
      ctx.font = "700 78px " + SANS; ctx.fillText("heben", X, 150);
      ctx.fillStyle = suave(.6); ctx.font = "500 26px " + SANS; espaciado("TARJETA DE REGALO", X, 200, 8, "left");
      /* para */
      /* dedicatoria: lo más grande que entre, centrada en alto entre el círculo y la rayita */
      var tope = verMonto ? 900 : 980, y0 = 330, y1 = tope - 30, maxW = W - X * 2;
      var k = 1.3, tP = "Para " + para, sP, fM, ls, pasoM, sD, alto;
      for (;;) {
        sP = para ? ajustar(tP, "italic 500", SERIF, Math.round(100 * k), maxW, 56) : 0;
        fM = "400 " + Math.round(46 * k) + "px " + SANS; ls = msg ? renglones(msg, fM, maxW - 20, 4) : [];
        pasoM = Math.round(62 * k); sD = Math.round(40 * k);
        alto = sP + (ls.length ? (para ? 34 * k : 0) + ls.length * pasoM : 0) + (de ? (para || ls.length ? 30 * k : 0) + sD : 0);
        if (alto <= y1 - y0 || k <= 0.9) break;
        k -= 0.05;
      }
      var y = y0 + Math.max(0, (y1 - y0 - alto) / 2);
      if (para) { y += sP * .8; ctx.fillStyle = fg; ctx.font = "italic 500 " + sP + "px " + SERIF; ctx.fillText(tP, X, y); y += sP * .2 + 34 * k; }
      if (ls.length) { ctx.fillStyle = suave(.85); ctx.font = fM; ls.forEach(function (l) { y += pasoM; ctx.fillText(l, X, y - pasoM * .3); }); y += 30 * k; }
      else if (para) y += 30 * k - 34 * k;
      if (de) { y += sD; ctx.fillStyle = suave(.68); ctx.font = "400 " + sD + "px " + SANS; ctx.fillText("De parte de " + de, X, y - sD * .2); }
      /* rayita roja, monto y código */
      ctx.fillStyle = ROJO; ctx.fillRect(X, tope, 120, 6);
      var y2 = tope + 110;
      ctx.fillStyle = fg;
      if (verMonto) { ctx.font = "800 84px " + SANS; ctx.fillText(plata(monto), X - 2, y2); y2 += 36; } else y2 -= 60;
      if (cod) {
        var sc = ajustar(cod, "700", SANS, 46, W - X * 2 - 90, 26);
        ctx.font = "700 " + sc + "px " + SANS;
        var ancho = anchoEsp(cod, 5) + 72;
        ctx.strokeStyle = fg; ctx.lineWidth = 3; ctx.setLineDash([12, 9]);
        rect(X, y2, ancho, 92, 20); ctx.stroke(); ctx.setLineDash([]);
        ctx.textBaseline = "middle"; espaciado(cod, X + 36, y2 + 48, 5, "left"); ctx.textBaseline = "alphabetic";
      }
      ctx.fillStyle = suave(.78);
      var uso = "Usala en heben.com.ar o en cualquiera de nuestros " + LOCALES + ".";
      var su = ajustar(uso, "400", SANS, 34, W - X * 2, 26);
      ctx.font = "400 " + su + "px " + SANS;
      ctx.fillText(uso, X, y2 + 156);
      ctx.fillText(preVence ? "Vale hasta el " + preVence + "." : "Vale 1 año desde la compra.", X, y2 + 202);
    }
    function anchoEsp(txt, esp) { return ctx.measureText(txt).width + esp * (txt.length - 1); }
    function espaciado(txt, x, y, esp, al) {
      var prev = ctx.textAlign; ctx.textAlign = "left";
      var cx = al === "right" ? x - anchoEsp(txt, esp) : x;
      for (var i = 0; i < txt.length; i++) { ctx.fillText(txt[i], cx, y); cx += ctx.measureText(txt[i]).width + esp; }
      ctx.textAlign = prev;
    }
    function rect(x, y, w, h, r) {
      ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
    }

    ["hbn-tr-de", "hbn-tr-para", "hbn-tr-msg", "hbn-tr-cod", "hbn-tr-monto", "hbn-tr-ver"].forEach(function (id) {
      $(id).addEventListener("input", function () { if (id === "hbn-tr-cod") aviso(""); dibujar(); }); $(id).addEventListener("change", dibujar);
    });
    [].forEach.call(box.querySelectorAll(".hbn-tr-chip"), function (b) {
      b.addEventListener("click", function () {
        fondo = b.getAttribute("data-f");
        [].forEach.call(box.querySelectorAll(".hbn-tr-chip"), function (x) { x.classList.toggle("on", x === b); });
        dibujar();
      });
    });

    function aviso(t) { var a = $("hbn-tr-aviso"); a.textContent = t; a.style.display = t ? "block" : "none"; }
    function listo() {
      if (!$("hbn-tr-cod").value.trim()) { aviso("Falta el código de la gift card: está en el mail que te mandamos."); $("hbn-tr-cod").focus(); return false; }
      aviso(""); return true;
    }
    function archivo(cb) {
      dibujar();
      cv.toBlob(function (b) { cb(b); }, "image/png");
    }
    function bajar(b) {
      var a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = "tarjeta-de-regalo-heben.png";
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
    }
    $("hbn-tr-bajar").addEventListener("click", function () {
      if (!listo()) return;
      archivo(function (b) { bajar(b); evento("descargar"); });
    });
    $("hbn-tr-enviar").addEventListener("click", function () {
      if (!listo()) return;
      archivo(function (b) {
        var f; try { f = new File([b], "tarjeta-de-regalo-heben.png", { type: "image/png" }); } catch (e) {}
        if (f && navigator.canShare && navigator.canShare({ files: [f] })) {
          navigator.share({ files: [f] }).then(function () { evento("compartir"); }, function () {});
        } else {
          bajar(b); evento("descargar_sin_compartir");
          aviso("Tu navegador no deja mandar la imagen directo: te la descargamos para que la adjuntes en WhatsApp.");
        }
      });
    });

    dibujar();
    /* la letra del nombre se baja aparte; cuando llega se redibuja */
    try {
      var l = document.createElement("link"); l.rel = "stylesheet";
      l.href = "https://fonts.googleapis.com/css2?family=Bodoni+Moda:ital,wght@1,500&display=swap"; document.head.appendChild(l);
      if (document.fonts && document.fonts.load) {
        var re = function () { Promise.all([document.fonts.load('italic 500 80px "Bodoni Moda"'), document.fonts.load("700 80px " + SANS), document.fonts.load("800 80px " + SANS)]).then(dibujar, dibujar); };
        l.onload = re; setTimeout(re, 1500);
      }
    } catch (e) {}
    evento("ver" + (pre.c ? "_con_codigo" : ""));
  }

  if (!montar()) {
    var n = 0, iv = setInterval(function () { if (montar() || ++n > 40) clearInterval(iv); }, 250);
  }
})();
