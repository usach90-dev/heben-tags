/* HEBEN · Zapato más grande en la tarjeta (grillas, celular) · v1 (29-dic-2026)

   QUÉ HACE
   Las fotos de portada son cuadradas con el zapato de perfil y mucho blanco: el
   zapato ocupa en promedio 75% del ancho y 35% del alto (medido sobre 192 fotos).
   Este tag agranda la foto dentro de su misma caja hasta que el zapato llega casi a
   los bordes. La tarjeta mide lo mismo: no cambia el alto ni cuántos productos
   entran por pantalla. Pedido de Alan del 29-dic-2026 ("las fotos quedan muy chicas").

   CÓMO SABE CUÁNTO AGRANDAR
   Cada foto tiene su ajuste: un zoom parejo corta botas y modelos altos.
     · TABLA trae, para las portadas medidas, dónde está el zapato dentro de la foto
       [izquierda, arriba, derecha, abajo] en %, por los primeros 12 caracteres del
       código que Tienda Nube le pone al archivo. Sin espera ni salto.
     · Si la foto no está en la tabla (producto nuevo, segunda foto del carrusel),
       baja la versión de 100 px de la misma foto (menos de 1 KB; el CDN lo permite
       con Access-Control-Allow-Origin: *), busca el zapato contra el fondo y guarda
       el resultado en localStorage (hbn_fz) para no repetirlo.
   Se agranda desde el punto de apoyo del zapato (centro, abajo), así crece hacia
   arriba y a los costados y no pisa la pastilla de estrellas.

   CUIDADOS
     · Tope 1,30x. Nunca achica.
     · Ningún zapato crece por encima del 28% superior de la foto, que es donde van
       las etiquetas ("19% OFF", "6 cuotas"). Las sandalias ni se acercan; las botas
       y botinetas quedan como están o casi.
     · Fotos que no son de fondo liso (con modelo, de producción): no se tocan.
     · Se escala la <img>, conservando el centrado que ya le pone el tema (ver
       aplicar). Escalar el contenedor no sirve: en el home la tarjeta no tiene
       carrusel y el contenedor de la foto es un link sin tamaño. El clip-path
       recorta la foto a su caja original para que no tape a la de al lado.
     · Sólo celular (SOLO_CELULAR). En computadora la tarjeta es más grande y nadie
       se quejó.

   PARA APAGARLO: pausar la etiqueta. No guarda nada salvo la caché hbn_fz. */
(function () {
  if (window.__HBN_FZ) return;
  window.__HBN_FZ = 1;

  var SOLO_CELULAR = true;
  var TOPE = 1.30, MARGEN = 0.96, TECHO = 0.28;
  var TABLA = {"e8f2c8327e1a":[12,51,87,82],"283cb247596d":[30,8,70,83],"4e4e6651b103":[11,50,89,80],"b50bd1f30eea":[10,48,89,82],"0bd726450a25":[12,47,87,81],"49557a3690fd":[11,47,88,81],"77455d3136c1":[12,47,87,83],"c1517e53e24f":[12,54,88,88],"4c2f35f385a4":[12,46,88,85],"3cd6dc815966":[11,54,88,80],"5454576ffc53":[12,54,88,82],"e0a8ff446b2e":[12,55,88,87],"9baaf2e4b98c":[11,51,89,83],"6239973fa301":[13,54,87,80],"55bbaafbea54":[11,54,89,81],"5c8cea208927":[10,48,90,82],"2a3cbc34d440":[11,54,89,81],"5c7ca443c6d6":[12,56,88,87],"a0b0be92f7af":[12,24,88,81],"a5acbacc1201":[11,54,89,81],"5100aa17634e":[12,58,88,84],"c84a80e89e82":[12,57,88,84],"fd91a2d8d104":[10,49,90,81],"efd0918856cb":[12,57,88,85],"ea48918fa462":[12,57,88,85],"3a8d7d5e7818":[12,56,88,86],"f65c4b92fa2e":[11,48,88,83],"0fe9e01fb080":[12,47,87,84],"b57ef9c51fee":[12,55,87,84],"3bc73513761f":[12,54,87,83],"0ec0bd2c60a1":[10,43,89,82],"bc9157567d65":[12,47,87,83],"fc229dec83ee":[11,42,88,77],"9148c1990771":[12,50,87,83],"1eb6860b0182":[12,47,87,83],"3f91a0390706":[12,48,87,84],"2ec13b569fe5":[12,49,88,81],"691dcc37666a":[12,56,88,87],"6d5ebcd6f59a":[12,50,88,83],"2b21926ffce4":[13,32,87,78],"c06aedbc2136":[13,37,87,85],"f0af3db0e572":[10,49,89,82],"66befff01a56":[12,52,87,83],"49c4c3943748":[10,47,90,78],"1c431a840b5c":[12,37,87,84],"14e98e97451c":[11,45,88,83],"47506f8fed39":[12,49,87,84],"1533b6ec5af4":[26,6,74,84],"af84b7bcc722":[11,51,89,84],"8361ad1b6517":[10,48,90,82],"77f244f685dc":[10,39,89,82],"01fbe513afe1":[10,47,89,84],"520b4f64767b":[12,37,87,83],"da4d00cdfcdd":[12,46,87,83],"1626df9dc7df":[12,39,87,83],"132053f1e6f4":[11,48,88,82],"82f79c8f912f":[12,42,87,83],"ed8dfe372945":[12,22,87,83],"f2b51169d0a2":[12,57,88,86],"451fc69c3f8f":[12,47,87,74],"8dbbf2df1028":[11,48,88,82],"f2199b965aa0":[12,56,88,87],"9a9049b3296a":[11,44,89,81],"9ae30a20d292":[12,53,88,89],"91dca2126a19":[12,48,87,83],"345f60a0e095":[12,42,87,83],"28702c92c821":[12,36,88,71],"422b05cfeaf7":[12,58,88,81],"3f4b986b22b2":[11,52,89,83],"83adb5a796fa":[12,57,88,84],"da1e214108f2":[13,50,87,83],"45ce1ab6cf39":[11,50,89,81],"c6c2366a0f31":[11,43,89,83],"8a5ca4e4469e":[12,48,88,82],"4e957d5fa9e4":[14,20,86,79],"e2a6facc80f3":[12,54,87,83],"661a4d04d213":[18,22,77,87],"2f80de46ecf1":[13,54,87,81],"c780cecb6063":[12,52,87,83],"b904a37c519d":[12,41,87,83],"e8b438dd0643":[12,35,87,83],"5f1a02d3b613":[11,44,89,82],"64b711fa1cb0":[12,50,87,78],"55d681d90d2f":[11,21,89,79],"b697701c663f":[11,51,89,84],"d86fc79b5ceb":[12,51,87,84],"bb199f21f9e3":[12,50,87,83],"581ea40cafe8":[11,51,89,83],"8685443576fe":[12,54,87,84],"832a23ee5d28":[13,32,87,77],"400dd815dfdd":[10,52,90,84],"33cc05b6f277":[12,25,87,83],"d86b059786f8":[12,52,87,83],"e00b3155126c":[11,55,88,83],"d73a263e32be":[12,52,87,83],"9007c08d5bc8":[11,52,89,83],"3c174b99cc0a":[12,47,87,83],"b8c15c9827d6":[13,54,87,81],"c4754b8cb541":[11,51,89,84],"1dc5febfd5b1":[0,0,75,82],"af78d23f3cd0":[12,24,87,84],"3094d13aa3d5":[11,58,88,82],"27478d99edfd":[10,48,90,83],"cb11be33f9db":[11,15,89,79],"ed3e1f8807ad":[12,57,88,86],"abe1fe92d878":[12,53,88,82],"5d1d12da7f9a":[11,50,88,80],"e7341fce0a60":[11,50,89,83],"fbef0b45f8f4":[12,56,87,83],"79d6d185a9d0":[11,35,89,79],"e2dfb26260fa":[12,52,88,83],"47141d1e8e79":[28,10,71,83],"d26f972acd15":[11,52,88,84],"99daba1f7d3e":[10,43,89,82],"58a7f46db393":[12,34,87,84],"5a17304a3088":[12,53,87,83],"cb32cff139b6":[12,49,87,82],"dd56aa059e2a":[12,51,87,83],"accbf51a1f21":[12,57,87,83],"7ad9349ed71b":[12,50,87,83],"af8d8d2603dc":[11,44,89,81],"64b64639b016":[12,53,87,83],"b41b93c9c1b7":[11,46,88,84],"0dab4c9fbeaf":[12,32,88,86],"c11d6e6b3d74":[12,44,87,83],"82f0a9eb1768":[12,43,88,82],"46364268c198":[13,30,87,79],"41f5476957eb":[12,46,87,83],"f115d8d5d428":[12,25,87,83],"36a7d57055a2":[12,34,87,83],"e883a84bb3cf":[12,37,88,84],"2cafe5a9218c":[12,45,87,82],"6a08766b1f04":[12,46,87,82],"f4961bbf8f1d":[11,47,89,88],"a1fd6ec79ace":[17,10,82,81],"3222638cd258":[12,59,88,82],"7412bbd19e60":[12,52,87,83],"37f79a523c86":[12,54,87,82],"15dfa7a72e96":[11,36,89,82],"3c19100b3ac7":[13,49,87,83],"8215f1b228aa":[12,52,87,84],"1a88bf960b91":[12,43,88,83],"4efe7884dc94":[12,37,87,83],"d0b36101ea17":[12,48,88,83],"d6b99276bacc":[12,53,87,83],"9114d3ae5375":[10,15,90,77],"a5370ba267f4":[18,10,82,80],"c061046d2cc5":[25,8,75,90],"8760599bc21e":[12,26,88,84],"dc696876db4c":[13,20,87,78],"0d59b69bfaad":[12,31,87,83],"520602abe991":[12,38,87,83],"c18de3956fcd":[12,39,87,83],"a77fce968818":[10,46,89,84],"af50a951a8cb":[12,43,87,83],"0f74119dfb91":[12,46,86,84],"099a850a3d97":[12,46,87,82],"1dd4cea52335":[12,9,87,86],"4f0fe84ba5ba":[11,52,88,83],"2b1357bcd3b4":[11,52,88,83],"a700e1e3ee54":[11,47,87,83],"a60d0fae1d93":[13,56,87,79],"60bee9c04f19":[12,26,87,83],"332f64de142d":[12,54,87,83],"8189913d9d72":[25,7,75,83],"ad98df7cf2cd":[11,52,89,83],"cbfc31b647c4":[12,55,87,85],"5f9fff24860e":[12,56,87,82],"952d97c56639":[12,49,87,84],"f22d24ee62ce":[9,38,91,83],"6355a1e1b396":[12,50,87,83],"b12ba5487141":[12,48,87,83],"6e8f1413a113":[12,32,87,82],"5d92cc15b4d1":[19,12,80,84],"1e76783c2b5c":[12,43,87,83],"c8a066dc5203":[12,36,87,85],"a6a222888316":[10,54,89,76],"2c9eb9e14c82":[12,50,87,83],"f4ed0e613257":[13,32,86,78],"9ce36ac8eae4":[12,47,87,83],"ed54faf6eaab":[24,5,76,90],"b17eab1c0db0":[13,47,87,84],"a18193764ca9":[11,53,89,82],"f0d05416ac73":[12,55,87,83],"b3e31ca6609d":[9,39,90,82],"794f8586ff91":[12,51,87,84],"cc4ddf65b6cd":[9,49,90,82],"fa548c8fbd56":[13,54,87,83],"ff2ec58fb646":[24,7,76,93],"29bc61976386":[12,53,87,83],"8f1640d84561":[12,44,87,83],"8e18909bd228":[12,58,88,83]};

  if (SOLO_CELULAR && !(window.matchMedia && window.matchMedia("(max-width: 767px)").matches)) return;

  var cache = {};
  try { cache = JSON.parse(localStorage.getItem("hbn_fz") || "{}") || {}; } catch (e) { cache = {}; }
  var guardarLuego;
  function guardar() {
    clearTimeout(guardarLuego);
    guardarLuego = setTimeout(function () {
      try {
        var ks = Object.keys(cache);
        if (ks.length > 500) ks.slice(0, ks.length - 500).forEach(function (k) { delete cache[k]; });
        localStorage.setItem("hbn_fz", JSON.stringify(cache));
      } catch (e) {}
    }, 800);
  }

  function fuente(img) {
    return img.getAttribute("data-srcset") || img.getAttribute("srcset") || img.currentSrc || img.src || "";
  }
  function clave(img) {
    var m = /-([0-9a-f]{32})-\d+-\d+\.(?:webp|jpe?g|png)/i.exec(fuente(img));
    return m ? m[1].slice(0, 12) : null;
  }
  function chica(img) {
    var m = /((?:https?:)?\/\/[^\s,]+-[0-9a-f]{32})-\d+-\d+\.(webp|jpe?g|png)/i.exec(fuente(img));
    return m ? (m[1].indexOf("//") === 0 ? "https:" + m[1] : m[1]) + "-100-0." + m[2] : null;
  }

  /* caja = [x0,y0,x1,y1] en %; 0 = no tocar */
  function aplicar(img, caja) {
    if (!caja) return;
    var x0 = caja[0] / 100, y0 = caja[1] / 100, x1 = caja[2] / 100, y1 = caja[3] / 100;
    var fw = x1 - x0, fh = y1 - y0, cx = (x0 + x1) / 2;
    if (fw <= 0.05 || fh <= 0.05) return;
    var z = Math.min(TOPE, MARGEN / fw, (y1 - TECHO) / fh);
    if (cx - x0 > 0) z = Math.min(z, (cx - 0.02) / (cx - x0));
    if (x1 - cx > 0) z = Math.min(z, (0.98 - cx) / (x1 - cx));
    if (!(z > 1.04)) return;
    /* La <img> del tema ya viene centrada con un translate propio (clase
       img-absolute-centered: -50% de costado). Hay que conservarlo: se escribe
       primero ese translate y después el scale, así el zoom se hace sobre la foto y
       recién ahí se centra. */
    var previo = "";
    var ct = window.getComputedStyle(img).transform;
    if (ct && ct !== "none") {
      var m = /matrix\(([^)]+)\)/.exec(ct);
      var v = m ? m[1].split(",").map(parseFloat) : null;
      if (!v || Math.abs(v[0] - 1) > 0.01 || Math.abs(v[3] - 1) > 0.01 || Math.abs(v[1]) > 0.01 || Math.abs(v[2]) > 0.01) return;  /* ya tiene otro efecto: no tocar */
      var w = img.offsetWidth, h = img.offsetHeight;
      if (!w || !h) return;
      /* el corrimiento del tema es 0 o -50% del tamaño de la foto en cada eje (hoy:
         -50% de costado y 0 de alto). Cualquier otra cosa no la conozco: no tocar. */
      var px = v[4] / w * 100, py = v[5] / h * 100;
      var tx = Math.abs(px + 50) < 1.5 ? -50 : (Math.abs(px) < 1.5 ? 0 : null);
      var ty = Math.abs(py + 50) < 1.5 ? -50 : (Math.abs(py) < 1.5 ? 0 : null);
      if (tx === null || ty === null) return;
      if (tx || ty) previo = "translate(" + tx + "%," + ty + "%) ";
    }
    var k = 1 - 1 / z;
    /* con "important": el tema fija el transform de esta imagen con !important y un
       estilo en línea común no le gana */
    img.style.setProperty("transform-origin", (cx * 100).toFixed(1) + "% " + (y1 * 100).toFixed(1) + "%", "important");
    img.style.setProperty("transform", previo + "scale(" + z.toFixed(3) + ")", "important");
    /* recorte a la caja original, para no tapar la foto de al lado en el carrusel */
    img.style.clipPath = "inset(" + (y1 * k * 100).toFixed(2) + "% " + ((1 - cx) * k * 100).toFixed(2) + "% " +
      ((1 - y1) * k * 100).toFixed(2) + "% " + (cx * k * 100).toFixed(2) + "%)";
    img.setAttribute("data-hbn-fz", z.toFixed(2));
  }

  var lienzo;
  function medir(img, k) {
    var url = chica(img);
    if (!url) return;
    var im = new Image();
    im.crossOrigin = "anonymous";
    im.onload = function () {
      try {
        var N = 64;
        lienzo = lienzo || document.createElement("canvas");
        lienzo.width = N; lienzo.height = N;
        var c = lienzo.getContext("2d", { willReadFrequently: true });
        c.fillStyle = "#fff"; c.fillRect(0, 0, N, N);
        c.drawImage(im, 0, 0, N, N);
        var d = c.getImageData(0, 0, N, N).data;
        function px(x, y) { var i = (y * N + x) * 4; return [d[i], d[i + 1], d[i + 2]]; }
        var esq = [px(1, 1), px(N - 2, 1), px(1, N - 2), px(N - 2, N - 2)];
        var fondo = [0, 1, 2].map(function (j) { return esq.map(function (e) { return e[j]; }).sort(function (a, b) { return a - b; })[1]; });
        var liso = esq.every(function (e) { return Math.max(Math.abs(e[0] - fondo[0]), Math.abs(e[1] - fondo[1]), Math.abs(e[2] - fondo[2])) < 14; });
        var caja = 0;
        if (liso) {
          var a = N, b = N, e2 = -1, f = -1;
          for (var y = 0; y < N; y++) for (var x = 0; x < N; x++) {
            var p = px(x, y);
            if (Math.max(Math.abs(p[0] - fondo[0]), Math.abs(p[1] - fondo[1]), Math.abs(p[2] - fondo[2])) > 22) {
              if (x < a) a = x; if (x > e2) e2 = x; if (y < b) b = y; if (y > f) f = y;
            }
          }
          if (e2 >= 0) caja = [Math.round(a / N * 100), Math.round(b / N * 100), Math.round((e2 + 1) / N * 100), Math.round((f + 1) / N * 100)];
        }
        cache[k] = caja; guardar();
        if (caja) aplicar(img, caja);
      } catch (err) {}
    };
    im.src = url;
  }

  function procesar() {
    var imgs = document.querySelectorAll(".js-item-product .product-item-image-container img.js-item-image, .js-item-product .item-image img.js-item-image");
    for (var i = 0; i < imgs.length; i++) {
      var img = imgs[i];
      if (img.getAttribute("data-hbn-fz-v")) continue;
      var k = clave(img);
      if (!k) continue;
      img.setAttribute("data-hbn-fz-v", "1");
      if (TABLA[k]) aplicar(img, TABLA[k]);
      else if (k in cache) aplicar(img, cache[k]);
      else if (img.complete && img.currentSrc && img.currentSrc.indexOf("data:") !== 0) medir(img, k);
      else (function (im, kk) {
        /* fotos 2 en adelante del carrusel: recién se miden cuando la clienta desliza y cargan */
        im.addEventListener("load", function alCargar() {
          if (!im.currentSrc || im.currentSrc.indexOf("data:") === 0) return;
          im.removeEventListener("load", alCargar);
          if (kk in cache) aplicar(im, cache[kk]); else medir(im, kk);
        });
      })(img, k);
    }
  }

  function arrancar() {
    procesar();
    var espera;
    new MutationObserver(function () {
      clearTimeout(espera);
      espera = setTimeout(procesar, 150);
    }).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", arrancar);
  else arrancar();
})();
