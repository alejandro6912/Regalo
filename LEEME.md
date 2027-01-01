# Regalo de Navidad — guía rápida

## Cómo probarlo
Abre `index.html` en el navegador (mejor desde el celular o con la ventana angosta).
Para que la música y las imágenes carguen bien, usa un servidor local
(por ejemplo `python3 -m http.server` en esta carpeta) o súbelo a GitHub Pages.

## Qué cambiar y dónde
| Quiero cambiar…                         | Archivo                          |
|-----------------------------------------|----------------------------------|
| Cualquier frase de la página            | `js/textos.js`                   |
| Objetos del cuarto, zonas, letreros     | `js/escena.js`                   |
| Colores                                 | `css/estilos.css` (arriba, `:root`) |
| La imagen del cuarto                    | `img/cuarto.webp`                |
| La foto dentro del marco                | `img/foto-marco.jpg`             |
| Las canciones de fondo                  | `audio/01-…mp3`, `02-…mp3`, `03-…mp3` (orden en `LISTA_MUSICA`, `js/app.js`) |
| Palabras, pistas, opciones y frase final del juego | `js/palabras.js`      |
| Vidas, segundos de espera, errores del nivel secreto, cada cuántas pérdidas sale el aviso | `js/escena.js` (arriba, `AJUSTES_JUEGO`) |
| El fondo tejido del juego               | `img/fondo-tejido.webp`          |

## El cuarto (js/escena.js)
- **Quitar un objeto:** borra su bloque `{ ... }`. El contador "0 / 4" se ajusta solo.
- **Mover o agrandar una zona tocable:** cambia `x`, `y`, `w`, `h` (son porcentajes de la imagen).
  Mantén al menos 12 % de ancho para que se pueda tocar con el dedo.
- **Nueva imagen del cuarto:** guárdala como `img/cuarto.webp`. Si tiene otras
  proporciones, cambia `ancho` y `alto` en `escena.js` y reajusta las zonas.
- Los objetos llevan hoy una **pantalla de prueba**. Cuando exista la pantalla real, se reemplaza.

## El juego de palabras (estantería)
- 10 niveles con una pista y 4 opciones; el nivel 11 es secreto.
- Todo el contenido está en `js/palabras.js`. Las dos frases finales que hay ahora son **de ejemplo**:
  reescríbelas y marca cada palabra con llaves dobles, por ejemplo `{{ternura}}`.
  Si falta una palabra del juego en la frase, la consola del navegador lo avisa.
- Atajos para probar (se escriben al final de la dirección):
  - `index.html?reiniciar` borra todo el progreso.
  - `index.html?umbral=1` hace que la ventana "¿Quieres llegar al final?" salga ya en la primera pérdida total
    (en la página real sale cada 5).

## Importante
- La música de fondo son 3 canciones que suenan en orden y en bucle al tocar el libro. El cuadro de la pared es `img/marco-cuadro.webp`.
- En GitHub Pages con cuenta gratis el repositorio suele ser público: cualquiera con el enlace puede ver las fotos y el audio.

## Personajes
Cada objeto completado hace aparecer a sus personajes en el cuarto (campo `personajes` en `js/escena.js`):
ventana → La Pepa, estantería → El Boby, parlante (id tocadiscos) → Nicole, marco → Víctor y Silver, lámpara → Alejandro.
Para moverlos cambia `x`, `y` (donde apoyan los pies, en %) y `w` (ancho en %). Las imágenes están en `img/personajes/`.
La lámpara tiene un botón provisional "Marcar la carta como leída" hasta que exista la carta real.

## Personajes con poses y diálogos (actualizado)
- Cuarto nuevo con la bocina JBL (`img/cuarto.webp`).
- Cada personaje tiene dos poses: de frente y conversando (Pepa y Boby: de frente y dormido). Se definen en `js/escena.js`, lista `personajes`.
- Entradas: Pepa vuela, Boby salta, Nicole aparece con fundido, Víctor/Silver/Alejandro con "pop" y chispas. Todos respiran; Pepa, Boby y Nicole hacen un gesto cada cierto tiempo.
- Al llegar los 4 (Nicole, Víctor, Silver, Alejandro) pasan a la pose "conversando" y La Pepa y El Boby se duermen.
- Tocar un personaje: salta y dice una frase. Con los 4 reunidos, al tocar a una persona salen "Hablar" (frase suelta) y "Charlar" (conversación del grupo).
- Las frases se escriben en `js/dialogos.js` (ahora todas dicen "Texto en proceso…").

## Historia con decisiones (ventana)
- 4 escenas con opciones A/B y 3 finales (A, B, C). El final depende de cuántas veces eligió A: 3 o 4 → Final A, 0 o 1 → Final B, 2 → Final C.
- Los textos (de ejemplo) están en `js/historia-datos.js`; las ilustraciones opcionales van en `img/historia/` y se enlazan ahí.
- La ventana queda ✓ al llegar al primer final. "Ver otro final" reinicia la historia; el avance se guarda.

## Portada nueva (mesa de roble + zoom)
Archivos nuevos: img/portada.webp, img/fondo-libro.webp, img/libro-abierto.webp, img/boton-musica.webp
Archivos modificados: index.html, css/estilos.css, js/app.js
La animación (≈2,7 s): enfoque → libro abierto → zoom a la página derecha en blanco → fundido al cuarto. Con "reducir movimiento" solo hay un fundido de 0,4 s.

## Apertura en 4 tiempos (actualización)
Nuevos: img/libro-completo.webp, img/paginas-1.webp, img/paginas-2.webp. Cambian: index.html, css/estilos.css, js/app.js.
Secuencia (≈4,3 s + fundido): libro medio abierto → abierto del todo → pasan las hojas → zoom al centro → cuarto.

## Libro 3D (versión final de la apertura)
Piezas en img/: tapa-fuera, tapa-dentro, pagina-derecha, hoja-a, hoja-b (+ portada, fondo-libro). Secuencia: tapa a medio abrir → abierto → pasan 6 hojas → zoom → cuarto. Los tiempos están en css/estilos.css (bloque "Apertura del libro en 3D") y el temporizador del cuarto en js/app.js (6100 ms).

## Código secreto y ventana de pruebas
- Botón de llave (arriba a la derecha, solo en el cuarto). El código se cambia en js/textos.js → secreto.codigo ("Preciosaniña"; acepta mayúsculas y sin tilde/ñ).
- Con el modo activado: en la historia y el juego aparece el botón "Ventana de pruebas" (marcar completado, volver al cuarto, volver al inicio del libro, reiniciar). Los objetos sin pantalla real abren la pantalla de prueba.
- Sin el modo: esos objetos solo muestran "Esta parte todavía no está lista".
- Botón de casa (junto a la llave): vuelve a la portada sin perder el progreso.
- Se recuerda en el navegador (localStorage regalo-valeria-secreto).

## Brillo de los objetos (capa propia)
Cada objeto tiene un <span class="brillo"> detrás de los personajes (z-index 1); la zona tocable queda arriba. Cualquier objeto nuevo en js/escena.js lo recibe automáticamente.

## Modo de pruebas: iniciar o completar fases
Con el código activo, al tocar cualquier objeto sale una ventana con "Iniciar la fase" y "Completarla ✓" (solo si aún no está completada). Sin el código, el objeto abre directo su fase.

## Botones de madera y reinicio por fase
- Todos los botones redondos y el contador usan el estilo del medallón del ♪ (css/estilos.css, bloque "Botones redondos").
- "Reiniciar esta fase" reinicia solo la fase abierta (su avance y su personaje), no todo el juego.

## Reloj, fondo del bosque, diálogos al azar y espera de la charla
- **Reloj de pared** (img/cuarto.webp nuevo, zona en js/escena.js → `reloj`): adorno hasta que llegan los 4 humanos. Después, al tocarlo, abre una ventana con su información y los botones "Adelantar el minuto" y "Devolver el minuto" (sin avisos). Textos en js/textos.js → `reloj`.
- **Espera de 1 minuto**: al llegar el último humano todos quedan de frente; a los 60 s pasan a charla (Pepa y Boby duermen). El minuto se guarda (regalo-valeria-charla) y sigue contando aunque salgas del cuarto. Se cambia en js/personajes.js → `ESPERA_CHARLA`.
- **Diálogos individuales** (js/dialogos.js): la primera frase sale primero; después al azar sin repetir hasta agotar todas. La cuenta se guarda (regalo-valeria-frases).
- **Fondo del bosque** (img/fondo-bosque.webp) a los lados del cuarto en pantallas anchas.
- **Modo de pruebas**: la ventana de fase tiene "Reinicio de fase".

## El bosque oculto (js/bosque.js)

- Solo se ve en pantallas anchas, a los lados del cuarto. El fondo es `img/bosque/fondo.webp` (sin ardillas ni búho); ellos son dibujos sueltos en `img/bosque/`.
- Patrón secreto: se tocan los troncos 1 → 3 → 2 → 4 (1, 2 y 3 a la izquierda, 4 a la derecha). Si te equivocas o pasan 5 s entre toques, vuelve a empezar. No hay pistas en pantalla. Se cambia en `PATRON` (arriba de bosque.js).
- Cada vez que se completa el patrón: la nieve se enciende o se apaga (bosque + cristal de la ventana del cuarto).
- Primera vez: las ardillas se besan, se separan, corren al árbol 3 y se esconden; detrás del árbol salen globitos (corazones, ANH, OH) durante unos 5 s, de 1 s cada uno. Se quedan escondidas hasta recargar la página. Después el búho se va volando por detrás de la cabaña y vuelve.
- Veces siguientes: solo nieve y búho.
- Para cambiar globitos, letras o posiciones: lista `GLOBOS`. Para cambiar tiempos: busca `escenaArdillas`.
- El venado sigue pintado en el fondo: falta su pose con la cabeza arriba para animarlo.
- Portada: `img/fondo-desenfocado.webp` rellena los lados del libro.
- Menú de los personajes: "Charlar" solo aparece cuando ya están en estado de charla.


## Cambios de esta versión
- **Animales del bosque:** el patrón 1 → 3 → 2 → 4 ya NO lanza animaciones solo. Enciende la nieve y "despierta" el bosque; entonces cada animal (ardillas, búho, venado) se anima únicamente cuando lo tocas. Repetir el patrón apaga la nieve y los deja quietos. Todo está en `js/bosque.js` (zonas en `ZONAS`).
- **Ardillas y búho** vuelven a su sitio al terminar. **Venado:** se pone alerta, sale corriendo a la derecha y regresa caminando a los 20 s (`VENADO_FUERA`). El venado pintado se borró de `img/bosque/fondo.webp`; ahora es `img/bosque/venado-*.webp` + `roca-venado.webp` (la roca que tapa sus patas).
- **Estilo madera** en la pantalla 3 y en todas las ventanas (final de `css/estilos.css`, sección "Estilo madera").

## Cambios de la versión 3
- **La ventana (historia)** tiene ahora el estilo de "Adivina la palabra": fondo tejido y tarjetas, botones y monedas de madera (final de `css/estilos.css`).
- **Cuadro nuevo** (`img/marco-cuadro.webp`) colgado sobre el óvalo pintado de la pared; se define en `js/escena.js` (propiedad `cuadro`). Ya no existe `foto-marco.jpg`.
- **Paisaje del bosque** nuevo y sin animales (`img/bosque/fondo.webp`); la roca del venado y el tronco 3 se recortaron de nuevo de ese paisaje.
- **Música:** 3 canciones (`audio/`) en orden, empiezan al tocar el libro y al terminar la última vuelve la primera.

## Cambios de la versión 4
- **Fondo del bosque:** se recuperó el tronco 2 (el grueso de la izquierda) para que se vean los 4 árboles del patrón.
- **Volumen:** mantén presionado el ♪ (cuarto o portada) 2 segundos y aparece la pastilla vertical. Se guarda en el teléfono. Un toque corto en ♪ sigue pausando/reanudando. En iPhone se regula con Web Audio.
- **Aviso negro eliminado** de todas las interacciones (la píldora blanca de pistas se queda). La función `mostrarAviso` sigue existiendo pero no muestra nada.
- **"Tocadiscos" ahora es "El parlante"** (el id interno sigue siendo `tocadiscos` para no perder el progreso guardado).
- **Fases nuevas (solo maquetado, en `js/fases.js`):**
  - Marco → "Nuestros recuerdos": 6 polaroids con visor; se completa al ver las 6. Cambia `FOTOS` al inicio de `js/fases.js`.
  - Parlante → "Una canción para ti": reproductor con dedicatoria línea por línea; pausa la música de fondo y la reanuda al salir. Cambia `CANCION` (y pon el mp3 en `audio/cancion-parlante.mp3`); si el archivo no existe, avanza con un tiempo fijo.
- **Cuadro:** mantenerlo presionado 2 segundos abre el retrato en grande; el toque corto sigue abriendo la fase de fotos.

## Cambios de la versión 5
- **Caja de regalo al inicio** (`js/intro.js`, imágenes `img/caja-lisa.webp` y `img/caja-cintas.webp`): se toca la caja, el moño se suelta, la tapa se abre como dos puertas y sube el libro. En computador la caja llena la pantalla; en celular vertical se ve entera. La música empieza con ese primer toque. Para saltarla al probar: añade `?sinintro` a la dirección (ej. `index.html?reiniciar&sinintro`).
- **Mantener presionado ahora dura 1 segundo** (♪ → volumen, cuadro → retrato, personajes → su ventana). La pastilla de volumen es 30 % más chica.
- **Ventana de cada personaje:** mantenerlo 1 s abre su imagen centrada (la de frente o la de charla, según el momento) con su nombre en negro debajo. El toque corto sigue abriendo Hablar / Charlar.
- **Nota en la pared** (`img/nota.webp`): aparece en blanco, entre el cuadro y el árbol de navidad, cuando llegan los 6 personajes. Al tocarla se ve el pino y el orden 1 › 3 › 2 › 4 (el dibujo está en el `<svg class="nota-pino">` de `index.html`).

## Cambios de la versión 6
- **Nicole en la sala** incluye su sillón completo (no se mueve, para que no se despegue del fondo). Su ventana usa `img/personajes/nicole-ventana.webp` (de pie).
- **Víctor:** su ventana usa `img/personajes/victor-ventana.webp`. La sala no cambió.
- **Sin aro rojo** al mantener presionado.
- **Caja de regalo:** el moño se desata con los cuadros de `img/caja/`, sube la tapa y la cámara entra (`js/intro.js`).

## Cambios de la versión 7
- **Caja de regalo nueva** (`js/intro.js`, imágenes en `img/caja/`): más lejos y con sombra, dibujos en buena calidad, tapa que sube, libro grande durante 1 s y zoom hasta la portada. Ya no se usan `img/caja-lisa.webp` ni `img/caja-cintas.webp`.
- **Botón del regalo** en la portada: reproduce la apertura al revés y deja la caja cerrada. No borra el progreso ni corta la música.

## Cambios de la versión 8
- **Regalo:** solo se abre tocando el lazo. Suena `audio/efecto-regalo.mp3` y la música de fondo entra a los 5,5 s.
- **Tuerca** (reemplaza al ♪ y a la llave): Sonido, Código secreto, Guardar progreso y Empezar de nuevo. Ya no se mantiene presionado el ♪.

## Cambios de la versión 9
- El avance solo se guarda con "Guardar progreso" (`js/guardado.js`); aviso pequeño al entrar al cuarto.
- Fuera del modo prueba: tocar una fase la completa sin entrar; "?" deshabilitado; sin candados.
- Alejandro llega al completar las 4 fases; la lámpara abre la postal (provisional).
- La nota se ve desde el inicio y solo abre cuando están todos.

## Cambios de la versión 10
- La lámpara abre `video/postal.mp4` (girado si la pantalla está en vertical), con una × pequeña; la música se pausa.
- Botón "Conversar" (Nicole y Silver, después del minuto): charlas en pareja con Alejandro y Víctor.

## Cambios de la versión 11
- Se quita el botón "Charlar".
- El candelabro parpadea como los demás objetos cuando se completan las 4 fases.
