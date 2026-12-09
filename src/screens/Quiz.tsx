import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, m } from 'motion/react';
import { Check, ChevronLeft, ChevronRight, CircleCheck, CircleHelp, CircleX, Clock, Eraser, EyeOff, Flag, Sparkles, Undo2, X } from 'lucide-react';
import type { Asignatura, Pregunta, Sesion } from '../lib/types';
import { asignatura, indice } from '../lib/data';
import { store, useStore } from '../lib/store';
import { LETRAS, MODOS, contar, estado, finalizar, posCorrecta, restante } from '../lib/quiz';
import { reloj } from '../lib/format';
import { ir, volver } from '../lib/router';
import { confirmar, elegir } from '../components/Dialog';
import { Sheet } from '../components/Sheet';
import { AnswerSheet } from '../components/AnswerSheet';
import { Estado } from '../components/Estado';

const cache = new Map<string, Map<string, Pregunta>>();

const reaccion = {
  quieto: { x: 0, scale: 1 },
  tiembla: { x: [0, -10, 9, -7, 5, -2, 0], transition: { duration: 0.46, ease: 'easeOut' as const } },
  late: { scale: [1, 1.035, 1], transition: { duration: 0.42, delay: 0.12, ease: 'easeOut' as const } }
};

export default function Quiz() {
  const s = useStore(e => e.sesion);
  const a = s ? asignatura(s.asig) : null;
  const [idx, setIdx] = useState<Map<string, Pregunta> | null>(a ? cache.get(a.id) ?? null : null);

  useEffect(() => {
    if (!a || cache.has(a.id)) {
      if (a) setIdx(cache.get(a.id)!);
      return;
    }
    let vivo = true;
    indice(a).then(m => {
      cache.set(a.id, m);
      if (vivo) setIdx(m);
    });
    return () => { vivo = false; };
  }, [a]);

  if (!s || !a) return <Estado titulo="No tienes ningún test en marcha" texto="Elige una asignatura y un modo para empezar." accion={{ texto: 'Ir al inicio', href: '#/' }} />;
  if (!s.items.length) {
    queueMicrotask(() => store.setSesion(null));
    return <Estado titulo="No hay preguntas para repasar" texto="Cuando falles alguna pregunta aparecerá aquí." accion={{ texto: `Volver a ${a.nombre}`, href: `#/${a.id}` }} />;
  }
  if (!idx) return <div className="cargando" role="status">Cargando…</div>;
  return <Vista s={s} a={a} idx={idx} />;
}

function useCuentaAtras(s: Sesion) {
  const [, tick] = useState(0);
  useEffect(() => {
    if (!s.limite) return;
    const t = setInterval(() => tick(x => x + 1), 1000);
    return () => clearInterval(t);
  }, [s.limite, s.id]);
  return restante(s);
}

function Vista({ s, a, idx }: { s: Sesion; a: Asignatura; idx: Map<string, Pregunta> }) {
  const modo = MODOS[s.modo];
  const final = !!modo.final;
  const n = s.items.length;
  const it = s.items[s.i];
  const q = idx.get(it.id)!;
  const sel = s.resp[s.i];
  const est = final ? null : estado(q, it, sel);
  const pc = posCorrecta(q, it);
  const c = contar(s, idx);
  const queda = useCuentaAtras(s);
  const [hoja, setHoja] = useState(false);
  const entregado = useRef(false);
  const qRef = useRef<HTMLHeadingElement>(null);
  const sigRef = useRef<HTMLButtonElement>(null);
  const live = useRef<HTMLDivElement>(null);

  const anunciar = (t: string) => {
    if (!live.current) return;
    live.current.textContent = '';
    requestAnimationFrame(() => { if (live.current) live.current.textContent = t; });
  };

  const guardar = (cambios: Partial<Sesion>) => store.setSesion({ ...s, ...cambios });

  const entregar = useCallback((agotado = false) => {
    if (entregado.current) return;
    entregado.current = true;
    finalizar(store.get().sesion || s, idx, agotado);
    ir('resultado');
  }, [s, idx]);

  useEffect(() => {
    if (final && queda === 0) entregar(true);
  }, [final, queda, entregar]);

  useEffect(() => {
    scrollTo({ top: 0 });
    qRef.current?.focus({ preventScroll: true });
  }, [s.i]);

  const responder = (p: number) => {
    if (final) {
      const resp = s.resp.slice();
      resp[s.i] = p;
      guardar({ resp });
      anunciar(`Has marcado la ${LETRAS[p]}.`);
      return;
    }
    if (sel != null) return;
    const resp = s.resp.slice();
    resp[s.i] = p;
    const e = estado(q, it, p);
    store.marcar(s.asig, q.id, e === 'ok');
    guardar({ resp });
    anunciar(e === 'ok' ? 'Correcto.' : e === 'bl' ? `La respuesta correcta es la ${LETRAS[pc]}.` : `Incorrecto. La respuesta correcta es la ${LETRAS[pc]}.`);
    requestAnimationFrame(() => sigRef.current?.focus({ preventScroll: true }));
  };

  const [oculta, setOculta] = useState<{ id: string; s: Pick<Sesion, 'items' | 'resp' | 'i'> } | null>(null);
  useEffect(() => {
    if (!oculta) return;
    const t = setTimeout(() => setOculta(null), 5000);
    return () => clearTimeout(t);
  }, [oculta]);
  const deshacer = () => {
    if (!oculta) return;
    store.ocultar(s.asig, 'q:' + oculta.id, false);
    guardar(oculta.s);
    setOculta(null);
  };

  const noMeInteresa = () => {
    store.ocultar(s.asig, 'q:' + q.id, true);
    setOculta({ id: q.id, s: { items: s.items, resp: s.resp, i: s.i } });
    const items = s.items.filter((_, k) => k !== s.i);
    const resp = s.resp.filter((_, k) => k !== s.i);
    if (!items.length) {
      store.setSesion(null);
      volver(a.id);
      return;
    }
    guardar({ items, resp, i: Math.min(s.i, items.length - 1) });
    anunciar('Pregunta ocultada.');
  };

  const irA = (k: number) => {
    if (k < 0 || k >= n) return;
    guardar({ i: k });
  };

  const siguiente = () => {
    if (final) {
      if (s.i < n - 1) irA(s.i + 1);
      else entregarConfirmando();
      return;
    }
    if (sel == null) return;
    let k = s.resp.findIndex((r, j) => r == null && j > s.i);
    if (k === -1) k = s.resp.findIndex(r => r == null);
    if (k === -1) entregar();
    else irA(k);
  };

  const entregarConfirmando = async () => {
    const pend = s.resp.filter(r => r == null).length;
    const ok = await confirmar(pend
      ? { titulo: `Te ${pend === 1 ? 'queda 1 pregunta' : `quedan ${pend} preguntas`} sin responder`, texto: 'Contarán como en blanco: ni suman ni restan.', si: 'Entregar ahora', no: 'Seguir', tono: 'examen', Icono: Flag }
      : { titulo: '¿Entregar el examen?', texto: `Has respondido las ${n} preguntas.`, si: 'Entregar', no: 'Revisar', tono: 'examen', Icono: Flag });
    if (ok) entregar();
  };

  const salir = async () => {
    if (final && queda != null) {
      const ok = await confirmar({ titulo: '¿Salir del examen?', texto: 'Tus respuestas se guardan, pero el tiempo sigue corriendo.', si: 'Salir', no: 'Quedarme', tono: 'examen', Icono: Clock });
      if (ok) volver(a.id);
      return;
    }
    if (!final && c.r > 0) {
      const r = await elegir({ titulo: '¿Lo dejas aquí?', texto: `Llevas ${c.r} de ${n}.`, si: 'Ver mi nota', alt: 'Salir y seguir luego', no: 'Seguir aquí' });
      if (r === 'si') entregar();
      else if (r === 'alt') volver(a.id);
      return;
    }
    volver(a.id);
  };

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || document.querySelector('.overlay')) return;
      const t = e.key.toLowerCase();
      const map: Record<string, number> = { a: 0, b: 1, c: 2, d: 3, '1': 0, '2': 1, '3': 2, '4': 3 };
      if (t in map && map[t] < it.orden.length) {
        if (!final && sel != null) return;
        e.preventDefault();
        responder(map[t]);
      } else if (t === 'enter' && !(e.target as HTMLElement).closest('button,a')) {
        e.preventDefault();
        siguiente();
      } else if (final && t === 'arrowright') {
        e.preventDefault();
        if (s.i < n - 1) irA(s.i + 1);
      } else if (final && t === 'arrowleft') {
        e.preventDefault();
        irA(s.i - 1);
      }
    };
    addEventListener('keydown', k);
    return () => removeEventListener('keydown', k);
  });


  const pct = ((final ? c.r : s.i + (est ? 1 : 0)) / n) * 100;
  const nivel = queda == null ? '' : queda < 60000 ? ' is-low' : queda < 300000 ? ' is-warn' : '';

  return (
    <div className="quiz" data-mode={final ? 'neutro' : modo.tono}>
      <header className="qbar">
        <div className="wrap qbar-in">
          <button className="btn-circle glass" onClick={salir} aria-label="Salir del test"><X size={20} aria-hidden="true" /></button>
          <div className="qbar-mid">
            <span className="qbar-n" aria-label={`Pregunta ${s.i + 1} de ${n}`}><b className="num">{s.i + 1}</b> de {n}</span>
          </div>
          <div className="qbar-right">
            {final && queda != null && (
              <span className={'timer' + nivel} role="timer" aria-label={`Tiempo restante ${reloj(queda)}`}>
                <Clock size={15} aria-hidden="true" />{reloj(queda)}
              </span>
            )}
            {final
              ? <button className="btn btn-sm btn-gray" onClick={() => setHoja(true)}>Hoja</button>
              : null}
          </div>
        </div>
        <div className="wrap"><div className="qprog" aria-hidden="true"><m.i initial={false} animate={{ width: `${pct}%` }} transition={{ type: 'spring', stiffness: 200, damping: 30 }} /></div></div>
      </header>

      <div className="wrap quiz-body">
        <AnimatePresence mode="wait" initial={false}>
          <m.div key={s.i} className="qwrap" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20, transition: { duration: 0.12 } }}>
            {q.origen === 'ampliada' && <span className="pill" data-mode="extra"><Sparkles size={13} aria-hidden="true" />Pregunta extra</span>}
            <h1 className="q" id="q" ref={qRef} tabIndex={-1}>{q.pregunta}</h1>
            {q.img && <img className="q-img" src={q.img} alt="Imagen de la pregunta" decoding="async" />}
            <ul className="opts" role="list" aria-labelledby="q">
              {it.orden.map((o, p) => {
                let cls = 'opt glass';
                let ico: React.ReactNode = null;
                let sr = '';
                if (final) {
                  if (sel === p) cls += ' is-sel';
                } else if (est) {
                  if (p === pc) { cls += ' is-ok'; ico = <Check size={20} strokeWidth={2.8} aria-hidden="true" />; sr = ' (respuesta correcta)'; }
                  else if (p === sel) { cls += ' is-ko'; ico = <X size={20} strokeWidth={2.8} aria-hidden="true" />; sr = ' (tu respuesta, incorrecta)'; }
                  else cls += ' is-rest';
                }
                return (
                  <li key={p}>
                    <m.button className={cls} onClick={() => responder(p)} aria-pressed={final ? sel === p : undefined} aria-disabled={!final && est ? true : undefined} variants={reaccion} initial={false} animate={!final && est && p === sel && est === 'ko' ? 'tiembla' : !final && est && p === pc ? 'late' : 'quieto'} whileTap={!final && est ? undefined : { scale: 0.98 }}>
                      {final && sel === p && <m.span layoutId={`sel-${s.id}`} className="opt-sel" transition={{ type: 'spring', stiffness: 520, damping: 40 }} />}
                      <span className="opt-k">{LETRAS[p]}</span>
                      <span className="opt-v">{q.opciones[o]}<span className="sr-only">{sr}</span></span>
                      {ico && <span className="opt-st">{ico}</span>}
                    </m.button>
                  </li>
                );
              })}
            </ul>
            {!final && (
              <button className="btn btn-plain is-muted blank" onClick={noMeInteresa}>
                <EyeOff size={16} aria-hidden="true" />No me interesa
              </button>
            )}
            {final && sel != null && (
              <button className="btn btn-plain is-muted blank" onClick={() => { const resp = s.resp.slice(); resp[s.i] = null; guardar({ resp }); anunciar('Pregunta en blanco.'); }}>
                <Eraser size={16} aria-hidden="true" />Dejar en blanco
              </button>
            )}
            <AnimatePresence>
              {est && (
                <m.section className="fb" data-mode={est === 'ok' ? 'ok' : est === 'ko' ? 'examen' : 'repaso'} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }} aria-label="Explicación">
                  <p className="fb-st">{est === 'ok' ? <CircleCheck size={20} aria-hidden="true" /> : est === 'ko' ? <CircleX size={20} aria-hidden="true" /> : <CircleHelp size={20} aria-hidden="true" />}{est === 'ok' ? 'Correcto' : `Era la ${LETRAS[pc]}`}</p>
                  <p className="fb-tx">{q.explicacion}</p>
                </m.section>
              )}
            </AnimatePresence>
          </m.div>
        </AnimatePresence>
      </div>

      <div className="dock">
        <div className="wrap dock-in">
          {final ? (
            <>
              <button className="btn-circle glass dock-prev" onClick={() => irA(s.i - 1)} disabled={s.i === 0} aria-label="Pregunta anterior"><ChevronLeft size={24} aria-hidden="true" /></button>
              {s.i === n - 1
                ? <button className="btn btn-fill btn-lg grow" data-mode="examen" onClick={entregarConfirmando}><Flag size={18} aria-hidden="true" />Entregar examen</button>
                : <button className="btn btn-fill btn-lg grow" onClick={() => irA(s.i + 1)}>Siguiente<ChevronRight size={20} aria-hidden="true" /></button>}
            </>
          ) : est ? (
            <button ref={sigRef} className="btn btn-fill btn-lg grow" onClick={siguiente}>{c.pend === 0 ? 'Ver resultado' : 'Siguiente'}<ChevronRight size={20} aria-hidden="true" /></button>
          ) : (
            <button className="btn btn-gray btn-lg grow" onClick={() => responder(-1)}><CircleHelp size={18} aria-hidden="true" />No lo sé</button>
          )}
        </div>
      </div>

      <Sheet abierto={hoja} onCerrar={() => setHoja(false)} titulo="Hoja de respuestas">
        <p className="sheet-help">Toca un número para ir a esa pregunta. Llevas {c.r} de {n}.</p>
        <AnswerSheet s={s} idx={idx} corregida={false} onIr={k => { setHoja(false); irA(k); }} />
        <button className="btn btn-fill btn-lg btn-block" data-mode="examen" onClick={() => { setHoja(false); entregarConfirmando(); }}><Flag size={18} aria-hidden="true" />Entregar examen</button>
      </Sheet>
      <AnimatePresence>
        {oculta && (
          <m.div className="deshacer glass" role="status" initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 30, opacity: 0 }} transition={{ duration: 0.18 }}>
            <EyeOff size={16} aria-hidden="true" /><span>Oculta. Está en Ajustes.</span>
            <button className="btn btn-sm btn-tint" onClick={deshacer}><Undo2 size={15} aria-hidden="true" />Deshacer</button>
          </m.div>
        )}
      </AnimatePresence>
      <div className="sr-only" aria-live="polite" ref={live} />
    </div>
  );
}
