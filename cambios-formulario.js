/* heben.com.ar · cambios-formulario · documentación en la copia local del tag */
(function () {
  if (window.__HBN_CAMBIOS__) return;
  if (!/^\/cambios\/?$/.test(location.pathname)) return;
  window.__HBN_CAMBIOS__ = 1;

  /* ---------- CONFIGURACIÓN ---------- */
  var ENDPOINT = "https://script.google.com/macros/s/AKfycbxz9CoqjiKR6zeUrO_vUpn5bphsJ-Z5TfRJbcyH72kR_fkkyOni5VHwNHr2yH5IhoDw/exec";   /* termina en /exec */
  var MAIL_EQUIPO = "info@heben.com.ar";
  var WHATSAPP = "5491121550849";
  var PLAZO_DIAS = 10;
  var MAX_PARES = 3;
  var MAX_FOTOS = 2;           /* por par */
  var FOTO_MAX_PX = 1280;
  var TALLES = ["35", "36", "37", "38", "39", "40", "41"];
  var MOTIVOS = [
    { id: "chico",    txt: "Me quedó chico",                          foto: false },
    { id: "grande",   txt: "Me quedó grande",                         foto: false },
    { id: "horma",    txt: "La horma no me va (angosta / ancha)",     foto: false },
    { id: "color",    txt: "Quiero otro color",                       foto: false },
    { id: "gusto",    txt: "No me gustó / no es lo que esperaba",     foto: false },
    { id: "fallado",  txt: "Llegó fallado o con un defecto",          foto: true  },
    { id: "otro",     txt: "Me mandaron otro producto o talle",       foto: true  }
  ];
  var QUIERO = [
    { id: "talle",      txt: "Otro talle del mismo modelo" },
    { id: "modelo",     txt: "Otro modelo o color" },
    { id: "cupon",      txt: "Un cupón a favor para usar más adelante" },
    { id: "devolucion", txt: "La devolución del dinero" }
  ];
  var DEVUELVO = [
    { id: "local",    txt: "Lo llevo a un local Heben",
      sub: "Sin costo. Elegí el local y lo entregás en el mostrador con la caja." },
    { id: "andreani", txt: "Lo despacho por Andreani",
      sub: "Te mandamos la etiqueta por mail o WhatsApp y lo dejás en cualquier sucursal Andreani. El primer cambio es sin cargo." },
    { id: "retiro",   txt: "Que lo retiren cuando me entregan el par nuevo",
      sub: "Andreani te entrega el nuevo y se lleva el que devolvés, en una sola visita." }
  ];
  var LOCALES = [
    "Mendoza · Guaymallén", "Mendoza · Centro (Olascoaga)", "Mendoza · Palmares", "Mendoza · San Martín",
    "Mendoza · Luján de Cuyo", "Mendoza · Maipú", "Mendoza · Tunuyán", "Mendoza · San Rafael",
    "Mendoza · General Alvear", "Mendoza · Bombal",
    "San Juan · Centro (Peatonal Rivadavia)", "San Juan · Hiper Libertad", "San Juan · Espacio San Juan",
    "San Juan · Patio Alvear", "San Juan · Santa Lucía",
    "San Luis · San Luis Shopping", "San Luis · Villa Mercedes"
  ];
  var DRAFT_KEY = "hbn_cambios_borrador";
  var DRAFT_HORAS = 48;

  /* ---------- ESTILOS ---------- */
  var css =
    ".hbn-cb{max-width:640px;margin:0 auto;color:#111;font-family:inherit;line-height:1.45}" +
    ".hbn-cb *{box-sizing:border-box}" +
    ".hbn-cb-sec{background:#faf8f5;border:1px solid #e9e3da;border-radius:14px;padding:18px 16px;margin:0 0 14px}" +
    ".hbn-cb-sec h3{margin:0 0 4px;font-size:15px;font-weight:700;letter-spacing:.04em;text-transform:uppercase}" +
    ".hbn-cb-sec .hbn-cb-sub{margin:0 0 12px;font-size:13px;color:#555}" +
    ".hbn-cb label{display:block;font-size:13px;font-weight:600;margin:12px 0 5px}" +
    ".hbn-cb label small{font-weight:400;color:#777}" +
    ".hbn-cb input[type=text],.hbn-cb input[type=email],.hbn-cb input[type=tel],.hbn-cb select,.hbn-cb textarea{width:100%;min-height:46px;padding:10px 12px;border:1.5px solid #c8c8c8;border-radius:8px;font:inherit;font-size:16px;background:#fff;color:#111}" +
    ".hbn-cb textarea{min-height:80px;resize:vertical}" +
    ".hbn-cb input:focus,.hbn-cb select:focus,.hbn-cb textarea:focus{outline:2px solid #111;outline-offset:1px}" +
    ".hbn-cb .hbn-cb-err{border-color:#c41828!important}" +
    ".hbn-cb-msg{font-size:12.5px;color:#c41828;margin:4px 0 0;display:none}" +
    ".hbn-cb-row{display:flex;gap:10px}.hbn-cb-row>*{flex:1;min-width:0}" +
    ".hbn-cb-par{background:#fff;border:1px solid #e4e4e4;border-radius:10px;padding:4px 14px 14px;margin:12px 0 0;position:relative}" +
    ".hbn-cb-par h4{margin:10px 0 0;font-size:13px;font-weight:700}" +
    ".hbn-cb-quitar{position:absolute;right:10px;top:10px;background:none;border:0;color:#777;font:inherit;font-size:13px;text-decoration:underline;cursor:pointer}" +
    ".hbn-cb-link{background:none;border:0;padding:0;margin:12px 0 0;color:#111;font:inherit;font-size:14px;font-weight:600;text-decoration:underline;cursor:pointer}" +
    ".hbn-cb label.hbn-cb-opt{display:flex;gap:10px;align-items:flex-start;background:#fff;border:1.5px solid #c8c8c8;border-radius:10px;padding:12px;margin:8px 0 0;cursor:pointer;font-weight:400}" +
    ".hbn-cb-opt input{margin:3px 0 0;flex:none;width:18px;height:18px}" +
    ".hbn-cb-opt b{display:block;font-size:14px}.hbn-cb-opt span{display:block;font-size:12.5px;color:#555;margin-top:2px}" +
    ".hbn-cb-opt.on{border-color:#111;box-shadow:0 0 0 1px #111 inset}" +
    ".hbn-cb-fotos{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}" +
    ".hbn-cb-foto{width:72px;height:72px;border-radius:8px;object-fit:cover;border:1px solid #ddd}" +
    ".hbn-cb-addfoto{width:72px;height:72px;border:1.5px dashed #aaa;border-radius:8px;background:#fff;font:inherit;font-size:12px;color:#555;cursor:pointer}" +
    ".hbn-cb label.hbn-cb-check{display:flex;gap:10px;align-items:flex-start;font-size:13.5px;font-weight:400;margin:4px 0 0}.hbn-cb-check input{margin-top:3px;width:18px;height:18px;flex:none}" +
    ".hbn-cb-btn{display:flex;align-items:center;justify-content:center;width:100%;height:50px;border:0;border-radius:4px;background:var(--button-background,#c41828);color:var(--button-foreground,#fff);font:inherit;font-size:13px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;cursor:pointer;margin-top:6px}" +
    ".hbn-cb-btn[disabled]{opacity:.6;cursor:default}" +
    ".hbn-cb-ok{background:#f8f2e9;border-radius:16px;padding:26px 18px;text-align:center}" +
    ".hbn-cb-ok h3{margin:0 0 6px;font-size:20px}.hbn-cb-ok .hbn-cb-num{font-size:26px;font-weight:800;letter-spacing:.04em;margin:8px 0 14px}" +
    ".hbn-cb-ok p{margin:8px 0;font-size:14.5px}.hbn-cb-ok a.hbn-cb-wa{display:inline-block;margin-top:10px;padding:12px 18px;border-radius:4px;background:#111;color:#fff;text-decoration:none;font-weight:700;font-size:13px;letter-spacing:.06em;text-transform:uppercase}" +
    ".hbn-cb-aviso{font-size:12.5px;color:#555;margin:10px 0 0}" +
    /* Tarjeta de pasos (arriba), eyebrow, condiciones y nota de locales (abajo). Paleta Heben: crema #f8f2e9, rojo #c41828. */
    ".hbn-cb-wrap{max-width:640px;margin:0 auto;color:#111;line-height:1.45}.hbn-cb-wrap *{box-sizing:border-box}" +
    ".hbn-cb-hero{background:#f8f2e9;border-radius:16px;padding:22px 18px 8px;margin:0 0 22px}" +
    ".hbn-cb-pill{display:inline-block;background:#fff;color:#c41828;font-size:11px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;padding:6px 12px;border-radius:999px;margin:0 0 12px}" +
    ".hbn-cb-hero h2{margin:0 0 4px;font-size:26px;line-height:1.15;font-weight:800;letter-spacing:-.01em;text-transform:none}" +
    ".hbn-cb-hero>p{margin:0 0 18px;font-size:15px;color:#555}" +
    ".hbn-cb-pasos{list-style:none;margin:0;padding:0}" +
    ".hbn-cb-pasos li{position:relative;padding:0 0 18px 44px;margin:0;font-size:14px;color:#555}" +
    ".hbn-cb-pasos li:before{content:attr(data-n);position:absolute;left:0;top:-2px;width:30px;height:30px;border-radius:50%;background:#c41828;color:#fff;font-weight:800;font-size:14px;line-height:30px;text-align:center}" +
    ".hbn-cb-pasos li:after{content:'';position:absolute;left:14px;top:30px;bottom:0;border-left:2px solid #ecdcc6}" +
    ".hbn-cb-pasos li:last-child:after{display:none}" +
    ".hbn-cb-pasos b{display:block;color:#111;font-size:15.5px;margin:0 0 2px}" +
    ".hbn-cb-eyebrow{font-size:12px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:#111;margin:0 0 10px}" +
    ".hbn-cb-cond{background:#faf8f5;border:1px solid #e9e3da;border-radius:14px;padding:18px 16px;margin:6px 0 14px}" +
    ".hbn-cb-cond h3{margin:0 0 10px;font-size:13px;font-weight:700;letter-spacing:.08em;text-transform:uppercase}" +
    ".hbn-cb-cond ul{list-style:none;margin:0;padding:0}" +
    ".hbn-cb-cond li{position:relative;padding:0 0 9px 28px;margin:0;font-size:14px;color:#333}" +
    ".hbn-cb-cond li:before{content:'';position:absolute;left:0;top:3px;width:18px;height:18px;border-radius:50%;background:#c41828}" +
    ".hbn-cb-cond li:after{content:'';position:absolute;left:6px;top:7px;width:5px;height:9px;border:solid #fff;border-width:0 2px 2px 0;transform:rotate(45deg)}" +
    ".hbn-cb-cond a{color:#111}" +
    ".hbn-cb-local{background:#fff;border:1px solid #e9e3da;border-left:4px solid #c41828;border-radius:14px;padding:14px 16px;margin:0 0 22px;font-size:14px;color:#333}.hbn-cb-local b{color:#111}" +
    ".hbn-cb-wa2{display:flex;align-items:center;justify-content:center;height:48px;border-radius:10px;background:#e7f5ea;color:#1b6b36;font-weight:700;font-size:14px;text-decoration:none;margin:0 0 8px}" +
    "@media(max-width:480px){.hbn-cb-row{flex-direction:column;gap:0}.hbn-cb-hero h2{font-size:24px}}";
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  /* ---------- UTILIDADES ---------- */
  function el(tag, attrs, children) {
    var n = document.createElement(tag);
    if (attrs) for (var k in attrs) {
      if (k === "html") n.innerHTML = attrs[k];
      else if (k === "text") n.textContent = attrs[k];
      else if (k.indexOf("on") === 0) n.addEventListener(k.slice(2), attrs[k]);
      else n.setAttribute(k, attrs[k]);
    }
    (children || []).forEach(function (c) { if (c) n.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return n;
  }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function field(label, input, hint) {
    var wrap = el("div");
    var l = el("label", { html: esc(label) + (hint ? " <small>" + esc(hint) + "</small>" : "") });
    wrap.appendChild(l); wrap.appendChild(input);
    wrap.appendChild(el("div", { "class": "hbn-cb-msg" }));
    return wrap;
  }
  function select(name, opts, placeholder) {
    var s = el("select", { name: name });
    s.appendChild(el("option", { value: "", text: placeholder || "Elegí una opción" }));
    opts.forEach(function (o) { s.appendChild(el("option", { value: typeof o === "string" ? o : o.id, text: typeof o === "string" ? o : o.txt })); });
    return s;
  }
  function setErr(input, msg) {
    var box = input.closest ? input.closest("div") : input.parentNode;
    var m = box && box.querySelector(".hbn-cb-msg");
    if (msg) { input.classList.add("hbn-cb-err"); if (m) { m.textContent = msg; m.style.display = "block"; } }
    else { input.classList.remove("hbn-cb-err"); if (m) m.style.display = "none"; }
    return !msg;
  }
  function ticket() {
    var d = new Date(), p = function (n) { return (n < 10 ? "0" : "") + n; };
    var r = Math.floor(Math.random() * 9000 + 1000);
    return "C-" + String(d.getFullYear()).slice(2) + p(d.getMonth() + 1) + p(d.getDate()) + "-" + r;
  }
  function comprimir(file, cb) {
    var img = new Image(), url = URL.createObjectURL(file);
    img.onload = function () {
      var w = img.width, h = img.height, k = Math.min(1, FOTO_MAX_PX / Math.max(w, h));
      var c = document.createElement("canvas"); c.width = Math.round(w * k); c.height = Math.round(h * k);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      cb(c.toDataURL("image/jpeg", 0.82));
    };
    img.onerror = function () { URL.revokeObjectURL(url); cb(null); };
    img.src = url;
  }

  /* ---------- ESTADO ---------- */
  var pares = [];           /* [{box, modelo, talle, motivo, comentario, fotos:[dataURL]}] */
  var root, form, btn, paresBox;

  /* ---------- UN PAR ---------- */
  function agregarPar(datos) {
    if (pares.length >= MAX_PARES) return;
    var p = { fotos: [] };
    p.modelo = el("input", { type: "text", name: "modelo", placeholder: "Ej: DESTELLO NEGRO", autocomplete: "off" });
    p.talle = select("talle", TALLES, "Talle");
    p.motivo = select("motivo", MOTIVOS, "¿Por qué lo cambiás?");
    p.comentario = el("textarea", { name: "comentario", placeholder: "Contanos lo que nos sirva saber (opcional)" });
    p.fotosBox = el("div", { "class": "hbn-cb-fotos" });
    p.fotoInput = el("input", { type: "file", accept: "image/*", multiple: "multiple", style: "display:none" });
    p.addFoto = el("button", { type: "button", "class": "hbn-cb-addfoto", text: "+ Foto" });
    p.addFoto.addEventListener("click", function () { p.fotoInput.click(); });
    p.fotoInput.addEventListener("change", function () {
      Array.prototype.slice.call(p.fotoInput.files, 0, MAX_FOTOS - p.fotos.length).forEach(function (f) {
        comprimir(f, function (data) { if (data) { p.fotos.push(data); pintarFotos(p); } });
      });
      p.fotoInput.value = "";
    });
    p.fotoField = field("Foto del par", p.fotosBox, "hasta " + MAX_FOTOS + " fotos");
    p.fotoField.appendChild(p.fotoInput);
    p.motivo.addEventListener("change", function () { actualizarFoto(p); guardar(); });

    p.box = el("div", { "class": "hbn-cb-par" }, [
      el("h4", { text: "Par " + (pares.length + 1) }),
      field("Modelo", p.modelo, "como figura en el pedido"),
      el("div", { "class": "hbn-cb-row" }, [field("Talle que compraste", p.talle), field("Motivo", p.motivo)]),
      p.fotoField,
      field("Comentario", p.comentario)
    ]);
    if (pares.length > 0) {
      p.box.appendChild(el("button", { type: "button", "class": "hbn-cb-quitar", text: "Quitar", onclick: function () {
        pares.splice(pares.indexOf(p), 1); p.box.parentNode.removeChild(p.box); renumerar(); guardar();
      } }));
    }
    pares.push(p);
    if (paresBox) paresBox.appendChild(p.box);
    if (datos) { p.modelo.value = datos.modelo || ""; p.talle.value = datos.talle || ""; p.motivo.value = datos.motivo || ""; p.comentario.value = datos.comentario || ""; }
    actualizarFoto(p); pintarFotos(p);
    return p;
  }
  function renumerar() { pares.forEach(function (p, i) { p.box.querySelector("h4").textContent = "Par " + (i + 1); }); }
  function motivoDe(p) { for (var i = 0; i < MOTIVOS.length; i++) if (MOTIVOS[i].id === p.motivo.value) return MOTIVOS[i]; return null; }
  function actualizarFoto(p) {
    var m = motivoDe(p), lab = p.fotoField.querySelector("label");
    lab.innerHTML = (m && m.foto) ? "Foto del par <small>obligatoria: mostranos la falla o lo que llegó</small>" : "Foto del par <small>opcional, hasta " + MAX_FOTOS + " fotos</small>";
  }
  function pintarFotos(p) {
    p.fotosBox.innerHTML = "";
    p.fotos.forEach(function (src, i) {
      var im = el("img", { "class": "hbn-cb-foto", src: src, alt: "Foto " + (i + 1), title: "Tocá para quitar" });
      im.addEventListener("click", function () { p.fotos.splice(i, 1); pintarFotos(p); });
      p.fotosBox.appendChild(im);
    });
    if (p.fotos.length < MAX_FOTOS) p.fotosBox.appendChild(p.addFoto);
  }

  /* ---------- OPCIONES (radio con tarjeta) ---------- */
  function radios(name, opts, onchange) {
    var box = el("div"), inputs = [];
    opts.forEach(function (o) {
      var r = el("input", { type: "radio", name: name, value: o.id });
      var lab = el("label", { "class": "hbn-cb-opt" }, [r, el("div", {}, [el("b", { text: o.txt }), o.sub ? el("span", { text: o.sub }) : null])]);
      r.addEventListener("change", function () {
        inputs.forEach(function (x) { x.parentNode.classList.toggle("on", x.checked); });
        if (onchange) onchange(r.value);
      });
      inputs.push(r); box.appendChild(lab);
    });
    box.appendChild(el("div", { "class": "hbn-cb-msg" }));
    box.valor = function () { for (var i = 0; i < inputs.length; i++) if (inputs[i].checked) return inputs[i].value; return ""; };
    box.poner = function (v) { inputs.forEach(function (x) { x.checked = (x.value === v); x.parentNode.classList.toggle("on", x.checked); }); if (onchange) onchange(v); };
    box.inputs = inputs;
    return box;
  }

  /* ---------- ARMADO ---------- */
  /* ---------- TARJETA DE PASOS Y CONDICIONES (lo que rodea al formulario) ---------- */
  function hero() {
    var pasos = [
      ["Cargá tu pedido", "Con el número de pedido y el mail de la compra."],
      ["Contanos qué cambiás", "El par, el motivo y una foto si llegó fallado."],
      ["Elegí qué querés", "Otro talle, otro color, otro modelo o un cupón. Fijate en la web que haya stock."],
      ["Elegí cómo nos lo mandás", "A un local Heben, por Andreani con nuestra etiqueta, o te lo retiran al entregarte el nuevo. El primer cambio es sin cargo."]
    ];
    return el("div", { "class": "hbn-cb-hero" }, [
      el("span", { "class": "hbn-cb-pill", text: "Cambios en 2 minutos" }),
      el("h2", { text: "Cambiá tu par" }),
      el("p", { text: "Lo pedís acá y te respondemos en 1 día hábil por mail y WhatsApp." }),
      el("ol", { "class": "hbn-cb-pasos" }, pasos.map(function (p, i) { return el("li", { "data-n": String(i + 1) }, [el("b", { text: p[0] }), p[1]]); }))
    ]);
  }
  /* Va arriba, entre los pasos y el formulario: abajo de todo no se llega, y es la duda más común. */
  function notaLocal() {
    return el("div", { "class": "hbn-cb-local hbn-cb-wrap", html: "👉🏻 <b>¿Compraste en un local Heben?</b> Acercate directamente al local con el par en su caja, sin uso y con el ticket. No hace falta el formulario. Los cambios están sujetos al stock del local." });
  }
  function condiciones() {
    var items = [
      "Tenés <b>" + PLAZO_DIAS + " días desde que recibiste el pedido</b> para pedir el cambio.",
      "El par tiene que estar sin uso, con su caja y etiquetas.",
      "<b>El primer cambio es sin cargo.</b>",
      "El cambio depende del stock al momento de hacerlo. Si no hay lo que pediste, te proponemos alternativas.",
      "Si el nuevo sale más, te mandamos un link de Mercado Pago por la diferencia. Si sale menos, te queda un cupón a favor.",
      "¿Preferís la devolución del dinero? Dentro de los mismos " + PLAZO_DIAS + " días: el envío de vuelta corre por tu cuenta y el reintegro va al mismo medio de pago en hasta 20 días hábiles.",
      "Los perfumes no tienen cambio ni devolución. Los pedidos a Tierra del Fuego no tienen devolución."
    ];
    return el("div", { "class": "hbn-cb-wrap" }, [
      el("div", { "class": "hbn-cb-cond" }, [
        el("h3", { text: "Condiciones del cambio" }),
        el("ul", null, items.map(function (t) { return el("li", { html: t }); })),
        el("p", { "class": "hbn-cb-aviso", html: "<a href=\"/cambios-y-devoluciones/\">Ver la política completa →</a>" })
      ]),
      el("a", { "class": "hbn-cb-wa2", href: "https://wa.me/" + WHATSAPP, target: "_blank", rel: "noopener", text: "¿Dudas? Escribinos por WhatsApp" })
    ]);
  }

  function armar(cont) {
    var f = {};
    f.pedido = el("input", { type: "text", name: "pedido", inputmode: "numeric", placeholder: "Ej: 23401", autocomplete: "off" });
    f.email = el("input", { type: "email", name: "email", placeholder: "El mail con el que compraste", autocomplete: "email" });
    f.nombre = el("input", { type: "text", name: "nombre", placeholder: "Nombre y apellido", autocomplete: "name" });
    f.whatsapp = el("input", { type: "tel", name: "whatsapp", inputmode: "tel", placeholder: "Ej: 261 555 1234", autocomplete: "tel" });

    var secPedido = el("div", { "class": "hbn-cb-sec" }, [
      el("h3", { text: "1 · Tu pedido" }),
      el("p", { "class": "hbn-cb-sub", text: "El número de pedido está en el mail de confirmación y en Mi cuenta → Pedidos." }),
      el("div", { "class": "hbn-cb-row" }, [field("Número de pedido", f.pedido), field("Mail de la compra", f.email)]),
      el("div", { "class": "hbn-cb-row" }, [field("Tu nombre", f.nombre), field("WhatsApp", f.whatsapp, "para coordinar")])
    ]);

    f.paresBox = paresBox = el("div");
    f.btnPar = el("button", { type: "button", "class": "hbn-cb-link", text: "+ Agregar otro par del mismo pedido", onclick: function () { agregarPar(); f.btnPar.style.display = pares.length >= MAX_PARES ? "none" : ""; } });
    var secPares = el("div", { "class": "hbn-cb-sec" }, [
      el("h3", { text: "2 · Qué querés cambiar" }),
      el("p", { "class": "hbn-cb-sub", text: "Tenés " + PLAZO_DIAS + " días desde que recibiste el pedido. El par tiene que estar sin uso, con su caja y etiquetas." }),
      f.paresBox, f.btnPar
    ]);

    f.nuevoModelo = el("input", { type: "text", name: "nuevo_modelo", placeholder: "Ej: DESTELLO SUELA", autocomplete: "off" });
    f.nuevoTalle = select("nuevo_talle", TALLES, "Talle");
    f.nuevoColor = el("input", { type: "text", name: "nuevo_color", placeholder: "Ej: NEGRO", autocomplete: "off" });
    f.nuevoBox = el("div", { style: "display:none" }, [
      field("Modelo que querés", f.nuevoModelo, "con stock en heben.com.ar"),
      el("div", { "class": "hbn-cb-row" }, [field("Talle", f.nuevoTalle), field("Color", f.nuevoColor)])
    ]);
    f.devolucionAviso = el("p", { "class": "hbn-cb-aviso", style: "display:none", text: "Para la devolución del dinero el envío de vuelta corre por tu cuenta y el reintegro se hace al mismo medio de pago dentro de los 20 días hábiles de recibido el par." });
    f.quiero = radios("quiero", QUIERO, function (v) {
      f.nuevoBox.style.display = (v === "talle" || v === "modelo") ? "" : "none";
      f.devolucionAviso.style.display = v === "devolucion" ? "" : "none";
      f.nuevoColor.parentNode.style.display = v === "talle" ? "none" : "";
      guardar();
    });
    var secQuiero = el("div", { "class": "hbn-cb-sec" }, [
      el("h3", { text: "3 · Qué querés a cambio" }),
      el("p", { "class": "hbn-cb-sub", text: "El cambio depende del stock que haya en el momento de hacerlo: fijate en heben.com.ar que el modelo y el talle que querés estén disponibles. Si no hay, te contactamos para buscar una alternativa. Si el nuevo sale más, te mandamos un link de Mercado Pago por la diferencia; si sale menos, te queda un cupón a favor." }),
      f.quiero, f.nuevoBox, f.devolucionAviso
    ]);

    f.local = select("local", LOCALES, "Elegí el local");
    f.localBox = el("div", { style: "display:none" }, [field("¿A qué local lo llevás?", f.local)]);
    f.direccion = el("input", { type: "text", name: "direccion", placeholder: "Sólo si es distinta a la del pedido", autocomplete: "off" });
    f.direccionBox = el("div", { style: "display:none" }, [field("Dirección para recibir el par nuevo", f.direccion, "opcional")]);
    f.devuelvo = radios("devuelvo", DEVUELVO, function (v) {
      f.localBox.style.display = v === "local" ? "" : "none";
      f.direccionBox.style.display = (v === "andreani" || v === "retiro") ? "" : "none";
      guardar();
    });
    var secDevuelvo = el("div", { "class": "hbn-cb-sec" }, [
      el("h3", { text: "4 · Cómo nos hacés llegar el par" }),
      el("p", { "class": "hbn-cb-sub", text: "El primer cambio es sin cargo, elijas lo que elijas." }),
      f.devuelvo, f.localBox, f.direccionBox
    ]);

    f.acepto = el("input", { type: "checkbox", name: "acepto" });
    f.hp = el("input", { type: "text", name: "web", tabindex: "-1", autocomplete: "off", style: "position:absolute;left:-9999px;width:1px;height:1px;opacity:0" });
    btn = el("button", { type: "submit", "class": "hbn-cb-btn", text: "Enviar solicitud de cambio" });
    var secEnviar = el("div", { "class": "hbn-cb-sec" }, [
      el("label", { "class": "hbn-cb-check" }, [f.acepto, el("span", { html: "Leí las condiciones: " + PLAZO_DIAS + " días desde la entrega, par sin uso, con caja y etiquetas. Te respondemos en 1 día hábil por mail y WhatsApp." })]),
      el("div", { "class": "hbn-cb-msg" }),
      f.hp, btn
    ]);

    form = el("form", { "class": "hbn-cb", novalidate: "novalidate" }, [secPedido, secPares, secQuiero, secDevuelvo, secEnviar]);
    form.addEventListener("submit", enviar);
    form.addEventListener("input", function () { clearTimeout(form._t); form._t = setTimeout(guardar, 400); });
    cont.appendChild(el("p", { "class": "hbn-cb-eyebrow hbn-cb-wrap", text: "Empezá por acá" }));
    cont.appendChild(form);
    cont.appendChild(condiciones());
    root = cont; form._f = f;

    var b = leerBorrador();
    if (b && b.pares && b.pares.length) {
      ["pedido", "email", "nombre", "whatsapp", "nuevoModelo", "nuevoTalle", "nuevoColor", "direccion"].forEach(function (k) { if (b[k] != null) f[k].value = b[k]; });
      b.pares.forEach(function (d) { agregarPar(d); });
      if (b.quiero) f.quiero.poner(b.quiero);
      if (b.devuelvo) f.devuelvo.poner(b.devuelvo);
      if (b.local) f.local.value = b.local;
    } else {
      agregarPar();
    }
    f.btnPar.style.display = pares.length >= MAX_PARES ? "none" : "";
  }

  /* ---------- BORRADOR ---------- */
  function datos() {
    var f = form._f;
    return {
      pedido: f.pedido.value.replace(/[^\d]/g, ""), email: f.email.value.trim(), nombre: f.nombre.value.trim(), whatsapp: f.whatsapp.value.trim(),
      pares: pares.map(function (p) { var m = motivoDe(p); return { modelo: p.modelo.value.trim(), talle: p.talle.value, motivo: p.motivo.value, motivo_txt: m ? m.txt : "", comentario: p.comentario.value.trim(), fotos: p.fotos }; }),
      quiero: f.quiero.valor(), nuevoModelo: f.nuevoModelo.value.trim(), nuevoTalle: f.nuevoTalle.value, nuevoColor: f.nuevoColor.value.trim(),
      devuelvo: f.devuelvo.valor(), local: f.local.value, direccion: f.direccion.value.trim()
    };
  }
  function guardar() {
    try {
      var d = datos(); d.pares = d.pares.map(function (p) { var q = {}; for (var k in p) if (k !== "fotos") q[k] = p[k]; return q; });
      d._t = Date.now(); localStorage.setItem(DRAFT_KEY, JSON.stringify(d));
    } catch (e) {}
  }
  function leerBorrador() {
    try { var d = JSON.parse(localStorage.getItem(DRAFT_KEY) || "null"); if (d && Date.now() - d._t < DRAFT_HORAS * 3600e3) return d; } catch (e) {}
    return null;
  }

  /* ---------- VALIDACIÓN Y ENVÍO ---------- */
  function validar() {
    var f = form._f, ok = true, primero = null;
    function chk(input, cond, msg) { var r = setErr(input, cond ? "" : msg); if (!r && !primero) primero = input; ok = ok && r; }
    chk(f.pedido, /^\d{3,8}$/.test(f.pedido.value.replace(/[^\d]/g, "")), "Poné el número de pedido (sólo números).");
    chk(f.email, /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.value.trim()), "Revisá el mail.");
    chk(f.nombre, f.nombre.value.trim().length >= 3, "Poné tu nombre.");
    chk(f.whatsapp, f.whatsapp.value.replace(/\D/g, "").length >= 8, "Poné un WhatsApp para coordinar.");
    pares.forEach(function (p) {
      chk(p.modelo, p.modelo.value.trim().length >= 2, "¿Qué modelo es?");
      chk(p.talle, !!p.talle.value, "Elegí el talle.");
      chk(p.motivo, !!p.motivo.value, "Elegí el motivo.");
      var m = motivoDe(p);
      var fm = p.fotoField.querySelector(".hbn-cb-msg");
      if (m && m.foto && !p.fotos.length) { fm.textContent = "Para este motivo necesitamos una foto."; fm.style.display = "block"; ok = false; if (!primero) primero = p.addFoto; }
      else fm.style.display = "none";
      if (m && m.id === "otro") chk(p.comentario, p.comentario.value.trim().length >= 5, "Contanos qué te llegó.");
    });
    var q = f.quiero.valor(), qm = f.quiero.querySelector(".hbn-cb-msg");
    if (!q) { qm.textContent = "Elegí qué querés a cambio."; qm.style.display = "block"; ok = false; if (!primero) primero = f.quiero; } else qm.style.display = "none";
    if (q === "talle" || q === "modelo") {
      chk(f.nuevoModelo, f.nuevoModelo.value.trim().length >= 2, "¿Qué modelo querés?");
      chk(f.nuevoTalle, !!f.nuevoTalle.value, "Elegí el talle.");
    }
    var d = f.devuelvo.valor(), dm = f.devuelvo.querySelector(".hbn-cb-msg");
    if (!d) { dm.textContent = "Elegí cómo nos hacés llegar el par."; dm.style.display = "block"; ok = false; if (!primero) primero = f.devuelvo; } else dm.style.display = "none";
    if (d === "local") chk(f.local, !!f.local.value, "Elegí el local.");
    var am = f.acepto.parentNode.nextSibling;
    if (!f.acepto.checked) { am.textContent = "Marcá que leíste las condiciones."; am.style.display = "block"; ok = false; if (!primero) primero = f.acepto; } else am.style.display = "none";
    if (!ok && primero && primero.scrollIntoView) primero.scrollIntoView({ behavior: "smooth", block: "center" });
    return ok;
  }

  function resumenTexto(d) {
    var t = "Solicitud de cambio " + d.ticket + "\nPedido #" + d.pedido + " · " + d.nombre + " · " + d.email + " · WhatsApp " + d.whatsapp + "\n";
    d.pares.forEach(function (p, i) { t += "Par " + (i + 1) + ": " + p.modelo + " talle " + p.talle + " · " + p.motivo_txt + (p.comentario ? " · " + p.comentario : "") + "\n"; });
    var q = QUIERO.filter(function (x) { return x.id === d.quiero; })[0];
    t += "Quiere: " + (q ? q.txt : d.quiero) + (d.nuevoModelo ? " → " + d.nuevoModelo + " talle " + d.nuevoTalle + (d.nuevoColor ? " " + d.nuevoColor : "") : "") + "\n";
    var dv = DEVUELVO.filter(function (x) { return x.id === d.devuelvo; })[0];
    t += "Devuelve: " + (dv ? dv.txt : d.devuelvo) + (d.local ? " · " + d.local : "") + (d.direccion ? " · Dirección: " + d.direccion : "") + "\n";
    return t;
  }

  function enviar(ev) {
    ev.preventDefault();
    if (form._f.hp.value) return;             /* bot */
    if (!validar()) return;
    var d = datos(); d.ticket = ticket(); d.fecha = new Date().toISOString(); d.url = location.href;
    d.fotos_total = d.pares.reduce(function (n, p) { return n + p.fotos.length; }, 0);
    btn.disabled = true; btn.textContent = "Enviando…";
    var fallo = function () {
      btn.disabled = false; btn.textContent = "Enviar solicitud de cambio";
      var txt = resumenTexto(d);
      var msg = form.querySelector(".hbn-cb-sec:last-child .hbn-cb-msg");
      msg.innerHTML = "No pudimos enviar la solicitud. Probá de nuevo en un momento, o mandanos este resumen por " +
        "<a href=\"https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(txt + "(Adjunto fotos si hace falta)") + "\" target=\"_blank\" rel=\"noopener\">WhatsApp</a> o por " +
        "<a href=\"mailto:" + MAIL_EQUIPO + "?subject=" + encodeURIComponent("Cambio " + d.ticket + " · pedido #" + d.pedido) + "&body=" + encodeURIComponent(txt) + "\">mail</a>.";
      msg.style.display = "block";
    };
    if (!/^https:\/\/script\.google\.com\//.test(ENDPOINT)) { fallo(); return; }
    var pedidoDataLayer = function () {
      try { window.dataLayer = window.dataLayer || []; window.dataLayer.push({ event: "hbn_cambio_enviado", ticket: d.ticket, motivo: d.pares[0].motivo, quiere: d.quiero, devuelve: d.devuelvo }); } catch (e) {}
      try { (function () { window.dataLayerTN.push(arguments); })("event", "hbn_cambio_enviado", { motivo: d.pares[0].motivo, quiere: d.quiero, devuelve: d.devuelvo }); } catch (e) {}
    };
    fetch(ENDPOINT, { method: "POST", body: JSON.stringify(d), headers: { "Content-Type": "text/plain;charset=utf-8" }, redirect: "follow" })
      .then(function (r) { return r.ok ? r.json() : Promise.reject(r.status); })
      .then(function (j) {
        if (!j || !j.ok) return Promise.reject(j && j.error);
        try { localStorage.removeItem(DRAFT_KEY); } catch (e) {}
        pedidoDataLayer();
        mostrarOk(d, j.ticket || d.ticket);
      })
      .catch(fallo);
  }

  function mostrarOk(d, num) {
    var q = QUIERO.filter(function (x) { return x.id === d.quiero; })[0];
    var dv = DEVUELVO.filter(function (x) { return x.id === d.devuelvo; })[0];
    var pasos = {
      local: "Llevá el par con su caja al local " + esc(d.local) + ". Cuando lo reciban, salimos con el cambio.",
      andreani: "En el próximo día hábil te mandamos la etiqueta de Andreani por mail o WhatsApp. Lo dejás en cualquier sucursal y, cuando lo recibimos, despachamos el nuevo.",
      retiro: "Coordinamos con Andreani para que te entreguen el par nuevo y se lleven el que devolvés en la misma visita. Te confirmamos el día por WhatsApp."
    };
    var ok = el("div", { "class": "hbn-cb-ok" }, [
      el("h3", { text: "¡Listo, " + esc(d.nombre.split(" ")[0]) + "!" }),
      el("p", { text: "Tu solicitud de cambio es la" }),
      el("div", { "class": "hbn-cb-num", text: num }),
      el("p", { html: "<b>Pedido #" + esc(d.pedido) + "</b> · " + d.pares.map(function (p) { return esc(p.modelo) + " talle " + esc(p.talle); }).join(" · ") + "<br>" + esc(q ? q.txt : "") + (d.nuevoModelo ? ": " + esc(d.nuevoModelo) + " talle " + esc(d.nuevoTalle) + (d.nuevoColor ? " " + esc(d.nuevoColor) : "") : "") }),
      el("p", { html: "<b>Qué sigue:</b> " + (pasos[d.devuelvo] || "") + " Te respondemos en 1 día hábil a " + esc(d.email) + " y por WhatsApp." + (d.quiero === "modelo" || d.quiero === "talle" ? " Primero confirmamos que haya stock de lo que pediste; si no hay, te proponemos una alternativa. Si hay diferencia de precio te mandamos el link de Mercado Pago; si sale menos, te queda un cupón." : "") }),
      el("a", { "class": "hbn-cb-wa", href: "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent("Hola, acabo de enviar la solicitud de cambio " + num + " (pedido #" + d.pedido + ")"), target: "_blank", rel: "noopener", text: "Escribirnos por WhatsApp" }),
      el("p", { "class": "hbn-cb-aviso", text: "Guardá el número de solicitud. Con él te atendemos más rápido en cualquier local." })
    ]);
    form.parentNode.replaceChild(ok, form);
    var cont = ok.parentNode; [".hbn-cb-hero", ".hbn-cb-eyebrow"].forEach(function (sel) { var n = cont.querySelector(sel); if (n) n.style.display = "none"; });
    ok.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  /* ---------- ARRANQUE ---------- */
  function contenedor() {
    var c = document.getElementById("hbn-cambios");
    if (c) return c;
    var page = document.querySelector(".page-content, .js-page-content, [data-store='page'], main .container, main");
    c = document.createElement("div"); c.id = "hbn-cambios";
    if (page) page.appendChild(c); else document.body.appendChild(c);
    return c;
  }
  /* La app Boris (instalada, sin uso) agrega en esta misma página un bloque
     "Inicia tu gestión" que lleva a su portal, con el texto en "tú". Se saca
     para que no aparezca duplicado debajo del formulario. Si Boris se
     desinstala, esto no hace nada. */
  function sacarBoris() {
    var links = document.querySelectorAll('a[href*="borisreturns"]');
    for (var i = 0; i < links.length; i++) {
      var box = links[i].closest(".user-content > .container, .user-content > div");
      if (!box || box.querySelector("#hbn-cambios")) box = links[i].parentNode;
      if (box && box.parentNode) box.parentNode.removeChild(box);
    }
  }
  /* El texto que tiene la página en Tienda Nube (pagina-cambios.html) queda como
     respaldo para cuando no corre GTM. Con el formulario dibujado se oculta,
     porque la tarjeta de pasos y las condiciones ya dicen lo mismo. */
  function ocultarRespaldo(c) {
    var p = c.parentNode; if (!p) return;
    for (var i = 0; i < p.children.length; i++) if (p.children[i] !== c) p.children[i].style.display = "none";
  }
  function init() { var c = contenedor(); c.innerHTML = ""; c.appendChild(hero()); c.appendChild(notaLocal()); armar(c); ocultarRespaldo(c); sacarBoris(); setTimeout(sacarBoris, 1500); setTimeout(sacarBoris, 4000); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
