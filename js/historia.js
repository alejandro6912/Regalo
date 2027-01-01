/*
  HISTORIA CON DECISIONES (ventana). Los textos están en js/historia-datos.js.
  API: window.HISTORIA = { iniciar(ctx), abrir(), salir(), reiniciarTodo() }
       ctx = { alCompletar(), volver() }
*/
(function () {
  'use strict';

  var T = window.TEXTOS.historia;
  var DATOS = window.DATOS_HISTORIA;
  var CLAVE = 'regalo-valeria-historia';
  var $ = function (id) { return document.getElementById(id); };
  var ctx = { alCompletar: function () {}, volver: function () {} };
  var S = nuevo();
  var animando = false;

  function nuevo() { return { escena: 0, decisiones: [], final: null, vistos: { A: false, B: false, C: false } }; }
  function cargar() {
    try {
      var g = JSON.parse(localStorage.getItem(CLAVE));
      if (g && typeof g.escena === 'number' && g.decisiones && g.vistos) { S = g; }
    } catch (e) { S = nuevo(); }
  }
  function guardar() { try { localStorage.setItem(CLAVE, JSON.stringify(S)); } catch (e) { /* nada */ } }
  function llenar(p, d) { return p.replace(/\{(\w+)\}/g, function (_, k) { return d[k]; }); }

  /* Regla de los finales: según cuántas veces eligió A */
  function elegirFinal(decisiones) {
    var a = decisiones.filter(function (d) { return d === 0; }).length;
    if (a >= 3) { return 'A'; }
    if (a <= 1) { return 'B'; }
    return 'C';
  }

  /* ---------- Ilustración (la tuya si existe, si no el dibujo de relleno) ---------- */
  function ilustracion(contenedor, src, etiqueta) {
    contenedor.innerHTML = '<span class="hist-sol" aria-hidden="true"></span>' +
      '<span class="hist-colina hist-colina--1" aria-hidden="true"></span>' +
      '<span class="hist-colina hist-colina--2" aria-hidden="true"></span>' +
      '<span class="hist-etq"></span>';
    contenedor.querySelector('.hist-etq').textContent = etiqueta;
    contenedor.classList.remove('con-imagen');
    if (src) {
      var im = new Image();
      im.alt = '';
      im.className = 'hist-img';
      im.onload = function () { contenedor.appendChild(im); contenedor.classList.add('con-imagen'); };
      im.src = src;
    }
  }

  /* ---------- Vistas ---------- */
  function mostrarVista(id) {
    ['vista-hist-escena', 'vista-hist-final'].forEach(function (v) { $(v).hidden = v !== id; });
  }

  function renderEscena() {
    var n = S.escena, total = DATOS.escenas.length, e = DATOS.escenas[n];
    mostrarVista('vista-hist-escena');
    $('he-progreso-t').textContent = llenar(T.escenaDe, { n: n + 1, total: total });
    var pts = $('he-puntos'); pts.innerHTML = '';
    for (var i = 0; i < total; i++) {
      var li = document.createElement('li');
      li.className = i <= n ? 'lleno' : '';
      pts.appendChild(li);
    }
    ilustracion($('he-ilus'), e.imagen, T.ilustracionEscena);

    var fila = $('he-decisiones');
    fila.hidden = S.decisiones.length === 0;
    $('he-decisiones-t').textContent = T.decisiones;
    $('he-decisiones-chips').innerHTML = '';
    S.decisiones.forEach(function (d, k) {
      var c = document.createElement('li');
      c.className = 'chip-dec';
      c.textContent = DATOS.escenas[k].opciones[d].chip;
      $('he-decisiones-chips').appendChild(c);
    });

    $('he-titulo').textContent = e.titulo;
    $('he-texto').textContent = e.texto;
    var ops = $('he-opciones'); ops.innerHTML = '';
    e.opciones.forEach(function (o, k) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'hist-op ' + (k === 0 ? 'hist-op--a' : 'hist-op--b');
      b.textContent = (k === 0 ? 'A' : 'B') + ' · ' + o.etiqueta;
      b.addEventListener('click', function () { elegir(k); });
      ops.appendChild(b);
    });
  }

  function renderFinal() {
    var f = DATOS.finales[S.final];
    mostrarVista('vista-hist-final');
    $('hf-etq').textContent = llenar(T.finalEtiqueta, { x: S.final });
    $('hf-de').textContent = llenar(T.finalDe, { x: S.final });
    ilustracion($('hf-ilus'), f.imagen, T.imagenFinal);
    $('hf-titulo').textContent = f.titulo;
    $('hf-texto').textContent = f.texto;
    $('hf-desbloqueo').textContent = T.desbloqueaste;
    $('hf-vistos-t').textContent = T.finalesVistos;
    var lista = $('hf-vistos'); lista.innerHTML = '';
    ['A', 'B', 'C'].forEach(function (x) {
      var li = document.createElement('li');
      li.className = 'chip-final' + (S.vistos[x] ? ' visto' : '') + (x === S.final ? ' actual' : '');
      li.textContent = (S.vistos[x] ? '✓ ' : '○ ') + x;
      li.setAttribute('aria-label', 'Final ' + x + (S.vistos[x] ? ': visto' : ': sin ver'));
      lista.appendChild(li);
    });
    var todos = S.vistos.A && S.vistos.B && S.vistos.C;
    $('hf-todos').hidden = !todos;
    $('hf-todos').textContent = T.todosVistos;
    $('hf-volver').textContent = T.volver;
    $('hf-otro').textContent = T.otroFinal;
  }

  function render() { if (S.final) { renderFinal(); } else { renderEscena(); } }

  /* ---------- Acciones ---------- */
  function transicion(fn) {
    var cont = $('historia');
    if (animando) { return; }
    animando = true;
    cont.classList.add('saliendo');
    setTimeout(function () {
      fn();
      cont.classList.remove('saliendo');
      cont.classList.add('entrando');
      var foco = S.final ? $('hf-titulo') : $('he-titulo');
      foco.setAttribute('tabindex', '-1'); foco.focus({ preventScroll: true });
      window.scrollTo(0, 0);
      setTimeout(function () { cont.classList.remove('entrando'); animando = false; }, 260);
    }, 200);
  }

  function elegir(k) {
    if (animando) { return; }
    S.decisiones.push(k);
    var ultima = S.escena >= DATOS.escenas.length - 1;
    if (ultima) {
      S.final = elegirFinal(S.decisiones);
      S.vistos[S.final] = true;
      guardar();
      ctx.alCompletar();          // la ventana queda ✓ al llegar al primer final
    } else {
      S.escena++;
      guardar();
    }
    transicion(render);
  }

  function otroFinal() {
    S.escena = 0; S.decisiones = []; S.final = null;
    guardar();
    transicion(render);
  }

  function iniciar(c) {
    ctx = c;
    cargar();
    $('hf-volver').addEventListener('click', function () { ctx.volver(); });
    $('hf-otro').addEventListener('click', otroFinal);
  }
  function abrir() { render(); var f = S.final ? $('hf-titulo') : $('he-titulo'); f.setAttribute('tabindex', '-1'); f.focus({ preventScroll: true }); }
  function salir() { /* el avance ya está guardado */ }
  function reiniciarTodo() { S = nuevo(); try { localStorage.removeItem(CLAVE); } catch (e) { /* nada */ } }

  window.HISTORIA = { iniciar: iniciar, abrir: abrir, salir: salir, reiniciarTodo: reiniciarTodo };
})();
