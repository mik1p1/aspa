import { motion } from 'motion/react';
import { RotateCcw, Timer, X } from 'lucide-react';
import { asignatura } from '../lib/data';
import { useStore, store } from '../lib/store';
import { empezar, sesionDe } from '../lib/acciones';
import { restante } from '../lib/quiz';
import { listaTemas, reloj } from '../lib/format';
import { ir, volver } from '../lib/router';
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

  const entra = (i: number) => ({ initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0 }, transition: { delay: 0.05 + i * 0.06, type: 'spring' as const, stiffness: 260, damping: 26 } });

  return (
    <div className="intro" data-mode="examen">
      <div className="wrap intro-top">
        <button className="btn-circle glass" onClick={() => volver(a.id)} aria-label="Cerrar"><X size={20} aria-hidden="true" /></button>
      </div>
      <div className="wrap intro-in">
        <motion.img
          className="intro-img"
          src="img/reloj.webp"
          alt=""
          width="120"
          height="120"
          initial={{ scale: 0.9, rotate: -8, opacity: 0 }}
          animate={{ scale: 1, rotate: 0, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 220, damping: 16 }}
        />
        <motion.span className="pill" {...entra(0)}>Modo examen</motion.span>
        <motion.h1 className="lt" {...entra(1)}>Simulacro</motion.h1>
        <motion.p className="lt-sub" {...entra(1)}>{e.titulo} de {a.nombre}, {listaTemas(nums).toLowerCase()}</motion.p>
        <motion.ul className="facts" {...entra(2)}>
          <li className="glass"><b className="num">{e.preguntasSimulacro}</b><span>preguntas</span></li>
          <li className="glass"><b className="num">{min > 0 ? min : '∞'}</b><span>{min > 0 ? 'minutos' : 'sin límite'}</span></li>
          <li className="glass"><b className="num">−0,5</b><span>por fallo</span></li>
        </motion.ul>
        <motion.p className="intro-note" {...entra(3)}>
          {min > 0 ? 'Si el tiempo llega a cero, se entrega solo. ' : ''}La corrección llega al entregar.
        </motion.p>
      </div>
      <div className="intro-dock">
        <div className="wrap intro-dock-in">
          {actual ? (
            <>
              <button className="btn btn-fill btn-lg btn-block" onClick={() => ir('test')}>
                <Timer size={20} aria-hidden="true" />Seguir el examen{queda != null ? ` · ${reloj(queda)}` : ''}
              </button>
              <button className="btn btn-plain is-muted" onClick={deCero}>Empezar de cero</button>
            </>
          ) : (
            <>
              <button className="btn btn-fill btn-lg btn-block" onClick={deCero}><Timer size={20} aria-hidden="true" />Empezar</button>
              <button className="btn btn-plain is-muted" onClick={() => volver(a.id)}>Ahora no</button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
