# Chino HSK1

Aplicación web instalable (PWA) en español para aprender chino mandarín de nivel **HSK1**: vocabulario con repetición espaciada, escritura de caracteres, pronunciación y tonos, conversación y diálogos. Se instala en Android desde Chrome como una app más y funciona **sin conexión**. Tu progreso se guarda solo en el móvil.

## Qué hace (versión 2: curso guiado)

La app funciona como un curso con camino de unidades: la abres y te dice qué toca. Sin autoevaluarte, sin decidir nada.

- **Camino (Aprender)**: unidad 0 de pinyin y tonos y 15 unidades que siguen el orden y el vocabulario de las 15 lecciones de *HSK Standard Course 1* (las 150 palabras del HSK 2.0, nivel 1). Cada unidad tiene 3 o 4 lecciones cortas (3–5 minutos, 8–16 ejercicios), una lección de diálogo y escritura, y un repaso de la unidad. Siempre hay un único botón «Empezar».
- **Ejercicios**: palabra nueva (hanzi, pinyin, significado y audio), elegir el significado o el hanzi, escuchar y elegir, unir parejas (hanzi–significado, hanzi–pinyin, audio–hanzi), formar frases con fichas (español→chino, chino→español y dictado), completar huecos de gramática, elegir el tono o el pinyin, escribir el carácter con el dedo (calcando y luego de memoria, con Hanzi Writer), decir la frase en voz alta (reconocimiento de voz, con «Ahora no puedo hablar») y diálogos con preguntas.
- **Corrección al momento**: banner verde o rojo con la solución y el porqué, sonidos (WebAudio) y vibración. Lo que fallas se repite al final de la lección. Cualquier palabra china se puede tocar para ver pinyin y significado.
- **Gramática**: 41 puntos explicados en español con una tarjeta breve antes de practicarlos.
- **Motivación**: XP por lección, objetivo diario en XP, racha y resumen final (XP, aciertos, tiempo y palabras nuevas). No hay vidas.
- **Repaso automático**: cada respuesta actualiza la memoria de cada palabra con FSRS. «Repasar» pregunta las palabras vencidas y las más débiles.
- **Practicar**: Repasar, Escuchar, Hablar, Caracteres, Tonos (entrenador con grupos mínimos), Tabla de pinyin, Diálogos, y Hablar libre y *shadowing*.
- **Más**: ¿Cómo funciona?, Mis palabras de clase (entran en los repasos), Progreso y copias de seguridad, Ajustes (pinyin siempre, solo en palabras nuevas o nunca; objetivo diario; sonido; vibración; voz; **Enlace a mi academia**, vacío por defecto) y Ayuda.
- **Tutorial**: cuatro pantallas al empezar, la pregunta «¿Empiezas de cero o ya vas por alguna lección del libro?» (con prueba rápida opcional) y avisos de ayuda en la primera lección.

El método y sus fuentes están en [docs/METODO.md](docs/METODO.md). Todas las frases, explicaciones, ejercicios y diálogos son originales, con personajes propios (安娜, 小明 y 李老师). Del libro solo se usa qué palabras van en cada lección. El contenido está en `data/course.mjs`. Al compilar se comprueba que cada frase use solo palabras ya enseñadas y que el pinyin pase las comprobaciones.

### Convención de pinyin

Tonos de diccionario, salvo **一 y 不**, que se escriben con su cambio de tono (bú kèqi, yí gè, yìqǐ), como en los libros de texto. El cambio del tercer tono (nǐ hǎo → «ní hǎo») no se escribe. Se explica en la pantalla **Ayuda**.

### Del v1 al v2

El progreso de las tarjetas de la versión 1 no se traslada, porque eran tarjetas que se puntuaban a mano y no encajan con el curso guiado. Se conservan las palabras de clase, los caracteres escritos, las estadísticas de tonos y de habla, la velocidad de la voz y el enlace a la academia.

## Ejecutarla en local

Necesitas Node.js 20 o superior.

```bash
npm install
npm run dev        # servidor de desarrollo en http://localhost:5173
npm run build      # genera los datos y la app en dist/
npm run preview    # sirve dist/ en http://localhost:4173 (con service worker)
npm test           # pruebas unitarias (Vitest)
npx playwright install chromium && npm run e2e   # prueba de extremo a extremo a 412×915 (capturas en docs/screenshots-v2/)
```

`npm run build` ejecuta antes `scripts/build-data.mjs`, que lee `data/*.txt` y las listas de `data/source/`, valida todo el pinyin con pinyin-pro y genera `src/data/gen/` y `public/strokes.json`.

## Instalarla en Android

1. Abre **https://pablesky.github.io/chino-hsk1/** en **Chrome** en el móvil.
2. Toca el menú **⋮** (arriba a la derecha) y luego **Instalar aplicación** (en algunas versiones, «Añadir a pantalla de inicio» > Instalar).
3. Abre **Chino HSK1** desde el icono. La primera vez descarga todo; después funciona sin conexión. Cuando haya una versión nueva, al abrir la app aparece «Hay una versión nueva» > **Actualizar**.

Si no se oye la voz en chino: **Ajustes** del móvil > busca **Texto a voz** (Sistema > Idiomas > Salida de texto a voz) > motor **Servicios de voz de Google** > rueda ⚙️ > **Instalar datos de voz** > **Chino (China continental)**. Luego cierra y abre la app.

### Alternativa privada por USB (sin publicar nada)

Con el móvil conectado por USB y la depuración USB activada (Ajustes > Opciones de desarrollador):

```bash
npm run build
npm run preview                    # sirve la app en el puerto 4173
adb reverse tcp:4173 tcp:4173      # el puerto 4173 del móvil apunta al ordenador
```

En Chrome del móvil abre `http://localhost:4173` y usa **⋮ > Instalar aplicación**. Como es `localhost`, Chrome permite el service worker sin HTTPS. Una vez instalada funciona sin cable ni conexión; para actualizarla, repite los pasos y acepta el aviso «Hay una versión nueva».

## Publicación

El flujo `.github/workflows/deploy.yml` compila, pasa las pruebas y publica `dist/` en GitHub Pages al hacer *push* a `main`. La app usa rutas relativas (`base: './'`), así que funciona en cualquier subruta, como `https://<usuario>.github.io/<repo>/`.

## Privacidad

Sin cuentas, anuncios, analítica ni llamadas de red en tiempo de ejecución. Todo el progreso está en IndexedDB del navegador. Las únicas conexiones son las de los servicios de voz del propio navegador: el reconocimiento de voz de Chrome envía el audio a Google para transcribirlo.

## Datos y licencias

- Listas de palabras: [complete-hsk-vocabulary](https://github.com/drkameleon/complete-hsk-vocabulary) (MIT).
- Trazos: [Hanzi Writer](https://github.com/chanind/hanzi-writer) (MIT) con datos de [hanzi-writer-data](https://github.com/chanind/hanzi-writer-data) / Make Me a Hanzi (Arphic Public License). Solo se incluyen los caracteres que usa la app.
- Pinyin: [pinyin-pro](https://github.com/zh-lx/pinyin-pro) (MIT). Repetición espaciada: [ts-fsrs](https://github.com/open-spaced-repetition/ts-fsrs) (MIT).
- Significados en español, frases de ejemplo y diálogos: contenido original, CC BY 4.0. No se usa material del libro *HSK Standard Course* ni ningún contenido con copyright.

Detalle completo en [CREDITS.md](CREDITS.md); los textos de las licencias están en `public/licenses/`. El código de la app es MIT ([LICENSE](LICENSE)).

## Estructura

```
data/            listas fuente, diccionario español, frases, diálogos y el curso (course.mjs)
scripts/         generación y validación de datos, iconos
src/course/      motor de lecciones, corrección, progreso y repaso
src/lib/         FSRS, estado y copias de seguridad, voz, sonidos, pinyin
src/screens/     pantallas
tests/           pruebas unitarias        e2e/   prueba Playwright
docs/            capturas y revisión del pinyin (pinyin-review.txt)
```

El modelo admite más unidades: basta con añadir unidades a `data/course.mjs` (por ejemplo, las palabras extra del HSK 3.0 o el HSK2) con sus entradas en `data/words.txt`.
