/*
  TODOS LOS TEXTOS DE LA PÁGINA ESTÁN AQUÍ.
  Para cambiar una frase, edita solo lo que está entre comillas.
  Donde veas {n} o {total}, la página pone el número sola.
*/
window.TEXTOS = {
  tituloPestana: "Para Valeria",

  portada: {
    titulo: "[Título del libro]",
    para: "Para Valeria Nicole Marroquín Merino",
    pie: "Navidad 2026",
    pista: "Toca el libro para abrirlo"
  },

  cuarto: {
    descripcionImagen: "Cabaña navideña con chimenea, árbol, sillón, ventana, estantería y parlante",
    contador: "{n} / {total} completados",
    fraseInicio: "✦ Toca los objetos del cuarto",
    fraseFalta1: "✦ Te falta 1 objeto",
    fraseFaltan: "✦ Te faltan {n} objetos",
    fraseLista: "✦ La lámpara ya brilla, tócala",
    lamparaSeEncendio: "¡La lámpara se encendió!",
    objetoListo: "✓ {nombre} completado",
    personajeNuevo: "✦ ¡Llegó {nombre}!",
    personajesNuevos: "✦ ¡Llegaron {nombre}!",
    ayudaAbrir: "Mostrar ayuda de los objetos",
    ayudaCerrar: "Ocultar ayuda de los objetos",
    musica: "Pausar o reanudar la música"
  },

  historia: {
    pastilla: "La ventana",
    atras: "Volver al cuarto",
    escenaDe: "Escena {n} de {total}",
    decisiones: "Tus decisiones:",
    ilustracionEscena: "Ilustración de la escena",
    imagenFinal: "Imagen del final",
    finalEtiqueta: "FINAL {x}",
    finalDe: "Final {x} de 3",
    desbloqueaste: "Desbloqueaste: la ventana ✓",
    finalesVistos: "Finales vistos",
    todosVistos: "✦ ¡Viste los 3 finales!",
    volver: "Volver al cuarto",
    otroFinal: "Ver otro final"
  },

  personajes: {
    hablarCon: "Hablar con {nombre}",
    hablar: "Hablar",
    charlar: "Charlar",
    cerrar: "Cerrar",
    siguiente: "Toca para seguir",
    pensando: "(pensando)",
    duerme: "Zzz"
  },

  juego: {
    pastillaTitulo: "Adivina la palabra",
    atras: "Volver al cuarto",
    ayudaBoton: "Cómo se juega",
    nivel: "Nivel {n} de 10",
    nivelSecreto: "✦ Nivel secreto",
    vidas: "Vidas",
    vidasEtiqueta: "Vidas: {n} de {max}",
    notaRecarga: "♥+ = aquí se recargan las vidas",
    pistaEtiqueta: "Pista",
    pregunta: "¿Qué palabra la describe?",
    noEra: "✗ no era",
    bandeja: "Palabras encontradas · {n} de {total}",
    vacia: "?",
    anuncioBien: "Correcto",
    anuncioMal: "No era. Te quedan {n} vidas",
    vidasRecargadas: "♥ ¡Vidas recargadas!",
    ayuda: {
      titulo: "Cómo se juega",
      lineas: [
        "Cada nivel tiene una pista y 4 palabras. Solo una la describe.",
        "Si eliges mal, pierdes un ♥ y esa palabra se tacha.",
        "Las vidas se recargan al terminar los niveles 3, 6 y 9 (♥+).",
        "Si se acaban las vidas, el juego empieza otra vez con otro orden."
      ],
      cerrar: "Entendido"
    },
    perdido: {
      titulo: "Se acabaron las vidas",
      donde: "Se perdieron en el nivel {n}.",
      mensaje: "No pasa nada. Empezamos otra vez desde el principio, con otro orden.",
      ordenTitulo: "Nuevo orden de los niveles",
      ordenNota: "Empiezas por el nivel que se perdió ({n}).",
      boton: "Empezar otra vez"
    },
    aviso: {
      titulo: "¿Quieres llegar al final?",
      texto: "Has intentado muchas veces. Puedes pasar directo a la frase final de este nivel o seguir intentando.",
      si: "Sí, llévame al final",
      no: "No, sigo intentando"
    },
    secreto: {
      titulo: "Nivel secreto",
      texto: "Pocas veces se llega hasta aquí. Queda una palabra más, la que estaba escondida.",
      boton: "Descubrirla"
    },
    final: {
      titulo10: "¡Las 10 palabras!",
      titulo11: "¡Las 11 palabras!",
      nota10: "Las palabras que fuiste descubriendo están marcadas.",
      nota11: "Las 11 palabras están marcadas, también la escondida.",
      volver: "Volver al cuarto",
      otraVez: "Jugar otra vez"
    }
  },

  reloj: {
    nombre: "Reloj",
    titulo: "El reloj de la charla",
    texto: "Este reloj mueve el minuto de espera de la charla. Cuando llega el último personaje, todos se quedan mirando al frente durante 1 minuto y después empiezan a charlar entre ellos. Aquí puedes adelantar ese minuto para que charlen ya, o devolverlo para verlos otra vez mirando al frente.",
    faltan: "Faltan {t} para que empiecen a charlar.",
    charlando: "Ahora mismo están charlando.",
    adelantar: "Adelantar el minuto",
    devolver: "Devolver el minuto",
    cerrar: "Cerrar"
  },

  secreto: {
    codigo: "Preciosaniña",
    tituloModal: "Código secreto",
    textoModal: "Escribe el código para abrir la ventana de pruebas.",
    textoActivo: "El modo de pruebas está activado.",
    placeholder: "Código",
    entrar: "Entrar",
    cancelar: "Cancelar",
    salirModo: "Salir del modo de pruebas",
    incorrecto: "Código incorrecto",
    activado: "Modo de pruebas activado",
    desactivado: "Modo de pruebas desactivado",
    botonPruebas: "Ventana de pruebas",
    botonKey: "Código secreto",
    botonInicio: "Volver al inicio del libro",
    inicioLibro: "Volver al inicio del libro",
    cerrar: "Cerrar esta ventana",
    pronto: "Esta parte todavía no está lista",
    faseTexto: "Modo de pruebas. ¿Qué quieres hacer con esta fase?",
    faseYaHecha: "Esta fase ya está completada.",
    faseIniciar: "Iniciar la fase",
    faseCompletar: "Completarla ✓",
    faseReiniciar: "Reinicio de fase",
    faseCancelar: "Cancelar"
  },

  prueba: {
    avisoPantalla: "Pantalla de prueba. Aquí irá",
    botonCompletar: "Marcar como completado ✓",
    botonCompletarCarta: "Marcar la carta como leída ✓",
    botonVolver: "Volver al cuarto",
    yaCompletado: "Este objeto ya está completado ✓",
    reiniciar: "Reiniciar esta fase"
  }
};
