/* heben.com.ar · buscador-sinonimos v1.1 (28-dic-2026). Documentacion: tags-heben/tag-buscador-sinonimos.html */
(function () {
  if (window.__HBN_SINONIMOS__) { return; }
  window.__HBN_SINONIMOS__ = 1;

  /* palabra mal escrita o que la tienda no usa -> palabra que sí trae productos */
  var PALABRAS = {
    /* zuecos */
    'suecos': 'zuecos', 'sueco': 'zuecos',
    /* ojotas */
    'ojitos': 'ojotas', 'ojitas': 'ojotas', 'ojotad': 'ojotas', 'chancletas': 'ojotas', 'chancleta': 'ojotas',
    'chinelas': 'ojotas', 'chinela': 'ojotas', 'cholas': 'ojotas', 'gomon': 'ojotas', 'gomones': 'ojotas',
    'panchas': 'ojotas', 'hawaianas': 'ojotas',
    /* sandalias */
    'zandalias': 'sandalias', 'zandalia': 'sandalias', 'sandalas': 'sandalias', 'sanza': 'sandalias',
    /* borcegos */
    'borsegos': 'borcegos', 'borregos': 'borcegos', 'borrego': 'borcegos', 'borceg9s': 'borcegos',
    'bolcegos': 'borcegos', 'bircegos': 'borcegos', 'borcefo': 'borcegos', 'bolseos': 'borcegos',
    'borceguies': 'borcegos', 'borcegui': 'borcegos',
    /* stilettos */
    'stilletto': 'stilettos', 'stillettos': 'stilettos',
    /* otros tipos */
    'mocacines': 'mocasines', 'mocacin': 'mocasines',
    'botines': 'botinetas', 'botin': 'botinetas',
    'fransiscanas': 'franciscanas', 'fransiscana': 'franciscanas',
    'tejanas': 'texanas', 'tejana': 'texanas', 'tejan': 'texanas',
    'birkenstock': 'birk', 'birken': 'birk',
    'carteraz': 'carteras',
    /* colores */
    'marron': 'chocolate', 'marrones': 'chocolate', 'sorado': 'dorado',
    /* modelos mal escritos */
    'timo': 'tymo', 'tuno': 'tymo', 'sabia': 'savia', 'polly': 'poly', 'zent': 'zest',
    'cloe': 'cleo', 'cldo': 'cleo', 'nays': 'naya', 'dsstello': 'destello', 'casandra': 'cassandra',
    'nerida': 'nereida', 'treck': 'trek', 'adnar': 'andar', 'csetsna': 'caetana', 'n9x': 'nox', 'noq': 'nox',
    'milie': 'millie', 'kioto': 'kyoto', 'louxe': 'luxe', 'axel': 'axe', 'sigilio': 'sigilo', 'insomia': 'insomnia'
  };

  /* la frase ENTERA -> página (no es una búsqueda de producto) */
  var FRASES = {
    'sucursales': '/mapa-de-locales/', 'sucursal': '/mapa-de-locales/',
    'locales': '/mapa-de-locales/', 'local': '/mapa-de-locales/', 'tiendas': '/mapa-de-locales/',
    /* "zapatos" a secas es todo el catalogo (decision del dueno, 28-dic-2026). "zapatos negros" no se toca. */
    'zapatos': '/productos/', 'zapato': '/productos/'
  };

  var CLAVE = 'hbn_sinonimo_de';

  function limpiar(s) {
    s = String(s == null ? '' : s).toLowerCase();
    if (s.normalize) { s = s.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
    return s.replace(/\s+/g, ' ').replace(/^\s+|\s+$/g, '');
  }

  /* Devuelve null si no hay nada que corregir; si no, {a: 'texto nuevo'} o {url: '/pagina/'} */
  function corregir(texto) {
    var q = limpiar(texto), partes, i, cambio = false;
    if (!q || q.length > 80) { return null; }
    if (Object.prototype.hasOwnProperty.call(FRASES, q)) { return { url: FRASES[q] }; }
    partes = q.split(' ');
    for (i = 0; i < partes.length; i++) {
      if (Object.prototype.hasOwnProperty.call(PALABRAS, partes[i])) {
        partes[i] = PALABRAS[partes[i]];
        cambio = true;
      }
    }
    return cambio ? { a: partes.join(' ') } : null;
  }
  window.__HBN_SINONIMOS_CORREGIR__ = corregir; /* sólo para probar por consola */

  function medir(de, a) {
    try {
      if (window.dataLayerTN) {
        (function () { window.dataLayerTN.push(arguments); })('event', 'hbn_busqueda_corregida', { hbn_de: de, hbn_a: a });
      }
    } catch (e) {}
  }

  function recordar(de) {
    try { window.sessionStorage.setItem(CLAVE, de); } catch (e) {}
  }

  /* 1 y 2: al enviar el buscador */
  document.addEventListener('submit', function (ev) {
    var form = ev.target, input, original, r;
    if (!form || !form.querySelector) { return; }
    if (!/\/search\/?$/.test(String(form.getAttribute('action') || ''))) { return; }
    input = form.querySelector('input[name="q"]');
    if (!input) { return; }
    original = String(input.value || '').replace(/^\s+|\s+$/g, '');
    r = corregir(original);
    if (!r) { return; }
    if (r.url) {
      ev.preventDefault();
      medir(original, r.url);
      window.location.href = r.url;
      return;
    }
    medir(original, r.a);
    recordar(original);
    input.value = r.a; /* el formulario sigue su camino con la palabra corregida */
  }, true);

  /* 3: llegada directa a /search/?q=... con una palabra de la lista */
  function terminoDeLaUrl() {
    var m = /[?&]q=([^&]*)/.exec(window.location.search || ''), v = '';
    if (m) { try { v = decodeURIComponent(m[1].replace(/\+/g, ' ')); } catch (e) { v = m[1]; } }
    return v;
  }

  function enBusqueda() {
    return /(^|\/)search\/?$/.test(String(window.location.pathname || '').toLowerCase());
  }

  /* 4: renglón arriba de los resultados */
  function avisar() {
    /* Va pegado debajo del título "Mostrando los resultados para…". El tema lo trae dos veces
       (una para celular y otra para computadora, cada una oculta en el otro tamaño): se pone en las dos.
       No se mete al lado de la grilla: ahí es una fila flexible y la corre de lugar. */
    var de, a, titulos, i, p, b, puestos = 0;
    try { de = window.sessionStorage.getItem(CLAVE); window.sessionStorage.removeItem(CLAVE); } catch (e) { de = null; }
    if (!de || document.querySelector('.hbn-sin')) { return; }
    a = terminoDeLaUrl();
    if (!a) { return; }
    titulos = document.querySelectorAll('h2');
    for (i = 0; i < titulos.length; i++) {
      if (String(titulos[i].textContent || '').toLowerCase().indexOf('resultados para') === -1) { continue; }
      p = document.createElement('p');
      p.className = 'hbn-sin';
      p.style.cssText = 'margin:-6px 0 12px;padding:0;font-size:13px;line-height:18px;font-weight:400;color:#666;text-align:left';
      p.appendChild(document.createTextNode('Buscaste \u201c' + de + '\u201d. Te mostramos '));
      b = document.createElement('strong');
      b.style.color = '#1a1a1a';
      b.appendChild(document.createTextNode(a));
      p.appendChild(b);
      p.appendChild(document.createTextNode('.'));
      titulos[i].parentNode.insertBefore(p, titulos[i].nextSibling);
      puestos++;
    }
  }

  if (enBusqueda()) {
    var original = terminoDeLaUrl(), r = corregir(original);
    if (r) {
      medir(original, r.url || r.a);
      if (r.url) { window.location.replace(r.url); return; }
      recordar(original);
      window.location.replace('/search/?q=' + encodeURIComponent(r.a));
      return;
    }
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', avisar);
    } else {
      avisar();
    }
  }
})();
