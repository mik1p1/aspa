import { createEmptyCard, fsrs, Rating, State, type Card, type Grade } from 'ts-fsrs';
import { store } from '../store';
import { isoDe } from '../format';
import type { Contenido, Nota, Tarjeta } from './tipos';

const planificador = fsrs({ request_retention: 0.9, enable_fuzz: true });

const aCard = (t: Tarjeta): Card => ({
  ...t,
  state: t.state as State,
  due: new Date(t.due),
  last_review: t.last_review ? new Date(t.last_review) : undefined
});

const aTarjeta = (c: Card): Tarjeta => ({
  due: c.due.getTime(),
  stability: c.stability,
  difficulty: c.difficulty,
  scheduled_days: c.scheduled_days,
  learning_steps: c.learning_steps,
  reps: c.reps,
  lapses: c.lapses,
  state: c.state,
  last_review: c.last_review ? c.last_review.getTime() : undefined
});

const GRADO: Record<Nota, Grade> = { mal: Rating.Again, regular: Rating.Hard, bien: Rating.Good };

export function tarjeta(asig: string, clave: string) {
  return store.get().memoria[asig]?.[clave] ?? null;
}

export function calificar(asig: string, clave: string, nota: Nota, ahora = new Date()) {
  const previa = tarjeta(asig, clave);
  const card = previa ? aCard(previa) : createEmptyCard(ahora);
  const { card: nueva } = planificador.next(card, ahora, GRADO[nota]);
  store.setTarjeta(asig, clave, aTarjeta(nueva));
  store.marcarDia(isoDe(ahora));
}

export const dominada = (t: Tarjeta | null | undefined) => !!t && t.state === State.Review;

export function clavesDe(c: Contenido, tema?: string) {
  const en = <T extends { tema: string }>(l: T[]) => (tema ? l.filter(x => x.tema === tema) : l);
  return [
    ...en(c.fichas).map(f => 'f:' + f.id),
    ...en(c.hechos).map(h => 'h:' + h.id),
    ...en(c.secuencias).map(s => 's:' + s.id)
  ];
}

export function dominio(asig: string, c: Contenido, tema?: string) {
  const ocultas = new Set(store.get().ocultas[asig] || []);
  const mem = store.get().memoria[asig] || {};
  const claves = clavesDe(c, tema).filter(k => !ocultas.has(k));
  const hechas = claves.filter(k => dominada(mem[k])).length;
  const vistas = claves.filter(k => mem[k]).length;
  return { total: claves.length, hechas, vistas, pct: claves.length ? hechas / claves.length : 0 };
}

export function pendientes(asig: string, c: Contenido, ahora = Date.now()) {
  const ocultas = new Set(store.get().ocultas[asig] || []);
  const mem = store.get().memoria[asig] || {};
  return clavesDe(c).filter(k => !ocultas.has(k) && mem[k] && mem[k].due <= ahora).length;
}

export function racha(hoy = new Date()) {
  const dias = new Set(store.get().dias);
  let n = 0;
  const d = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
  if (!dias.has(isoDe(d))) d.setDate(d.getDate() - 1);
  while (dias.has(isoDe(d))) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}
