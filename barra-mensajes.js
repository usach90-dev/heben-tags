/* =====================================================================
   >>> v1.4 (16-dic-2026): lista de MENSAJES con fecha de inicio y fin. El vie 18/12 a
   las 23:59 termina 6 CUOTAS y desde el sáb 19/12 rota "¿LO NECESITÁS YA? PASÁ POR TU
   LOCAL HEBEN" (link /mapa-de-locales/) hasta el 24/12 a las 13 h (ok del dueño). Se prende y apaga
   solo. Para probar sin esperar: ?hbn_b6=2026-12-19T10:00 en la dirección.
   >>> v1.3 (14-dic-2026, GTM v191): promo extendida hasta el vie 18/12 y mínimo $100.000; la barra ya no dice la fecha (hay otras dos fechas en la barra de Navidad).
   HEBEN · Barra de anuncio: el mensaje de 6 cuotas ROTA con el del admin
   (v1, 7-dic-2026)

   POR QUÉ EXISTE
   Promo de la semana (dato del dueño, 7-dic-2026): 6 CUOTAS SIN INTERÉS con
   tarjeta de crédito en compras desde $80.000, hasta el domingo 13-dic-2026
   23:59. La barra de arriba hoy la ocupa el mensaje de Navidad ("LLEGA PARA
   NAVIDAD: ENVÍOS HASTA EL DOM 13/12 · RETIRO EN LOCAL HASTA EL JUE 17/12"),
   que no se puede sacar: tiene fechas que la clienta necesita.

   QUÉ SE RELEVÓ (7-dic-2026)
   Esa barra NO la maneja ningún tag: es la "Barra de anuncio" del tema Rio,
   con el texto escrito en el editor de diseño (.section-adbar > .js-swiper-
   adbar > span.adbar-message > a). El único tag que la tocaba era la cuenta
   regresiva del Black (tag-blackfriday-cuenta-regresiva), que se apagó sola
   el 1-dic. Con un solo mensaje cargado el tema no arma carrusel.

   QUÉ HACE
   Alterna, con un fundido, entre el mensaje del admin (el de Navidad, o el
   que esté) y un segundo mensaje propio:
       6 CUOTAS SIN INTERÉS CON VISA Y MASTERCARD · EN COMPRAS DESDE $80.000
   Cada uno queda CADA_MS a la vista. Arranca siempre por el del admin, así
   no hay un cambio de texto apenas carga la página.

   POR QUÉ ASÍ Y NO UN SEGUNDO MENSAJE EN EL EDITOR
   - No reemplaza nada: el mensaje del admin no se toca (ni el texto ni el
     link). Si el dueño lo cambia en el editor (el 13 a la noche hay que
     sacar "envíos hasta el 13/12"), este tag sigue andando con el texto
     nuevo sin republicar.
   - LA BARRA NO CAMBIA DE ALTO: el mensaje del admin sigue ocupando su lugar
     (sólo se vuelve transparente) y el de cuotas va encima, centrado. En un
     celular el de Navidad ocupa dos renglones y el de cuotas es más corto:
     con el carrusel del tema la barra subiría y bajaría en cada cambio y
     movería toda la página. Lección del Cyber: la barra pasaba de 55 a 72 px
     y eso movía el contenido 17 px.
     Si algún día el mensaje del admin fuera más corto que el de cuotas, la
     barra toma UNA vez el alto que hace falta y queda fija ahí.
   - Se apaga solo en la fecha FIN; un mensaje cargado en el editor hay que
     acordarse de sacarlo.
   Alternativa sin tag, por si se prefiere: cargar el segundo mensaje en
   Diseño → Editar diseño actual → Barra de anuncio (el tema lo rota con su
   carrusel). Es más simple, pero cambia el alto en celular y no vence solo.
   Si en el editor se carga más de un mensaje, este tag no hace nada (no se
   mete con el carrusel del tema).

   FECHA DE FIN: constante FIN, abajo. Pasada, el tag no muestra nada; si la
   página quedó abierta, saca su mensaje y la barra queda con el del admin.
   Para extender la promo se cambia sólo esa fecha. El texto y el link
   también son constantes. Después del 13-dic conviene PAUSAR la etiqueta.

   LO QUE NO HACE
   - No cambia colores, fuente ni tamaño: hereda los de la barra.
   - No promete cuotas por debajo de $80.000: el mínimo va en el mismo texto.
   - Con "reducir movimiento" activado en el teléfono, cambia sin fundido.

   El CSS viaja acá (#hbn-b6-css). Etiqueta GTM: NUEVA, nombre sugerido
   "Heben - Barra 6 cuotas" (la única con el texto __HBN_BARRA6__).
   Disparador: All Pages.
   ===================================================================== */
(function () {
  "use strict";
  if (window.__HBN_BARRA6__) return;            /* GTM a veces inyecta dos veces */
  window.__HBN_BARRA6__ = 1;

  /* ---- lo único que hay que tocar ---- */
  var MENSAJES = [                              /* horas de Argentina; sin superponer fechas */
    { desde: "2026-12-07T00:00:00-03:00", hasta: "2026-12-18T23:59:59-03:00",
      destacado: "6 CUOTAS SIN INTERÉS", resto: " · VISA Y MASTERCARD · DESDE $100.000", link: "/sale/" },
    { desde: "2026-12-19T00:00:00-03:00", hasta: "2026-12-24T13:00:00-03:00",
      destacado: "¿LO NECESITÁS YA?", resto: " PASÁ POR TU LOCAL HEBEN", link: "/mapa-de-locales/" }
  ];
  var CADA_MS = 4500;                           /* cuánto queda cada mensaje */

  var prueba = (location.search.match(/[?&]hbn_b6=(\d{4}-\d\d-\d\dT\d\d:\d\d)/) || [])[1];
  var corrido = prueba ? new Date(prueba + ":00-03:00").getTime() - Date.now() : 0;
  function vigente() {
    var t = Date.now() + corrido;
    for (var i = 0; i < MENSAJES.length; i++) {
      if (t >= new Date(MENSAJES[i].desde).getTime() && t <= new Date(MENSAJES[i].hasta).getTime()) return MENSAJES[i];
    }
    return null;
  }
  var actual = vigente();
  if (!actual) return;

  var css =
    ".hbn-b6-s{position:relative}" +
    ".hbn-b6-a{transition:opacity .45s ease}" +
    "#hbn-b6{position:absolute;top:0;right:0;bottom:0;left:0;display:flex;align-items:center;justify-content:center;margin:0;padding:0 8px;text-align:center;color:inherit;text-decoration:none;opacity:0;pointer-events:none;transition:opacity .45s ease}" +
    "#hbn-b6 span{display:block}" +
    "#hbn-b6 b{font-weight:700}" +
    ".hbn-b6-on .hbn-b6-a{opacity:0;pointer-events:none}" +
    ".hbn-b6-on #hbn-b6{opacity:1;pointer-events:auto}" +
    "@media (prefers-reduced-motion:reduce){.hbn-b6-a,#hbn-b6{transition:none}}";

  var slide = null, propio = null, reloj = null;

  function apagar() {
    if (reloj) { clearInterval(reloj); reloj = null; }
    if (slide) { slide.classList.remove("hbn-b6-on", "hbn-b6-s"); slide.style.minHeight = ""; }
    if (propio) { propio.remove(); propio = null; }
    window.removeEventListener("resize", medir);
  }
  /* que el mensaje propio entre en el alto de la barra; si no entra, la barra
     toma ese alto y lo conserva (no sube y baja en cada cambio) */
  function medir() {
    if (!slide || !propio) return;
    slide.style.minHeight = "";
    var hace = propio.firstChild ? propio.firstChild.offsetHeight : 0;
    if (hace > slide.offsetHeight) slide.style.minHeight = hace + "px";
  }
  function girar() {
    if (vigente() !== actual || !slide || !document.body.contains(slide)) return apagar();
    slide.classList.toggle("hbn-b6-on");
  }

  var intentos = 0;
  function arrancar() {
    var msgs = document.querySelectorAll(".section-adbar .adbar-message");
    if (!msgs.length) {
      if (++intentos < 50) setTimeout(arrancar, 200);    /* hasta 10 s */
      return;
    }
    if (msgs.length > 1) return;                /* el tema ya rota varios: no meterse */
    slide = msgs[0];
    if (document.getElementById("hbn-b6")) return;

    /* el mensaje del admin: viene como link (lo normal) o como texto pelado */
    var admin = slide.querySelector("a");
    if (!admin) {
      admin = document.createElement("span");
      while (slide.firstChild) admin.appendChild(slide.firstChild);
      slide.appendChild(admin);
      admin.style.display = "block";
    }
    admin.classList.add("hbn-b6-a");

    if (!document.getElementById("hbn-b6-css")) {
      var s = document.createElement("style"); s.id = "hbn-b6-css"; s.textContent = css; document.head.appendChild(s);
    }
    propio = document.createElement("a");
    propio.id = "hbn-b6";
    propio.href = actual.link;
    var caja = document.createElement("span");
    var b = document.createElement("b"); b.textContent = actual.destacado;
    caja.appendChild(b);
    caja.appendChild(document.createTextNode(actual.resto));
    propio.appendChild(caja);
    slide.classList.add("hbn-b6-s");
    slide.appendChild(propio);

    medir();
    window.addEventListener("resize", medir);
    reloj = setInterval(girar, CADA_MS);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", arrancar);
  else arrancar();
})();
