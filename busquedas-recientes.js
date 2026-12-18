(function(){try{if(!document.getElementById("hbn-rs-css")){var s=document.createElement("style");s.id="hbn-rs-css";s.textContent="#nav-search .hbn-rs{padding:18px 0 0}#nav-search .hbn-rs-h{display:flex;align-items:center;justify-content:space-between;margin:0 0 10px}#nav-search .hbn-rs-t{font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#777;margin:0}#nav-search .hbn-rs-x{background:none;border:0;padding:4px 0 4px 12px;margin:0;font-family:inherit;font-size:12px;line-height:1;color:#777;text-decoration:underline;cursor:pointer;-webkit-tap-highlight-color:transparent}#nav-search .hbn-rs-l{display:flex;flex-wrap:wrap;gap:8px;margin:0;padding:0;list-style:none}#nav-search .hbn-rs-l li{margin:0;padding:0;list-style:none;max-width:100%}#nav-search .hbn-rs-l a{display:inline-flex;align-items:center;max-width:100%;padding:8px 14px;border:1px solid #ddd;border-radius:18px;font-size:14px;line-height:1;color:#222;text-decoration:none;background:#fff;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}#nav-search .hbn-rs-l a:active{background:#f3f3f3}#nav-search .hbn-rs-l svg{width:13px;height:13px;margin:0 6px 0 0;flex:0 0 auto;fill:none;stroke:#777;stroke-width:2}#nav-search .hbn-rs[hidden]{display:none!important}#nav-search .hbn-rs + .hbn-bp{padding-top:10px}@media (min-width:768px){#nav-search .hbn-rs{display:none!important}}";document.head.appendChild(s);}}catch(e){}})();
(function () {
  if (window.__HBN_RS__) { return; }
  window.__HBN_RS__ = 1;

  var KEY = 'hbn_recent_searches';
  var MAX = 4;
  var MAX_LEN = 40;

  function isMobile() {
    return !!(window.matchMedia && window.matchMedia('(max-width: 767px)').matches);
  }
  function isCheckout() {
    var p = (location.pathname || '').toLowerCase();
    return p.indexOf('/checkout') !== -1 || (location.hostname || '').indexOf('checkout') !== -1;
  }
  function norm(s) {
    return String(s == null ? '' : s).replace(/\s+/g, ' ').replace(/^\s+|\s+$/g, '');
  }
  function valid(s) {
    return !!s && s.length <= MAX_LEN;
  }
  function read() {
    var out = [], arr, i, v;
    try { arr = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { arr = []; }
    if (!arr || typeof arr.length !== 'number') { return out; }
    for (i = 0; i < arr.length && out.length < MAX; i++) {
      v = norm(typeof arr[i] === 'string' ? arr[i] : '');
      if (valid(v) && !has(out, v)) { out.push(v); }
    }
    return out;
  }
  function has(arr, v) {
    var i, lv = v.toLowerCase();
    for (i = 0; i < arr.length; i++) { if (arr[i].toLowerCase() === lv) { return true; } }
    return false;
  }
  function save(term) {
    var v = norm(term), list, i, out = [];
    if (!valid(v)) { return; }
    list = read();
    out.push(v);
    for (i = 0; i < list.length && out.length < MAX; i++) {
      if (list[i].toLowerCase() !== v.toLowerCase()) { out.push(list[i]); }
    }
    try { localStorage.setItem(KEY, JSON.stringify(out)); } catch (e) {}
  }
  function clearAll() {
    try { localStorage.removeItem(KEY); } catch (e) {}
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function send(name, params) {
    var o = { event: name }, k;
    for (k in params) { if (Object.prototype.hasOwnProperty.call(params, k)) { o[k] = params[k]; } }
    try { window.dataLayer = window.dataLayer || []; window.dataLayer.push(o); } catch (e) {}
    try { if (window.dataLayerTN) { (function () { window.dataLayerTN.push(arguments); })('event', name, params || {}); } } catch (e2) {}
  }

  /* Registrar la búsqueda cuando se llega a /search/?q=... */
  function recordFromUrl() {
    var path = (location.pathname || '').toLowerCase();
    var m, v = '';
    if (!/(^|\/)search\/?$/.test(path)) { return; }
    m = /[?&]q=([^&]*)/.exec(location.search || '');
    if (!m) { return; }
    try { v = decodeURIComponent(m[1].replace(/\+/g, ' ')); } catch (e) { v = m[1]; }
    /* Una búsqueda que no dio resultados no se guarda (y se saca si quedó del envío del formulario) */
    if (/\btemplate-search\b/.test((document.body && document.body.className) || '') &&
        !document.querySelector('[data-store^="category-grid"] .js-item-product[data-product-id]')) { forget(v); return; }
    save(v);
  }
  function forget(term) {
    var v = norm(term).toLowerCase(), list = read(), out = [], i;
    for (i = 0; i < list.length; i++) { if (list[i].toLowerCase() !== v) { out.push(list[i]); } }
    try { if (out.length) { localStorage.setItem(KEY, JSON.stringify(out)); } else { localStorage.removeItem(KEY); } } catch (e) {}
  }

  var box = null;

  function render() {
    var list = read(), h = '', i, nav = document.getElementById('nav-search'), input;
    if (!nav) { return; }
    if (!list.length) {
      if (box && box.parentNode) { box.parentNode.removeChild(box); }
      box = null;
      return;
    }
    if (!box) {
      box = document.createElement('div');
      box.className = 'hbn-rs';
      box.addEventListener('click', function (e) {
        var t = e.target, a = null;
        while (t && t !== box) {
          if (t.className && typeof t.className === 'string' && t.className.indexOf('hbn-rs-x') !== -1) {
            e.preventDefault();
            clearAll();
            render();
            return;
          }
          if (t.getAttribute && t.getAttribute('data-rs')) { a = t; break; }
          t = t.parentNode;
        }
        if (a) { send('hbn_recent_search_click', { hbn_termino: a.getAttribute('data-rs') }); }
      });
    }
    h = '<div class="hbn-rs-h"><p class="hbn-rs-t">Búsquedas recientes</p>' +
        '<button type="button" class="hbn-rs-x" aria-label="Borrar búsquedas recientes">Borrar</button></div><ul class="hbn-rs-l">';
    for (i = 0; i < list.length; i++) {
      h += '<li><a href="/search/?q=' + encodeURIComponent(list[i]) + '" data-rs="' + esc(list[i]) + '">' +
           '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>' +
           esc(list[i]) + '</a></li>';
    }
    box.innerHTML = h + '</ul>';
    place(nav);
    input = nav.querySelector('.js-search-input');
    box.hidden = !!(input && norm(input.value));
  }

  /* Orden: form > sugerencias > recientes > populares (tag 34) */
  function place(nav) {
    var bp = nav.querySelector('.hbn-bp');
    var sug = nav.querySelector('.js-search-suggest');
    var form = nav.querySelector('.js-search-form');
    if (bp) {
      if (box.nextSibling !== bp || box.parentNode !== bp.parentNode) { bp.parentNode.insertBefore(box, bp); }
    } else if (sug) {
      if (sug.nextSibling !== box) { sug.parentNode.insertBefore(box, sug.nextSibling); }
    } else if (form) {
      if (form.nextSibling !== box) { form.parentNode.insertBefore(box, form.nextSibling); }
    }
  }

  function setup() {
    var nav = document.getElementById('nav-search'), input, mo;
    if (!nav || !nav.querySelector('.js-search-form')) { return false; }
    input = nav.querySelector('.js-search-input');
    render();
    if (input) {
      input.addEventListener('input', function () { if (box) { box.hidden = !!norm(input.value); } });
    }
    /* Guardar también al enviar cualquier formulario de búsqueda */
    document.addEventListener('submit', function (e) {
      var f = e.target, inp;
      if (!f || !f.classList || !f.classList.contains('js-search-form')) { return; }
      inp = f.querySelector('.js-search-input');
      if (inp) { save(inp.value); }
    }, true);
    /* El tag 34 puede insertar .hbn-bp después: reubicar recientes encima */
    if (window.MutationObserver) {
      mo = new MutationObserver(function () { if (box) { place(nav); } });
      mo.observe(nav, { childList: true, subtree: true });
    }
    /* Al abrir el buscador, refrescar (por si cambió el historial) */
    document.addEventListener('click', function (e) {
      var t = e.target;
      while (t && t !== document.body) {
        if (t.getAttribute && t.getAttribute('data-toggle') === '#nav-search') { render(); return; }
        t = t.parentNode;
      }
    }, true);
    return true;
  }

  function start() {
    var n = 0, iv;
    if (isCheckout()) { return; }
    recordFromUrl();
    if (!isMobile()) { return; }
    if (setup()) { return; }
    iv = setInterval(function () { if (setup() || ++n > 20) { clearInterval(iv); } }, 300);
  }

  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', start); }
  else { start(); }
})();
