import { useState } from 'react';
import { AnimatePresence, m } from 'motion/react';
import { BookOpen, ChevronDown, ChevronRight, ClipboardList, RotateCcw, Sparkles } from 'lucide-react';
import type { Asignatura, Modo, Tema } from '../lib/types';
import { usePreguntas } from '../lib/data';
import { useStore } from '../lib/store';
import { esBase, mejor } from '../lib/quiz';
import { empezar, sesionDe } from '../lib/acciones';
import { nota, plural } from '../lib/format';
import { ExamenCard } from '../components/Examen';
import { AprenderCard } from '../components/AprenderCard';

export default function Subject({ asig }: { asig: Asignatura }) {
  const qs = usePreguntas(asig);
  useStore(e => e.sesion);
  useStore(e => e.historial);
  const nf = useStore(e => Object.keys(e.falladas[asig.id] || {}).length);
  const [abierto, setAbierto] = useState<string | null>(null);

  const cuenta = (id: string, soloBase: boolean) => (qs || []).filter(q => q.tema === id && (!soloBase || esBase(q))).length;
  const sub = asig.nombreCompleto ? asig.nombreCompleto.replace(asig.nombre, '').trim().replace(/^./, c => c.toUpperCase()) : '';

  return (
    <div className="wrap subject">
      <header className="ph subject-head" style={{ '--tono': asig.tono } as React.CSSProperties}>
        <span className="subject-art" aria-hidden="true"><img decoding="async" src={asig.logo} alt="" width="72" height="72" /></span>
        <div>
          <h1 className="lt">{asig.nombre}</h1>
          {sub && <p className="lt-sub">{sub}</p>}
        </div>
      </header>

      <div className="subject-grid">
        <div className="subject-main">
          {asig.aprender && <AprenderCard a={asig} />}
          {asig.examenes.map(e => <ExamenCard key={e.id} a={asig} e={e} />)}
        </div>

        <div className="subject-side">
          <section aria-labelledby="te-t">
            <div className="sec-h"><h2 id="te-t">Temas</h2></div>
            <ul className="list glass temas">
              {asig.temas.map(t => (
                <li key={t.id}>
                  <TemaFila
                    asig={asig}
                    t={t}
                    base={cuenta(t.id, true)}
                    total={cuenta(t.id, false)}
                    cargando={!qs}
                    abierto={abierto === t.id}
                    onToggle={() => setAbierto(abierto === t.id ? null : t.id)}
                  />
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="ta-t">
            <div className="sec-h"><h2 id="ta-t">Tareas</h2></div>
            <ul className="list glass">
              <li>
                <div className="row is-off">
                  <span className="tile is-gray"><ClipboardList size={17} aria-hidden="true" /></span>
                  <span className="row-t"><b>Tareas de clase</b></span>
                  <span className="pill is-gray">Pronto</span>
                </div>
              </li>
            </ul>
          </section>

          {nf > 0 && (
            <section aria-labelledby="re-t">
              <div className="sec-h"><h2 id="re-t">Repasar</h2></div>
              <ul className="list glass">
                <li>
                  <button className="row" onClick={() => empezar(asig.id, 'falladas', null)}>
                    <span className="tile" data-mode="repaso"><RotateCcw size={18} aria-hidden="true" /></span>
                    <span className="row-t"><b>Preguntas falladas</b><span>Salen de aquí cuando las aciertas</span></span>
                    <span className="badge" data-mode="repaso">{nf}</span>
                    <ChevronRight size={20} className="row-chev" aria-hidden="true" />
                  </button>
                </li>
              </ul>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}

function estadoDe(asig: string, modo: Modo, ref: string) {
  if (sesionDe(asig, modo, ref)) return { texto: 'A medias', on: true };
  const b = mejor(asig, modo, ref);
  return b ? { texto: `Mejor ${nota(b.nota)}`, on: false } : null;
}

function TemaFila({ asig, t, base, total, cargando, abierto, onToggle }: { asig: Asignatura; t: Tema; base: number; total: number; cargando: boolean; abierto: boolean; onToggle: () => void }) {
  if (t.proximamente) {
    return (
      <div className="row is-off">
        <span className="tile is-gray tema-n">{t.numero}</span>
        <span className="row-t"><b>Tema {t.numero}</b></span>
        <span className="pill is-gray">Pronto</span>
      </div>
    );
  }
  const extra = total - base;
  const est = estadoDe(asig.id, 'tema', t.id) || estadoDe(asig.id, 'tema-ampliado', t.id);
  const id = `tema-${t.id}`;
  return (
    <>
      <button className="row" aria-expanded={abierto} aria-controls={id} onClick={onToggle}>
        <span className="tile is-gray tema-n">{t.numero}</span>
        <span className="row-t">
          <b>{t.titulo}</b>
          <span>
            {cargando ? 'Cargando…' : plural(base, 'pregunta', 'preguntas')}
            {est && <> · <span className={est.on ? 'tema-on' : undefined}>{est.texto}</span></>}
          </span>
        </span>
        <m.span className="row-chev" animate={{ rotate: abierto ? 180 : 0 }}><ChevronDown size={20} aria-hidden="true" /></m.span>
      </button>
      <AnimatePresence initial={false}>
        {abierto && (
          <m.div
            id={id}
            className="tema-body"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 380, damping: 38, opacity: { duration: 0.16 } }}
          >
            <div className={extra > 0 ? 'tema-acts' : 'tema-acts is-uno'}>
              <button className="btn btn-soft" data-mode="estudio" onClick={() => empezar(asig.id, 'tema', t.id)}>
                <BookOpen size={18} aria-hidden="true" />Estudiar
              </button>
              {extra > 0 && (
                <button className="btn btn-soft" data-mode="extra" onClick={() => empezar(asig.id, 'tema-ampliado', t.id)}>
                  <Sparkles size={18} aria-hidden="true" />Con {extra} extra
                </button>
              )}
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </>
  );
}
