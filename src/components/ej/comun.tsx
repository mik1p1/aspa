import { Fragment, useEffect, useRef, useState } from 'react';
import { Hourglass, MapPin, Shapes } from 'lucide-react';
import { PERIODOS, type Ficha, type Nota, type Periodo } from '../../lib/aprender/tipos';

export interface Resultado {
  clave: string;
  nota: Nota;
}

export interface PropsEj<E> {
  ej: E;
  rendido: boolean;
  onFin: (r: Resultado[], avanzar?: boolean) => void;
}

export const fc = (f: Ficha) => 'f:' + f.id;

export function Negrita({ texto }: { texto: string }) {
  const partes = texto.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return (
    <>
      {partes.map((p, i) =>
        p.startsWith('**') ? <b key={i} className="neg">{p.slice(2, -2)}</b>
        : p.startsWith('*') ? <i key={i}>{p.slice(1, -1)}</i>
        : <Fragment key={i}>{p}</Fragment>
      )}
    </>
  );
}

export const sinMarcas = (t: string) => t.replace(/\*+/g, '');

export function Chip({ periodo }: { periodo: Periodo }) {
  const p = PERIODOS[periodo];
  return <span className="chip-per" style={{ '--per': p.color } as React.CSSProperties}><i />{p.nombre}</span>;
}

export function Foto({ src, alt, className = '', style }: { src: string; alt: string; className?: string; style?: React.CSSProperties }) {
  const [ok, setOk] = useState(false);
  return (
    <span className={'ej-marco ' + className + (ok ? ' is-cargada' : '')}>
      <img src={src} alt={alt} decoding="async" onLoad={() => setOk(true)} style={style} draggable={false} />
    </span>
  );
}

export function Datos({ f }: { f: Ficha }) {
  return (
    <ul className="datos">
      <li><Shapes size={16} aria-hidden="true" /><span><em>Qué es</em>{f.que}</span></li>
      <li><MapPin size={16} aria-hidden="true" /><span><em>Dónde</em>{f.donde}</span></li>
      <li><Hourglass size={16} aria-hidden="true" /><span><em>Cuándo</em>{f.cuando}</span></li>
    </ul>
  );
}

/** Las palabras en negrita de un texto: lo único que hay que recordar. */
export const palabrasClave = (t: string, max = 3) => [...t.matchAll(/\*\*([^*]+)\*\*/g)].map(x => x[1]).slice(0, max);

export function Claves({ texto, max = 3 }: { texto: string; max?: number }) {
  const l = palabrasClave(texto, max);
  if (!l.length) return null;
  return <ul className="kw" aria-label="Palabras clave">{l.map(k => <li key={k}>{k}</li>)}</ul>;
}

/** Ficha completa: solo para el museo, no para estudiar. */
export function FichaMini({ f, conDatos = true }: { f: Ficha; conDatos?: boolean }) {
  return (
    <div className="fmini" style={{ '--per': PERIODOS[f.periodo].color } as React.CSSProperties}>
      <Foto src={f.fotos[0]} alt={f.nombre} className="fmini-foto" />
      <div className="fmini-t">
        <b>{f.nombre}</b>
        <Chip periodo={f.periodo} />
        <Claves texto={f.clave} />
        {conDatos && <Datos f={f} />}
      </div>
    </div>
  );
}

/** Teclas 1-9 / A-D para elegir opción. */
export function useTeclas(n: number, activo: boolean, elegir: (i: number) => void) {
  const ref = useRef(elegir);
  ref.current = elegir;
  useEffect(() => {
    if (!activo) return;
    const h = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || (e.target as HTMLElement)?.closest?.('input,textarea')) return;
      const k = e.key.toLowerCase();
      let i = -1;
      if (/^[1-9]$/.test(k)) i = +k - 1;
      else if (/^[a-d]$/.test(k)) i = k.charCodeAt(0) - 97;
      if (i >= 0 && i < n) { e.preventDefault(); ref.current(i); }
    };
    addEventListener('keydown', h);
    return () => removeEventListener('keydown', h);
  }, [n, activo]);
}
