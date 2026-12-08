import { BookOpen, Sparkles, Timer } from 'lucide-react';
import type { Asignatura, Examen } from '../lib/types';
import { useStore } from '../lib/store';
import { empezar, sesionDe } from '../lib/acciones';
import { mejor, restante } from '../lib/quiz';
import { diaLargo, diasHasta, listaTemas, nota, relativo, reloj } from '../lib/format';
import { href } from '../lib/router';

export function ExamenCard({ a, e, hero, enAsignatura = false }: { a: Asignatura; e: Examen; hero: boolean; enAsignatura?: boolean }) {
  useStore(s => s.sesion);
  useStore(s => s.historial);
  const nums = e.temas.map(t => a.temas.find(x => x.id === t)?.numero).filter((n): n is number => !!n);
  const cerca = diasHasta(e.fecha) <= 3;
  const sim = sesionDe(a.id, 'simulacro', e.id);
  const queda = sim ? restante(sim) : null;
  const best = enAsignatura ? mejor(a.id, 'simulacro', e.id) : null;
  const simHref = href(`simulacro/${a.id}/${e.id}`);
  const simTexto = sim ? `Seguir el simulacro${queda != null ? ` · ${reloj(queda)}` : ''}` : 'Hacer simulacro';

  return (
    <section className={hero ? 'exam glass is-hero' : 'exam glass'} aria-labelledby={`ex-${e.id}`}>
      <div className="exam-info">
        {enAsignatura ? (
          <h2 id={`ex-${e.id}`} className="exam-t">{e.titulo}</h2>
        ) : (
          <div className="exam-id">
            <img src={a.logo} alt="" width="44" height="44" />
            <div>
              <h2 id={`ex-${e.id}`}>{e.titulo}</h2>
              <p>{a.nombre}</p>
            </div>
          </div>
        )}
        <p className="exam-when">
          <span className="exam-rel" data-mode={cerca ? 'repaso' : undefined}>{relativo(e.fecha)}</span>
          <span className="exam-date">{diaLargo(e.fecha)}, {listaTemas(nums).toLowerCase()}</span>
        </p>
        {best && <p className="exam-best">Tu mejor simulacro: <b className="num">{nota(best.nota)}</b></p>}
      </div>
      {hero ? (
        <div className="exam-acts">
          <a className="btn btn-fill btn-lg btn-block" data-mode="examen" href={simHref}>
            <Timer size={20} aria-hidden="true" />{simTexto}
          </a>
          <div className="exam-sec">
            <button className="btn btn-soft" data-mode="estudio" onClick={() => empezar(a.id, 'estudio', e.id)}><BookOpen size={18} aria-hidden="true" />Estudiar</button>
            <button className="btn btn-soft" data-mode="extra" onClick={() => empezar(a.id, 'ampliado', e.id)}><Sparkles size={18} aria-hidden="true" />Con extra</button>
          </div>
        </div>
      ) : (
        <div className="exam-sec">
          <a className="btn btn-soft" data-mode="examen" href={simHref}><Timer size={18} aria-hidden="true" />Simulacro</a>
          <button className="btn btn-soft" data-mode="estudio" onClick={() => empezar(a.id, 'estudio', e.id)}><BookOpen size={18} aria-hidden="true" />Estudiar</button>
        </div>
      )}
    </section>
  );
}
