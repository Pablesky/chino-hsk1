# Chino HSK1

Aplicación web instalable (PWA) en español para aprender chino mandarín de nivel **HSK1**: vocabulario con repetición espaciada, escritura de caracteres, pronunciación y tonos, conversación y diálogos. Se instala en Android desde Chrome como una app más y funciona **sin conexión**. Tu progreso se guarda solo en el móvil.

## Qué hace

- **Inicio**: objetivo diario, racha de días, tarjetas pendientes y un botón grande «Estudiar ahora».
- **Vocabulario** con repetición espaciada (algoritmo FSRS): tarjetas hanzi → significado, significado → hanzi y audio → significado. La respuesta muestra el pinyin con un color por tono (paleta apta para daltonismo), el significado en español, una frase de ejemplo y botones de audio normal y lento. Notas: Otra vez / Difícil / Bien / Fácil. Palabras nuevas por día configurables.
- **Caracteres**: animación del orden de los trazos y ejercicio de escribir con el dedo (con pistas tras 2 fallos; la página no se desplaza mientras dibujas), y las palabras que usan cada carácter.
- **Pronunciación**: tabla de pinyin por iniciales con consejos para hispanohablantes y un entrenador de tonos (grupos mínimos como 妈麻马骂, sílabas al azar y la segunda sílaba de palabras reales, incluido el tono neutro).
- **Hablar**: di la palabra o la frase y el reconocimiento de voz de Chrome te dice qué ha oído (con pinyin); y *shadowing*: escucha el modelo, grábate y compara.
- **Diálogos**: 9 conversaciones cortas originales (saludos, números, fecha y hora, familia, restaurante, compras, tiempo, direcciones, clase). Toca una palabra para ver su pinyin y significado.
- **Mis palabras de clase**: añade el vocabulario de tus clases (pinyin automático y editable, significado, etiqueta por lección o fecha). Entran en los mismos repasos.
- **Progreso**: estadísticas, palabras aprendidas, aciertos; exportar e importar copia de seguridad en JSON; reiniciar.
- **Enlace a mi academia**: opcional, se rellena en Ajustes desde el móvil (vacío por defecto).

### Cursos

| Curso | Palabras | Caracteres | Frases de ejemplo |
|---|---|---|---|
| HSK1 · 150 palabras (HSK 2.0, nivel 1) — **por defecto** | 150 | 178 | 271 (todas las palabras tienen frase) |
| HSK 3.0 · nivel 1 · 300 palabras (programa del examen 2025) | 294 entradas | 248 | 415 (todas tienen frase) |
| HSK 3.0 · nivel 1 · 500 palabras (estándar 2021) | 506 entradas | 300 | 620 (todas tienen frase) |

Desde el **13 de diciembre de 2026** los exámenes HSK usan el formato HSK 3.0, cuyo nivel 1 sigue el programa de 2025 (unas 300 palabras). Se mantiene por defecto el curso de 150 palabras porque es el que siguen los libros de academia como *HSK Standard Course 1*; se cambia en **Ajustes > Curso**.

### Convención de pinyin

Tonos de diccionario, salvo **一 y 不**, que se escriben con su cambio de tono (bú kèqi, yí gè, yìqǐ), como en los libros de texto. El cambio del tercer tono (nǐ hǎo → «ní hǎo») no se escribe. Se explica en la pantalla **Ayuda**.

## Ejecutarla en local

Necesitas Node.js 20 o superior.

```bash
npm install
npm run dev        # servidor de desarrollo en http://localhost:5173
npm run build      # genera los datos y la app en dist/
npm run preview    # sirve dist/ en http://localhost:4173 (con service worker)
npm test           # pruebas unitarias (Vitest)
npx playwright install chromium && npm run e2e   # prueba de extremo a extremo a 412×915
```

`npm run build` ejecuta antes `scripts/build-data.mjs`, que lee `data/*.txt` y las listas de `data/source/`, valida todo el pinyin con pinyin-pro y genera `src/data/gen/` y `public/strokes.json`.

## Instalarla en Android (cuando esté publicada)

1. Abre la dirección de la app en **Chrome** en el móvil.
2. Toca el menú **⋮** (arriba a la derecha) y luego **Instalar aplicación** (en algunas versiones, «Añadir a pantalla de inicio» > Instalar).
3. Abre **Chino HSK1** desde el icono. La primera vez descarga todo; después funciona sin conexión.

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
data/            listas fuente, diccionario español, frases y diálogos (texto editable)
scripts/         generación y validación de datos, iconos
src/lib/         FSRS, estado y copias de seguridad, voz, pinyin
src/screens/     pantallas
tests/           pruebas unitarias        e2e/   prueba Playwright
docs/            capturas y revisión del pinyin (pinyin-review.txt)
```

El modelo de datos admite más niveles: añadir HSK2 consiste en añadir su lista a `COURSES` en `scripts/lib-data.mjs` y sus entradas a `data/words.txt`.
