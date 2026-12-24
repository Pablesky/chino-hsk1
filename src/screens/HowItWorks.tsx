import { TopBar } from '../components/ui';
import { Mascot } from '../components/Mascot';

export function HowItWorks() {
  return (
    <div>
      <TopBar title="¿Cómo funciona?" back="#/mas" />
      <div class="row" style={{ alignItems: 'center' }}><Mascot size={72} /><p class="grow">Esta app está pensada para que aprendas un poco cada día, sin tener que decidir nada: abre, pulsa «Empezar» y sigue el camino.</p></div>
      <div class="card">
        <h2>1. Un camino que sigue el libro</h2>
        <p>Hay una unidad 0 de pinyin y tonos y luego 15 unidades, una por lección de <i>HSK Standard Course 1</i>, con sus palabras y su gramática. Cada unidad tiene 3 o 4 lecciones cortas, una lección de diálogo y escritura, y un repaso final.</p>
      </div>
      <div class="card">
        <h2>2. Recordar es practicar</h2>
        <p>En vez de leer listas, la app te pregunta: elegir, escuchar, formar frases, completar huecos. Intentar recordar algo (aunque falles) lo fija mucho mejor que volver a leerlo. Por eso cada palabra nueva se pregunta enseguida y otra vez más tarde.</p>
      </div>
      <div class="card">
        <h2>3. Saber al momento por qué</h2>
        <p>Tras cada respuesta ves si está bien, la solución y una frase que explica el porqué. Lo que falles vuelve al final de la lección, para que termines acertándolo.</p>
      </div>
      <div class="card">
        <h2>4. Repasos en el momento justo</h2>
        <p>No tienes que puntuarte. La app anota cada acierto y cada fallo por palabra y calcula cuándo vas a empezar a olvidarla (repetición espaciada, algoritmo FSRS). El botón «Repasar» te pregunta justo esas palabras, mezcladas con otras.</p>
      </div>
      <div class="card">
        <h2>5. Mezclar es mejor</h2>
        <p>Los ejercicios se alternan (palabras, tonos, gramática, escritura…) y los repasos mezclan unidades. Cuesta un poco más, pero se recuerda más tiempo.</p>
      </div>
      <div class="card">
        <h2>6. Oído, voz y mano</h2>
        <p>Los tonos se entrenan con grupos mínimos (mā, má, mǎ, mà). Escribir los caracteres con el dedo ayuda a reconocerlos al leer. Repetir frases en voz alta (y el <i>shadowing</i>) mejora la pronunciación. Los diálogos te dan chino real que ya puedes entender.</p>
      </div>
      <div class="card">
        <h2>7. XP, racha y objetivo</h2>
        <p>Cada lección da XP (10 por terminarla, más por los aciertos y 5 extra si no fallas nada). El objetivo diario es de 30 XP por defecto (cámbialo en Ajustes). La racha cuenta los días seguidos con práctica. No hay vidas: nunca te quedas sin poder estudiar.</p>
      </div>
      <p class="small muted">Más detalle y fuentes en docs/METODO.md del proyecto.</p>
    </div>
  );
}
