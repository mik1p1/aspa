// Reescribe los enunciados generados con plantilla («¿Qué aparece en la imagen?»,
// «¿Dónde está o se encontró: X?», «¿A qué época pertenece: X?», «Completa: …»)
// por preguntas escritas una a una, que encajen con sus opciones.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');

// dónde / cuándo, por obra
const OBRAS = {
  altamira: ['¿Dónde está la cueva de Altamira?', '¿De qué época son las pinturas de Altamira?'],
  lascaux: ['¿Dónde está la cueva de Lascaux?', '¿De qué época son las pinturas de Lascaux?'],
  pechmerle: ['¿En qué país está la cueva de Pech-Merle?', '¿De qué época son las pinturas de Pech-Merle?'],
  castillo: ['¿Dónde se encuentran las manos en negativo?', '¿De qué época son las manos en negativo?'],
  cogul: ['¿Dónde está la Roca dels Moros?', '¿De qué época son las pinturas del Cogul?'],
  arana: ['¿Dónde está la Cueva de la Araña?', '¿De qué época son sus pinturas de la recolección de miel?'],
  valltorta: ['¿Dónde están los abrigos de Valltorta?', '¿De qué época son las pinturas de Valltorta?'],
  willendorf: ['¿Dónde se conserva la Venus de Willendorf?', '¿De qué época es la Venus de Willendorf?'],
  laussel: ['¿Dónde se encontró la Venus de Laussel?', '¿De qué época es la Venus de Laussel?'],
  propulsor: ['¿Dónde se encontró el propulsor del bisonte?', '¿De qué época es el propulsor del bisonte?'],
  cardial: ['¿Dónde se encontró la cerámica cardial?', '¿De qué época es la cerámica cardial?'],
  campaniforme: ['¿Por dónde se extendió el vaso campaniforme?', '¿De qué época es el vaso campaniforme?'],
  millares: ['¿Dónde está el poblado de Los Millares?', '¿De qué época es Los Millares?'],
  castro: ['¿En qué zona de la Península están los castros?', '¿De qué época son los castros?'],
  verracos: ['¿Dónde están los Toros de Guisando?', '¿De qué época son los Toros de Guisando?'],
  elche: ['¿Dónde se encontró la Dama de Elche?', '¿De qué época es la Dama de Elche?'],
  baza: ['¿Dónde se encontró la Dama de Baza?', '¿De qué época es la Dama de Baza?'],
  oferente: ['¿Dónde se encontró la Gran Dama Oferente?', '¿De qué época es la Gran Dama Oferente?'],
  bicha: ['¿Dónde se encontró la Bicha de Balazote?', '¿De qué época es la Bicha de Balazote?'],
  menhir: ['¿En qué zona de Europa abundan los menhires?', '¿De qué época son los menhires?'],
  alineamiento: ['¿Dónde está el alineamiento de Carnac?', '¿De qué época es el alineamiento de Carnac?'],
  cromlech: ['¿Dónde está el crómlech de Stonehenge?', '¿De qué época es Stonehenge?'],
  locmariaquer: ['¿Dónde está el Gran Menhir de Locmariaquer?', '¿De qué época es el Gran Menhir de Locmariaquer?'],
  dolmen: ['¿Cuál es un ejemplo de dolmen y dónde está?', '¿De qué época son los dólmenes?'],
  corredor: ['¿Cuál es un ejemplo de sepulcro de corredor y dónde está?', '¿De qué época son los sepulcros de corredor?'],
  tholos: ['¿Cuáles son ejemplos de tholos y dónde están?', '¿De qué época son los tholos?'],
  talayot: ['¿En qué islas están los talayots?', '¿De qué época son los talayots?'],
  naveta: ['¿Dónde está la Naveta des Tudons?', '¿De qué época es la Naveta des Tudons?'],
  taula: ['¿Dónde está la Taula de Torralba?', '¿De qué época es la Taula de Torralba?'],
  malta: ['¿Dónde están los templos de Mnajdra y Hagar Qim?', '¿De qué época son los templos de Malta?']
};

// huecos convertidos en preguntas de verdad
const HUECOS = {
  't1-hueco-prehistoria': '¿Con qué invento termina la Prehistoria?',
  't1-hueco-nombres': '¿Qué significa «Neolítico»?',
  't1-hueco-neolitico': '¿En qué época aparecen la agricultura y la ganadería?',
  't1-hueco-pigmentos': '¿Con qué conseguían el color negro?',
  't1-hueco-aglutinante': '¿Con qué mezclaban los pigmentos para que agarraran?',
  't1-hueco-fc-animales': '¿Quiénes son los protagonistas de la pintura franco-cantábrica?',
  't1-hueco-fc-volumen': '¿Qué aprovechaban de la roca para dar volumen a las figuras?',
  't1-hueco-lugares': '¿En qué sitios se pinta el arte levantino?',
  't1-hueco-lev-humano': '¿Quién es el protagonista de la pintura levantina?',
  't1-hueco-magia': '¿Para asegurar qué se cree que se pintaban las cuevas paleolíticas?',
  't1-hueco-altamira-1879': '¿En qué año se descubrió la cueva de Altamira?',
  't1-hueco-venus-material': 'Además de marfil y piedra, ¿en qué material se hacían las Venus?',
  't1-hueco-mueble': '¿Cómo se llama el arte hecho sobre objetos que se pueden transportar?',
  't1-hueco-parietal': '¿Cómo se llama el arte pintado en las paredes de las cuevas?',
  't1-hueco-museo': '¿En qué museo se guarda la Dama de Elche?',
  't2-hueco-megalito': '¿Qué significa «megalito»?',
  't2-hueco-cronologia': '¿De qué milenio a. C. son los primeros megalitos?',
  't2-hueco-neolitico': '¿En qué época empieza el megalitismo en Europa?',
  't2-hueco-colectivas': '¿Qué tipo de tumbas eran los sepulcros megalíticos?',
  't2-hueco-tumulo': '¿Cómo se llama el montón de tierra que tapa el sepulcro?',
  't2-hueco-peristalito': '¿Cómo se llama el círculo de piedras que rodea la tumba?',
  't2-hueco-menga': '¿Dónde está la Cueva de Menga?',
  't2-hueco-teorias': '¿Cómo se llaman las tesis que sitúan el origen del megalitismo en el Atlántico?',
  't2-hueco-atlantico': '¿Dónde están los megalitos más antiguos?',
  't2-hueco-fin': '¿La llegada de qué hace que se dejen de construir megalitos?',
  't2-hueco-talayotica': '¿De dónde es la cultura talayótica?'
};

const IMAGEN = { tema1: '¿Qué obra es esta?', tema2: '¿Qué construcción es esta?' };

/** Resumen corto: sin cortar palabras por la mitad ni dejar preposiciones colgando. */
const CUELGAN = new Set(['de', 'del', 'la', 'el', 'los', 'las', 'un', 'una', 'y', 'o', 'en', 'con', 'que', 'a', 'al', 'por', 'su', 'sus']);
const recortar = (t, max = 60) => {
  let s = t.replace(/…\./g, '…').replace(/ …/g, '…').trim();
  if (s.length <= 48 || (s.length <= max && /[.…?!»)]$/.test(s))) return s;
  let c = s.slice(0, max);
  c = c.slice(0, c.lastIndexOf(' '));
  let w = c.split(' ');
  while (w.length > 3 && CUELGAN.has(w[w.length - 1].toLowerCase())) w.pop();
  return w.join(' ').replace(/[,;:(]$/, '') + '…';
};

let n = 0;
for (const tema of ['tema1', 'tema2']) {
  const ruta = join(RAIZ, 'public/data/recursos', tema + '.json');
  const d = JSON.parse(readFileSync(ruta, 'utf8'));
  for (const p of d.preguntas) {
    const antes = p.pregunta;
    const obra = p.id.replace(/^t\d-(img|donde|cuando)-/, '');
    if (p.pregunta === '¿Qué aparece en la imagen?') p.pregunta = IMAGEN[tema];
    else if (/^¿Dónde está o se encontró:/.test(p.pregunta)) p.pregunta = OBRAS[obra]?.[0] ?? p.pregunta;
    else if (/^¿A qué época pertenece:/.test(p.pregunta)) p.pregunta = OBRAS[obra]?.[1] ?? p.pregunta;
    else if (HUECOS[p.id]) p.pregunta = HUECOS[p.id];
    if (p.pregunta !== antes) n++;
    // «Ej.: » delante de una opción era ruido de plantilla
    p.opciones = p.opciones.map(o => o.replace(/^Ej\.:\s*/, ''));
    if (p.resumen) p.resumen = recortar(p.resumen);
  }
  writeFileSync(ruta, JSON.stringify(d, null, 1) + String.fromCharCode(10));
}
console.log('enunciados reescritos:', n);
