import { useEffect, useState } from 'react';
import { m, useMotionValue, useTransform, animate } from 'motion/react';
import { Check, X } from 'lucide-react';
import type { Ejercicio, Ficha } from '../../lib/aprender/tipos';
import { LETRAS } from '../../lib/quiz';
import { fc, Foto, Negrita, sinMarcas, useTeclas, type PropsEj } from './comun';

type E<T extends Ejercicio['tipo']> = Extract<Ejercicio, { tipo: T }>;

const reaccion = {
  quieto: { x: 0, scale: 1 },
  tiembla: { x: [0, -10, 9, -7, 5, -2, 0], transition: { duration: 0.46 } },
  late: { scale: [1, 1.035, 1], transition: { duration: 0.42, delay: 0.1 } }
};

function useEleccion(rendido: boolean, correcta: number, fin: (ok: boolean) => void) {
  const [sel, setSel] = useState<number | null>(null);
  useEffect(() => {
    if (rendido && sel == null) {
      setSel(-1);
      fin(false);
    }
  }, [rendido]);
  const elegir = (i: number) => {
    if (sel != null) return;
    setSel(i);
    fin(i === correcta);
  };
  return { sel, elegir, hecho: sel != null };
}

function Opciones({ textos, correcta, sel, onElegir }: { textos: string[]; correcta: number; sel: number | null; onElegir: (i: number) => void }) {
  const hecho = sel != null;
  useTeclas(textos.length, !hecho, onElegir);
  return (
    <ul className="opts" role="list">
      {textos.map((t, i) => {
        let cls = 'opt glass';
        let ico: React.ReactNode = null;
        if (hecho) {
          if (i === correcta) { cls += ' is-ok'; ico = <Check size={20} strokeWidth={2.8} aria-hidden="true" />; }
          else if (i === sel) { cls += ' is-ko'; ico = <X size={20} strokeWidth={2.8} aria-hidden="true" />; }
          else cls += ' is-rest';
        }
        return (
          <li key={i}>
            <m.button className={cls} onClick={() => onElegir(i)} aria-disabled={hecho || undefined} variants={reaccion} initial={false} animate={hecho && i === sel && i !== correcta ? 'tiembla' : hecho && i === correcta ? 'late' : 'quieto'} whileTap={hecho ? undefined : { scale: 0.98 }}>
              <span className="opt-k">{LETRAS[i]}</span>
              <span className="opt-v">{t}</span>
              {ico && <span className="opt-st">{ico}</span>}
            </m.button>
          </li>
        );
      })}
    </ul>
  );
}

function FotosOpciones({ ops, correcta, sel, onElegir, etiquetas, dos = false }: { ops: { f: Ficha; foto: string }[]; correcta: number; sel: number | null; onElegir: (i: number) => void; etiquetas: 'despues' | 'siempre'; dos?: boolean }) {
  const hecho = sel != null;
  useTeclas(ops.length, !hecho, onElegir);
  return (
    <ul className={dos ? 'fotos is-dos' : 'fotos'} role="list">
      {ops.map((o, i) => {
        let cls = 'fopt';
        if (hecho) cls += i === correcta ? ' is-ok' : i === sel ? ' is-ko' : ' is-rest';
        const ver = etiquetas === 'siempre' || hecho;
        return (
          <li key={i}>
            <m.button className={cls} onClick={() => onElegir(i)} aria-label={ver ? o.f.nombre : `Imagen ${i + 1}`} variants={reaccion} initial={false} animate={hecho && i === sel && i !== correcta ? 'tiembla' : hecho && i === correcta ? 'late' : 'quieto'} whileTap={hecho ? undefined : { scale: 0.97 }}>
              <Foto src={o.foto} alt="" />
              {hecho && <span className="fopt-st">{i === correcta ? <Check size={18} strokeWidth={3} aria-hidden="true" /> : i === sel ? <X size={18} strokeWidth={3} aria-hidden="true" /> : null}</span>}
              {ver && <span className="fopt-n">{o.f.nombre}</span>}
            </m.button>
          </li>
        );
      })}
    </ul>
  );
}

export function QueEs({ ej, rendido, onFin }: PropsEj<E<'quees'>>) {
  const c = ej.ops.indexOf(ej.f);
  const { sel, elegir } = useEleccion(rendido, c, ok => onFin([{ clave: fc(ej.f), nota: ok ? 'bien' : 'mal' }]));
  return (
    <>
      <h1 className="q" tabIndex={-1}>¿Qué es esto?</h1>
      <Foto src={ej.foto} alt="Imagen para reconocer" className="ej-grande" />
      <Opciones textos={ej.ops.map(f => f.nombre)} correcta={c} sel={sel} onElegir={elegir} />
    </>
  );
}

export function Zoom({ ej, rendido, onFin }: PropsEj<E<'zoom'>>) {
  const c = ej.ops.indexOf(ej.f);
  const escala = useMotionValue(3.4);
  const [visto, setVisto] = useState(0);
  const { sel, elegir, hecho } = useEleccion(rendido, c, ok => onFin([{ clave: fc(ej.f), nota: ok ? 'bien' : 'mal' }]));
  useEffect(() => {
    const a = animate(escala, 1, { duration: 10, ease: 'linear', onUpdate: v => setVisto(Math.round(((3.4 - v) / 2.4) * 100)) });
    return () => a.stop();
  }, []);
  useEffect(() => {
    if (hecho) animate(escala, 1, { duration: 0.6, ease: [0.23, 1, 0.32, 1] });
  }, [hecho]);
  const transform = useTransform(escala, v => `scale(${v})`);
  return (
    <>
      <h1 className="q" tabIndex={-1}>¿Qué es? La imagen se va abriendo</h1>
      <span className="ej-marco ej-grande ej-zoom">
        <m.img src={ej.foto} alt="Imagen que se va mostrando" draggable={false} style={{ transform, transformOrigin: `${ej.ox}% ${ej.oy}%` }} />
        {!hecho && <span className="zoom-pct num" aria-hidden="true">{visto}%</span>}
      </span>
      <Opciones textos={ej.ops.map(f => f.nombre)} correcta={c} sel={sel} onElegir={elegir} />
      {hecho && sel === c && visto < 60 && <p className="ej-nota">¡Lo has reconocido viendo solo el {Math.max(visto, 1)}%!</p>}
    </>
  );
}

export function Cual({ ej, rendido, onFin }: PropsEj<E<'cual'>>) {
  const c = ej.ops.findIndex(o => o.f === ej.f);
  const { sel, elegir } = useEleccion(rendido, c, ok => onFin([{ clave: fc(ej.f), nota: ok ? 'bien' : 'mal' }]));
  return (
    <>
      <h1 className="q" tabIndex={-1}>¿Cuál es <span className="q-obj">{ej.f.nombre}</span>?</h1>
      <FotosOpciones ops={ej.ops} correcta={c} sel={sel} onElegir={elegir} etiquetas="despues" />
    </>
  );
}

export function Intruso({ ej, rendido, onFin }: PropsEj<E<'intruso'>>) {
  const c = ej.ops.findIndex(o => o.f === ej.f);
  const { sel, elegir } = useEleccion(rendido, c, ok => onFin([{ clave: fc(ej.f), nota: ok ? 'bien' : 'mal' }]));
  return (
    <>
      <h1 className="q" tabIndex={-1}>Busca el intruso: ¿cuál <u>no</u> es <span className="q-obj">{ej.grupo.toLowerCase()}</span>?</h1>
      <FotosOpciones ops={ej.ops} correcta={c} sel={sel} onElegir={elegir} etiquetas="despues" />
    </>
  );
}

export function Gemelos({ ej, rendido, onFin }: PropsEj<E<'gemelos'>>) {
  const ops = ej.izq ? [ej.f, ej.otro] : [ej.otro, ej.f];
  const c = ops.indexOf(ej.f);
  const { sel, elegir } = useEleccion(rendido, c, ok => onFin([{ clave: fc(ej.f), nota: ok ? 'bien' : 'mal' }, { clave: fc(ej.otro), nota: ok ? 'bien' : 'regular' }]));
  return (
    <>
      <span className="pill is-gray ej-tipo">Se parecen mucho</span>
      <h1 className="q" tabIndex={-1}>¿Cuál es <span className="q-obj">{ej.f.nombre}</span>?</h1>
      <FotosOpciones ops={ops.map(f => ({ f, foto: f.fotos[0] }))} correcta={c} sel={sel} onElegir={elegir} etiquetas="despues" dos />
    </>
  );
}

export function Antes({ ej, rendido, onFin }: PropsEj<E<'antes'>>) {
  const ops = [ej.f, ej.otro];
  const c = ej.f.anio! < ej.otro.anio! ? 0 : 1;
  const { sel, elegir, hecho } = useEleccion(rendido, c, ok => onFin(ops.map(f => ({ clave: fc(f), nota: ok ? 'bien' : 'mal' }))));
  return (
    <>
      <h1 className="q" tabIndex={-1}>¿Cuál es <span className="q-obj">más antiguo</span>?</h1>
      <FotosOpciones ops={ops.map(f => ({ f, foto: f.fotos[0] }))} correcta={c} sel={sel} onElegir={elegir} etiquetas="siempre" dos />
      {hecho && (
        <ul className="antes-f">
          {ops.map(f => <li key={f.id}><b>{f.nombre}</b><span>{f.cuando}</span></li>)}
        </ul>
      )}
    </>
  );
}

export function Hueco({ ej, rendido, onFin }: PropsEj<E<'hueco'>>) {
  const h = ej.h.hueco!;
  const c = ej.ops.indexOf(h.ok);
  const { sel, elegir, hecho } = useEleccion(rendido, c, ok => onFin([{ clave: 'h:' + ej.h.id, nota: ok ? 'bien' : 'mal' }]));
  const [antes, despues] = sinMarcas(h.texto).split('___');
  return (
    <>
      <span className="pill is-gray ej-tipo">Completa la frase</span>
      <h1 className="q hueco-q" tabIndex={-1}>
        {antes}<span className={hecho ? 'hueco is-lleno' : 'hueco'}>{hecho ? h.ok : ' '}</span>{despues}
      </h1>
      <Opciones textos={ej.ops} correcta={c} sel={sel} onElegir={elegir} />
    </>
  );
}

export function VerdaderoFalso({ ej, rendido, onFin }: PropsEj<E<'vf'>>) {
  const frase = ej.verdad ? ej.h.texto : ej.h.falso!;
  const [sel, setSel] = useState<boolean | null>(null);
  const x = useMotionValue(0);
  const giro = useTransform(x, [-160, 160], [-9, 9]);
  const tinteV = useTransform(x, [0, 120], [0, 1]);
  const tinteF = useTransform(x, [-120, 0], [1, 0]);

  const responder = (v: boolean) => {
    if (sel != null) return;
    setSel(v);
    animate(x, 0, { type: 'spring', stiffness: 400, damping: 30 });
    onFin([{ clave: 'h:' + ej.h.id, nota: v === ej.verdad ? 'bien' : 'mal' }]);
  };
  useEffect(() => {
    if (rendido && sel == null) {
      setSel(!ej.verdad);
      onFin([{ clave: 'h:' + ej.h.id, nota: 'mal' }]);
    }
  }, [rendido]);

  const hecho = sel != null;
  const acierto = hecho && sel === ej.verdad;
  return (
    <>
      <h1 className="sr-only" tabIndex={-1}>¿Verdadero o falso?</h1>
      <div className="vf-zona">
        <m.div
          className={'vf-carta glass' + (hecho ? (acierto ? ' is-ok' : ' is-ko') : '')}
          style={{ x, rotate: giro }}
          drag={hecho ? false : 'x'}
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.7}
          onDragEnd={(_, i) => { if (i.offset.x > 90) responder(true); else if (i.offset.x < -90) responder(false); }}
        >
          <m.span className="vf-sello is-v" style={{ opacity: tinteV }} aria-hidden="true">Verdadero</m.span>
          <m.span className="vf-sello is-f" style={{ opacity: tinteF }} aria-hidden="true">Falso</m.span>
          <p className="vf-frase">{hecho ? <Negrita texto={frase} /> : sinMarcas(frase)}</p>
          {hecho && (
            <p className="vf-res">
              {ej.verdad ? <><Check size={18} aria-hidden="true" />Es verdadera</> : <><X size={18} aria-hidden="true" />Es falsa</>}
            </p>
          )}
        </m.div>
        {!hecho && <p className="vf-ayuda" aria-hidden="true">Desliza o pulsa un botón</p>}
      </div>
      <div className="vf-btns">
        <button className={'btn btn-lg vf-b is-f' + (hecho && sel === false ? ' is-sel' : '')} onClick={() => responder(false)} disabled={hecho}><X size={20} aria-hidden="true" />Falso</button>
        <button className={'btn btn-lg vf-b is-v' + (hecho && sel === true ? ' is-sel' : '')} onClick={() => responder(true)} disabled={hecho}><Check size={20} aria-hidden="true" />Verdadero</button>
      </div>
    </>
  );
}
