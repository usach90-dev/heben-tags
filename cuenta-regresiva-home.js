/* heben.com.ar · cuenta regresiva en el home · documentación en la copia local del tag */
(function () {
  if (window.__HBN_CUENTA__) return;
  window.__HBN_CUENTA__ = 1;
  if (!document.body || document.body.className.indexOf("template-home") === -1) return;

  /* 28-dic-2026 (dueño): las 6 cuotas se comunican "hasta el 31/12" y, pasado eso, se avisa que se
     extienden hasta el domingo 3/1. ETAPAS: se muestra la primera que todavía no venció. Con más de un
     día por delante los recuadros son DÍAS / HS / MIN; el último día, HS / MIN / SEG.
     Para probar: ?hbn_cr=2027-01-01T10:00 en la dirección. */
  var ETAPAS = [
    { fin: "2026-12-31T23:59:59-03:00", titulo: "6 CUOTAS SIN INTERÉS", detalle: "Hasta el jueves 31/12 · desde $100.000" },
    { fin: "2027-01-03T23:59:59-03:00", titulo: "EXTENDIMOS LAS 6 CUOTAS", detalle: "Hasta el domingo 3/1 · desde $100.000" },
    /* 30-dic-2026 (dueño): segunda extensión, del 4/1 al dom 10/1; el 11/1 se apaga */
    { fin: "2027-01-10T23:59:59-03:00", titulo: "EXTENDIMOS LAS 6 CUOTAS", detalle: "Hasta el domingo 10/1 · desde $100.000" }
  ];
  var MOSTRAR_HORAS = 24 * 7;
  var LINK = "/6-cuotas-sin-interes/";
  var corrimiento = 0;
  var m = /[?&]hbn_cr=([^&]+)/.exec(location.search);
  if (m) { var s = new Date(decodeURIComponent(m[1]) + ":00-03:00").getTime(); if (!isNaN(s)) corrimiento = s - Date.now(); }
  function ahora() { return Date.now() + corrimiento; }
  var etapa = null, fin = 0;
  for (var e = 0; e < ETAPAS.length; e++) {
    var f0 = new Date(ETAPAS[e].fin).getTime();
    if (!isNaN(f0) && f0 > ahora()) { etapa = ETAPAS[e]; fin = f0; break; }
  }
  if (!etapa) return;
  var TITULO = etapa.titulo, DETALLE = etapa.detalle;
  var falta = fin - ahora();
  if (falta <= 0 || falta > MOSTRAR_HORAS * 3600000) return;

  var css = document.createElement("style");
  css.textContent =
    "#hbn-cr{display:flex;align-items:center;justify-content:center;gap:14px;background:#1a1a1a;color:#fff;" +
      "padding:10px 12px;text-decoration:none;font-family:inherit;line-height:1.2}" +
    "#hbn-cr .hbn-cr-t{text-align:left;min-width:0}" +
    "#hbn-cr b{display:block;font-size:13px;letter-spacing:.08em;font-weight:700}" +
    "#hbn-cr small{display:block;font-size:10.5px;opacity:.8;margin-top:2px}" +
    "#hbn-cr .hbn-cr-n{display:flex;gap:5px;flex:none}" +
    "#hbn-cr .hbn-cr-c{background:#fff;color:#1a1a1a;border-radius:6px;min-width:38px;padding:4px 0 3px;text-align:center}" +
    "#hbn-cr .hbn-cr-c i{display:block;font-style:normal;font-size:17px;font-weight:700;font-variant-numeric:tabular-nums}" +
    "#hbn-cr .hbn-cr-c u{display:block;text-decoration:none;font-size:8px;letter-spacing:.08em;opacity:.65}" +
    "@media (min-width:768px){#hbn-cr{gap:24px;padding:12px 16px}#hbn-cr b{font-size:15px}#hbn-cr small{font-size:12px}" +
      "#hbn-cr .hbn-cr-c{min-width:46px}#hbn-cr .hbn-cr-c i{font-size:20px}}";
  document.head.appendChild(css);

  function el(tag, cls, txt) { var x = document.createElement(tag); if (cls) x.className = cls; if (txt != null) x.textContent = txt; return x; }
  var a = el("a"); a.id = "hbn-cr"; a.href = LINK;
  var t = el("span", "hbn-cr-t"); t.appendChild(el("b", "", TITULO)); t.appendChild(el("small", "", DETALLE)); a.appendChild(t);
  var n = el("span", "hbn-cr-n"); var nums = [], rots = [];
  ["HS", "MIN", "SEG"].forEach(function (rot) {
    var c = el("span", "hbn-cr-c"); var i = el("i", "", "00"); var u = el("u", "", rot); c.appendChild(i); c.appendChild(u); n.appendChild(c); nums.push(i); rots.push(u);
  });
  a.appendChild(n);
  a.addEventListener("click", function () {
    try { (function () { window.dataLayerTN.push(arguments); })("event", "hbn_cuenta_click", {}); } catch (e) {}
  });

  function dos(x) { return (x < 10 ? "0" : "") + x; }
  var reloj = null;
  function pintar() {
    var f = fin - ahora();
    if (f <= 0) { if (reloj) clearInterval(reloj); if (a.parentNode) a.parentNode.removeChild(a); return; }
    var seg = Math.floor(f / 1000);
    if (seg >= 86400) {
      rots[0].textContent = seg >= 172800 ? "DÍAS" : "DÍA"; rots[1].textContent = "HS"; rots[2].textContent = "MIN";
      nums[0].textContent = dos(Math.floor(seg / 86400));
      nums[1].textContent = dos(Math.floor(seg % 86400 / 3600));
      nums[2].textContent = dos(Math.floor(seg % 3600 / 60));
    } else {
      rots[0].textContent = "HS"; rots[1].textContent = "MIN"; rots[2].textContent = "SEG";
      nums[0].textContent = dos(Math.floor(seg / 3600));
      nums[1].textContent = dos(Math.floor(seg % 3600 / 60));
      nums[2].textContent = dos(seg % 60);
    }
  }

  var vueltas = 0;
  function colocar() {
    var cont = document.querySelector(".js-home-sections-container");
    if (!cont) { if (++vueltas < 40) setTimeout(colocar, 250); return; }
    cont.insertBefore(a, cont.firstChild);
    pintar();
    reloj = setInterval(pintar, 1000);
  }
  colocar();
})();
