/*
  TEXTOS DE LA HISTORIA (ventana)  ·  HISTORIA DE EJEMPLO: reemplázala por la tuya.

  4 escenas. En cada una ella elige A o B. Al terminar la escena 4 sale uno de 3 finales,
  según cuántas veces eligió A:
      3 o 4 veces A  ->  Final A
      0 o 1 vez  A   ->  Final B
      2 veces    A   ->  Final C     (la mezcla)
  (Esa regla está en la función elegirFinal de js/historia.js.)

  Por escena:
    titulo, texto   el texto debe terminar en una pregunta (3 a 4 líneas).
    opciones[0] = A y opciones[1] = B:
        etiqueta    lo que dice el botón
        chip        versión corta que aparece luego en "Tus decisiones"
    imagen          (opcional) ilustración de la escena: guarda el archivo en img/historia/
                    y pon aquí su nombre, por ejemplo "img/historia/escena-1.webp".
                    Si no hay imagen, se ve el dibujo de relleno.
  Cada final tiene titulo, texto e imagen (opcional).
*/
window.DATOS_HISTORIA = {
  escenas: [
    {
      titulo: "Una melodía en la nevada",
      texto: "Afuera nieva y la cabaña huele a canela. Entre las páginas de un libro olvidado suena, muy bajito, una melodía que nadie puso. ¿Qué hace la lectora?",
      opciones: [
        { etiqueta: "Seguir la melodía", chip: "Seguir la melodía" },
        { etiqueta: "Terminar primero el capítulo", chip: "Terminar el capítulo" }
      ],
      imagen: ""
    },
    {
      titulo: "La puerta pequeña",
      texto: "La melodía la lleva hasta una puerta pequeña detrás de la estantería, con una luz dorada por debajo. Del otro lado alguien tararea la misma canción. ¿Qué hace?",
      opciones: [
        { etiqueta: "Abrir la puerta", chip: "Abrir la puerta" },
        { etiqueta: "Tocar con suavidad primero", chip: "Tocar primero" }
      ],
      imagen: ""
    },
    {
      titulo: "El cuarto de las cartas",
      texto: "Dentro hay un cuarto lleno de cartas sin abrir, atadas con cintas rosas y celestes, y un parlante encendido. Una de las cartas tiembla sobre la mesa, como si quisiera ser leída. ¿Qué hace?",
      opciones: [
        { etiqueta: "Leer la carta que tiembla", chip: "Leer la carta" },
        { etiqueta: "Poner otro disco primero", chip: "Poner otro disco" }
      ],
      imagen: ""
    },
    {
      titulo: "La última página",
      texto: "La carta termina con una pregunta y una página en blanco. Afuera, la nieve se detiene, como esperando. ¿Con qué completa la página?",
      opciones: [
        { etiqueta: "Con una canción", chip: "Una canción" },
        { etiqueta: "Con una historia", chip: "Una historia" }
      ],
      imagen: ""
    }
  ],
  finales: {
    A: {
      titulo: "La que escuchó la canción",
      texto: "La página se llenó de notas y la cabaña entera empezó a cantar bajito. Desde entonces, cada vez que nieva, alguien deja el parlante encendido para ella.",
      imagen: ""
    },
    B: {
      titulo: "La que escribió la historia",
      texto: "Las palabras llegaron solas, una tras otra, hasta cubrir la página. El libro olvidado ya no lo está: ahora tiene una historia que contar y alguien que quiere leerla.",
      imagen: ""
    },
    C: {
      titulo: "Las dos cosas a la vez",
      texto: "Escribió una historia con banda sonora y cantó una canción con final feliz. Al cerrar el libro entendió que nunca tuvo que elegir solo una.",
      imagen: ""
    }
  }
};
