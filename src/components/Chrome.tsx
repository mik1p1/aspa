import { useEffect, useState } from 'react';
import { ArrowLeft, ChartNoAxesColumn, House, Settings } from 'lucide-react';
import { motion } from 'motion/react';

type Seccion = 'inicio' | 'progreso' | 'ajustes';

const SECCIONES = [
  { id: 'inicio', href: '#/', texto: 'Inicio', Icono: House },
  { id: 'progreso', href: '#/progreso', texto: 'Progreso', Icono: ChartNoAxesColumn },
  { id: 'ajustes', href: '#/ajustes', texto: 'Ajustes', Icono: Settings }
] as const;

export function Marca({ tam = 28 }: { tam?: number }) {
  return (
    <svg width={tam} height={tam} viewBox="0 0 256 256" aria-hidden="true" className="marca">
      <g fill="none" stroke="currentColor" strokeWidth="16" opacity=".55">
        <rect x="24" y="24" width="92" height="92" rx="22" />
        <rect x="24" y="140" width="92" height="92" rx="22" />
        <rect x="140" y="140" width="92" height="92" rx="22" />
      </g>
      <rect x="140" y="24" width="92" height="92" rx="22" fill="var(--ac)" />
      <path d="M164 48 208 92M208 48 164 92" stroke="var(--on-ac)" strokeWidth="18" strokeLinecap="round" />
    </svg>
  );
}

function useScrolled() {
  const [s, set] = useState(false);
  useEffect(() => {
    const f = () => set(scrollY > 8);
    f();
    addEventListener('scroll', f, { passive: true });
    return () => removeEventListener('scroll', f);
  }, []);
  return s;
}

export function TopBar({ seccion, atras }: { seccion: Seccion | null; atras: { href: string; texto: string } | null }) {
  const scrolled = useScrolled();
  return (
    <header className={scrolled ? 'topbar is-scrolled' : 'topbar'}>
      <div className="wrap topbar-in">
        {atras && (
          <a className="btn-icon back" href={atras.href} aria-label={`Volver a ${atras.texto}`}>
            <ArrowLeft size={20} aria-hidden="true" />
            <span className="back-t">{atras.texto}</span>
          </a>
        )}
        <a className={atras ? 'brand has-back' : 'brand'} href="#/" aria-label="Aspa, ir al inicio">
          <Marca />
          <span>Aspa</span>
        </a>
        <nav className="topnav" aria-label="Secciones">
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

export function TabBar({ seccion }: { seccion: Seccion }) {
  return (
    <nav className="tabbar" aria-label="Secciones">
      {SECCIONES.map(({ id, href, texto, Icono }) => (
        <a key={id} href={href} aria-current={seccion === id ? 'page' : undefined}>
          {seccion === id && <motion.span layoutId="tab-sel" className="tab-sel" transition={{ type: 'spring', stiffness: 500, damping: 36 }} />}
          <Icono size={22} aria-hidden="true" />
          <span>{texto}</span>
        </a>
      ))}
    </nav>
  );
}

export function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer-in">
        <div className="footer-brand">
          <Marca tam={22} />
          <span>Aspa</span>
        </div>
        <p>Tests tipo examen para preparar el grado. Tus respuestas y notas se guardan solo en este dispositivo.</p>
        <nav aria-label="Pie">
          <a href="#/">Inicio</a>
          <a href="#/progreso">Progreso</a>
          <a href="#/ajustes">Ajustes</a>
        </nav>
      </div>
    </footer>
  );
}
