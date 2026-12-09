import { useEffect, useState } from 'react';
import type { Asignatura, Catalogo, Examen, Pregunta } from './types';

let catalogo: Catalogo | null = null;
let promesa: Promise<Catalogo> | null = null;
const temas = new Map<string, Promise<Pregunta[]>>();

async function json<T>(url: string): Promise<T> {
  const r = await fetch(url);
  if (!r.ok) throw new Error(String(r.status));
  return r.json() as Promise<T>;
}

export function cargarCatalogo(): Promise<Catalogo> {
  if (catalogo) return Promise.resolve(catalogo);
  if (!promesa) {
    promesa = json<Catalogo>('data/catalogo.json').then(c => (catalogo = c)).catch(e => {
      promesa = null;
      throw e;
    });
  }
  return promesa;
}

export function getCatalogo() {
  return catalogo;
}

export function asignatura(id: string): Asignatura | null {
  return catalogo?.asignaturas.find(a => a.id === id) ?? null;
}

export function cargarTema(a: Asignatura, temaId: string): Promise<Pregunta[]> {
  const key = a.id + '/' + temaId;
  if (!temas.has(key)) {
    const t = a.temas.find(x => x.id === temaId);
    if (!t?.archivo) return Promise.resolve([]);
    const p = json<{ preguntas?: Omit<Pregunta, 'tema'>[] }>(t.archivo)
      .then(d => (d.preguntas ?? []).map(q => ({ ...q, tema: temaId })))
      .catch(e => {
        temas.delete(key);
        throw e;
      });
    temas.set(key, p);
  }
  return temas.get(key)!;
}

export async function preguntasDe(a: Asignatura, ids: string[]): Promise<Pregunta[]> {
  const l = await Promise.all(ids.map(t => cargarTema(a, t)));
  return l.flat();
}

export async function indice(a: Asignatura): Promise<Map<string, Pregunta>> {
  const qs = await preguntasDe(a, a.temas.filter(t => !t.proximamente).map(t => t.id));
  return new Map(qs.map(q => [q.id, q]));
}

export function fecha(iso: string) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export type ExamenFechado = Examen & { fecha: string };
const conFecha = (e: Examen): e is ExamenFechado => !!e.fecha;

export function proximoExamen(cat: Catalogo, hoy = new Date()): { a: Asignatura; e: ExamenFechado } | null {
  const h = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate()).getTime();
  let mejor: { a: Asignatura; e: ExamenFechado; t: number } | null = null;
  for (const a of cat.asignaturas) {
    for (const e of a.examenes.filter(conFecha)) {
      const t = fecha(e.fecha).getTime();
      if (t >= h && (!mejor || t < mejor.t)) mejor = { a, e, t };
    }
  }
  return mejor ? { a: mejor.a, e: mejor.e } : null;
}

export function useCatalogo() {
  const [c, setC] = useState<Catalogo | null>(catalogo);
  const [error, setError] = useState(false);
  useEffect(() => {
    if (c) return;
    let vivo = true;
    cargarCatalogo().then(x => vivo && setC(x)).catch(() => vivo && setError(true));
    return () => {
      vivo = false;
    };
  }, [c]);
  return { catalogo: c, error, reintentar: () => { setError(false); setC(null); } };
}

export function usePreguntas(a: Asignatura | null) {
  const [qs, setQs] = useState<Pregunta[] | null>(null);
  useEffect(() => {
    if (!a) return;
    let vivo = true;
    preguntasDe(a, a.temas.filter(t => !t.proximamente).map(t => t.id)).then(x => vivo && setQs(x)).catch(() => vivo && setQs([]));
    return () => {
      vivo = false;
    };
  }, [a]);
  return qs;
}

export function proximasFechas(cat: Catalogo, hoy = new Date()) {
  const h = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate()).getTime();
  return cat.asignaturas
    .flatMap(a => a.examenes.filter(conFecha).map(e => ({ a, e, t: fecha(e.fecha).getTime() })))
    .filter(x => x.t >= h)
    .sort((x, y) => x.t - y.t);
}
