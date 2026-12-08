import { useEffect, useState } from 'react';
import { AnimatePresence, animate, motion, useMotionValue, useTransform } from 'motion/react';
import { Check, ChevronDown, CircleHelp, Clock, Grid2x2, Lightbulb, RotateCcw, X } from 'lucide-react';
import type { Pregunta, Ultimo } from '../lib/types';
import { asignatura, indice } from '../lib/data';
import { useStore } from '../lib/store';
import { LETRAS, MODOS, resultado, posCorrecta } from '../lib/quiz';
import { empezar } from '../lib/acciones';
import { duracion, nota } from '../lib/format';
import { href } from '../lib/router';
import { AnswerSheet } from '../components/AnswerSheet';
import { Estado } from '../components/Estado';
import { useMedia } from '../lib/useMedia';

export default function Result({ filtro }: { filtro?: string }) {
  const u = useStore(e => e.ultimo);
  const a = u ? asignatura(u.s.asig) : null;
  const [idx, setIdx] = useState<Map<string, Pregunta> | null>(null);
  useEffect(() => {
    if (!a) return;
    let vivo = true;
    indice(a).then(m => vivo && setIdx(m));
    return () => { vivo = false; };
  }, [a]);

  if (!u || !a) return <Estado titulo="Aún no has terminado ningún test" texto="Cuando termines uno, aquí verás tu nota y la corrección." img="img/libro.webp" accion={{ texto: 'Elegir un test', href: '#/' }} />;
  if (!idx) return <div className="cargando" role="status">Cargando…</div>;
  return <Vista u={u} idx={idx} filtro={filtro} />;
}

function NotaAnimada({ valor }: { valor: number }) {
  const mv = useMotionValue(0);
  const txt = useTransform(mv, v => nota(Math.round(v * 100) / 100));
  useEffect(() => {
    const c = animate(mv, valor, { duration: 1.1, ease: [0.16, 1, 0.3, 1] });
    return () => c.stop();
  }, [mv, valor]);
  return <motion.span className="score-n">{txt}</motion.span>;
}

function Vista({ u, idx, filtro }: { u: Ultimo; idx: Map<string, Pregunta>; filtro?: string }) {
  const { s, h, solo, agotado } = u;
  const r = resultado(s, idx, solo);
  const repasar = r.det.filter(d => d.est !== 'ok');
  const todas = filtro === 'todas' || !repasar.length;
  const lista = todas ? r.det : repasar;
  const aprobado = r.nota >= 5;
  const modo = MODOS[s.modo];
  const ancho = useMedia('(min-width: 900px)');
  const [verHoja, setVerHoja] = useState(false);
  const [abierta, setAbierta] = useState<number | null>(null);
  const hs = { ...s, resp: s.items.map((_, k) => (s.resp[k] == null ? -1 : s.resp[k])) };
  const conHoja = !solo && s.items.length <= 40;

  return (
    <div className="wrap result" data-mode={modo.tono}>
      <section className="result-hero">
        <div className="result-art stage" aria-hidden="true">
          <motion.img src={aprobado ? 'img/medalla.webp' : 'img/libro.webp'} alt="" width="150" height="150" initial={{ scale: 0.85, opacity: 0, y: 8 }} animate={{ scale: 1, opacity: 1, y: 0 }} transition={{ type: 'spring', stiffness: 200, damping: 16, delay: 0.1 }} />
        </div>
        <div className="result-main">
          <span className="mode-pill">{modo.nombre}</span>
          <h1>{h.contexto}</h1>
          <div className="score" aria-label={`Nota: ${nota(r.nota)} sobre 10. ${aprobado ? 'Aprobado' : 'Suspenso'}`}>
            <NotaAnimada valor={r.nota} />
            <span className="score-of">/10</span>
            <span className={aprobado ? 'verdict is-ok' : 'verdict is-ko'}>{aprobado ? 'Aprobado' : 'Suspenso'}</span>
          </div>
          <ul className="tally">
            <li className="t-ok"><b>{r.ok}</b> {r.ok === 1 ? 'acierto' : 'aciertos'}</li>
            <li className="t-ko"><b>{r.ko}</b> {r.ko === 1 ? 'fallo' : 'fallos'}</li>
            <li><b>{r.bl}</b> {solo ? 'sin saber' : 'en blanco'}</li>
            {h.duracion != null && s.modo === 'simulacro' && <li className="t-time"><Clock size={14} aria-hidden="true" />{duracion(h.duracion)}</li>}
          </ul>
          {agotado && <p className="result-note">Se acabó el tiempo y el examen se entregó solo.</p>}
          <div className="result-btns">
            {repasar.length > 0 && (
              <button className="btn btn-primary" onClick={() => empezar(s.asig, 'repaso', null, repasar.map(d => d.q.id))}>
                <RotateCcw size={18} aria-hidden="true" />{repasar.length === 1 ? 'Repasar la que no acertaste' : `Repasar las ${repasar.length} que no acertaste`}
              </button>
            )}
            <button className="btn btn-quiet" onClick={() => (s.modo === 'simulacro' && s.ref ? location.assign(href(`simulacro/${s.asig}/${s.ref}`)) : empezar(s.asig, s.modo, s.ref, s.modo === 'repaso' ? s.items.map(i => i.id) : null))}>
              Repetir
            </button>
          </div>
        </div>
      </section>

      <div className="result-grid">
        <section className="review" aria-labelledby="rv-t">
          <div className="review-head">
            <h2 className="sec-t" id="rv-t">Corrección</h2>
            {repasar.length > 0 && repasar.length !== r.det.length && (
              <nav className="seg" aria-label="Filtrar corrección">
                <a href={href('resultado')} aria-current={todas ? undefined : 'page'}>A repasar <span>{repasar.length}</span></a>
                <a href={href('resultado/todas')} aria-current={todas ? 'page' : undefined}>Todas <span>{r.det.length}</span></a>
              </nav>
            )}
          </div>
          <ol className="rv">
            {lista.map(d => {
              const pc = posCorrecta(d.q, d.it);
              const txt = (p: number) => d.q.opciones[d.it.orden[p]];
              const open = abierta === d.k;
              return (
                <li key={d.k} className={`rv-item is-${d.est}`}>
                  <button className="rv-head" aria-expanded={open} onClick={() => setAbierta(open ? null : d.k)}>
                    <span className="rv-ico" aria-hidden="true">{d.est === 'ok' ? <Check size={16} strokeWidth={2.8} /> : d.est === 'ko' ? <X size={16} strokeWidth={2.8} /> : <CircleHelp size={16} />}</span>
                    <span className="rv-q"><span className="rv-n">{d.k + 1}.</span> {d.q.pregunta}</span>
                    <motion.span className="rv-chev" animate={{ rotate: open ? 180 : 0 }}><ChevronDown size={18} aria-hidden="true" /></motion.span>
                  </button>
                  <AnimatePresence initial={false}>
                    {open && (
                      <motion.div className="rv-body" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
                        <div className="rv-in">
                          {d.est === 'ko' && <p className="rv-tuya"><X size={15} strokeWidth={2.6} aria-hidden="true" /><span><b>Tu respuesta:</b> {LETRAS[d.sel]}. {txt(d.sel)}</span></p>}
                          {d.est === 'bl' && <p className="rv-blanco"><CircleHelp size={15} aria-hidden="true" /><span>La dejaste en blanco</span></p>}
                          <p className="rv-buena"><Check size={15} strokeWidth={2.6} aria-hidden="true" /><span><b>Correcta:</b> {LETRAS[pc]}. {txt(pc)}</span></p>
                          <p className="rv-ex"><Lightbulb size={15} aria-hidden="true" /><span>{d.q.explicacion}</span></p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </li>
              );
            })}
          </ol>
        </section>

        {conHoja && (
          <aside className="result-hoja">
            {ancho ? (
              <div className="panel">
                <h2 className="panel-t"><Grid2x2 size={17} aria-hidden="true" />Hoja de respuestas</h2>
                <AnswerSheet s={hs} idx={idx} corregida />
              </div>
            ) : (
              <div className="panel">
                <button className="panel-toggle" aria-expanded={verHoja} onClick={() => setVerHoja(!verHoja)}>
                  <Grid2x2 size={17} aria-hidden="true" /><span>Hoja de respuestas</span>
                  <motion.span animate={{ rotate: verHoja ? 180 : 0 }}><ChevronDown size={18} aria-hidden="true" /></motion.span>
                </button>
                <AnimatePresence initial={false}>
                  {verHoja && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} style={{ overflow: 'hidden' }}>
                      <div style={{ paddingTop: 12 }}><AnswerSheet s={hs} idx={idx} corregida /></div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}
          </aside>
        )}
      </div>
    </div>
  );
}
