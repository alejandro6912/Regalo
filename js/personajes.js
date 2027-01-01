/*
  PERSONAJES DEL CUARTO
  - Aparecen al completar su objeto (ver js/escena.js) y hacen una entrada propia.
  - Respiran (y La Pepa, El Boby y Nicole hacen un gesto de vez en cuando).
  - Se pueden tocar: saltan y dicen una frase (js/dialogos.js).
  - Cuando llegan los 4 (Nicole, Víctor, Silver y Alejandro) el cuarto cambia: ellos pasan a la
    pose "charla", La Pepa y El Boby se duermen, y al tocar a una persona salen "Hablar" y "Charlar".
*/
(function () {
  'use strict';

  var T = window.TEXTOS, E = window.ESCENA, D = window.DIALOGOS;
  var $ = function (id) { return document.getElementById(id); };
  var HUMANOS = ['nicole', 'victor', 'silver', 'alejandro'];
  var sinMovimiento = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var cuarto, capa, capaCuarto;
  var nodos = {};            // id -> { id, def, wrap, imgs:{pose:img}, visible, pose, zzz }
  var hechosAhora = {};
  var contadores = {};       // para recorrer las frases en orden
  var cola = [];             // líneas pendientes del diálogo abierto
  var escribiendo = null;    // temporizador de la máquina de escribir
  var textoCompleto = '';
  var enCurso = false;       // hay un cuadro (menú o diálogo) abierto
  var charlaN = 0;

  /* Cuando llega el último humano, todos se quedan mirando al frente 1 minuto y después pasan a "charla".
     El momento se guarda para que el minuto cuente aunque salgas del cuarto o recargues. */
  var ESPERA_CHARLA = 60000;
  var CLAVE_CHARLA = 'regalo-valeria-charla';
  var charlaDesde = null;        // ms desde que se reunieron los 4 (0 = ya estaban reunidos de antes)
  var primerRefresco = true;
  var temporizador = null;
  try { var g = localStorage.getItem(CLAVE_CHARLA); charlaDesde = g === null ? null : Number(g); } catch (e) { charlaDesde = null; }
  function guardarCharla() {
    try {
      if (charlaDesde === null) { localStorage.removeItem(CLAVE_CHARLA); } else { localStorage.setItem(CLAVE_CHARLA, String(charlaDesde)); }
    } catch (e) { /* nada */ }
  }
  function restanteCharla() {
    if (charlaDesde === null) { return ESPERA_CHARLA; }
    return Math.max(0, ESPERA_CHARLA - (Date.now() - charlaDesde));
  }
  function charlaListo() { return charlaDesde !== null && restanteCharla() === 0; }

  /* ---------- Construcción ---------- */
  function pct(n) { return n + '%'; }

  function iniciar(o) {
    cuarto = o.cuarto;
    capaCuarto = document.createElement('div');
    capaCuarto.className = 'personajes';
    cuarto.insertBefore(capaCuarto, o.antes);

    Object.keys(E.personajes).forEach(function (id) {
      var def = E.personajes[id];
      var wrap = document.createElement('div');
      wrap.className = 'pj pj--' + id;
      wrap.style.zIndex = def.z;
      var f = def.poses.frente;
      wrap.style.setProperty('--ox', pct(f.x));
      wrap.style.setProperty('--oy', pct(f.y));
      wrap.style.setProperty('--res', def.respira + 's');
      wrap.style.setProperty('--ret', '-' + (Math.random() * def.respira).toFixed(2) + 's');
      var nodo = { id: id, def: def, wrap: wrap, imgs: {}, visible: false, pose: null, zzz: null, entrando: false };

      Object.keys(def.poses).forEach(function (pose) {
        var p = def.poses[pose];
        var im = document.createElement('img');
        im.className = 'pj-img';
        im.alt = '';
        im.draggable = false;
        im.src = p.src;
        im.style.cssText = 'left:' + pct(p.x) + ';top:' + pct(p.y) + ';width:' + pct(p.w);
        im.setAttribute('role', 'button');
        im.tabIndex = -1;
        im.setAttribute('aria-label', T.personajes.hablarCon.replace('{nombre}', def.nombre));
        im.addEventListener('click', function () { tocar(id); });
        im.addEventListener('keydown', function (ev) {
          if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); tocar(id); }
        });
        im.onerror = function () { im.remove(); };
        wrap.appendChild(im);
        // mantener presionado 1 s: ventana propia del personaje (el toque corto sigue igual)
        var aro = document.createElement('span');
        aro.className = 'aro';
        aro.setAttribute('aria-hidden', 'true');
        aro.innerHTML = '<svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="19"/></svg>';
        wrap.appendChild(aro);
        im.addEventListener('load', function () {
          var hPct = p.w * (im.naturalHeight / im.naturalWidth) * (672 / 1456);
          aro.style.left = pct(p.x + p.w / 2);
          aro.style.top = pct(p.y + hPct * 0.45);
        });
        window.MANTENER(im, aro, 1000, function () { verPersonaje(id); });
        nodo.imgs[pose] = im;

        if (pose === 'dormido') {              // las "Zzz" flotan sobre quien duerme
          var z = document.createElement('span');
          z.className = 'zzz';
          z.setAttribute('aria-hidden', 'true');
          z.textContent = T.personajes.duerme;
          wrap.appendChild(z);
          nodo.zzz = z;
          im.addEventListener('load', function () {
            var hPct = p.w * (im.naturalHeight / im.naturalWidth) * (672 / 1456);
            z.style.left = pct(p.x + p.w * 0.28);
            z.style.top = pct(p.y - hPct * 0.92);
          });
        }
      });

      capaCuarto.appendChild(wrap);
      nodos[id] = nodo;
    });

    capa = $('dialogo-capa');
    capa.addEventListener('click', function (ev) {
      // si toca a la pareja que sigue, responde de una vez, sin cerrar primero el globo
      if (pareja && !escribiendo && !$('dialogo').hidden) {
        var im = nodos[turno()].imgs[nodos[turno()].pose], r = im.getBoundingClientRect();
        if (ev.clientX >= r.left && ev.clientX <= r.right && ev.clientY >= r.top && ev.clientY <= r.bottom) {
          cerrar(); decirPareja(); return;
        }
      }
      if (!$('dialogo').hidden) { siguiente(); } else { cerrar(); }
    });
    $('dialogo').addEventListener('click', function (ev) { ev.stopPropagation(); siguiente(); });
    $('menu-pj').addEventListener('click', function (ev) { ev.stopPropagation(); });
    $('menu-pj-cerrar').textContent = T.personajes.cerrar;
    $('menu-pj-cerrar').addEventListener('click', cerrar);
    $('menu-pj-hablar').textContent = T.personajes.hablar;
    document.addEventListener('keydown', function (ev) {
      if (!enCurso) { return; }
      if (ev.key === 'Escape') { cerrar(); }
      else if ((ev.key === 'Enter' || ev.key === ' ') && !$('dialogo').hidden) { ev.preventDefault(); siguiente(); }
    });
  }

  /* ---------- Ventana del personaje (mantener presionado 1 s) ---------- */
  function verPersonaje(id) {
    var n = nodos[id];
    if (!n || !n.visible || enCurso) { return; }
    $('pj-ven-img').src = n.def.ventana || n.def.poses[n.pose].src;
    $('pj-ven-nombre').textContent = n.def.nombre;
    $('modal-personaje').hidden = false;
  }
  function cerrarPersonaje() { $('modal-personaje').hidden = true; }
  $('pj-ven-cerrar').addEventListener('click', cerrarPersonaje);
  $('modal-personaje').addEventListener('click', function (e) { if (e.target === $('modal-personaje')) { cerrarPersonaje(); } });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !$('modal-personaje').hidden) { cerrarPersonaje(); } });

  /* ---------- Qué se ve ---------- */
  function visibles() {
    var v = {};
    E.objetos.forEach(function (o) {
      if (hechosAhora[o.id] || (o.final && window.ESCENA.objetos.every(function (x) { return !x.cuenta || hechosAhora[x.id]; }))) { (o.personajes || []).forEach(function (id) { v[id] = true; }); }
    });
    return v;
  }
  function reunidos() {
    var v = visibles();
    return HUMANOS.every(function (id) { return v[id]; });
  }

  function ponerPose(nodo, pose) {
    if (nodo.pose === pose) { return; }
    nodo.pose = pose;
    Object.keys(nodo.imgs).forEach(function (k) {
      var activa = k === pose;
      nodo.imgs[k].classList.toggle('activa', activa);
      nodo.imgs[k].tabIndex = activa && nodo.visible ? 0 : -1;
    });
    nodo.wrap.classList.toggle('dormida', pose === 'dormido');
  }

  function refrescar(hechos) {
    hechosAhora = hechos || hechosAhora;
    var v = visibles();
    var ru = reunidos();
    if (!ru) { charlaDesde = null; guardarCharla(); }
    else if (charlaDesde === null) {
      charlaDesde = primerRefresco ? 0 : Date.now();      // 0: ya estaban reunidos antes de abrir la página
      guardarCharla();
    }
    primerRefresco = false;
    var juntos = ru && charlaListo();
    var bch = $('menu-pj-conversar'); if (bch && !juntos) { bch.hidden = true; }
    if (!juntos) { pareja = null; }   // si el menú está abierto, se actualiza solo
    clearTimeout(temporizador);
    if (ru && !juntos) { temporizador = setTimeout(function () { refrescar(); }, restanteCharla() + 60); }
    Object.keys(nodos).forEach(function (id) {
      var n = nodos[id];
      var ve = !!v[id];
      n.visible = ve;
      n.wrap.classList.toggle('visible', ve);
      var pose = n.def.tipo === 'mascota' ? (juntos ? 'dormido' : 'frente') : (juntos ? 'charla' : 'frente');
      ponerPose(n, pose);
      Object.keys(n.imgs).forEach(function (k) { n.imgs[k].tabIndex = ve && k === n.pose ? 0 : -1; });
      if (ve && !n.entrando) { n.wrap.classList.add('reposo'); }
      if (!ve) { n.wrap.classList.remove('reposo', 'entra-' + n.def.entrada); }
    });
  }

  /* ---------- Entradas ---------- */
  function chispas(nodo) {
    var im = nodo.imgs[nodo.pose];
    if (!im || sinMovimiento) { return; }
    var r = im.getBoundingClientRect(), c = cuarto.getBoundingClientRect();
    var cx = (r.left + r.width / 2 - c.left) / c.width * 100;
    var cy = (r.top + r.height * 0.45 - c.top) / c.height * 100;
    var u = c.width / 390;
    for (var i = 0; i < 7; i++) {
      var s = document.createElement('span');
      s.className = 'chispa';
      s.setAttribute('aria-hidden', 'true');
      s.textContent = '✦';
      var ang = Math.random() * Math.PI * 2, dist = (22 + Math.random() * 34) * u;
      s.style.left = pct(cx + (Math.random() - .5) * r.width / c.width * 60);
      s.style.top = pct(cy + (Math.random() - .5) * r.height / c.height * 50);
      s.style.setProperty('--dx', Math.round(Math.cos(ang) * dist) + 'px');
      s.style.setProperty('--dy', Math.round(Math.sin(ang) * dist - 10 * u) + 'px');
      s.style.animationDelay = (Math.random() * 0.15).toFixed(2) + 's';
      capaCuarto.appendChild(s);
      setTimeout((function (el) { return function () { el.remove(); }; })(s), 1100);
    }
  }

  function anunciar(ids) {
    (ids || []).forEach(function (id) {
      var n = nodos[id];
      if (!n) { return; }
      var cls = 'entra-' + n.def.entrada;
      if (sinMovimiento) { n.wrap.classList.add('reposo'); return; }
      n.entrando = true;
      n.wrap.classList.remove('reposo', 'entra-vuelo', 'entra-salto', 'entra-fundido', 'entra-pop');
      void n.wrap.offsetWidth;
      n.wrap.classList.add(cls);
      var fin = function () {
        if (!n.entrando) { return; }
        n.entrando = false;
        n.wrap.classList.remove(cls);
        if (n.visible) { n.wrap.classList.add('reposo'); }
      };
      n.wrap.addEventListener('animationend', function h(ev) {
        if (ev.target !== n.wrap) { return; }
        n.wrap.removeEventListener('animationend', h); fin();
      });
      setTimeout(fin, 2600);
      setTimeout(function () { chispas(n); }, 520);
    });
  }

  /* ---------- Tocar ---------- */
  function saltito(n) {
    if (sinMovimiento) { return; }
    n.wrap.classList.remove('salta'); void n.wrap.offsetWidth; n.wrap.classList.add('salta');
    setTimeout(function () { n.wrap.classList.remove('salta'); }, 520);
  }

  /* Frases: la PRIMERA sale siempre primero; después salen al azar sin repetirse hasta que
     hayan salido todas; entonces se vuelve a barajar. Cada clave lleva su propia cuenta (se guarda). */
  var CLAVE_FRASES = 'regalo-valeria-frases';
  var bolsas = {};
  try { bolsas = JSON.parse(localStorage.getItem(CLAVE_FRASES) || '{}') || {}; } catch (e) { bolsas = {}; }
  function guardarBolsas() { try { localStorage.setItem(CLAVE_FRASES, JSON.stringify(bolsas)); } catch (e) { /* nada */ } }

  function siguienteFrase(clave, lista) {
    if (!lista || !lista.length) { return ''; }
    var b = bolsas[clave];
    if (!b || !Array.isArray(b.usadas) || b.n !== lista.length) { b = bolsas[clave] = { n: lista.length, usadas: [], ultima: -1 }; }
    var i;
    if (b.usadas.length === 0 && b.ultima === -1) {
      i = 0;                                              // la primera vez: la primera frase
    } else {
      var libres = [];
      for (var k = 0; k < lista.length; k++) { if (b.usadas.indexOf(k) < 0) { libres.push(k); } }
      if (!libres.length) {                               // ya salieron todas: se baraja de nuevo
        b.usadas = [];
        for (var m = 0; m < lista.length; m++) { if (m !== b.ultima || lista.length === 1) { libres.push(m); } }
      }
      i = libres[Math.floor(Math.random() * libres.length)];
    }
    b.usadas.push(i); b.ultima = i;
    guardarBolsas();
    return lista[i];
  }

  /* ---------- Charlas en pareja: empieza uno y solo sigue su pareja ---------- */
  var PAREJAS = {
    nicole: ['alejandro', [
      '¿Tienes algún propósito para el próximo año?',
      'Sí, dejar de procrastinar, aunque probablemente empiece mañana... o el otro año.',
      'Jajajaja, llevas diciendo eso desde hace meses.',
      '¡Este año sí será diferente! Creo...']],
    silver: ['victor', [
      'Qué extraño pensar que hoy se acaba el año. Siento que hace poco estábamos celebrando el anterior.',
      'Totalmente. Aunque pasaron tantas cosas que parece que hubieran sido tres años en uno.',
      'Jajajaja, sobre todo por las cosas que tuvimos que pasar.',
      'Esperemos que el siguiente venga con menos sorpresas y más dinero.']]
  };
  var pareja = null;                       // { quien: [a, b], lineas: [...], paso: n }
  function turno() { return pareja && pareja.quien[pareja.paso % 2]; }
  function decirPareja() {
    var id = turno(), t = pareja.lineas[pareja.paso];
    pareja.paso++;
    if (pareja.paso >= pareja.lineas.length) { pareja = null; }
    saltito(nodos[id]);
    decir([{ q: id, t: t }]);
  }

  function tocar(id) {
    if (enCurso) { return; }
    var n = nodos[id];
    if (!n || !n.visible) { return; }
    if (pareja && id === turno()) { decirPareja(); return; }
    pareja = null;                         // tocar a otro corta la charla
    saltito(n);
    if (n.def.tipo === 'mascota') {
      if (n.pose === 'dormido') {
        decir([{ q: id, t: siguienteFrase('p' + id, D.pensamientos[id]), p: true }]);
      } else {
        decir([{ q: id, t: siguienteFrase('s' + id, D.sonidos[id]) }]);
      }
      return;
    }
    if (reunidos()) { abrirMenu(id); }
    else { decir([{ q: id, t: siguienteFrase('i' + id, D.individual[id]) }]); }
  }

  /* ---------- Menú Hablar / Charlar ---------- */
  function ocultarAviso() { var a = $('aviso'); if (a) { a.classList.remove('visible'); } }

  function abrirMenu(id) {
    enCurso = true;
    ocultarAviso();
    var n = nodos[id];
    $('menu-pj-nombre').textContent = n.def.nombre;
    $('menu-pj-hablar').onclick = function () {
      $('menu-pj').hidden = true;
      decir([{ q: id, t: siguienteFrase('i' + id, D.individual[id]) }], true);
    };
    $('menu-pj-conversar').onclick = function () {
      $('menu-pj').hidden = true;
      pareja = { quien: [id, PAREJAS[id][0]], lineas: PAREJAS[id][1], paso: 0 };
      decirPareja();
    };
    $('menu-pj-conversar').hidden = !(PAREJAS[id] && reunidos() && charlaListo());
    capa.hidden = false;
    $('menu-pj').hidden = false;
    $('dialogo').hidden = true;
    document.body.classList.add('dialogando');
    $('menu-pj-hablar').focus();
  }

  /* ---------- Cuadro de diálogo ---------- */
  function decir(lineas, yaAbierto) {
    enCurso = true;
    ocultarAviso();
    cola = lineas.slice();
    capa.hidden = false;
    document.body.classList.add('dialogando');
    $('menu-pj').hidden = true;
    $('dialogo').hidden = false;
    siguiente();
  }

  function marcarHabla(id) {
    Object.keys(nodos).forEach(function (k) { nodos[k].wrap.classList.toggle('habla', k === id); });
  }

  function siguiente() {
    if (escribiendo) {                       // si todavía escribe, primero termina la línea
      clearInterval(escribiendo); escribiendo = null;
      $('dialogo-texto').textContent = textoCompleto;
      $('dialogo').classList.add('listo');
      return;
    }
    var l = cola.shift();
    if (!l) { cerrar(); return; }
    var n = nodos[l.q];
    var caja = $('dialogo');
    caja.classList.remove('listo');
    caja.classList.toggle('dialogo--piensa', !!l.p);
    $('dialogo-nombre').textContent = n.def.nombre + (l.p ? ' ' + T.personajes.pensando : '');
    marcarHabla(l.q);
    textoCompleto = l.t;
    var txt = $('dialogo-texto');
    txt.textContent = '';
    if (sinMovimiento) { txt.textContent = textoCompleto; caja.classList.add('listo'); return; }
    var i = 0;
    escribiendo = setInterval(function () {
      i++;
      txt.textContent = textoCompleto.slice(0, i);
      if (i >= textoCompleto.length) {
        clearInterval(escribiendo); escribiendo = null; caja.classList.add('listo');
      }
    }, 26);
  }

  function cerrar() {
    if (escribiendo) { clearInterval(escribiendo); escribiendo = null; }
    cola = [];
    enCurso = false;
    capa.hidden = true;
    $('dialogo').hidden = true;
    $('menu-pj').hidden = true;
    document.body.classList.remove('dialogando');
    marcarHabla(null);
  }

  window.PERS = {
    iniciar: iniciar, refrescar: refrescar, anunciar: anunciar,
    reunidos: reunidos, cerrar: cerrar, abierto: function () { return enCurso; },
    /* reloj de pared */
    reloj: {
      disponible: reunidos,
      listo: charlaListo,
      restante: restanteCharla,
      adelantar: function () { if (reunidos()) { charlaDesde = Date.now() - ESPERA_CHARLA - 1; guardarCharla(); refrescar(); } },
      devolver: function () { if (reunidos()) { charlaDesde = Date.now(); guardarCharla(); refrescar(); } }
    }
  };
})();
