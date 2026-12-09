import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, m } from 'motion/react';
import { CalendarClock, ChevronRight, CircleHelp, EyeOff, Landmark, RotateCcw, Undo2, X } from 'lucide-react';
import type { Asignatura } from '../lib/types';
import { asignatura } from '../lib/data';
import { store } from '../lib/store';
import { volver } from '../lib/router';
import { cargarContenido } from '../lib/aprender/contenido';
import { calificar, clavesDe, dominada, dominio } from '../lib/aprender/memoria';
import { Generador, type Paso } from '../lib/aprender/sesion';
import { modo as modoDe, type Modo } from '../lib/aprender/modos';
import type { Contenido } from '../lib/aprender/tipos';
import { Estado } from '../components/Estado';
import { Claves, Foto, Negrita, sinMarcas, type Resultado } from '../components/ej/comun';
import { Antes, Cual, Gemelos, Hueco, Intruso, QueEs, VerdaderoFalso, Zoom } from '../components/ej/Elegir';
import { Conoce, Lamina, Senala, Tarjeta } from '../components/ej/Tarjetas';
import { Clasificar, Linea, Memory, Parejas, Secuencia } from '../components/ej/Juegos';
import { Asocia, Caza, Letras, Relampago } from '../components/ej/Mas';

export default function Aprender({ asigId, temaId, modoId }: { asigId?: string; temaId?: string; modoId?: string }) {
  const md = modoDe(modoId);
  const a = asigId ? asignatura(asigId) : null;
  const [c, setC] = useState<Contenido | null>(null);
  const [error, setError] = useState(false);
  const [ronda, setRonda] = useState(0);
  useEffect(() => {
    if (!a) return;
    cargarContenido(a).then(setC).catch(() => setError(true));
  }, [a]);
  if (!a || !a.aprender) return <Estado titulo="Aquí no hay nada que repasar" texto="Vuelve al inicio y elige una asignatura." accion={{ texto: 'Ir al inicio', href: '#/' }} />;
  if (error) return <Estado titulo="No se ha podido cargar el temario" texto="Comprueba tu conexión y vuelve a intentarlo." accion={{ texto: `Volver a ${a.nombre}`, href: `#/${a.id}` }} />;
  if (!c) return <div className="cargando" role="status">Preparando tu repaso…</div>;
  return <Sesion key={md.id + (temaId || 'todo') + ronda} a={a} c={c} tema={temaId} md={md} onOtra={() => setRonda(r => r + 1)} />;
}

const MAX_PASOS = 24;
/** Tras un acierto se pasa sola a la siguiente. */
const AUTO_MS = 600;
const SIN_RENDIRSE = new Set(['conoce', 'tarjeta', 'parejas', 'memory', 'clasificar', 'linea', 'ordenar', 'caza', 'asocia', 'letras', 'relampago']);
const GRUPALES = new Set(['parejas', 'memory', 'clasificar', 'linea', 'caza', 'relampago']);

function Sesion({ a, c, tema, md, onOtra }: { a: Asignatura; c: Contenido; tema?: string; md: Modo; onOtra: () => void }) {
  const gen = useMemo(() => new Generador(c, a.id, tema, md), [c, a.id, tema, md]);
  const inicio = useRef({
    dominadas: new Set(c.fichas.filter(f => dominada(store.get().memoria[a.id]?.['f:' + f.id])).map(f => f.id)),
    pct: dominio(a.id, c).pct
  });
  const [pasos, setPasos] = useState<Paso[]>(() => gen.crear(a.id));
  const [i, setI] = useState(0);
  const [res, setRes] = useState<Resultado[] | null>(null);
  const [rendido, setRendido] = useState(false);
  const [cuenta, setCuenta] = useState({ ok: 0, total: 0 });
  const [fin, setFin] = useState(false);
  const [oculta, setOculta] = useState<{ clave: string; pasos: Paso[]; i: number } | null>(null);
  const falladas = useRef(new Set<string>());
  const sigRef = useRef<HTMLButtonElement>(null);
  const repes = useRef(new Map<string, number>());
  const live = useRef<HTMLDivElement>(null);
  const auto = useRef<number>(0);

  const p = pasos[i];

  const anunciar = (t: string) => {
    if (!live.current) return;
    live.current.textContent = '';
    requestAnimationFrame(() => { if (live.current) live.current.textContent = t; });
  };

  const avanzar = () => {
    clearTimeout(auto.current);
    setRes(null);
    setRendido(false);
    if (i + 1 >= pasos.length) setFin(true);
    else setI(i + 1);
    scrollTo({ top: 0 });
  };
  const avanzarRef = useRef(avanzar);
  avanzarRef.current = avanzar;
  useEffect(() => () => clearTimeout(auto.current), []);

  useEffect(() => {
    if (!res) return;
    const h = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') { e.preventDefault(); avanzarRef.current(); }
    };
    addEventListener('keydown', h);
    return () => removeEventListener('keydown', h);
  }, [res]);

  const terminar = (r: Resultado[], directo?: boolean) => {
    const ahora = new Date();
    r.forEach(x => calificar(a.id, x.clave, x.nota, ahora));
    if (!r.length) {
      store.marcarDia(isoHoy());
      avanzar();
      return;
    }
    const bien = r.every(x => x.nota !== 'mal');
    setCuenta(k => ({ ok: k.ok + (bien ? 1 : 0), total: k.total + 1 }));
    r.filter(x => x.nota === 'mal').forEach(x => falladas.current.add(x.clave));
    const malas = r.filter(x => x.nota === 'mal').map(x => x.clave).filter(k => {
      const n = repes.current.get(k) ?? 0;
      if (n >= 2) return false;
      repes.current.set(k, n + 1);
      return true;
    }).slice(0, 2);
    if (malas.length && pasos.length < MAX_PASOS) {
      const nuevos = malas.map(k => gen.paraClave(k, p.ej.tipo)).filter((x): x is Paso => !!x).map(x => ({ ...x, repaso: true }));
      if (nuevos.length) {
        const pos = Math.min(pasos.length, i + 3);
        setPasos(l => [...l.slice(0, pos), ...nuevos, ...l.slice(pos)]);
      }
    }
    if (directo) {
      avanzar();
      return;
    }
    setRes(r);
    anunciar(bien ? 'Correcto.' : 'Incorrecto.');
    if (bien) auto.current = window.setTimeout(() => avanzarRef.current(), AUTO_MS);
    else requestAnimationFrame(() => sigRef.current?.focus({ preventScroll: true }));
  };

  const ocultar = () => {
    const clave = p.ej.tipo === 'conoce' ? 'f:' + p.ej.f.id : p.claves[0];
    if (!clave) return;
    store.ocultar(a.id, clave, true);
    setOculta({ clave, pasos, i });
    const resto = pasos.filter((x, k) => k <= i || !(x.claves.includes(clave) || (x.ej.tipo === 'conoce' && 'f:' + x.ej.f.id === clave)));
    setPasos(resto);
    setRes(null);
    setRendido(false);
    if (i + 1 >= resto.length) setFin(true);
    else setI(i + 1);
  };

  const deshacer = () => {
    if (!oculta) return;
    store.ocultar(a.id, oculta.clave, false);
    setPasos(oculta.pasos);
    setI(oculta.i);
    setFin(false);
    setOculta(null);
  };

  useEffect(() => {
    if (!oculta) return;
    const t = setTimeout(() => setOculta(null), 5000);
    return () => clearTimeout(t);
  }, [oculta]);

  if (!pasos.length) {
    return <Estado titulo="Lo tienes todo al día" texto="No hay nada pendiente ahora mismo. Vuelve mañana o practica el examen." img="img/medalla.webp" accion={{ texto: `Volver a ${a.nombre}`, href: `#/${a.id}` }} />;
  }

  if (fin) return <Resumen a={a} c={c} inicio={inicio.current} falladas={falladas.current} cuenta={cuenta} onOtra={onOtra} />;

  const pct = ((i + (res ? 1 : 0)) / pasos.length) * 100;
  const puedeRendirse = !res && !SIN_RENDIRSE.has(p.ej.tipo);
  const puedeOcultar = !GRUPALES.has(p.ej.tipo);
  const bien = res?.every(x => x.nota !== 'mal');

  return (
    <div className="quiz aprender" data-mode="estudio">
      <header className="qbar">
        <div className="wrap qbar-in">
          <button className="btn-circle glass" onClick={() => volver(a.id)} aria-label="Salir. Lo hecho queda guardado"><X size={20} aria-hidden="true" /></button>
          <div className="qbar-mid">
            <span className="qbar-n">{p.repaso ? <span className="ap-repaso"><RotateCcw size={14} aria-hidden="true" />Otra vez</span> : md.nombre}</span>
          </div>
          <div className="qbar-right"><span className="qbar-n num"><b>{i + 1}</b>/{pasos.length}</span></div>
        </div>
        <div className="wrap"><div className="qprog" aria-hidden="true"><m.i initial={false} animate={{ width: `${pct}%` }} transition={{ duration: 0.25 }} /></div></div>
      </header>

      <div className="wrap quiz-body">
        <AnimatePresence mode="wait" initial={false}>
          <m.div key={p.id} className="qwrap ej" initial={{ opacity: 0, x: 14 }} animate={{ opacity: 1, x: 0, transition: { duration: 0.16 } }} exit={{ opacity: 0, transition: { duration: 0.07 } }}>
            <Ejercicio p={p} rendido={rendido} onFin={terminar} />
            {res && !bien && <Retro p={p} />}
            {puedeOcultar && !res && (
              <button className="btn btn-plain is-muted blank" onClick={ocultar}><EyeOff size={16} aria-hidden="true" />No me interesa</button>
            )}
          </m.div>
        </AnimatePresence>
      </div>

      {((res && !bien) || puedeRendirse) && (
        <div className="dock">
          <div className="wrap dock-in">
            {res
              ? <button ref={sigRef} className="btn btn-fill btn-lg grow" onClick={avanzar}>{i + 1 >= pasos.length ? 'Terminar' : 'Siguiente'}<ChevronRight size={20} aria-hidden="true" /></button>
              : <button className="btn btn-gray btn-lg grow" onClick={() => setRendido(true)}><CircleHelp size={18} aria-hidden="true" />No lo sé</button>}
          </div>
        </div>
      )}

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

const isoHoy = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

function Ejercicio({ p, rendido, onFin }: { p: Paso; rendido: boolean; onFin: (r: Resultado[], avanzar?: boolean) => void }) {
  const ej = p.ej;
  const comun = { rendido, onFin };
  switch (ej.tipo) {
    case 'conoce': return <Conoce ej={ej} {...comun} />;
    case 'quees': return <QueEs ej={ej} {...comun} />;
    case 'cual': return <Cual ej={ej} {...comun} />;
    case 'zoom': return <Zoom ej={ej} {...comun} />;
    case 'senala': return <Senala ej={ej} {...comun} />;
    case 'mapa': return <Lamina ej={ej} {...comun} />;
    case 'intruso': return <Intruso ej={ej} {...comun} />;
    case 'gemelos': return <Gemelos ej={ej} {...comun} />;
    case 'antes': return <Antes ej={ej} {...comun} />;
    case 'parejas': return <Parejas ej={ej} {...comun} />;
    case 'memory': return <Memory ej={ej} {...comun} />;
    case 'clasificar': return <Clasificar ej={ej} {...comun} />;
    case 'linea': return <Linea ej={ej} {...comun} />;
    case 'ordenar': return <Secuencia ej={ej} {...comun} />;
    case 'vf': return <VerdaderoFalso ej={ej} {...comun} />;
    case 'hueco': return <Hueco ej={ej} {...comun} />;
    case 'tarjeta': return <Tarjeta ej={ej} {...comun} />;
    case 'caza': return <Caza ej={ej} {...comun} />;
    case 'asocia': return <Asocia ej={ej} {...comun} />;
    case 'letras': return <Letras ej={ej} {...comun} />;
    case 'relampago': return <Relampago ej={ej} {...comun} />;
  }
}

/** Solo tras fallar: lo mínimo para corregir, sin repetir la pregunta. */
function Retro({ p }: { p: Paso }) {
  const ej = p.ej;
  let cuerpo: React.ReactNode = null;
  if (ej.tipo === 'gemelos') cuerpo = (
    <ul className="list glass contraste">
      {ej.contraste.map(x => (
        <li key={x.f.id}>
          <div className="row">
            <Foto src={x.f.fotos[0]} alt="" className="contraste-foto" />
            <span className="row-t"><b>{x.f.nombre}</b><span className="kw">{x.claves.slice(0, 2).map(k => <span key={k} className="kw-i">{k}</span>)}</span></span>
          </div>
        </li>
      ))}
    </ul>
  );
  else if (ej.tipo === 'vf' && !ej.verdad) {
    const corta = sinMarcas(ej.h.texto).split(/\s+/).length <= 11;
    cuerpo = corta ? <p className="fb-tx"><Negrita texto={ej.h.texto} /></p> : <><p className="fb-tx">Lo correcto:</p><Claves texto={ej.h.texto} /></>;
  }
  else if (ej.tipo === 'quees' || ej.tipo === 'zoom' || ej.tipo === 'senala' || ej.tipo === 'mapa' || ej.tipo === 'cual') cuerpo = <><p className="fb-tx">Es <b>{ej.f.nombre}</b></p><Claves texto={ej.f.clave} /></>;
  else if (ej.tipo === 'intruso') cuerpo = <p className="fb-tx">El intruso: <b>{ej.f.nombre}</b></p>;
  return (
    <m.section className="fb" data-mode="repaso" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.15 }} aria-label="Corrección">
      <p className="fb-st"><RotateCcw size={18} aria-hidden="true" />Volverá a salir</p>
      {cuerpo}
    </m.section>
  );
}

function cuando(ms: number) {
  const dias = Math.round((ms - Date.now()) / 864e5);
  if (dias <= 0) return 'hoy, un poco más tarde';
  if (dias === 1) return 'mañana';
  return `en ${dias} días`;
}

function Resumen({ a, c, inicio, falladas, cuenta, onOtra }: { a: Asignatura; c: Contenido; inicio: { dominadas: Set<string>; pct: number }; falladas: Set<string>; cuenta: { ok: number; total: number }; onOtra: () => void }) {
  const mem = store.get().memoria[a.id] || {};
  const ahora = dominio(a.id, c).pct;
  const nuevas = c.fichas.filter(f => !inicio.dominadas.has(f.id) && !falladas.has('f:' + f.id) && dominada(mem['f:' + f.id]));
  const ex = a.examenes[0];
  const proximo = clavesDe(c).map(k => mem[k]?.due).filter((d): d is number => !!d && d > Date.now()).sort((x, y) => x - y)[0];
  const repasar = [...falladas].slice(0, 6).map(k => {
    const id = k.slice(2);
    if (k.startsWith('f:')) return c.fichas.find(f => f.id === id)?.nombre;
    if (k.startsWith('h:')) return (c.hechos.find(h => h.id === id)?.texto.match(/\*\*([^*]+)\*\*/)?.[1]) ?? sinMarcas(c.hechos.find(h => h.id === id)?.texto ?? '').split(' ').slice(0, 4).join(' ');
    return c.secuencias.find(s => s.id === id)?.titulo;
  }).filter(Boolean) as string[];
  const subio = Math.round(ahora * 100) - Math.round(inicio.pct * 100);
  return (
    <div className="wrap resumen">
      <div className="resumen-top">
        <h1 className="lt" tabIndex={-1}>Repaso hecho</h1>
        <p className="lt-sub">{cuenta.total ? `${cuenta.ok} de ${cuenta.total} bien` : 'Obras nuevas vistas'}</p>
      </div>

      <section className="resumen-dom glass" aria-label="Cuánto llevas del examen">
        <div className="dom" style={{ '--tono': a.tono } as React.CSSProperties}>
          <span className="dom-t"><b>{ex ? ex.titulo : a.nombre}</b> dominado</span>
          <span className="dom-n num">{Math.round(ahora * 100)} %{subio > 0 && <em className="dom-sube"> +{subio}</em>}</span>
          <span className="dom-bar dom-doble">
            <m.i className="dom-nuevo" initial={{ width: `${inicio.pct * 100}%` }} animate={{ width: `${ahora * 100}%` }} transition={{ delay: 0.2, duration: 0.6 }} />
            <i style={{ width: `${inicio.pct * 100}%` }} />
          </span>
        </div>
      </section>

      {nuevas.length > 0 && (
        <section className="resumen-bloque">
          <h2>Ya te sabes</h2>
          <ul className="resumen-obras">
            {nuevas.map(f => <li key={f.id}><Foto src={f.fotos[0]} alt="" /><span>{f.nombre}</span></li>)}
          </ul>
        </section>
      )}

      {repasar.length > 0 && (
        <section className="resumen-bloque">
          <h2>Para repasar</h2>
          <ul className="kw">{repasar.map(t => <li key={t}>{t}</li>)}</ul>
        </section>
      )}

      {proximo && <p className="resumen-prox"><CalendarClock size={16} aria-hidden="true" />Próximo repaso: {cuando(proximo)}</p>}

      <div className="resumen-acts">
        <button className="btn btn-fill btn-lg btn-block" onClick={onOtra}><RotateCcw size={18} aria-hidden="true" />Otra ronda</button>
        <a className="btn btn-gray btn-lg btn-block" href={`#/museo/${a.id}`}><Landmark size={18} aria-hidden="true" />Mi museo</a>
        <button className="btn btn-plain is-muted" onClick={() => volver(a.id)}>Volver a {a.nombre}</button>
      </div>
    </div>
  );
}
