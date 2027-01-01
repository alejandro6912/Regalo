/* Fases "Nuestros recuerdos" (marco) y "Una canción para ti" (parlante).
   Por ahora llevan marcadores: para poner el contenido real, cambia SOLO los datos de abajo. */
(function () {
  'use strict';

  /* ===== CAMBIA AQUÍ: fotos (src: ruta de la imagen, p. ej. "img/fotos/01.webp"; vacío = marcador) ===== */
  var FOTOS = [
    { src: '', pie: 'Recuerdo 1', mensaje: 'Aquí irá el mensaje de esta foto.' },
    { src: '', pie: 'Recuerdo 2', mensaje: 'Aquí irá el mensaje de esta foto.' },
    { src: '', pie: 'Recuerdo 3', mensaje: 'Aquí irá el mensaje de esta foto.' },
    { src: '', pie: 'Recuerdo 4', mensaje: 'Aquí irá el mensaje de esta foto.' },
    { src: '', pie: 'Recuerdo 5', mensaje: 'Aquí irá el mensaje de esta foto.' },
    { src: '', pie: 'Recuerdo 6', mensaje: 'Aquí irá el mensaje de esta foto.' }
  ];

  /* ===== CAMBIA AQUÍ: canción y dedicatoria (src: mp3 de la fase; si el archivo no existe, avanza con un tiempo fijo) ===== */
  var CANCION = {
    titulo: 'Título de la canción',
    artista: 'Artista',
    src: 'audio/cancion-parlante.mp3',
    lineas: ['Aquí irá la primera línea de tu dedicatoria.', 'Aquí irá la segunda línea.', 'Y aquí la última.'],
    segundosPorLinea: 2.5
  };

  var $ = function (id) { return document.getElementById(id); };
  var ctx = { alCompletar: function () {}, pausarMusica: function () {}, reanudarMusica: function () {} };
  var vistas = {};          // índices de fotos ya vistas
  var abierta = -1;         // foto abierta en el visor
  var completoFotos = false;

  /* ---------- Fotos ---------- */
  function dibujarFoto(cont, f, i) {
    cont.innerHTML = '';
    if (f.src) {
      var im = document.createElement('img'); im.src = f.src; im.alt = f.pie; im.draggable = false;
      im.onerror = function () { cont.removeChild(im); cont.classList.add('marcador'); cont.textContent = String(i + 1); };
      cont.appendChild(im); cont.classList.remove('marcador');
    } else { cont.classList.add('marcador'); cont.textContent = String(i + 1); }
  }
  function contarVistas() { var n = 0; for (var k in vistas) { if (vistas[k]) { n++; } } return n; }
  function pintarFotos() {
    var cuadricula = $('fotos-grid'); cuadricula.innerHTML = '';
    FOTOS.forEach(function (f, i) {
      var b = document.createElement('button'); b.type = 'button';
      b.className = 'polaroid' + (vistas[i] ? ' vista' : '');
      b.setAttribute('aria-label', f.pie);
      var cont = document.createElement('span'); cont.className = 'polaroid-foto'; dibujarFoto(cont, f, i);
      var pie = document.createElement('span'); pie.className = 'polaroid-pie'; pie.textContent = f.pie;
      b.appendChild(cont); b.appendChild(pie);
      b.addEventListener('click', function () { abrirVisor(i); });
      cuadricula.appendChild(b);
    });
    $('fotos-contador').textContent = 'Nuestros recuerdos · ' + contarVistas() + '/' + FOTOS.length;
  }
  function abrirVisor(i) {
    abierta = i; vistas[i] = true;
    var f = FOTOS[i];
    dibujarFoto($('visor-foto'), f, i);
    $('visor-mensaje').textContent = f.mensaje;
    $('visor-pos').textContent = (i + 1) + ' / ' + FOTOS.length;
    $('modal-foto').hidden = false;
  }
  function cerrarVisor() {
    $('modal-foto').hidden = true; abierta = -1;
    pintarFotos();
    if (contarVistas() >= FOTOS.length && !completoFotos) { completoFotos = true; ctx.alCompletar('marco'); }
  }
  $('visor-ant').addEventListener('click', function () { abrirVisor((abierta + FOTOS.length - 1) % FOTOS.length); });
  $('visor-sig').addEventListener('click', function () { abrirVisor((abierta + 1) % FOTOS.length); });
  $('visor-cerrar').addEventListener('click', cerrarVisor);
  $('modal-foto').addEventListener('click', function (e) { if (e.target === $('modal-foto')) { cerrarVisor(); } });

  /* ---------- Canción ---------- */
  var audio = null, sonando = false, lineaVista = 0, temporizador = null, audioListo = false, inicioMs = 0, completoCancion = false;
  function pintarLineas() {
    var c = $('cancion-lineas'); c.innerHTML = '';
    CANCION.lineas.forEach(function (t, i) {
      var p = document.createElement('p'); p.textContent = t; p.className = i < lineaVista ? 'visible' : ''; c.appendChild(p);
    });
  }
  function ponerBoton() {
    $('cancion-play').textContent = sonando ? '❚❚  Pausa' : (lineaVista > 0 && !completoCancion ? '▶  Seguir' : '▶  Reproducir');
    $('parlante-dibujo').classList.toggle('suena', sonando);
  }
  function terminarCancion() {
    detener(true);
    if (!completoCancion) { completoCancion = true; ctx.alCompletar('tocadiscos'); }
    $('cancion-barra').style.width = '100%';
  }
  function paso() {
    if (!sonando) { return; }
    var total = CANCION.lineas.length;
    var dur = (audio && audioListo && isFinite(audio.duration) && audio.duration > 0) ? audio.duration : total * CANCION.segundosPorLinea;
    var t = (audio && audioListo) ? audio.currentTime : (Date.now() - inicioMs) / 1000;
    var frac = Math.min(1, t / dur);
    $('cancion-barra').style.width = (frac * 100) + '%';
    var n = Math.min(total, Math.floor(frac * total) + 1);
    if (n > lineaVista) { lineaVista = n; pintarLineas(); }
    if (frac >= 1 && !(audio && audioListo)) { terminarCancion(); }
  }
  function detener(fin) {
    sonando = false;
    if (temporizador) { clearInterval(temporizador); temporizador = null; }
    if (audio && !fin) { try { audio.pause(); } catch (e) {} }
    ponerBoton();
  }
  function reproducir() {
    if (completoCancion) { lineaVista = 0; completoCancion = false; pintarLineas(); $('cancion-barra').style.width = '0'; if (audio) { try { audio.currentTime = 0; } catch (e) {} } }
    ctx.pausarMusica();
    sonando = true;
    var transcurrido = lineaVista > 0 ? (lineaVista - 1) * CANCION.segundosPorLinea : 0;
    inicioMs = Date.now() - transcurrido * 1000;
    if (audio) { var p = audio.play(); if (p && p.catch) { p.catch(function () { audioListo = false; }); } }
    if (!temporizador) { temporizador = setInterval(paso, 200); }
    paso(); ponerBoton();
  }
  function prepararAudio() {
    if (audio) { return; }
    audio = new Audio(); audio.preload = 'auto';
    audio.addEventListener('loadedmetadata', function () { audioListo = true; });
    audio.addEventListener('error', function () { audioListo = false; });
    audio.addEventListener('ended', function () { if (audioListo) { terminarCancion(); } });
    audio.src = CANCION.src;
  }
  $('cancion-play').addEventListener('click', function () { if (sonando) { detener(false); } else { reproducir(); } });

  /* ---------- API ---------- */
  function abrirFotos() { pintarFotos(); }
  function abrirCancion() {
    $('cancion-titulo').textContent = CANCION.titulo + ' · ' + CANCION.artista;
    prepararAudio(); pintarLineas(); ponerBoton();
  }
  function salir() {
    if (!$('modal-foto').hidden) { $('modal-foto').hidden = true; abierta = -1; }
    if (sonando) { detener(false); }
    ctx.reanudarMusica();
  }
  function reiniciarTodo(id) {
    if (id === 'marco') { vistas = {}; completoFotos = false; }
    if (id === 'tocadiscos') { detener(false); lineaVista = 0; completoCancion = false; if (audio) { try { audio.currentTime = 0; } catch (e) {} } }
  }
  window.FASES = {
    iniciar: function (c) { for (var k in c) { ctx[k] = c[k]; } },
    abrirFotos: abrirFotos, abrirCancion: abrirCancion, salir: salir, reiniciarTodo: reiniciarTodo,
    cerrarVisor: function () { if (!$('modal-foto').hidden) { cerrarVisor(); return true; } return false; }
  };
})();
