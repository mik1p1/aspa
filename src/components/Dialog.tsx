import { useEffect, useRef, useSyncExternalStore } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import type { LucideIcon } from 'lucide-react';

type Respuesta = 'si' | 'alt' | 'no';

interface Peticion {
  titulo: string;
  texto?: string;
  si: string;
  alt?: string;
  no?: string;
  tono?: 'normal' | 'peligro' | 'examen';
  Icono?: LucideIcon;
  resolver: (v: Respuesta) => void;
}

let actual: Peticion | null = null;
const oyentes = new Set<() => void>();
const emitir = () => oyentes.forEach(f => f());

export function elegir(p: Omit<Peticion, 'resolver'>): Promise<Respuesta> {
  return new Promise(resolver => {
    actual = { ...p, resolver };
    emitir();
  });
}

export async function confirmar(p: Omit<Peticion, 'resolver' | 'alt'>): Promise<boolean> {
  return (await elegir(p)) === 'si';
}

function cerrar(v: Respuesta) {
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
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') cerrar('no'); };
    addEventListener('keydown', k);
    return () => {
      removeEventListener('keydown', k);
      previo.current?.focus?.();
    };
  }, [p]);

  const modo = p?.tono === 'peligro' || p?.tono === 'examen' ? 'examen' : 'estudio';
  return (
    <AnimatePresence>
      {p && (
        <motion.div className="overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={e => { if (e.target === e.currentTarget) cerrar('no'); }}>
          <motion.div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="dlg-t"
            aria-describedby={p.texto ? 'dlg-d' : undefined}
            className="dialog glass"
            initial={{ opacity: 0, scale: 1.14 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1, transition: { duration: 0.18 } }}
            transition={{ type: 'spring', stiffness: 520, damping: 34 }}
          >
            {p.Icono && <span className="tile tile-lg is-soft" data-mode={modo}><p.Icono size={22} aria-hidden="true" /></span>}
            <h2 id="dlg-t">{p.titulo}</h2>
            {p.texto && <p id="dlg-d">{p.texto}</p>}
            {p.alt ? (
              <div className="dialog-btns is-col">
                <button className="btn btn-fill" data-mode={modo} onClick={() => cerrar('si')}>{p.si}</button>
                <button className="btn btn-gray" onClick={() => cerrar('alt')}>{p.alt}</button>
                <button ref={noRef} className="btn btn-plain is-muted" onClick={() => cerrar('no')}>{p.no || 'Cancelar'}</button>
              </div>
            ) : (
              <div className="dialog-btns">
                <button ref={noRef} className="btn btn-gray" onClick={() => cerrar('no')}>{p.no || 'Cancelar'}</button>
                <button className="btn btn-fill" data-mode={modo} onClick={() => cerrar('si')}>{p.si}</button>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
