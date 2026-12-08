import { store } from './store.js';
import { cargarCatalogo, asignatura, preguntasDe, indice, proximoExamen, fecha } from './data.js';
import { MODOS, base, crear, estado, posCorrecta, resultado, finalizar, mejor } from './quiz.js';
import { esc, icon, LETRAS, nota, cuando, momento, plural, listaTemas, dialogo, panel, anunciar } from './ui.js';

const $main = document.getElementById('main');
const $top = document.getElementById('top');
const $tabs = document.getElementById('tabbar');
let cat = null;
let token = 0;
let vista = null;
let ctx = {};

const ACENTOS = {
  fosforito: { n: 'Subrayador', dark: '#F4D24C', light: '#F2CC33' },
  azul: { n: 'Azul', dark: '#8DB0FF', light: '#2F5BD3' },
  menta: { n: 'Menta', dark: '#6BDDB8', light: '#0F7D67' },
  lila: { n: 'Lila', dark: '#BDA6FF', light: '#6A47CB' },
  grafito: { n: 'Grafito', dark: '#EEF0F3', light: '#1E222A' }
};
const ORIGEN = { clase: 'De clase', temario: 'Del temario', ampliada: 'Ampliada' };
const SECCIONES = [
  { id: 'inicio', h: '#/', t: 'Inicio', i: 'house' },
  { id: 'progreso', h: '#/progreso', t: 'Progreso', i: 'chart-line-up' },
  { id: 'ajustes', h: '#/ajustes', t: 'Ajustes', i: 'gear-six' }
];
const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const mq = matchMedia('(prefers-color-scheme: light)');

function temaReal(t) {
  return t === 'auto' ? (mq.matches ? 'light' : 'dark') : t;
}

function acento() {
  const b = store.ajustes().boli;
  return ACENTOS[b] ? b : 'fosforito';
}

function aplicarTema() {
  const t = temaReal(store.ajustes().tema);
  const h = document.documentElement;
  h.dataset.theme = t;
  h.dataset.accent = acento();
  document.querySelector('meta[name="theme-color"]').content = t === 'light' ? '#ECEEF3' : '#0C0F15';
}
mq.addEventListener('change', () => { if (store.ajustes().tema === 'auto') aplicarTema(); });

const marca = `<a class="brand" href="#/" aria-label="Aspa, ir al inicio"><svg class="mark" viewBox="0 0 256 256" aria-hidden="true"><use href="#i-aspa"/></svg><span>Aspa</span></a>`;

function cabecera({ seccion, back, test }) {
  if (test) {
    $top.innerHTML = `<div class="wrap">${test.izq}<span class="tt">${test.centro}</span><div class="top-right">${test.der || ''}</div></div>`;
  } else {
    const dnav = `<nav class="dnav glass" aria-label="Secciones">${SECCIONES.map(s => `<a href="${s.h}" ${s.id === seccion ? 'aria-current="page"' : ''}>${icon(s.i, 'i-sm')}${s.t}</a>`).join('')}</nav>`;
    const atras = back ? `<a class="sq btn-glass" href="${back.h}" aria-label="Volver a ${esc(back.t)}">${icon('arrow-left')}</a>` : '';
    $top.innerHTML = `<div class="wrap">${atras}<span class="${back ? 'brand-wrap has-back' : 'brand-wrap'}">${marca}</span><div class="top-right">${dnav}</div></div>`;
  }
  $tabs.hidden = !!test;
  if (!test) {
    $tabs.innerHTML = SECCIONES.map(s => `<a href="${s.h}" ${s.id === seccion ? 'aria-current="page"' : ''}>${icon(s.i)}<span>${s.t}</span></a>`).join('');
  }
}

function render(html) {
  $main.innerHTML = html;
}

function enfocar(sel = 'h1') {
  const el = $main.querySelector(sel);
  if (el) {
    if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
    el.focus({ preventScroll: true });
  }
}

function estadoCarga() {
  render(`<div class="wrap loading" role="status">Cargando…</div>`);
}

function estadoError() {
  cabecera({ seccion: 'inicio' });
  render(`<div class="wrap state"><h1>No se han podido cargar las preguntas</h1><p>Comprueba tu conexión a internet y vuelve a intentarlo.</p><button class="btn btn-primary" data-act="reintentar">${icon('arrow-counter-clockwise')}Reintentar</button></div>`);
}

function noEncontrado() {
  cabecera({ seccion: 'inicio', back: { h: '#/', t: 'Inicio' } });
  render(`<div class="wrap state"><h1>Esta página no existe</h1><p>Puede que el enlace esté incompleto. Vuelve al inicio para elegir una asignatura.</p><a class="btn btn-primary" href="#/">Ir al inicio</a></div>`);
}

function saludo() {
  const h = new Date().getHours();
  return h >= 6 && h < 14 ? 'Buenos días' : h >= 14 && h < 21 ? 'Buenas tardes' : 'Buenas noches';
}

function chipFecha(iso) {
  const d = fecha(iso);
  return `<span class="datechip" aria-hidden="true"><b>${d.getDate()}</b><span>${MESES[d.getMonth()]}</span></span>`;
}

function relativo(iso) {
  return cuando(iso).split(',')[0];
}

function tarjetaSesion(s) {
  if (!s) return '';
  const r = s.resp.filter(x => x != null).length;
  const pct = Math.round((r / s.items.length) * 100);
  return `<article class="glass resume" aria-labelledby="rs-t">
    <div class="resume-top"><span class="tile tile-ac">${icon('play')}</span><div><b id="rs-t">Sigue donde lo dejaste</b><span>${esc(s.titulo)}, ${esc(s.contexto)}</span></div></div>
    <div class="bar" aria-hidden="true"><i style="width:${pct}%"></i></div>
    <div class="bar-txt"><span>${r} de ${s.items.length} respondidas</span><span>${pct}%</span></div>
    <div class="row-btns"><a class="btn btn-primary" href="#/test">Continuar</a><button class="btn btn-glass" data-act="descartar">Descartar</button></div>
  </article>`;
}

async function vInicio() {
  cabecera({ seccion: 'inicio' });
  const s = store.sesion();
  const prox = proximoExamen(cat);
  const totales = await Promise.all(cat.asignaturas.map(a => preguntasDe(a, a.temas.map(t => t.id)).then(q => q.length)));
  let examen = '';
  if (prox) {
    const { a, e } = prox;
    const enCurso = s && s.modo === 'simulacro' && s.ref === e.id;
    examen = `<section class="sec" aria-labelledby="px-t"><h2 class="sec-t" id="px-t">Próximo examen</h2>
      <article class="glass exam-card">
        <div class="exam-top">${chipFecha(e.fecha)}<div class="info"><h3>${esc(e.titulo)}</h3><p>${esc(a.nombreCompleto)}</p></div></div>
        <div class="tags start"><span class="tag ac">${esc(relativo(e.fecha))}</span><span class="tag">${esc(listaTemas(a, e.temas))}</span><span class="tag">${e.preguntasSimulacro} preguntas</span></div>
        <div class="btns"><button class="btn btn-primary" data-start="simulacro" data-asig="${a.id}" data-ref="${e.id}">${enCurso ? 'Continuar simulacro' : 'Hacer simulacro'}</button><a class="btn btn-glass" href="#/${a.id}">Estudiar por partes</a></div>
      </article></section>`;
  }
  const asigs = cat.asignaturas.map((a, k) => `<li><a class="glass subj" href="#/${a.id}"><span class="tile">${icon(a.icono || 'book-open-text')}</span><span class="txt"><b>${esc(a.nombre)}</b><span class="d">${esc(a.nombreCompleto.replace(a.nombre, '').trim().replace(/^./, c => c.toUpperCase()))}</span><span class="m">${plural(a.temas.length, 'tema', 'temas')}, ${totales[k]} preguntas</span></span>${icon('caret-right', 'i-sm chev')}</a></li>`).join('');
  const hist = store.historial();
  const conFallos = cat.asignaturas.map(a => ({ a, n: Object.keys(store.falladas(a.id)).length })).filter(x => x.n);
  const nf = conFallos.reduce((t, x) => t + x.n, 0);
  const tFallos = nf ? (conFallos.length === 1
    ? `<button class="glass qt" data-start="falladas" data-asig="${conFallos[0].a.id}" data-ref=""><span class="tile">${icon('arrow-counter-clockwise')}</span><b>${nf}</b><span>falladas por repasar</span></button>`
    : `<a class="glass qt" href="#/progreso"><span class="tile">${icon('arrow-counter-clockwise')}</span><b>${nf}</b><span>falladas por repasar</span></a>`) : '';
  const tUlt = hist.length ? `<a class="glass qt" href="#/progreso"><span class="tile">${icon('chart-line-up')}</span><b class="${hist[0].nota >= 5 ? 'good' : 'bad'}">${nota(hist[0].nota)}</b><span>último resultado</span></a>` : '';
  const atajos = tFallos || tUlt ? `<section class="sec" aria-labelledby="at-t"><h2 class="sec-t" id="at-t">Tu repaso</h2><div class="quick">${tFallos}${tUlt}</div></section>` : '';
  const asignaturas = `<section class="sec" aria-labelledby="as-t"><h2 class="sec-t" id="as-t">Asignaturas</h2><ul class="cards">${asigs}</ul></section>`;
  render(`<div class="wrap page">
    <header class="hero"><p class="hello">${saludo()}</p><h1>¿Qué repasamos hoy?</h1></header>
    <div class="home-grid"><div>${tarjetaSesion(s)}${examen}</div><div>${atajos}${asignaturas}</div></div>
  </div>`);
}

async function vAsignatura(id, tab) {
  const a = asignatura(id);
  if (!a) return noEncontrado();
  cabecera({ seccion: 'inicio', back: { h: '#/', t: 'Inicio' } });
  estadoCarga();
  const qs = await preguntasDe(a, a.temas.map(t => t.id));
  const cuenta = (ids, soloBase) => qs.filter(q => ids.includes(q.tema) && (!soloBase || base(q))).length;
  const s = store.sesion();
  const nf = Object.keys(store.falladas(a.id)).length;
  const meta = (m, ref) => {
    if (s && s.asig === a.id && s.modo === m && (s.ref || '') === (ref || '')) {
      return `<span class="meta ac"><b>${s.resp.filter(r => r != null).length}/${s.items.length}</b>a medias</span>`;
    }
    const b = mejor(a.id, m, ref);
    return b ? `<span class="meta"><b>${nota(b.nota)}</b>tu mejor</span>` : icon('caret-right', 'i-sm chev');
  };
  const fila = (m, ref, ic, desc) => `<li><button class="row" data-start="${m}" data-asig="${a.id}" data-ref="${ref}"><span class="tile">${icon(ic)}</span><span class="txt"><span class="name">${esc(MODOS[m].nombre)}</span><span class="desc">${esc(desc)}</span></span>${meta(m, ref)}</button></li>`;

  const examenes = a.examenes.length ? a.examenes.map(e => {
    const nb = cuenta(e.temas, true);
    const nt = cuenta(e.temas, false);
    return `<article class="glass group"><div class="group-head">${chipFecha(e.fecha)}<div class="info"><h3>${esc(e.titulo)}</h3><p>${esc(relativo(e.fecha))}, ${esc(listaTemas(a, e.temas).toLowerCase())}</p></div></div>
      <ul class="rows">
        ${fila('simulacro', e.id, 'timer', `${e.preguntasSimulacro} preguntas al azar, nota al final`)}
        ${fila('estudio', e.id, 'list-checks', `Las ${nb} preguntas, corregidas una a una`)}
        ${fila('ampliado', e.id, 'stack', `${nt} preguntas: las ${nb} y ${nt - nb} extra`)}
      </ul></article>`;
  }).join('') : `<article class="glass group"><p class="empty">Todavía no hay exámenes programados.</p></article>`;

  const temas = a.temas.map(t => {
    const nb = cuenta([t.id], true);
    const nt = cuenta([t.id], false);
    return `<article class="glass group"><div class="group-head"><span class="tnum">${t.numero}</span><div class="info"><h3>${esc(t.titulo)}</h3><p>${plural(nb, 'pregunta', 'preguntas')}${nt > nb ? ` y ${nt - nb} extra` : ''}</p></div></div>
      <ul class="rows">
        ${fila('tema', t.id, 'list-checks', 'Las preguntas del tema')}
        ${nt > nb ? fila('tema-ampliado', t.id, 'stack', 'Con las preguntas extra') : ''}
      </ul></article>`;
  }).join('');

  const repasar = nf ? `<section class="sec sub-rp" aria-labelledby="rp-t"><h2 class="sec-t" id="rp-t">Repasar</h2><article class="glass group"><ul class="rows"><li><button class="row" data-start="falladas" data-asig="${a.id}" data-ref=""><span class="tile">${icon('arrow-counter-clockwise')}</span><span class="txt"><span class="name">Preguntas falladas</span><span class="desc">Salen de aquí cuando las aciertas</span></span>${s && s.asig === a.id && s.modo === 'falladas' ? `<span class="meta ac"><b>${s.resp.filter(r => r != null).length}/${s.items.length}</b>a medias</span>` : `<span class="meta"><b>${nf}</b>${nf === 1 ? 'pregunta' : 'preguntas'}</span>`}</button></li></ul></article></section>` : '';

  const enTemas = tab === 'temas';
  render(`<div class="wrap page">
    <div class="subject-head">
      <h1>${esc(a.nombre)}</h1>
      <p class="lead">${esc(a.nombreCompleto)}</p>
      <nav class="seg glass tabs" aria-label="Ver por"><a href="#/${a.id}" ${enTemas ? '' : 'aria-current="page"'}>Exámenes</a><a href="#/${a.id}/temas" ${enTemas ? 'aria-current="page"' : ''}>Temas</a></nav>
    </div>
    <div class="subject-cols">
      <section data-tab="examenes" class="${enTemas ? '' : 'on'}" aria-labelledby="ex-t"><h2 class="col-title" id="ex-t">Exámenes</h2>${examenes}</section>
      <section data-tab="temas" class="${enTemas ? 'on' : ''}" aria-labelledby="te-t"><h2 class="col-title" id="te-t">Temas</h2>${temas}</section>
      ${repasar}
    </div>
  </div>`);
}

function vProgreso() {
  cabecera({ seccion: 'progreso' });
  const hist = store.historial();
  const bloques = cat.asignaturas.map(a => {
    const h = hist.filter(x => x.asig === a.id);
    const nf = Object.keys(store.falladas(a.id)).length;
    if (!h.length && !nf) return '';
    const sims = h.filter(x => x.modo === 'simulacro');
    const media = sims.length ? sims.reduce((t, x) => t + x.nota, 0) / sims.length : null;
    const filas = h.slice(0, 12).map(x => `<li class="row static"><span class="score-chip ${x.nota >= 5 ? 'good' : 'bad'}">${nota(x.nota)}</span><span class="txt"><span class="name">${esc(x.titulo)}</span><span class="desc">${esc(x.contexto)}</span></span><span class="meta">${esc(momento(x.fecha))}<br>${x.ok} de ${x.n}</span></li>`).join('');
    return `<section class="sec" aria-labelledby="pg-${a.id}">
      <div class="sec-head"><h2 class="sec-t" id="pg-${a.id}">${esc(a.nombre)}</h2>${media != null ? `<span>Media de simulacros: ${nota(Math.round(media * 100) / 100)}</span>` : ''}</div>
      ${nf ? `<article class="glass group"><ul class="rows"><li><button class="row" data-start="falladas" data-asig="${a.id}" data-ref=""><span class="tile">${icon('arrow-counter-clockwise')}</span><span class="txt"><span class="name">Repasar las falladas</span><span class="desc">${plural(nf, 'pregunta pendiente', 'preguntas pendientes')}</span></span>${icon('caret-right', 'i-sm chev')}</button></li></ul></article>` : ''}
      ${filas ? `<article class="glass group"><ul class="rows plain">${filas}</ul></article>` : ''}
    </section>`;
  }).join('');
  render(`<div class="wrap page"><div class="narrow">
    <h1>Tu progreso</h1>
    <p class="lead">Tus notas y las preguntas que te quedan por dominar. Se guardan solo en este dispositivo.</p>
    ${bloques || `<div class="glass group sec"><div class="state" style="padding:var(--s7) var(--s4)"><h2>Aún no hay nada por aquí</h2><p>Cuando termines tu primer test verás aquí tu nota.</p><a class="btn btn-primary" href="#/">Elegir un test</a></div></div>`}
  </div></div>`);
}

function hojaGrid(s, idx, { interactiva, corregida }) {
  const n = s.items.length;
  let out = '';
  for (let b = 0; b < n; b += 10) {
    const cols = s.items.slice(b, b + 10);
    let h = `<div class="grid" role="presentation"><span></span>`;
    cols.forEach((_, j) => {
      const k = b + j;
      const cur = !corregida && k === s.i ? ' cur' : '';
      h += interactiva
        ? `<button class="h${cur}" data-go="${k}" aria-label="Ir a la pregunta ${k + 1}">${k + 1}</button>`
        : `<span class="h${cur}">${k + 1}</span>`;
    });
    for (let c = cols.length; c < 10; c++) h += `<span></span>`;
    for (let p = 0; p < 4; p++) {
      h += `<span class="l">${LETRAS[p]}</span>`;
      cols.forEach((it, j) => {
        const k = b + j;
        const q = idx.get(it.id);
        const sel = s.resp[k];
        const ver = corregida || (!MODOS[s.modo].final && sel != null);
        let cls = 'c';
        let mark = '';
        if (sel === p) {
          mark = `<svg aria-hidden="true"><use href="#i-x"/></svg>`;
          cls += ver ? (p === posCorrecta(q, it) ? ' ok' : ' ko') : ' m';
        } else if (ver && p === posCorrecta(q, it)) {
          cls += ' ans';
        }
        h += `<span class="${cls}">${mark}</span>`;
      });
      for (let c = cols.length; c < 10; c++) h += `<span></span>`;
    }
    out += h + '</div>';
  }
  return out;
}

function leyenda(corregida) {
  return corregida
    ? `<div class="legend" aria-hidden="true"><span><i class="lk"></i>Acierto</span><span><i class="lb"></i>Fallo</span><span><i class="la"></i>Correcta</span></div>`
    : `<div class="legend" aria-hidden="true"><span><i class="lm"></i>Tu respuesta</span></div>`;
}

function contar(s, idx) {
  let ok = 0, ko = 0, bl = 0, r = 0;
  s.items.forEach((it, k) => {
    const e = estado(idx.get(it.id), it, s.resp[k]);
    if (e) r++;
    if (e === 'ok') ok++;
    else if (e === 'ko') ko++;
    else if (e === 'bl') bl++;
  });
  return { ok, ko, bl, r, pend: s.items.length - r };
}

function hojaPanel(s, idx) {
  const final = MODOS[s.modo].final;
  const c = contar(s, idx);
  if (s.items.length > 30) {
    const pct = Math.round((c.r / s.items.length) * 100);
    return `<div class="glass sheet"><div class="sheet-head"><b>Tu progreso</b><span>${c.r} de ${s.items.length}</span></div>
      <div class="bar" style="margin:0 var(--s1)"><i style="width:${pct}%"></i></div>
      <div class="tally" style="margin-top:var(--s4)"><div class="k"><b>${c.ok}</b><span>bien</span></div><div class="x"><b>${c.ko}</b><span>mal</span></div><div><b>${c.bl}</b><span>no lo sé</span></div></div></div>`;
  }
  return `<div class="glass sheet"><div class="sheet-head"><b>Hoja de respuestas</b><span>${final ? `${c.r} de ${s.items.length}` : `${c.ok} bien, ${c.ko} mal`}</span></div>
    ${hojaGrid(s, idx, { interactiva: true, corregida: false })}${leyenda(!final)}</div>
    ${final ? `<div class="btns" style="margin-top:var(--s3)"><button class="btn ${c.pend ? 'btn-glass' : 'btn-primary'} btn-block" data-act="corregir">Corregir examen</button></div>` : ''}`;
}

async function vTest() {
  const s = store.sesion();
  if (!s) {
    cabecera({ seccion: 'inicio', back: { h: '#/', t: 'Inicio' } });
    render(`<div class="wrap state"><h1>No tienes ningún test en marcha</h1><p>Elige una asignatura y un modo para empezar.</p><a class="btn btn-primary" href="#/">Ir al inicio</a></div>`);
    return;
  }
  const a = asignatura(s.asig);
  if (!a) return noEncontrado();
  if (!s.items.length) {
    store.setSesion(null);
    cabecera({ seccion: 'inicio', back: { h: `#/${a.id}`, t: a.nombre } });
    render(`<div class="wrap state"><h1>No hay preguntas para repasar</h1><p>Cuando falles alguna pregunta aparecerá aquí para que la repases.</p><a class="btn btn-primary" href="#/${a.id}">Volver a ${esc(a.nombre)}</a></div>`);
    return;
  }
  if (!ctx.idx || ctx.asig !== a.id) {
    estadoCarga();
    ctx = { asig: a.id, idx: await indice(a) };
  }
  pintarTest(s, a);
}

function pintarTest(s, a, foco) {
  const idx = ctx.idx;
  const final = MODOS[s.modo].final;
  const n = s.items.length;
  const it = s.items[s.i];
  const q = idx.get(it.id);
  const sel = s.resp[s.i];
  const est = final ? null : estado(q, it, sel);
  const pc = posCorrecta(q, it);
  const c = contar(s, idx);
  const tema = a.temas.find(t => t.id === q.tema);
  const der = final
    ? `<button class="sq btn-glass sheet-btn" data-act="hoja" aria-label="Ver hoja de respuestas">${icon('grid-four')}</button>`
    : (c.r ? `<button class="pill-btn btn-glass" data-act="terminar">Terminar</button>` : '');
  cabecera({ test: { izq: `<a class="sq btn-glass" href="#/${a.id}" aria-label="Salir del test">${icon('x')}</a>`, centro: `<small>${esc(s.titulo)}</small><b>Pregunta ${s.i + 1} de ${n}</b>`, der } });

  const opciones = it.orden.map((o, p) => {
    let cls = 'opt';
    let extra = '';
    let sr = '';
    let attrs = '';
    if (final) {
      attrs = `aria-pressed="${sel === p}"`;
    } else if (est) {
      attrs = 'aria-disabled="true"';
      if (p === pc) { cls += ' ok'; extra = icon('check', 'st'); sr = '<span class="sr-only"> (respuesta correcta)</span>'; }
      else if (p === sel) { cls += ' ko'; extra = icon('x', 'st'); sr = '<span class="sr-only"> (tu respuesta, incorrecta)</span>'; }
      else cls += ' rest';
    }
    return `<li><button class="${cls}" data-opt="${p}" ${attrs}><span class="k">${LETRAS[p]}</span><span class="v">${esc(q.opciones[o])}${sr}</span>${extra}</button></li>`;
  }).join('');

  let fb = '';
  if (est) {
    const letra = LETRAS[pc];
    const cab = est === 'ok' ? `${icon('check-circle', 'i-sm')}Correcto` : est === 'ko' ? `${icon('x-circle', 'i-sm')}Incorrecto, era la ${letra}` : `${icon('info', 'i-sm')}Era la ${letra}`;
    fb = `<article class="glass fb ${est === 'ok' ? 'good' : est === 'ko' ? 'bad' : 'blank'}"><span class="status">${cab}</span><p>${esc(q.explicacion)}</p></article>`;
  }

  let dock;
  if (final) {
    const ult = s.i === n - 1;
    dock = `${s.i > 0 ? `<button class="btn btn-glass" data-act="anterior" aria-label="Pregunta anterior">${icon('caret-left')}</button>` : ''}
      ${ult ? `<button class="btn btn-primary" data-act="corregir" data-main>Corregir examen</button>` : `<button class="btn btn-primary" data-act="siguiente" data-main>Siguiente${icon('caret-right', 'i-sm')}</button>`}`;
  } else if (est) {
    dock = `<button class="btn btn-primary" data-act="siguiente" data-main>${s.i === n - 1 ? 'Ver resultado' : 'Siguiente'}${icon('caret-right', 'i-sm')}</button>`;
  } else {
    dock = `<button class="btn btn-glass btn-block" data-act="nolose">No lo sé</button>`;
  }

  render(`<div class="wrap quiz">
    <div class="quiz-grid">
      <div class="quiz-main">
        <div class="pbar" role="progressbar" aria-label="Progreso del test" aria-valuemin="1" aria-valuemax="${n}" aria-valuenow="${s.i + 1}"><i style="width:${((s.i + 1) / n) * 100}%"></i></div>
        <article class="glass qcard">
          <div class="tags"><span class="tag">Tema ${tema ? tema.numero : ''}</span><span class="tag${q.origen === 'ampliada' ? ' ac' : ''}">${ORIGEN[q.origen] || ''}</span></div>
          <h1 class="q" id="q" tabindex="-1">${esc(q.pregunta)}</h1>
          <ul class="opts" role="list" aria-labelledby="q">${opciones}</ul>
          ${final && sel != null ? `<button class="link clear" data-act="borrar">${icon('arrow-counter-clockwise', 'i-sm')}Dejar en blanco</button>` : ''}
        </article>
        ${fb}
        <div class="dock"><div class="dock-in">${dock}</div></div>
        <p class="keys">Teclado: <kbd>A</kbd>–<kbd>D</kbd> responder${final ? ', <kbd>←</kbd> <kbd>→</kbd> moverte' : ''}, <kbd>Intro</kbd> seguir</p>
      </div>
      <aside class="quiz-aside" aria-label="Hoja de respuestas">${hojaPanel(s, idx)}</aside>
    </div>
  </div>`);

  if (foco === 'pregunta') {
    scrollTo({ top: 0 });
    enfocar('#q');
  } else if (foco === 'feedback') {
    const f = $main.querySelector('.fb');
    const m = $main.querySelector('[data-main]');
    if (m) m.focus({ preventScroll: true });
    if (f) f.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  } else if (foco) {
    const el = $main.querySelector(foco);
    if (el) el.focus({ preventScroll: true });
  }
}

function abrirHoja() {
  const s = store.sesion();
  if (!s) return;
  const c = contar(s, ctx.idx);
  panel(`<div class="dlg-head"><h2 id="hj-t">Hoja de respuestas</h2><button class="sq btn-glass" data-close aria-label="Cerrar">${icon('x')}</button></div>
    <p class="small muted" style="margin:0 var(--s1) var(--s3)">Toca un número para ir a esa pregunta. Llevas ${c.r} de ${s.items.length}.</p>
    <div class="sheet">${hojaGrid(s, ctx.idx, { interactiva: true, corregida: false })}${leyenda(false)}</div>
    <div class="btns"><button class="btn ${c.pend ? 'btn-glass' : 'btn-primary'} btn-block" data-act="corregir">Corregir examen</button></div>`, 'sheet-dlg', (e, d) => {
    const g = e.target.closest('[data-go]');
    if (g) { d.close(); irA(+g.dataset.go); }
    if (e.target.closest('[data-act="corregir"]')) { d.close(); corregir(); }
  });
}

function irA(k) {
  const s = store.sesion();
  if (!s || k < 0 || k >= s.items.length) return;
  if (!MODOS[s.modo].final && s.resp[k] == null && k !== s.resp.findIndex(r => r == null)) return;
  s.i = k;
  store.setSesion(s);
  pintarTest(s, asignatura(s.asig), 'pregunta');
}

function responder(p) {
  const s = store.sesion();
  if (!s) return;
  const a = asignatura(s.asig);
  const it = s.items[s.i];
  const q = ctx.idx.get(it.id);
  if (MODOS[s.modo].final) {
    s.resp[s.i] = p;
    store.setSesion(s);
    pintarTest(s, a, `[data-opt="${p}"]`);
    anunciar(`Has marcado la ${LETRAS[p]}.`);
    return;
  }
  if (s.resp[s.i] != null) return;
  s.resp[s.i] = p;
  const est = estado(q, it, p);
  store.marcar(s.asig, q.id, est === 'ok');
  store.setSesion(s);
  pintarTest(s, a, 'feedback');
  const letra = LETRAS[posCorrecta(q, it)];
  anunciar(est === 'ok' ? 'Correcto.' : est === 'ko' ? `Incorrecto. La respuesta correcta es la ${letra}.` : `La respuesta correcta es la ${letra}.`);
}

function siguiente() {
  const s = store.sesion();
  if (!s) return;
  const final = MODOS[s.modo].final;
  if (!final && s.resp[s.i] == null) return;
  if (final) {
    if (s.i < s.items.length - 1) { s.i++; store.setSesion(s); pintarTest(s, asignatura(s.asig), 'pregunta'); }
    else corregir();
    return;
  }
  let k = s.resp.findIndex((r, j) => r == null && j > s.i);
  if (k === -1) k = s.resp.findIndex(r => r == null);
  if (k === -1) return terminar(true);
  s.i = k;
  store.setSesion(s);
  pintarTest(s, asignatura(s.asig), 'pregunta');
}

function anterior() {
  const s = store.sesion();
  if (!s || s.i === 0) return;
  s.i--;
  store.setSesion(s);
  pintarTest(s, asignatura(s.asig), 'pregunta');
}

async function corregir() {
  const s = store.sesion();
  if (!s) return;
  const pend = s.resp.filter(r => r == null).length;
  const ok = await dialogo(pend
    ? { titulo: `Te ${pend === 1 ? 'queda 1 pregunta' : `quedan ${pend} preguntas`} sin responder`, texto: 'Contarán como en blanco: ni suman ni restan.', si: 'Corregir ahora', no: 'Seguir respondiendo' }
    : { titulo: '¿Corregir el examen?', texto: `Has respondido las ${s.items.length} preguntas.`, si: 'Corregir', no: 'Revisar respuestas' });
  if (!ok) return;
  finalizar(s, ctx.idx);
  location.hash = '#/resultado';
}

async function terminar(directo) {
  const s = store.sesion();
  if (!s) return;
  const r = s.resp.filter(x => x != null).length;
  if (!directo) {
    const ok = await dialogo({ titulo: '¿Terminar el test?', texto: `Se corregirán las ${r} preguntas que has respondido. Las demás no cuentan.`, si: 'Terminar y ver nota', no: 'Seguir' });
    if (!ok) return;
  }
  finalizar(s, ctx.idx);
  location.hash = '#/resultado';
}

async function vResultado(filtro) {
  const u = store.ultimo();
  if (!u) {
    cabecera({ seccion: 'progreso' });
    render(`<div class="wrap state"><h1>Aún no has terminado ningún test</h1><p>Cuando termines uno, aquí verás tu nota y la corrección.</p><a class="btn btn-primary" href="#/">Ir al inicio</a></div>`);
    return;
  }
  const { s, h, solo } = u;
  const a = asignatura(s.asig);
  if (!a) return noEncontrado();
  cabecera({ seccion: 'inicio', back: { h: `#/${a.id}`, t: a.nombre } });
  if (!ctx.idx || ctx.asig !== a.id) {
    estadoCarga();
    ctx = { asig: a.id, idx: await indice(a) };
  }
  const r = resultado(s, ctx.idx, solo);
  const repasar = r.det.filter(d => d.est !== 'ok');
  const todas = filtro === 'todas' || !repasar.length;
  const lista = todas ? r.det : repasar;
  const aprob = r.nota >= 5;
  const hs = { ...s, resp: s.items.map((_, k) => s.resp[k] == null ? -1 : s.resp[k]) };
  const hoja = s.items.length <= 30 && !solo
    ? `<article class="glass sheet res-sheet"><div class="sheet-head"><b>Hoja de respuestas</b><span>${r.n} preguntas</span></div>${hojaGrid(hs, ctx.idx, { interactiva: false, corregida: true })}${leyenda(true)}</article>`
    : '';
  const items = lista.map(d => {
    const pc = posCorrecta(d.q, d.it);
    const txt = p => esc(d.q.opciones[d.it.orden[p]]);
    const tuya = d.est === 'bl'
      ? `<dd class="yours bl">${icon('info', 'i-sm')}<span>En blanco</span></dd>`
      : d.est === 'ko' ? `<dd class="yours ko">${icon('x', 'i-sm')}<span>${LETRAS[d.sel]}. ${txt(d.sel)}</span></dd>` : '';
    return `<li><div class="rq"><span class="rn">${d.k + 1}</span><p>${esc(d.q.pregunta)}</p></div>
      <dl><dt>Resultado</dt>${tuya}<dd class="right">${icon('check', 'i-sm')}<span>${LETRAS[pc]}. ${txt(pc)}</span></dd></dl>
      <p class="ex">${esc(d.q.explicacion)}</p></li>`;
  }).join('');

  render(`<div class="wrap page">
    <div class="res-grid">
      <div class="res-top"><h1 tabindex="-1">${esc(h.titulo)} terminado</h1><p class="lead">${esc(h.contexto)}</p></div>
      <div>
        <article class="glass score-card">
          <span class="verdict ${aprob ? 'good' : 'bad'}">${icon(aprob ? 'check-circle' : 'x-circle', 'i-sm')}${aprob ? 'Aprobado' : 'Suspenso'}</span>
          <p class="score"><span class="n">${nota(r.nota)}</span><span class="of">/10</span></p>
          <div class="tally"><div class="k"><b>${r.ok}</b><span>${r.ok === 1 ? 'acierto' : 'aciertos'}</span></div><div class="x"><b>${r.ko}</b><span>${r.ko === 1 ? 'fallo' : 'fallos'}</span></div><div><b>${r.bl}</b><span>${solo ? 'no lo sé' : 'en blanco'}</span></div></div>
          <p class="note" style="margin-left:auto;margin-right:auto">Cada fallo resta medio acierto, como en el examen.</p>
        </article>
        <div class="btns">
          ${repasar.length ? `<button class="btn btn-primary" data-act="repasar">${repasar.length === 1 ? 'Repasar la que no acertaste' : `Repasar las ${repasar.length} que no acertaste`}</button>` : ''}
          <button class="btn ${repasar.length ? 'btn-glass' : 'btn-primary'}" data-act="repetir">${icon('arrow-counter-clockwise', 'i-sm')}Repetir</button>
        </div>
      </div>
      ${hoja}
    </div>
    <section class="review" aria-labelledby="rv-t">
      <h2 class="sec-t" id="rv-t">Corrección</h2>
      ${repasar.length && repasar.length !== r.det.length ? `<nav class="seg glass" aria-label="Filtrar corrección"><a href="#/resultado" ${todas ? '' : 'aria-current="page"'}>A repasar (${repasar.length})</a><a href="#/resultado/todas" ${todas ? 'aria-current="page"' : ''}>Todas (${r.det.length})</a></nav>` : ''}
      <article class="glass group"><ol class="rv">${items}</ol></article>
    </section>
  </div>`);
  ctx.ultimo = { s, repasar: repasar.map(d => d.q.id) };
}

function vAjustes() {
  cabecera({ seccion: 'ajustes' });
  const a = store.ajustes();
  const t = temaReal(a.tema);
  const ac = acento();
  const op = (v, ic, txt) => `<button class="choice" role="radio" aria-checked="${a.tema === v}" data-tema="${v}">${icon(ic, 'i-lg')}${txt}</button>`;
  const sw = Object.entries(ACENTOS).map(([k, v]) => `<button class="sw" role="radio" aria-checked="${ac === k}" data-boli="${k}"><i style="background:${v[t]}"></i>${v.n}</button>`).join('');
  render(`<div class="wrap page"><div class="narrow">
    <h1>Ajustes</h1>
    <section class="sec" aria-labelledby="ap-t"><h2 class="sec-t" id="ap-t">Apariencia</h2>
      <div class="glass group"><div class="choices" role="radiogroup" aria-labelledby="ap-t">${op('dark', 'moon', 'Oscuro')}${op('light', 'sun', 'Claro')}${op('auto', 'circle-half', 'Sistema')}</div></div>
    </section>
    <section class="sec" aria-labelledby="bo-t"><h2 class="sec-t" id="bo-t">Color de acento</h2>
      <div class="glass group"><div class="swatches" role="radiogroup" aria-labelledby="bo-t">${sw}</div></div>
      <p class="note" style="margin-left:var(--s1)">Es el color con el que se subraya lo que marcas. Aciertos y fallos mantienen siempre su color.</p>
    </section>
    <section class="sec" aria-labelledby="in-t"><h2 class="sec-t" id="in-t">Instalar en el iPhone</h2>
      <div class="glass group howto"><ol><li>Abre esta web en Safari.</li><li>Toca el botón Compartir.</li><li>Elige «Añadir a pantalla de inicio».</li></ol><p>Se abre a pantalla completa y funciona sin conexión.</p></div>
    </section>
    <section class="sec" aria-labelledby="da-t"><h2 class="sec-t" id="da-t">Tus datos</h2>
      <div class="glass group"><ul class="rows"><li><button class="row danger-row" data-act="borrar-todo"><span class="tile">${icon('trash')}</span><span class="txt"><span class="name">Borrar mi progreso</span><span class="desc">Notas, test a medias y falladas de este dispositivo</span></span></button></li></ul></div>
    </section>
  </div></div>`);
}

async function empezar(asigId, modo, ref) {
  const a = asignatura(asigId);
  if (!a) return;
  const actual = store.sesion();
  if (actual) {
    if (modo !== 'repaso' && actual.asig === asigId && actual.modo === modo && (actual.ref || '') === (ref || '')) {
      location.hash = '#/test';
      return;
    }
    const ok = await dialogo({ titulo: 'Tienes un test a medias', texto: `${actual.titulo}, ${actual.contexto}. Si empiezas otro, se perderá.`, si: 'Empezar otro', no: 'Cancelar' });
    if (!ok) return;
  }
  const s = await crear(a, modo, ref || null, modo === 'repaso' ? ctx.ultimo?.repasar : null);
  store.setSesion(s);
  if (location.hash === '#/test') ruta();
  else location.hash = '#/test';
}

document.addEventListener('click', async e => {
  const st = e.target.closest('[data-start]');
  if (st) { e.preventDefault(); return empezar(st.dataset.asig, st.dataset.start, st.dataset.ref); }
  const op = e.target.closest('[data-opt]');
  if (op && op.getAttribute('aria-disabled') !== 'true') return responder(+op.dataset.opt);
  const go = e.target.closest('#main [data-go]');
  if (go) return irA(+go.dataset.go);
  const t = e.target.closest('[data-tema]');
  if (t) {
    const a = store.ajustes(); a.tema = t.dataset.tema; store.setAjustes(a); aplicarTema(); vAjustes(); enfocar(`[data-tema="${a.tema}"]`); return;
  }
  const b = e.target.closest('[data-boli]');
  if (b) {
    const a = store.ajustes(); a.boli = b.dataset.boli; store.setAjustes(a); aplicarTema(); vAjustes(); enfocar(`[data-boli="${a.boli}"]`); return;
  }
  const act = e.target.closest('[data-act]')?.dataset.act;
  if (!act || e.target.closest('dialog')) return;
  if (act === 'siguiente') siguiente();
  else if (act === 'anterior') anterior();
  else if (act === 'nolose') responder(-1);
  else if (act === 'borrar') { const s = store.sesion(); s.resp[s.i] = null; store.setSesion(s); pintarTest(s, asignatura(s.asig), '[data-opt="0"]'); anunciar('Pregunta en blanco.'); }
  else if (act === 'corregir') corregir();
  else if (act === 'terminar') terminar(false);
  else if (act === 'hoja') abrirHoja();
  else if (act === 'reintentar') iniciar();
  else if (act === 'descartar') {
    if (await dialogo({ titulo: '¿Descartar el test a medias?', texto: 'Perderás las respuestas de ese test. Tus notas anteriores se mantienen.', si: 'Descartar', no: 'Cancelar', peligro: true })) { store.setSesion(null); ruta(); }
  }
  else if (act === 'repasar') { if (ctx.ultimo) empezar(ctx.ultimo.s.asig, 'repaso', null); }
  else if (act === 'repetir') { if (ctx.ultimo) { const u = ctx.ultimo.s; if (u.modo === 'repaso') ctx.ultimo.repasar = u.items.map(i => i.id); empezar(u.asig, u.modo, u.ref); } }
  else if (act === 'borrar-todo') {
    if (await dialogo({ titulo: '¿Borrar todo tu progreso?', texto: 'Se eliminarán tus notas, el test a medias y las preguntas falladas. No se puede deshacer.', si: 'Borrar progreso', no: 'Cancelar', peligro: true })) { store.borrarTodo(); anunciar('Progreso borrado.'); location.hash = '#/'; }
  }
});

document.addEventListener('keydown', e => {
  if (vista !== 'test' || e.metaKey || e.ctrlKey || e.altKey || document.querySelector('dialog[open]')) return;
  const k = e.key.toLowerCase();
  const map = { a: 0, b: 1, c: 2, d: 3, 1: 0, 2: 1, 3: 2, 4: 3 };
  if (k in map) {
    const el = $main.querySelector(`[data-opt="${map[k]}"]`);
    if (el && el.getAttribute('aria-disabled') !== 'true') { e.preventDefault(); responder(map[k]); }
  } else if (k === 'enter' && !e.target.closest('button,a')) {
    const m = $main.querySelector('[data-main]');
    if (m) { e.preventDefault(); m.click(); }
  } else if (k === 'arrowright' || k === 'arrowleft') {
    const s = store.sesion();
    if (s && MODOS[s.modo].final) { e.preventDefault(); if (k === 'arrowright') { if (s.i < s.items.length - 1) siguiente(); } else anterior(); }
  }
});

addEventListener('scroll', () => { $top.classList.toggle('scrolled', scrollY > 4); }, { passive: true });

async function ruta() {
  const my = ++token;
  const [p0, p1] = (location.hash.replace(/^#\/?/, '') || '').split('/').filter(Boolean);
  try {
    if (!p0) { vista = 'inicio'; await vInicio(); }
    else if (p0 === 'ajustes') { vista = 'ajustes'; vAjustes(); }
    else if (p0 === 'progreso') { vista = 'progreso'; vProgreso(); }
    else if (p0 === 'test') { vista = 'test'; await vTest(); }
    else if (p0 === 'resultado') { vista = 'resultado'; await vResultado(p1); }
    else { vista = 'asig'; await vAsignatura(p0, p1); }
  } catch {
    if (my === token) estadoError();
    return;
  }
  if (my !== token) return;
  const h1 = $main.querySelector('h1');
  document.title = !p0 ? 'Aspa: tests de repaso' : `${h1 ? h1.textContent : 'Aspa'} · Aspa`;
  $top.classList.toggle('scrolled', false);
  if (vista !== 'test') { scrollTo({ top: 0 }); enfocar(); }
  else enfocar('#q');
}

async function iniciar() {
  aplicarTema();
  estadoCarga();
  try {
    cat = await cargarCatalogo();
  } catch {
    estadoError();
    return;
  }
  ruta();
}

addEventListener('hashchange', ruta);
iniciar();

if ('serviceWorker' in navigator && location.protocol === 'https:') {
  addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
