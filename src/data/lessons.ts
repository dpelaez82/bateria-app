import type { StyleId } from '../music/styles';
import type { DrumBar, Steps } from '../music/types';

export interface Exercise {
  id: string;
  title: string;
  how: string;
  steps: Steps;
  bars: DrumBar[];
  bpm: { start: number; target: number };
  /** Backing track con el que se practica (si lo hay). */
  backing?: StyleId;
  /** Usa la forma de canción completa (intro, estrofa, estribillo…) y la batería del estilo. */
  song?: boolean;
}

/** Dibujos de postura y técnica (ver components/figures). */
export type FigureId = 'postura' | 'kit' | 'agarre' | 'angulo' | 'golpe' | 'cruce' | 'bombo' | 'charles';

export interface Lesson {
  id: string;
  level: number;
  title: string;
  goal: string;
  minutes: number;
  body: string[];
  /** Dibujos que van detrás de cada párrafo de `body`, por su índice. */
  figures?: Record<number, FigureId[]>;
  tips: string[];
  exercises: Exercise[];
}

export interface Level {
  n: number;
  title: string;
  summary: string;
  available: boolean;
}

export const LEVELS: Level[] = [
  { n: 1, title: 'Fundamentos', summary: 'Postura, agarre, contar, golpes simples y dobles, y coordinar manos y pies.', available: true },
  { n: 2, title: 'Grooves básicos', summary: 'El ritmo de rock, variaciones de bombo, charles abierto, balada, semicorcheas y shuffle.', available: true },
  { n: 3, title: 'Fills y transiciones', summary: 'Rellenos de 1 tiempo y de 1 compás, platos de choque y cómo entrar al estribillo.', available: false },
  { n: 4, title: 'Canciones completas', summary: 'Forma de canción, memorizar estructuras, dinámicas y estilos variados.', available: false },
  { n: 5, title: 'Tocar con otros', summary: 'Escuchar al guitarrista, contar la entrada, tempo sin metrónomo e improvisar.', available: false },
];

const E = 'x-x-x-x-x-x-x-x-';
const Q = 'x---x---x---x---';
const S16 = 'xxxxxxxxxxxxxxxx';
const BACK = '----x-------x---';
const B13 = 'x-------x-------';
const ROCK: DrumBar = { HH: E, SN: BACK, BD: B13 };

export const LESSONS: Lesson[] = [
  // ───────────── NIVEL 1 ─────────────
  {
    id: 'l1-1',
    level: 1,
    title: 'Prepara tu batería y tu postura',
    goal: 'Montar el kit a tu medida, coger bien las baquetas y dar tus primeros golpes relajados.',
    minutes: 20,
    body: [
      'Siéntate de forma que tus muslos queden ligeramente inclinados hacia abajo, con la espalda recta y los hombros sueltos. La caja va entre tus rodillas, un poco por encima de ellas. El charles queda a tu izquierda y el pedal del bombo bajo tu pie derecho (si eres zurdo, todo al revés).',
      'Agarre: usa el "agarre igualado" (las dos manos igual). Pinza la baqueta entre el pulgar y la primera falange del índice, a un tercio del final. El resto de dedos la rodean sin apretar. La baqueta debe poder rebotar: el secreto de un buen golpe es dejar que el pad te la devuelva.',
      'Conecta el móvil a tu batería electrónica: casi todos los módulos tienen una entrada AUX o MIX IN. Así oirás en tus auriculares la app (metrónomo y banda) mezclada con tu batería. Si no la tiene, usa un altavoz bluetooth para la app.',
      'Elige en el módulo un kit "acústico" o "rock" sencillo. Los kits con mucho efecto esconden los fallos.',
    ],
    figures: { 0: ['postura', 'kit'], 1: ['agarre', 'angulo', 'golpe'] },
    tips: [
      'Golpea desde la muñeca, no desde el hombro. El brazo acompaña.',
      'Si notas tensión en el antebrazo, para, sacude las manos y vuelve más lento.',
      'Mejor 15 minutos todos los días que 2 horas un sábado.',
    ],
    exercises: [
      {
        id: 'l1-1-a',
        title: 'Negras en la caja, mano derecha',
        how: 'Un golpe por cada clic, solo con la derecha. Cuenta en voz alta "1, 2, 3, 4".',
        steps: 16,
        bars: [{ SN: Q, stick: 'R---R---R---R---' }],
        bpm: { start: 60, target: 90 },
      },
      {
        id: 'l1-1-b',
        title: 'Negras alternando manos',
        how: 'Derecha, izquierda, derecha, izquierda. Las dos manos deben sonar igual de fuerte.',
        steps: 16,
        bars: [{ SN: Q, stick: 'R---L---R---L---' }],
        bpm: { start: 60, target: 100 },
      },
    ],
  },
  {
    id: 'l1-2',
    level: 1,
    title: 'Contar: negras y corcheas',
    goal: 'Entender el compás de 4/4 y tocar corcheas contando "1 y 2 y 3 y 4 y".',
    minutes: 20,
    body: [
      'Casi todo el rock y el pop está en 4/4: cada compás tiene 4 pulsos (negras). Los contamos "1, 2, 3, 4".',
      'Si dividimos cada pulso en dos, tenemos corcheas: "1 y 2 y 3 y 4 y". Los números caen con el clic; las "y" caen justo en medio.',
      'En la rejilla de la app cada columna es una semicorchea (un cuarto de pulso). Los números marcan los pulsos; la "y" marca la corchea del medio.',
    ],
    tips: [
      'Contar en voz alta parece de principiante, pero es lo que hacen los profesionales cuando aprenden algo nuevo.',
      'Si te adelantas, suele ser por tensión. Respira y relaja hombros.',
    ],
    exercises: [
      {
        id: 'l1-2-a',
        title: 'Negras en el charles',
        how: 'Mano derecha en el charles cerrado, una por clic. Cuenta "1, 2, 3, 4".',
        steps: 16,
        bars: [{ HH: Q, stick: 'R---R---R---R---' }],
        bpm: { start: 60, target: 100 },
      },
      {
        id: 'l1-2-b',
        title: 'Corcheas en el charles',
        how: 'Dos golpes por clic con la derecha. Cuenta "1 y 2 y 3 y 4 y".',
        steps: 16,
        bars: [{ HH: E, stick: 'R-R-R-R-R-R-R-R-' }],
        bpm: { start: 60, target: 110 },
      },
      {
        id: 'l1-2-c',
        title: 'Negras y corcheas alternas',
        how: 'Un compás de negras y uno de corcheas, sin parar. Entrena el cambio de velocidad sin acelerar.',
        steps: 16,
        bars: [{ SN: Q, stick: 'R---L---R---L---' }, { SN: E, stick: 'R-L-R-L-R-L-R-L-' }],
        bpm: { start: 60, target: 100 },
      },
    ],
  },
  {
    id: 'l1-3',
    level: 1,
    title: 'Golpes simples',
    goal: 'Dominar el rudimento más importante: alternar manos (R L R L) con un sonido parejo.',
    minutes: 20,
    body: [
      'El golpe simple (single stroke roll) es la base de casi todos los fills. Consiste en alternar manos: derecha, izquierda, derecha, izquierda.',
      'El objetivo no es la velocidad, sino que cada golpe suene igual: misma altura de baqueta, mismo volumen. Mira tus manos: deberían parecer un espejo.',
      'Las semicorcheas son 4 golpes por pulso: cuenta "1 e y a 2 e y a…".',
    ],
    figures: { 1: ['angulo'] },
    tips: [
      'Practica también empezando con la izquierda (L R L R): tu mano débil necesita más trabajo.',
      'Altura baja de baqueta = más control a velocidad alta.',
    ],
    exercises: [
      {
        id: 'l1-3-a',
        title: 'Corcheas alternadas',
        how: 'R L R L en corcheas sobre la caja.',
        steps: 16,
        bars: [{ SN: E, stick: 'R-L-R-L-R-L-R-L-' }],
        bpm: { start: 70, target: 120 },
      },
      {
        id: 'l1-3-b',
        title: 'Semicorcheas alternadas',
        how: 'R L R L en semicorcheas. Cuenta "1 e y a". Empieza muy lento.',
        steps: 16,
        bars: [{ SN: S16, stick: 'RLRLRLRLRLRLRLRL' }],
        bpm: { start: 50, target: 90 },
      },
      {
        id: 'l1-3-c',
        title: 'Acento en cada pulso',
        how: 'Semicorcheas con el primer golpe de cada pulso más fuerte (acento) y los demás suaves.',
        steps: 16,
        bars: [{ SN: 'XxxxXxxxXxxxXxxx', stick: 'RLRLRLRLRLRLRLRL' }],
        bpm: { start: 50, target: 85 },
      },
    ],
  },
  {
    id: 'l1-4',
    level: 1,
    title: 'Golpes dobles y paradiddle',
    goal: 'Dos golpes por mano (R R L L) y el paradiddle, el rudimento favorito de los bateristas.',
    minutes: 20,
    body: [
      'El golpe doble consiste en dar dos golpes seguidos con la misma mano: R R L L. Al principio son dos golpes de muñeca; con el tiempo, el segundo sale del rebote.',
      'El paradiddle mezcla simples y dobles: R L R R  L R L L. Es muy útil porque hace que la mano que empieza cambie cada vez, y es la base de muchos grooves y fills.',
    ],
    figures: { 0: ['golpe'] },
    tips: [
      'El segundo golpe del doble suele salir más débil. Concéntrate en igualarlo.',
      'Di la palabra en voz alta: "pa-ra-di-ddle".',
    ],
    exercises: [
      {
        id: 'l1-4-a',
        title: 'Dobles en corcheas',
        how: 'R R L L en corcheas sobre la caja.',
        steps: 16,
        bars: [{ SN: E, stick: 'R-R-L-L-R-R-L-L-' }],
        bpm: { start: 60, target: 110 },
      },
      {
        id: 'l1-4-b',
        title: 'Dobles en semicorcheas',
        how: 'R R L L en semicorcheas. Relaja las manos.',
        steps: 16,
        bars: [{ SN: S16, stick: 'RRLLRRLLRRLLRRLL' }],
        bpm: { start: 50, target: 85 },
      },
      {
        id: 'l1-4-c',
        title: 'Paradiddle',
        how: 'R L R R  L R L L con acento en el primer golpe de cada grupo.',
        steps: 16,
        bars: [{ SN: 'XxxxXxxxXxxxXxxx', stick: 'RLRRLRLLRLRRLRLL' }],
        bpm: { start: 50, target: 85 },
      },
    ],
  },
  {
    id: 'l1-5',
    level: 1,
    title: 'Los pies: bombo y charles',
    goal: 'Tocar el bombo a tempo y usar el pie izquierdo para marcar el charles.',
    minutes: 20,
    body: [
      'Bombo: apoya el pie entero en el pedal y golpea con el talón levantado (técnica "heel up"), usando el peso de la pierna. Deja que el mazo vuelva solo, sin "enterrarlo" en el parche (salvo que quieras ese sonido).',
      'Pie izquierdo: en la batería electrónica el pedal del charles decide si suena abierto o cerrado. Mantenlo pisado para el sonido cerrado. Pisar y levantar en un pulso produce el "chick" del pie.',
    ],
    figures: { 0: ['bombo'], 1: ['charles'] },
    tips: [
      'Si el pie se cansa rápido, sube un poco el asiento.',
      'El bombo de muchas baterías electrónicas es muy sensible: ajusta la sensibilidad en el módulo si suena flojo o doble.',
    ],
    exercises: [
      {
        id: 'l1-5-a',
        title: 'Negras en el bombo',
        how: 'Solo el pie derecho, uno por clic.',
        steps: 16,
        bars: [{ BD: Q }],
        bpm: { start: 60, target: 100 },
      },
      {
        id: 'l1-5-b',
        title: 'Bombo y pie de charles',
        how: 'Bombo en 1 y 3, pie de charles en 2 y 4. Como caminar.',
        steps: 16,
        bars: [{ BD: B13, HP: BACK }],
        bpm: { start: 60, target: 100 },
      },
      {
        id: 'l1-5-c',
        title: 'Mano y pie juntos',
        how: 'Charles con la derecha y bombo a la vez, en negras. Deben sonar como un solo golpe.',
        steps: 16,
        bars: [{ HH: Q, BD: Q, stick: 'R---R---R---R---' }],
        bpm: { start: 60, target: 100 },
      },
    ],
  },
  {
    id: 'l1-6',
    level: 1,
    title: 'Coordinación: tu primer ritmo con banda',
    goal: 'Combinar bombo, caja y charles y tocar por primera vez con una banda.',
    minutes: 25,
    body: [
      'El "backbeat" es el corazón del rock y el pop: bombo en los pulsos 1 y 3, caja en 2 y 4. Si lo tocas con firmeza, ya suenas como un batería.',
      'Después añadimos el charles en negras: las tres partes del cuerpo trabajando juntas. Es el momento de tocar con la banda virtual: escucha el bajo, que suele ir con tu bombo.',
    ],
    figures: { 1: ['cruce'] },
    tips: [
      'Primero escucha 2 compases sin tocar. Luego entra.',
      'Si te pierdes, no pares: deja de tocar y vuelve a entrar en el "1" siguiente. Eso es lo que hacen en una banda.',
    ],
    exercises: [
      {
        id: 'l1-6-a',
        title: 'Backbeat: bombo y caja',
        how: 'Bombo en 1 y 3, caja en 2 y 4. Sin charles todavía.',
        steps: 16,
        bars: [{ SN: BACK, BD: B13 }],
        bpm: { start: 60, target: 100 },
        backing: 'rock',
      },
      {
        id: 'l1-6-b',
        title: 'Ritmo en negras con banda',
        how: 'Charles en negras con la derecha, caja en 2 y 4 con la izquierda, bombo en 1 y 3.',
        steps: 16,
        bars: [{ HH: Q, SN: BACK, BD: B13, stick: 'R---L---R---L---' }],
        bpm: { start: 70, target: 100 },
        backing: 'pop',
      },
    ],
  },

  // ───────────── NIVEL 2 ─────────────
  {
    id: 'l2-1',
    level: 2,
    title: 'El ritmo de rock básico',
    goal: 'Tocar el groove de rock en corcheas, el ritmo con el que puedes acompañar cientos de canciones.',
    minutes: 25,
    body: [
      'Charles en corcheas con la derecha, caja en 2 y 4 con la izquierda, bombo en 1 y 3. Fíjate en que la mano derecha y la izquierda coinciden en el 2 y el 4: la derecha NO se para cuando suena la caja.',
      'Muchas canciones empiezan cada sección con un golpe de crash en el "1". En el segundo ejercicio cambiarás el charles por el crash en el primer pulso de cada 4 compases.',
    ],
    figures: { 0: ['cruce'] },
    tips: [
      'Si te cuesta, toca primero solo charles y bombo; luego añade la caja.',
      'La caja en 2 y 4 manda: tócala con seguridad, un poco más fuerte que el resto.',
    ],
    exercises: [
      {
        id: 'l2-1-a',
        title: 'Groove de rock',
        how: 'Charles en corcheas, caja en 2 y 4, bombo en 1 y 3.',
        steps: 16,
        bars: [ROCK],
        bpm: { start: 60, target: 110 },
        backing: 'rock',
      },
      {
        id: 'l2-1-b',
        title: 'Groove con crash cada 4 compases',
        how: 'En el primer pulso de cada 4 compases, crash + bombo en lugar del charles.',
        steps: 16,
        bars: [{ CR: 'X---------------', HH: '--x-x-x-x-x-x-x-', SN: BACK, BD: B13 }, ROCK, ROCK, ROCK],
        bpm: { start: 70, target: 120 },
        backing: 'rock',
      },
    ],
  },
  {
    id: 'l2-2',
    level: 2,
    title: 'Variaciones de bombo',
    goal: 'Mover el bombo a las "y" para que el groove tenga más movimiento.',
    minutes: 25,
    body: [
      'Las manos siguen igual que en el ritmo de rock; solo cambia el pie. Tocar bombo en una "y" (a contratiempo) es lo que hace que un ritmo "empuje".',
      'Escucha al bajista: cuando tu bombo coincide con sus notas, la banda suena compacta.',
    ],
    tips: ['Cuenta en voz alta y di más fuerte la sílaba donde va el bombo.', 'Practica cada variación hasta que no tengas que pensar en ella.'],
    exercises: [
      {
        id: 'l2-2-a',
        title: 'Bombo en 1, 3 y "3 y"',
        how: 'Añade un bombo en la "y" del 3.',
        steps: 16,
        bars: [{ HH: E, SN: BACK, BD: 'x-------x-x-----' }],
        bpm: { start: 60, target: 110 },
        backing: 'rock',
      },
      {
        id: 'l2-2-b',
        title: 'Bombo en 1, "1 y" y 3',
        how: 'Dos bombos seguidos al principio del compás.',
        steps: 16,
        bars: [{ HH: E, SN: BACK, BD: 'x-x-----x-------' }],
        bpm: { start: 60, target: 110 },
        backing: 'pop',
      },
      {
        id: 'l2-2-c',
        title: 'Bombo en 1, "2 y" y 3 (el clásico pop)',
        how: 'El bombo anticipa el 3. Muy usado en pop.',
        steps: 16,
        bars: [{ HH: E, SN: BACK, BD: 'x-----x-x-------' }],
        bpm: { start: 60, target: 110 },
        backing: 'pop',
      },
    ],
  },
  {
    id: 'l2-3',
    level: 2,
    title: 'El charles abierto',
    goal: 'Abrir y cerrar el charles con el pie para dar color al groove.',
    minutes: 20,
    body: [
      'En la rejilla, "o" significa charles abierto: golpeas el charles con el pie levantado y lo cierras pisando justo en el siguiente golpe.',
      'Abrir en la "y" del 4 es un recurso clásico para empujar hacia el siguiente compás. Abrir en todas las "y" es el famoso ritmo disco.',
    ],
    figures: { 0: ['charles'] },
    tips: ['El cierre del pie debe coincidir con el siguiente golpe de mano. Practícalo lento.', 'En la batería electrónica, revisa que el pedal del charles esté bien calibrado en el módulo.'],
    exercises: [
      {
        id: 'l2-3-a',
        title: 'Charles abierto en la "y" del 4',
        how: 'Abre en la última corchea, cierra en el 1.',
        steps: 16,
        bars: [{ HH: 'x-x-x-x-x-x-x-o-', SN: BACK, BD: B13 }],
        bpm: { start: 60, target: 110 },
        backing: 'pop',
      },
      {
        id: 'l2-3-b',
        title: 'Ritmo disco',
        how: 'Bombo en todos los pulsos y charles abierto en todas las "y".',
        steps: 16,
        bars: [{ HH: 'x-o-x-o-x-o-x-o-', SN: BACK, BD: Q }],
        bpm: { start: 70, target: 115 },
        backing: 'pop',
      },
    ],
  },
  {
    id: 'l2-4',
    level: 2,
    title: 'Balada y medio tiempo',
    goal: 'Tocar lento con intención y aprender el "medio tiempo".',
    minutes: 20,
    body: [
      'En el medio tiempo la caja suena solo en el 3, lo que hace que la canción parezca ir a la mitad de velocidad. Es muy típico en baladas y en estrofas tranquilas.',
      'Tocar lento es más difícil que tocar rápido: hay mucho espacio entre golpes y es fácil acelerar. Deja que cada nota respire.',
      'Para los estribillos se suele pasar al ride (plato grande) en vez del charles, con la caja de nuevo en 2 y 4.',
    ],
    tips: ['Piensa en el sonido largo de la caja: ocupa todo el espacio hasta el siguiente golpe.', 'Usa la cuenta en corcheas para no acelerar.'],
    exercises: [
      {
        id: 'l2-4-a',
        title: 'Medio tiempo',
        how: 'Charles en corcheas, bombo en 1 y "3 y", caja solo en el 3.',
        steps: 16,
        bars: [{ HH: E, SN: '--------x-------', BD: 'x---------x-----' }],
        bpm: { start: 60, target: 80 },
        backing: 'balada',
      },
      {
        id: 'l2-4-b',
        title: 'Estribillo en el ride',
        how: 'Ride en corcheas, caja en 2 y 4, bombo en 1, "2 y" y 3.',
        steps: 16,
        bars: [{ RD: E, SN: BACK, BD: 'x-----x-x-------' }],
        bpm: { start: 60, target: 85 },
        backing: 'balada',
      },
    ],
  },
  {
    id: 'l2-5',
    level: 2,
    title: 'Semicorcheas en el charles',
    goal: 'Tocar el charles en semicorcheas con una mano para grooves de pop y funk.',
    minutes: 25,
    body: [
      'Con una sola mano a 4 golpes por pulso el tempo máximo es limitado, pero a tempos medios es el sonido de mucho pop moderno y funk.',
      'Para ganar velocidad sin tensión, usa la técnica "abajo-arriba": un golpe hacia abajo con la muñeca y otro al subir la mano. Al principio simplemente toca lento.',
    ],
    tips: ['La caja (mano izquierda) suena en 2 y 4 mientras la derecha no para.', 'Acentuar los pulsos con la derecha ayuda a no perderse.'],
    exercises: [
      {
        id: 'l2-5-a',
        title: 'Charles en semicorcheas',
        how: 'Solo el charles, acentuando el primer golpe de cada pulso.',
        steps: 16,
        bars: [{ HH: 'XxxxXxxxXxxxXxxx' }],
        bpm: { start: 55, target: 90 },
      },
      {
        id: 'l2-5-b',
        title: 'Groove de semicorcheas',
        how: 'Charles en semicorcheas, caja en 2 y 4, bombo en 1, "2 y" y 3.',
        steps: 16,
        bars: [{ HH: S16, SN: BACK, BD: 'x-----x-x-------' }],
        bpm: { start: 60, target: 95 },
        backing: 'funk',
      },
    ],
  },
  {
    id: 'l2-6',
    level: 2,
    title: 'Shuffle: el ritmo del blues',
    goal: 'Sentir los tresillos y tocar el shuffle, base del blues y de mucho rock clásico.',
    minutes: 25,
    body: [
      'Hasta ahora dividíamos el pulso en 2 o en 4. En el shuffle lo dividimos en 3 (tresillos): "1 y a 2 y a…". En la rejilla de este estilo cada pulso tiene 3 columnas.',
      'El shuffle toca la primera y la tercera nota de cada tresillo: suena "taaa-ta taaa-ta", como un caballo al trote.',
      'El blues de 12 compases es la forma más común para tocar con un guitarrista sin ensayar: cualquier guitarrista lo conoce.',
    ],
    tips: ['Canta el ritmo antes de tocarlo.', 'No toques las notas del medio (la "y"): el silencio es lo que da el swing.'],
    exercises: [
      {
        id: 'l2-6-a',
        title: 'Tresillos en la caja',
        how: 'R L R  L R L. Cuenta "1 y a 2 y a".',
        steps: 12,
        bars: [{ SN: 'XxxXxxXxxXxx', stick: 'RLRLRLRLRLRL' }],
        bpm: { start: 50, target: 90 },
      },
      {
        id: 'l2-6-b',
        title: 'Shuffle con banda de blues',
        how: 'Charles en shuffle, bombo en 1 y 3, caja en 2 y 4.',
        steps: 12,
        bars: [{ HH: 'x-xx-xx-xx-x', SN: '---x-----x--', BD: 'x-----x-----' }],
        bpm: { start: 60, target: 100 },
        backing: 'blues',
      },
    ],
  },
  {
    id: 'l2-7',
    level: 2,
    title: 'Tu primera canción completa',
    goal: 'Tocar una canción entera de principio a fin: intro, estrofas, estribillos y final.',
    minutes: 25,
    body: [
      'Las canciones se dividen en secciones: intro, estrofa, estribillo y final. El batería ayuda a que todos sepan dónde están: cambia de charles a ride en el estribillo, marca un crash al empezar cada sección y hace un pequeño fill en el último compás antes del cambio.',
      'En este ejercicio la app toca una canción de rock completa. Arriba verás en qué sección estás y cuánto falta para la siguiente. Estrofa: groove de rock en el charles. Estribillo: el mismo groove en el ride. Final: un golpe de crash y bombo, y a dejarlo sonar.',
      'No te preocupes por el fill todavía: puedes simplemente tocar el crash en el "1" de cada sección nueva. Los fills llegan en el nivel 3.',
    ],
    tips: ['Primero escúchala entera con la guía de batería activada.', 'Después quita la guía y tócala tú. ¡Eso ya es tocar con una banda!'],
    exercises: [
      {
        id: 'l2-7-a',
        title: 'Canción de rock completa',
        how: 'Sigue las secciones de la pantalla: charles en estrofa, ride en estribillo.',
        steps: 16,
        bars: [ROCK],
        bpm: { start: 80, target: 120 },
        backing: 'rock',
        song: true,
      },
      {
        id: 'l2-7-b',
        title: 'Balada completa',
        how: 'Medio tiempo en las estrofas y caja en 2 y 4 en los estribillos.',
        steps: 16,
        bars: [{ HH: E, SN: '--------x-------', BD: 'x---------x-----' }],
        bpm: { start: 60, target: 80 },
        backing: 'balada',
        song: true,
      },
    ],
  },
];

export const lessonById = (id: string) => LESSONS.find((l) => l.id === id);
