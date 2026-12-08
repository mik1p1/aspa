import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { BookOpen, ChevronDown, ChevronRight, Layers, Lock, RotateCcw, Timer } from 'lucide-react';
import type { Asignatura, Examen, Tema } from '../lib/types';
import { usePreguntas } from '../lib/data';
import { useStore } from '../lib/store';
import { esBase, mejor } from '../lib/quiz';
import { empezar, sesionDe } from '../lib/acciones';
import { chip, listaTemas, nota, plural, relativo } from '../lib/format';
import { href } from '../lib/router';

export default function Subject({ asig }: { asig: Asignatura }) {
  const qs = usePreguntas(asig);
  useStore(e => e.sesion);
  useStore(e => e.historial);
  const nf = useStore(e => Object.keys(e.falladas[asig.id] || {}).length);
  const [abierto, setAbierto] = useState<string | null>(null);

  const cuenta = (ids: string[], soloBase: boolean) => (qs || []).filter(q => ids.includes(q.tema) && (!soloBase || esBase(q))).length;
  const nombreCorto = asig.nombreCompleto ? asig.nombreCompleto.replace(asig.nombre, '').trim().replace(/^./, c => c.toUpperCase()) : '';

  return (
    <div className="wrap subject">
      <header className="subject-head">
        <img className="subject-logo" src={asig.logo} alt="" width="64" height="64" />
        <div>
          <h1>{asig.nombre}</h1>
          {nombreCorto && <p className="lead">{nombreCorto}</p>}
        </div>
      </header>

      <div className="subject-grid">
        <section className="subject-temas" aria-labelledby="te-t">
          <h2 className="sec-t" id="te-t">Temas</h2>
          <ul className="temas">
            {asig.temas.map(t => (
              <li key={t.id}>
                <TemaCard
                  asig={asig}
                  t={t}
                  base={cuenta([t.id], true)}
                  total={cuenta([t.id], false)}
                  cargando={!qs}
                  abierto={abierto === t.id}
                  onToggle={() => setAbierto(abierto === t.id ? null : t.id)}
                />
              </li>
            ))}
          </ul>
        </section>

        <aside className="subject-exams" aria-labelledby="ex-t">
          <h2 className="sec-t" id="ex-t">Exámenes</h2>
          {asig.examenes.length
            ? asig.examenes.map(e => <ExamPanel key={e.id} asig={asig} e={e} base={cuenta(e.temas, true)} total={cuenta(e.temas, false)} />)
            : <p className="vacio">Todavía no hay exámenes programados.</p>}
          {nf > 0 && (
            <button className="fallos" onClick={() => empezar(asig.id, 'falladas', null)}>
              <span className="fallos-ico"><RotateCcw size={18} aria-hidden="true" /></span>
              <span className="fallos-t"><b>Repasar falladas</b><span>Desaparecen cuando las aciertas</span></span>
              <span className="fallos-n">{nf}</span>
            </button>
          )}
        </aside>
      </div>
    </div>
  );
}

function Meta({ asig, modo, refId }: { asig: string; modo: 'tema' | 'tema-ampliado' | 'estudio' | 'ampliado' | 'simulacro'; refId: string }) {
  const s = sesionDe(asig, modo, refId);
  if (s) return <span className="meta meta-on">A medias</span>;
  const b = mejor(asig, modo, refId);
  return b ? <span className="meta">Mejor {nota(b.nota)}</span> : null;
}

function TemaCard({ asig, t, base, total, cargando, abierto, onToggle }: { asig: Asignatura; t: Tema; base: number; total: number; cargando: boolean; abierto: boolean; onToggle: () => void }) {
  if (t.proximamente) {
    return (
      <div className="tema is-soon">
        <div className="tema-head" aria-disabled="true">
          <span className="tema-num">{t.numero}</span>
          <span className="tema-tt"><b>Tema {t.numero}</b></span>
          <span className="chip"><Lock size={12} aria-hidden="true" />Próximamente</span>
        </div>
      </div>
    );
  }
  const extra = total - base;
  const id = `tema-${t.id}`;
  return (
    <div className={abierto ? 'tema is-open' : 'tema'}>
      <button className="tema-head" aria-expanded={abierto} aria-controls={id} onClick={onToggle}>
        <span className="tema-num">{t.numero}</span>
        <span className="tema-tt">
          <b>{t.titulo}</b>
          <span>{cargando ? 'Cargando…' : plural(base, 'pregunta', 'preguntas')}</span>
        </span>
        <motion.span className="tema-chev" animate={{ rotate: abierto ? 180 : 0 }}><ChevronDown size={20} aria-hidden="true" /></motion.span>
      </button>
      <AnimatePresence initial={false}>
        {abierto && (
          <motion.div
            id={id}
            className="tema-body"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 380, damping: 38, opacity: { duration: 0.18 } }}
          >
            <div className="tema-acts">
              <button className="act" onClick={() => empezar(asig.id, 'tema', t.id)}>
                <span className="act-ico"><BookOpen size={18} aria-hidden="true" /></span>
                <span className="act-t"><b>Estudiar el tema</b><span>{plural(base, 'pregunta', 'preguntas')}, corregidas al momento</span></span>
                <Meta asig={asig.id} modo="tema" refId={t.id} />
                <ChevronRight size={18} className="act-chev" aria-hidden="true" />
              </button>
              {extra > 0 && (
                <button className="act" data-mode="extra" onClick={() => empezar(asig.id, 'tema-ampliado', t.id)}>
                  <span className="act-ico"><Layers size={18} aria-hidden="true" /></span>
                  <span className="act-t"><b>Con preguntas extra</b><span>{total} preguntas, {extra} nuevas que amplían el temario</span></span>
                  <Meta asig={asig.id} modo="tema-ampliado" refId={t.id} />
                  <ChevronRight size={18} className="act-chev" aria-hidden="true" />
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function ExamPanel({ asig, e, base, total }: { asig: Asignatura; e: Examen; base: number; total: number }) {
  const c = chip(e.fecha);
  const nums = e.temas.map(t => asig.temas.find(x => x.id === t)?.numero).filter((n): n is number => !!n);
  const min = useStore(s => s.ajustes.minutos);
  const sim = sesionDe(asig.id, 'simulacro', e.id);
  const best = mejor(asig.id, 'simulacro', e.id);
  return (
    <article className="exam-panel">
      <header className="exam-panel-head">
        <div className="datechip" aria-hidden="true"><b>{c.d}</b><span>{c.m}</span></div>
        <div>
          <h3>{e.titulo}</h3>
          <p>{relativo(e.fecha)}, {listaTemas(nums).toLowerCase()}</p>
        </div>
      </header>

      <a className="sim-cta" data-mode="examen" href={href(`simulacro/${asig.id}/${e.id}`)}>
        <span className="sim-top">
        <span className="sim-img stage" aria-hidden="true"><img src="img/reloj.webp" alt="" width="64" height="64" /></span>
        <span className="sim-t">
          <b>Simulacro</b>
          <span>{e.preguntasSimulacro} preguntas{min > 0 ? ` en ${min} minutos` : ', sin límite de tiempo'}</span>
          {sim ? <span className="sim-meta">Tienes uno a medias</span> : best ? <span className="sim-meta">Tu mejor nota: {nota(best.nota)}</span> : null}
        </span>
        </span>
        <span className="sim-go"><Timer size={18} aria-hidden="true" /><span>{sim ? 'Seguir el simulacro' : 'Empezar simulacro'}</span></span>
      </a>

      <div className="study-opts">
        <button className="opt-tile" onClick={() => empezar(asig.id, 'estudio', e.id)}>
          <BookOpen size={20} aria-hidden="true" />
          <b>Estudio</b>
          <span>{base} preguntas</span>
          <Meta asig={asig.id} modo="estudio" refId={e.id} />
        </button>
        <button className="opt-tile" data-mode="extra" onClick={() => empezar(asig.id, 'ampliado', e.id)}>
          <Layers size={20} aria-hidden="true" />
          <b>Ampliado</b>
          <span>{total} preguntas, {total - base} extra</span>
          <Meta asig={asig.id} modo="ampliado" refId={e.id} />
        </button>
      </div>
    </article>
  );
}

