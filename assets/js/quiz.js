import { preguntasDe, indice } from './data.js';
import { store } from './store.js';

export const MODOS = {
  simulacro: { nombre: 'Simulacro', final: true },
  estudio: { nombre: 'Estudio' },
  ampliado: { nombre: 'Estudio ampliado' },
  tema: { nombre: 'Test del tema' },
  'tema-ampliado': { nombre: 'Test ampliado' },
  falladas: { nombre: 'Preguntas falladas' },
  repaso: { nombre: 'Repaso de fallos' }
};

export const base = q => q.origen !== 'ampliada';

function barajar(a) {
  const r = a.slice();
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}

function item(q) {
  const o = [0, 1, 2, 3].slice(0, q.opciones.length);
  return { id: q.id, orden: q.fijo ? o : barajar(o) };
}

export function correcta(q) {
  return q.correcta ?? 0;
}

export function posCorrecta(q, it) {
  return it.orden.indexOf(correcta(q));
}

export async function crear(asig, modo, ref, ids) {
  let qs = [];
  let contexto = asig.nombre;
  if (modo === 'simulacro' || modo === 'estudio' || modo === 'ampliado') {
    const ex = asig.examenes.find(e => e.id === ref);
    contexto = `${ex.titulo} de ${asig.nombre}`;
    const todas = await preguntasDe(asig, ex.temas);
    if (modo === 'simulacro') {
      const n = ex.preguntasSimulacro || 20;
      const porTema = ex.temas.map(t => barajar(todas.filter(q => q.tema === t && base(q))));
      const cupo = ex.temas.map(() => Math.floor(n / ex.temas.length));
      barajar(ex.temas.map((_, i) => i)).slice(0, n % ex.temas.length).forEach(i => { cupo[i]++; });
      qs = porTema.flatMap((l, i) => l.slice(0, cupo[i]));
    } else {
      qs = modo === 'estudio' ? todas.filter(base) : todas;
    }
  } else if (modo === 'tema' || modo === 'tema-ampliado') {
    const t = asig.temas.find(x => x.id === ref);
    contexto = `Tema ${t.numero}. ${t.titulo}`;
    const todas = await preguntasDe(asig, [ref]);
    qs = modo === 'tema' ? todas.filter(base) : todas;
  } else {
    const idx = await indice(asig);
    const lista = modo === 'falladas' ? Object.keys(store.falladas(asig.id)) : ids;
    qs = lista.map(id => idx.get(id)).filter(Boolean);
  }
  const items = barajar(qs).map(item);
  return {
    v: 1,
    id: 's' + Date.now().toString(36),
    asig: asig.id,
    modo,
    ref: ref || null,
    titulo: MODOS[modo].nombre,
    contexto,
    items,
    resp: items.map(() => null),
    i: 0,
    inicio: Date.now()
  };
}

export function estado(q, it, sel) {
  if (sel == null) return null;
  if (sel === -1) return 'bl';
  return sel === posCorrecta(q, it) ? 'ok' : 'ko';
}

export function nota(ok, ko, n) {
  if (!n) return 0;
  return Math.max(0, Math.round(((ok - ko / 2) * 10 / n) * 100) / 100);
}

export function resultado(s, idx, soloRespondidas) {
  const det = [];
  s.items.forEach((it, k) => {
    const q = idx.get(it.id);
    if (!q) return;
    const sel = s.resp[k];
    if (soloRespondidas && sel == null) return;
    det.push({ k, q, it, sel: sel == null ? -1 : sel, est: estado(q, it, sel == null ? -1 : sel) });
  });
  const ok = det.filter(d => d.est === 'ok').length;
  const ko = det.filter(d => d.est === 'ko').length;
  const bl = det.filter(d => d.est === 'bl').length;
  return { det, ok, ko, bl, n: det.length, nota: nota(ok, ko, det.length) };
}

export function finalizar(s, idx) {
  const final = MODOS[s.modo].final;
  const r = resultado(s, idx, !final);
  if (final) r.det.forEach(d => store.marcar(s.asig, d.q.id, d.est === 'ok'));
  const h = {
    id: s.id,
    asig: s.asig,
    modo: s.modo,
    ref: s.ref,
    titulo: s.titulo,
    contexto: s.contexto,
    fecha: Date.now(),
    nota: r.nota,
    ok: r.ok,
    ko: r.ko,
    bl: r.bl,
    n: r.n
  };
  if (r.n > 0) store.addHistorial(h);
  store.setUltimo({ s, h, solo: !final });
  store.setSesion(null);
  return h;
}

export function mejor(asig, modo, ref) {
  const l = store.historial().filter(h => h.asig === asig && h.modo === modo && h.ref === (ref || null));
  if (!l.length) return null;
  return l.reduce((a, b) => (b.nota > a.nota ? b : a));
}
