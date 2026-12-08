import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown, X } from 'lucide-react';

const CLAVE = 'aspa.v1.banner';

function plataforma(): 'ios' | 'android' | null {
  const ua = navigator.userAgent;
  const instalada = matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
  if (instalada) return null;
  if (/iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) return 'ios';
  if (/Android/.test(ua)) return 'android';
  return null;
}

function cerradoAntes() {
  try {
    return localStorage.getItem(CLAVE) === 'cerrado';
  } catch {
    return false;
  }
}

export function InstalarBanner() {
  const [visible, setVisible] = useState(() => !cerradoAntes() && plataforma() !== null);
  const [pasos, setPasos] = useState(false);
  const sistema = plataforma();

  const cerrar = () => {
    try {
      localStorage.setItem(CLAVE, 'cerrado');
    } catch {
      return setVisible(false);
    }
    setVisible(false);
  };

  return (
    <AnimatePresence initial={false}>
      {visible && sistema && (
        <motion.aside className="instalar glass" aria-label="Instalar la app" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96 }}>
          <div className="instalar-top">
            <img src="icons/icon-192.png" alt="" width="48" height="48" />
            <div className="instalar-t">
              <b>Instala Aspa</b>
              <span>Como una app, a pantalla completa</span>
            </div>
            <button className="btn-circle instalar-x" onClick={cerrar} aria-label="No mostrar más"><X size={18} aria-hidden="true" /></button>
          </div>
          <button className="instalar-como" aria-expanded={pasos} onClick={() => setPasos(!pasos)}>
            {pasos ? 'Ocultar pasos' : 'Ver cómo'}
            <motion.span animate={{ rotate: pasos ? 180 : 0 }}><ChevronDown size={17} aria-hidden="true" /></motion.span>
          </button>
          <AnimatePresence initial={false}>
            {pasos && (
              <motion.ol className="pasos instalar-pasos" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
                {sistema === 'ios' ? (
                  <>
                    <li><b>1</b>Toca Compartir, el cuadrado con una flecha hacia arriba.</li>
                    <li><b>2</b>Elige «Añadir a pantalla de inicio».</li>
                  </>
                ) : (
                  <>
                    <li><b>1</b>Toca el menú de los tres puntos del navegador.</li>
                    <li><b>2</b>Elige «Instalar aplicación» o «Añadir a pantalla de inicio».</li>
                  </>
                )}
              </motion.ol>
            )}
          </AnimatePresence>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
