/* Mantener presionado: aro rojo que se llena y, al completarse, ejecuta una acción.
   Un toque corto sigue funcionando como siempre. Se usa en ♪ (volumen), el cuadro, la nota y los personajes. */
(function () {
  'use strict';
  window.MANTENER_ANILLO = '<span class="aro" aria-hidden="true"><svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="19"/></svg></span>';
  window.MANTENER = function (el, aro, ms, alLargo) {
    var t = null, largo = false;
    function ini(e) {
      if (e.button > 0) { return; }
      largo = false;
      aro.style.animationDuration = '';
      aro.classList.remove('activo'); void aro.getBoundingClientRect(); aro.classList.add('activo');
      t = setTimeout(function () { t = null; largo = true; aro.classList.remove('activo'); alLargo(); }, ms);
    }
    function fin() { if (t) { clearTimeout(t); t = null; } aro.classList.remove('activo'); }
    // este oyente (en captura) cancela el toque corto si fue una pulsación larga
    el.addEventListener('click', function (e) { if (largo) { largo = false; e.stopImmediatePropagation(); e.preventDefault(); } }, true);
    el.addEventListener('pointerdown', ini);
    el.addEventListener('pointerup', fin);
    el.addEventListener('pointerleave', fin);
    el.addEventListener('pointercancel', fin);
    el.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  };
})();
