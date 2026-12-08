import { useEffect, useRef, useSyncExternalStore } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import type { LucideIcon } from 'lucide-react';

interface Peticion {
  titulo: string;
  texto?: string;
  si: string;
  no?: string;
  tono?: 'normal' | 'peligro' | 'examen';
  Icono?: LucideIcon;
  resolver: (v: boolean) => void;
}

let actual: Peticion | null = null;
const oyentes = new Set<() => void>();
const emitir = () => oyentes.forEach(f => f());

export function confirmar(p: Omit<Peticion, 'resolver'>): Promise<boolean> {
  return new Promise(resolver => {
    actual = { ...p, resolver };
    emitir();
  });
}

function cerrar(v: boolean) {
  const p = actual;
  actual = null;
  emitir();
  p?.resolver(v);
}

export function DialogHost() {
  const p = useSyncExternalStore(f => { oyentes.add(f); return () => oyentes.delete(f); }, () => actual);
  const noRef = useRef<HTMLButtonElement>(null);
  const previo = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!p) return;
    previo.current = document.activeElement as HTMLElement;
    noRef.current?.focus();
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') cerrar(false); };
    addEventListener('keydown', k);
    return () => {
      removeEventListener('keydown', k);
      previo.current?.focus?.();
    };
  }, [p]);

  const clase = p?.tono === 'peligro' ? 'btn btn-danger-solid' : p?.tono === 'examen' ? 'btn btn-exam' : 'btn btn-primary';
  return (
    <AnimatePresence>
      {p && (
        <motion.div className="overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={e => { if (e.target === e.currentTarget) cerrar(false); }}>
          <motion.div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="dlg-t"
            aria-describedby={p.texto ? 'dlg-d' : undefined}
            className="dialog"
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 420, damping: 34 }}
          >
            {p.Icono && <span className={`dialog-ico tono-${p.tono || 'normal'}`}><p.Icono size={22} aria-hidden="true" /></span>}
            <h2 id="dlg-t">{p.titulo}</h2>
            {p.texto && <p id="dlg-d">{p.texto}</p>}
            <div className="dialog-btns">
              <button ref={noRef} className="btn btn-quiet" onClick={() => cerrar(false)}>{p.no || 'Cancelar'}</button>
              <button className={clase} onClick={() => cerrar(true)}>{p.si}</button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
