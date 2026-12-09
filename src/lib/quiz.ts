import { indice, preguntasDe } from './data';
import { store } from './store';
import type { Asignatura, Item, Modo, Pregunta, Sesion } from './types';

export const MODOS: Record<Modo, { nombre: string; final?: boolean; tono: 'examen' | 'estudio' | 'extra' }> = {
  simulacro: { nombre: 'Simulacro', final: true, tono: 'examen' },
  estudio: { nombre: 'Estudio', tono: 'estudio' },
  ampliado: { nombre: 'Estudio ampliado', tono: 'extra' },
  tema: { nombre: 'Test del tema', tono: 'estudio' },
  'tema-ampliado': { nombre: 'Tema con extras', tono: 'extra' },
  falladas: { nombre: 'Preguntas falladas', tono: 'estudio' },
  repaso: { nombre: 'Repaso de fallos', tono: 'estudio' }
};

export const esBase = (q: Pregunta) => q.origen !== 'ampliada';
export const LETRAS = ['A', 'B', 'C', 'D'];

function barajar<T>(a: T[]): T[] {
  const r = a.slice();
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}

function item(q: Pregunta): Item {
  const o = q.opciones.map((_, i) => i);
  return { id: q.id, orden: q.fijo ? o : barajar(o) };
}

export const correcta = (q: Pregunta) => q.correcta ?? 0;

export function visibles(asig: string, qs: Pregunta[]) {
  const ocultas = new Set(store.get().ocultas[asig] || []);
  return qs.filter(q => !ocultas.has('q:' + q.id));
}
export const posCorrecta = (q: Pregunta, it: Item) => it.orden.indexOf(correcta(q));

export async function crear(a: Asignatura, modo: Modo, ref: string | null, ids?: string[] | null): Promise<Sesion> {
  let qs: Pregunta[] = [];
  let contexto = a.nombre;
  let limite: number | undefined;
  if (modo === 'simulacro' || modo === 'estudio' || modo === 'ampliado') {
    const ex = a.examenes.find(e => e.id === ref)!;
    contexto = `${ex.titulo} de ${a.nombre}`;
    const temas = ex.temas.filter(t => a.temas.some(x => x.id === t && x.archivo && !x.proximamente));
    const todas = visibles(a.id, await preguntasDe(a, temas));
    if (modo === 'simulacro') {
      const n = ex.preguntasSimulacro || 20;
      const porTema = temas.map(t => barajar(todas.filter(q => q.tema === t && esBase(q))));
      const cupo = temas.map(() => Math.floor(n / temas.length));
      barajar(temas.map((_, i) => i)).slice(0, n % temas.length).forEach(i => { cupo[i]++; });
      qs = porTema.flatMap((l, i) => l.slice(0, cupo[i]));
      const min = store.get().ajustes.minutos;
      if (min > 0) limite = min * 60000;
    } else {
      qs = modo === 'estudio' ? todas.filter(esBase) : todas;
    }
  } else if (modo === 'tema' || modo === 'tema-ampliado') {
    const t = a.temas.find(x => x.id === ref)!;
    contexto = `Tema ${t.numero}: ${t.titulo}`;
    const todas = visibles(a.id, await preguntasDe(a, [t.id]));
    qs = modo === 'tema' ? todas.filter(esBase) : todas;
  } else {
    const idx = await indice(a);
    const lista = modo === 'falladas' ? Object.keys(store.get().falladas[a.id] || {}) : ids || [];
    qs = lista.map(id => idx.get(id)).filter((q): q is Pregunta => !!q);
  }
  const items = barajar(qs).map(item);
  return {
    v: 2,
    id: 's' + Date.now().toString(36),
    asig: a.id,
    modo,
    ref,
    titulo: MODOS[modo].nombre,
    contexto,
    items,
    resp: items.map(() => null),
    i: 0,
    inicio: Date.now(),
    limite
  };
}

export type Estado = 'ok' | 'ko' | 'bl' | null;

export function estado(q: Pregunta | undefined, it: Item, sel: number | null): Estado {
  if (!q || sel == null) return null;
  if (sel === -1) return 'bl';
  return sel === posCorrecta(q, it) ? 'ok' : 'ko';
}

export function nota(ok: number, ko: number, n: number) {
  if (!n) return 0;
  return Math.max(0, Math.round(((ok - ko / 2) * 10 / n) * 100) / 100);
}

export interface Detalle {
  k: number;
  q: Pregunta;
  it: Item;
  sel: number;
  est: Exclude<Estado, null>;
}

export function resultado(s: Sesion, idx: Map<string, Pregunta>, soloRespondidas: boolean) {
  const det: Detalle[] = [];
  s.items.forEach((it, k) => {
    const q = idx.get(it.id);
    if (!q) return;
    const r = s.resp[k];
    if (soloRespondidas && r == null) return;
    const sel = r == null ? -1 : r;
    det.push({ k, q, it, sel, est: estado(q, it, sel) as Exclude<Estado, null> });
  });
  const ok = det.filter(d => d.est === 'ok').length;
  const ko = det.filter(d => d.est === 'ko').length;
  const bl = det.filter(d => d.est === 'bl').length;
  return { det, ok, ko, bl, n: det.length, nota: nota(ok, ko, det.length) };
}

export function restante(s: Sesion, ahora = Date.now()) {
  if (!s.limite) return null;
  return Math.max(0, s.inicio + s.limite - ahora);
}

export function finalizar(s: Sesion, idx: Map<string, Pregunta>, agotado = false) {
  const final = !!MODOS[s.modo].final;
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
    n: r.n,
    duracion: Math.min(Date.now() - s.inicio, s.limite ?? Infinity)
  };
  if (r.n > 0) store.addHistorial(h);
  store.setUltimo({ s, h, solo: !final, agotado });
  store.setSesion(null);
  return h;
}

export function mejor(asig: string, modo: Modo, ref: string | null) {
  const l = store.get().historial.filter(h => h.asig === asig && h.modo === modo && h.ref === ref);
  if (!l.length) return null;
  return l.reduce((a, b) => (b.nota > a.nota ? b : a));
}

export function contar(s: Sesion, idx: Map<string, Pregunta>) {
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

export function resumenDe(q: Pregunta) {
  if (q.resumen) return q.resumen;
  const t = q.pregunta.replace(/^¿?(Cuál|Qué|Cómo)\s+(de las siguientes|es|son)\s+/i, '').replace(/[¿?]/g, '').trim();
  return t.charAt(0).toUpperCase() + t.slice(1);
}
