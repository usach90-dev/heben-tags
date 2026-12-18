(function(){try{if(!document.getElementById("hbn-bp-css")){var s=document.createElement("style");s.id="hbn-bp-css";s.textContent="#nav-search .hbn-bp{padding:18px 0 4px}#nav-search .hbn-bp-t{font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#777;margin:0 0 10px}#nav-search .hbn-bp-l{display:flex;flex-wrap:wrap;gap:8px;margin:0;padding:0;list-style:none}#nav-search .hbn-bp-l a{display:inline-block;padding:8px 14px;border:1px solid #ddd;border-radius:18px;font-size:14px;line-height:1;color:#222;text-decoration:none;background:#fff}#nav-search .hbn-bp-l a:active{background:#f3f3f3}#nav-search .hbn-bp[hidden]{display:none!important}";document.head.appendChild(s);}}catch(e){}})();
(function () {
  if (window.__HBN_BP__) { return; }
  window.__HBN_BP__ = 1;
  if (!(window.matchMedia && window.matchMedia('(max-width: 767px)').matches)) { return; }
  var TERMS = [
    { t: 'Gift Card', href: '/gift-card/' }, /* por Fiestas: el 26-dic-2026 sacarla y volver a poner { t: 'Ojotas', href: '/search/?q=ojotas' } despues de Fiesta */
    { t: 'Sandalias', href: '/sandalias/' },
    { t: 'Cuero', href: '/por-material/cuero/' },
    { t: 'Tacos', href: '/tacos/' },
    { t: 'Fiesta', href: '/ediciones-ss27/summer-nights-1ngzn/' },
    { t: 'Plataformas', href: '/plataformas/' },
    { t: 'Zuecos', href: '/mocasin/' },
    { t: 'Chatitas', href: '/chatitas/' }
  ];
  function setup() {
    var nav = document.getElementById('nav-search'), form, box, h, i, ref, input, sync;
    if (!nav) { return false; }
    if (nav.querySelector('.hbn-bp')) { return true; }
    form = nav.querySelector('.js-search-form');
    if (!form) { return false; }
    box = document.createElement('div');
    box.className = 'hbn-bp';
    h = '<p class="hbn-bp-t">B\u00fasquedas populares</p><ul class="hbn-bp-l">';
    for (i = 0; i < TERMS.length; i++) {
      h += '<li><a href="' + TERMS[i].href + '" data-t="' + TERMS[i].t + '">' + TERMS[i].t + '</a></li>';
    }
    box.innerHTML = h + '</ul>';
    ref = nav.querySelector('.js-search-suggest') || form;
    ref.parentNode.insertBefore(box, ref.nextSibling);
    box.addEventListener('click', function (e) {
      var t = e.target, term;
      while (t && t !== box && !(t.getAttribute && t.getAttribute('data-t'))) { t = t.parentNode; }
      if (!t || t === box) { return; }
      term = t.getAttribute('data-t');
      try { (window.dataLayer = window.dataLayer || []).push({ event: 'hbn_busqueda_popular', hbn_termino: term }); } catch (e1) {}
      try { if (window.dataLayerTN) { (function () { window.dataLayerTN.push(arguments); })('event', 'hbn_busqueda_popular', { hbn_termino: term }); } } catch (e2) {}
    });
    input = form.querySelector('.js-search-input');
    if (input) {
      sync = function () { box.hidden = !!input.value.replace(/^\s+|\s+$/g, ''); };
      input.addEventListener('input', sync);
      sync();
    }
    return true;
  }
  if (!setup()) {
    var n = 0, iv = setInterval(function () { if (setup() || ++n > 20) { clearInterval(iv); } }, 300);
  }
})();
