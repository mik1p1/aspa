import { useEffect, useState } from 'react';
import type { Asignatura } from '../types';
import type { Contenido } from './tipos';

type Archivo = Partial<Omit<Contenido, 'fichas' | 'hechos' | 'secuencias'>> & {
  fichas?: Omit<Contenido['fichas'][number], 'tema'>[];
  hechos?: Omit<Contenido['hechos'][number], 'tema'>[];
  secuencias?: Omit<Contenido['secuencias'][number], 'tema'>[];
};

const cache = new Map<string, Promise<Contenido>>();

export function cargarContenido(a: Asignatura): Promise<Contenido> {
  if (!cache.has(a.id)) {
    const temas = a.temas.filter(t => t.archivo && !t.proximamente);
    const p = Promise.all(
      temas.map(t => fetch(t.archivo!).then(r => {
        if (!r.ok) throw new Error(String(r.status));
        return r.json() as Promise<Archivo>;
      }).then(d => ({ t: t.id, d })))
    ).then(l => {
      const c: Contenido = { grupos: {}, fichas: [], hechos: [], secuencias: [], gemelos: [], clasificaciones: [], mapas: [] };
      for (const { t, d } of l) {
        Object.assign(c.grupos, d.grupos || {});
        c.fichas.push(...(d.fichas || []).map(f => ({ ...f, tema: t })));
        c.hechos.push(...(d.hechos || []).map(h => ({ ...h, tema: t })));
        c.secuencias.push(...(d.secuencias || []).map(s => ({ ...s, tema: t })));
        c.gemelos.push(...(d.gemelos || []));
        c.clasificaciones.push(...(d.clasificaciones || []));
        c.mapas.push(...(d.mapas || []));
      }
      return c;
    }).catch(e => {
      cache.delete(a.id);
      throw e;
    });
    cache.set(a.id, p);
  }
  return cache.get(a.id)!;
}

export function useContenido(a: Asignatura | null) {
  const [c, setC] = useState<Contenido | null>(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    if (!a?.aprender) return;
    let vivo = true;
    cargarContenido(a).then(x => vivo && setC(x)).catch(() => vivo && setError(true));
    return () => { vivo = false; };
  }, [a]);
  return { contenido: c, error };
}
