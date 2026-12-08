import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useMedia } from '../lib/useMedia';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';

export function Sheet({ abierto, onCerrar, titulo, children }: { abierto: boolean; onCerrar: () => void; titulo: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const lateral = useMedia('(min-width: 900px)');
  const fuera = lateral ? { x: '100%', y: 0 } : { x: 0, y: '100%' };
  useEffect(() => {
    if (!abierto) return;
    const previo = document.activeElement as HTMLElement;
    ref.current?.querySelector<HTMLElement>('button')?.focus();
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') onCerrar(); };
    addEventListener('keydown', k);
    document.body.style.overflow = 'hidden';
    document.documentElement.classList.add('con-hoja');
    return () => {
      removeEventListener('keydown', k);
      document.body.style.overflow = '';
      document.documentElement.classList.remove('con-hoja');
      previo?.focus?.();
    };
  }, [abierto, onCerrar]);

  return createPortal(
    <AnimatePresence>
      {abierto && (
        <motion.div className="overlay overlay-sheet" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={e => { if (e.target === e.currentTarget) onCerrar(); }}>
          <motion.div
            ref={ref}
            className="sheet glass"
            role="dialog"
            aria-modal="true"
            aria-labelledby="sheet-t"
            initial={fuera}
            animate={{ x: 0, y: 0 }}
            exit={fuera}
            transition={{ type: 'spring', stiffness: 380, damping: 40 }}
          >
            <div className="sheet-grab" aria-hidden="true" />
            <div className="sheet-head">
              <h2 id="sheet-t">{titulo}</h2>
              <button className="btn-circle glass" onClick={onCerrar} aria-label="Cerrar"><X size={20} aria-hidden="true" /></button>
            </div>
            <div className="sheet-body">{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
