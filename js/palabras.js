/*
  EL JUEGO DE PALABRAS: AQUÍ ESTÁ TODO EL CONTENIDO.

  Cada nivel tiene:
    palabra   la respuesta correcta (así se escribe en el botón y en la bandeja)
    pista     la frase que se ve en la tarjeta negra
    falsas    las 3 opciones equivocadas. Deben ser del mismo tipo que la
              respuesta y NO encajar con la pista (si encajan, ella perdería
              una vida sin razón).

  El orden de esta lista es el orden del PRIMER intento. Después de perder
  todas las vidas, el juego se baraja solo (empezando por el nivel perdido).

  Los 10 niveles de abajo cuentan para el avance. El nivel "secreto" (el 11)
  solo aparece si ella termina los 10 con pocos errores
  (ver "erroresMaxSecreto" en js/escena.js).

  LA FRASE FINAL
    Va entre llaves dobles cada palabra que se marca: {{así}}.
    La palabra entre llaves debe escribirse igual que en el juego
    (no importa si es mayúscula o minúscula, pero sí las tildes).
    "frase10" se muestra si NO llegó al nivel secreto o no lo acertó.
    "frase11" se muestra si acertó el nivel secreto.
    Las dos frases que hay ahora son de EJEMPLO: reescríbelas tú.
*/
window.PALABRAS = {
  niveles: [
    {
      palabra: "Fascinación",
      pista: "Una alegría tan grande que la mirada no quiere irse y el reloj deja de importar.",
      falsas: ["Impaciencia", "Rutina", "Desgana"]
    },
    {
      palabra: "Ensueño",
      pista: "Un viaje con los ojos abiertos que siempre llega al mismo lugar.",
      falsas: ["Pesadilla", "Siesta", "Sobremesa"]
    },
    {
      palabra: "Dulzura",
      pista: "Su sabor no se prueba: se escucha en la voz.",
      falsas: ["Firmeza", "Cortesía", "Sencillez"]
    },
    {
      palabra: "Cálida",
      pista: "Sin tocar el termostato, vuelve habitable un cuarto frío.",
      falsas: ["Puntual", "Ordenada", "Silenciosa"]
    },
    {
      palabra: "Inefable",
      pista: "Las palabras llegan hasta su puerta y se quedan afuera.",
      falsas: ["Ineludible", "Inexorable", "Imperturbable"]
    },
    {
      palabra: "Risueña",
      pista: "Su primer idioma no tiene alfabeto: se escribe de oreja a oreja.",
      falsas: ["Pensativa", "Sonrojada", "Madrugadora"]
    },
    {
      palabra: "Perspicaz",
      pista: "Entiende lo que no se dijo y responde a lo que todavía nadie preguntó.",
      falsas: ["Elocuente", "Paciente", "Insistente"]
    },
    {
      palabra: "Compasiva",
      pista: "El dolor ajeno le pesa como si fuera propio, y por eso siempre está cerca.",
      falsas: ["Curiosa", "Habladora", "Ocurrente"]
    },
    {
      palabra: "Melancolía",
      pista: "El vacío tibio que deja la fiesta cuando ya se apagó la última luz.",
      falsas: ["Euforia", "Impaciencia", "Ironía"]
    },
    {
      palabra: "Sosiego",
      pista: "Lo que llega con ciertas personas: las preocupaciones se van sin hacer ruido.",
      falsas: ["Premura", "Bullicio", "Sobresalto"]
    }
  ],

  // Nivel 11, SECRETO.
  secreto: {
    palabra: "Devoción",
    pista: "Lo que se entrega sin recibo: con el corazón, con los días y hasta con los ratos libres.",
    falsas: ["Obligación", "Cortesía", "Casualidad"]
  },

  // FRASES DE EJEMPLO (cámbialas por las tuyas)
  frase10:
    "Contigo todo es {{fascinación}} y {{ensueño}}. Tu {{dulzura}} y tu voz {{cálida}} me desarman, " +
    "y lo que siento por ti es {{inefable}}. Eres {{risueña}}, {{perspicaz}} y {{compasiva}}. " +
    "Cuando te vas queda una {{melancolía}} bonita; cuando estás, encuentro {{sosiego}}.",

  frase11:
    "Contigo todo es {{fascinación}} y {{ensueño}}. Tu {{dulzura}} y tu voz {{cálida}} me desarman, " +
    "y lo que siento por ti es {{inefable}}. Eres {{risueña}}, {{perspicaz}} y {{compasiva}}. " +
    "Cuando te vas queda una {{melancolía}} bonita; cuando estás, encuentro {{sosiego}}. " +
    "Y para ti, toda mi {{devoción}}."
};
