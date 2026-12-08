import { useEffect, useState } from 'react';
import { useStore } from './store';

const mq = matchMedia('(prefers-color-scheme: light)');

export function useTemaAplicado() {
  const { tema, fondo, movimiento, estilo, paleta, fondoMov } = useStore(e => e.ajustes);
  const [claroSistema, setClaro] = useState(mq.matches);
  useEffect(() => {
    const f = () => setClaro(mq.matches);
    mq.addEventListener('change', f);
    return () => mq.removeEventListener('change', f);
  }, []);
  const real = tema === 'auto' ? (claroSistema ? 'light' : 'dark') : tema;
  useEffect(() => {
    const h = document.documentElement;
    h.dataset.theme = real;
    h.dataset.fondo = fondo;
    h.dataset.motion = movimiento;
    h.dataset.estilo = estilo;
    h.dataset.paleta = paleta;
    h.dataset.fondoMov = fondoMov ? 'si' : 'no';
    const bg = getComputedStyle(h).getPropertyValue('--bg').trim();
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', bg || (real === 'light' ? '#EEEFF4' : '#05060A'));
  }, [real, fondo, movimiento, estilo, paleta, fondoMov]);
  return real;
}
