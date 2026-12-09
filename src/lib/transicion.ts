import type { Transition, Variants } from 'motion/react';

export type Dir = 'tab' | 'push' | 'pop' | 'up' | 'down';

const nivel = (p0?: string) => (!p0 || p0 === 'progreso' || p0 === 'ajustes' ? 0 : p0 === 'resultado' || p0 === 'museo' ? 2 : p0 === 'simulacro' ? 3 : p0 === 'test' || p0 === 'aprender' ? 4 : 1);
const modal = (p0?: string) => p0 === 'simulacro' || p0 === 'test' || p0 === 'aprender';

export function direccion(antes: string | undefined, ahora: string | undefined): Dir {
  if (!modal(antes) && modal(ahora)) return 'up';
  if (modal(antes) && !modal(ahora)) return antes === 'test' && ahora === 'resultado' ? 'push' : 'down';
  const a = nivel(antes);
  const b = nivel(ahora);
  if (a === 0 && b === 0) return 'tab';
  return b >= a ? 'push' : 'pop';
}

export const IOS: Transition = { type: 'spring', stiffness: 330, damping: 36, mass: 1 };
const fundido: Transition = { duration: 0.24, ease: [0.25, 0.1, 0.25, 1] };

export const paginas: Variants = {
  entra: (d: Dir) =>
    d === 'push' ? { x: '100%', opacity: 1, zIndex: 2 }
    : d === 'pop' ? { x: '-24%', opacity: 0.5, zIndex: 0 }
    : d === 'up' ? { y: '100%', opacity: 1, zIndex: 2 }
    : d === 'down' ? { scale: 0.95, opacity: 0.5, zIndex: 0 }
    : { opacity: 0 },
  centro: (d: Dir) => ({
    x: 0,
    y: 0,
    scale: 1,
    opacity: 1,
    transition: d === 'tab' ? fundido : { ...IOS, opacity: fundido }
  }),
  sale: (d: Dir) =>
    d === 'push' ? { x: '-24%', opacity: 0, zIndex: 0, transition: { ...IOS, opacity: { duration: 0.32 } } }
    : d === 'pop' ? { x: '100%', zIndex: 2, transition: IOS }
    : d === 'up' ? { scale: 0.94, opacity: 0, zIndex: 0, transition: { ...IOS, opacity: { duration: 0.35 } } }
    : d === 'down' ? { y: '100%', zIndex: 2, transition: IOS }
    : { opacity: 0, transition: { duration: 0.12 } }
};
