# QuimiLab

Juego de química de Álvaro Iregui para 2.º y 4.º de ESO. Las rondas tienen diez preguntas, salvo «Colocar elementos», que tiene treinta. Cada partida termina con la puntuación, el tiempo de respuesta y un repaso de los errores.

## Cómo jugar

Abre `index.html` en el navegador y elige el curso. En 2.º puedes practicar símbolos y nombres, compuestos binarios e hidróxidos. En 4.º se añaden los números de oxidación, los oxoácidos, las oxosales y las sales ácidas.

- **Tabla periódica**. Identifica el elemento o selecciona todos sus números de oxidación según la tabla de clase.
- **Colocar elementos** (4.º). Localiza 30 elementos distintos en las 54 casillas de la tabla de clase. La corrección es inmediata.
- **Formular**. Elige la fórmula que corresponde al nombre.
- **Nombrar**. Marca todos los nombres válidos que aparezcan entre las opciones.

En 4.º las opciones de nomenclatura y formulación varían entre dos y cuatro. Se omite el número romano cuando el metal tiene un solo número de oxidación en la tabla de clase.

Para jugar sin conexión, descarga y abre el archivo autónomo `QuimiLab.html`. También se puede descargar desde la ayuda del juego.

## Publicación en GitHub Pages

La web está preparada para servirse desde la raíz de la rama principal. En **Settings → Pages**, elige **Deploy from a branch**, selecciona la rama principal y **/ (root)** y pulsa **Save**.

## Archivos

- `bank.js` contiene los elementos, los compuestos y las reglas de nomenclatura.
- `game.js` gestiona las preguntas, las respuestas, el reloj y la puntuación.
- `art.js`, `icon.svg` y `game.css` definen los gráficos y el diseño.
- La fuente Nunito se distribuye con su licencia en `OFL.txt`.

Si cambias el juego, ejecuta `node portable.mjs` para regenerar la versión descargable. La web funciona directamente sin instalar dependencias.
