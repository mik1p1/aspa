export type Origen = 'clase' | 'temario' | 'ampliada';

export interface Pregunta {
  id: string;
  origen: Origen;
  pregunta: string;
  opciones: string[];
  correcta?: number;
  fijo?: boolean;
  explicacion: string;
  resumen?: string;
  img?: string;
  tema: string;
}

export interface Tema {
  id: string;
  numero: number;
  titulo: string;
  archivo?: string;
  proximamente?: boolean;
}

export interface Examen {
  id: string;
  titulo: string;
  fecha?: string;
  temas: string[];
  preguntasSimulacro: number;
}

export interface Asignatura {
  id: string;
  nombre: string;
  nombreCompleto?: string;
  logo: string;
  tono: string;
  proximamente?: boolean;
  aprender?: boolean;
  temas: Tema[];
  examenes: Examen[];
}

export interface Catalogo {
  version: number;
  asignaturas: Asignatura[];
}

export type Modo = 'simulacro' | 'estudio' | 'ampliado' | 'tema' | 'tema-ampliado' | 'falladas' | 'repaso';

export interface Item {
  id: string;
  orden: number[];
}

export interface Sesion {
  v: number;
  id: string;
  asig: string;
  modo: Modo;
  ref: string | null;
  titulo: string;
  contexto: string;
  items: Item[];
  resp: (number | null)[];
  i: number;
  inicio: number;
  limite?: number;
}

export interface Historial {
  id: string;
  asig: string;
  modo: Modo;
  ref: string | null;
  titulo: string;
  contexto: string;
  fecha: number;
  nota: number;
  ok: number;
  ko: number;
  bl: number;
  n: number;
  duracion?: number;
}

export interface Ultimo {
  s: Sesion;
  h: Historial;
  solo: boolean;
  agotado?: boolean;
}

export type TemaVisual = 'dark' | 'light' | 'auto';
export type Fondo = 'aurora' | 'oceano' | 'nebulosa' | 'grafito';
export type Estilo = 'liquid' | 'glass' | 'material' | 'flat';
export type Paleta = 'azul' | 'violeta' | 'verde' | 'rosa' | 'neutro';

export interface Ajustes {
  tema: TemaVisual;
  fondo: Fondo;
  estilo: Estilo;
  paleta: Paleta;
  fondoMov: boolean;
  minutos: number;
  movimiento: 'auto' | 'reducido';
}
