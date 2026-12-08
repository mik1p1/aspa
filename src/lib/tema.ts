import { useEffect, useState } from 'react';
import { useStore } from './store';

const mq = matchMedia('(prefers-color-scheme: light)');

export function useTemaAplicado() {
  const { tema, boli } = useStore(e => e.ajustes);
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
    h.dataset.accent = boli;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', real === 'light' ? '#F2F3F6' : '#090B10');
  }, [real, boli]);
  return real;
}
