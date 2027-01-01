/* El avance solo se escribe en el navegador al tocar "Guardar progreso".
   Mientras tanto queda en memoria (se pierde al cerrar o recargar). */
(function () {
  var CLAVES = ['progreso', 'juego', 'historia', 'frases', 'charla'].map(function (k) { return 'regalo-valeria-' + k; });
  var IMPORTAN = CLAVES.slice(0, 3);
  var P = window.Storage && Storage.prototype, mem = {};
  if (!P) { return; }
  var leer = P.getItem, poner = P.setItem, quitar = P.removeItem;
  function mia(s, k) { try { return s === window.localStorage && CLAVES.indexOf(k) >= 0; } catch (e) { return false; } }
  function real(k) { try { return leer.call(window.localStorage, k); } catch (e) { return null; } }
  function borrar() { CLAVES.forEach(function (k) { delete mem[k]; try { quitar.call(window.localStorage, k); } catch (e) { /* nada */ } }); }
  if (/[?&]reiniciar/.test(window.location.search)) { borrar(); }
  P.getItem = function (k) { return mia(this, k) && k in mem ? mem[k] : leer.call(this, k); };
  P.setItem = function (k, v) { if (mia(this, k)) { mem[k] = String(v); } else { poner.call(this, k, v); } };
  P.removeItem = function (k) { if (mia(this, k)) { mem[k] = null; } else { quitar.call(this, k); } };
  window.GUARDADO = {
    guardar: function () {
      try {
        Object.keys(mem).forEach(function (k) {
          if (mem[k] === null) { quitar.call(window.localStorage, k); } else { poner.call(window.localStorage, k, mem[k]); }
        });
        mem = {}; return true;
      } catch (e) { return false; }
    },
    borrar: borrar,
    sucio: function () { return IMPORTAN.some(function (k) { return k in mem && mem[k] !== real(k); }); }
  };
  window.addEventListener('beforeunload', function (e) { if (window.GUARDADO.sucio()) { e.preventDefault(); e.returnValue = ''; } });
})();
