export type Periodo = 'paleolitico' | 'neolitico' | 'metales' | 'iberico' | 'romano' | 'visigodo' | 'islamico' | 'gotico' | 'moderno';

/** Una lámina muda: varias figuras sin nombre sobre la misma imagen. */
export interface MapaZona {
  ficha: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Mapa {
  id: string;
  titulo: string;
  imagen: string;
  zonas: MapaZona[];
}

export interface Zona {
  foto: number;
  texto: string;
  puntos: { x: number; y: number; r: number }[];
}

export interface Ficha {
  id: string;
  nombre: string;
  grupo: string;
  periodo: Periodo;
  fotos: string[];
  que: string;
  donde: string;
  cuando: string;
  anio?: number;
  clave: string;
  zona?: Zona;
  /** Id de la lámina muda en la que se puede localizar. */
  mapa?: string;
  tema: string;
}

export interface Hecho {
  id: string;
  texto: string;
  falso?: string;
  hueco?: { texto: string; ok: string; malas: string[] };
  ficha?: string;
  tema: string;
}

export interface Secuencia {
  id: string;
  titulo: string;
  pasos: string[];
  tema: string;
}

export interface Gemelos {
  a: string;
  b: string;
  diferencia: string;
}

export interface Clasificacion {
  id: string;
  pregunta: string;
  cajas: { nombre: string; grupos: string[] }[];
}

export interface Contenido {
  grupos: Record<string, string>;
  fichas: Ficha[];
  hechos: Hecho[];
  secuencias: Secuencia[];
  gemelos: Gemelos[];
  clasificaciones: Clasificacion[];
  mapas: Mapa[];
}

export interface Tarjeta {
  due: number;
  stability: number;
  difficulty: number;
  scheduled_days: number;
  learning_steps: number;
  reps: number;
  lapses: number;
  state: number;
  last_review?: number;
}

export type Nota = 'mal' | 'regular' | 'bien';

export type Ejercicio =
  | { tipo: 'conoce'; f: Ficha }
  | { tipo: 'quees'; f: Ficha; foto: string; ops: Ficha[] }
  | { tipo: 'cual'; f: Ficha; ops: { f: Ficha; foto: string }[] }
  | { tipo: 'zoom'; f: Ficha; foto: string; ops: Ficha[]; ox: number; oy: number }
  | { tipo: 'senala'; f: Ficha }
  | { tipo: 'mapa'; f: Ficha; m: Mapa; z: MapaZona }
  | { tipo: 'intruso'; f: Ficha; grupo: string; ops: { f: Ficha; foto: string }[] }
  | { tipo: 'gemelos'; f: Ficha; otro: Ficha; diferencia: string; izq: boolean; contraste: { f: Ficha; claves: string[] }[] }
  | { tipo: 'antes'; f: Ficha; otro: Ficha }
  | { tipo: 'parejas'; fs: Ficha[] }
  | { tipo: 'memory'; fs: Ficha[] }
  | { tipo: 'clasificar'; c: Clasificacion; items: { f: Ficha; foto: string; caja: number }[] }
  | { tipo: 'linea'; fs: Ficha[] }
  | { tipo: 'ordenar'; s: Secuencia; pasos: string[] }
  | { tipo: 'vf'; h: Hecho; verdad: boolean }
  | { tipo: 'hueco'; h: Hecho; ops: string[] }
  | { tipo: 'tarjeta'; f?: Ficha; h?: Hecho }
  | { tipo: 'caza'; grupo: string; ops: { f: Ficha; foto: string; es: boolean }[] }
  | { tipo: 'asocia'; f: Ficha; pasos: { campo: 'periodo' | 'donde' | 'que'; pregunta: string; ops: string[]; ok: string }[] }
  | { tipo: 'letras'; f: Ficha; palabra: string; pista: string; letras: string[] }
  | { tipo: 'relampago'; rondas: { f: Ficha; foto: string; ops: Ficha[] }[] };

export const PERIODOS: Record<Periodo, { nombre: string; color: string }> = {
  paleolitico: { nombre: 'Paleolítico', color: '#E8A24A' },
  neolitico: { nombre: 'Neolítico', color: '#4CC38A' },
  metales: { nombre: 'Edad de los Metales', color: '#5B9CF0' },
  iberico: { nombre: 'Íberos', color: '#D172E0' },
  romano: { nombre: 'Roma', color: '#E06C6C' },
  visigodo: { nombre: 'Visigodo', color: '#C08A3E' },
  islamico: { nombre: 'Al-Ándalus', color: '#2FB3A0' },
  gotico: { nombre: 'Gótico', color: '#7E7BE8' },
  moderno: { nombre: 'Edad Moderna', color: '#9AA0A6' }
};
