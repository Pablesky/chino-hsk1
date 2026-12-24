import { TopBar, VoiceSteps, Pinyin } from '../components/ui';
import { COURSES } from '../lib/data';

export function Help() {
  return (
    <div>
      <TopBar title="Ayuda" back="#/mas" />
      <div class="card">
        <h2>Colores de los tonos</h2>
        <p class="legend"><span class="t1">ā 1.º alto y plano</span><br /><span class="t2">á 2.º sube</span><br /><span class="t3">ǎ 3.º baja y sube</span><br /><span class="t4">à 4.º cae</span><br /><span class="t0">a neutro (corto y suave)</span></p>
        <p class="small muted">Los colores se han elegido para distinguirse también con daltonismo; además, la tilde de cada sílaba indica siempre el tono.</p>
      </div>
      <div class="card" id="convencion">
        <h2>Cómo se escribe el pinyin en esta app</h2>
        <ul class="small">
          <li>Cada sílaba lleva su <b>tono de diccionario</b>.</li>
          <li><b>一 y 不 se escriben con su cambio de tono real</b>, como en los libros de texto: <Pinyin syl={['bú', 'kè', 'qi']} /> (不客气), <Pinyin syl={['yí', 'gè']} /> (一个), <Pinyin syl={['yì', 'qǐ']} /> (一起). Solos, al final o como número de orden se quedan en <Pinyin syl={['yī']} /> y <Pinyin syl={['bù']} />.</li>
          <li><b>El cambio del tercer tono no se escribe</b>: 你好 se escribe <Pinyin syl={['nǐ', 'hǎo']} />, pero se pronuncia «ní hǎo» (dos terceros tonos seguidos: el primero suena como segundo). El audio ya lo hace bien.</li>
          <li>Las sílabas átonas se escriben sin tilde (tono neutro): <Pinyin syl={['péng', 'you']} />, <Pinyin syl={['xiè', 'xie']} />.</li>
          <li>谁 se escribe <Pinyin syl={['shéi']} /> (lo más habitual al hablar; también existe shuí).</li>
          <li>El sufijo 儿 se escribe como «r» unida a la sílaba anterior: <Pinyin syl={['nǎ', 'r']} /> (哪儿).</li>
        </ul>
      </div>
      <div class="card">
        <h2>Cómo funcionan los repasos</h2>
        <p class="small">Usamos <b>FSRS</b>, un algoritmo de repetición espaciada: cada tarjeta vuelve justo antes de que la olvides. Responde con sinceridad:</p>
        <ul class="small">
          <li><b>Otra vez</b>: no lo sabías. Vuelve en unos minutos.</li>
          <li><b>Difícil</b>: lo sabías, pero te costó.</li>
          <li><b>Bien</b>: lo sabías.</li>
          <li><b>Fácil</b>: demasiado fácil; tardará más en volver.</li>
        </ul>
        <p class="small">Cada palabra tiene hasta tres tarjetas: hanzi → significado, significado → hanzi y audio → significado (puedes desactivarlas en Ajustes).</p>
      </div>
      <div class="card">
        <h2>Si no se oye la voz en chino</h2>
        <VoiceSteps />
      </div>
      <div class="card">
        <h2>Instalar la app en Android</h2>
        <ol class="small">
          <li>Abre la dirección de la app en <b>Chrome</b>.</li>
          <li>Toca el menú <b>⋮</b> (arriba a la derecha) &gt; <b>Instalar aplicación</b> (o «Añadir a pantalla de inicio»).</li>
          <li>Abre «Chino HSK1» desde el icono. Funciona sin conexión.</li>
        </ol>
      </div>
      <div class="card">
        <h2>Cursos</h2>
        <ul class="small">{COURSES.map((c) => <li key={c.id}><b>{c.name}</b>: {c.description} {c.wordIds.length} entradas, {c.chars.length} caracteres.</li>)}</ul>
        <p class="small">Desde el 13 de diciembre de 2026 los exámenes HSK usan el formato HSK 3.0. Si tu academia sigue el libro HSK Standard Course 1, el curso de 150 palabras es el que coincide con tus clases.</p>
      </div>
      <div class="card">
        <h2>Privacidad</h2>
        <p class="small">No hay cuentas, anuncios ni estadísticas. Tu progreso se guarda solo en este móvil. El reconocimiento de voz de Chrome envía el audio a Google para transcribirlo; el resto funciona sin conexión.</p>
      </div>
      <div class="card">
        <h2>Créditos</h2>
        <p class="small">Listas de palabras: complete-hsk-vocabulary (MIT). Trazos: Hanzi Writer (MIT) con datos de Make Me a Hanzi (Arphic Public License). Pinyin: pinyin-pro (MIT). Repasos: ts-fsrs (MIT). Significados, frases y diálogos en español: contenido original. <a href="licenses/CREDITS.txt" target="_blank">Ver licencias</a></p>
      </div>
    </div>
  );
}
