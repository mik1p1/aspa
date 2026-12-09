import type { Ejercicio } from './tipos';

type Tipo = Ejercicio['tipo'];

export type ModoId = 'combinado' | 'obras' | 'asocia' | 'juegos' | 'tarjetas' | 'vf' | 'completa' | 'ordena';

export interface Modo {
  id: ModoId;
  nombre: string;
  desc: string;
  /** null = todos los tipos */
  tipos: Set<Tipo> | null;
  /** Se cuentan obras en vez de preguntas */
  obras?: boolean;
}

const S = (...t: Tipo[]) => new Set<Tipo>(t);

export const MODOS: Modo[] = [
  { id: 'combinado', nombre: 'Combinado', desc: 'Un poco de todo, según lo que más necesitas', tipos: null },
  { id: 'obras', nombre: 'Reconocer obras', desc: '¿Qué es?, ¿cuál es?, zoom, señala y láminas', tipos: S('quees', 'cual', 'zoom', 'senala', 'mapa', 'intruso', 'gemelos'), obras: true },
  { id: 'asocia', nombre: 'Asocia', desc: 'Obra → época → lugar, parejas y clasificar', tipos: S('asocia', 'parejas', 'clasificar'), obras: true },
  { id: 'juegos', nombre: 'Juegos rápidos', desc: 'Caza, relámpago, letras y memory', tipos: S('caza', 'relampago', 'letras', 'memory'), obras: true },
  { id: 'tarjetas', nombre: 'Tarjetas', desc: 'Piensa, dale la vuelta y puntúate', tipos: S('tarjeta') },
  { id: 'vf', nombre: 'Verdadero o falso', desc: 'Frases cortas, desliza o pulsa', tipos: S('vf') },
  { id: 'completa', nombre: 'Completa la frase', desc: 'Elige la palabra que falta', tipos: S('hueco') },
  { id: 'ordena', nombre: 'Ordena y fechas', desc: 'Pasos en orden y línea del tiempo', tipos: S('ordenar', 'linea', 'antes') }
];

export const modo = (id?: string) => MODOS.find(m => m.id === id) ?? MODOS[0];
export const esModo = (id?: string) => MODOS.some(m => m.id === id);
