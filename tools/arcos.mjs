// Genera la lamina de tipos de arcos y el SVG suelto de cada uno.
// Cada arco se dibuja en una celda de 100x130: jambas interiores en x=25 y x=75,
// linea de imposta en y=75, base en y=130 y grosor de 10.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const SALIDA = join(RAIZ, 'public/img/rt/arcos');

const W = 100, H = 130, BASE = 130, SPR = 75, XI0 = 25, XI1 = 75, T = 10;
const XO0 = XI0 - T, XO1 = XI1 + T;
const RI = (XI1 - XI0) / 2, RO = RI + T, CX = 50;
const r2 = n => Math.round(n * 100) / 100;
const P = (x, y) => `${r2(x)},${r2(y)}`;

// Puntos de una circunferencia: angulo en grados, 0 = derecha, 90 = arriba.
const pol = (cx, cy, r, g) => [cx + r * Math.cos(g * Math.PI / 180), cy - r * Math.sin(g * Math.PI / 180)];

/** Festoneado: n lobulos sobre el arco de radio r. curvos = arcos, si no puntas. */
function lobulos(r, n, curvos, hundido = 0) {
  const pts = [];
  for (let k = 0; k <= n; k++) pts.push(pol(CX, SPR, r, 180 - (k * 180) / n));
  if (curvos) {
    const rl = r * Math.sin(Math.PI / (2 * n));
    return pts.slice(1).map(p => `A${r2(rl)},${r2(rl)} 0 0 1 ${P(...p)}`).join(' ');
  }
  const rp = r * Math.cos(Math.PI / (2 * n)) - hundido;
  let d = '';
  for (let k = 0; k < n; k++) {
    d += ` L${P(...pol(CX, SPR, rp, 180 - (180 * (k + 0.5)) / n))} L${P(...pts[k + 1])}`;
  }
  return d.trim();
}

const ARCOS = [];
const arco = (id, nombre, inicioO, dO, inicioI, dI) => ARCOS.push({ id, nombre, inicioO, dO, inicioI, dI });

// 1. Medio punto
arco('medio-punto', 'Arco de medio punto',
  [XO0, SPR], `A${RO},${RO} 0 0 1 ${P(XO1, SPR)}`,
  [XI0, SPR], `A${RI},${RI} 0 0 1 ${P(XI1, SPR)}`);

// 2. Peraltado: medio punto subido 15 sobre la imposta
{
  const y = SPR - 15;
  arco('peraltado', 'Arco peraltado',
    [XO0, y], `A${RO},${RO} 0 0 1 ${P(XO1, y)}`,
    [XI0, y], `A${RI},${RI} 0 0 1 ${P(XI1, y)}`);
}

// 3. Escarzano (rebajado): segmento de circulo con flecha 12
{
  const f = 12, c = 2 * RI;
  const R = (c * c / 4 + f * f) / (2 * f);
  const cy = SPR + (R - f);
  const Ro = R + T;
  const yo = cy - Math.sqrt(Ro * Ro - (CX - XO0) ** 2);
  arco('escarzano', 'Arco escarzano',
    [XO0, yo], `A${r2(Ro)},${r2(Ro)} 0 0 1 ${P(XO1, yo)}`,
    [XI0, SPR], `A${r2(R)},${r2(R)} 0 0 1 ${P(XI1, SPR)}`);
}

// 4. Apuntado: dos arcos de radio = la luz, centrados en la imposta opuesta
{
  const R = 2 * RI, Ro = R + T;
  const ap = SPR - Math.sqrt(R * R - RI * RI);
  const apo = SPR - Math.sqrt(Ro * Ro - RI * RI);
  arco('apuntado', 'Arco apuntado',
    [XO0, SPR], `A${Ro},${Ro} 0 0 1 ${P(CX, apo)} A${Ro},${Ro} 0 0 1 ${P(XO1, SPR)}`,
    [XI0, SPR], `A${R},${R} 0 0 1 ${P(CX, ap)} A${R},${R} 0 0 1 ${P(XI1, SPR)}`);
}

// 5. Herradura: mas de media circunferencia, centro por encima de la imposta
{
  const cy = SPR - 13, a = 30;
  const [xi1, yi1] = pol(CX, cy, RI, -a), [xi0, yi0] = pol(CX, cy, RI, 180 + a);
  const [xo1, yo1] = pol(CX, cy, RO, -a), [xo0, yo0] = pol(CX, cy, RO, 180 + a);
  arco('herradura', 'Arco de herradura',
    [xo0, yo0], `A${RO},${RO} 0 1 1 ${P(xo1, yo1)}`,
    [xi0, yi0], `A${RI},${RI} 0 1 1 ${P(xi1, yi1)}`);
}

// 6. Herradura apuntado
{
  const cy = SPR - 13, a = 30, d = 15;
  const [xi0, yi0] = pol(CX, cy, RI, 180 + a), [xi1, yi1] = pol(CX, cy, RI, -a);
  const [xo0, yo0] = pol(CX, cy, RO, 180 + a), [xo1, yo1] = pol(CX, cy, RO, -a);
  const R = Math.hypot(xi1 - (CX - d), yi1 - cy), Ro = Math.hypot(xo1 - (CX - d), yo1 - cy);
  const ap = cy - Math.sqrt(R * R - d * d), apo = cy - Math.sqrt(Ro * Ro - d * d);
  arco('herradura-apuntado', 'Arco de herradura apuntado',
    [xo0, yo0], `A${r2(Ro)},${r2(Ro)} 0 0 1 ${P(CX, apo)} A${r2(Ro)},${r2(Ro)} 0 0 1 ${P(xo1, yo1)}`,
    [xi0, yi0], `A${r2(R)},${r2(R)} 0 0 1 ${P(CX, ap)} A${r2(R)},${r2(R)} 0 0 1 ${P(xi1, yi1)}`);
}

// 7. Carpanel: tres centros (riñones de radio rr y clave de radio Rc)
{
  const f = 17, rr = 15, dx = RI - rr;
  const Rc = (dx * dx + f * f - rr * rr) / (2 * (f - rr));
  const cy = SPR - f + Rc, cxr = XI0 + rr;
  const dist = Math.hypot(cxr - CX, SPR - cy);
  const u = [(cxr - CX) / dist, (SPR - cy) / dist];
  const t = R => [CX + R * u[0], cy + R * u[1]];
  const ti = t(Rc), to = t(Rc + T);
  arco('carpanel', 'Arco carpanel',
    [XO0, SPR], `A${rr + T},${rr + T} 0 0 1 ${P(...to)} A${r2(Rc + T)},${r2(Rc + T)} 0 0 1 ${P(2 * CX - to[0], to[1])} A${rr + T},${rr + T} 0 0 1 ${P(XO1, SPR)}`,
    [XI0, SPR], `A${rr},${rr} 0 0 1 ${P(...ti)} A${r2(Rc)},${r2(Rc)} 0 0 1 ${P(2 * CX - ti[0], ti[1])} A${rr},${rr} 0 0 1 ${P(XI1, SPR)}`);
}

// 8. Conopial: convexo en los riñones, cóncavo en la clave y punta arriba
arco('conopial', 'Arco conopial',
  [XO0, SPR], 'C15,50 22,39 32,36.5 C38,35 46,27 50,18 C54,27 62,35 68,36.5 C78,39 85,50 85,75',
  [XI0, SPR], 'C25,55 30,46 38,44 C43,42.5 47,36 50,28 C53,36 57,42.5 62,44 C70,46 75,55 75,75');

// 9. Trilobulado
arco('trilobulado', 'Arco trilobulado',
  [XO0, SPR], lobulos(RO, 3, true),
  [XI0, SPR], lobulos(RI, 3, true));

// 10. Polilobulado (cinco lobulos)
arco('polilobulado', 'Arco polilobulado',
  [XO0, SPR], lobulos(RO, 5, true),
  [XI0, SPR], lobulos(RI, 5, true));

// 11. Angrelado: lobulos acabados en punta
arco('angrelado', 'Arco angrelado',
  [XO0, SPR], lobulos(RO, 5, false, 5),
  [XI0, SPR], lobulos(RI, 5, false, 4));

// 12. Parabolico
arco('parabolico', 'Arco parabólico',
  [XO0, SPR], `Q${P(CX, SPR - 2 * 55)} ${P(XO1, SPR)}`,
  [XI0, SPR], `Q${P(CX, SPR - 2 * 45)} ${P(XI1, SPR)}`);

const d = a => {
  const sub = (x, y, cmds) => `M${P(x, BASE)} L${P(x, y)} ${cmds} L${P(2 * CX - x, BASE)} Z`;
  return sub(a.inicioO[0], a.inicioO[1], a.dO) + ' ' + sub(a.inicioI[0], a.inicioI[1], a.dI);
};

const PIEDRA = '#C9B08C', BORDE = '#7E6646';
const cuerpo = (a, dx = 0, dy = 0) =>
  `<path transform="translate(${dx} ${dy})" fill-rule="evenodd" d="${d(a)}" fill="${PIEDRA}" stroke="${BORDE}" stroke-width="1.6" stroke-linejoin="round"/>` +
  `<path transform="translate(${dx} ${dy})" d="M6,${BASE} H94" stroke="${BORDE}" stroke-width="2" stroke-linecap="round" opacity=".55"/>`;

mkdirSync(SALIDA, { recursive: true });
for (const a of ARCOS) {
  writeFileSync(join(SALIDA, a.id + '.svg'),
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H + 4}" viewBox="0 0 ${W} ${H + 4}" role="img" aria-label="${a.nombre}">${cuerpo(a)}</svg>\n`);
}

// Lamina: 4 columnas x 3 filas, sin nombres
const COLS = 4, FILAS = Math.ceil(ARCOS.length / COLS), PX = 118, PY = 150, M = 12;
const AN = M * 2 + COLS * PX - (PX - W), AL = M * 2 + FILAS * PY - (PY - (H + 4));
const zonas = [];
let piezas = '';
ARCOS.forEach((a, i) => {
  const c = i % COLS, f = Math.floor(i / COLS);
  const dx = M + c * PX, dy = M + f * PY;
  piezas += cuerpo(a, dx, dy);
  zonas.push({ ficha: a.id, x: r2(((dx + W / 2) / AN) * 100), y: r2(((dy + (H + 4) / 2) / AL) * 100), w: r2((W / AN) * 100), h: r2(((H + 4) / AL) * 100) });
});
writeFileSync(join(SALIDA, 'lamina.svg'),
  `<svg xmlns="http://www.w3.org/2000/svg" width="${AN}" height="${AL}" viewBox="0 0 ${AN} ${AL}" role="img" aria-label="Lámina con doce tipos de arco sin nombres">${piezas}</svg>\n`);
// Las zonas son la única fuente de verdad: se vuelcan en el tema.
const TEMA = join(RAIZ, 'public/data/recursos/tema3.json');
const tema = JSON.parse(readFileSync(TEMA, 'utf8'));
tema.mapas = [{ id: 'arcos', titulo: 'Lámina con doce tipos de arco sin nombres', imagen: 'img/rt/arcos/lamina.svg', zonas }];

// Preguntas de examen: las de imagen y época salen de las fichas; el resto van a mano.
const sinMarcas = t => t.replace(/\*+/g, '');
const EPOCAS = { romano: 'Roma', visigodo: 'Época visigoda', islamico: 'Al-Ándalus', gotico: 'Gótico', moderno: 'Edad Moderna' };

const otros = (f, n) => {
  const pool = tema.fichas.filter(x => x.id !== f.id);
  const mismo = pool.filter(x => x.grupo === f.grupo), resto = pool.filter(x => x.grupo !== f.grupo);
  return [...mismo, ...resto].slice(0, n).map(x => x.nombre);
};

const preguntas = [];
for (const f of tema.fichas) {
  preguntas.push({
    id: 't3-img-' + f.id,
    origen: 'temario',
    resumen: 'Reconocer: ' + f.nombre,
    img: f.fotos[0],
    pregunta: '¿Qué arco es este?',
    opciones: [f.nombre, ...otros(f, 3)],
    explicacion: sinMarcas(f.clave)
  });
  preguntas.push({
    id: 't3-cuando-' + f.id,
    origen: 'temario',
    resumen: 'Cuándo: ' + f.nombre,
    pregunta: `¿De qué época es el ${f.nombre.charAt(0).toLowerCase() + f.nombre.slice(1)}?`,
    opciones: [EPOCAS[f.periodo], ...Object.values(EPOCAS).filter(e => e !== EPOCAS[f.periodo]).slice(0, 3)],
    explicacion: `${f.nombre}: ${f.cuando}. ${f.donde}.`
  });
}

const MANO = [
  ['t3-clave', 'La clave del arco', '¿Cómo se llama la dovela central del arco, la que lo cierra?', ['La clave', 'El salmer', 'La imposta', 'La jamba'], 'La clave es la dovela central y la última que se coloca: cierra el arco.'],
  ['t3-dovela', 'Las dovelas', '¿Cómo se llaman las piedras en forma de cuña con las que se construye el arco?', ['Dovelas', 'Sillares', 'Jambas', 'Impostas'], 'El arco se forma con dovelas, piedras en forma de cuña que se sostienen entre sí.'],
  ['t3-luz', 'La luz del arco', '¿Cómo se llama la distancia entre los dos apoyos de un arco?', ['La luz', 'La flecha', 'La rosca', 'El intradós'], 'La luz es la anchura que salva el arco, de apoyo a apoyo.'],
  ['t3-flecha', 'La flecha del arco', '¿Cómo se llama la altura que hay desde la imposta hasta la clave?', ['La flecha', 'La luz', 'La rosca', 'La enjuta'], 'La flecha es la altura del arco, medida desde la línea de imposta hasta la clave.'],
  ['t3-intrados', 'Intradós y extradós', '¿Cómo se llama la cara interior del arco, la que se ve desde abajo?', ['El intradós', 'El extradós', 'La enjuta', 'El salmer'], 'El intradós es la superficie interior del arco; el extradós, la exterior.'],
  ['t3-gotico', 'El arco del Gótico', '¿Qué arco es el característico de la arquitectura gótica?', ['El arco apuntado', 'El arco de medio punto', 'El arco de herradura', 'El arco carpanel'], 'El arco apuntado reparte el empuje hacia abajo y permite subir las catedrales góticas.'],
  ['t3-romano', 'El arco romano y románico', '¿Qué arco es propio de Roma y se repite después en el Románico?', ['El arco de medio punto', 'El arco apuntado', 'El arco conopial', 'El arco angrelado'], 'El medio punto es media circunferencia exacta: el arco romano y románico por excelencia.'],
  ['t3-califal', 'El arco visigodo y califal', '¿Qué arco usaron los visigodos y después el arte califal de Córdoba?', ['El arco de herradura', 'El arco carpanel', 'El arco conopial', 'El arco parabólico'], 'El arco de herradura pasa de media circunferencia; es visigodo y luego califal.'],
  ['t3-mas-media', 'Más de media circunferencia', '¿Qué arco abarca más de media circunferencia?', ['El arco de herradura', 'El arco escarzano', 'El arco de medio punto', 'El arco carpanel'], 'La herradura se cierra por abajo: su base es más estrecha que su parte central.'],
  ['t3-menos-media', 'Menos de media circunferencia', '¿Qué arco abarca menos de media circunferencia y queda achatado?', ['El arco escarzano', 'El arco de herradura', 'El arco peraltado', 'El arco apuntado'], 'El escarzano o rebajado es un segmento de circunferencia con el centro por debajo de la imposta.'],
  ['t3-tres-centros', 'El arco de tres centros', '¿Qué arco se traza con tres centros?', ['El arco carpanel', 'El arco apuntado', 'El arco de medio punto', 'El arco escarzano'], 'El carpanel tiene riñones muy curvos y la clave casi plana: parece un asa de cesta.'],
  ['t3-contracurva', 'Curva y contracurva', '¿Qué arco combina curva y contracurva y acaba en punta?', ['El arco conopial', 'El arco carpanel', 'El arco trilobulado', 'El arco peraltado'], 'El conopial es convexo abajo y cóncavo arriba, con punta en la clave. Es gótico tardío.'],
  ['t3-angrelado-dif', 'Angrelado frente a polilobulado', '¿En qué se diferencia el arco angrelado del polilobulado?', ['En que sus lóbulos acaban en punta', 'En que tiene siempre tres lóbulos', 'En que se cierra por abajo', 'En que no lleva jambas'], 'El angrelado es un lobulado con los lóbulos apuntados: el intradós queda dentado.'],
  ['t3-gaudi', 'El arco de Gaudí', '¿Qué arco empleó Gaudí en el Modernismo?', ['El arco parabólico', 'El arco conopial', 'El arco de herradura', 'El arco escarzano'], 'El parabólico sube sin aristas y es el más estable; Gaudí lo usa en sus obras.'],
  ['t3-almohade', 'El arco almohade', '¿Qué arco es propio del arte almohade?', ['El arco de herradura apuntado', 'El arco de medio punto', 'El arco carpanel', 'El arco parabólico'], 'Los almohades cierran el arco por abajo como la herradura, pero rematan la clave en punta.'],
  ['t3-trilobulado-n', 'Los lóbulos del trilobulado', '¿Cuántos lóbulos tiene un arco trilobulado?', ['Tres', 'Dos', 'Cinco', 'Siete'], 'Trilobulado: tres lóbulos en el intradós. Con más de tres se llama polilobulado.'],
  ['t3-peraltado-dif', 'Peraltado frente a medio punto', '¿En qué se diferencia el arco peraltado del de medio punto?', ['En que sube un tramo recto antes de curvarse', 'En que es más ancho que alto y queda achatado', 'En que acaba en punta en la clave del arco', 'En que se traza con tres centros distintos'], 'El peraltado arranca por encima de la imposta: queda más alto que ancho.']
];
for (const [id, res, pregunta, opciones, explicacion] of MANO) {
  preguntas.push({ id, origen: 'temario', resumen: res, pregunta, opciones, explicacion });
}
tema.preguntas = preguntas;
writeFileSync(TEMA, JSON.stringify(tema, null, 1) + String.fromCharCode(10));
console.log('arcos:', ARCOS.length, 'lamina', AN + 'x' + AL);
