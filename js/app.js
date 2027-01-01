(function () {
  'use strict';

  var T = window.TEXTOS;
  var E = window.ESCENA;
  var $ = function (id) { return document.getElementById(id); };

  var musica = $('musica');
  var btnMusica = $('btn-ajustes');
  var btnAyuda = $('btn-ayuda');
  var contador = $('contador');
  var btnMusicaPortada = $('btn-ajustes-portada');
  var apertura = $('apertura');
  var tapa = $('tapa');
  var cuarto = $('cuarto');
  var aviso = $('aviso');
  var btnAtras = $('btn-atras');
  var pastilla = $('pastilla-titulo');
  var btnSecreto = $('btn-secreto');
  var btnInicio = $('btn-inicio');
  var btnPruebas = $('btn-pruebas');

  var CLAVE = 'regalo-valeria-progreso';
  var hechos = {};          // { ventana: true, ... } objetos completados
  var elementos = {};       // por id: { zona, letrero, ... }
  var objetoAbierto = null; // objeto cuya pantalla de prueba está abierta
  var pantallaActual = '';
  var recienCompletado = null; // objeto que se completó jugando y aún no se ha avisado

  /* ---------- Atajos para probar (se escriben al final de la dirección) ----------
       ?reiniciar   borra todo el progreso y empieza de cero
       ?umbral=1    la ventana "¿Quieres llegar al final?" sale a la 1.ª pérdida total
                    (en la página real sale cada 5) */
  (function () {
    var q = window.location.search;
    if (/[?&]reiniciar\b/.test(q)) {
      try { localStorage.removeItem('regalo-valeria-progreso'); localStorage.removeItem('regalo-valeria-juego'); localStorage.removeItem('regalo-valeria-historia'); } catch (e) { /* nada */ }
    }
    var m = q.match(/[?&]umbral=(\d+)/);
    if (m && +m[1] > 0) { window.AJUSTES_JUEGO.umbralAviso = +m[1]; }
  })();

  /* ---------- Guardar el progreso (si el navegador lo permite) ---------- */
  function cargar() {
    try { hechos = JSON.parse(localStorage.getItem(CLAVE)) || {}; } catch (e) { hechos = {}; }
  }
  function guardar() {
    try { localStorage.setItem(CLAVE, JSON.stringify(hechos)); } catch (e) { /* no pasa nada */ }
  }

  /* ---------- Textos de la portada ---------- */
  document.title = T.tituloPestana;
  btnMusica.setAttribute('aria-label', 'Ajustes');

  /* ---------- Cambiar de pantalla ---------- */
  function mostrarPantalla(id) {
    pantallaActual = id;
    var pantallas = document.querySelectorAll('.pantalla');
    for (var i = 0; i < pantallas.length; i++) {
      pantallas[i].hidden = pantallas[i].id !== id;
    }
    aviso.classList.remove('visible');
    var enCuarto = id === 'pantalla-cuarto';
    var enJuego = id === 'pantalla-juego';
    var enHistoria = id === 'pantalla-historia';
    var enFase = id === 'pantalla-fotos' || id === 'pantalla-cancion';
    document.body.classList.toggle('en-portada', id === 'pantalla-portada');
    document.body.classList.toggle('en-cuarto', enCuarto);
    document.body.classList.toggle('en-juego', enJuego || enFase);
    document.body.classList.toggle('en-historia', enHistoria);
    contador.hidden = !enCuarto;
    btnAtras.hidden = !(enJuego || enHistoria || enFase);
    pastilla.hidden = !(enJuego || enHistoria || enFase);
    pastilla.textContent = enHistoria ? T.historia.pastilla : (id === 'pantalla-fotos' ? 'Nuestros recuerdos' : (id === 'pantalla-cancion' ? 'Una canción para ti' : T.juego.pastillaTitulo));
    btnAtras.setAttribute('aria-label', enHistoria ? T.historia.atras : T.juego.atras);
    btnAyuda.hidden = !(enCuarto || enJuego);
    btnInicio.hidden = !enCuarto;
    btnPruebas.hidden = !(secreto && (enJuego || enHistoria || enFase));
    if (enJuego) {
      btnAyuda.removeAttribute('aria-pressed');
      btnAyuda.setAttribute('aria-label', T.juego.ayudaBoton);
    } else {
      var activa = document.body.classList.contains('ayuda');
      btnAyuda.setAttribute('aria-pressed', String(activa));
      btnAyuda.setAttribute('aria-label', activa ? T.cuarto.ayudaCerrar : T.cuarto.ayudaAbrir);
    }
    var destino = $(id);
    destino.setAttribute('tabindex', '-1');
    destino.focus({ preventScroll: true });
    window.scrollTo(0, 0);
    // aviso pequeño: una vez cada vez que se abre la página
    if (enCuarto && !avisoGuardarVisto) { avisoGuardarVisto = true; $('aviso-guardar').hidden = false; }
    if (!enCuarto) { $('aviso-guardar').hidden = true; }
  }
  var avisoGuardarVisto = false;
  $('aviso-guardar-ok').addEventListener('click', function () { $('aviso-guardar').hidden = true; });

  /* ---------- Mensaje corto ---------- */
  var temporizadorAviso = null;
  function mostrarAviso(texto, ms) {
    return;   // el aviso negro ya no se muestra (se quitó a petición); se deja la función para no tocar el resto
    aviso.textContent = texto;
    aviso.classList.add('visible');
    clearTimeout(temporizadorAviso);
    temporizadorAviso = setTimeout(function () { aviso.classList.remove('visible'); }, ms || 2200);
  }

  /* ---------- Cuentas ---------- */
  function objetosQueCuentan() {
    return E.objetos.filter(function (o) { return o.cuenta; });
  }
  function cuantosHechos() {
    return objetosQueCuentan().filter(function (o) { return hechos[o.id]; }).length;
  }
  function lamparaLista() {
    var total = objetosQueCuentan().length;
    return total > 0 && cuantosHechos() === total;
  }
  function llenar(plantilla, datos) {
    return plantilla.replace(/\{(\w+)\}/g, function (_, k) { return datos[k]; });
  }

  /* ---------- Construir el cuarto a partir de js/escena.js ---------- */
  function pct(n) { return n + '%'; }

  function lockSvg() {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="#17171C" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<rect x="5" y="11" width="14" height="10" rx="2" fill="#fff"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/><circle cx="12" cy="16" r="1.3" fill="#17171C"/></svg>';
  }

  var zonaReloj = null;
  var notaEl = null;
  var notaPrimera = true;
  function construirCuarto() {
    var img = $('cuarto-img');
    img.src = E.imagen;
    img.alt = T.cuarto.descripcionImagen;
    var frase = $('frase-ayuda');

    E.objetos.forEach(function (o) {
      var el = { objeto: o };

      // Cuadro nuevo (marco con retrato) colgado sobre el óvalo pintado
      if (o.cuadro) {
        var f = document.createElement('img');
        f.className = 'cuadro-marco';
        f.alt = '';
        f.src = o.cuadro.src;
        f.style.cssText = 'left:' + pct(o.cuadro.x) + ';top:' + pct(o.cuadro.y) + ';width:' + pct(o.cuadro.w) + ';height:' + pct(o.cuadro.h);
        f.onerror = function () { f.remove(); };
        cuarto.insertBefore(f, frase);
      }

      // Velo y candado de la lámpara
      if (o.final) {
        var velo = document.createElement('div');
        velo.className = 'velo-lampara';
        velo.style.cssText = 'left:' + pct(o.velo.x) + ';top:' + pct(o.velo.y) + ';width:' + pct(o.velo.w) + ';height:' + pct(o.velo.h);
        cuarto.insertBefore(velo, frase);
        el.velo = velo;

        var cand = document.createElement('div');
        cand.className = 'candado';
        cand.innerHTML = lockSvg();
        cand.style.cssText = 'left:' + pct(o.candado.x) + ';top:' + pct(o.candado.y);
        cuarto.insertBefore(cand, frase);
        el.candado = cand;
      }

      // Brillo (capa propia, debajo de los personajes)
      var br = document.createElement('span');
      br.className = 'brillo' + (o.forma === 'elipse' ? ' brillo--elipse' : '') + (o.final ? ' brillo--lampara' : '');
      br.style.cssText = 'left:' + pct(o.zona.x) + ';top:' + pct(o.zona.y) + ';width:' + pct(o.zona.w) + ';height:' + pct(o.zona.h);
      br.setAttribute('aria-hidden', 'true');
      cuarto.insertBefore(br, frase);
      el.brillo = br;

      // Zona tocable (botón invisible)
      var z = document.createElement('button');
      z.type = 'button';
      z.className = 'zona' + (o.forma === 'elipse' ? ' zona--elipse' : '') + (o.final ? ' zona--lampara' : '');
      z.style.cssText = 'left:' + pct(o.zona.x) + ';top:' + pct(o.zona.y) + ';width:' + pct(o.zona.w) + ';height:' + pct(o.zona.h);
      z.innerHTML = '<span class="check" aria-hidden="true">✓</span>';
      if (o.cuadro) {
        // mantener presionado 1 s: abre el retrato en grande (el toque corto sigue abriendo la fase)
        z.insertAdjacentHTML('beforeend', ANILLO_HTML);
        mantener(z, z.querySelector('.aro'), abrirRetrato);
      }
      z.addEventListener('click', function () { tocarObjeto(o); });
      cuarto.insertBefore(z, frase);
      el.zona = z;

      // Letrero de ayuda
      var l = document.createElement('span');
      l.className = 'letrero' + (o.letreroPos.ancho ? ' letrero--largo' : '');
      var p = o.letreroPos;
      l.style.cssText = (p.lado === 'der' ? 'right:' : 'left:') + pct(p.x) + ';top:' + pct(p.y) + (p.ancho ? ';max-width:' + pct(p.ancho) : '');
      l.setAttribute('aria-hidden', 'true');
      cuarto.insertBefore(l, frase);
      el.letrero = l;

      elementos[o.id] = el;
    });

    // Nota clavada en la pared (en blanco): aparece cuando llegaron todos los personajes
    notaEl = document.createElement('button');
    notaEl.type = 'button';
    notaEl.className = 'nota-pared';
    notaEl.hidden = false;
    notaEl.setAttribute('aria-label', 'Nota');
    notaEl.innerHTML = '<img src="img/nota.webp" alt="" draggable="false">';
    notaEl.addEventListener('click', function () { if (lamparaLista()) { $('modal-nota').hidden = false; } });   // nota oculta: sin señales
    cuarto.insertBefore(notaEl, frase);

    // Reloj de pared (adorno hasta que llegan los 4 humanos)
    if (E.reloj) {
      var rz = document.createElement('button');
      rz.type = 'button';
      rz.className = 'zona zona--reloj inactivo';
      rz.style.cssText = 'left:' + pct(E.reloj.x) + ';top:' + pct(E.reloj.y) + ';width:' + pct(E.reloj.w) + ';height:' + pct(E.reloj.h);
      rz.setAttribute('aria-label', T.reloj.nombre);
      rz.tabIndex = -1;
      rz.addEventListener('click', abrirReloj);
      cuarto.insertBefore(rz, frase);
      zonaReloj = rz;
    }

    // Los personajes (js/personajes.js) quedan por debajo de las zonas tocables
    window.PERS.iniciar({ cuarto: cuarto, antes: frase });
  }

  /* ---------- Refrescar lo que se ve según el progreso ---------- */
  function actualizarCuarto() {
    var total = objetosQueCuentan().length;
    var n = cuantosHechos();
    var lista = lamparaLista();

    contador.textContent = llenar(T.cuarto.contador, { n: n, total: total });

    var frase;
    if (lista) { frase = T.cuarto.fraseLista; }
    else if (n === 0) { frase = T.cuarto.fraseInicio; }
    else if (total - n === 1) { frase = T.cuarto.fraseFalta1; }
    else { frase = llenar(T.cuarto.fraseFaltan, { n: total - n }); }
    $('frase-ayuda').textContent = frase;

    E.objetos.forEach(function (o) {
      var el = elementos[o.id];
      var hecho = !!hechos[o.id];
      var nombreAccesible = o.nombre + (hecho ? ' (completado)' : '');
      if (o.final) {
        el.zona.classList.toggle('lista', lista);
        el.brillo.classList.toggle('lista', lista);
        el.zona.classList.remove('brilla');
        el.velo.classList.toggle('fuera', lista);
        el.candado.classList.toggle('fuera', lista);
        el.letrero.textContent = lista ? o.letreroLista : o.letrero;
        el.zona.setAttribute('aria-label', o.nombre + (lista ? ': ' + o.letreroLista : ' (bloqueada): ' + o.letrero));
      } else {
        el.zona.classList.toggle('brilla', !hecho);
        el.brillo.classList.toggle('brilla', !hecho);
        el.zona.classList.toggle('hecho', hecho);
        el.letrero.textContent = o.letrero;
        el.zona.setAttribute('aria-label', nombreAccesible + ': ' + o.letrero);
      }
    });
    window.PERS.refrescar(hechos);
    if (zonaReloj) {
      var activo = window.PERS.reloj.disponible();
      zonaReloj.classList.toggle('inactivo', !activo);
      zonaReloj.tabIndex = activo ? 0 : -1;
    }
  }

  /* ---------- Reloj: adelantar o devolver el minuto de la charla ---------- */
  var tickReloj = null;
  function formatoT(ms) {
    var s = Math.ceil(ms / 1000), m = Math.floor(s / 60);
    return m + ':' + (s % 60 < 10 ? '0' : '') + (s % 60);
  }
  function pintarReloj() {
    var R = window.PERS.reloj, listo = R.listo();
    $('reloj-estado').textContent = listo ? T.reloj.charlando : T.reloj.faltan.replace('{t}', formatoT(R.restante()));
    $('reloj-adelantar').disabled = listo;
  }
  function cerrarReloj() {
    $('modal-reloj').hidden = true;
    clearInterval(tickReloj); tickReloj = null;
  }
  function abrirReloj() {
    if (!window.PERS.reloj.disponible() || window.PERS.abierto()) { return; }
    $('reloj-titulo').textContent = T.reloj.titulo;
    $('reloj-texto').textContent = T.reloj.texto;
    $('reloj-adelantar').textContent = T.reloj.adelantar;
    $('reloj-devolver').textContent = T.reloj.devolver;
    $('reloj-cerrar').textContent = T.reloj.cerrar;
    pintarReloj();
    clearInterval(tickReloj);
    tickReloj = setInterval(pintarReloj, 500);
    $('modal-reloj').hidden = false;
  }
  // Las acciones no avisan de nada: solo cierran la ventana y el cuarto cambia
  $('reloj-adelantar').addEventListener('click', function () { cerrarReloj(); window.PERS.reloj.adelantar(); });
  $('reloj-devolver').addEventListener('click', function () { cerrarReloj(); window.PERS.reloj.devolver(); });
  $('reloj-cerrar').addEventListener('click', cerrarReloj);

  /* ---------- Aviso al completar + llegada de personajes ---------- */
  function avisoLlegada(o) {
    if (!o.llega) { return ''; }
    var plural = (o.personajes || []).length > 1;
    return '\n' + llenar(plural ? T.cuarto.personajesNuevos : T.cuarto.personajeNuevo, { nombre: o.llega });
  }
  function anunciarCompletado(o) {
    // los personajes de este objeto hacen su entrada y sale el aviso
    var llegan = (o.personajes || []).slice();
    if (!o.final && lamparaLista()) {                // Alejandro llega antes de la lámpara
      E.objetos.forEach(function (x) { if (x.final) { llegan = llegan.concat(x.personajes || []); } });
    }
    window.PERS.anunciar(llegan);
    var base = o.final ? '' : (lamparaLista() ? T.cuarto.lamparaSeEncendio : llenar(T.cuarto.objetoListo, { nombre: o.nombre }));
    var extra = avisoLlegada(o);
    mostrarAviso((base + extra).replace(/^\n/, ''), extra ? 3600 : 2200);
  }

  /* ---------- Tocar un objeto ---------- */
  function tocarObjeto(o) {
    if (secreto) { preguntarFase(o); return; }   // con el código: elegir entre iniciar o completar
    if (o.final) { if (lamparaLista()) { abrirPostal(o); } return; }
    completar(o);                                // por ahora, tocar la fase la completa sin entrar
  }

  function completar(o) {
    if (hechos[o.id]) { return; }
    hechos[o.id] = true;
    guardar();
    actualizarCuarto();
    anunciarCompletado(o);
  }

  /* El video de la lámpara: la música de fondo se pausa y vuelve al cerrar */
  var postalDe = null, sonabaAntes = false, video = $('postal-video');
  function abrirPostal(o) {
    postalDe = o; $('postal').hidden = false;
    sonabaAntes = !musica.paused; musica.pause();
    video.controls = false;
    try { video.currentTime = 0; } catch (e) { /* nada */ }
    var p = video.play();
    if (p && p.catch) { p.catch(function () { video.controls = true; }); }   // si no arranca solo, quedan los controles
    $('postal-cerrar').focus();
  }
  function cerrarPostal() {
    if ($('postal').hidden) { return; }
    video.pause(); $('postal').hidden = true;
    if (sonabaAntes) { iniciarMusica(); }
    if (postalDe) { completar(postalDe); postalDe = null; }
  }
  $('postal-cerrar').addEventListener('click', cerrarPostal);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { cerrarPostal(); } });

  function iniciarFase(o) {
    if (o.final) { abrirPostal(o); }
    else if (o.juego) { abrirJuego(o); }
    else if (o.historia) { abrirHistoria(o); }
    else if (o.fotos || o.cancion) { abrirFase(o); }
    else if (secreto) { abrirPrueba(o); }
    else { mostrarAviso(T.secreto.pronto, 2200); }
  }

  /* Solo con el código activo: ventana para iniciar o completar la fase directamente */
  var faseElegida = null;
  function preguntarFase(o) {
    faseElegida = o;
    var puede = (o.cuenta || o.completable) && !hechos[o.id];
    $('fase-num').textContent = 'PANTALLA ' + o.numero;
    $('fase-titulo').textContent = o.nombre;
    $('fase-texto').textContent = (o.cuenta || o.completable) && hechos[o.id] ? T.secreto.faseYaHecha : T.secreto.faseTexto;
    $('fase-iniciar').textContent = T.secreto.faseIniciar;
    $('fase-completar').textContent = T.secreto.faseCompletar;
    $('fase-completar').hidden = !puede;
    $('fase-reiniciar').textContent = T.secreto.faseReiniciar;
    $('fase-cancelar').textContent = T.secreto.faseCancelar;
    $('modal-fase').hidden = false;
  }
  $('fase-reiniciar').addEventListener('click', function () {
    var o = faseElegida; $('modal-fase').hidden = true; faseElegida = null;
    if (!o) { return; }
    delete hechos[o.id];
    guardar();
    if (o.juego) { window.JUEGO.reiniciarTodo(); }
    if (o.historia) { window.HISTORIA.reiniciarTodo(); }
    if (o.fotos || o.cancion) { window.FASES.reiniciarTodo(o.id); }
    actualizarCuarto();
  });
  $('fase-cancelar').addEventListener('click', function () { $('modal-fase').hidden = true; faseElegida = null; });
  $('fase-iniciar').addEventListener('click', function () {
    var o = faseElegida; $('modal-fase').hidden = true; faseElegida = null;
    if (o) { iniciarFase(o); }
  });
  $('fase-completar').addEventListener('click', function () {
    var o = faseElegida; $('modal-fase').hidden = true; faseElegida = null;
    if (!o || hechos[o.id]) { return; }
    hechos[o.id] = true;
    guardar();
    actualizarCuarto();
    anunciarCompletado(o);
  });

  /* ---------- Historia con decisiones (ventana) ---------- */
  function abrirHistoria(o) {
    objetoAbierto = o;
    mostrarPantalla('pantalla-historia');
    window.HISTORIA.abrir();
  }
  function salirDeLaHistoria() {
    window.HISTORIA.salir();
    volverAlCuarto();
    if (recienCompletado) {
      var o = recienCompletado;
      recienCompletado = null;
      anunciarCompletado(o);
    }
  }
  window.HISTORIA.iniciar({
    // se llama al llegar al primer final
    alCompletar: function () {
      var o = objetoAbierto && objetoAbierto.historia ? objetoAbierto : null;
      if (!o) { return; }
      if (!hechos[o.id]) { hechos[o.id] = true; guardar(); recienCompletado = o; }
    },
    volver: salirDeLaHistoria
  });

  /* ---------- Fases de fotos (marco) y canción (parlante) ---------- */
  var musicaEstabaSonando = false;
  function abrirFase(o) {
    objetoAbierto = o;
    mostrarPantalla(o.fotos ? 'pantalla-fotos' : 'pantalla-cancion');
    if (o.fotos) { window.FASES.abrirFotos(); } else { window.FASES.abrirCancion(); }
  }
  function salirDeFotosCancion() {
    if (window.FASES.cerrarVisor()) { return; }
    window.FASES.salir();
    volverAlCuarto();
    if (recienCompletado) {
      var o = recienCompletado;
      recienCompletado = null;
      anunciarCompletado(o);
    }
  }
  window.FASES.iniciar({
    alCompletar: function (id) {
      if (!hechos[id]) { hechos[id] = true; guardar(); recienCompletado = elementos[id].objeto; }
    },
    pausarMusica: function () { musicaEstabaSonando = !musica.paused; if (musicaEstabaSonando) { musica.pause(); } },
    reanudarMusica: function () { if (musicaEstabaSonando) { musicaEstabaSonando = false; iniciarMusica(); } }
  });
  $('fotos-volver').addEventListener('click', salirDeFotosCancion);
  $('cancion-volver').addEventListener('click', salirDeFotosCancion);

  /* ---------- Juego de palabras (estantería) ---------- */
  function abrirJuego(o) {
    objetoAbierto = o;
    mostrarPantalla('pantalla-juego');
    window.JUEGO.abrir();
  }

  function salirDelJuego() {
    window.JUEGO.salir();
    volverAlCuarto();
    if (recienCompletado) {
      var o = recienCompletado;
      recienCompletado = null;
      anunciarCompletado(o);
    }
  }

  window.JUEGO.iniciar({
    // Se llama en cuanto ella llega a la frase final (por jugar o por la ventana de "llegar al final").
    alCompletar: function () {
      var o = objetoAbierto && objetoAbierto.juego ? objetoAbierto : null;
      if (!o) { return; }
      if (!hechos[o.id]) { hechos[o.id] = true; guardar(); recienCompletado = o; }
    },
    aviso: mostrarAviso,
    volver: salirDelJuego
  });

  btnAtras.addEventListener('click', function () {
    if (pantallaActual === 'pantalla-historia') { salirDeLaHistoria(); } else if (pantallaActual === 'pantalla-fotos' || pantallaActual === 'pantalla-cancion') { salirDeFotosCancion(); } else { salirDelJuego(); }
  });
  btnAtras.setAttribute('aria-label', T.juego.atras);
  pastilla.textContent = T.juego.pastillaTitulo;

  /* ---------- Pantalla de prueba ---------- */
  function abrirPrueba(o) {
    objetoAbierto = o;
    var hecho = !!hechos[o.id];
    $('p-num').textContent = 'PANTALLA ' + o.numero;
    $('p-titulo').textContent = o.prueba.titulo;
    $('p-texto').textContent = o.prueba.texto;
    $('p-aviso').textContent = hecho && (o.cuenta || o.completable) ? T.prueba.yaCompletado : T.prueba.avisoPantalla + ': ' + o.prueba.titulo.toLowerCase() + '.';
    $('p-completar').textContent = o.final ? (T.prueba.botonCompletarCarta || T.prueba.botonCompletar) : T.prueba.botonCompletar;
    $('p-completar').hidden = !(o.cuenta || o.completable) || hecho;
    $('p-volver').textContent = T.prueba.botonVolver;
    $('p-reiniciar').textContent = T.prueba.reiniciar;
    mostrarPantalla('pantalla-prueba');
  }

  function volverAlCuarto() {
    mostrarPantalla('pantalla-cuarto');
    actualizarCuarto();
  }

  $('p-volver').addEventListener('click', volverAlCuarto);

  $('p-completar').addEventListener('click', function () {
    var o = objetoAbierto;
    if (!o || hechos[o.id]) { return; }
    hechos[o.id] = true;
    guardar();
    volverAlCuarto();
    anunciarCompletado(o);
  });

  /* Reinicia SOLO la fase abierta: la quita de los completados y borra su avance */
  function reiniciarFase() {
    var o = objetoAbierto;
    recienCompletado = null;
    if (o) {
      delete hechos[o.id];
      guardar();
      if (o.juego) { window.JUEGO.reiniciarTodo(); }
      if (o.historia) { window.HISTORIA.reiniciarTodo(); }
      if (o.fotos || o.cancion) { window.FASES.reiniciarTodo(o.id); }
    }
    volverAlCuarto();
  }
  $('p-reiniciar').addEventListener('click', reiniciarFase);


  /* ---------- Código secreto, ventana de pruebas y volver al inicio ---------- */
  var CLAVE_SECRETO = 'regalo-valeria-secreto';
  var secreto = false;
  try { secreto = localStorage.getItem(CLAVE_SECRETO) === '1'; } catch (e) { secreto = false; }

  function normalizar(s) {
    return String(s || '').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }
  function abrirModal(m) { m.hidden = false; }
  function cerrarModal(m) { m.hidden = true; }

  function aplicarSecreto() {
    btnSecreto.setAttribute('aria-pressed', String(secreto));
    btnAyuda.disabled = !secreto;                 // "?" solo en modo prueba
    if (!secreto) { document.body.classList.remove('ayuda'); btnAyuda.setAttribute('aria-pressed', 'false'); }
    btnPruebas.hidden = !(secreto && (pantallaActual === 'pantalla-juego' || pantallaActual === 'pantalla-historia' || pantallaActual === 'pantalla-fotos' || pantallaActual === 'pantalla-cancion'));
  }
  function fijarSecreto(valor) {
    secreto = valor;
    try { localStorage.setItem(CLAVE_SECRETO, valor ? '1' : '0'); } catch (e) { /* nada */ }
    aplicarSecreto();
  }

  var S = T.secreto;
  btnSecreto.textContent = S.botonKey;
  btnInicio.setAttribute('aria-label', S.botonInicio);
  btnInicio.title = S.botonInicio;
  btnPruebas.textContent = S.botonPruebas;
  $('cod-titulo').textContent = S.tituloModal;
  $('cod-campo').placeholder = S.placeholder;
  $('cod-entrar').textContent = S.entrar;
  $('cod-cancelar').textContent = S.cancelar;
  $('cod-salir-modo').textContent = S.salirModo;

  btnSecreto.addEventListener('click', function () {
    $('cod-texto').textContent = secreto ? S.textoActivo : S.textoModal;
    $('cod-msg').textContent = '';
    $('cod-campo').value = '';
    $('cod-campo').hidden = secreto;
    $('cod-entrar').hidden = secreto;
    $('cod-salir-modo').hidden = !secreto;
    abrirModal($('modal-codigo'));
    if (!secreto) { $('cod-campo').focus(); }
  });
  $('form-codigo').addEventListener('submit', function (e) {
    e.preventDefault();
    if (normalizar($('cod-campo').value) === normalizar(S.codigo)) {
      fijarSecreto(true);
      cerrarModal($('modal-codigo'));
      mostrarAviso(S.activado, 2200);
    } else {
      $('cod-msg').textContent = S.incorrecto;
    }
  });
  $('cod-cancelar').addEventListener('click', function () { cerrarModal($('modal-codigo')); });
  $('cod-salir-modo').addEventListener('click', function () {
    fijarSecreto(false);
    cerrarModal($('modal-codigo'));
    mostrarAviso(S.desactivado, 2200);
  });

  /* Ventana de pruebas que sale en las fases del juego y la historia (solo con el código) */
  function llenarPruebas() {
    var o = objetoAbierto;
    if (!o) { return; }
    var hecho = !!hechos[o.id];
    $('pp-num').textContent = 'PANTALLA ' + o.numero;
    $('pp-titulo').textContent = o.prueba.titulo;
    $('pp-aviso').textContent = hecho ? T.prueba.yaCompletado : T.prueba.avisoPantalla + ': ' + o.prueba.titulo.toLowerCase() + '.';
    $('pp-completar').textContent = T.prueba.botonCompletar;
    $('pp-completar').hidden = hecho;
    $('pp-volver').textContent = T.prueba.botonVolver;
    $('pp-inicio').textContent = S.inicioLibro;
    $('pp-reiniciar').textContent = T.prueba.reiniciar;
    $('pp-cerrar').textContent = S.cerrar;
  }
  btnPruebas.addEventListener('click', function () { llenarPruebas(); abrirModal($('modal-pruebas')); });
  $('pp-cerrar').addEventListener('click', function () { cerrarModal($('modal-pruebas')); });
  $('pp-volver').addEventListener('click', function () { cerrarModal($('modal-pruebas')); salirDeFase(); });
  $('pp-completar').addEventListener('click', function () {
    var o = objetoAbierto;
    cerrarModal($('modal-pruebas'));
    if (!o) { return; }
    if (!hechos[o.id]) { hechos[o.id] = true; guardar(); recienCompletado = o; }
    salirDeFase();
  });
  $('pp-reiniciar').addEventListener('click', function () { cerrarModal($('modal-pruebas')); reiniciarFase(); });
  $('pp-inicio').addEventListener('click', function () { cerrarModal($('modal-pruebas')); irAlInicio(); });
  function salirDeFase() {
    if (pantallaActual === 'pantalla-historia') { salirDeLaHistoria(); }
    else if (pantallaActual === 'pantalla-juego') { salirDelJuego(); }
    else if (pantallaActual === 'pantalla-fotos' || pantallaActual === 'pantalla-cancion') { salirDeFotosCancion(); }
    else { volverAlCuarto(); }
  }

  /* Volver al portada: el progreso se conserva y la música sigue sonando */
  function irAlInicio() {
    if (window.PERS && window.PERS.cerrar) { window.PERS.cerrar(); }
    if (pantallaActual === 'pantalla-juego') { window.JUEGO.salir(); }
    if (pantallaActual === 'pantalla-historia') { window.HISTORIA.salir(); }
    if (pantallaActual === 'pantalla-fotos' || pantallaActual === 'pantalla-cancion') { window.FASES.salir(); }
    recienCompletado = null;
    document.body.classList.remove('ayuda');
    btnAyuda.setAttribute('aria-pressed', 'false');
    abierto = false;
    mostrarPantalla('pantalla-portada');
  }
  btnInicio.addEventListener('click', irAlInicio);
  aplicarSecreto();

  /* ---------- Botón "?" ---------- */
  btnAyuda.addEventListener('click', function () {
    if (pantallaActual === 'pantalla-juego') { window.JUEGO.ayuda(); return; }   // en el juego explica cómo se juega
    var activa = !document.body.classList.contains('ayuda');
    document.body.classList.toggle('ayuda', activa);
    btnAyuda.setAttribute('aria-pressed', String(activa));
    btnAyuda.setAttribute('aria-label', activa ? T.cuarto.ayudaCerrar : T.cuarto.ayudaAbrir);
  });
  btnAyuda.setAttribute('aria-label', T.cuarto.ayudaAbrir);

  /* ---------- Música ---------- */
  // Lista de canciones: suenan en este orden y, al terminar la última, vuelve la primera.
  var LISTA_MUSICA = [
    'audio/01-carol-of-the-bells.mp3',
    'audio/02-snowman.mp3',
    'audio/03-all-i-want-for-christmas.mp3'
  ];
  var cancionActual = 0;
  musica.loop = false;
  musica.src = LISTA_MUSICA[0];

  function iniciarMusica() {
    // play() debe llamarse dentro de un toque de la persona: por eso se
    // llama desde el clic de la portada. Antes de ese toque el navegador la bloquea.
    prepararGanancia();
    if (ctxAudio && ctxAudio.state === 'suspended') { ctxAudio.resume(); }
    var promesa = musica.play();
    if (promesa && promesa.catch) {
      promesa.catch(function (error) {
        console.warn('No se pudo reproducir la música (¿faltan los archivos de audio/?):', error);
      });
    }
  }

  // Cuando termina una canción pasa a la siguiente (y después de la última, a la primera)
  musica.addEventListener('ended', function () {
    cancionActual = (cancionActual + 1) % LISTA_MUSICA.length;
    musica.src = LISTA_MUSICA[cancionActual];
    iniciarMusica();
  });

  /* ---------- Mantener presionado 2 s (aro rojo que se llena) ---------- */
  var ANILLO_HTML = window.MANTENER_ANILLO;
  function mantener(el, aro, alLargo) { window.MANTENER(el, aro, 1000, alLargo); }   // 1 segundo

  /* ---------- Volumen de la música de fondo ---------- */
  var CLAVE_VOLUMEN = 'regalo-valeria-volumen';
  var volumen = 0.7;
  try { var vg = parseFloat(localStorage.getItem(CLAVE_VOLUMEN)); if (vg >= 0 && vg <= 1) { volumen = vg; } } catch (e) { /* nada */ }
  var gainNodo = null, ctxAudio = null;
  var volumenAjustable = (function () { try { musica.volume = 0.5; var ok = Math.abs(musica.volume - 0.5) < 0.01; musica.volume = 1; return ok; } catch (e) { return false; } })();
  function prepararGanancia() {
    // iPhone/iPad ignoran audio.volume: ahí se regula con Web Audio
    if (volumenAjustable || gainNodo) { return; }
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      ctxAudio = new AC();
      var fuente = ctxAudio.createMediaElementSource(musica);
      gainNodo = ctxAudio.createGain();
      fuente.connect(gainNodo); gainNodo.connect(ctxAudio.destination);
      gainNodo.gain.value = volumen;
    } catch (e) { gainNodo = null; }
  }
  function aplicarVolumen() {
    if (volumenAjustable) { musica.volume = volumen; }
    else if (gainNodo) { gainNodo.gain.value = volumen; }
  }
  aplicarVolumen();

  /* ---------- Ajustes (tuerca) ---------- */
  var mudo = false, rampa = null, espera = null;
  var modalAj = $('modal-ajustes'), barra = $('aj-volumen');
  function nivel(f) {                       // f: 0 a 1 sobre el volumen elegido
    var v = mudo ? 0 : volumen * f;
    if (volumenAjustable) { musica.volume = v; } else if (gainNodo) { gainNodo.gain.value = v; }
    musica.muted = mudo;
  }
  function cortarRampa() { clearTimeout(espera); clearInterval(rampa); }
  /* la música calla mientras suena el efecto del regalo y luego entra poco a poco */
  function musicaTrasEfecto(ms) {
    var sonaba = !musica.paused;
    cortarRampa(); iniciarMusica(); nivel(0);
    espera = setTimeout(function () {
      if (!sonaba) { musica.currentTime = 0; }
      var f = 0;
      rampa = setInterval(function () { f = Math.min(1, f + 0.05); nivel(f); if (f >= 1) { clearInterval(rampa); } }, 80);
    }, ms);
  }
  function pintarSonido() {
    var pct = Math.round(volumen * 100), enCancion = pantallaActual === 'pantalla-cancion';
    $('aj-cancion').textContent = 'Canción ' + (cancionActual + 1) + ' de ' + LISTA_MUSICA.length;
    $('aj-pausa').textContent = musica.paused ? '▶\ufe0e' : '❚❚';
    $('aj-pausa').setAttribute('aria-label', musica.paused ? 'Continuar' : 'Pausar');
    $('aj-mudo').textContent = mudo ? '🔇' : '🔊';
    $('aj-mudo').setAttribute('aria-label', mudo ? 'Activar sonido' : 'Silenciar');
    $('aj-pausa').disabled = $('aj-sig').disabled = enCancion;   // en esa fase suena su propia canción
    barra.value = pct; $('aj-pct').textContent = 'Volumen ' + pct + ' %';
  }
  function verAjustes(v) {
    var vs = modalAj.querySelectorAll('[data-vista]');
    for (var k = 0; k < vs.length; k++) { vs[k].hidden = vs[k].getAttribute('data-vista') !== v; }
    modalAj.hidden = false;
  }
  function cerrarAjustes() { modalAj.hidden = true; }
  [btnMusica, btnMusicaPortada].forEach(function (b) { b.addEventListener('click', function () { verAjustes('menu'); }); });
  $('aj-cerrar').addEventListener('click', cerrarAjustes);
  $('aj-ok').addEventListener('click', cerrarAjustes);
  modalAj.addEventListener('click', function (e) { if (e.target === modalAj) { cerrarAjustes(); } });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { cerrarAjustes(); } });
  $('btn-secreto').addEventListener('click', cerrarAjustes);
  $('aj-sonido').addEventListener('click', function () { prepararGanancia(); pintarSonido(); verAjustes('sonido'); });
  $('aj-volver').addEventListener('click', function () { verAjustes('menu'); });
  $('aj-no').addEventListener('click', function () { verAjustes('menu'); });
  $('aj-pausa').addEventListener('click', function () { if (musica.paused) { cortarRampa(); iniciarMusica(); nivel(1); } else { musica.pause(); } });
  $('aj-sig').addEventListener('click', function () {
    cortarRampa();
    cancionActual = (cancionActual + 1) % LISTA_MUSICA.length;
    musica.src = LISTA_MUSICA[cancionActual]; iniciarMusica(); nivel(1); pintarSonido();
  });
  $('aj-mudo').addEventListener('click', function () { cortarRampa(); mudo = !mudo; nivel(1); pintarSonido(); });
  barra.addEventListener('input', function () {
    cortarRampa(); volumen = barra.value / 100; mudo = false;
    try { localStorage.setItem(CLAVE_VOLUMEN, String(volumen)); } catch (er) { /* nada */ }
    nivel(1); pintarSonido();
  });
  musica.addEventListener('play', pintarSonido);
  musica.addEventListener('pause', pintarSonido);
  $('aj-guardar').addEventListener('click', function () {
    guardar();
    var ok = window.GUARDADO && window.GUARDADO.guardar();
    $('aj-guardado-msg').textContent = ok ? 'Tu progreso quedó guardado en este dispositivo.' : 'No se pudo guardar en este navegador.';
    verAjustes('guardado');
  });
  $('aj-nuevo').addEventListener('click', function () { verAjustes('nuevo'); });
  $('aj-si').addEventListener('click', function () {
    window.GUARDADO.borrar();
    window.location.replace(window.location.pathname);
  });

  /* ---------- Retrato en grande (mantener presionado el cuadro 1 s) ---------- */
  function abrirRetrato() {
    var o = E.objetos.filter(function (x) { return x.cuadro; })[0];
    if (!o) { return; }
    $('retrato-img').src = o.cuadro.src;
    $('modal-retrato').hidden = false;
  }
  function cerrarRetrato() { $('modal-retrato').hidden = true; }
  function cerrarNota() { $('modal-nota').hidden = true; }
  $('nota-cerrar').addEventListener('click', cerrarNota);
  $('modal-nota').addEventListener('click', function (e) { if (e.target === $('modal-nota')) { cerrarNota(); } });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !$('modal-nota').hidden) { cerrarNota(); } });
  $('retrato-cerrar').addEventListener('click', cerrarRetrato);
  $('modal-retrato').addEventListener('click', function (e) { if (e.target === $('modal-retrato')) { cerrarRetrato(); } });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !$('modal-retrato').hidden) { cerrarRetrato(); } });

  /* ---------- Abrir el libro ---------- */
  var abierto = false;

  tapa.addEventListener('click', function () {
    if (abierto) { return; }
    abierto = true;

    iniciarMusica();                 // la música empieza con este primer toque

    var menos = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    apertura.classList.toggle('rapida', menos);
    apertura.classList.add('activa');
    // enfoque · tapa a medio abrir · abierto del todo · pasan 6 hojas · zoom (ver css/estilos.css) · fundido al cuarto
    setTimeout(function () {
      mostrarPantalla('pantalla-cuarto');
      actualizarCuarto();
      apertura.classList.add('sale');
      setTimeout(function () { apertura.classList.remove('activa'); apertura.classList.remove('sale'); }, menos ? 450 : 650);
    }, menos ? 450 : 6100);
  });

  window.REGALO = { iniciarMusica: iniciarMusica, musicaTrasEfecto: musicaTrasEfecto,
    volumenEfecto: function () { return mudo ? 0 : Math.min(1, volumen / 0.7); } };

  /* ---------- Arranque ---------- */
  document.body.classList.add('en-portada');
  cargar();
  construirCuarto();
  actualizarCuarto();
})();
