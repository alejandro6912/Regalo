/*
  JUEGO DE PALABRAS (estantería).
  El contenido está en js/palabras.js, los números en AJUSTES_JUEGO (js/escena.js)
  y los textos en js/textos.js. Este archivo solo tiene la lógica.

  Reglas:
   - 10 niveles, una palabra por nivel, 4 opciones (1 correcta + 3 falsas).
   - Elegir: verde si acierta, rojo si falla; se espera un segundo (esperaMs).
   - Falla: pierde un corazón y esa opción queda tachada en ese nivel.
   - Las vidas se recargan al terminar el 3.º, 6.º y 9.º nivel jugados.
   - Sin vidas: se reinicia todo con otro orden, empezando por el nivel perdido.
   - Cada vez que pierde todo se suma 1 a un contador que ella no ve. Al llegar
     a "umbralAviso" sale una ventana que le deja elegir ir directo a la frase final.
   - Si termina los 10 con "erroresMaxSecreto" errores o menos, aparece el nivel
     secreto (11). La frase final tiene dos versiones: con y sin la palabra secreta.
*/
(function () {
  'use strict';

  var T = window.TEXTOS.juego;
  var P = window.PALABRAS;
  var A = window.AJUSTES_JUEGO;
  var CLAVE = 'regalo-valeria-juego';
  var $ = function (id) { return document.getElementById(id); };

  var ctx = { alCompletar: function () {}, aviso: function () {}, volver: function () {} };
  var S = null;               // estado guardado
  var bloqueado = false;      // true durante el segundo de verde/rojo
  var temporizador = null;
  var focoAnterior = null;
  var modalAbierto = null;

  function llenar(plantilla, datos) {
    return plantilla.replace(/\{(\w+)\}/g, function (_, k) { return datos[k]; });
  }
  function barajar(lista) {
    var a = lista.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function base() {
    var a = [];
    for (var i = 0; i < P.niveles.length; i++) { a.push(i); }
    return a;
  }

  /* ---------- Estado y guardado ---------- */
  function estadoNuevo() {
    return {
      orden: base(),          // orden de los niveles en esta partida
      pos: 0,                 // cuántos niveles lleva (0 a 10)
      vidas: A.vidas,
      errores: 0,             // errores de toda la partida (cuenta para el nivel secreto)
      encontradas: [],        // palabras acertadas
      tachadas: [],           // opciones ya falladas en el nivel actual
      opciones: null,         // opciones barajadas del nivel actual
      fase: 'jugando',        // jugando | perdido | secreto-intro | secreto | final
      perdidasTotales: 0,     // contador que ella no ve
      perdidoId: null,
      nuevoOrden: null,
      avisoPendiente: false,
      secretoLogrado: false,
      completado: false
    };
  }
  function valido(g) {
    return g && typeof g === 'object' && g.orden && g.orden.length === P.niveles.length &&
      typeof g.pos === 'number' && typeof g.vidas === 'number' && g.encontradas && g.tachadas && g.fase;
  }
  function cargar() {
    var g = null;
    try { g = JSON.parse(localStorage.getItem(CLAVE)); } catch (e) { g = null; }
    S = valido(g) ? g : estadoNuevo();
  }
  function guardar() {
    try { localStorage.setItem(CLAVE, JSON.stringify(S)); } catch (e) { /* no pasa nada */ }
  }

  function nivelActual() {
    if (S.fase === 'secreto') {
      return { id: 'secreto', num: 11, palabra: P.secreto.palabra, pista: P.secreto.pista, falsas: P.secreto.falsas };
    }
    var i = S.orden[S.pos];
    var n = P.niveles[i];
    return { id: i, num: i + 1, palabra: n.palabra, pista: n.pista, falsas: n.falsas };
  }

  /* ---------- Vistas ---------- */
  var VISTAS = ['vista-juego', 'vista-perdido', 'vista-secreto', 'vista-final'];
  function mostrarVista(id) {
    for (var i = 0; i < VISTAS.length; i++) { $(VISTAS[i]).hidden = VISTAS[i] !== id; }
    window.scrollTo(0, 0);
  }

  function renderTodo() {
    cerrarModal();
    if (S.fase === 'jugando' || S.fase === 'secreto') { renderNivel(); mostrarVista('vista-juego'); }
    else if (S.fase === 'perdido') { renderPerdido(); mostrarVista('vista-perdido'); if (S.avisoPendiente) { abrirModal('modal-aviso'); } }
    else if (S.fase === 'secreto-intro') { renderSecretoIntro(); mostrarVista('vista-secreto'); }
    else { renderFinal(); mostrarVista('vista-final'); }
  }

  /* ---------- Vista: jugando ---------- */
  function renderVidas(pierde) {
    var caja = $('j-vidas');
    caja.innerHTML = '';
    for (var i = 0; i < A.vidas; i++) {
      var c = document.createElement('span');
      var llena = i < S.vidas;
      c.className = 'corazon' + (pierde && i === S.vidas ? ' late' : '');
      c.textContent = llena ? '♥' : '♡';
      caja.appendChild(c);
    }
    caja.setAttribute('aria-label', llenar(T.vidasEtiqueta, { n: S.vidas, max: A.vidas }));
  }

  function renderPuntos(ol, hechos, actual, marcas, estrella) {
    ol.innerHTML = '';
    for (var i = 0; i < P.niveles.length; i++) {
      var li = document.createElement('li');
      li.className = 'punto' + (i < hechos ? ' hecho' : (i === actual ? ' actual' : ''));
      if (i < hechos) { li.textContent = '✓'; }
      else if (i === actual) { li.textContent = String(i + 1); }
      if (marcas && A.recargaEn.indexOf(i + 1) >= 0) {
        var m = document.createElement('span');
        m.className = 'mas';
        m.textContent = '♥+';
        li.appendChild(m);
      }
      ol.appendChild(li);
    }
    if (estrella) {
      var e = document.createElement('li');
      e.className = 'punto punto--secreto ' + (estrella === 'hecho' ? 'hecho' : 'actual');
      e.textContent = '✦';
      ol.appendChild(e);
    }
  }

  function renderOpciones() {
    var cont = $('j-opciones');
    cont.innerHTML = '';
    for (var i = 0; i < S.opciones.length; i++) {
      var texto = S.opciones[i];
      var tachada = S.tachadas.indexOf(texto) >= 0;
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'opcion' + (tachada ? ' tachada' : '');
      b.setAttribute('data-texto', texto);
      if (tachada) { b.setAttribute('aria-disabled', 'true'); }
      var t = document.createElement('span');
      t.className = 'texto';
      t.textContent = texto;
      var m = document.createElement('span');
      m.className = 'marca';
      m.textContent = tachada ? T.noEra : '';
      b.appendChild(t);
      b.appendChild(m);
      cont.appendChild(b);
    }
  }

  function renderBandeja() {
    var secreto = S.fase === 'secreto';
    var total = P.niveles.length + (secreto ? 1 : 0);
    $('j-bandeja-t').textContent = llenar(T.bandeja, { n: S.encontradas.length, total: total });
    var ul = $('j-bandeja');
    ul.innerHTML = '';
    for (var i = 0; i < total; i++) {
      var li = document.createElement('li');
      if (i < S.encontradas.length) { li.className = 'palabra'; li.textContent = S.encontradas[i]; }
      else { li.className = 'palabra vacia' + (i === P.niveles.length ? ' vacia--secreta' : ''); li.textContent = i === P.niveles.length ? '✦' : T.vacia; li.setAttribute('aria-hidden', 'true'); }
      ul.appendChild(li);
    }
  }

  function renderNivel() {
    var n = nivelActual();
    var secreto = S.fase === 'secreto';
    if (!S.opciones) { S.opciones = barajar([n.palabra].concat(n.falsas)); guardar(); }
    $('vista-juego').classList.toggle('es-secreto', secreto);
    $('j-nivel').textContent = secreto ? T.nivelSecreto : llenar(T.nivel, { n: n.num });
    $('j-vidas-t').textContent = T.vidas;
    renderVidas(false);
    renderPuntos($('j-puntos'), secreto ? P.niveles.length : S.pos, secreto ? -1 : S.pos, true, secreto ? 'actual' : null);
    $('j-nota').textContent = T.notaRecarga;
    $('j-pista-etq').textContent = T.pistaEtiqueta;
    $('j-pista').textContent = n.pista;
    $('j-pregunta').textContent = T.pregunta;
    renderOpciones();
    renderBandeja();
    $('j-anuncio').textContent = '';
  }

  /* ---------- Elegir una opción ---------- */
  function esperar(fn) {
    clearTimeout(temporizador);
    temporizador = setTimeout(function () { temporizador = null; bloqueado = false; fn(); }, A.esperaMs);
  }

  function terminar(logrado) {
    S.fase = 'final';
    S.secretoLogrado = !!logrado;
    S.completado = true;
    S.perdidasTotales = 0;
    S.avisoPendiente = false;
    ctx.alCompletar();
  }

  function perderTodo(n) {
    S.perdidasTotales++;
    S.perdidoId = n.id;
    var resto = [];
    for (var i = 0; i < P.niveles.length; i++) { if (i !== n.id) { resto.push(i); } }
    S.nuevoOrden = [n.id].concat(barajar(resto));
    S.fase = 'perdido';
    if (S.perdidasTotales >= A.umbralAviso) {   // mecánica oculta
      S.perdidasTotales = 0;
      S.avisoPendiente = true;
    }
  }

  function elegir(boton) {
    if (bloqueado) { return; }
    if (S.fase !== 'jugando' && S.fase !== 'secreto') { return; }
    var texto = boton.getAttribute('data-texto');
    if (S.tachadas.indexOf(texto) >= 0) { return; }
    bloqueado = true;
    var n = nivelActual();

    var otras = $('j-opciones').children;
    for (var i = 0; i < otras.length; i++) { if (otras[i] !== boton) { otras[i].classList.add('apagada'); } }

    if (texto === n.palabra) { acertar(boton, n); } else { fallar(boton, n, texto); }
  }

  function marcar(boton, clase, simbolo) {
    boton.classList.add(clase);
    boton.querySelector('.marca').textContent = simbolo;
  }

  function acertar(boton, n) {
    marcar(boton, 'bien', '✓');
    $('j-anuncio').textContent = T.anuncioBien;
    S.encontradas.push(n.palabra);
    var mensaje = null;

    if (S.fase === 'secreto') {
      terminar(true);
    } else {
      S.pos++;
      S.tachadas = [];
      S.opciones = null;
      if (A.recargaEn.indexOf(S.pos) >= 0) { S.vidas = A.vidas; mensaje = T.vidasRecargadas; }
      if (S.pos >= P.niveles.length) {
        S.vidas = A.vidas;
        if (S.errores <= A.erroresMaxSecreto) { S.fase = 'secreto-intro'; mensaje = null; }
        else { terminar(false); mensaje = null; }
      }
    }
    guardar();
    esperar(function () { renderTodo(); if (mensaje) { ctx.aviso(mensaje, 2400); } });
  }

  function fallar(boton, n, texto) {
    marcar(boton, 'mal', '✗');
    S.errores++;
    S.vidas--;
    S.tachadas.push(texto);
    renderVidas(true);
    $('j-anuncio').textContent = llenar(T.anuncioMal, { n: S.vidas });

    if (S.vidas <= 0) {
      if (S.fase === 'secreto') { terminar(false); }   // el secreto es un extra: no se reinicia nada
      else { perderTodo(n); }
    }
    guardar();
    esperar(function () {
      if ((S.fase === 'jugando' || S.fase === 'secreto') && S.vidas > 0) { renderOpciones(); }
      else { renderTodo(); }
    });
  }

  $('j-opciones').addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('.opcion') : null;
    if (b) { elegir(b); }
  });

  /* ---------- Vista: se acabaron las vidas ---------- */
  function renderPerdido() {
    $('pd-titulo').textContent = T.perdido.titulo;
    $('pd-donde').textContent = llenar(T.perdido.donde, { n: (S.perdidoId || 0) + 1 });
    $('pd-mensaje').textContent = T.perdido.mensaje;
    $('pd-orden-t').textContent = T.perdido.ordenTitulo;
    $('pd-orden-nota').textContent = llenar(T.perdido.ordenNota, { n: (S.perdidoId || 0) + 1 });
    $('pd-boton').textContent = T.perdido.boton;
    var ol = $('pd-fichas');
    ol.innerHTML = '';
    for (var i = 0; i < S.nuevoOrden.length; i++) {
      var li = document.createElement('li');
      li.className = 'ficha' + (i === 0 ? ' primera' : '');
      li.textContent = String(S.nuevoOrden[i] + 1);
      ol.appendChild(li);
    }
  }

  $('pd-boton').addEventListener('click', function () {
    S.orden = S.nuevoOrden || base();
    S.nuevoOrden = null;
    S.pos = 0;
    S.vidas = A.vidas;
    S.errores = 0;
    S.encontradas = [];
    S.tachadas = [];
    S.opciones = null;
    S.fase = 'jugando';
    guardar();
    renderTodo();
  });

  /* ---------- Vista: nivel secreto (aviso) ---------- */
  function renderSecretoIntro() {
    $('sc-titulo').textContent = T.secreto.titulo;
    $('sc-texto').textContent = T.secreto.texto;
    $('sc-boton').textContent = T.secreto.boton;
  }
  $('sc-boton').addEventListener('click', function () {
    S.fase = 'secreto';
    S.vidas = A.vidas;
    S.tachadas = [];
    S.opciones = null;
    guardar();
    renderTodo();
  });

  /* ---------- Vista: frase final ---------- */
  function construirFrase(el, texto) {
    el.innerHTML = '';
    el.classList.remove('listo');
    var partes = texto.split(/\{\{(.+?)\}\}/);
    var k = 0;
    for (var i = 0; i < partes.length; i++) {
      if (i % 2 === 0) { el.appendChild(document.createTextNode(partes[i])); }
      else {
        var m = document.createElement('mark');
        m.textContent = partes[i];
        m.style.setProperty('--d', (k * 0.28) + 's');
        k++;
        el.appendChild(m);
      }
    }
    setTimeout(function () { el.classList.add('listo'); }, 80);
  }

  function renderFinal() {
    var v11 = S.secretoLogrado;
    $('fn-titulo').textContent = v11 ? T.final.titulo11 : T.final.titulo10;
    renderPuntos($('fn-puntos'), P.niveles.length, -1, false, v11 ? 'hecho' : null);
    construirFrase($('fn-frase'), v11 ? P.frase11 : P.frase10);
    $('fn-nota').textContent = v11 ? T.final.nota11 : T.final.nota10;
    $('fn-volver').textContent = T.final.volver;
    $('fn-otra').textContent = T.final.otraVez;
  }
  $('fn-volver').addEventListener('click', function () { ctx.volver(); });
  $('fn-otra').addEventListener('click', function () {
    var hecho = S.completado;
    var perdidas = S.perdidasTotales;
    S = estadoNuevo();
    S.completado = hecho;
    S.perdidasTotales = perdidas;
    guardar();
    renderTodo();
  });

  /* ---------- Ventanas emergentes ---------- */
  function abrirModal(id) {
    var m = $(id);
    focoAnterior = document.activeElement;
    modalAbierto = id;
    m.hidden = false;
    var primero = m.querySelector('button');
    if (primero) { primero.focus(); }
  }
  function cerrarModal() {
    if (!modalAbierto) { return; }
    $(modalAbierto).hidden = true;
    modalAbierto = null;
    if (focoAnterior && focoAnterior.focus && document.body.contains(focoAnterior)) { focoAnterior.focus(); }
    focoAnterior = null;
  }

  document.addEventListener('keydown', function (e) {
    if (!modalAbierto) { return; }
    if (e.key === 'Escape') {
      if (modalAbierto === 'modal-aviso') { $('av-no').click(); } else { cerrarModal(); }
    } else if (e.key === 'Tab') {
      var bs = $(modalAbierto).querySelectorAll('button');
      var primero = bs[0], ultimo = bs[bs.length - 1];
      if (e.shiftKey && document.activeElement === primero) { e.preventDefault(); ultimo.focus(); }
      else if (!e.shiftKey && document.activeElement === ultimo) { e.preventDefault(); primero.focus(); }
    }
  });

  // Aviso "¿Quieres llegar al final?" (cada vez que se junta el número de pérdidas de AJUSTES_JUEGO.umbralAviso)
  $('av-si').addEventListener('click', function () {
    S.avisoPendiente = false;
    terminar(false);
    guardar();
    renderTodo();
  });
  $('av-no').addEventListener('click', function () {
    S.avisoPendiente = false;
    guardar();
    cerrarModal();
  });

  // Ayuda "Cómo se juega"
  $('ay-cerrar').addEventListener('click', cerrarModal);

  /* ---------- Textos fijos y revisión de las frases ---------- */
  function ponerTextosFijos() {
    $('av-titulo').textContent = T.aviso.titulo;
    $('av-texto').textContent = T.aviso.texto;
    $('av-si').textContent = T.aviso.si;
    $('av-no').textContent = T.aviso.no;
    $('ay-titulo').textContent = T.ayuda.titulo;
    $('ay-cerrar').textContent = T.ayuda.cerrar;
    var ul = $('ay-lista');
    ul.innerHTML = '';
    for (var i = 0; i < T.ayuda.lineas.length; i++) {
      var li = document.createElement('li');
      li.textContent = T.ayuda.lineas[i];
      ul.appendChild(li);
    }
  }

  // Avisa en la consola si una frase final no tiene alguna palabra del juego.
  function revisarFrases() {
    function palabrasMarcadas(f) {
      var r = [], re = /\{\{(.+?)\}\}/g, m;
      while ((m = re.exec(f))) { r.push(m[1].toLowerCase()); }
      return r;
    }
    var todas = P.niveles.map(function (n) { return n.palabra.toLowerCase(); });
    [['frase10', todas], ['frase11', todas.concat([P.secreto.palabra.toLowerCase()])]].forEach(function (par) {
      var marcadas = palabrasMarcadas(P[par[0]]);
      par[1].forEach(function (w) {
        if (marcadas.indexOf(w) < 0) { console.warn('La ' + par[0] + ' no marca la palabra "' + w + '".'); }
      });
    });
  }

  /* ---------- API para app.js ---------- */
  window.JUEGO = {
    iniciar: function (contexto) {
      ctx = contexto;
      ponerTextosFijos();
      revisarFrases();
      cargar();
    },
    abrir: function () {
      clearTimeout(temporizador);
      temporizador = null;
      bloqueado = false;
      modalAbierto = null;
      $('modal-aviso').hidden = true;
      $('modal-ayuda').hidden = true;
      renderTodo();
    },
    salir: function () {
      clearTimeout(temporizador);
      temporizador = null;
      bloqueado = false;
      cerrarModal();
    },
    ayuda: function () { abrirModal('modal-ayuda'); },
    reiniciarTodo: function () {
      clearTimeout(temporizador);
      temporizador = null;
      bloqueado = false;
      S = estadoNuevo();
      guardar();
    }
  };
})();
