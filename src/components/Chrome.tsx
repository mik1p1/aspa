import { useEffect, useState } from 'react';
import { ChartNoAxesColumn, ChevronLeft, House, Settings } from 'lucide-react';
import { motion } from 'motion/react';

export type Seccion = 'inicio' | 'progreso' | 'ajustes';

const SECCIONES = [
  { id: 'inicio', href: '#/', texto: 'Inicio', Icono: House },
  { id: 'progreso', href: '#/progreso', texto: 'Progreso', Icono: ChartNoAxesColumn },
  { id: 'ajustes', href: '#/ajustes', texto: 'Ajustes', Icono: Settings }
] as const;

export function Marca({ tam = 28 }: { tam?: number }) {
  return (
    <svg width={tam} height={tam} viewBox="0 0 256 256" aria-hidden="true" className="marca">
      <g fill="none" stroke="currentColor" strokeWidth="16" opacity=".5">
        <rect x="24" y="24" width="92" height="92" rx="24" />
        <rect x="24" y="140" width="92" height="92" rx="24" />
        <rect x="140" y="140" width="92" height="92" rx="24" />
      </g>
      <rect x="140" y="24" width="92" height="92" rx="24" fill="var(--blue-fill)" />
      <path d="M164 48 208 92M208 48 164 92" stroke="#fff" strokeWidth="18" strokeLinecap="round" />
    </svg>
  );
}

function useScrolled(umbral: number) {
  const [s, set] = useState(false);
  useEffect(() => {
    const f = () => set(scrollY > umbral);
    f();
    addEventListener('scroll', f, { passive: true });
    return () => removeEventListener('scroll', f);
  }, [umbral]);
  return s;
}

export function TopBar({ titulo, seccion, atras }: { titulo: string; seccion: Seccion | null; atras: { href: string; texto: string } | null }) {
  const scrolled = useScrolled(40);
  return (
    <header className={scrolled ? 'topbar is-scrolled' : 'topbar'}>
      <div className="wrap topbar-in">
        {atras && (
          <a className="back" href={atras.href} aria-label={`Volver a ${atras.texto}`}>
            <ChevronLeft size={26} strokeWidth={2.2} aria-hidden="true" />
            <span>{atras.texto}</span>
          </a>
        )}
        <a className="brand" href="#/" aria-label="Aspa, ir al inicio">
          <Marca />
          <span>Aspa</span>
        </a>
        <span className="topbar-t" aria-hidden="true">{titulo}</span>
        <nav className="topnav glass" aria-label="Secciones">
          {SECCIONES.map(({ id, href, texto, Icono }) => (
            <a key={id} href={href} aria-current={seccion === id ? 'page' : undefined}>
              {seccion === id && <motion.span layoutId="topnav-sel" className="topnav-sel" transition={{ type: 'spring', stiffness: 500, damping: 38 }} />}
              <Icono size={17} aria-hidden="true" />
              <span>{texto}</span>
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}

const rebote = {
  on: { scale: [1, 1.24, 0.94, 1], transition: { duration: 0.45, times: [0, 0.35, 0.7, 1] } },
  off: { scale: 1 }
};

export function TabBar({ seccion }: { seccion: Seccion }) {
  return (
    <nav className="tabbar glass" aria-label="Secciones">
      {SECCIONES.map(({ id, href, texto, Icono }) => (
        <a key={id} href={href} aria-current={seccion === id ? 'page' : undefined}>
          {seccion === id && <motion.span layoutId="tab-sel" className="tab-sel" transition={{ type: 'spring', stiffness: 480, damping: 34 }} />}
          <motion.span className="tab-ico" variants={rebote} animate={seccion === id ? 'on' : 'off'} initial={false}>
            <Icono size={23} strokeWidth={seccion === id ? 2.3 : 1.9} aria-hidden="true" />
          </motion.span>
          <span>{texto}</span>
        </a>
      ))}
    </nav>
  );
}
