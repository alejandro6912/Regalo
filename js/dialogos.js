/*
  LO QUE DICEN LOS PERSONAJES
  Aquí pones tus frases. Ahora todas dicen "Texto en proceso…" para poder probar.

  individual   frases sueltas de cada persona. La PRIMERA sale siempre primero; después salen al azar
               y no se repiten hasta que hayan salido todas (luego se vuelve a barajar).
               Salen con "Hablar" (cuando los 4 están reunidos) o al tocarla si todavía no están todos.
  sonidos      lo que hacen La Pepa y El Boby cuando están despiertos (mismo orden al azar).
  pensamientos lo que "piensan" La Pepa y El Boby mientras duermen (durante la charla,
               y si los tocas dormidos).
  charlas      conversaciones del grupo, con "Charlar". Cada línea es { q: quién, t: texto }.
               Si pones  p: true  la línea sale como pensamiento (para La Pepa y El Boby dormidos).
               Puedes agregar varias charlas: salen una tras otra cada vez que se toca "Charlar".
  Quién puede hablar (q): nicole, victor, silver, alejandro, pepa, boby.
*/
window.DIALOGOS = {
  individual: {
    nicole:    ["Tu cola", "Como llora", "TQM chavitos", "Y este motherfucker", "¡Ah, vaya!", "Fuck you"],
    victor:    ["Chavito tu anoo", "Me vengooo", "tu papo", "Tu gran y gordo papoi", "Mi culooo", "¡Ah, mi espalda!", "Maldita negraaa"],
    silver:    ["Wuenas nacha", "Ya nos abandonan?", "Hoy toca pelicula", "pero bueno chicos", "waos"],
    alejandro: ["Que rica cola", "Quien me robo mi kill", "Mis minionss", "Six Seven", "Que rica esta chavito"]
  },
  sonidos: {
    pepa: ["Pip-pip", "Chirr-chirr-chirr", "Kiiik!", "Twit-twit-twit"],
    boby: ["¡Bau, bau!", "¡Woof!", "¡Auuu!", "¡Auuuuuu!"]
  },
  pensamientos: {
    pepa: ["Texto en proceso…"],
    boby: ["Texto en proceso…"]
  },
  charlas: [
    [
      { q: "nicole",    t: "Texto en proceso…" },
      { q: "alejandro", t: "Texto en proceso…" },
      { q: "silver",    t: "Texto en proceso…" },
      { q: "boby",      t: "Texto en proceso…", p: true },
      { q: "victor",    t: "Texto en proceso…" },
      { q: "pepa",      t: "Texto en proceso…", p: true },
      { q: "nicole",    t: "Texto en proceso…" },
      { q: "alejandro", t: "Texto en proceso…" }
    ]
  ]
};
