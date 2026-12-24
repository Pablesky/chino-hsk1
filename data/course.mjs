// Course content for Chino HSK1 v2 — original content (c) 2026, CC BY 4.0.
// Unit order and per-unit vocabulary follow the lesson index of HSK Standard Course 1 (a factual mapping);
// every sentence, tip, dialogue and character name here is original.
//
// Unit fields
//   words:     word ids (from data/words.txt) taught in this unit
//   lessons:   word groups, one short lesson each (then a "Diálogo" lesson and a "Repaso de la unidad")
//   chars:     characters to write
//   grammar:   { id, lesson (index of the word lesson where it is taught), title, tip, examples: [[zh, es]],
//                gaps: [[zh with ＿, answer, [options], es, why]] }
//   sentences: [zh, es, { zh: [accepted alternatives], es: [accepted alternatives] }?]
//   dialogues: { id, title, speakers: {A, B}, lines: [[who, zh, es]], questions: [{ q, options, answer, why }] }
// Names used (own characters): 安娜 (Ana, española), 小明 (Xiao Ming, amigo chino), 李老师 (profesora Li).

export const UNITS = [
  {
    id: 1, book: 1, title: '你好', es: 'Saludos',
    words: ['你', '好', '您', '你们', '对不起', '没关系'],
    lessons: [['你', '好', '您', '你们'], ['对不起', '没关系']],
    chars: ['你', '好'],
    grammar: [
      {
        id: 'saludar', lesson: 0, title: 'Saludar: 你好 y 您好',
        tip: 'Para saludar se dice 你好 («hola», literalmente «tú bien»). Con respeto (a un profesor o a una persona mayor) se dice 您好. A varias personas: 你们好. Se responde con el mismo saludo.',
        examples: [['你好！', '¡Hola!'], ['您好！', '¡Hola! (de usted)'], ['你们好！', '¡Hola a todos!']],
        gaps: [
          ['＿好！', '您', ['您', '对不起', '没关系'], '¡Hola! (de usted, a tu profesora)', 'Con respeto se usa 您: 您好.'],
          ['你们＿！', '好', ['好', '你', '您'], '¡Hola a todos!', 'El saludo es pronombre + 好: 你们好.'],
        ],
      },
      {
        id: 'perdon', lesson: 1, title: 'Pedir perdón: 对不起 → 没关系',
        tip: 'Para pedir perdón se dice 对不起. La respuesta habitual es 没关系: «no pasa nada».',
        examples: [['对不起！', '¡Perdón!'], ['没关系！', '¡No pasa nada!']],
        gaps: [
          ['对不起！——＿＿＿！', '没关系', ['没关系', '你好', '您好'], '¡Perdón! —¡No pasa nada!', 'A 对不起 se responde 没关系.'],
          ['＿＿＿！——没关系！', '对不起', ['对不起', '你好', '你们'], '¡Lo siento! —¡No pasa nada!', '没关系 es la respuesta a 对不起.'],
        ],
      },
    ],
    sentences: [
      ['你好！', '¡Hola!'],
      ['您好！', '¡Hola! (de usted)'],
      ['你们好！', '¡Hola a todos!', { es: ['hola a vosotros'] }],
      ['对不起！', '¡Lo siento!', { es: ['perdón', 'perdona', 'perdone'] }],
      ['没关系！', '¡No pasa nada!', { es: ['no importa'] }],
    ],
    dialogues: [
      {
        id: 'u1-hola', title: 'En clase', speakers: { A: '安娜', B: '李老师' },
        lines: [['A', '您好！', '¡Hola! (de usted)'], ['B', '你好！', '¡Hola!'], ['B', '你们好！', '¡Hola a todos!']],
        questions: [{ q: '¿Por qué Ana dice 您好 a la profesora?', options: ['Por respeto', 'Porque son muchos', 'Para despedirse'], answer: 0, why: '您 es el «usted» respetuoso.' }],
      },
      {
        id: 'u1-perdon', title: '¡Uy!', speakers: { A: '小明', B: '安娜' },
        lines: [['A', '对不起！', '¡Perdón!'], ['B', '没关系！', '¡No pasa nada!']],
        questions: [{ q: '¿Qué responde Ana cuando Xiao Ming le pide perdón?', options: ['没关系', '你好', '您好'], answer: 0, why: 'A 对不起 se responde 没关系.' }],
      },
    ],
  },
  {
    id: 2, book: 2, title: '谢谢你', es: 'Gracias y adiós',
    words: ['谢谢', '不客气', '不', '再见'],
    lessons: [['谢谢', '不客气'], ['不', '再见']],
    chars: ['不', '再'],
    grammar: [
      {
        id: 'gracias', lesson: 0, title: 'Dar las gracias: 谢谢 → 不客气',
        tip: 'Para dar las gracias: 谢谢 o 谢谢你 (a ti), 谢谢您 (a usted). Se responde 不客气: «de nada».',
        examples: [['谢谢你！', '¡Gracias!'], ['不客气！', '¡De nada!']],
        gaps: [
          ['谢谢你！——＿＿＿！', '不客气', ['不客气', '没关系', '再见'], '¡Gracias! —¡De nada!', 'A 谢谢 se responde 不客气.'],
          ['＿＿您！——不客气！', '谢谢', ['谢谢', '对不起', '再见'], '¡Gracias! —¡De nada!', '不客气 responde a 谢谢.'],
        ],
      },
      {
        id: 'bu', lesson: 1, title: '不: «no» y su cambio de tono',
        tip: '不 significa «no». Normalmente es bù (4.º tono), pero delante de otro 4.º tono cambia a bú: 不客气 bú kèqi. La app lo escribe ya cambiado.',
        examples: [['不客气！', '¡De nada!'], ['再见！', '¡Adiós!']],
        gaps: [
          ['＿客气！', '不', ['不', '好', '你'], '¡De nada!', '不客气 = «no hay de qué».'],
          ['谢谢你，＿＿！', '再见', ['再见', '没关系', '不客气'], 'Gracias, ¡adiós!', 'Para despedirse se dice 再见.'],
        ],
      },
    ],
    sentences: [
      ['谢谢你！', '¡Gracias!', { es: ['gracias a ti'] }],
      ['谢谢您！', '¡Gracias! (de usted)'],
      ['谢谢你们！', '¡Gracias a todos!', { es: ['gracias a vosotros'] }],
      ['不客气！', '¡De nada!', { es: ['no hay de qué'] }],
      ['再见！', '¡Adiós!', { es: ['hasta luego'] }],
    ],
    dialogues: [
      {
        id: 'u2-gracias', title: 'Al salir de clase', speakers: { A: '安娜', B: '小明' },
        lines: [['A', '谢谢你！', '¡Gracias!'], ['B', '不客气！', '¡De nada!'], ['A', '再见！', '¡Adiós!'], ['B', '再见！', '¡Adiós!']],
        questions: [
          { q: '¿Qué responde Xiao Ming cuando Ana le da las gracias?', options: ['不客气', '没关系', '对不起'], answer: 0, why: 'A 谢谢 se responde 不客气.' },
          { q: '¿Cómo termina la conversación?', options: ['Se despiden', 'Se piden perdón', 'Se presentan'], answer: 0, why: '再见 significa «adiós».' },
        ],
      },
    ],
  },
  {
    id: 3, book: 3, title: '你叫什么名字', es: '¿Cómo te llamas?',
    words: ['我', '叫', '什么', '名字', '是', '老师', '学生', '吗', '人', '中国'],
    lessons: [['我', '叫', '什么', '名字'], ['是', '老师', '学生', '吗'], ['人', '中国']],
    chars: ['我', '人', '中', '名'],
    gloss: ['安娜', '李', '西班牙'],
    grammar: [
      {
        id: 'shenme', lesson: 0, title: 'Preguntar con 什么',
        tip: 'En chino la palabra interrogativa va donde irá la respuesta, sin cambiar el orden: 你叫什么名字？ «¿Tú llamas qué nombre?» → 我叫安娜.',
        examples: [['你叫什么名字？', '¿Cómo te llamas?', { es: ['¿cuál es tu nombre?'] }], ['我叫安娜。', 'Me llamo Ana.']],
        gaps: [
          ['你叫＿＿名字？', '什么', ['什么', '我', '你'], '¿Cómo te llamas?', '什么 = «qué».'],
          ['我＿安娜。', '叫', ['叫', '什么', '你'], 'Me llamo Ana.', '叫 = llamarse.'],
        ],
      },
      {
        id: 'shi', lesson: 1, title: 'Ser: A 是 B',
        tip: '是 une dos nombres: 我是学生 «yo soy estudiante». Para negar se pone 不 delante: 我不是老师. Ojo: con adjetivos no se usa 是 (lo verás en la unidad 6).',
        examples: [['我是学生。', 'Soy estudiante.'], ['我不是老师。', 'No soy profesora.']],
        gaps: [
          ['我＿学生。', '是', ['是', '叫', '什么'], 'Soy estudiante.', '是 = ser, entre dos nombres.'],
          ['我不＿老师。', '是', ['是', '吗', '名字'], 'No soy profesor.', 'Negación: 不 + 是.'],
        ],
      },
      {
        id: 'ma', lesson: 1, title: 'Preguntas de sí o no con 吗',
        tip: 'Para preguntar «¿sí o no?» basta con añadir 吗 al final de una frase afirmativa: 你是老师 → 你是老师吗？ Se responde repitiendo el verbo: 是 / 不是.',
        examples: [['你是老师吗？', '¿Eres profesor?'], ['你是学生吗？', '¿Eres estudiante?']],
        gaps: [
          ['你是老师＿？', '吗', ['吗', '什么', '是'], '¿Eres profesora?', '吗 al final convierte la frase en pregunta.'],
          ['你是中国人＿？', '吗', ['吗', '叫', '我'], '¿Eres chino?', 'Pregunta de sí o no → 吗.'],
        ],
      },
    ],
    sentences: [
      ['你叫什么名字？', '¿Cómo te llamas?', { es: ['¿cuál es tu nombre?'] }],
      ['我叫安娜。', 'Me llamo Ana.'],
      ['我是学生。', 'Soy estudiante.', { es: ['yo soy estudiante'] }],
      ['你是老师吗？', '¿Eres profesor?', { es: ['¿eres profesora?'] }],
      ['我不是老师。', 'No soy profesor.', { es: ['no soy profesora', 'yo no soy profesor'] }],
      ['你是中国人吗？', '¿Eres chino?', { es: ['¿eres china?'] }],
      ['我不是中国人。', 'No soy chino.', { es: ['no soy china'] }],
      ['李老师是中国人。', 'La profesora Li es china.', { es: ['el profesor li es chino'] }],
    ],
    dialogues: [
      {
        id: 'u3-clase', title: 'El primer día', speakers: { A: '安娜', B: '李老师' },
        lines: [
          ['A', '老师好！', '¡Hola, profesora!'],
          ['B', '你好！你叫什么名字？', '¡Hola! ¿Cómo te llamas?'],
          ['A', '我叫安娜。', 'Me llamo Ana.'],
          ['B', '你是中国人吗？', '¿Eres china?'],
          ['A', '我不是中国人，我是西班牙人。', 'No soy china, soy española.'],
        ],
        questions: [
          { q: '¿Cómo se llama la alumna?', options: ['安娜', '李老师', '小明'], answer: 0, why: 'Ella dice 我叫安娜.' },
          { q: '¿Ana es china?', options: ['No, es española', 'Sí, es china', 'Es profesora'], answer: 0, why: '我不是中国人，我是西班牙人.' },
        ],
      },
    ],
  },
  {
    id: 4, book: 4, title: '她是我的汉语老师', es: '¿Quién es?',
    words: ['他', '她', '谁', '的', '汉语', '朋友', '同学', '哪', '国', '呢'],
    lessons: [['他', '她', '谁', '的'], ['汉语', '朋友', '同学'], ['哪', '国', '呢']],
    chars: ['他', '她', '的', '朋'],
    gloss: ['安娜', '李', '西班牙', '小明'],
    grammar: [
      {
        id: 'shei', lesson: 0, title: 'Preguntar «¿quién?» con 谁',
        tip: '谁 (shéi) = «¿quién?». Va donde irá la respuesta: 她是谁？ → 她是我的老师.',
        examples: [['他是谁？', '¿Quién es él?'], ['她是我的老师。', 'Ella es mi profesora.']],
        gaps: [
          ['她是＿？', '谁', ['谁', '什么', '吗'], '¿Quién es ella?', '谁 = quién.'],
          ['＿是我的同学。', '他', ['他', '谁', '吗'], 'Él es mi compañero de clase.', '他 = él (y 她 = ella; suenan igual: tā).'],
        ],
      },
      {
        id: 'de', lesson: 0, title: 'Posesión con 的',
        tip: '的 funciona como «de» al revés: el poseedor va primero. 我的老师 = «mi profesor», 安娜的名字 = «el nombre de Ana». Tras un pronombre (我, 你, 他…) y delante de familiares, amigos o instituciones se puede omitir: 我妈妈, 我朋友. Con un nombre propio se mantiene: 安娜的妈妈.',
        examples: [['她是我的汉语老师。', 'Es mi profesora de chino.'], ['他是我的朋友。', 'Es mi amigo.']],
        gaps: [
          ['他是我＿朋友。', '的', ['的', '吗', '是'], 'Es mi amigo.', 'Mi amigo = 我的朋友.'],
          ['你＿汉语老师是谁？', '的', ['的', '是', '叫'], '¿Quién es tu profesor de chino?', 'Tu profesor = 你的老师.'],
        ],
      },
      {
        id: 'na-ne', lesson: 2, title: '¿De qué país? 哪国人 y «¿y tú?» con 呢',
        tip: '哪 (nǎ) = «¿cuál?». 你是哪国人？ = «¿De qué país eres?». Para devolver la pregunta («¿y tú?») se dice 你呢？',
        examples: [['你是哪国人？', '¿De qué país eres?', { es: ['¿de dónde eres?'] }], ['我是西班牙人，你呢？', 'Soy española, ¿y tú?']],
        gaps: [
          ['你是＿国人？', '哪', ['哪', '谁', '什么'], '¿De qué país eres?', '哪国 = qué país.'],
          ['我是学生，你＿？', '呢', ['呢', '吗', '的'], 'Soy estudiante, ¿y tú?', '呢 devuelve la pregunta: «¿y tú?».'],
        ],
      },
    ],
    sentences: [
      ['他是谁？', '¿Quién es él?', { es: ['¿quién es?'] }],
      ['她是我的汉语老师。', 'Es mi profesora de chino.', { es: ['ella es mi profesora de chino'] }],
      ['他是我的朋友。', 'Es mi amigo.', { zh: ['他是我朋友。'], es: ['él es mi amigo'] }],
      ['她是我的同学。', 'Es mi compañera de clase.', { es: ['ella es mi compañera de clase'] }],
      ['你是哪国人？', '¿De qué país eres?', { es: ['¿de dónde eres?'] }],
      ['我是西班牙人，你呢？', 'Soy español, ¿y tú?', { es: ['soy española, ¿y tú?'] }],
      ['你的汉语老师是谁？', '¿Quién es tu profesor de chino?', { zh: ['谁是你的汉语老师？'], es: ['¿quién es tu profesora de chino?'] }],
      ['小明是中国人。', 'Xiao Ming es chino.'],
    ],
    dialogues: [
      {
        id: 'u4-quien', title: 'En la cafetería', speakers: { A: '安娜', B: '小明' },
        lines: [
          ['A', '小明，她是谁？', 'Xiao Ming, ¿quién es ella?'],
          ['B', '她是我的同学。', 'Es mi compañera de clase.'],
          ['A', '她是哪国人？', '¿De qué país es?'],
          ['B', '她是中国人。你的汉语老师是谁？', 'Es china. ¿Y quién es tu profesor de chino?'],
          ['A', '李老师。', 'La profesora Li.'],
        ],
        questions: [
          { q: '¿Quién es la chica?', options: ['Una compañera de clase de Xiao Ming', 'La profesora de Ana', 'La hermana de Ana'], answer: 0, why: '她是我的同学.' },
          { q: '¿Quién es la profesora de chino de Ana?', options: ['李老师', '小明', 'Una chica china'], answer: 0, why: 'Ana responde 李老师.' },
        ],
      },
    ],
  },
  {
    id: 5, book: 5, title: '她女儿今年二十岁', es: 'Familia y números',
    words: ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '零', '家', '有', '口', '几', '女儿', '岁', '了', '今年', '多', '大'],
    lessons: [['一', '二', '三', '四', '五'], ['六', '七', '八', '九', '十', '零'], ['家', '有', '口', '几', '女儿'], ['岁', '了', '今年', '多', '大']],
    chars: ['一', '二', '三', '十', '口', '大'],
    gloss: ['安娜', '李', '小明'],
    grammar: [
      {
        id: 'numeros', lesson: 1, title: 'Números del 11 al 99',
        tip: 'Los números se construyen como sumas y multiplicaciones: 十一 = 10 + 1 = 11; 二十 = 2 × 10 = 20; 二十五 = 25; 九十九 = 99. 零 (líng) es el cero.',
        examples: [['十一', 'once'], ['二十', 'veinte'], ['三十八', 'treinta y ocho']],
        gaps: [
          ['二＿ = 20', '十', ['十', '二', '一'], 'veinte', '20 = 二 × 十.'],
          ['＿十五 = 45', '四', ['四', '五', '十'], 'cuarenta y cinco', '45 = 四十 + 五.'],
        ],
      },
      {
        id: 'you-ji', lesson: 2, title: 'Tener: 有, y «¿cuántos?» con 几',
        tip: '有 = tener. Su negación es 没有 (no 不有). 几 pregunta por cantidades que se esperan pequeñas (normalmente menos de 10), y también en fechas y horas (几月, 几号, 几点): 你家有几口人？ = «¿Cuántos sois en tu familia?». 口 es el clasificador para contar miembros de la familia.',
        examples: [['你家有几口人？', '¿Cuántos sois en tu familia?', { es: ['¿cuántas personas hay en tu familia?'] }], ['我家有四口人。', 'En mi familia somos cuatro.']],
        gaps: [
          ['你家＿几口人？', '有', ['有', '是', '叫'], '¿Cuántos sois en tu familia?', '有 = tener.'],
          ['你家有＿口人？', '几', ['几', '什么', '谁'], '¿Cuántos sois en tu familia?', '几 = ¿cuántos? (cantidad pequeña).'],
        ],
      },
      {
        id: 'edad', lesson: 3, title: 'La edad: 多大 / 几岁 + 了',
        tip: 'Para preguntar la edad a un adulto: 你今年多大了？ A un niño: 你几岁了？ La respuesta es número + 岁, sin verbo: 我二十岁. El 了 final indica que algo ha llegado a ser así («ya tiene…»).',
        examples: [['你今年多大了？', '¿Cuántos años tienes?'], ['她女儿五岁了。', 'Su hija ya tiene cinco años.']],
        gaps: [
          ['她今年二十岁＿。', '了', ['了', '吗', '的'], 'Este año ya tiene veinte años.', '了 al final: cambio de situación.'],
          ['你今年＿大了？', '多', ['多', '几', '什么'], '¿Cuántos años tienes?', 'Edad de un adulto: 多大.'],
        ],
      },
    ],
    sentences: [
      ['我家有四口人。', 'En mi familia somos cuatro.', { es: ['somos cuatro en mi familia'] }],
      ['你家有几口人？', '¿Cuántos sois en tu familia?', { es: ['¿cuántas personas hay en tu familia?'] }],
      ['你有女儿吗？', '¿Tienes una hija?', { es: ['¿tienes hija?', '¿tienes hijas?'] }],
      ['她女儿今年五岁了。', 'Su hija ya tiene cinco años.', { zh: ['她的女儿今年五岁了。'], es: ['su hija tiene cinco años'] }],
      ['你今年多大了？', '¿Cuántos años tienes?'],
      ['我今年二十八岁。', 'Tengo veintiocho años.', { es: ['este año tengo veintiocho años'] }],
      ['你女儿几岁了？', '¿Cuántos años tiene tu hija?'],
      ['李老师家有三口人。', 'En la familia de la profesora Li son tres.'],
    ],
    dialogues: [
      {
        id: 'u5-familia', title: 'Fotos de familia', speakers: { A: '李老师', B: '安娜' },
        lines: [
          ['A', '安娜，你家有几口人？', 'Ana, ¿cuántos sois en tu familia?'],
          ['B', '我家有三口人。', 'Somos tres.'],
          ['A', '你今年多大了？', '¿Cuántos años tienes?'],
          ['B', '我今年二十五岁。老师，您有女儿吗？', 'Tengo veinticinco años. Profesora, ¿tiene usted hija?'],
          ['A', '有，她今年十岁了。', 'Sí, ya tiene diez años.'],
        ],
        questions: [
          { q: '¿Cuántos son en la familia de Ana?', options: ['三', '四', '五'], answer: 0, why: '我家有三口人.' },
          { q: '¿Cuántos años tiene la hija de la profesora?', options: ['十岁', '二十五岁', '五岁'], answer: 0, why: '她今年十岁了.' },
        ],
      },
    ],
  },
  {
    id: 6, book: 6, title: '我会说汉语', es: 'Sé hablar chino',
    words: ['会', '说', '写', '读', '字', '汉字', '怎么', '妈妈', '菜', '做', '很', '好吃'],
    lessons: [['会', '说', '写', '读'], ['字', '汉字', '怎么'], ['妈妈', '菜', '做', '很', '好吃']],
    chars: ['字', '会', '写', '很'],
    gloss: ['安娜', '李', '小明', '西班牙'],
    grammar: [
      {
        id: 'hui', lesson: 0, title: 'Saber hacer algo: 会 + verbo',
        tip: '会 + verbo = saber hacer algo que se ha aprendido: 我会说汉语 «sé hablar chino». Negación: 不会.',
        examples: [['我会说汉语。', 'Sé hablar chino.'], ['我不会写汉字。', 'No sé escribir caracteres.']],
        gaps: [
          ['我＿说汉语。', '会', ['会', '是', '有'], 'Sé hablar chino.', '会 + verbo = saber hacer.'],
          ['你会＿汉字吗？', '写', ['写', '是', '有'], '¿Sabes escribir caracteres chinos?', 'Los caracteres se escriben: 写.'],
        ],
      },
      {
        id: 'zenme', lesson: 1, title: '¿Cómo…? 怎么 + verbo',
        tip: '怎么 delante de un verbo pregunta la manera de hacer algo: 怎么写？ «¿cómo se escribe?», 怎么读？ «¿cómo se lee?».',
        examples: [['你的名字怎么写？', '¿Cómo se escribe tu nombre?'], ['你的名字怎么读？', '¿Cómo se lee tu nombre?']],
        gaps: [
          ['你的名字＿＿写？', '怎么', ['怎么', '什么', '谁'], '¿Cómo se escribe tu nombre?', '怎么 + verbo = cómo hacer.'],
          ['你的名字怎么＿？', '读', ['读', '是', '有'], '¿Cómo se lee tu nombre?', 'Leer en voz alta: 读.'],
        ],
      },
      {
        id: 'hen', lesson: 2, title: 'Adjetivos: 很 + adjetivo, sin 是',
        tip: 'Con adjetivos NO se usa 是. Se pone 很 delante: 中国菜很好吃 «la comida china está muy rica». A menudo 很 solo «une» y apenas significa «muy».',
        examples: [['中国菜很好吃。', 'La comida china está muy rica.'], ['我很好。', 'Estoy bien.']],
        gaps: [
          ['中国菜＿好吃。', '很', ['很', '是', '的'], 'La comida china está muy rica.', 'Adjetivo → 很, no 是.'],
          ['我妈妈做的菜很＿＿。', '好吃', ['好吃', '汉字', '老师'], 'La comida que hace mi madre está muy rica.', '好吃 = rico (de sabor).'],
        ],
      },
    ],
    sentences: [
      ['我会说汉语。', 'Sé hablar chino.', { es: ['yo sé hablar chino'] }],
      ['你会写汉字吗？', '¿Sabes escribir caracteres chinos?'],
      ['我不会写汉字。', 'No sé escribir caracteres chinos.'],
      ['你的名字怎么写？', '¿Cómo se escribe tu nombre?'],
      ['你的名字怎么读？', '¿Cómo se lee tu nombre?'],
      ['我妈妈会做中国菜。', 'Mi madre sabe hacer comida china.', { es: ['mi madre sabe cocinar comida china'] }],
      ['中国菜很好吃。', 'La comida china está muy rica.'],
      ['安娜会说汉语吗？', '¿Ana sabe hablar chino?'],
    ],
    dialogues: [
      {
        id: 'u6-hablar', title: '¿Sabes cocinar?', speakers: { A: '小明', B: '安娜' },
        lines: [
          ['A', '安娜，你会说汉语吗？', 'Ana, ¿sabes hablar chino?'],
          ['B', '我会说汉语，不会写汉字。', 'Sé hablar chino, pero no sé escribir caracteres.'],
          ['A', '你会做中国菜吗？', '¿Sabes hacer comida china?'],
          ['B', '我不会。我妈妈会做，她做的菜很好吃。', 'Yo no. Mi madre sí, y lo que cocina está muy rico.'],
        ],
        questions: [
          { q: '¿Qué sabe hacer Ana?', options: ['Hablar chino', 'Escribir caracteres', 'Hacer comida china'], answer: 0, why: '我会说汉语，不会写汉字.' },
          { q: '¿Quién sabe hacer comida china?', options: ['La madre de Ana', 'Ana', 'Xiao Ming'], answer: 0, why: '我妈妈会做.' },
        ],
      },
    ],
  },
  {
    id: 7, book: 7, title: '今天几号', es: 'Fechas',
    words: ['今天', '明天', '昨天', '号', '月', '日', '星期', '去', '学校', '看', '书', '请', '问', '请问'],
    lessons: [['今天', '明天', '昨天', '号'], ['月', '日', '星期'], ['去', '学校', '看', '书'], ['请', '问', '请问']],
    chars: ['月', '日', '天', '书'],
    gloss: ['安娜', '李', '小明'],
    grammar: [
      {
        id: 'fecha', lesson: 1, title: 'La fecha: de lo grande a lo pequeño',
        tip: 'La fecha va de mayor a menor: mes + día (+ día de la semana). 九月一号 = 1 de septiembre (月 = mes, 号 o 日 = día). Los días de la semana son 星期 + número: 星期一 = lunes … 星期六 = sábado; el domingo es 星期天 o 星期日 (nunca 星期七). Para preguntar: 几月几号？ 星期几？',
        examples: [['今天几月几号？', '¿Qué fecha es hoy?', { es: ['¿qué día es hoy?', '¿a qué día estamos?'] }], ['今天九月一号，星期三。', 'Hoy es miércoles, uno de septiembre.']],
        gaps: [
          ['今天＿月几号？', '几', ['几', '什么', '多'], '¿Qué fecha es hoy?', 'Mes desconocido → 几月.'],
          ['明天星期＿？', '几', ['几', '谁', '哪'], '¿Qué día de la semana es mañana?', '星期几 = qué día de la semana.'],
        ],
      },
      {
        id: 'qu', lesson: 2, title: 'Ir a un sitio: 去 + lugar (+ verbo)',
        tip: '去 + lugar = ir a un sitio, sin preposición: 我去学校 «voy a la escuela». Se puede añadir para qué: 我去学校看书 «voy a la escuela a leer».',
        examples: [['我明天去学校。', 'Mañana voy a la escuela.'], ['我去学校看书。', 'Voy a la escuela a leer.']],
        gaps: [
          ['我明天＿学校。', '去', ['去', '是', '有'], 'Mañana voy a la escuela.', '去 + lugar = ir a.'],
          ['我去学校＿书。', '看', ['看', '写', '说'], 'Voy a la escuela a leer.', 'Leer un libro: 看书.'],
        ],
      },
      {
        id: 'qingwen', lesson: 3, title: 'Preguntar con educación: 请问',
        tip: '请问 = «perdone, ¿podría preguntarle…?». Se pone al principio de una pregunta a alguien que no conoces bien.',
        examples: [['请问，您是李老师吗？', 'Perdone, ¿es usted la profesora Li?']],
        gaps: [['＿＿，今天几号？', '请问', ['请问', '谢谢', '没关系'], 'Perdone, ¿a qué día estamos?', '请问 abre una pregunta educada.']],
      },
    ],
    sentences: [
      ['今天几月几号？', '¿Qué fecha es hoy?', { es: ['¿qué día es hoy?', '¿a qué día estamos?'] }],
      ['今天九月一号，星期三。', 'Hoy es miércoles, uno de septiembre.'],
      ['明天星期几？', '¿Qué día de la semana es mañana?', { es: ['¿qué día es mañana?'] }],
      ['昨天星期六。', 'Ayer fue sábado.'],
      ['我明天去学校。', 'Mañana voy a la escuela.', { zh: ['明天我去学校。'], es: ['mañana voy al colegio'] }],
      ['我去学校看书。', 'Voy a la escuela a leer.', { es: ['voy al colegio a leer'] }],
      ['请问，您是李老师吗？', 'Perdone, ¿es usted la profesora Li?'],
      ['你明天去学校吗？', '¿Vas mañana a la escuela?', { zh: ['明天你去学校吗？'], es: ['¿mañana vas a la escuela?', '¿vas mañana al colegio?'] }],
    ],
    dialogues: [
      {
        id: 'u7-fecha', title: '¿Qué día es?', speakers: { A: '安娜', B: '小明' },
        lines: [
          ['A', '小明，今天几号？', 'Xiao Ming, ¿a qué día estamos?'],
          ['B', '今天十二月二十四号。', 'Hoy es 24 de diciembre.'],
          ['A', '明天星期几？', '¿Y mañana qué día de la semana es?'],
          ['B', '明天星期五。', 'Mañana es viernes.'],
          ['A', '你明天去学校吗？', '¿Vas mañana a la escuela?'],
          ['B', '不去。我明天去看书。', 'No. Mañana voy a leer.'],
        ],
        questions: [
          { q: '¿Qué fecha es hoy?', options: ['24 de diciembre', '25 de diciembre', '14 de diciembre'], answer: 0, why: '十二月二十四号.' },
          { q: '¿Va Xiao Ming a la escuela mañana?', options: ['No', 'Sí', 'No lo sabe'], answer: 0, why: '不去 = no voy.' },
        ],
      },
    ],
  },
  {
    id: 8, book: 8, title: '我想喝茶', es: 'Comer y comprar',
    words: ['想', '喝', '茶', '吃', '米饭', '这', '那', '个', '杯子', '下午', '商店', '买', '饭馆', '多少', '钱', '块'],
    lessons: [['想', '喝', '茶', '吃', '米饭'], ['这', '那', '个', '杯子'], ['下午', '商店', '买', '饭馆'], ['多少', '钱', '块']],
    chars: ['个', '吃', '买', '茶'],
    gloss: ['安娜', '李', '小明'],
    grammar: [
      {
        id: 'xiang', lesson: 0, title: 'Querer hacer algo: 想 + verbo',
        tip: '想 + verbo = querer hacer algo, tener ganas: 我想喝茶 «quiero tomar té». Para preguntar: 你想吃什么？',
        examples: [['我想喝茶。', 'Quiero tomar té.'], ['你想吃什么？', '¿Qué quieres comer?']],
        gaps: [
          ['我＿喝茶。', '想', ['想', '会', '是'], 'Quiero tomar té.', '想 + verbo = querer hacer.'],
          ['你想＿什么？', '吃', ['吃', '是', '叫'], '¿Qué quieres comer?', 'Comer = 吃.'],
        ],
      },
      {
        id: 'ge', lesson: 1, title: 'Este, ese: 这 / 那 + 个 + nombre',
        tip: 'En chino, entre un número (o 这 «este», 那 «ese») y el nombre va un clasificador. El más común es 个: 这个杯子 «este vaso», 三个人 «tres personas».',
        examples: [['这个杯子', 'este vaso'], ['那个人是谁？', '¿Quién es esa persona?']],
        gaps: [
          ['这＿杯子很好。', '个', ['个', '的', '是'], 'Este vaso es bueno.', '这 + clasificador 个 + nombre.'],
          ['＿个人是谁？', '那', ['那', '什么', '几'], '¿Quién es esa persona?', '那 = ese, aquel.'],
        ],
      },
      {
        id: 'precio', lesson: 3, title: '¿Cuánto cuesta? 多少钱 y 块',
        tip: 'Para preguntar el precio: 多少钱？ 多少 pregunta por cantidades de cualquier tamaño (几 solo para pequeñas). Al hablar, el yuan se dice 块: 二十块 = 20 yuanes.',
        examples: [['这个杯子多少钱？', '¿Cuánto cuesta este vaso?'], ['二十八块。', 'Veintiocho yuanes.']],
        gaps: [
          ['这个杯子＿＿钱？', '多少', ['多少', '几', '什么'], '¿Cuánto cuesta este vaso?', 'Precio: 多少钱.'],
          ['那个杯子十五＿。', '块', ['块', '个', '岁'], 'Aquel vaso cuesta quince yuanes.', '块 = yuan (al hablar).'],
        ],
      },
    ],
    sentences: [
      ['我想喝茶。', 'Quiero tomar té.', { es: ['quiero tomar un té', 'quiero beber té'] }],
      ['你想吃什么？', '¿Qué quieres comer?'],
      ['我想吃米饭。', 'Quiero comer arroz.'],
      ['这个杯子多少钱？', '¿Cuánto cuesta este vaso?'],
      ['那个人是谁？', '¿Quién es esa persona?', { es: ['¿quién es aquella persona?'] }],
      ['下午我去商店买杯子。', 'Por la tarde voy a la tienda a comprar un vaso.', { zh: ['我下午去商店买杯子。'] }],
      ['你想去饭馆吗？', '¿Quieres ir a un restaurante?'],
      ['我买那个。', 'Me llevo ese.', { es: ['compro ese', 'me compro ese', 'me llevo aquel'] }],
    ],
    dialogues: [
      {
        id: 'u8-tienda', title: 'En la tienda', speakers: { A: '安娜', B: 'Dependienta' },
        lines: [
          ['B', '你好！你想买什么？', '¡Hola! ¿Qué quieres comprar?'],
          ['A', '我想买杯子。这个杯子多少钱？', 'Quiero comprar un vaso. ¿Cuánto cuesta este?'],
          ['B', '二十八块。', 'Veintiocho yuanes.'],
          ['A', '那个呢？', '¿Y aquel?'],
          ['B', '那个十五块。', 'Aquel, quince.'],
          ['A', '我买那个。', 'Me llevo ese.'],
        ],
        questions: [
          { q: '¿Qué quiere comprar Ana?', options: ['Un vaso', 'Té', 'Arroz'], answer: 0, why: '我想买杯子.' },
          { q: '¿Cuánto cuesta el vaso que compra?', options: ['15 yuanes', '28 yuanes', '20 yuanes'], answer: 0, why: '那个十五块 → 我买那个.' },
        ],
      },
    ],
  },
  {
    id: 9, book: 9, title: '你儿子在哪儿工作', es: '¿Dónde está?',
    words: ['在', '哪儿', '那儿', '小', '猫', '狗', '椅子', '下', '爸爸', '儿子', '工作', '医院', '医生'],
    lessons: [['在', '哪儿', '那儿'], ['小', '猫', '狗', '椅子', '下'], ['爸爸', '儿子', '工作', '医院', '医生']],
    chars: ['小', '在', '下', '工'],
    gloss: ['安娜', '李', '小明'],
    grammar: [
      {
        id: 'zai', lesson: 0, title: 'Estar en un sitio: 在 + lugar',
        tip: '在 + lugar = estar en un sitio: 我在学校 «estoy en la escuela». Para preguntar dónde: 你在哪儿？',
        examples: [['你在哪儿？', '¿Dónde estás?'], ['我的猫在那儿。', 'Mi gato está allí.']],
        gaps: [
          ['你＿哪儿？', '在', ['在', '是', '有'], '¿Dónde estás?', 'Estar en un lugar: 在.'],
          ['我妈妈在＿＿？', '哪儿', ['哪儿', '谁', '几'], '¿Dónde está mi madre?', '哪儿 = dónde.'],
        ],
      },
      {
        id: 'xia', lesson: 1, title: 'Encima y debajo: cosa + 在 + lugar + 下',
        tip: 'Para decir dónde está algo respecto a otra cosa, la palabra de posición va DETRÁS: 椅子下 = «debajo de la silla». 小狗在椅子下 «el perrito está debajo de la silla». Al hablar se oye mucho 椅子下面, que significa lo mismo.',
        examples: [['小狗在椅子下。', 'El perrito está debajo de la silla.']],
        gaps: [['小猫在椅子＿。', '下', ['下', '在', '哪儿'], 'El gatito está debajo de la silla.', 'La posición va detrás: 椅子下.']],
      },
      {
        id: 'zai-verbo', lesson: 2, title: 'Hacer algo en un sitio: 在 + lugar + verbo',
        tip: 'El lugar donde se hace algo va ANTES del verbo: 他在医院工作 «trabaja en un hospital» (literalmente «él en hospital trabaja»).',
        examples: [['他在医院工作。', 'Trabaja en un hospital.'], ['你儿子在哪儿工作？', '¿Dónde trabaja tu hijo?']],
        gaps: [
          ['我爸爸＿医院工作。', '在', ['在', '是', '有'], 'Mi padre trabaja en un hospital.', 'Lugar antes del verbo: 在 + lugar + verbo.'],
          ['你儿子在哪儿＿＿？', '工作', ['工作', '医生', '医院'], '¿Dónde trabaja tu hijo?', '工作 = trabajar.'],
        ],
      },
    ],
    sentences: [
      ['你在哪儿？', '¿Dónde estás?'],
      ['我的猫在那儿。', 'Mi gato está allí.', { es: ['mi gato está ahí'] }],
      ['小狗在椅子下。', 'El perrito está debajo de la silla.'],
      ['你儿子在哪儿工作？', '¿Dónde trabaja tu hijo?'],
      ['他在医院工作。', 'Trabaja en un hospital.', { es: ['él trabaja en un hospital', 'trabaja en el hospital'] }],
      ['我爸爸是医生。', 'Mi padre es médico.'],
      ['你家有猫吗？', '¿Tenéis gato en casa?', { es: ['¿hay gato en tu casa?', '¿tienes gato?'] }],
    ],
    dialogues: [
      {
        id: 'u9-donde', title: 'La familia de Xiao Ming', speakers: { A: '安娜', B: '小明' },
        lines: [
          ['A', '小明，你爸爸做什么工作？', 'Xiao Ming, ¿a qué se dedica tu padre?'],
          ['B', '他是医生。', 'Es médico.'],
          ['A', '他在哪儿工作？', '¿Dónde trabaja?'],
          ['B', '他在医院工作。', 'Trabaja en un hospital.'],
          ['A', '你家有狗吗？', '¿Tenéis perro?'],
          ['B', '有。你看，小狗在椅子下！', 'Sí. ¡Mira, el perrito está debajo de la silla!'],
        ],
        questions: [
          { q: '¿Dónde trabaja el padre de Xiao Ming?', options: ['En un hospital', 'En una escuela', 'En una tienda'], answer: 0, why: '他在医院工作.' },
          { q: '¿Dónde está el perrito?', options: ['Debajo de la silla', 'En el hospital', 'Encima de la mesa'], answer: 0, why: '小狗在椅子下.' },
        ],
      },
    ],
  },
  {
    id: 10, book: 10, title: '我能坐这儿吗', es: '¿Puedo sentarme aquí?',
    words: ['这儿', '坐', '能', '请坐', '桌子', '上', '电脑', '本', '里', '前面', '后面', '和', '没有', '没'],
    lessons: [['这儿', '坐', '能', '请坐'], ['桌子', '上', '电脑', '本', '里'], ['前面', '后面', '和', '没有', '没']],
    chars: ['上', '本', '坐', '里'],
    gloss: ['安娜', '李', '小明'],
    grammar: [
      {
        id: 'neng', lesson: 0, title: 'Pedir permiso: 能…吗？',
        tip: '能 + verbo = poder (estar permitido, ser posible). Para pedir permiso: 我能坐这儿吗？ «¿Puedo sentarme aquí?».',
        examples: [['我能坐这儿吗？', '¿Puedo sentarme aquí?'], ['请坐！', '¡Siéntate, por favor!']],
        gaps: [
          ['我＿坐这儿吗？', '能', ['能', '在', '去'], '¿Puedo sentarme aquí?', '能 = poder (permiso).'],
          ['我能坐＿＿吗？', '这儿', ['这儿', '哪儿', '什么'], '¿Puedo sentarme aquí?', '这儿 = aquí.'],
        ],
      },
      {
        id: 'you-lugar', lesson: 1, title: 'Hay algo en un sitio: lugar + 有 + cosa',
        tip: 'Para decir «hay»: lugar + 有 + cosa. 桌子上有一本书 «encima de la mesa hay un libro». Compara: si ya sabes qué cosa es, usa 在: 书在桌子上 «el libro está encima de la mesa».',
        examples: [['桌子上有一本书。', 'Encima de la mesa hay un libro.'], ['书在桌子上。', 'El libro está encima de la mesa.']],
        gaps: [
          ['桌子上＿一个电脑。', '有', ['有', '去', '在'], 'Encima de la mesa hay un ordenador.', 'Lugar + 有 + cosa = hay.'],
          ['书＿桌子上。', '在', ['在', '有', '是'], 'El libro está encima de la mesa.', 'Cosa conocida + 在 + lugar.'],
        ],
      },
      {
        id: 'meiyou', lesson: 2, title: 'No hay / no tener: 没有; y 和 «y»',
        tip: 'La negación de 有 es siempre 没有 (nunca 不有): 我没有电脑. 和 une nombres («y»): 电脑和书. ¡Ojo! 和 no une frases.',
        examples: [['我没有电脑。', 'No tengo ordenador.'], ['桌子上有电脑和书。', 'Encima de la mesa hay un ordenador y libros.']],
        gaps: [
          ['我＿＿电脑。', '没有', ['没有', '不是', '不'], 'No tengo ordenador.', 'Negación de 有: 没有.'],
          ['桌子上有电脑＿书。', '和', ['和', '的', '在'], 'Encima de la mesa hay un ordenador y libros.', '和 une dos nombres.'],
        ],
      },
    ],
    sentences: [
      ['我能坐这儿吗？', '¿Puedo sentarme aquí?'],
      ['桌子上有一本书。', 'Encima de la mesa hay un libro.', { es: ['hay un libro encima de la mesa'] }],
      ['书在桌子上。', 'El libro está encima de la mesa.'],
      ['杯子里有茶。', 'En el vaso hay té.', { es: ['hay té en el vaso'] }],
      ['我没有电脑。', 'No tengo ordenador.'],
      ['学校前面有一个商店。', 'Delante de la escuela hay una tienda.', { es: ['hay una tienda delante de la escuela'] }],
      ['桌子上有电脑和书。', 'Encima de la mesa hay un ordenador y libros.', { zh: ['桌子上有书和电脑。'] }],
      ['你的书在椅子后面。', 'Tu libro está detrás de la silla.'],
    ],
    dialogues: [
      {
        id: 'u10-sitio', title: 'En la biblioteca', speakers: { A: '安娜', B: '李老师' },
        lines: [
          ['A', '老师，我能坐这儿吗？', 'Profesora, ¿puedo sentarme aquí?'],
          ['B', '能，请坐。', 'Sí, siéntate, por favor.'],
          ['A', '谢谢！我的书呢？', '¡Gracias! ¿Y mi libro?'],
          ['B', '你的书在桌子上。', 'Tu libro está encima de la mesa.'],
          ['A', '桌子上没有书。', 'En la mesa no hay ningún libro.'],
          ['B', '你看，在椅子后面。', 'Mira, está detrás de la silla.'],
        ],
        questions: [
          { q: '¿Puede sentarse Ana?', options: ['Sí', 'No', 'No lo dice'], answer: 0, why: '能，请坐.' },
          { q: '¿Dónde está el libro al final?', options: ['Detrás de la silla', 'Encima de la mesa', 'En la tienda'], answer: 0, why: '在椅子后面.' },
        ],
      },
    ],
  },
  {
    id: 11, book: 11, title: '现在几点', es: 'La hora',
    words: ['现在', '点', '分', '前', '中午', '吃饭', '时候', '回', '回家', '我们', '电影', '住', '北京'],
    lessons: [['现在', '点', '分', '前'], ['中午', '吃饭', '时候', '回', '回家', '我们'], ['电影', '住', '北京']],
    chars: ['点', '分', '回', '前'],
    gloss: ['安娜', '李', '小明'],
    grammar: [
      {
        id: 'hora', lesson: 0, title: 'La hora: X 点 Y 分',
        tip: 'La hora se dice número + 点 (hora) + número + 分 (minutos): 十点十分 = las diez y diez. Para preguntar: 现在几点？',
        examples: [['现在几点？', '¿Qué hora es?'], ['现在十点十分。', 'Son las diez y diez.']],
        gaps: [
          ['现在八＿二十分。', '点', ['点', '号', '岁'], 'Son las ocho y veinte.', 'Hora = 点.'],
          ['现在几＿？', '点', ['点', '月', '口'], '¿Qué hora es?', '几点 = qué hora.'],
        ],
      },
      {
        id: 'cuando', lesson: 1, title: 'Cuándo: el tiempo va antes del verbo',
        tip: 'Las expresiones de tiempo van ANTES del verbo, delante o detrás del sujeto: 我中午十二点吃饭 o 中午十二点我吃饭. Para preguntar «¿cuándo?»: 什么时候.',
        examples: [['我们中午十二点吃饭。', 'Comemos a las doce del mediodía.'], ['你什么时候回家？', '¿Cuándo vuelves a casa?']],
        gaps: [
          ['你什么＿＿回家？', '时候', ['时候', '点', '号'], '¿Cuándo vuelves a casa?', '什么时候 = cuándo.'],
          ['我们中午十二点＿＿。', '吃饭', ['吃饭', '电影', '北京'], 'Comemos a las doce.', '吃饭 = comer.'],
        ],
      },
    ],
    sentences: [
      ['现在几点？', '¿Qué hora es?'],
      ['现在十点十分。', 'Son las diez y diez.'],
      ['我们中午十二点吃饭。', 'Comemos a las doce del mediodía.', { zh: ['中午十二点我们吃饭。'], es: ['comemos a las doce'] }],
      ['你什么时候回家？', '¿Cuándo vuelves a casa?'],
      ['我下午五点回家。', 'Vuelvo a casa a las cinco de la tarde.', { zh: ['下午五点我回家。'] }],
      ['我们明天去看电影。', 'Mañana vamos a ver una película.', { zh: ['明天我们去看电影。'], es: ['mañana vamos al cine'] }],
      ['你住在哪儿？', '¿Dónde vives?'],
      ['我住在北京。', 'Vivo en Pekín.'],
    ],
    dialogues: [
      {
        id: 'u11-hora', title: 'Planes para hoy', speakers: { A: '安娜', B: '小明' },
        lines: [
          ['A', '现在几点？', '¿Qué hora es?'],
          ['B', '现在十一点四十分。', 'Son las once y cuarenta.'],
          ['A', '我们什么时候吃饭？', '¿Cuándo comemos?'],
          ['B', '十二点。下午三点我们去看电影。', 'A las doce. A las tres de la tarde vamos al cine.'],
          ['A', '好！看电影前，我想回家。', '¡Vale! Antes del cine quiero pasar por casa.'],
        ],
        questions: [
          { q: '¿Qué hora es?', options: ['11:40', '12:00', '3:00'], answer: 0, why: '十一点四十分.' },
          { q: '¿Cuándo van al cine?', options: ['A las tres de la tarde', 'A las doce', 'Mañana'], answer: 0, why: '下午三点我们去看电影.' },
        ],
      },
    ],
  },
  {
    id: 12, book: 12, title: '明天天气怎么样', es: 'El tiempo',
    words: ['天气', '怎么样', '冷', '热', '太', '下雨', '雨', '来', '身体', '小姐', '爱', '水', '水果', '些', '这些', '那些'],
    lessons: [['天气', '怎么样', '冷', '热', '太'], ['下雨', '雨', '来', '身体'], ['小姐', '爱', '水', '水果', '些', '这些', '那些']],
    chars: ['水', '天', '来', '太'],
    gloss: ['安娜', '李', '小明', '西班牙'],
    grammar: [
      {
        id: 'tai', lesson: 0, title: 'Demasiado: 太…了',
        tip: '太 + adjetivo + 了 = «demasiado…» o «¡qué…!»: 太热了！ «¡qué calor!». Para preguntar cómo está algo: …怎么样？',
        examples: [['今天太热了！', '¡Hoy hace demasiado calor!'], ['今天天气怎么样？', '¿Qué tiempo hace hoy?']],
        gaps: [
          ['今天＿热了！', '太', ['太', '很', '多'], '¡Hoy hace demasiado calor!', '太…了 = demasiado.'],
          ['明天天气＿＿＿？', '怎么样', ['怎么样', '什么', '几'], '¿Qué tiempo hará mañana?', '怎么样 = ¿qué tal?'],
        ],
      },
      {
        id: 'hui-futuro', lesson: 1, title: 'Lo que probablemente pasará: 会',
        tip: 'Además de «saber hacer», 会 indica que algo probablemente pasará: 明天会下雨 «mañana lloverá».',
        examples: [['明天会下雨吗？', '¿Lloverá mañana?']],
        gaps: [['明天＿下雨吗？', '会', ['会', '是', '有'], '¿Lloverá mañana?', '会 = probablemente pasará.']],
      },
      {
        id: 'zhexie', lesson: 2, title: 'Plural de «este/ese»: 这些 / 那些',
        tip: '些 indica varios: 这些 «estos», 那些 «esos». Con 些 no hace falta el clasificador 个: 这些水果.',
        examples: [['这些水果很好吃。', 'Estas frutas están muy ricas.']],
        gaps: [['＿＿水果很好吃。', '这些', ['这些', '什么', '哪'], 'Estas frutas están muy ricas.', '这些 = estos (varios).']],
      },
    ],
    sentences: [
      ['今天天气怎么样？', '¿Qué tiempo hace hoy?'],
      ['今天太热了！', '¡Hoy hace demasiado calor!', { es: ['¡hoy hace mucho calor!', '¡qué calor hace hoy!'] }],
      ['北京今天很冷。', 'Hoy hace mucho frío en Pekín.', { zh: ['今天北京很冷。'], es: ['hoy hace frío en pekín'] }],
      ['明天会下雨吗？', '¿Lloverá mañana?'],
      ['你身体怎么样？', '¿Qué tal estás de salud?'],
      ['我爱喝水。', 'Me encanta beber agua.'],
      ['这些水果很好吃。', 'Estas frutas están muy ricas.', { es: ['esta fruta está muy rica'] }],
      ['你明天来我家吗？', '¿Vienes mañana a mi casa?', { zh: ['明天你来我家吗？'] }],
    ],
    dialogues: [
      {
        id: 'u12-tiempo', title: 'Una llamada a Pekín', speakers: { A: '安娜', B: '小明' },
        lines: [
          ['A', '北京天气怎么样？', '¿Qué tiempo hace en Pekín?'],
          ['B', '太冷了！西班牙呢？', '¡Muchísimo frío! ¿Y en España?'],
          ['A', '今天很热。', 'Hoy hace mucho calor.'],
          ['B', '北京明天会下雨。', 'Mañana lloverá en Pekín.'],
          ['A', '你身体怎么样？', '¿Qué tal estás de salud?'],
          ['B', '很好，谢谢。', 'Muy bien, gracias.'],
        ],
        questions: [
          { q: '¿Qué tiempo hace en Pekín?', options: ['Mucho frío', 'Mucho calor', 'Llueve'], answer: 0, why: '太冷了.' },
          { q: '¿Qué pasará mañana en Pekín?', options: ['Lloverá', 'Hará calor', 'Nada'], answer: 0, why: '明天会下雨.' },
        ],
      },
    ],
  },
  {
    id: 13, book: 13, title: '他在学做中国菜呢', es: '¿Qué estás haciendo?',
    words: ['喂', '打电话', '给', '电视', '学习', '学', '上午', '睡觉', '喜欢', '也', '吧', '说话'],
    lessons: [['喂', '打电话', '给', '电视'], ['学习', '学', '上午', '睡觉'], ['喜欢', '也', '吧', '说话']],
    chars: ['也', '学', '电', '午'],
    gloss: ['安娜', '李', '小明'],
    grammar: [
      {
        id: 'zai-ne', lesson: 0, title: 'Estar haciendo algo: 在 + verbo (+ 呢)',
        tip: '在 delante de un verbo indica que la acción está en curso: 我在看电视 «estoy viendo la tele». A menudo se añade 呢 al final: 我在看电视呢.',
        examples: [['我在看电视呢。', 'Estoy viendo la tele.'], ['你在做什么呢？', '¿Qué estás haciendo?']],
        gaps: [
          ['我＿看电视呢。', '在', ['在', '是', '有'], 'Estoy viendo la tele.', '在 + verbo = estar haciendo.'],
          ['你在做什么＿？', '呢', ['呢', '吗', '的'], '¿Qué estás haciendo?', '呢 acompaña a la acción en curso.'],
        ],
      },
      {
        id: 'gei', lesson: 0, title: 'Llamar a alguien: 给 + persona + 打电话',
        tip: '给 + persona va antes del verbo: 我给妈妈打电话 «llamo a mi madre» (literalmente «yo a mamá hago llamada»).',
        examples: [['我给妈妈打电话。', 'Llamo a mi madre por teléfono.']],
        gaps: [['我＿妈妈打电话。', '给', ['给', '在', '和'], 'Llamo a mi madre.', '给 + persona + 打电话.']],
      },
      {
        id: 'ye-ba', lesson: 2, title: 'También: 也; vamos a…: 吧',
        tip: '也 = también; va siempre antes del verbo: 我也喜欢. 吧 al final propone algo: 我们去吃饭吧！ «¡vamos a comer!».',
        examples: [['我也喜欢看电影。', 'A mí también me gusta ver películas.'], ['我们去吃饭吧！', '¡Vamos a comer!']],
        gaps: [
          ['我＿喜欢喝茶。', '也', ['也', '呢', '吧'], 'A mí también me gusta el té.', '也 va antes del verbo.'],
          ['我们去看电影＿！', '吧', ['吧', '吗', '呢'], '¡Vamos al cine!', '吧 = propuesta.'],
        ],
      },
    ],
    sentences: [
      ['喂，你好！', '¿Diga? ¡Hola!', { es: ['¿sí? ¡hola!'] }],
      ['你在做什么呢？', '¿Qué estás haciendo?', { zh: ['你在做什么？'] }],
      ['我在看电视呢。', 'Estoy viendo la tele.', { zh: ['我在看电视。'] }],
      ['我给妈妈打电话。', 'Llamo a mi madre por teléfono.', { es: ['llamo a mi madre'] }],
      ['他上午在学校学习。', 'Por la mañana estudia en la escuela.', { zh: ['上午他在学校学习。'] }],
      ['我喜欢学习汉语。', 'Me gusta estudiar chino.', { es: ['me gusta aprender chino'] }],
      ['我也喜欢看电影。', 'A mí también me gusta ver películas.'],
      ['我们去吃饭吧！', '¡Vamos a comer!'],
      ['她在睡觉呢。', 'Está durmiendo.', { zh: ['她在睡觉。'] }],
    ],
    dialogues: [
      {
        id: 'u13-telefono', title: 'Al teléfono', speakers: { A: '安娜', B: '小明' },
        lines: [
          ['A', '喂，小明，你在做什么呢？', '¡Hola, Xiao Ming! ¿Qué estás haciendo?'],
          ['B', '我在看电视呢。', 'Estoy viendo la tele.'],
          ['A', '你喜欢看电影吗？', '¿Te gusta ver películas?'],
          ['B', '很喜欢。你呢？', 'Me encanta. ¿Y a ti?'],
          ['A', '我也喜欢。下午我们去看电影吧！', 'A mí también. ¿Vamos al cine esta tarde?'],
          ['B', '好！', '¡Vale!'],
        ],
        questions: [
          { q: '¿Qué está haciendo Xiao Ming?', options: ['Ver la tele', 'Dormir', 'Estudiar'], answer: 0, why: '我在看电视呢.' },
          { q: '¿Qué propone Ana?', options: ['Ir al cine por la tarde', 'Comer juntos', 'Estudiar chino'], answer: 0, why: '下午我们去看电影吧.' },
        ],
      },
    ],
  },
  {
    id: 14, book: 14, title: '她买了不少衣服', es: 'De compras',
    words: ['东西', '衣服', '漂亮', '苹果', '都', '少', '一点儿', '先生', '开', '车', '开车', '回来', '看见', '分钟'],
    lessons: [['东西', '衣服', '漂亮', '苹果'], ['都', '少', '一点儿'], ['先生', '开', '车', '开车', '回来', '看见', '分钟']],
    chars: ['车', '开', '少', '东'],
    gloss: ['安娜', '李', '小明'],
    grammar: [
      {
        id: 'le-pasado', lesson: 0, title: 'Acción terminada: verbo + 了',
        tip: '了 detrás del verbo indica que la acción se ha completado: 我买了很多衣服 «he comprado mucha ropa». Con un objeto suele llevar cantidad (买了一个杯子, 买了很多衣服); 我买了衣服 solo suena incompleto. Para negar se usa 没 (sin 了): 我没买.',
        examples: [['你买了什么东西？', '¿Qué cosas has comprado?'], ['她买了很多衣服。', 'Ha comprado mucha ropa.']],
        gaps: [
          ['我昨天买＿一个杯子。', '了', ['了', '吗', '的'], 'Ayer compré un vaso.', 'Acción completada: verbo + 了.'],
          ['你买了什么＿＿？', '东西', ['东西', '一点儿', '漂亮'], '¿Qué cosas has comprado?', '东西 = cosas.'],
        ],
      },
      {
        id: 'dou', lesson: 1, title: 'Todos: 都, antes del verbo',
        tip: '都 = «todos, todo»; va después del sujeto y antes del verbo o adjetivo: 我们都是学生, 这些衣服都很漂亮. 一点儿 = «un poco» (detrás del verbo o adjetivo).',
        examples: [['这些衣服都很漂亮。', 'Toda esta ropa es muy bonita.'], ['我会说一点儿汉语。', 'Sé hablar un poco de chino.']],
        gaps: [
          ['我们＿是学生。', '都', ['都', '吧', '很'], 'Todos somos estudiantes.', '都 va antes del verbo.'],
          ['我会说＿＿＿汉语。', '一点儿', ['一点儿', '很', '太'], 'Sé hablar un poco de chino.', '一点儿 = un poco.'],
        ],
      },
    ],
    sentences: [
      ['你买了什么东西？', '¿Qué cosas has comprado?', { es: ['¿qué has comprado?'] }],
      ['她买了很多衣服。', 'Ha comprado mucha ropa.', { es: ['compró mucha ropa'] }],
      ['这些衣服都很漂亮。', 'Toda esta ropa es muy bonita.'],
      ['我想买几个苹果。', 'Quiero comprar unas manzanas.', { es: ['quiero comprar algunas manzanas', 'quiero comprar unas cuantas manzanas'] }],
      ['你会开车吗？', '¿Sabes conducir?'],
      ['先生，您的车在后面。', 'Señor, su coche está detrás.'],
      ['我看见他了。', 'Lo he visto.', { es: ['le he visto', 'lo vi'] }],
      ['商店里人很少。', 'En la tienda hay poca gente.'],
      ['你什么时候回来？', '¿Cuándo vuelves?'],
    ],
    dialogues: [
      {
        id: 'u14-compras', title: 'Después de comprar', speakers: { A: '小明', B: '安娜' },
        lines: [
          ['A', '安娜，你买了什么？', 'Ana, ¿qué has comprado?'],
          ['B', '我买了衣服和苹果。', 'He comprado ropa y manzanas.'],
          ['A', '你的衣服很漂亮！', '¡Tu ropa es muy bonita!'],
          ['B', '谢谢！商店里人很少。', '¡Gracias! En la tienda había poca gente.'],
          ['A', '你看见李老师了吗？', '¿Has visto a la profesora Li?'],
          ['B', '看见了，她在商店前面。', 'Sí, estaba delante de la tienda.'],
        ],
        questions: [
          { q: '¿Qué ha comprado Ana?', options: ['Ropa y manzanas', 'Un coche', 'Té'], answer: 0, why: '我买了衣服和苹果.' },
          { q: '¿Dónde vio a la profesora Li?', options: ['Delante de la tienda', 'En la escuela', 'En casa'], answer: 0, why: '她在商店前面.' },
        ],
      },
    ],
  },
  {
    id: 15, book: 15, title: '我是坐飞机来的', es: 'Viajes',
    words: ['认识', '高兴', '年', '大学', '飞机', '出租车', '火车站', '饭店', '听', '一起'],
    lessons: [['认识', '高兴', '年', '大学'], ['飞机', '出租车', '火车站', '饭店'], ['听', '一起']],
    chars: ['年', '飞', '机', '认'],
    gloss: ['安娜', '李', '小明', '西班牙'],
    grammar: [
      {
        id: 'gaoxing', lesson: 0, title: 'Encantado: 认识你很高兴',
        tip: 'Al conocer a alguien se dice 认识你很高兴 «me alegro de conocerte» (o 很高兴认识你).',
        examples: [['认识你很高兴！', '¡Encantada de conocerte!']],
        gaps: [['认识你很＿＿！', '高兴', ['高兴', '漂亮', '好吃'], '¡Encantado de conocerte!', '高兴 = contento.']],
      },
      {
        id: 'shi-de', lesson: 1, title: 'Cómo o cuándo pasó: 是…的',
        tip: 'Para destacar CÓMO, CUÁNDO o DÓNDE ocurrió algo ya pasado, se pone esa información entre 是 y 的: 我是坐飞机来的 «vine en avión», 你是什么时候来的？ «¿cuándo viniste?».',
        examples: [['我是坐飞机来的。', 'Vine en avión.'], ['你是什么时候来北京的？', '¿Cuándo viniste a Pekín?']],
        gaps: [
          ['我是坐飞机来＿。', '的', ['的', '了', '吗'], 'Vine en avión.', 'Estructura 是…的.'],
          ['你是＿＿来的？', '怎么', ['怎么', '什么', '谁'], '¿Cómo viniste?', '怎么 = cómo.'],
        ],
      },
      {
        id: 'yiqi', lesson: 2, title: 'Juntos: 一起 + verbo',
        tip: '一起 = juntos; va antes del verbo: 我们一起去吧 «vamos juntos».',
        examples: [['我们一起去饭店吃饭吧！', '¡Vamos a comer juntos al restaurante!']],
        gaps: [['我们＿＿去吧！', '一起', ['一起', '很', '吗'], '¡Vamos juntos!', '一起 va antes del verbo.']],
      },
    ],
    sentences: [
      ['认识你很高兴！', '¡Encantado de conocerte!', { zh: ['很高兴认识你！'], es: ['encantada de conocerte'] }],
      ['你是什么时候来北京的？', '¿Cuándo viniste a Pekín?', { zh: ['你是什么时候来的北京？'] }],
      ['我是二零二五年来的。', 'Vine en 2025.'],
      ['我是坐飞机来的。', 'Vine en avión.'],
      ['我们坐出租车去火车站吧。', 'Vamos a la estación de tren en taxi.'],
      ['他在大学学习汉语。', 'Estudia chino en la universidad.'],
      ['我们一起去饭店吃饭吧！', '¡Vamos a comer juntos al restaurante!'],
      ['请听我说。', 'Escúchame, por favor.'],
    ],
    dialogues: [
      {
        id: 'u15-viaje', title: 'Xiao Ming llega a España', speakers: { A: '安娜', B: '小明' },
        lines: [
          ['A', '小明，你是什么时候来西班牙的？', 'Xiao Ming, ¿cuándo llegaste a España?'],
          ['B', '我是昨天来的。', 'Llegué ayer.'],
          ['A', '你是怎么来的？', '¿Cómo viniste?'],
          ['B', '我是坐飞机来的。', 'Vine en avión.'],
          ['A', '我们一起去饭店吃饭吧！', '¡Vamos a comer juntos a un restaurante!'],
          ['B', '好！我们坐出租车去。', '¡Vale! Vamos en taxi.'],
        ],
        questions: [
          { q: '¿Cuándo llegó Xiao Ming?', options: ['Ayer', 'Hoy', 'El año pasado'], answer: 0, why: '我是昨天来的.' },
          { q: '¿Cómo vino?', options: ['En avión', 'En taxi', 'En tren'], answer: 0, why: '我是坐飞机来的.' },
        ],
      },
    ],
  },
];
