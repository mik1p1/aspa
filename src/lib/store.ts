import { useSyncExternalStore } from 'react';
import type { Ajustes, Estilo, Fondo, Historial, Paleta, Sesion, Ultimo } from './types';
import type { Tarjeta } from './aprender/tipos';

const P = 'aspa.v1.';
const FONDOS: Fondo[] = ['aurora', 'oceano', 'nebulosa', 'grafito'];
const ESTILOS: Estilo[] = ['liquid', 'glass', 'material', 'flat'];
const PALETAS: Paleta[] = ['azul', 'violeta', 'verde', 'rosa', 'neutro'];

function read<T>(k: string, d: T): T {
  try {
    const v = localStorage.getItem(P + k);
    return v == null ? d : (JSON.parse(v) as T);
  } catch {
    return d;
  }
}

function write(k: string, v: unknown) {
  try {
    if (v == null) localStorage.removeItem(P + k);
    else localStorage.setItem(P + k, JSON.stringify(v));
  } catch {
    return;
  }
}

interface Estado {
  ajustes: Ajustes;
  sesion: Sesion | null;
  ultimo: Ultimo | null;
  historial: Historial[];
  falladas: Record<string, Record<string, number>>;
  memoria: Record<string, Record<string, Tarjeta>>;
  ocultas: Record<string, string[]>;
  dias: string[];
}

function normalizarAjustes(a: Partial<Ajustes>): Ajustes {
  return {
    tema: a.tema === 'light' || a.tema === 'auto' ? a.tema : 'dark',
    fondo: a.fondo && FONDOS.includes(a.fondo) ? a.fondo : 'aurora',
    estilo: a.estilo && ESTILOS.includes(a.estilo) ? a.estilo : 'liquid',
    paleta: a.paleta && PALETAS.includes(a.paleta) ? a.paleta : 'azul',
    fondoMov: a.fondoMov !== false,
    minutos: typeof a.minutos === 'number' && a.minutos >= 0 ? a.minutos : 20,
    movimiento: a.movimiento === 'reducido' ? 'reducido' : 'auto'
  };
}

function cargar(): Estado {
  return {
    ajustes: normalizarAjustes(read<Partial<Ajustes>>('ajustes', {})),
    sesion: read<Sesion | null>('sesion', null),
    ultimo: read<Ultimo | null>('ultimo', null),
    historial: read<Historial[]>('historial', []),
    falladas: read<Record<string, Record<string, number>>>('falladas', {}),
    memoria: read<Record<string, Record<string, Tarjeta>>>('memoria', {}),
    ocultas: read<Record<string, string[]>>('ocultas', {}),
    dias: read<string[]>('dias', [])
  };
}

let estado = cargar();
const oyentes = new Set<() => void>();

function emitir() {
  oyentes.forEach(f => f());
}

function set<K extends keyof Estado>(k: K, v: Estado[K]) {
  estado = { ...estado, [k]: v };
  write(k, v);
  emitir();
}

addEventListener('storage', e => {
  if (e.key && e.key.startsWith(P)) {
    estado = cargar();
    emitir();
  }
});

export const store = {
  get: () => estado,
  subscribe(f: () => void) {
    oyentes.add(f);
    return () => oyentes.delete(f);
  },
  setAjustes(parcial: Partial<Ajustes>) {
    set('ajustes', normalizarAjustes({ ...estado.ajustes, ...parcial }));
  },
  setSesion(s: Sesion | null) {
    set('sesion', s ? { ...s } : null);
  },
  setUltimo(u: Ultimo | null) {
    set('ultimo', u);
  },
  addHistorial(h: Historial) {
    set('historial', [h, ...estado.historial].slice(0, 80));
  },
  marcar(asig: string, id: string, acierto: boolean) {
    const f = { ...(estado.falladas[asig] || {}) };
    if (acierto) delete f[id];
    else f[id] = Date.now();
    set('falladas', { ...estado.falladas, [asig]: f });
  },
  setTarjeta(asig: string, clave: string, t: Tarjeta) {
    set('memoria', { ...estado.memoria, [asig]: { ...(estado.memoria[asig] || {}), [clave]: t } });
  },
  ocultar(asig: string, clave: string, si: boolean) {
    const l = (estado.ocultas[asig] || []).filter(x => x !== clave);
    set('ocultas', { ...estado.ocultas, [asig]: si ? [...l, clave] : l });
  },
  marcarDia(iso: string) {
    if (estado.dias[0] !== iso) set('dias', [iso, ...estado.dias.filter(d => d !== iso)].slice(0, 60));
  },
  borrarTodo() {
    for (const k of ['sesion', 'ultimo', 'historial', 'falladas', 'memoria', 'dias'] as const) write(k, null);
    estado = { ...cargar(), sesion: null, ultimo: null, historial: [], falladas: {}, memoria: {}, dias: [] };
    emitir();
  }
};

export function useStore<T>(sel: (e: Estado) => T): T {
  return useSyncExternalStore(store.subscribe, () => sel(estado));
}
