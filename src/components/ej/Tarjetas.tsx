import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, m } from 'motion/react';
import { Check, ChevronLeft, ChevronRight, CircleHelp, Eye, Pointer, Sparkles, X } from 'lucide-react';
import type { Ejercicio } from '../../lib/aprender/tipos';
import { Chip, Claves, fc, Foto, Negrita, type PropsEj } from './comun';

type E<T extends Ejercicio['tipo']> = Extract<Ejercicio, { tipo: T }>;

export function Conoce({ ej, onFin }: PropsEj<E<'conoce'>>) {
  const f = ej.f;
  const [i, setI] = useState(0);
  const n = f.fotos.length;
  return (
    <>
      <span className="pill ej-tipo" data-mode="extra"><Sparkles size={13} aria-hidden="true" />Obra nueva</span>
      <div className="conoce-foto">
        <AnimatePresence mode="popLayout" initial={false}>
          <m.div key={i} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.22 }}>
            <Foto src={f.fotos[i]} alt={`${f.nombre}, imagen ${i + 1} de ${n}`} className="ej-grande" />
          </m.div>
        </AnimatePresence>
        {n > 1 && (
          <>
            <button className="btn-circle glass conoce-prev" onClick={() => setI((i - 1 + n) % n)} aria-label="Imagen anterior"><ChevronLeft size={20} aria-hidden="true" /></button>
            <button className="btn-circle glass conoce-next" onClick={() => setI((i + 1) % n)} aria-label="Imagen siguiente"><ChevronRight size={20} aria-hidden="true" /></button>
            <span className="puntos" aria-hidden="true">{f.fotos.map((_, k) => <i key={k} className={k === i ? 'is-on' : undefined} />)}</span>
          </>
        )}
      </div>
      <h1 className="q conoce-t" tabIndex={-1}>{f.nombre}</h1>
      <p className="conoce-que"><Chip periodo={f.periodo} /><span>{f.que}</span></p>
      <Claves texto={f.clave} />
      <button className="btn btn-fill btn-lg btn-block conoce-ok" onClick={() => onFin([], true)}><Check size={20} aria-hidden="true" />Entendido</button>
    </>
  );
}

function ocultarNegritas(t: string) {
  return t.replace(/\*\*([^*]+)\*\*/g, (_, p: string) => '▁'.repeat(Math.max(4, Math.min(12, p.length))));
}

export function Tarjeta({ ej, onFin }: PropsEj<E<'tarjeta'>>) {
  const [vuelta, setVuelta] = useState(false);
  const clave = ej.f ? fc(ej.f) : 'h:' + ej.h!.id;
  const nota = (n: 'mal' | 'regular' | 'bien') => onFin([{ clave, nota: n }], true);
  return (
    <>
      <h1 className="q" tabIndex={-1}>{ej.f ? '¿Qué es?' : 'Complétala de memoria'}</h1>
      <div className="carta-escena">
        <m.div className="carta" animate={{ rotateY: vuelta ? 180 : 0 }} transition={{ type: 'spring', stiffness: 260, damping: 26 }}>
          <div className="carta-cara glass">
            {ej.f ? <Foto src={ej.f.fotos[0]} alt="Imagen para recordar" className="ej-grande" /> : <p className="carta-frase">{ocultarNegritas(ej.h!.texto)}</p>}
          </div>
          <div className="carta-cara carta-dorso glass" aria-hidden={!vuelta}>
            {ej.f ? (
              <div className="carta-f">
                <b className="carta-n">{ej.f.nombre}</b>
                <Chip periodo={ej.f.periodo} />
                <Claves texto={ej.f.clave} />
              </div>
            ) : <p className="carta-frase"><Negrita texto={ej.h!.texto} /></p>}
          </div>
        </m.div>
      </div>
      {!vuelta ? (
        <button className="btn btn-fill btn-lg btn-block" onClick={() => setVuelta(true)}><Eye size={20} aria-hidden="true" />Ver respuesta</button>
      ) : (
        <div className="autoeval" role="group" aria-label="¿Te la sabías?">
          <p>¿Te la sabías?</p>
          <div>
            <button className="btn autoeval-b" data-mode="examen" onClick={() => nota('mal')}><X size={18} aria-hidden="true" />No</button>
            <button className="btn autoeval-b" data-mode="repaso" onClick={() => nota('regular')}><CircleHelp size={18} aria-hidden="true" />Dudé</button>
            <button className="btn autoeval-b" data-mode="ok" onClick={() => nota('bien')}><Check size={18} aria-hidden="true" />Sí</button>
          </div>
        </div>
      )}
    </>
  );
}

export function Senala({ ej, rendido, onFin }: PropsEj<E<'senala'>>) {
  const z = ej.f.zona!;
  const ref = useRef<HTMLImageElement>(null);
  const [toque, setToque] = useState<{ x: number; y: number } | null>(null);
  const [ok, setOk] = useState<boolean | null>(null);

  useEffect(() => {
    if (rendido && ok == null) {
      setOk(false);
      onFin([{ clave: fc(ej.f), nota: 'mal' }]);
    }
  }, [rendido]);

  const tocar = (e: React.PointerEvent) => {
    if (ok != null || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 100;
    const y = ((e.clientY - r.top) / r.height) * 100;
    const dentro = z.puntos.some(p => {
      const dx = (x - p.x) * r.width / 100;
      const dy = (y - p.y) * r.height / 100;
      return Math.hypot(dx, dy) <= (p.r * 1.35 * r.width) / 100;
    });
    setToque({ x, y });
    setOk(dentro);
    onFin([{ clave: fc(ej.f), nota: dentro ? 'bien' : 'mal' }]);
  };

  return (
    <>
      <span className="pill is-gray ej-tipo"><Pointer size={13} aria-hidden="true" />Toca en la foto</span>
      <h1 className="q" tabIndex={-1}>{ej.f.nombre}: toca <span className="q-obj">{z.texto}</span></h1>
      <span className="senala" onPointerDown={tocar} role="img" aria-label={`Foto de ${ej.f.nombre}`}>
        <img ref={ref} src={ej.f.fotos[z.foto]} alt="" draggable={false} />
        {ok != null && z.puntos.map((p, k) => (
          <m.i key={k} className="senala-ok" style={{ left: `${p.x}%`, top: `${p.y}%`, width: `${p.r * 2}%`, x: '-50%', y: '-50%' }} initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 18 }} />
        ))}
        {toque && <i className={ok ? 'senala-toque is-ok' : 'senala-toque is-ko'} style={{ left: `${toque.x}%`, top: `${toque.y}%` }} />}
      </span>
      {ok === false && <p className="ej-nota">El círculo verde marca {z.texto}.</p>}
    </>
  );
}

/** Lámina muda: varias figuras sin nombre, hay que localizar la que se pide. */
export function Lamina({ ej, rendido, onFin }: PropsEj<E<'mapa'>>) {
  const ref = useRef<HTMLImageElement>(null);
  const [toque, setToque] = useState<{ x: number; y: number } | null>(null);
  const [ok, setOk] = useState<boolean | null>(null);
  const nombre = ej.f.nombre.charAt(0).toLowerCase() + ej.f.nombre.slice(1);

  useEffect(() => {
    if (rendido && ok == null) {
      setOk(false);
      onFin([{ clave: fc(ej.f), nota: 'mal' }]);
    }
  }, [rendido]);

  const tocar = (e: React.PointerEvent) => {
    if (ok != null || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 100;
    const y = ((e.clientY - r.top) / r.height) * 100;
    const dentro = Math.abs(x - ej.z.x) <= ej.z.w * 0.6 && Math.abs(y - ej.z.y) <= ej.z.h * 0.6;
    setToque({ x, y });
    setOk(dentro);
    onFin([{ clave: fc(ej.f), nota: dentro ? 'bien' : 'mal' }]);
  };

  return (
    <>
      <span className="pill is-gray ej-tipo"><Pointer size={13} aria-hidden="true" />Toca en la lámina</span>
      <h1 className="q" tabIndex={-1}>Localiza el <span className="q-obj">{nombre}</span></h1>
      <span className="senala lamina" onPointerDown={tocar} role="img" aria-label={ej.m.titulo}>
        <img ref={ref} src={ej.m.imagen} alt="" draggable={false} />
        {ok != null && (
          <m.i
            className="lamina-ok"
            style={{ left: `${ej.z.x - ej.z.w / 2}%`, top: `${ej.z.y - ej.z.h / 2}%`, width: `${ej.z.w}%`, height: `${ej.z.h}%` }}
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 300, damping: 20 }}
          />
        )}
        {toque && <i className={ok ? 'senala-toque is-ok' : 'senala-toque is-ko'} style={{ left: `${toque.x}%`, top: `${toque.y}%` }} />}
      </span>
      {ok === false && <p className="ej-nota">El recuadro verde marca el {nombre}.</p>}
    </>
  );
}
