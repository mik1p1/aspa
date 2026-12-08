import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Accessibility, ChevronDown, Monitor, Moon, Palette, Smartphone, Sun, Timer, Trash2 } from 'lucide-react';
import type { Acento, TemaVisual } from '../lib/types';
import { store, useStore } from '../lib/store';
import { confirmar } from '../components/Dialog';

const ACENTOS: { id: Acento; n: string; dark: string; light: string }[] = [
  { id: 'fosforito', n: 'Amarillo', dark: '#F5D44E', light: '#F2CB2F' },
  { id: 'azul', n: 'Azul', dark: '#8DB0FF', light: '#2C58D1' },
  { id: 'menta', n: 'Menta', dark: '#5EDDB4', light: '#0E7C66' },
  { id: 'lila', n: 'Lila', dark: '#C2ABFF', light: '#6946CA' },
  { id: 'grafito', n: 'Blanco', dark: '#ECEEF2', light: '#1C2028' }
];
const TEMAS: { id: TemaVisual; n: string; I: typeof Sun }[] = [
  { id: 'dark', n: 'Oscuro', I: Moon },
  { id: 'light', n: 'Claro', I: Sun },
  { id: 'auto', n: 'Automático', I: Monitor }
];
const MINUTOS = [10, 15, 20, 30, 45, 0];

function Segmentado<T extends string | number>({ nombre, valor, opciones, onCambio }: { nombre: string; valor: T; opciones: { v: T; n: string; I?: typeof Sun }[]; onCambio: (v: T) => void }) {
  return (
    <div className="segctl" role="radiogroup" aria-label={nombre}>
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
  const real = aj.tema === 'auto' ? (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark') : aj.tema;
  const [instalar, setInstalar] = useState(false);

  const borrar = async () => {
    const ok = await confirmar({ titulo: '¿Borrar todo tu progreso?', texto: 'Se eliminarán tus notas, la tarea a medias y las preguntas falladas de este dispositivo. No se puede deshacer.', si: 'Borrar progreso', tono: 'peligro', Icono: Trash2 });
    if (ok) store.borrarTodo();
  };

  return (
    <div className="wrap settings">
      <header className="page-head">
        <h1>Ajustes</h1>
        <p className="lead">Toca cualquier opción para cambiarla. Se guarda al momento.</p>
      </header>

      <section className="set-group" aria-labelledby="g-ap">
        <h2 className="sec-t" id="g-ap">Apariencia</h2>
        <div className="set-card">
          <div className="set-row">
            <span className="set-ico"><Moon size={18} aria-hidden="true" /></span>
            <span className="set-tt"><b>Tema</b><span>Colores claros u oscuros</span></span>
            <Segmentado nombre="Tema" valor={aj.tema} opciones={TEMAS.map(t => ({ v: t.id, n: t.n, I: t.I }))} onCambio={v => store.setAjustes({ tema: v })} />
          </div>
          <div className="set-row">
            <span className="set-ico"><Palette size={18} aria-hidden="true" /></span>
            <span className="set-tt"><b>Color de acento</b><span>Botones y lo que marcas</span></span>
            <div className="swatches" role="radiogroup" aria-label="Color de acento">
              {ACENTOS.map(c => (
                <button key={c.id} role="radio" aria-checked={aj.boli === c.id} aria-label={c.n} title={c.n} onClick={() => store.setAjustes({ boli: c.id })}>
                  <i style={{ background: real === 'light' ? c.light : c.dark }} />
                  {aj.boli === c.id && <motion.span layoutId="sw-ring" className="sw-ring" transition={{ type: 'spring', stiffness: 500, damping: 34 }} />}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="set-group" aria-labelledby="g-ex" data-mode="examen">
        <h2 className="sec-t" id="g-ex">Simulacro</h2>
        <div className="set-card">
          <div className="set-row">
            <span className="set-ico"><Timer size={18} aria-hidden="true" /></span>
            <span className="set-tt"><b>Tiempo del examen</b><span>Al llegar a cero se entrega solo</span></span>
            <Segmentado nombre="Tiempo" valor={aj.minutos} opciones={MINUTOS.map(m => ({ v: m, n: m ? `${m} min` : 'Sin límite' }))} onCambio={v => store.setAjustes({ minutos: v })} />
          </div>
        </div>
      </section>

      <section className="set-group" aria-labelledby="g-ac">
        <h2 className="sec-t" id="g-ac">Accesibilidad</h2>
        <div className="set-card">
          <label className="set-row is-click">
            <span className="set-ico"><Accessibility size={18} aria-hidden="true" /></span>
            <span className="set-tt"><b>Reducir animaciones</b><span>Menos movimiento en pantalla</span></span>
            <span className="switch">
              <input type="checkbox" role="switch" checked={aj.movimiento === 'reducido'} onChange={e => store.setAjustes({ movimiento: e.target.checked ? 'reducido' : 'auto' })} />
              <span className="switch-ui" aria-hidden="true" />
            </span>
          </label>
        </div>
      </section>

      <section className="set-group" aria-labelledby="g-app">
        <h2 className="sec-t" id="g-app">App</h2>
        <div className="set-card">
          <button className="set-row is-click" aria-expanded={instalar} onClick={() => setInstalar(!instalar)}>
            <span className="set-ico"><Smartphone size={18} aria-hidden="true" /></span>
            <span className="set-tt"><b>Instalar en el iPhone</b><span>Pantalla completa y sin conexión</span></span>
            <motion.span className="set-chev" animate={{ rotate: instalar ? 180 : 0 }}><ChevronDown size={18} aria-hidden="true" /></motion.span>
          </button>
          <AnimatePresence initial={false}>
            {instalar && (
              <motion.div className="set-extra" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
                <ol className="pasos">
                  <li><b>1</b>Abre esta web en Safari.</li>
                  <li><b>2</b>Toca el botón Compartir, el cuadrado con una flecha hacia arriba.</li>
                  <li><b>3</b>Elige «Añadir a pantalla de inicio».</li>
                </ol>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      <section className="set-group" aria-labelledby="g-da">
        <h2 className="sec-t" id="g-da">Tus datos</h2>
        <div className="set-card">
          <button className="set-row is-click is-danger" onClick={borrar}>
            <span className="set-ico"><Trash2 size={18} aria-hidden="true" /></span>
            <span className="set-tt"><b>Borrar mi progreso</b><span>Notas, tarea a medias y falladas</span></span>
          </button>
        </div>
        <p className="set-note">Todo se guarda solo en este dispositivo. Nadie más puede verlo.</p>
      </section>
    </div>
  );
}
