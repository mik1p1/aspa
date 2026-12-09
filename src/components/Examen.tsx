import { BookOpen, CalendarClock, Sparkles, Timer } from 'lucide-react';
import type { Asignatura, Examen } from '../lib/types';
import { useStore } from '../lib/store';
import { empezar, sesionDe } from '../lib/acciones';
import { mejor, restante } from '../lib/quiz';
import { chip, diaSemana, diasHasta, listaTemas, nota, relativo, reloj } from '../lib/format';
import { href } from '../lib/router';

export function ExamenCard({ a, e }: { a: Asignatura; e: Examen }) {
  useStore(s => s.sesion);
  useStore(s => s.historial);
  const nums = e.temas.map(t => a.temas.find(x => x.id === t)?.numero).filter((n): n is number => !!n);
  const cerca = !!e.fecha && diasHasta(e.fecha) <= 3;
  const c = e.fecha ? chip(e.fecha) : null;
  const sim = sesionDe(a.id, 'simulacro', e.id);
  const queda = sim ? restante(sim) : null;
  const best = mejor(a.id, 'simulacro', e.id);

  return (
    <section className="exam glass" aria-labelledby={`ex-${e.id}`}>
      <div className="exam-cab">
        <span className="exam-chip" aria-hidden="true">{c ? <><span>{c.m}</span><b className="num">{c.d}</b></> : <CalendarClock size={26} className="exam-chip-ico" />}</span>
        <div className="exam-tt">
          <h2 id={`ex-${e.id}`}>{e.titulo}</h2>
          <p>{e.fecha ? `${diaSemana(e.fecha)}, ${listaTemas(nums).toLowerCase()}` : listaTemas(nums)}</p>
          <span className={cerca ? 'pill' : 'pill is-gray'} data-mode={cerca ? 'repaso' : undefined}>{e.fecha ? relativo(e.fecha) : 'Fecha por confirmar'}</span>
        </div>
      </div>
      <div className="exam-acts">
        <a className="btn btn-fill btn-lg btn-block" data-mode="examen" href={href(`simulacro/${a.id}/${e.id}`)}>
          <Timer size={20} aria-hidden="true" />{sim ? `Seguir simulacro${queda != null ? ` · ${reloj(queda)}` : ''}` : 'Simulacro de examen'}
        </a>
        <div className="exam-sec">
          <button className="btn btn-soft" data-mode="estudio" onClick={() => empezar(a.id, 'estudio', e.id)}><BookOpen size={18} aria-hidden="true" />Estudiar</button>
          <button className="btn btn-soft" data-mode="extra" onClick={() => empezar(a.id, 'ampliado', e.id)}><Sparkles size={18} aria-hidden="true" />Con extra</button>
        </div>
      </div>
      {best && <p className="exam-best">Tu mejor simulacro: <b className="num">{nota(best.nota)}</b></p>}
    </section>
  );
}
