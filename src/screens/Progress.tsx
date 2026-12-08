import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown, RotateCcw } from 'lucide-react';
import type { Catalogo, Historial } from '../lib/types';
import { useStore } from '../lib/store';
import { MODOS } from '../lib/quiz';
import { empezar } from '../lib/acciones';
import { momento, nota } from '../lib/format';
import { Estado } from '../components/Estado';

export default function Progress({ catalogo }: { catalogo: Catalogo }) {
  const hist = useStore(e => e.historial);
  const falladas = useStore(e => e.falladas);
  const activas = catalogo.asignaturas.filter(a => hist.some(h => h.asig === a.id) || Object.keys(falladas[a.id] || {}).length);

  if (!activas.length) {
    return <Estado titulo="Aún no hay nada por aquí" texto="Cuando termines tu primer test verás tu evolución, tu media y las preguntas que te faltan por dominar." img="img/grafica.webp" accion={{ texto: 'Elegir un test', href: '#/' }} />;
  }

  return (
    <div className="wrap progress">
      <header className="page-head">
        <h1>Tu progreso</h1>
        <p className="lead">Tu evolución y lo que te queda por dominar.</p>
      </header>
      {activas.map(a => {
        const h = hist.filter(x => x.asig === a.id);
        const nf = Object.keys(falladas[a.id] || {}).length;
        return <Bloque key={a.id} nombre={a.nombre} logo={a.logo} asig={a.id} h={h} nf={nf} />;
      })}
    </div>
  );
}

function Bloque({ nombre, logo, asig, h, nf }: { nombre: string; logo: string; asig: string; h: Historial[]; nf: number }) {
  const [verTodo, setVerTodo] = useState(false);
  const sims = h.filter(x => x.modo === 'simulacro');
  const media = sims.length ? sims.reduce((t, x) => t + x.nota, 0) / sims.length : null;
  const mejorSim = sims.length ? Math.max(...sims.map(x => x.nota)) : null;
  const serie = sims.slice(0, 12).reverse();
  const visibles = verTodo ? h : h.slice(0, 4);

  return (
    <section className="prog-block" aria-labelledby={`pg-${asig}`}>
      <header className="prog-head">
        <img src={logo} alt="" width="44" height="44" />
        <h2 id={`pg-${asig}`}>{nombre}</h2>
      </header>

      <div className="prog-grid">
        <div className="panel prog-chart">
          <div className="prog-stats">
            <div><span>Media</span><b>{media != null ? nota(Math.round(media * 10) / 10) : '—'}</b></div>
            <div><span>Mejor</span><b>{mejorSim != null ? nota(mejorSim) : '—'}</b></div>
            <div><span>Tests</span><b>{h.length}</b></div>
          </div>
          {serie.length > 0 ? <Barras serie={serie} /> : <p className="prog-empty">Haz un simulacro para ver aquí tu evolución.</p>}
        </div>

        <div className="prog-side">
          {nf > 0 && (
            <button className="fallos" onClick={() => empezar(asig, 'falladas', null)}>
              <span className="fallos-ico"><RotateCcw size={18} aria-hidden="true" /></span>
              <span className="fallos-t"><b>Repasar falladas</b><span>Desaparecen cuando las aciertas</span></span>
              <span className="fallos-n">{nf}</span>
            </button>
          )}
          <div className="panel">
            <h3 className="panel-t">Historial</h3>
            <ul className="hist">
              <AnimatePresence initial={false}>
                {visibles.map(x => (
                  <motion.li key={x.id + x.fecha} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} data-mode={MODOS[x.modo].tono}>
                    <span className={x.nota >= 5 ? 'hist-nota is-ok' : 'hist-nota is-ko'}>{nota(x.nota)}</span>
                    <span className="hist-t"><b>{x.titulo}</b><span>{x.contexto}</span></span>
                    <span className="hist-f">{momento(x.fecha)}</span>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
            {h.length > 4 && (
              <button className="panel-more" aria-expanded={verTodo} onClick={() => setVerTodo(!verTodo)}>
                {verTodo ? 'Ver menos' : `Ver los ${h.length}`}
                <motion.span animate={{ rotate: verTodo ? 180 : 0 }}><ChevronDown size={16} aria-hidden="true" /></motion.span>
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function Barras({ serie }: { serie: Historial[] }) {
  const huecos = Math.max(0, 8 - serie.length);
  return (
    <figure className="barras" aria-label={`Notas de tus últimos ${serie.length} simulacros: ${serie.map(x => nota(x.nota)).join(', ')}`}>
      <div className="barras-zona">
        <span className="barras-cinco" aria-hidden="true" />
        {serie.map((x, i) => (
          <div key={x.id + i} className="barras-col" aria-hidden="true">
            <motion.span
              className={x.nota >= 5 ? 'barra is-ok' : 'barra is-ko'}
              initial={{ height: 0 }}
              animate={{ height: `${Math.max(4, x.nota * 10)}%` }}
              transition={{ delay: i * 0.05, type: 'spring', stiffness: 200, damping: 24 }}
            >
              <span className={x.nota >= 5 ? 'barras-v is-ok' : 'barras-v is-ko'}>{nota(x.nota)}</span>
            </motion.span>
          </div>
        ))}
        {Array.from({ length: huecos }, (_, i) => <div key={'h' + i} className="barras-col is-vacia" aria-hidden="true"><span className="barra" /></div>)}
      </div>
      <figcaption><span>Últimos simulacros</span><span className="barras-ley"><i />Aprobado a partir de 5</span></figcaption>
    </figure>
  );
}
