# QuimiLab

Juego para practicar la tabla periódica y la formulación inorgánica en **2.º y 4.º de ESO**. Al terminar cada partida puedes consultar tu puntuación, el tiempo de respuesta y los errores que conviene repasar.

[**Abrir QuimiLab**](https://alvaroiregui.github.io/quimilab/)

<a href="https://alvaroiregui.github.io/quimilab/"><img src="https://alvaroiregui.github.io/img/quimilab.jpg" width="720" alt="Menú de 4.º de ESO con los cuatro modos de juego de QuimiLab."></a>

## Primera partida · ¿Cuántos elementos recuerdas?

1. Elige **4.º de ESO** y pulsa **Colocar elementos**.
2. Toca la casilla del elemento que te pida el juego. En el móvil puedes desplazar la tabla hacia los lados.
3. Si fallas, la casilla que elegiste se marca en rojo y el elemento aparece en naranja en su posición correcta. Los elementos anteriores se quedan en la tabla.
4. Al terminar, abre el repaso de fallos e intenta colocar de nuevo esos elementos en una tabla en blanco.

## Cómo jugar

Elige el curso y el modo de juego. Las rondas tienen diez preguntas, salvo «Colocar elementos», que tiene treinta. En 2.º puedes practicar símbolos y nombres, compuestos binarios e hidróxidos. En 4.º se añaden los números de oxidación, los oxoácidos, las oxosales y las sales ácidas.

- **Tabla periódica**. Identifica el elemento o selecciona todos sus números de oxidación según la tabla de clase.
- **Colocar elementos** (4.º). Localiza 30 elementos distintos en las 54 casillas de la tabla de clase. La corrección es inmediata.
- **Formular**. Elige la fórmula que corresponde al nombre.
- **Nombrar**. Marca todos los nombres válidos que aparezcan entre las opciones.

En 4.º las opciones de nomenclatura y formulación varían entre dos y cuatro. Se omite el número romano cuando el metal tiene un solo número de oxidación en la tabla de clase.

## Sin conexión

Descarga y abre el archivo autónomo [QuimiLab.html](https://github.com/alvaroiregui/quimilab/raw/refs/heads/main/QuimiLab.html). También se puede descargar desde la ayuda del juego.

## Publicación en GitHub Pages

La web está preparada para servirse desde la raíz de la rama principal. Abre **Pages** en **Settings**, elige **Deploy from a branch**, selecciona la rama principal y **/ (root)** y pulsa **Save**.

## Archivos

- `bank.js` contiene los elementos, los compuestos y las reglas de nomenclatura.
- `game.js` gestiona las preguntas, las respuestas, el reloj y la puntuación.
- `art.js`, `icon.svg` y `game.css` definen los gráficos y el diseño.
- La fuente Nunito se distribuye con su licencia en `OFL.txt`.

Si cambias el juego, ejecuta `node portable.mjs` para regenerar la versión descargable. La web funciona directamente sin instalar dependencias.

---

[Más proyectos de Álvaro Iregui](https://alvaroiregui.github.io/)
