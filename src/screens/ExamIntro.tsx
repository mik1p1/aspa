import { motion } from 'motion/react';
import { ListChecks, RotateCcw, Timer, TriangleAlert, X } from 'lucide-react';
import { asignatura } from '../lib/data';
import { useStore, store } from '../lib/store';
import { empezar, sesionDe } from '../lib/acciones';
import { restante } from '../lib/quiz';
import { listaTemas, reloj } from '../lib/format';
import { href, ir } from '../lib/router';
import { confirmar } from '../components/Dialog';
import { Estado } from '../components/Estado';

export default function ExamIntro({ asigId, examId }: { asigId?: string; examId?: string }) {
  const a = asigId ? asignatura(asigId) : null;
  const e = a?.examenes.find(x => x.id === examId);
  const min = useStore(s => s.ajustes.minutos);
  useStore(s => s.sesion);
  if (!a || !e) return <Estado titulo="Este simulacro no existe" texto="Vuelve al inicio y elige un examen." accion={{ texto: 'Ir al inicio', href: '#/' }} />;

  const actual = sesionDe(a.id, 'simulacro', e.id);
  const queda = actual ? restante(actual) : null;
  const nums = e.temas.map(t => a.temas.find(x => x.id === t)?.numero).filter((n): n is number => !!n);

  const deCero = async () => {
    if (actual) {
      const ok = await confirmar({ titulo: '¿Empezar de cero?', texto: 'Perderás las respuestas del simulacro que tienes a medias.', si: 'Empezar de cero', tono: 'examen', Icono: RotateCcw });
      if (!ok) return;
      store.setSesion(null);
    }
    empezar(a.id, 'simulacro', e.id);
  };

  return (
    <div className="exam-intro" data-mode="examen">
      <div className="exam-glow" aria-hidden="true" />
      <div className="exam-intro-top">
        <a className="btn-icon" href={href(a.id)} aria-label={`Volver a ${a.nombre}`}><X size={20} aria-hidden="true" /></a>
      </div>
      <motion.div className="exam-intro-in" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
        <motion.img
          className="intro-img"
          src="img/reloj.webp"
          alt=""
          width="180"
          height="180"
          initial={{ scale: 0.92, rotate: -6, opacity: 0 }}
          animate={{ scale: 1, rotate: 0, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 220, damping: 18, delay: 0.05 }}
        />
        <span className="mode-pill">Modo examen</span>
        <h1>Simulacro del {e.titulo.toLowerCase()}</h1>
        <p className="intro-sub">{a.nombre}</p>

        <ul className="rules">
          <li><span className="rule-ico"><ListChecks size={19} aria-hidden="true" /></span><span><b>{e.preguntasSimulacro} preguntas</b> al azar de {listaTemas(nums).toLowerCase()}.</span></li>
          <li><span className="rule-ico"><Timer size={19} aria-hidden="true" /></span>{min > 0 ? <span><b>{min} minutos.</b> Cuando llegue a cero, se entrega solo.</span> : <span><b>Sin límite de tiempo.</b> Puedes activarlo en Ajustes.</span>}</li>
          <li><span className="rule-ico"><TriangleAlert size={19} aria-hidden="true" /></span><span>Cada fallo <b>resta medio acierto</b>. La corrección llega al entregar.</span></li>
        </ul>

        {actual ? (
          <div className="intro-btns">
            <button className="btn btn-exam btn-lg" onClick={() => ir('test')}>
              <Timer size={19} aria-hidden="true" />Seguir el examen{queda != null ? ` (${reloj(queda)})` : ''}
            </button>
            <button className="btn btn-quiet btn-lg" onClick={deCero}>Empezar de cero</button>
          </div>
        ) : (
          <div className="intro-btns">
            <button className="btn btn-exam btn-lg" onClick={deCero}><Timer size={19} aria-hidden="true" />Empezar examen</button>
            <a className="btn btn-quiet btn-lg" href={href(a.id)}>Ahora no</a>
          </div>
        )}
      </motion.div>
    </div>
  );
}
