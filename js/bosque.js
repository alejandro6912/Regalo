/*
  EL BOSQUE (solo se ve en pantallas anchas, a los lados del cuarto)

  Qué hace este archivo:
  1. Dibuja el fondo del bosque nevado (img/bosque/fondo.webp, SIN animales pintados)
     y pone encima a las ardillas, el búho y el venado como dibujos sueltos.
  2. Crea 4 zonas invisibles sobre los troncos. Si se tocan en el orden 1, 3, 2, 4
     "despierta" el bosque: la nieve empieza a caer y los animales quedan tocables.
     Repetir el patrón apaga la nieve y los deja quietos otra vez.
  3. Con el bosque despierto, cada animal hace su animación SOLO cuando lo tocas
     (y vuelve a su sitio al terminar):
        - ardillas: se besan, se separan, corren al árbol 3, salen globitos y regresan
        - búho: se va volando por detrás de la cabaña, vuelve y se posa
        - venado: se pone alerta, sale corriendo a la derecha, vuelve a los 20 s caminando
  4. No hay ninguna pista en pantalla de que existe.

  Para CAMBIAR el patrón: edita PATRON. Los números son los troncos (1 y 2 y 3 a la izquierda,
  4 a la derecha). Para cambiar el tiempo máximo entre toques: ESPERA_TOQUES.
  Para cambiar cuánto tarda el venado en volver: VENADO_FUERA.
  Las posiciones están en píxeles de la imagen original del bosque (1344 × 756).
*/
(function () {
  'use strict';

  var NW = 1344, NH = 756;
  var PATRON = [1, 3, 2, 4];
  var ESPERA_TOQUES = 5000;          // si pasan más ms entre dos toques, el patrón vuelve a empezar
  var VENADO_FUERA = 20000;          // ms que el venado pasa fuera de pantalla antes de volver

  // Troncos tocables: x, y, ancho y alto en píxeles de la imagen (1344 × 756)
  var TRONCOS = [
    { n: 1, x: 60,   y: 20, w: 78, h: 630 },
    { n: 2, x: 298,  y: 20, w: 46, h: 535 },
    { n: 3, x: 388,  y: 20, w: 56, h: 620 },
    { n: 4, x: 1250, y: 20, w: 52, h: 630 }
  ];

  // Dónde apoyan los pies (x centro, y suelo) y cuánto miden de ancho
  var P = {
    macho:  { x: 254.5, y: 645, w: 65 },
    hembra: { x: 319,   y: 644, w: 70 },
    beso:   { x: 287,   y: 646, w: 138 },
    correM: { w: 84 },
    correH: { w: 76 },
    buho:   { x: 918,   y: 137, w: 122 },
    arbol3: { x: 414,   y: 646 },
    venado: { x: 1080,  y: 634 }
  };
  // Tamaño (ancho) de cada pose del venado en píxeles de la imagen del bosque
  var VW = { come: 190.6, alerta: 179.9, salto: 200, trote: 196.2 };   // (88 % del tamaño original, para que encaje con el paisaje)
  // Zonas tocables de los animales (solo responden con el bosque despierto)
  var ZONAS = [
    { a: 'ardillas', x: 212, y: 552, w: 146, h: 98 },
    { a: 'buho',     x: 855, y: 42,  w: 128, h: 100 },
    { a: 'venado',   x: 972, y: 470, w: 230, h: 174 }
  ];
  // Dónde salen los globitos (cerca del árbol 3), en el orden en que aparecen
  var GLOBOS = [
    { k: 'h1',  x: 378, y: 588, t: 0 },
    { k: 'ANH', x: 458, y: 556, t: 600 },
    { k: 'h2',  x: 402, y: 526, t: 1200 },
    { k: 'h3',  x: 474, y: 612, t: 1750 },
    { k: 'OH',  x: 346, y: 566, t: 2300 },
    { k: 'h1',  x: 438, y: 508, t: 2750 },
    { k: 'h2',  x: 372, y: 622, t: 3200 },
    { k: 'ANH', x: 330, y: 536, t: 3600 },
    { k: 'h3',  x: 492, y: 572, t: 3950 },
    { k: 'OH',  x: 420, y: 596, t: 4250 }
  ];
  var VIDA_GLOBO = 1000;             // cada globito dura 1 segundo

  var reducir = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (id) { return document.getElementById(id); };
  var pctX = function (x) { return (x / NW * 100) + '%'; };
  var pctY = function (y) { return (y / NH * 100) + '%'; };

  /* ---------- Construcción ---------- */
  var raiz = document.createElement('div');
  raiz.id = 'bosque';
  raiz.setAttribute('aria-hidden', 'true');
  var esc = document.createElement('div');
  esc.className = 'bosque-escena';
  raiz.appendChild(esc);
  var fondo = new Image();
  fondo.className = 'bosque-fondo'; fondo.alt = ''; fondo.draggable = false;
  fondo.src = 'img/bosque/fondo.webp';
  esc.appendChild(fondo);
  var lienzo = document.createElement('canvas');
  lienzo.className = 'bosque-nieve';
  raiz.insertBefore(lienzo, esc.nextSibling);
  document.body.insertBefore(raiz, document.body.firstChild);

  function sprite(src, clase) {
    var w = document.createElement('div');
    w.className = 'bs ' + (clase || '');
    var im = new Image(); im.alt = ''; im.draggable = false; im.src = src;
    w.appendChild(im);
    esc.appendChild(w);
    w._im = im;
    w.st = { x: 0, y: 0, w: 50, s: 1, sx: 1, r: 0, o: 1 };
    return w;
  }
  function pintar(el) {
    var s = el.st;
    el.style.left = pctX(s.x);
    el.style.top = pctY(s.y);
    el.style.width = pctX(s.w);
    el.style.opacity = s.o;
    el.style.transform = 'translate(-50%,-100%) rotate(' + s.r + 'deg) scale(' + (s.s * s.sx) + ',' + s.s + ')';
  }
  function poner(el, o) { for (var k in o) { el.st[k] = o[k]; } pintar(el); return el; }

  var macho  = poner(sprite('img/bosque/ardilla-macho.webp', 'bs--resp'),  { x: P.macho.x,  y: P.macho.y,  w: P.macho.w });
  var hembra = poner(sprite('img/bosque/ardilla-hembra.webp', 'bs--resp'), { x: P.hembra.x, y: P.hembra.y, w: P.hembra.w });
  var beso   = poner(sprite('img/bosque/ardillas-beso.webp'),  { x: P.beso.x, y: P.beso.y, w: P.beso.w, o: 0 });
  var correM = poner(sprite('img/bosque/ardilla-macho-corre.webp'),  { x: P.macho.x,  y: P.macho.y,  w: P.correM.w, o: 0 });
  var correH = poner(sprite('img/bosque/ardilla-hembra-corre.webp'), { x: P.hembra.x, y: P.hembra.y, w: P.correH.w, o: 0 });
  var buho   = poner(sprite('img/bosque/buho.webp', 'bs--flota'), { x: P.buho.x, y: P.buho.y, w: P.buho.w });

  // Venado: 4 poses apiladas (solo se ve una a la vez). Pies = centro abajo.
  var vSpr = {};
  ['come', 'alerta', 'salto', 'trote'].forEach(function (k) {
    vSpr[k] = poner(sprite('img/bosque/venado-' + k + '.webp'), { x: P.venado.x, y: P.venado.y, w: VW[k], o: k === 'come' ? 1 : 0 });
  });
  // La roca por delante del venado (tapa sus patas traseras mientras está comiendo)
  var roca = new Image();
  roca.className = 'bosque-oclusor'; roca.alt = ''; roca.draggable = false; roca.src = 'img/bosque/roca-venado.webp';
  roca.style.cssText = 'left:' + pctX(1096) + ';top:' + pctY(560) + ';width:' + pctX(168);
  esc.appendChild(roca);

  // Oclusor: el tronco del árbol 3 por encima de las ardillas, para que corran "por detrás"
  var oc = new Image();
  oc.className = 'bosque-oclusor'; oc.alt = ''; oc.draggable = false; oc.src = 'img/bosque/tronco3.webp';
  oc.style.cssText = 'left:' + pctX(378) + ';top:' + pctY(572) + ';width:' + pctX(78);
  esc.appendChild(oc);

  var globosCapa = document.createElement('div');
  globosCapa.className = 'bosque-globos';
  esc.appendChild(globosCapa);

  /* ---------- Zonas invisibles del patrón ---------- */
  TRONCOS.forEach(function (t) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'bosque-zona'; b.tabIndex = -1;
    b.setAttribute('aria-hidden', 'true'); b.setAttribute('data-tronco', t.n);
    b.style.cssText = 'left:' + pctX(t.x) + ';top:' + pctY(t.y) + ';width:' + pctX(t.w) + ';height:' + pctY(t.h);
    b.addEventListener('click', function () { tocar(t.n); });
    esc.appendChild(b);
  });

  ZONAS.forEach(function (z) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'bosque-zona bosque-zona--animal'; b.tabIndex = -1;
    b.setAttribute('aria-hidden', 'true'); b.setAttribute('data-animal', z.a);
    b.style.cssText = 'left:' + pctX(z.x) + ';top:' + pctY(z.y) + ';width:' + pctX(z.w) + ';height:' + pctY(z.h);
    b.addEventListener('click', function () { tocarAnimal(z.a); });
    esc.appendChild(b);
  });

  /* ---------- Animación básica ---------- */
  var timers = [];
  function en(ms, fn) { var id = setTimeout(fn, ms); timers.push(id); return id; }
  function ahora() { return (window.performance && performance.now) ? performance.now() : Date.now(); }
  function animar(ms, fn, fin) {
    var t0 = ahora();
    (function paso() {
      var t = Math.min(1, (ahora() - t0) / ms);
      fn(t);
      if (t < 1) { requestAnimationFrame(paso); } else if (fin) { fin(); }
    })();
  }
  var suave = function (t) { return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; };
  var sale = function (t) { return 1 - Math.pow(1 - t, 3); };
  function aparecer(el, ms, o) { var o0 = el.st.o; animar(ms, function (t) { poner(el, { o: o0 + ((o === undefined ? 1 : o) - o0) * t }); }); }
  function salto(el, alto, ms, fin) {
    var y0 = el.st.y;
    animar(ms, function (t) { poner(el, { y: y0 - Math.sin(t * Math.PI) * alto }); }, function () { poner(el, { y: y0 }); if (fin) { fin(); } });
  }

  /* ---------- Escena de las ardillas ---------- */
  var ardillasOcupadas = false;   // mientras dura su escena no responden a otro toque

  function escenaArdillas(fin) {
    // 0 s: entran besándose (con los corazones de la imagen)
    aparecer(macho, 180, 0); aparecer(hembra, 180, 0);
    poner(beso, { s: .92, o: 0 });
    animar(260, function (t) { poner(beso, { o: t, s: .92 + .08 * sale(t) }); });
    // vaivén suave mientras se besan
    en(280, function () { animar(2600, function (t) { poner(beso, { s: 1 + .02 * Math.sin(t * Math.PI * 4) }); }); });
    // 3 s: se separan y se miran (con un saltito de sorpresa)
    en(3000, function () {
      aparecer(beso, 150, 0);
      poner(macho, { o: 0 }); poner(hembra, { o: 0 });
      aparecer(macho, 150, 1); aparecer(hembra, 150, 1);
      salto(macho, 7, 330); en(160, function () { salto(hembra, 7, 330); });
      en(430, function () { salto(macho, 5, 280); salto(hembra, 5, 280); });
    });
    // 3,8 s: corren al árbol 3 (él primero, ella 0,3 s después)
    en(3800, function () {
      poner(correM, { x: P.macho.x, y: P.macho.y, o: 1, s: 1 });
      aparecer(macho, 60, 0); aparecer(hembra, 60, 0);
      correr(correM, P.arbol3.x, 1150, true);
      en(300, function () {
        poner(correH, { x: P.hembra.x, y: P.hembra.y, o: 1, s: 1 });
        correr(correH, P.arbol3.x + 3, 950, false);
      });
    });
    // 5,3 s: ya detrás del tronco → empiezan los globitos
    en(5300, function () {
      GLOBOS.forEach(function (g) { en(g.t, function () { globo(g); }); });
      en(GLOBOS[GLOBOS.length - 1].t + VIDA_GLOBO + 80, function () { volverArdillas(fin); });
    });
  }

  // Regresan corriendo desde detrás del árbol 3 hasta su sitio (el sprite de correr, mirando a la izquierda)
  function volverArdillas(fin) {
    function regresa(el, idle, destX, ms, saltos, listo) {
      var y0 = idle.st.y;
      poner(el, { x: P.arbol3.x, y: y0, o: 0, s: .58, sx: -1, r: 0 });
      animar(ms, function (t) {
        var rebote = Math.abs(Math.sin(t * Math.PI * saltos)) * 6;
        var o = { x: P.arbol3.x + (destX - P.arbol3.x) * t, y: y0 - rebote, r: 3 - Math.sin(t * Math.PI * saltos * 2) * 3 };
        // al salir de detrás del tronco: crece y se hace visible
        if (t < .28) { var u = t / .28; o.s = .58 + .42 * u; o.o = u; } else { o.s = 1; o.o = 1; }
        poner(el, o);
      }, function () {
        poner(idle, { o: 1, s: 1, r: 0 });
        poner(el, { o: 0, sx: 1, s: 1, r: 0 });
        if (listo) { listo(); }
      });
    }
    regresa(correM, macho, P.macho.x, 1150, 6, null);
    en(300, function () { regresa(correH, hembra, P.hembra.x, 950, 5, function () { ardillasOcupadas = false; if (fin) { fin(); } }); });
  }

  function correr(el, destX, ms, primero) {
    var x0 = el.st.x, y0 = el.st.y;
    var saltos = primero ? 6 : 5;
    animar(ms, function (t) {
      var e = t;
      var ox = x0 + (destX - x0) * e;
      var rebote = Math.abs(Math.sin(t * Math.PI * saltos)) * 6;
      var o = { x: ox, y: y0 - rebote, r: -3 + Math.sin(t * Math.PI * saltos * 2) * 3 };
      // el último tramo: se esconde tras el tronco (más chica, más "lejos" y se desvanece)
      if (t > .72) { var u = (t - .72) / .28; o.s = 1 - .42 * u; o.o = 1 - u; o.y = y0 - rebote * (1 - u) - 4 * u; }
      poner(el, o);
    }, function () { poner(el, { o: 0 }); });
  }

  function globo(g) {
    var im = new Image(); im.alt = ''; im.draggable = false; im.src = 'img/bosque/globo-' + g.k + '.webp';
    im.className = 'bosque-globo';
    var tam = 60 * (0.92 + Math.random() * .28);
    im.style.cssText = 'left:' + pctX(g.x) + ';top:' + pctY(g.y) + ';width:' + pctX(tam) + ';opacity:0';
    globosCapa.appendChild(im);
    var rot = (Math.random() * 16 - 8);
    var st = { s: .3, o: 0, dy: 0 };
    function ver() { im.style.opacity = st.o; im.style.transform = 'translate(-50%,-50%) translateY(' + st.dy + 'px) rotate(' + rot + 'deg) scale(' + st.s + ')'; }
    ver();
    if (reducir) { st.s = 1; st.o = 1; ver(); en(VIDA_GLOBO, function () { im.remove(); }); return; }
    // rebote de entrada (0,26 s) · se queda · se desvanece (últimos 0,2 s)
    animar(260, function (t) { st.o = Math.min(1, t * 3); st.s = t < .62 ? .3 + (1.18 - .3) * (t / .62) : 1.18 - .18 * ((t - .62) / .38); ver(); });
    animar(VIDA_GLOBO, function (t) { st.dy = -8 * t; if (t > .8) { st.o = 1 - (t - .8) / .2; st.s = 1 - .1 * ((t - .8) / .2); } ver(); }, function () { im.remove(); });
  }

  /* ---------- El búho ---------- */
  var buhoFuera = false;
  function escenaBuho() {
    if (buhoFuera) { return; }
    buhoFuera = true;
    var cls = buho.classList; cls.remove('bs--flota'); cls.add('bs--vuela');
    var x0 = P.buho.x, y0 = P.buho.y;
    // se va hacia la izquierda, pasando por detrás de la cabaña
    animar(5200, function (t) {
      var e = suave(t);
      poner(buho, { x: x0 + (-170 - x0) * e, y: y0 - Math.sin(t * Math.PI) * 26 - 10 * t, s: 1 - .12 * t });
    }, function () {
      poner(buho, { o: 0 });
      en(3000, function () {
        // vuelve por la izquierda y se posa donde estaba
        poner(buho, { x: -170, y: 90, o: 1, s: .88 });
        animar(5000, function (t) {
          var e = sale(t);
          poner(buho, { x: -170 + (x0 + 170) * e, y: 90 + (y0 - 90) * e - Math.sin(t * Math.PI) * 18, s: .88 + .12 * t });
        }, function () {
          poner(buho, { x: x0, y: y0, s: 1 });
          cls.remove('bs--vuela'); cls.add('bs--flota');
          buhoFuera = false;
        });
      });
    });
  }

  /* ---------- El venado ---------- */
  var venadoOcupado = false;
  function posar(k, x, y, mira) {   // mira: 1 = derecha, -1 = izquierda (las imágenes miran a la derecha, menos "come")
    for (var n in vSpr) { if (n !== k) { poner(vSpr[n], { o: 0 }); } }
    var m = (k === 'come') ? -mira : mira;
    poner(vSpr[k], { x: x, y: y, o: 1, sx: m, s: 1, r: 0 });
  }
  function rocaVer(si) { roca.style.opacity = si ? 1 : 0; }
  function escenaVenado() {
    if (venadoOcupado) { return; }
    venadoOcupado = true;
    var x0 = P.venado.x, y0 = P.venado.y, xf = NW + 150;
    // 1) alerta (~1,2 s): levanta la cabeza y vigila
    posar('alerta', x0, y0, 1);
    animar(1200, function (t) { poner(vSpr.alerta, { s: 1 + .012 * Math.sin(t * Math.PI * 6) }); }, function () { poner(vSpr.alerta, { s: 1 }); });
    // 2) sale corriendo hacia la derecha (salto ⇄ trote)
    en(1200, function () {
      rocaVer(false);
      var dur = 2600;
      animar(dur, function (t) {
        var fase = (t * dur) / 135;
        var k = (Math.floor(fase) % 2 === 0) ? 'salto' : 'trote';
        var x = x0 + (xf - x0) * Math.pow(t, 1.7);
        var y = y0 - 9 * Math.abs(Math.sin(fase * Math.PI));
        posar(k, x, y, 1);
      }, function () {
        for (var n in vSpr) { poner(vSpr[n], { o: 0 }); }
        en(VENADO_FUERA, regresoVenado);
      });
    });
    function regresoVenado() {
      var dur = 6200;
      animar(dur, function (t) {
        var fase = (t * dur) / 280;
        var k = (Math.floor(fase) % 2 === 0) ? 'trote' : 'alerta';
        var x = xf + (x0 - xf) * sale(t);
        posar(k, x, y0 - 3 * Math.abs(Math.sin(fase * Math.PI)), -1);
      }, function () {
        posar('come', x0, y0, -1);
        rocaVer(true);
        venadoOcupado = false;
      });
    }
  }

  /* ---------- Toque sobre un animal (solo con el bosque despierto) ---------- */
  var armado = false;
  function tocarAnimal(a) {
    if (!armado || !enCuarto() || reducir) { return; }
    if (a === 'ardillas') {
      if (ardillasOcupadas) { return; }
      ardillasOcupadas = true;
      escenaArdillas(null);
    } else if (a === 'buho') {
      escenaBuho();
    } else if (a === 'venado') {
      escenaVenado();
    }
  }

  /* ---------- Nieve (el bosque y el cristal de la ventana) ---------- */
  function Nieve(cv, opc) {
    var ctx = cv.getContext('2d');
    var copos = [], activa = false, vivo = false, ancho = 0, alto = 0, dpr = 1, ultimo = 0, alfa = 0;
    function medir() {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      var r = cv.getBoundingClientRect();
      ancho = Math.max(1, r.width); alto = Math.max(1, r.height);
      cv.width = Math.round(ancho * dpr); cv.height = Math.round(alto * dpr);
    }
    function nuevo(arriba) {
      return { x: Math.random() * ancho, y: arriba ? -6 - Math.random() * 40 : Math.random() * alto,
               r: (opc.min + Math.random() * (opc.max - opc.min)), v: opc.vel * (.6 + Math.random() * .8),
               f: Math.random() * 6.28, d: .4 + Math.random() * .9 };
    }
    function llenar() {
      medir(); copos = [];
      var n = Math.min(opc.tope, Math.round(ancho * alto / opc.area));
      for (var i = 0; i < n; i++) { copos.push(nuevo(false)); }
    }
    function bucle(ts) {
      if (!vivo) { return; }
      var dt = Math.min(.05, (ts - ultimo) / 1000 || .016); ultimo = ts;
      if (!opc.visible()) { requestAnimationFrame(bucle); return; }
      if (cv.clientWidth !== ancho || cv.clientHeight !== alto) { medir(); }
      alfa += ((activa ? 1 : 0) - alfa) * Math.min(1, dt * 2.2);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, ancho, alto);
      ctx.fillStyle = opc.color;
      for (var i = 0; i < copos.length; i++) {
        var c = copos[i];
        c.y += c.v * dt; c.f += c.d * dt; c.x += Math.sin(c.f) * 12 * dt;
        if (c.y > alto + 6) { if (activa) { var q = nuevo(true); c.x = q.x; c.y = q.y; c.r = q.r; c.v = q.v; } else { c.y = 1e6; } }
        if (c.y < 1e5) {
          ctx.globalAlpha = alfa * (.55 + c.r / (opc.max * 2.2));
          ctx.beginPath(); ctx.arc(c.x, c.y, c.r, 0, 6.2832); ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
      if (!activa && alfa < .02) { var vacio = true; for (var j = 0; j < copos.length; j++) { if (copos[j].y < 1e5) { vacio = false; break; } } if (vacio) { vivo = false; ctx.clearRect(0, 0, ancho, alto); return; } }
      requestAnimationFrame(bucle);
    }
    return {
      encender: function () { if (reducir) { return; } if (!vivo) { llenar(); copos.forEach(function (c) { c.y = -Math.random() * alto; }); vivo = true; ultimo = 0; requestAnimationFrame(bucle); } activa = true; },
      apagar: function () { activa = false; },
      activa: function () { return activa; }
    };
  }
  var enCuarto = function () { return document.body.classList.contains('en-cuarto'); };
  var nieveBosque = Nieve(lienzo, { min: 1.2, max: 3.4, vel: 46, area: 9500, tope: 260, color: '#ffffff', visible: enCuarto });
  var nieveVentana = null;
  var cuartoEl = $('cuarto');
  if (cuartoEl) {
    var cv2 = document.createElement('canvas');
    cv2.className = 'nieve-ventana';
    cuartoEl.appendChild(cv2);
    nieveVentana = Nieve(cv2, { min: .7, max: 1.6, vel: 22, area: 520, tope: 40, color: '#ffffff', visible: enCuarto });
  }
  function nieveAlternar() {
    if (nieveBosque.activa()) { nieveBosque.apagar(); if (nieveVentana) { nieveVentana.apagar(); } }
    else { nieveBosque.encender(); if (nieveVentana) { nieveVentana.encender(); } }
  }

  /* ---------- El patrón ---------- */
  var idx = 0, ultimoToque = 0;
  function tocar(n) {
    if (!enCuarto()) { return; }
    var t = ahora();
    if (idx > 0 && t - ultimoToque > ESPERA_TOQUES) { idx = 0; }
    ultimoToque = t;
    if (n === PATRON[idx]) { idx++; }
    else { idx = (n === PATRON[0]) ? 1 : 0; }
    if (idx >= PATRON.length) { idx = 0; activar(); }
  }

  function activar() {
    nieveAlternar();                       // la nieve se enciende y se apaga con cada patrón
    armado = nieveBosque.activa();         // con nieve = bosque despierto (animales tocables)
    raiz.classList.toggle('armado', armado);
  }

  window.BOSQUE = {
    tocar: tocar, activar: activar, animal: tocarAnimal,
    nieveActiva: function () { return nieveBosque.activa(); },
    estado: function () { return { armado: armado, ardillasOcupadas: ardillasOcupadas, buhoFuera: buhoFuera, venadoOcupado: venadoOcupado, idx: idx }; }
  };
})();
