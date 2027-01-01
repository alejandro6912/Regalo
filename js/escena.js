/*
  EL CUARTO: TODO LO TOCABLE ESTÁ EN ESTA LISTA.

  - Para QUITAR un objeto: borra su bloque { ... } de la lista.
    El contador "0 / 4" se ajusta solo, cuenta los que quedan.
  - Para CAMBIAR la imagen del cuarto: guarda la nueva con el mismo nombre
    (img/cuarto.webp) o cambia "imagen" aquí. Si tiene otras proporciones,
    cambia "ancho" y "alto" y ajusta las zonas.
  - Para MOVER o AGRANDAR una zona tocable: cambia x, y, w, h.
    Son porcentajes de la imagen: x=0 es el borde izquierdo, y=0 el borde de arriba.
    Una zona tocable debería medir al menos 12 % de ancho para que se pueda
    tocar bien con el dedo.

  Campos de cada objeto
    id       nombre interno, sin espacios ni tildes
    numero   número de la pantalla a la que lleva (solo es informativo)
    nombre   cómo se llama
    letrero  frase que se ve al tocar el botón "?"
    zona     { x, y, w, h } en %
    forma    "rect" o "elipse"
    cuenta   true = cuenta para el contador / false = no cuenta
    final    true = es la lámpara: queda bloqueada hasta completar todos los que cuentan
    letreroPos  dónde se dibuja el letrero: lado "izq" o "der", x e y en %
    prueba   texto de la pantalla de prueba (se reemplaza cuando exista la real)
    completable  true = aunque no cuente para el contador, se puede marcar como completado
    llega      nombre que sale en el aviso "¡Llegó …!" al completar este objeto
    personajes quiénes APARECEN en el cuarto, para siempre, al completar este objeto
               (nombres tal como están en la lista "personajes" de más abajo).
*/
/*
  AJUSTES DEL JUEGO DE PALABRAS (estantería)
    esperaMs            cuánto se ve el verde/rojo antes de seguir (1000 = 1 segundo)
    vidas               vidas por tanda
    recargaEn           al terminar el nivel 3, 6 y 9 las vidas vuelven a llenarse
    erroresMaxSecreto   errores permitidos en toda la partida para abrir el nivel secreto
    umbralAviso         cada cuántas veces que pierde todo sale la ventana
                        "¿Quieres llegar al final?" (el contador se cuenta en su navegador)
*/
window.AJUSTES_JUEGO = {
  esperaMs: 1000,
  vidas: 3,
  recargaEn: [3, 6, 9],
  erroresMaxSecreto: 2,
  umbralAviso: 5
};

window.ESCENA = {
  imagen: "img/cuarto.webp",
  ancho: 672,
  alto: 1456,

  /* Personajes. Cada uno tiene sus poses (frente / charla o dormido).
     x, y = dónde apoya los pies (en % del cuarto); w = ancho en %; z = orden (3 queda por delante).
     entrada = cómo llega: vuelo, salto, fundido o pop. respira = segundos de su "respiración". */
  personajes: {
    nicole: { nombre: "Nicole", tipo: "persona", entrada: "fundido", z: 2, respira: 4.1,
      ventana: "img/personajes/nicole-ventana.webp",
      poses: { frente: { src: "img/personajes/nicole-frente.webp", x: 27.22, y: 81.48, w: 48.33 },
               charla: { src: "img/personajes/nicole-charla.webp", x: 27.22, y: 81.48, w: 48.33 } } },
    victor: { nombre: "Víctor", tipo: "persona", entrada: "pop", z: 1, respira: 3.7,
      ventana: "img/personajes/victor-ventana.webp",
      poses: { frente: { src: "img/personajes/victor-frente.webp", x: 84.38, y: 78.16, w: 21.13 },
               charla: { src: "img/personajes/victor-charla.webp", x: 80.06, y: 76.17, w: 29.17 } } },
    silver: { nombre: "Silver", tipo: "persona", entrada: "pop", z: 2, respira: 4.4,
      poses: { frente: { src: "img/personajes/silver-frente.webp", x: 63.54, y: 81.11, w: 25.3 },
               charla: { src: "img/personajes/silver-charla.webp", x: 62.57, y: 80.63, w: 25.74 } } },
    alejandro: { nombre: "Alejandro", tipo: "persona", entrada: "pop", z: 1, respira: 3.9,
      poses: { frente: { src: "img/personajes/alejandro-frente.webp", x: 40.4, y: 76.24, w: 23.96 },
               charla: { src: "img/personajes/alejandro-charla.webp", x: 33.48, y: 74.86, w: 24.11 } } },
    pepa: { nombre: "La Pepa", tipo: "mascota", entrada: "vuelo", z: 3, respira: 3.2,
      poses: { frente: { src: "img/personajes/pepa-frente.webp", x: 9.15, y: 61.81, w: 9.97 },
               dormido: { src: "img/personajes/pepa-dormido.webp", x: 9.23, y: 62.43, w: 11.9 } } },
    boby: { nombre: "El Boby", tipo: "mascota", entrada: "salto", z: 3, respira: 4.8,
      poses: { frente: { src: "img/personajes/boby-frente.webp", x: 41.37, y: 88.46, w: 32.14 },
               dormido: { src: "img/personajes/boby-dormido.webp", x: 56.03, y: 89.15, w: 34.97 } } }
  },

  objetos: [
    {
      id: "ventana", numero: "04", nombre: "Ventana",
      letrero: "Mira por la ventana",
      historia: true,     // abre la historia con decisiones (js/historia.js y js/historia-datos.js)
      zona: { x: 0, y: 37, w: 12.5, h: 18.4 }, forma: "rect",
      cuenta: true,
      letreroPos: { lado: "izq", x: 1, y: 32 },
      llega: "La Pepa",   // nombre que sale en el aviso "¡Llegó …!"
      personajes: ["pepa"],
      prueba: { titulo: "Historia con decisiones", texto: "Aquí irá la historia corta, con sus escenas, decisiones y finales." }
    },
    {
      id: "estanteria", numero: "03", nombre: "Estantería",
      letrero: "Adivina la palabra",
      zona: { x: 87.5, y: 37.2, w: 12.5, h: 26.5 }, forma: "rect",
      cuenta: true,
      juego: true,        // abre el juego de palabras (js/juego.js) en vez de la pantalla de prueba
      letreroPos: { lado: "der", x: 1, y: 32.7 },
      llega: "El Boby",   // nombre que sale en el aviso "¡Llegó …!"
      personajes: ["boby"],
      prueba: { titulo: "Juego: adivina la palabra", texto: "Juego de palabras (ver js/juego.js)." }
    },
    {
      id: "tocadiscos", numero: "06", nombre: "El parlante",
      letrero: "Una canción para ti",
      zona: { x: 75, y: 69.4, w: 21, h: 11 }, forma: "rect",
      cuenta: true,
      cancion: true,   // abre la fase "Una canción para ti" (js/fases.js)
      letreroPos: { lado: "der", x: 2, y: 76.5 },
      llega: "Nicole",   // nombre que sale en el aviso "¡Llegó …!"
      personajes: ["nicole"],
      prueba: { titulo: "Canción dedicada", texto: "Aquí irá el reproductor con la canción y su mensaje." }
    },
    {
      id: "marco", numero: "07", nombre: "Marco de fotos",
      letrero: "Nuestros recuerdos",
      zona: { x: 42.3, y: 31.3, w: 15.4, h: 13 }, forma: "elipse",
      cuenta: true,
      fotos: true,   // abre la fase "Nuestros recuerdos" (js/fases.js)
      letreroPos: { lado: "izq", x: 11.3, y: 38.6 },
      // El cuadro (marco + retrato) tapa el óvalo pintado de la pared. Para cambiarlo: img/marco-cuadro.webp
      cuadro: { src: "img/marco-cuadro.webp", x: 42.26, y: 30.9, w: 15.18, h: 13.46 },
      llega: "Víctor y Silver",   // nombre que sale en el aviso "¡Llegó …!"
      personajes: ["victor", "silver"],
      prueba: { titulo: "Fotos y mensajes", texto: "Aquí irá la galería de fotos con sus mensajes." }
    },
    {
      id: "lampara", numero: "08", nombre: "Lámpara",
      letrero: "Termina los 4 objetos para encenderme",
      letreroLista: "¡Ya estoy encendida! Tócame",
      zona: { x: 29.2, y: 15.9, w: 42.1, h: 16.3 }, forma: "rect",
      cuenta: false,
      final: true,
      candado: { x: 45.4, y: 25.4 },
      velo: { x: 24.6, y: 14, w: 51.3, h: 20.9 },
      letreroPos: { lado: "izq", x: 2, y: 20.9, ancho: 27 },
      completable: true,
      llega: "Alejandro",   // nombre que sale en el aviso "¡Llegó …!"
      personajes: ["alejandro"],
      prueba: { titulo: "Carta final", texto: "Aquí irá la carta final. Solo se abre cuando están completos los objetos del cuarto." }
    }
  ],

  /* Reloj de pared: adorno hasta que llegan los 4 humanos; luego controla el minuto de espera de la charla */
  reloj: { x: 15, y: 35.5, w: 14, h: 22 }
};
