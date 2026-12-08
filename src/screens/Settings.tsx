import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Accessibility, ChevronDown, Image, Monitor, Moon, Smartphone, Sun, Timer, Trash2 } from 'lucide-react';
import type { Fondo, TemaVisual } from '../lib/types';
import { store, useStore } from '../lib/store';
import { confirmar } from '../components/Dialog';

const FONDOS: { id: Fondo; n: string }[] = [
  { id: 'aurora', n: 'Aurora' },
  { id: 'oceano', n: 'Océano' },
  { id: 'nebulosa', n: 'Nebulosa' },
  { id: 'grafito', n: 'Grafito' }
];
const TEMAS: { id: TemaVisual; n: string; I: typeof Sun }[] = [
  { id: 'dark', n: 'Oscuro', I: Moon },
  { id: 'light', n: 'Claro', I: Sun },
  { id: 'auto', n: 'Auto', I: Monitor }
];
const MINUTOS = [10, 15, 20, 30, 45, 0];

function Segmentado<T extends string | number>({ nombre, valor, opciones, onCambio, rejilla = false }: { nombre: string; valor: T; opciones: { v: T; n: string; I?: typeof Sun }[]; onCambio: (v: T) => void; rejilla?: boolean }) {
  return (
    <div className={rejilla ? "segctl is-grid" : "segctl"} role="radiogroup" aria-label={nombre}>
      {opciones.map(o => (
        <button key={String(o.v)} role="radio" aria-checked={valor === o.v} onClick={() => onCambio(o.v)}>
          {valor === o.v && <motion.span layoutId={`seg-${nombre}`} className="segctl-sel" transition={{ type: 'spring', stiffness: 500, damping: 38 }} />}
          {o.I && <o.I size={16} aria-hidden="true" />}
          <span>{o.n}</span>
        </button>
      ))}
    </div>
  );
}

export default function Settings() {
  const aj = useStore(e => e.ajustes);
  const [instalar, setInstalar] = useState(false);

  const borrar = async () => {
    const ok = await confirmar({ titulo: '¿Borrar todo tu progreso?', texto: 'Se eliminarán tus notas, el test a medias y las preguntas falladas de este dispositivo. No se puede deshacer.', si: 'Borrar', tono: 'peligro', Icono: Trash2 });
    if (ok) store.borrarTodo();
  };

  return (
    <div className="wrap settings">
      <header className="ph"><h1 className="lt">Ajustes</h1></header>

      <section aria-labelledby="g-ap">
        <div className="sec-h"><h2 id="g-ap">Apariencia</h2></div>
        <ul className="list glass">
          <li>
            <div className="row set-stack">
              <div className="set-head">
                <span className="tile is-gray"><Moon size={17} aria-hidden="true" /></span>
                <span className="row-t"><b>Tema</b></span>
              </div>
              <Segmentado nombre="Tema" valor={aj.tema} opciones={TEMAS.map(t => ({ v: t.id, n: t.n, I: t.I }))} onCambio={v => store.setAjustes({ tema: v })} />
            </div>
          </li>
          <li>
            <div className="row set-stack">
              <div className="set-head">
                <span className="tile is-gray"><Image size={17} aria-hidden="true" /></span>
                <span className="row-t"><b>Fondo</b></span>
              </div>
              <div className="fondos" role="radiogroup" aria-label="Fondo">
                {FONDOS.map(f => (
                  <button key={f.id} role="radio" aria-checked={aj.fondo === f.id} onClick={() => store.setAjustes({ fondo: f.id })}>
                    <span className="fondo-mini" data-fondo={f.id}>
                      {aj.fondo === f.id && <motion.span layoutId="fondo-ring" className="fondo-ring" transition={{ type: 'spring', stiffness: 500, damping: 34 }} />}
                    </span>
                    {f.n}
                  </button>
                ))}
              </div>
            </div>
          </li>
        </ul>
      </section>

      <section aria-labelledby="g-ex">
        <div className="sec-h"><h2 id="g-ex">Simulacro</h2></div>
        <ul className="list glass">
          <li>
            <div className="row set-stack">
              <div className="set-head">
                <span className="tile" data-mode="examen"><Timer size={17} aria-hidden="true" /></span>
                <span className="row-t"><b>Tiempo del examen</b><span>Al llegar a cero se entrega solo</span></span>
              </div>
              <Segmentado nombre="Tiempo" valor={aj.minutos} opciones={MINUTOS.map(m => ({ v: m, n: m ? `${m} min` : 'Sin límite' }))} onCambio={v => store.setAjustes({ minutos: v })} rejilla />
            </div>
          </li>
        </ul>
      </section>

      <section aria-labelledby="g-ot">
        <div className="sec-h"><h2 id="g-ot">Otros</h2></div>
        <ul className="list glass">
          <li>
            <label className="row is-click">
              <span className="tile is-gray"><Accessibility size={17} aria-hidden="true" /></span>
              <span className="row-t"><b>Reducir animaciones</b></span>
              <span className="switch">
                <input type="checkbox" role="switch" checked={aj.movimiento === 'reducido'} onChange={e => store.setAjustes({ movimiento: e.target.checked ? 'reducido' : 'auto' })} />
                <span className="switch-ui" aria-hidden="true" />
              </span>
            </label>
          </li>
          <li>
            <button className="row" aria-expanded={instalar} onClick={() => setInstalar(!instalar)}>
              <span className="tile is-gray"><Smartphone size={17} aria-hidden="true" /></span>
              <span className="row-t"><b>Instalar en el iPhone</b><span>Pantalla completa y sin conexión</span></span>
              <motion.span className="row-chev" animate={{ rotate: instalar ? 180 : 0 }}><ChevronDown size={20} aria-hidden="true" /></motion.span>
            </button>
            <AnimatePresence initial={false}>
              {instalar && (
                <motion.div className="set-extra" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
                  <ol className="pasos">
                    <li><b>1</b>Abre esta web en Safari.</li>
                    <li><b>2</b>Toca Compartir, el cuadrado con una flecha hacia arriba.</li>
                    <li><b>3</b>Elige «Añadir a pantalla de inicio».</li>
                  </ol>
                </motion.div>
              )}
            </AnimatePresence>
          </li>
          <li>
            <button className="row set-danger" onClick={borrar}>
              <span className="tile" data-mode="examen"><Trash2 size={17} aria-hidden="true" /></span>
              <span className="row-t"><b>Borrar mi progreso</b></span>
            </button>
          </li>
        </ul>
        <p className="set-note">Tu progreso se guarda solo en este dispositivo. Nadie más puede verlo.</p>
      </section>
    </div>
  );
}
