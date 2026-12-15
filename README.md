# QuimiLab

Juego de química de Álvaro Iregui para 2.º y 4.º de ESO. Cada ronda tiene diez preguntas y termina con la puntuación, el tiempo de respuesta y un repaso de los errores.

## Cómo jugar

Abre `index.html` en el navegador y elige el curso. En 2.º puedes practicar símbolos y nombres, compuestos binarios e hidróxidos. En 4.º se añaden los números de oxidación, los oxoácidos, las oxosales y las sales ácidas.

- **Tabla periódica**. Identifica el elemento o selecciona todos sus números de oxidación según la tabla de clase.
- **Formular**. Elige la fórmula que corresponde al nombre.
- **Nombrar**. Marca todos los nombres válidos que aparezcan entre las opciones.

Para jugar sin conexión, descarga y abre el archivo autónomo `QuimiLab.html`. También se puede descargar desde la ayuda del juego.

## Publicación en GitHub Pages

La web está preparada para servirse desde la raíz de la rama principal. En **Settings → Pages**, elige **Deploy from a branch**, selecciona la rama principal y **/ (root)** y pulsa **Save**.

## Archivos

- `bank.js` contiene los elementos, los compuestos y las reglas de nomenclatura.
- `game.js` gestiona las preguntas, las respuestas, el reloj y la puntuación.
- `art.js`, `icon.svg` y `game.css` definen los gráficos y el diseño.
- La fuente Nunito se distribuye con su licencia en `OFL.txt`.

Si cambias el juego, ejecuta `node portable.mjs` para regenerar la versión descargable. La web funciona directamente sin instalar dependencias.
