import { TriangleAlert } from 'lucide-react';
import { asignatura } from './data';
import { crear } from './quiz';
import { store } from './store';
import { ir } from './router';
import { confirmar } from '../components/Dialog';
import type { Modo } from './types';

export function sesionDe(asig: string, modo: Modo, ref: string | null) {
  const s = store.get().sesion;
  return s && s.asig === asig && s.modo === modo && (s.ref || null) === (ref || null) ? s : null;
}

export async function empezar(asigId: string, modo: Modo, ref: string | null, ids?: string[] | null) {
  const a = asignatura(asigId);
  if (!a) return;
  const actual = store.get().sesion;
  if (actual) {
    if (modo !== 'repaso' && sesionDe(asigId, modo, ref)) {
      ir('test');
      return;
    }
    const ok = await confirmar({
      titulo: 'Tienes otra tarea a medias',
      texto: `${actual.titulo}: ${actual.contexto}. Si empiezas esta, la otra se perderá.`,
      si: 'Empezar esta',
      no: 'Cancelar',
      Icono: TriangleAlert
    });
    if (!ok) return;
  }
  const s = await crear(a, modo, ref, ids);
  store.setSesion(s);
  ir('test');
}
