import { useState } from 'react';
import { AnimatePresence, m } from 'motion/react';
import { Accessibility, ChevronDown, ChevronRight, EyeOff, Image, Images, Layers, Monitor, Moon, Palette, Smartphone, Sun, Timer, Trash2, Waves } from 'lucide-react';
import type { Estilo, Fondo, Paleta, TemaVisual } from '../lib/types';
import { store, useStore } from '../lib/store';
import { confirmar } from '../components/Dialog';
import { Sheet } from '../components/Sheet';
import { Creditos, ListaOcultas } from '../components/Ocultas';

const FONDOS: { id: Fondo; n: string }[] = [
  { id: 'aurora', n: 'Aurora' },
  { id: 'oceano', n: 'Océano' },
  { id: 'nebulosa', n: 'Nebulosa' },
  { id: 'grafito', n: 'Grafito' }
];
const ESTILOS: { id: Estilo; n: string }[] = [
  { id: 'liquid', n: 'Liquid Glass' },
  { id: 'glass', n: 'Glass' },
  { id: 'material', n: 'Material' },
  { id: 'flat', n: 'Flat' }
];
const PALETAS: { id: Paleta; n: string }[] = [
  { id: 'azul', n: 'Azul' },
  { id: 'violeta', n: 'Violeta' },
  { id: 'verde', n: 'Verde' },
  { id: 'rosa', n: 'Rosa' },
  { id: 'neutro', n: 'Neutro' }
];
const TEMAS: { id: TemaVisual; n: string; I: typeof Sun }[] = [
  { id: 'dark', n: 'Oscuro', I: Moon },
  { id: 'light', n: 'Claro', I: Sun },
  { id: 'auto', n: 'Auto', I: Monitor }
];
const MINUTOS = [10, 15, 20, 30, 45, 0];

function Segmentado<T extends string | number>({ nombre, valor, opciones, onCambio, rejilla = false, lleno = false }: { nombre: string; valor: T; opciones: { v: T; n: string; I?: typeof Sun }[]; onCambio: (v: T) => void; rejilla?: boolean; lleno?: boolean }) {
  return (
    <div className={rejilla ? "segctl is-grid" : lleno ? "segctl is-full" : "segctl"} style={lleno ? ({ '--n': opciones.length } as React.CSSProperties) : undefined} role="radiogroup" aria-label={nombre}>
      {opciones.map(o => (
        <button key={String(o.v)} role="radio" aria-checked={valor === o.v} onClick={() => onCambio(o.v)}>
          {valor === o.v && <m.span layoutId={`seg-${nombre}`} className="segctl-sel" transition={{ type: 'spring', stiffness: 500, damping: 38 }} />}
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
  const [hoja, setHoja] = useState<'ocultas' | 'creditos' | null>(null);
  const nOcultas = useStore(e => Object.values(e.ocultas).reduce((t, l) => t + l.length, 0));
  const cristal = aj.estilo === 'liquid' || aj.estilo === 'glass';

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
              <Segmentado nombre="Tema" valor={aj.tema} opciones={TEMAS.map(t => ({ v: t.id, n: t.n, I: t.I }))} onCambio={v => store.setAjustes({ tema: v })} lleno />
            </div>
          </li>
          <li>
            <div className="row set-stack">
              <div className="set-head">
                <span className="tile is-gray"><Layers size={17} aria-hidden="true" /></span>
                <span className="row-t"><b>Estilo de las tarjetas</b></span>
              </div>
              <div className="fondos" role="radiogroup" aria-label="Estilo de las tarjetas">
                {ESTILOS.map(e => (
                  <button key={e.id} role="radio" aria-checked={aj.estilo === e.id} onClick={() => store.setAjustes({ estilo: e.id })}>
                    <span className="estilo-mini" data-e={e.id}>
                      <i />
                      {aj.estilo === e.id && <m.span layoutId="estilo-ring" className="fondo-ring" transition={{ type: 'spring', stiffness: 500, damping: 34 }} />}
                    </span>
                    {e.n}
                  </button>
                ))}
              </div>
            </div>
          </li>
          {cristal ? (
            <>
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
                        {aj.fondo === f.id && <m.span layoutId="fondo-ring" className="fondo-ring" transition={{ type: 'spring', stiffness: 500, damping: 34 }} />}
                      </span>
                      {f.n}
                    </button>
                  ))}
                </div>
              </div>
            </li>
              <li>
                <label className="row is-click">
                  <span className="tile is-gray"><Waves size={17} aria-hidden="true" /></span>
                  <span className="row-t"><b>Fondo en movimiento</b></span>
                  <span className="switch">
                    <input type="checkbox" role="switch" checked={aj.fondoMov} onChange={ev => store.setAjustes({ fondoMov: ev.target.checked })} />
                    <span className="switch-ui" aria-hidden="true" />
                  </span>
                </label>
              </li>
            </>
          ) : (
            <li>
              <div className="row set-stack">
                <div className="set-head">
                  <span className="tile is-gray"><Palette size={17} aria-hidden="true" /></span>
                  <span className="row-t"><b>Paleta de colores</b></span>
                </div>
                <div className="fondos paletas" role="radiogroup" aria-label="Paleta de colores">
                  {PALETAS.map(p => (
                    <button key={p.id} role="radio" aria-checked={aj.paleta === p.id} onClick={() => store.setAjustes({ paleta: p.id })}>
                      <span className="pal-mini" data-paleta={p.id}>
                        {aj.paleta === p.id && <m.span layoutId="pal-ring" className="pal-ring" transition={{ type: 'spring', stiffness: 500, damping: 34 }} />}
                      </span>
                      {p.n}
                    </button>
                  ))}
                </div>
              </div>
            </li>
          )}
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

      <section aria-labelledby="g-es">
        <div className="sec-h"><h2 id="g-es">Estudio</h2></div>
        <ul className="list glass">
          <li>
            <button className="row" onClick={() => setHoja('ocultas')}>
              <span className="tile is-gray"><EyeOff size={17} aria-hidden="true" /></span>
              <span className="row-t"><b>Preguntas que no te interesan</b><span>{nOcultas ? `${nOcultas} ocultas, puedes recuperarlas` : 'Ninguna oculta'}</span></span>
              <ChevronRight size={20} className="row-chev" aria-hidden="true" />
            </button>
          </li>
          <li>
            <button className="row" onClick={() => setHoja('creditos')}>
              <span className="tile is-gray"><Images size={17} aria-hidden="true" /></span>
              <span className="row-t"><b>Créditos de las imágenes</b></span>
              <ChevronRight size={20} className="row-chev" aria-hidden="true" />
            </button>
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
              <m.span className="row-chev" animate={{ rotate: instalar ? 180 : 0 }}><ChevronDown size={20} aria-hidden="true" /></m.span>
            </button>
            <AnimatePresence initial={false}>
              {instalar && (
                <m.div className="set-extra" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
                  <ol className="pasos">
                    <li><b>1</b>Abre esta web en Safari.</li>
                    <li><b>2</b>Toca Compartir, el cuadrado con una flecha hacia arriba.</li>
                    <li><b>3</b>Elige «Añadir a pantalla de inicio».</li>
                  </ol>
                </m.div>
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
      <Sheet abierto={hoja === 'ocultas'} onCerrar={() => setHoja(null)} titulo="No me interesan">
        <ListaOcultas />
      </Sheet>
      <Sheet abierto={hoja === 'creditos'} onCerrar={() => setHoja(null)} titulo="Créditos de las imágenes">
        <Creditos />
      </Sheet>
    </div>
  );
}
