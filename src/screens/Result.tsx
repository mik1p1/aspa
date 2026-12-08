import { useEffect, useState } from 'react';
import { AnimatePresence, animate, motion, useMotionValue, useTransform } from 'motion/react';
import { Check, ChevronDown, CircleHelp, Clock, Grid2x2, Lightbulb, RotateCcw, X } from 'lucide-react';
import type { Pregunta, Ultimo } from '../lib/types';
import { asignatura, indice } from '../lib/data';
import { useStore } from '../lib/store';
import { LETRAS, MODOS, resultado, posCorrecta, resumenDe } from '../lib/quiz';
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
  return <motion.span className="score-n num">{txt}</motion.span>;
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
  const repetir = () => (s.modo === 'simulacro' && s.ref ? location.assign(href(`simulacro/${s.asig}/${s.ref}`)) : empezar(s.asig, s.modo, s.ref, s.modo === 'repaso' ? s.items.map(i => i.id) : null));

  return (
    <div className="wrap result">
      <section className="score glass" aria-labelledby="sc-t">
        {aprobado && <motion.img className="score-art" src="img/medalla.webp" alt="" width="96" height="96" initial={{ scale: 0.8, opacity: 0, rotate: -8 }} animate={{ scale: 1, opacity: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 200, damping: 15, delay: 0.15 }} />}
        <span className="pill" data-mode={modo.tono}>{modo.nombre}</span>
        <p className="score-ctx">{h.contexto}</p>
        <h1 id="sc-t" className="score-main" aria-label={`Nota: ${nota(r.nota)} sobre 10. ${aprobado ? 'Aprobado' : 'Suspenso'}`}>
          <NotaAnimada valor={r.nota} />
          <span className="score-of">/10</span>
        </h1>
        <p className="score-verdict" data-mode={aprobado ? 'ok' : 'examen'}>{aprobado ? 'Aprobado' : 'Suspenso'}</p>
        <ul className="tally">
          <li data-mode="ok"><Check size={15} strokeWidth={2.8} aria-hidden="true" /><b className="num">{r.ok}</b> {r.ok === 1 ? 'acierto' : 'aciertos'}</li>
          <li data-mode="examen"><X size={15} strokeWidth={2.8} aria-hidden="true" /><b className="num">{r.ko}</b> {r.ko === 1 ? 'fallo' : 'fallos'}</li>
          <li><b className="num">{r.bl}</b> {solo ? 'sin saber' : 'en blanco'}</li>
          {h.duracion != null && s.modo === 'simulacro' && <li><Clock size={14} aria-hidden="true" />{duracion(h.duracion)}</li>}
        </ul>
        {agotado && <p className="score-note">Se acabó el tiempo y el examen se entregó solo.</p>}
        <div className="score-acts">
          {repasar.length > 0 ? (
            <>
              <button className="btn btn-fill btn-lg" data-mode="repaso" onClick={() => empezar(s.asig, 'repaso', null, repasar.map(d => d.q.id))}>
                <RotateCcw size={18} aria-hidden="true" />{repasar.length === 1 ? 'Repasar la que no acertaste' : `Repasar las ${repasar.length} que no acertaste`}
              </button>
              <button className="btn btn-plain is-muted" onClick={repetir}>Repetir</button>
            </>
          ) : (
            <button className="btn btn-fill btn-lg" data-mode={modo.tono === 'examen' ? 'neutro' : modo.tono} onClick={repetir}>Repetir</button>
          )}
        </div>
      </section>

      <div className={conHoja ? 'result-grid' : 'result-grid is-solo'}>
        <section className="review" aria-labelledby="rv-t">
          <div className="sec-h rv-h">
            <h2 id="rv-t">Corrección</h2>
            {repasar.length > 0 && repasar.length !== r.det.length && (
              <nav className="segctl" aria-label="Filtrar corrección">
                <a href={href('resultado')} aria-current={todas ? undefined : 'page'}>
                  {!todas && <motion.span layoutId="rv-seg" className="segctl-sel" transition={{ type: 'spring', stiffness: 500, damping: 38 }} />}
                  <span>Falladas <span className="n">{repasar.length}</span></span>
                </a>
                <a href={href('resultado/todas')} aria-current={todas ? 'page' : undefined}>
                  {todas && <motion.span layoutId="rv-seg" className="segctl-sel" transition={{ type: 'spring', stiffness: 500, damping: 38 }} />}
                  <span>Todas <span className="n">{r.det.length}</span></span>
                </a>
              </nav>
            )}
          </div>
          <ol className="list glass rv">
            {lista.map(d => {
              const pc = posCorrecta(d.q, d.it);
              const txt = (p: number) => d.q.opciones[d.it.orden[p]];
              const open = abierta === d.k;
              const linea = d.est === 'ko' ? `Pusiste la ${LETRAS[d.sel]}, era la ${LETRAS[pc]}` : d.est === 'bl' ? `En blanco, era la ${LETRAS[pc]}` : `Acertaste la ${LETRAS[pc]}`;
              return (
                <li key={d.k} className={`rv-item is-${d.est}`}>
                  <button className="row" aria-expanded={open} onClick={() => setAbierta(open ? null : d.k)}>
                    <span className={d.est === 'bl' ? 'tile is-gray rv-ico' : 'tile is-soft rv-ico'} data-mode={d.est === 'ok' ? 'ok' : d.est === 'ko' ? 'examen' : undefined} aria-hidden="true">
                      {d.est === 'ok' ? <Check size={17} strokeWidth={3} /> : d.est === 'ko' ? <X size={17} strokeWidth={3} /> : <CircleHelp size={17} />}
                    </span>
                    <span className="row-t">
                      <b className="rv-res">{resumenDe(d.q)}</b>
                      <span><span className="num">{d.k + 1}.</span> {linea}</span>
                    </span>
                    <motion.span className="row-chev" animate={{ rotate: open ? 180 : 0 }}><ChevronDown size={20} aria-hidden="true" /></motion.span>
                  </button>
                  <AnimatePresence initial={false}>
                    {open && (
                      <motion.div className="rv-body" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
                        <div className="rv-in">
                          <p className="rv-q">{d.q.pregunta}</p>
                          {d.est === 'ko' && <p className="rv-op" data-mode="examen"><X size={16} strokeWidth={2.8} aria-hidden="true" /><span><b>{LETRAS[d.sel]}.</b> {txt(d.sel)}</span></p>}
                          <p className="rv-op" data-mode="ok"><Check size={16} strokeWidth={2.8} aria-hidden="true" /><span><b>{LETRAS[pc]}.</b> {txt(pc)}</span></p>
                          <p className="rv-ex"><Lightbulb size={16} aria-hidden="true" /><span>{d.q.explicacion}</span></p>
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
            <div className="sec-h"><h2>Hoja de respuestas</h2></div>
            {ancho ? (
              <div className="hoja-card glass"><AnswerSheet s={hs} idx={idx} corregida /></div>
            ) : (
              <div className="hoja-card glass">
                <button className="hoja-toggle" aria-expanded={verHoja} onClick={() => setVerHoja(!verHoja)}>
                  <Grid2x2 size={18} aria-hidden="true" /><span>{verHoja ? 'Ocultar hoja' : 'Ver tu hoja corregida'}</span>
                  <motion.span animate={{ rotate: verHoja ? 180 : 0 }}><ChevronDown size={18} aria-hidden="true" /></motion.span>
                </button>
                <AnimatePresence initial={false}>
                  {verHoja && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} style={{ overflow: 'hidden' }}>
                      <div style={{ paddingTop: 14 }}><AnswerSheet s={hs} idx={idx} corregida /></div>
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
