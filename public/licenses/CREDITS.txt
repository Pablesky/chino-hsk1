# Créditos y licencias · Credits and licences

## Datos

| Qué | Fuente | Licencia |
|---|---|---|
| Listas de palabras HSK 2.0 nivel 1 (150), HSK 3.0 programa 2025 nivel 1 (294 entradas) y estándar 2021 nivel 1 (506 entradas) | [drkameleon/complete-hsk-vocabulary](https://github.com/drkameleon/complete-hsk-vocabulary) (`wordlists/exclusive/{old,newest,new}/1.json`, commit `ca50123`, 23-12-2026), que a su vez recoge [clem109/hsk-vocabulary](https://github.com/clem109/hsk-vocabulary) y [elkmovie/hsk30](https://github.com/elkmovie/hsk30) | MIT · `data/source/LICENSE-complete-hsk-vocabulary.txt` |
| Frecuencias para elegir caracteres de ejemplo de la tabla de pinyin | mismo repositorio, `complete.min.json` (solo en tiempo de compilación) | MIT |
| Datos de trazos de los caracteres | [hanzi-writer-data](https://github.com/chanind/hanzi-writer-data) 2.0.1, extraídos de [Make Me a Hanzi](https://github.com/skishore/makemeahanzi), basados en fuentes de Arphic Technology | Arphic Public License · `public/licenses/ARPHICPL.TXT` |
| Orden de las unidades y qué palabras van en cada una (dato factual, no se copia ningún texto) | Índice de vocabulario por lección de *HSK Standard Course 1*, consultado en el repositorio [joelypoley/hsk_standard_course_vocab](https://github.com/joelypoley/hsk_standard_course_vocab). No se redistribuye. | — |
| Significados en español, categorías, temas, clasificadores, frases de ejemplo, diálogos, explicaciones de gramática, ejercicios, notas de pronunciación, mascota Bao | Contenido original escrito para esta app (`data/course.mjs`, `data/words.txt`, `data/extra-words.txt`, `data/sentences.txt`, `data/dialogues.txt`, `src/lib/pinyinTable.ts`, `src/components/Mascot.tsx`) | CC BY 4.0 |

No se ha usado ni descargado material del libro *HSK Standard Course* ni ningún otro material con copyright. Los significados en inglés de la fuente solo se consultaron para elegir la acepción; no se han traducido ni copiado.

## Software

| Paquete | Uso | Licencia |
|---|---|---|
| [Hanzi Writer](https://github.com/chanind/hanzi-writer) | animación del orden de trazos y ejercicio de escritura | MIT |
| [pinyin-pro](https://github.com/zh-lx/pinyin-pro) | validación del pinyin y pinyin automático de las palabras de clase | MIT |
| [ts-fsrs](https://github.com/open-spaced-repetition/ts-fsrs) | repetición espaciada (FSRS) | MIT |
| [Preact](https://preactjs.com/) | interfaz | MIT |
| [idb-keyval](https://github.com/jakearchibald/idb-keyval) | guardar el progreso en IndexedDB | Apache-2.0 |
| [vite-plugin-pwa](https://github.com/vite-pwa/vite-plugin-pwa) / Workbox | service worker y manifiesto | MIT |

Los textos completos de las licencias están en `public/licenses/` y se publican con la app.

## Voz

El audio lo genera el propio navegador (Web Speech API, `speechSynthesis` zh-CN); el reconocimiento de voz usa el servicio del navegador (`webkitSpeechRecognition`). La app no incluye grabaciones.
