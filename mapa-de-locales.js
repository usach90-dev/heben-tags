/* =====================================================================
   HEBEN · Página "Mapa de Locales" sin app  (v2, 8-dic-2026)

   v2 (8-dic-2026): también se dibuja en las páginas viejas /locales/,
   /locales-mendoza/, /locales-san-juan/ y /locales-san-luis/, que habían
   quedado vacías al desinstalar Leren y seguían recibiendo visitas (unas
   270 por semana sólo /locales-mendoza/, casi todas desde Instagram). En
   las de provincia, esa provincia sale primera y ya abierta.

   Reemplaza al mapa de LerenTools (app paga) en /mapa-de-locales/. Hecho
   con la idea de la página de sucursales de Marea (marea.com.ar/sucursales):
   lista por provincia en acordeón, buscador y mapa de cada local al tocarlo.
   Se le suma "Cerca mío", que ordena los locales por distancia con la
   ubicación del teléfono (sin mapa ni librería: cuenta de Haversine).

   QUÉ DIBUJA (adentro de la sección de contenido de la página)
     · Intro: "Nuestros locales en Mendoza, San Juan y San Luis", SIN número.
       Heben tiene 18 locales, pero acá se listan 17 a propósito: el de San
       Nicolás (Buenos Aires, franquicia) no se promociona (dueño, 8-dic-2026).
       En el resto de la tienda se dice "18 locales".
     · Buscador (nombre, ciudad, dirección o provincia) + botón "Cerca mío".
     · Un acordeón por provincia con la cantidad de locales. Cerrados al
       entrar; el buscador abre los que tienen resultados, "Cerca mío" abre
       el de la provincia más cercana.
     · Tarjeta por local: nombre, dirección, horario, botones "Cómo llegar"
       (link de Google Maps del local, el mismo que estaba cargado en Leren),
       "WhatsApp" (si el local tiene) y "Ver mapa", que abre un Google Maps
       embebido de ese local recién cuando se toca (no se cargan 17 mapas).
     · Datos estructurados (JSON-LD ShoeStore) para que Google muestre los
       locales en el buscador. No se ven en la página.

   ESTÉTICA: la general de la tienda, no la del Cyber. Fuente heredada
   (Onest), negro/gris, y el botón principal toma el color del botón del
   tema por las variables de Rio (--button-background / --button-foreground):
   rojo normalmente, fucsia mientras el dueño lo tenga cambiado por el Cyber.

   LOS DATOS VIVEN ACÁ (lista LOCALES, más abajo). Vienen de lo que estaba
   cargado en Leren el 2-nov-2026 (copia en locales/locales-heben.json), con
   estas correcciones: "Domigos" → "Domingos", horario de Mendoza Centro
   ("Sábados de sábado de...") y espacios dobles. Para agregar, sacar o
   cambiar un local: editar la lista y volver a publicar el tag. (El
   WhatsApp de Patio Alvear no estaba en Leren: lo pasó el dueño el 2-nov.)

   CONVIVENCIA CON LEREN: mientras la app siga instalada, su mapa se saca
   del DOM y además queda oculto por CSS (#lerentoolsMap y
   .lerentools-map-wrapper, por si lo dibuja después). Una vez publicado esto y verificado,
   desinstalar la app desde Mis aplicaciones y avisarles para cortar el fee.

   Etiqueta GTM: nueva, "mapa de locales". Disparador: Page View con
   Page Path que contenga /mapa-de-locales (el tag igual verifica la URL
   y no hace nada en otra página, así que con All Pages también anda).
   ===================================================================== */
(function () {
  "use strict";

  if (window.__HBN_LOCALES__) return;
  /* páginas donde se dibuja, y qué provincia va primera y abierta (null = todas cerradas) */
  var RUTAS = { "/mapa-de-locales": null, "/locales": null, "/locales-mendoza": "Mendoza",
                "/locales-san-juan": "San Juan", "/locales-san-luis": "San Luis" };
  var RUTA = location.pathname.replace(/\/+$/, "");
  if (!Object.prototype.hasOwnProperty.call(RUTAS, RUTA)) return;
  var ABRIR = RUTAS[RUTA];
  window.__HBN_LOCALES__ = 1;

  /* ---- datos ------------------------------------------------------- */
  var LOCALES = [
    { id: 1, nombre: "Guaymallén", prov: "Mendoza", ciudad: "Guaymallén", dir: "Av. de Acceso Este 3820",
      horario: "Lunes a sábados de 9 a 21 hs · Domingos y feriados de 17 a 21 hs",
      lat: -32.90369176, lng: -68.79409612, wa: "5492616112929", maps: "https://share.google/2UvuSGXRrWE3Me4eQ" },
    { id: 2, nombre: "Palmares", prov: "Mendoza", ciudad: "Godoy Cruz", dir: "Av. San Martín Sur 2600",
      horario: "Lunes a sábados de 9 a 21 hs · Domingos y feriados de 17 a 21 hs",
      lat: -32.95480993, lng: -68.85644363, wa: "5492616113322", maps: "https://maps.app.goo.gl/D2PJjNzfhACFnqg69" },
    { id: 3, nombre: "Mendoza Centro", prov: "Mendoza", ciudad: "Mendoza", dir: "Olascoaga 1084",
      horario: "Lunes a viernes de 9 a 20 hs · Sábados de 9 a 14 y de 16 a 20 hs",
      lat: -32.88827380, lng: -68.85388213, wa: "5492616113883", maps: "https://maps.app.goo.gl/8LPeQoA4cjqBafr58" },
    { id: 4, nombre: "Maipú", prov: "Mendoza", ciudad: "Maipú", dir: "Pres. Juan Domingo Perón 127",
      horario: "Lunes a sábados de 9 a 13 y de 17 a 21 hs",
      lat: -32.98263148, lng: -68.78791309, wa: "5492616409376", maps: "https://maps.app.goo.gl/hz8k55N9cBeHVMGi9" },
    { id: 5, nombre: "San Martín", prov: "Mendoza", ciudad: "San Martín", dir: "25 de Mayo 426",
      horario: "Lunes a sábados de 9 a 13 y de 16:30 a 20:30 hs",
      lat: -33.08808313, lng: -68.47511671, wa: "5492616113344", maps: "https://maps.app.goo.gl/8zwgAUH5FUKUBYdZ7" },
    { id: 6, nombre: "Luján de Cuyo", prov: "Mendoza", ciudad: "Luján de Cuyo", dir: "España 210",
      horario: "Lunes a sábados de 9 a 13 y de 16:30 a 20:30 hs",
      lat: -33.03670640, lng: -68.88239522, wa: "5492613352178", maps: "https://maps.app.goo.gl/skx8bh2CiHz13xhz8" },
    { id: 7, nombre: "General Alvear", prov: "Mendoza", ciudad: "General Alvear", dir: "Manuel Belgrano 98",
      horario: "Lunes a sábados de 9 a 12:30 y de 17 a 21 hs",
      lat: -34.97684788, lng: -67.69093159, wa: "5492625460426", maps: "https://maps.app.goo.gl/MwzqnetQCw3gHJrv6" },
    { id: 8, nombre: "San Rafael", prov: "Mendoza", ciudad: "San Rafael", dir: "Dr. Carlos Pellegrini 56",
      horario: "Lunes a sábados de 9 a 13 y de 17 a 21 hs",
      lat: -34.61505487, lng: -68.33082041, wa: "5492616963013", maps: "https://maps.app.goo.gl/w5YdYqSGxbM5f4if9" },
    { id: 9, nombre: "Bombal", prov: "Mendoza", ciudad: "Mendoza", dir: "Av. Peltier 50",
      horario: "Lunes a viernes de 9 a 17 hs · Sábados de 9 a 14 hs",
      lat: -32.89950620, lng: -68.84220949, wa: "5492612350261", maps: "https://maps.app.goo.gl/p9h42qCSaR8xG6Eu8" },
    { id: 10, nombre: "Tunuyán", prov: "Mendoza", ciudad: "Tunuyán", dir: "San Martín 976",
      horario: "Lunes a sábados de 9 a 13 y de 17 a 21 hs",
      lat: -33.57977921, lng: -69.01643209, wa: "5492622442645", maps: "https://maps.app.goo.gl/wqMW2cFGaGQwGoNJA" },
    { id: 11, nombre: "Hiper Libertad", prov: "San Juan", ciudad: "San Juan", dir: "Scalabrini Ortiz y Av. Circunvalación, Centro Comercial Libertad, local 18",
      horario: "Lunes a domingos de 10 a 22 hs",
      lat: -31.52068450, lng: -68.54097727, wa: "5492644598444", maps: "https://maps.app.goo.gl/K3FFeLPhKguNEEVt8" },
    { id: 12, nombre: "Espacio San Juan Shopping", prov: "San Juan", ciudad: "San Juan", dir: "Ignacio de la Roza Oeste 806",
      horario: "Lunes a domingos de 10 a 22 hs",
      lat: -31.53992782, lng: -68.57266644, wa: "5492644833636", maps: "https://maps.app.goo.gl/Ch3MkLEd2QdKLX8G8" },
    { id: 13, nombre: "Centro (Peatonal Rivadavia)", prov: "San Juan", ciudad: "San Juan", dir: "Rivadavia Este 133",
      horario: "Lunes a sábados de 9 a 13 y de 17:30 a 21:30 hs",
      lat: -31.53667366, lng: -68.52381902, wa: "5492645512385", maps: "https://maps.app.goo.gl/gLhdeofPNU65TjXH7" },
    { id: 14, nombre: "Patio Alvear", prov: "San Juan", ciudad: "San Juan", dir: "Av. Libertador Gral. San Martín 1826",
      horario: "Todos los días de 10 a 22 hs",
      lat: -31.53189380, lng: -68.55177980, wa: "5492643171311", maps: "https://maps.app.goo.gl/QGnm3vUEf2ytFM8w7" },
    { id: 15, nombre: "Santa Lucía", prov: "San Juan", ciudad: "Santa Lucía", dir: "Colón 159 sur",
      horario: "Lunes a sábados de 10 a 14 y de 17:30 a 21:30 hs",
      lat: -31.53562904, lng: -68.49314802, wa: "5492645181680", maps: "https://maps.app.goo.gl/eBTtAT4Gjqa4pb2c8" },
    { id: 16, nombre: "San Luis Shopping", prov: "San Luis", ciudad: "San Luis", dir: "Av. Juan Gilberto Funes 260",
      horario: "Lunes a domingos de 10 a 22 hs",
      lat: -33.30613467, lng: -66.32234494, wa: "5492665100095", maps: "https://maps.app.goo.gl/foW4G9gYTZXYbhAd6" },
    { id: 17, nombre: "Villa Mercedes", prov: "San Luis", ciudad: "Villa Mercedes", dir: "Pedernera 410",
      horario: "Lunes a sábados de 9 a 13 y de 17 a 21 hs",
      lat: -33.68525689, lng: -65.46615309, wa: "5492657395483", maps: "https://maps.app.goo.gl/QvdV3cnVpbc2RMAT7" }
  ];
  var PROVINCIAS = ["Mendoza", "San Juan", "San Luis"];
  if (ABRIR) PROVINCIAS = [ABRIR].concat(PROVINCIAS.filter(function (p) { return p !== ABRIR; }));

  /* ---- estilos ----------------------------------------------------- */
  var CSS =
    "#lerentoolsMap,.lerentools-map-wrapper{display:none!important}" +
    ".hbn-loc{max-width:860px;color:#111}" +
    ".hbn-loc-intro{margin:0 0 18px;font-size:15px;line-height:1.5;color:#444}" +
    ".hbn-loc-tools{display:flex;gap:8px;margin:0 0 20px}" +
    ".hbn-loc-q{flex:1;min-width:0;height:46px;padding:0 14px;border:1px solid #cfcfcf;border-radius:4px;font:inherit;font-size:15px;background:#fff;color:#111}" +
    ".hbn-loc-q:focus{outline:0;border-color:#111}" +
    ".hbn-loc-cerca{flex:0 0 auto;height:46px;padding:0 16px;border:1px solid #111;border-radius:4px;background:#fff;color:#111;font:inherit;font-size:13px;font-weight:600;letter-spacing:.04em;cursor:pointer;white-space:nowrap}" +
    ".hbn-loc-cerca:hover{background:#111;color:#fff}" +
    ".hbn-loc-cerca[disabled]{opacity:.5;cursor:default}" +
    ".hbn-loc-msg{margin:-10px 0 16px;font-size:13px;color:#666}" +
    ".hbn-loc-prov{border:1px solid #e3e3e3;border-radius:4px;margin:0 0 10px;background:#fff}" +
    ".hbn-loc-prov summary{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:16px 18px;cursor:pointer;list-style:none;font-size:15px;font-weight:700;letter-spacing:.08em;text-transform:uppercase}" +
    ".hbn-loc-prov summary::-webkit-details-marker{display:none}" +
    ".hbn-loc-prov summary span{font-size:13px;font-weight:400;letter-spacing:0;text-transform:none;color:#666;white-space:nowrap}" +
    ".hbn-loc-prov summary span:after{content:'+';display:inline-block;margin-left:12px;font-size:18px;line-height:1;color:#111}" +
    ".hbn-loc-prov[open] summary span:after{content:'\\2013'}" +
    ".hbn-loc-list{display:grid;grid-template-columns:1fr;gap:10px;padding:0 10px 10px}" +
    ".hbn-loc-card{border:1px solid #ececec;border-radius:4px;padding:16px;background:#fafafa}" +
    ".hbn-loc-card h3{margin:0 0 4px;font-size:16px;font-weight:700;letter-spacing:.02em;display:flex;justify-content:space-between;gap:10px;align-items:baseline}" +
    ".hbn-loc-dist{font-size:12px;font-weight:600;color:#111;background:#fff;border:1px solid #e3e3e3;border-radius:3px;padding:2px 7px;white-space:nowrap}" +
    ".hbn-loc-card p{margin:0 0 4px;font-size:14px;line-height:1.5;color:#333}" +
    ".hbn-loc-hor{color:#666!important;font-size:13px!important}" +
    ".hbn-loc-acts{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}" +
    ".hbn-loc-btn,.hbn-loc-btn2{display:inline-flex;align-items:center;justify-content:center;flex:1 1 auto;height:38px;padding:0 8px;border-radius:4px;font:inherit;font-size:11px;font-weight:600;letter-spacing:.05em;white-space:nowrap;text-transform:uppercase;text-decoration:none!important;cursor:pointer}" +
    ".hbn-loc-btn{background:var(--button-background,#c41828);color:var(--button-foreground,#fff)!important;border:1px solid transparent}" +
    ".hbn-loc-btn:hover{opacity:.85}" +
    ".hbn-loc-btn2{background:#fff;color:#111!important;border:1px solid #bbb}" +
    ".hbn-loc-btn2:hover{border-color:#111}" +
    ".hbn-loc-map{margin-top:12px}" +
    ".hbn-loc-map iframe{display:block;width:100%;height:260px;border:0;border-radius:4px}" +
    ".hbn-loc-none{margin:10px 0;font-size:14px;color:#666}" +
    "@media(min-width:768px){" +
      ".hbn-loc-intro{font-size:16px}" +
      ".hbn-loc-btn,.hbn-loc-btn2{flex:0 0 auto}" +
      ".hbn-loc-btn,.hbn-loc-btn2{padding:0 14px;font-size:12px;letter-spacing:.08em}" +
      ".hbn-loc-list{grid-template-columns:1fr 1fr;padding:0 14px 14px}" +
      ".hbn-loc-map iframe{height:300px}" +
    "}";

  /* ---- utilidades -------------------------------------------------- */
  function el(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }
  function plano(s) {            /* minúsculas y sin acentos, para buscar */
    return (s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  }
  function kmEntre(a, b, c, d) {  /* Haversine, en km */
    var R = 6371, r = Math.PI / 180;
    var x = Math.sin((c - a) * r / 2), y = Math.sin((d - b) * r / 2);
    var h = x * x + Math.cos(a * r) * Math.cos(c * r) * y * y;
    return 2 * R * Math.asin(Math.sqrt(h));
  }
  function textoKm(km) {
    return km < 1 ? "a " + Math.round(km * 1000) + " m" :
           km < 10 ? "a " + km.toFixed(1).replace(".", ",") + " km" : "a " + Math.round(km) + " km";
  }
  function linkMaps(l) {
    return l.maps || ("https://www.google.com/maps/search/?api=1&query=" + l.lat + "," + l.lng);
  }

  /* ---- tarjeta de un local ----------------------------------------- */
  function tarjeta(l) {
    var card = el("article", "hbn-loc-card");
    card.setAttribute("data-busca", plano(l.nombre + " " + l.ciudad + " " + l.dir + " " + l.prov + " heben"));
    var h = el("h3", null, "Heben " + l.nombre);
    var dist = el("span", "hbn-loc-dist");
    dist.hidden = true;
    h.appendChild(dist);
    card.appendChild(h);
    card.appendChild(el("p", "hbn-loc-dir", l.dir + ", " + l.ciudad));
    card.appendChild(el("p", "hbn-loc-hor", l.horario));

    var acts = el("div", "hbn-loc-acts");
    var ir = el("a", "hbn-loc-btn", "Cómo llegar");
    ir.href = linkMaps(l); ir.target = "_blank"; ir.rel = "noopener";
    acts.appendChild(ir);
    if (l.wa) {
      var wa = el("a", "hbn-loc-btn2", "WhatsApp");
      wa.href = "https://wa.me/" + l.wa; wa.target = "_blank"; wa.rel = "noopener";
      acts.appendChild(wa);
    }
    var ver = el("button", "hbn-loc-btn2 hbn-loc-ver", "Ver mapa");
    ver.type = "button";
    acts.appendChild(ver);
    card.appendChild(acts);

    var mapa = el("div", "hbn-loc-map");
    mapa.hidden = true;
    card.appendChild(mapa);
    ver.addEventListener("click", function () {
      if (!mapa.firstChild) {
        var f = document.createElement("iframe");
        f.loading = "lazy";
        f.title = "Mapa de Heben " + l.nombre;
        f.referrerPolicy = "no-referrer-when-downgrade";
        f.src = "https://www.google.com/maps?q=" + l.lat + "," + l.lng + "&z=16&hl=es&output=embed";
        mapa.appendChild(f);
      }
      mapa.hidden = !mapa.hidden;
      ver.textContent = mapa.hidden ? "Ver mapa" : "Cerrar";
    });
    card._local = l;
    card._dist = dist;
    return card;
  }

  /* ---- armado ------------------------------------------------------ */
  function armar(cont) {
    var st = el("style"); st.id = "hbn-loc-css"; st.textContent = CSS;
    document.head.appendChild(st);

    var raiz = el("div", "hbn-loc");
    raiz.appendChild(el("p", "hbn-loc-intro",
      "Nuestros locales en Mendoza, San Juan y San Luis. Buscá por ciudad o dirección, o encontrá el que te quede más cerca."));

    var tools = el("div", "hbn-loc-tools");
    var q = el("input", "hbn-loc-q");
    q.type = "search"; q.autocomplete = "off"; q.placeholder = "Ej.: Maipú, San Rafael o Rivadavia";
    q.setAttribute("aria-label", "Buscar local");
    var cerca = el("button", "hbn-loc-cerca", "Cerca mío"); cerca.type = "button";
    tools.appendChild(q); tools.appendChild(cerca);
    raiz.appendChild(tools);
    var msg = el("p", "hbn-loc-msg"); msg.hidden = true;
    raiz.appendChild(msg);

    var grupos = {};
    PROVINCIAS.forEach(function (p) {
      var det = el("details", "hbn-loc-prov");
      var sum = el("summary", null, p);
      var n = LOCALES.filter(function (l) { return l.prov === p; }).length;
      sum.appendChild(el("span", null, n + (n === 1 ? " local" : " locales")));
      det.appendChild(sum);
      var lista = el("div", "hbn-loc-list");
      LOCALES.filter(function (l) { return l.prov === p; }).forEach(function (l) { lista.appendChild(tarjeta(l)); });
      det.appendChild(lista);
      raiz.appendChild(det);
      if (p === ABRIR) det.open = true;
      grupos[p] = { det: det, lista: lista, sum: sum };
    });
    var nada = el("p", "hbn-loc-none", "No encontramos locales para esa búsqueda."); nada.hidden = true;
    raiz.appendChild(nada);
    cont.appendChild(raiz);

    /* buscador */
    var abiertosAntes = null;
    q.addEventListener("input", function () {
      var t = plano(q.value.trim());
      var hay = 0;
      if (t && abiertosAntes === null) {
        abiertosAntes = PROVINCIAS.map(function (p) { return grupos[p].det.open; });
      }
      PROVINCIAS.forEach(function (p, i) {
        var g = grupos[p], visibles = 0;
        Array.prototype.forEach.call(g.lista.children, function (c) {
          var ok = !t || c.getAttribute("data-busca").indexOf(t) > -1;
          c.hidden = !ok; if (ok) visibles++;
        });
        g.det.hidden = t ? visibles === 0 : false;
        if (t) g.det.open = visibles > 0;
        else if (abiertosAntes) g.det.open = abiertosAntes[i];
        hay += visibles;
      });
      if (!t) abiertosAntes = null;
      nada.hidden = !t || hay > 0;
    });

    /* cerca mío */
    cerca.addEventListener("click", function () {
      if (!navigator.geolocation) { msg.hidden = false; msg.textContent = "Tu navegador no comparte la ubicación."; return; }
      cerca.disabled = true; cerca.textContent = "Buscando…";
      navigator.geolocation.getCurrentPosition(function (pos) {
        var la = pos.coords.latitude, lo = pos.coords.longitude, masCerca = null;
        PROVINCIAS.forEach(function (p) {
          var g = grupos[p];
          var cards = Array.prototype.slice.call(g.lista.children);
          cards.forEach(function (c) {
            c._km = kmEntre(la, lo, c._local.lat, c._local.lng);
            c._dist.textContent = textoKm(c._km); c._dist.hidden = false;
            if (!masCerca || c._km < masCerca._km) masCerca = c;
          });
          cards.sort(function (a, b) { return a._km - b._km; });
          cards.forEach(function (c) { g.lista.appendChild(c); });
          g._min = cards.length ? cards[0]._km : 1e9;
        });
        /* provincias ordenadas por su local más cercano; la más cercana abierta */
        PROVINCIAS.slice().sort(function (a, b) { return grupos[a]._min - grupos[b]._min; })
          .forEach(function (p, i) { raiz.insertBefore(grupos[p].det, nada); grupos[p].det.open = i === 0; });
        msg.hidden = false;
        msg.textContent = "Ordenados por distancia. El más cercano: Heben " + masCerca._local.nombre + ", " + textoKm(masCerca._km) + ".";
        cerca.disabled = false; cerca.textContent = "Cerca mío";
        masCerca.scrollIntoView({ behavior: "smooth", block: "center" });
      }, function () {
        msg.hidden = false; msg.textContent = "No pudimos leer tu ubicación. Podés buscar por ciudad o dirección.";
        cerca.disabled = false; cerca.textContent = "Cerca mío";
      }, { timeout: 10000, maximumAge: 300000 });
    });

    /* datos estructurados para Google */
    var ld = el("script"); ld.type = "application/ld+json";
    ld.textContent = JSON.stringify(LOCALES.map(function (l) {
      return { "@context": "https://schema.org", "@type": "ShoeStore", "name": "Heben " + l.nombre,
        "address": { "@type": "PostalAddress", "streetAddress": l.dir, "addressLocality": l.ciudad, "addressRegion": l.prov, "addressCountry": "AR" },
        "geo": { "@type": "GeoCoordinates", "latitude": l.lat, "longitude": l.lng },
        "telephone": l.wa ? "+" + l.wa : undefined, "url": "https://heben.com.ar/mapa-de-locales/", "parentOrganization": { "@type": "Organization", "name": "Heben" } };
    }));
    document.head.appendChild(ld);
  }

  var intentos = 0;
  function arrancar() {
    var cont = document.querySelector(".user-content .container-fluid");
    if (!cont) {
      if (++intentos < 50) return setTimeout(arrancar, 200);
      return;
    }
    /* lo que haya dibujado Leren (hasta que se desinstale la app) */
    Array.prototype.forEach.call(document.querySelectorAll("#lerentoolsMap, .lerentools-map-wrapper"), function (v) {
      var fila = v.closest(".row"); (fila || v).remove();
    });
    armar(cont);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", arrancar);
  else arrancar();
})();
