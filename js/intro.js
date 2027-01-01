/* CAJA DE REGALO (pantalla de inicio).
   Toda la animación se dibuja en un solo lienzo a partir de un "tiempo" (ms):
   abrir = el tiempo avanza; cerrar (botón del regalo en la portada) = el tiempo retrocede.
   Imágenes en img/caja/. Para saltarla al probar: añade ?sinintro a la dirección. */
(function () {
  'use strict';
  var el = document.getElementById('intro');
  if (!el) { return; }
  var lienzo = document.getElementById('intro-lienzo');
  var ctx = lienzo.getContext('2d');
  var boton = document.getElementById('btn-regalo');
  var menos = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function cargar(src) { var i = new Image(); i.src = src; return i; }
  var mono = [], n;
  for (n = 0; n <= 32; n++) { mono.push(cargar('img/caja/m' + (n < 10 ? '0' : '') + n + '.webp')); }
  var tapaCintas = cargar('img/caja/tapa-cintas.webp');
  var tapaSube = cargar('img/caja/tapa-sube.webp');
  var interior = cargar('img/caja/interior.webp');
  var portada = cargar('img/portada.webp');
  var todas = mono.concat([tapaCintas, tapaSube, interior, portada]);
  function listo() { return todas.every(function (i) { return i.complete && i.naturalWidth; }); }

  var efecto = new Audio('audio/efecto-regalo.mp3'); efecto.preload = 'auto';
  function sonar() {
    var v = window.REGALO ? window.REGALO.volumenEfecto() : 1;
    efecto.muted = v === 0; efecto.volume = v;
    try { efecto.currentTime = 0; } catch (e) { /* nada */ }
    var p = efecto.play(); if (p && p.catch) { p.catch(function () {}); }
  }
  /* solo el lazo abre la caja */
  function enLazo(e) {
    var lado = A * 900 / 720, dx = e.clientX - vw / 2, dy = e.clientY - vh * 0.46;
    return Math.abs(dx) <= 0.35 * lado && dy >= -0.28 * lado && dy <= 0.32 * lado;
  }

  /* Momentos de la secuencia (ms) */
  var MONO = 2300, TAPA1 = 2900, TAPA2 = 3550, DENTRO = 4150, ZOOM = 5150, FIN = 6550;
  /* Lugar del libro dentro de la portada (igual que .portada-libro en el CSS) */
  var LX = 0.084, LY = 0.249, LW = 0.829, LH = 0.511;

  var vw = 0, vh = 0, A = 0, t = 0, estado = 'cerrado', raf = null;

  function medir() {
    vw = window.innerWidth; vh = window.innerHeight;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    lienzo.width = Math.round(vw * dpr); lienzo.height = Math.round(vh * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingQuality = 'high';
    A = Math.min(0.64 * vw, 0.48 * vh);          // ancho de la caja: deja aire alrededor
  }

  function tramo(a, b) { var x = Math.min(1, Math.max(0, (t - a) / (b - a))); return x * x * (3 - 2 * x); }

  function fondo(alfa) {
    ctx.save(); ctx.globalAlpha = alfa;
    var g = ctx.createRadialGradient(vw / 2, vh * 0.46, 0, vw / 2, vh * 0.46, Math.max(vw, vh) * 0.68);
    g.addColorStop(0, '#ece9e4'); g.addColorStop(0.4, '#d6d2cb'); g.addColorStop(1, '#706862');
    ctx.fillStyle = g; ctx.fillRect(0, 0, vw, vh);
    ctx.restore();
  }
  function sombra(alfa, ancho) {
    if (alfa <= 0) { return; }
    var cx = vw / 2, cy = vh * 0.46 + ancho * 0.52;
    ctx.save(); ctx.globalAlpha = alfa; ctx.translate(cx, cy); ctx.scale(1, 0.34);
    var g = ctx.createRadialGradient(0, 0, ancho * 0.15, 0, 0, ancho * 0.72);
    g.addColorStop(0, 'rgba(30,20,14,.55)'); g.addColorStop(1, 'rgba(30,20,14,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, ancho * 0.72, 0, 6.2832); ctx.fill();
    ctx.restore();
  }
  /* dibuja una imagen de 1024 px haciendo que el ancho "caja" (x0..x1, centro cy) mida "ancho" */
  function dibujo(img, x0, x1, cy, ancho, alfa, dy) {
    if (alfa <= 0 || !img.naturalWidth) { return; }
    var k = ancho / (x1 - x0);
    ctx.globalAlpha = alfa;
    ctx.drawImage(img, vw / 2 - (x0 + x1) / 2 * k, vh * 0.46 - cy * k + (dy || 0), img.naturalWidth * k, img.naturalHeight * k);
    ctx.globalAlpha = 1;
  }

  function pintar(respiro) {
    ctx.clearRect(0, 0, vw, vh);
    var meta = document.querySelector('.portada-caja');
    var r = meta ? meta.getBoundingClientRect() : null;
    if (!r || !r.width) { r = { left: 0, top: 0, width: vw, height: vh }; }
    var z = tramo(ZOOM, FIN);
    var aPortada = Math.min(1, Math.max(0, (z - 0.45) / 0.55));
    fondo(1);

    if (t < MONO + 250) {                                   // el moño
      var k = Math.min(1, t / MONO) * 32, i = Math.floor(k), f = k - i;
      var alfa = 1 - tramo(MONO, MONO + 250);
      var lado = A * 900 / 720 * (respiro || 1);
      sombra(alfa, A);
      ctx.save();
      var x = vw / 2 - lado / 2, y = vh * 0.46 - lado / 2;
      ctx.globalAlpha = alfa; ctx.drawImage(mono[i], x, y, lado, lado);
      if (f > 0 && i < 32) { ctx.globalAlpha = alfa * f; ctx.drawImage(mono[i + 1], x, y, lado, lado); }
      ctx.restore();
    }
    var v1 = tramo(MONO, MONO + 250) * (1 - tramo(TAPA1, TAPA1 + 250));
    if (v1 > 0) { sombra(v1, A); dibujo(tapaCintas, 265, 755, 515, A, v1, -tramo(MONO, TAPA1) * A * 0.05); }
    var v2 = tramo(TAPA1, TAPA1 + 250) * (1 - tramo(TAPA2, DENTRO));
    if (v2 > 0) { sombra(v2, A); dibujo(tapaSube, 205, 820, 600, A * 1.08, v2, -tramo(TAPA2, DENTRO) * A * 0.5); }

    var v3 = tramo(TAPA2, DENTRO);                          // dentro de la caja, con el libro
    if (v3 > 0 && portada.naturalWidth) {
      var u = A * 1.25 / 915;                               // px de pantalla por px del dibujo del interior
      var h0 = 650 * u, cy0 = vh * 0.46 + 2 * u;            // libro dentro de la caja
      var hf = LH * r.height, wf = LW * r.width;            // libro en la portada
      var cxf = r.left + (LX + LW / 2) * r.width, cyf = r.top + (LY + LH / 2) * r.height;
      var h = h0 + (hf - h0) * z, cx = vw / 2 + (cxf - vw / 2) * z, cy = cy0 + (cyf - cy0) * z;
      var sx = portada.naturalWidth * LX, sy = portada.naturalHeight * LY,
          sw = portada.naturalWidth * LW, sh = portada.naturalHeight * LH;
      var w = h * (sw / sh + (wf / hf - sw / sh) * z);
      var s = h / h0;
      sombra(v3 * (1 - z), A * 1.2);
      ctx.save(); ctx.globalAlpha = v3; ctx.translate(cx, cy); ctx.scale(s, s); ctx.translate(-vw / 2, -cy0);
      if (interior.naturalWidth) {
        var ki = A * 1.25 / 915;
        ctx.drawImage(interior, vw / 2 - 512.5 * ki, vh * 0.46 - 512 * ki, 1024 * ki, 1024 * ki);
      }
      ctx.restore();
      if (aPortada > 0) { ctx.globalAlpha = aPortada; ctx.drawImage(portada, r.left, r.top, r.width, r.height); }
      ctx.save(); ctx.globalAlpha = v3;
      ctx.shadowColor = 'rgba(0,0,0,' + (0.45 * (1 - z)) + ')'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 8;
      ctx.drawImage(portada, sx, sy, sw, sh, cx - w / 2, cy - h / 2, w, h);
      ctx.restore();
    }
    /* al final se funde con la portada real (con su fondo y sus botones) */
    el.style.opacity = String(1 - tramo(FIN - 300, FIN));
  }

  function parar() { if (raf) { cancelAnimationFrame(raf); raf = null; } }

  /* caja cerrada: respira suavemente mientras espera el toque */
  function esperar() {
    parar(); estado = 'cerrado'; t = 0;
    el.hidden = false; el.classList.remove('abriendo'); el.style.opacity = '1';
    (function latir(ms) {
      pintar(menos ? 1 : 1 + Math.sin((ms || 0) / 500) * 0.006);
      raf = requestAnimationFrame(latir);
    })(0);
  }

  function terminar() {
    parar(); estado = 'abierto'; el.hidden = true;
    var tapa = document.getElementById('tapa');
    if (tapa) { try { tapa.focus({ preventScroll: true }); } catch (e) { /* nada */ } }
  }

  /* recorre el tiempo hacia delante o hacia atrás; al cerrar se salta la pausa del libro */
  function correr(sentido, alTerminar) {
    parar();
    var antes = null;
    raf = requestAnimationFrame(function paso(ms) {
      var d = antes === null ? 0 : Math.min(50, ms - antes);
      antes = ms;
      if (sentido < 0) { d *= (t > DENTRO && t <= ZOOM) ? 6 : 1.4; }
      t = Math.min(FIN, Math.max(0, t + d * sentido));
      pintar();
      if ((sentido > 0 && t >= FIN) || (sentido < 0 && t <= 0)) { raf = null; alTerminar(); return; }
      raf = requestAnimationFrame(paso);
    });
  }

  function abrir() {
    if (estado !== 'cerrado') { return; }
    estado = 'moviendo';
    el.classList.add('abriendo');
    el.style.cursor = '';
    sonar();                                                        // el efecto empieza con el toque del lazo
    if (window.REGALO) { window.REGALO.musicaTrasEfecto(5500); }    // la música entra cuando el efecto termina
    var desde = Date.now();
    (function aguardar() {
      if (!listo() && Date.now() - desde < 8000) { setTimeout(aguardar, 100); return; }
      if (menos) { terminar(); return; }
      if (Date.now() - desde > 150) { sonar(); }                    // si hubo que esperar imágenes, se vuelve a sincronizar
      correr(1, terminar);
    })();
  }

  function cerrar() {
    if (estado !== 'abierto') { return; }
    estado = 'moviendo';
    medir();
    el.hidden = false; el.classList.add('abriendo');
    if (menos) { esperar(); return; }
    t = FIN; pintar();
    correr(-1, esperar);
  }

  medir();
  window.addEventListener('resize', function () { medir(); if (estado !== 'abierto') { pintar(); } });
  el.addEventListener('click', function (e) { if (enLazo(e)) { abrir(); } });
  el.addEventListener('pointermove', function (e) { el.style.cursor = estado === 'cerrado' && enLazo(e) ? 'pointer' : 'default'; });
  el.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abrir(); } });
  if (boton) { boton.addEventListener('click', cerrar); }

  if (/[?&]sinintro/.test(location.search)) { estado = 'abierto'; el.hidden = true; }
  else { esperar(); }
})();
