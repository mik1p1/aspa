import { useState } from 'react';
import { AnimatePresence, m } from 'motion/react';
import { ChevronRight, RotateCcw } from 'lucide-react';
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
    return <Estado titulo="Aún no hay nada por aquí" texto="Cuando termines tu primer test verás tu media, tu evolución y las preguntas que te faltan por dominar." img="img/grafica.webp" accion={{ texto: 'Elegir un test', href: '#/' }} />;
  }

  return (
    <div className="wrap progress">
      <header className="ph"><h1 className="lt">Progreso</h1></header>
      {activas.map(a => (
        <Bloque key={a.id} nombre={a.nombre} logo={a.logo} asig={a.id} h={hist.filter(x => x.asig === a.id)} nf={Object.keys(falladas[a.id] || {}).length} />
      ))}
    </div>
  );
}

function Bloque({ nombre, logo, asig, h, nf }: { nombre: string; logo: string; asig: string; h: Historial[]; nf: number }) {
  const [verTodo, setVerTodo] = useState(false);
  const sims = h.filter(x => x.modo === 'simulacro');
  const media = sims.length ? sims.reduce((t, x) => t + x.nota, 0) / sims.length : null;
  const mejorSim = sims.length ? Math.max(...sims.map(x => x.nota)) : null;
  const serie = sims.slice(0, 10).reverse();
  const visibles = verTodo ? h : h.slice(0, 4);

  return (
    <section className="pg" aria-labelledby={`pg-${asig}`}>
      <div className="sec-h pg-h">
        <h2 id={`pg-${asig}`}><img decoding="async" loading="lazy" src={logo} alt="" width="28" height="28" />{nombre}</h2>
      </div>
      <div className="pg-grid">
        <div className="pg-main glass">
          <div className="pg-top">
            <div className="pg-media">
              <span>Media en simulacros</span>
              <b className="num" data-mode={media == null ? undefined : media >= 5 ? 'ok' : 'examen'}>{media != null ? nota(Math.round(media * 10) / 10) : '—'}</b>
            </div>
            <dl className="pg-mini">
              <div><dt>Mejor</dt><dd className="num">{mejorSim != null ? nota(mejorSim) : '—'}</dd></div>
              <div><dt>Tests</dt><dd className="num">{h.length}</dd></div>
            </dl>
          </div>
          {serie.length > 0 ? <Barras serie={serie} /> : <p className="pg-empty">Haz un simulacro para ver aquí cómo evolucionas.</p>}
        </div>

        <div className="pg-side">
          {nf > 0 && (
            <ul className="list glass">
              <li>
                <button className="row" onClick={() => empezar(asig, 'falladas', null)}>
                  <span className="tile" data-mode="repaso"><RotateCcw size={18} aria-hidden="true" /></span>
                  <span className="row-t"><b>Preguntas falladas</b><span>Salen de aquí cuando las aciertas</span></span>
                  <span className="badge" data-mode="repaso">{nf}</span>
                  <ChevronRight size={20} className="row-chev" aria-hidden="true" />
                </button>
              </li>
            </ul>
          )}
          <div className="sec-h pg-sub">
            <h2>Historial</h2>
            {h.length > 4 && <button className="sec-link" aria-expanded={verTodo} onClick={() => setVerTodo(!verTodo)}>{verTodo ? 'Ver menos' : `Ver los ${h.length}`}</button>}
          </div>
          <ul className="list glass hist">
            <AnimatePresence initial={false}>
              {visibles.map(x => (
                <m.li key={x.id + x.fecha} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
                  <div className="row">
                    <span className="hist-n num" data-mode={x.nota >= 5 ? 'ok' : 'examen'}>{nota(x.nota)}</span>
                    <span className="row-t"><b>{MODOS[x.modo].nombre}</b><span>{x.contexto}</span></span>
                    <span className="row-v hist-f">{momento(x.fecha)}</span>
                  </div>
                </m.li>
              ))}
            </AnimatePresence>
          </ul>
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
        <span className="barras-cinco" aria-hidden="true"><i>5</i></span>
        {serie.map((x, i) => (
          <div key={x.id + i} className="barras-col" aria-hidden="true">
            <m.span
              className="barra"
              data-mode={x.nota >= 5 ? 'ok' : 'examen'}
              initial={{ height: 0 }}
              animate={{ height: `${Math.max(4, x.nota * 10)}%` }}
              transition={{ delay: i * 0.05, type: 'spring', stiffness: 200, damping: 24 }}
            >
              <span className="barras-v num">{nota(x.nota)}</span>
            </m.span>
          </div>
        ))}
        {Array.from({ length: huecos }, (_, i) => <div key={'h' + i} className="barras-col is-vacia" aria-hidden="true"><span className="barra" /></div>)}
      </div>
      <figcaption>Tus últimos simulacros</figcaption>
    </figure>
  );
}
