(function(){try{if(!document.getElementById("hbn-er-css")){var s=document.createElement("style");s.id="hbn-er-css";s.textContent="#hbn-er{box-sizing:border-box;clear:both;width:100%;margin:6px 0 36px;padding:0;font-family:Onest,sans-serif;color:#000;text-align:left}#hbn-er *,#hbn-er *:before,#hbn-er *:after{box-sizing:border-box}#hbn-er .hbn-er-sec{margin:0 0 30px;padding:0}#hbn-er .hbn-er-t{margin:0 0 12px;padding:0;font-family:Onest,sans-serif;font-size:12px;font-weight:400;line-height:1.3;letter-spacing:.08em;text-transform:uppercase;color:#777;text-align:left}#hbn-er .hbn-er-chips{display:flex;flex-wrap:wrap;margin:0;padding:0;list-style:none}#hbn-er .hbn-er-chips li{margin:0 8px 8px 0;padding:0;list-style:none}#hbn-er .hbn-er-chips a{display:inline-block;padding:8px 14px;border:1px solid #ddd;border-radius:18px;background:#fff;font-family:Onest,sans-serif;font-size:14px;line-height:1;color:#222;text-decoration:none;-webkit-tap-highlight-color:transparent}#hbn-er .hbn-er-chips a:active{background:#f3f3f3}#hbn-er .hbn-er-cats,#hbn-er .hbn-er-prods .hbn-er-t,#hbn-er .hbn-er-wa{padding-left:15px}#hbn-er .hbn-er-grid{display:flex;flex-wrap:wrap;margin:0 -15px;padding:0}#hbn-er .hbn-er-card{position:relative;width:50%;margin:0 0 22px;padding:0 0 0 15px}#hbn-er .hbn-er-img{display:block;position:relative;width:100%;padding-bottom:100%;overflow:hidden;background:#f7f7f7}#hbn-er .hbn-er-img img{position:absolute;top:0;left:0;width:100%;height:100%;object-fit:cover;display:block;border:0}#hbn-er .hbn-er-off{position:absolute;top:10px;left:10px;z-index:2;display:block;padding:4px 6px;border-radius:6px;background:#eee;color:#000;font-size:10px;line-height:normal;letter-spacing:1px;text-transform:uppercase}#hbn-er .hbn-er-info{display:block;padding:12px 10px 0;color:#000;text-decoration:none}#hbn-er .hbn-er-name{display:block;margin:0 0 8px;font-size:14px;font-weight:400;line-height:16px;color:#000;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}#hbn-er .hbn-er-price{display:block;margin:0;font-size:13px;line-height:normal;color:#000}#hbn-er .hbn-er-cmp{display:inline-block;margin:0 4px 0 0;font-size:13px;font-weight:400;color:#000;text-decoration:line-through}#hbn-er .hbn-er-now{display:inline-block;font-size:13px;font-weight:700;color:#000}#hbn-er .hbn-er-pay{display:block;margin:4px 0 0;font-size:12px;line-height:normal;color:#000}#hbn-er .hbn-er-wa{margin:0;text-align:center}#hbn-er .hbn-er-wa-t{margin:0 0 12px;font-size:14px;line-height:1.4;color:#000}#hbn-er .hbn-er-wa-b{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:0 22px;border:1px solid #000;border-radius:0;background:#fff;color:#000;font-family:Onest,sans-serif;font-size:13px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;text-decoration:none;-webkit-tap-highlight-color:transparent}#hbn-er .hbn-er-wa-b svg{width:18px;height:18px;margin:0 8px 0 0;fill:#000;flex:0 0 auto}#hbn-er .hbn-er-wa-b:hover,#hbn-er .hbn-er-wa-b:focus{color:#000;text-decoration:none;background:#f6f6f6}@media (min-width:768px){#hbn-er{max-width:1200px;margin:10px auto 48px}#hbn-er .hbn-er-cats,#hbn-er .hbn-er-prods .hbn-er-t,#hbn-er .hbn-er-wa{padding-left:0}#hbn-er .hbn-er-chips{justify-content:center}#hbn-er .hbn-er-chips li{margin:0 4px 8px}#hbn-er .hbn-er-t{text-align:center}#hbn-er .hbn-er-grid{margin:0 -10px;justify-content:center}#hbn-er .hbn-er-card{width:16.666%;padding:0 10px}}@media (min-width:768px) and (max-width:1199px){#hbn-er .hbn-er-card{width:25%}}";document.head.appendChild(s);}}catch(e){}})();
(function () {
  if (window.__HBN_EMPTY_RESCUE__) { return; }
  window.__HBN_EMPTY_RESCUE__ = 1;

  var WA_NUMBER = '5491121550849';
  var MAX_PRODUCTS = 6;
  var CATS = [
    { t: 'Gift Card', href: '/gift-card/' }, /* por Fiestas: el 26-dic-2026 sacarla y volver a poner { t: 'Ojotas', href: '/search/?q=ojotas' } despues de Fiesta */
    { t: 'Sandalias', href: '/sandalias/' },
    { t: 'Cuero', href: '/por-material/cuero/' },
    { t: 'Tacos', href: '/tacos/' },
    { t: 'Fiesta', href: '/ediciones-ss27/summer-nights-1ngzn/' },
    { t: 'Plataformas', href: '/plataformas/' },
    { t: 'Zuecos', href: '/mocasin/' },
    { t: 'Chatitas', href: '/chatitas/' }
  ];

  var term = '';
  var root = null;

  function isSearchPage() {
    var path = (location.pathname || '').toLowerCase();
    var body = (document.body && document.body.className) || '';
    return /(^|\/)search\/?$/.test(path) && /\btemplate-search\b/.test(body);
  }

  function getTerm() {
    var s = location.search || '';
    var m = /[?&]q=([^&]*)/.exec(s);
    var v = '';
    if (m) {
      try { v = decodeURIComponent(m[1].replace(/\+/g, ' ')); } catch (e) { v = m[1]; }
    }
    return v.replace(/\s+/g, ' ').replace(/^\s+|\s+$/g, '').slice(0, 80);
  }

  function gridProducts() {
    return document.querySelectorAll('[data-store^="category-grid"] .js-item-product[data-product-id]').length;
  }

  /* Estado sin resultados: mensaje de búsqueda vacía + 0 productos en la grilla */
  function emptyState() {
    var msg, txt;
    if (!isSearchPage()) { return null; }
    if (gridProducts() > 0) { return null; }
    if (document.querySelector('.js-product-table .js-item-product[data-product-id]')) { return null; }
    msg = document.querySelector('[data-store^="category-grid"] [data-component="filter.message"]');
    if (!msg) { return null; }
    txt = (msg.textContent || '').toLowerCase();
    if (txt.indexOf('otra forma') === -1) { return null; }
    return msg;
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function push(obj) {
    var params = {}, k;
    try { window.dataLayer = window.dataLayer || []; window.dataLayer.push(obj); } catch (e) {}
    /* GA4: Tiendanube envía GA4 por dataLayerTN (gtagTN), no por el dataLayer de GTM */
    try {
      if (window.dataLayerTN && obj && obj.event) {
        for (k in obj) { if (Object.prototype.hasOwnProperty.call(obj, k) && k !== 'event' && k.indexOf('gtm.') !== 0) { params[k] = obj[k]; } }
        (function () { window.dataLayerTN.push(arguments); })('event', obj.event, params);
      }
    } catch (e2) {}
  }

  function txt(el) {
    return el ? (el.textContent || '').replace(/\s+/g, ' ').replace(/^\s+|\s+$/g, '') : '';
  }

  function num(s) {
    var m = /\$\s*([\d.]+)/.exec(s || '');
    if (!m) { return 0; }
    return parseInt(m[1].replace(/\./g, ''), 10) || 0;
  }

  function visible(el) {
    if (!el) { return false; }
    var st = el.getAttribute('style') || '';
    return !/display\s*:\s*none/i.test(st);
  }

  function pickImg(card) {
    var img = card.querySelector('img.product-item-image-featured') || card.querySelector('.product-item-image-container img');
    var set, parts, i, p, url = '', fallback = '';
    if (!img) { return ''; }
    set = img.getAttribute('data-srcset') || img.getAttribute('srcset') || '';
    parts = set.split(',');
    for (i = 0; i < parts.length; i++) {
      p = parts[i].replace(/^\s+|\s+$/g, '').split(/\s+/);
      if (!p[0]) { continue; }
      if (p[1] === '480w') { url = p[0]; break; }
      if (!fallback && (p[1] === '640w' || p[1] === '320w')) { fallback = p[0]; }
    }
    url = url || fallback || img.getAttribute('data-src') || img.getAttribute('src') || '';
    if (url.indexOf('data:') === 0) { url = ''; }
    if (url.indexOf('//') === 0) { url = 'https:' + url; }
    return url;
  }

  function inStock(card) {
    var label = card.querySelector('.js-stock-label');
    var holder = card.querySelector('[data-variants]');
    var vs, i, ok = false;
    if (label && visible(label) && txt(label)) { return false; }
    if (!holder) { return true; }
    try { vs = JSON.parse(holder.getAttribute('data-variants')); } catch (e) { return true; }
    if (!vs || !vs.length) { return true; }
    for (i = 0; i < vs.length; i++) {
      if (vs[i] && vs[i].available !== false && (vs[i].stock == null || Number(vs[i].stock) > 0)) { ok = true; break; }
    }
    return ok;
  }

  function readCard(card) {
    var a = card.querySelector('.product-item-image-container a[href]') || card.querySelector('a[href*="/productos/"]');
    var nameEl = card.querySelector('.js-item-name');
    var priceEl = card.querySelector('.js-price-display');
    var cmpEl = card.querySelector('.js-compare-price-display');
    var payEl = card.querySelector('.js-payment-discount-price-product');
    var offEl = card.querySelector('.js-offer-label');
    var p = {
      id: card.getAttribute('data-product-id') || '',
      href: a ? a.getAttribute('href') : '',
      name: txt(nameEl) || (a ? (a.getAttribute('title') || '') : ''),
      price: txt(priceEl),
      cmp: '',
      pay: txt(payEl),
      off: '',
      img: pickImg(card),
      alt: ''
    };
    var imgEl = card.querySelector('img.product-item-image-featured');
    if (imgEl) { p.alt = imgEl.getAttribute('alt') || p.name; }
    if (cmpEl && visible(cmpEl) && num(txt(cmpEl)) > num(p.price)) { p.cmp = txt(cmpEl); }
    if (offEl && visible(offEl) && p.cmp) {
      p.off = txt(offEl).replace(/\s+/g, ' ');
    }
    if (p.href && p.href.indexOf('//') === 0) { p.href = 'https:' + p.href; }
    if (!p.href || !p.name || !p.price || !p.img) { return null; }
    return p;
  }

  function findSection(doc) {
    var hs = doc.querySelectorAll('h2'), i, t, box;
    var order = ['m\u00e1s regalados', 'mas regalados', 'm\u00e1s vendidos', 'mas vendidos'];
    var k;
    for (k = 0; k < order.length; k++) {
      for (i = 0; i < hs.length; i++) {
        t = txt(hs[i]).toLowerCase();
        if (t.indexOf(order[k]) !== -1) {
          box = hs[i].parentNode;
          while (box && box !== doc.body && !box.querySelector('.js-item-product[data-product-id]')) { box = box.parentNode; }
          if (box && box !== doc.body) { return { box: box, title: txt(hs[i]) }; }
        }
      }
    }
    box = doc.querySelector('[data-section-id="sale"]');
    if (box) { return { box: box, title: 'Los m\u00e1s regalados' }; }
    return null;
  }

  function parseHome(html) {
    var doc = new DOMParser().parseFromString(html, 'text/html');
    var sec = findSection(doc);
    var cards, i, p, list = [], dIdx = -1, j;
    if (!sec) { return null; }
    cards = sec.box.querySelectorAll('.js-item-product[data-product-id]');
    for (i = 0; i < cards.length; i++) {
      if (!inStock(cards[i])) { continue; }
      p = readCard(cards[i]);
      if (!p) { continue; }
      for (j = 0; j < list.length; j++) { if (list[j].id === p.id) { p = null; break; } }
      if (p) { list.push(p); }
    }
    if (!list.length) { return null; }
    /* DESTELLO: si est\u00e1 en el bloque pero fuera de los primeros 6, entra en el lugar 6 */
    for (i = 0; i < list.length; i++) {
      if (/destello/i.test(list[i].name)) { dIdx = i; break; }
    }
    if (dIdx >= MAX_PRODUCTS) {
      p = list.splice(dIdx, 1)[0];
      list.splice(MAX_PRODUCTS - 1, 0, p);
    }
    return { title: sec.title, items: list.slice(0, MAX_PRODUCTS) };
  }

  function cardHtml(p) {
    var h = '<div class="hbn-er-card">';
    h += '<a class="hbn-er-img" href="' + esc(p.href) + '" data-er-type="product" data-er-label="' + esc(p.name) + '" aria-label="' + esc(p.name) + '">';
    h += '<img src="' + esc(p.img) + '" alt="' + esc(p.alt || p.name) + '" loading="lazy" width="480" height="480">';
    if (p.off) { h += '<span class="hbn-er-off">' + esc(p.off) + '</span>'; }
    h += '</a>';
    h += '<a class="hbn-er-info" href="' + esc(p.href) + '" data-er-type="product" data-er-label="' + esc(p.name) + '">';
    h += '<span class="hbn-er-name">' + esc(p.name) + '</span>';
    h += '<span class="hbn-er-price">';
    if (p.cmp) { h += '<span class="hbn-er-cmp">' + esc(p.cmp) + '</span>'; }
    h += '<span class="hbn-er-now">' + esc(p.price) + '</span>';
    h += '</span>';
    if (p.pay) { h += '<span class="hbn-er-pay">' + esc(p.pay) + ' con Transferencia</span>'; }
    h += '</a></div>';
    return h;
  }

  function renderProducts(data) {
    var box, h, i;
    if (!root || !data || !data.items.length || !root.parentNode) { return; }
    if (!emptyState()) { return; }
    box = document.createElement('div');
    box.className = 'hbn-er-sec hbn-er-prods';
    h = '<p class="hbn-er-t">' + esc(data.title || 'Los m\u00e1s regalados') + '</p><div class="hbn-er-grid">';
    for (i = 0; i < data.items.length; i++) { h += cardHtml(data.items[i]); }
    h += '</div>';
    box.innerHTML = h;
    root.insertBefore(box, root.querySelector('.hbn-er-wa'));
  }

  function loadHome() {
    var done = false;
    var xhr;
    function finish(html) {
      var data = null;
      if (done) { return; }
      done = true;
      if (!html) { return; }
      try { data = parseHome(html); } catch (e) { data = null; }
      try { renderProducts(data); } catch (e2) {}
    }
    try {
      xhr = new XMLHttpRequest();
      xhr.open('GET', '/', true);
      xhr.timeout = 8000;
      xhr.onreadystatechange = function () {
        if (xhr.readyState === 4) { finish(xhr.status >= 200 && xhr.status < 300 ? xhr.responseText : ''); }
      };
      xhr.ontimeout = function () { finish(''); };
      xhr.onerror = function () { finish(''); };
      xhr.send(null);
    } catch (e) { finish(''); }
  }

  function build() {
    var h = '', i, wa, waText;
    root = document.createElement('div');
    root.id = 'hbn-er';
    root.setAttribute('data-hbn-empty-rescue', '1');

    h += '<div class="hbn-er-sec hbn-er-cats"><p class="hbn-er-t">B\u00fasquedas populares</p><ul class="hbn-er-chips">';
    for (i = 0; i < CATS.length; i++) {
      h += '<li><a href="' + esc(CATS[i].href) + '" data-er-type="category" data-er-label="' + esc(CATS[i].t) + '">' + esc(CATS[i].t) + '</a></li>';
    }
    h += '</ul></div>';

    waText = term ? ('Hola Heben! Busqu\u00e9 ' + term + ' en la web y no lo encontr\u00e9, \u00bfme ayud\u00e1s?')
                  : 'Hola Heben! Busqu\u00e9 un producto en la web y no lo encontr\u00e9, \u00bfme ayud\u00e1s?';
    wa = 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(waText);
    h += '<div class="hbn-er-sec hbn-er-wa"><p class="hbn-er-wa-t">\u00bfNo encontr\u00e1s lo que busc\u00e1s? Te ayudamos.</p>';
    h += '<a class="hbn-er-wa-b" href="' + esc(wa) + '" target="_blank" rel="noopener" data-er-type="whatsapp" data-er-label="WhatsApp">';
    h += '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.4.1-.7.3-.2.3-.9.9-.9 2.1s.9 2.4 1 2.6c.1.2 1.8 2.8 4.4 3.9 1.6.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.2-.2-.5-.3z"/></svg>';
    h += 'Consultanos por WhatsApp</a></div>';
    root.innerHTML = h;

    root.addEventListener('click', function (e) {
      var t = e.target;
      var a = null;
      while (t && t !== root) {
        if (t.getAttribute && t.getAttribute('data-er-type')) { a = t; break; }
        t = t.parentNode;
      }
      if (!a) { return; }
      push({
        event: 'hbn_empty_search_click',
        click_type: a.getAttribute('data-er-type'),
        click_label: a.getAttribute('data-er-label') || txt(a),
        search_term: term
      });
    });
  }

  function run() {
    var msg = emptyState();
    if (!msg || document.getElementById('hbn-er')) { return false; }
    term = getTerm();
    build();
    if (msg.nextSibling) { msg.parentNode.insertBefore(root, msg.nextSibling); }
    else { msg.parentNode.appendChild(root); }
    push({ event: 'hbn_empty_search_shown', search_term: term });
    loadHome();
    return true;
  }

  function start() {
    var n = 0, iv;
    if (!isSearchPage()) { return; }
    if (run()) { return; }
    /* Reintenta unos segundos por si el contenido llega tarde; si hay resultados, nunca inyecta */
    iv = setInterval(function () {
      n++;
      if (run() || n >= 10 || gridProducts() > 0) { clearInterval(iv); }
    }, 300);
  }

  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', start); }
  else { start(); }
})();
