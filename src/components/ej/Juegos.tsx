import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, m, useMotionValue, useTransform, animate } from 'motion/react';
import { ArrowLeft, ArrowRight, ArrowUpDown, Check, Hourglass, ListOrdered, Puzzle, Shuffle, Undo2, X } from 'lucide-react';
import type { Ejercicio, Ficha, Nota } from '../../lib/aprender/tipos';
import { barajar } from '../../lib/aprender/sesion';
import { fc, Foto, type PropsEj, type Resultado } from './comun';

type E<T extends Ejercicio['tipo']> = Extract<Ejercicio, { tipo: T }>;

const anio = (n: number) => (n < 0 ? `${Math.abs(n).toLocaleString('es-ES')} a. C.` : `${n} d. C.`);

interface Pieza { id: string; texto: string; foto?: string; detalle?: string }

function Ordenar({ titulo, piezas, desde, hasta, icono, onCorregir }: { titulo: string; piezas: Pieza[]; desde: string; hasta: string; icono: React.ReactNode; onCorregir: (bien: boolean[]) => void }) {
  const mezcla = useMemo(() => {
    let b = barajar(piezas);
    while (piezas.length > 1 && b.every((p, i) => p.id === piezas[i].id)) b = barajar(piezas);
    return b;
  }, [piezas]);
  const [puestas, setPuestas] = useState<string[]>([]);
  const [bien, setBien] = useState<boolean[] | null>(null);

  useEffect(() => {
    if (puestas.length === piezas.length && !bien) {
      const r = puestas.map((id, i) => id === piezas[i].id);
      const t = setTimeout(() => { setBien(r); onCorregir(r); }, 250);
      return () => clearTimeout(t);
    }
  }, [puestas]);

  const pieza = (id: string) => piezas.find(p => p.id === id)!;
  return (
    <>
      <span className="pill is-gray ej-tipo">{icono}Ordena</span>
      <h1 className="q" tabIndex={-1}>{titulo}</h1>
      <p className="ord-eje" aria-hidden="true"><span>{desde}</span><ArrowRight size={16} /><span>{hasta}</span></p>
      <ol className="ord-huecos">
        {piezas.map((_, i) => {
          // Al corregir, cada hueco enseña la pieza correcta: verde si ya estaba bien, naranja si se ha movido.
          const id = bien ? piezas[i].id : puestas[i];
          const p = id ? pieza(id) : null;
          const cls = 'ord-hueco' + (p ? ' is-lleno' : '') + (bien ? (bien[i] ? ' is-ok' : ' is-fix') : '');
          return (
            <li key={i} className={cls}>
              <span className="ord-n num">{i + 1}</span>
              {p ? (
                <button className="ord-pieza" onClick={() => !bien && setPuestas(puestas.filter(x => x !== id))} disabled={!!bien} aria-label={bien ? p.texto : `${p.texto}, quitar`}>
                  {p.foto && <Foto src={p.foto} alt="" className="ord-mini" />}
                  <span className="ord-t">{p.texto}{bien && p.detalle && <em>{p.detalle}</em>}</span>
                  {bien ? (bien[i] ? <Check size={18} aria-hidden="true" /> : <ArrowUpDown size={18} aria-label="Estaba en otro sitio" />) : <Undo2 size={16} className="ord-quitar" aria-hidden="true" />}
                </button>
              ) : <span className="ord-vacio">{i === 0 ? desde : i === piezas.length - 1 ? hasta : ' '}</span>}
            </li>
          );
        })}
      </ol>
      {!bien && (
        <ul className="ord-banco" aria-label="Piezas para colocar">
          {mezcla.filter(p => !puestas.includes(p.id)).map(p => (
            <li key={p.id}>
              <m.button layout className="ord-chip glass" onClick={() => setPuestas([...puestas, p.id])} whileTap={{ scale: 0.95 }}>
                {p.foto && <Foto src={p.foto} alt="" className="ord-mini" />}
                <span>{p.texto}</span>
              </m.button>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export function Linea({ ej, onFin }: PropsEj<E<'linea'>>) {
  const piezas = useMemo(() => [...ej.fs].sort((a, b) => a.anio! - b.anio!).map(f => ({ id: f.id, texto: f.nombre, foto: f.fotos[0], detalle: anio(f.anio!) })), [ej]);
  return (
    <Ordenar titulo="Ordénalos en el tiempo" piezas={piezas} desde="Más antiguo" hasta="Más reciente" icono={<Hourglass size={13} aria-hidden="true" />}
      onCorregir={r => onFin(piezas.map((p, i) => ({ clave: 'f:' + p.id, nota: r[i] ? 'bien' : 'mal' })))} />
  );
}

export function Secuencia({ ej, onFin }: PropsEj<E<'ordenar'>>) {
  const piezas = useMemo(() => ej.pasos.map((t, i) => ({ id: String(i), texto: t })), [ej]);
  return (
    <Ordenar titulo={ej.s.titulo} piezas={piezas} desde="Primero" hasta="Último" icono={<ListOrdered size={13} aria-hidden="true" />}
      onCorregir={r => {
        const fallos = r.filter(b => !b).length;
        onFin([{ clave: 's:' + ej.s.id, nota: fallos === 0 ? 'bien' : fallos <= 1 ? 'regular' : 'mal' }]);
      }} />
  );
}

export function Parejas({ ej, onFin }: PropsEj<E<'parejas'>>) {
  const izq = useMemo(() => barajar(ej.fs), [ej]);
  const der = useMemo(() => barajar(ej.fs), [ej]);
  const [activa, setActiva] = useState<{ lado: 'i' | 'd'; id: string } | null>(null);
  const [hechas, setHechas] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [fallos, setFallos] = useState<Set<string>>(new Set());

  const tocar = (lado: 'i' | 'd', id: string) => {
    if (hechas.includes(id)) return;
    if (!activa || activa.lado === lado) {
      setActiva({ lado, id });
      return;
    }
    if (activa.id === id) {
      const h = [...hechas, id];
      setHechas(h);
      setActiva(null);
      if (h.length === ej.fs.length) setTimeout(() => onFin(ej.fs.map(f => ({ clave: fc(f), nota: fallos.has(f.id) ? 'regular' : 'bien' }))), 200);
    } else {
      setFallos(new Set([...fallos, activa.id, id]));
      setError(lado + id);
      setActiva(null);
      setTimeout(() => setError(null), 500);
    }
  };

  const boton = (lado: 'i' | 'd', f: Ficha) => {
    const hecha = hechas.includes(f.id);
    const cls = 'par glass' + (hecha ? ' is-ok' : '') + (activa?.lado === lado && activa.id === f.id ? ' is-act' : '');
    return (
      <m.button key={f.id} className={cls} onClick={() => tocar(lado, f.id)} disabled={hecha} animate={error === lado + f.id ? { x: [0, -8, 7, -5, 0] } : { x: 0 }} transition={{ duration: 0.35 }}>
        {lado === 'i' ? <><Foto src={f.fotos[0]} alt="" className="par-mini" /><b>{f.nombre}</b></> : <span>{f.donde}</span>}
      </m.button>
    );
  };

  return (
    <>
      <span className="pill is-gray ej-tipo"><Puzzle size={13} aria-hidden="true" />Une las parejas</span>
      <h1 className="q" tabIndex={-1}>¿Dónde está cada una?</h1>
      <p className="ej-ayuda">Toca una obra y luego su lugar.</p>
      <div className="parejas">
        <div className="parejas-col">{izq.map(f => boton('i', f))}</div>
        <div className="parejas-col">{der.map(f => boton('d', f))}</div>
      </div>
    </>
  );
}

interface Carta { k: string; f: Ficha; foto: boolean }

export function Memory({ ej, onFin }: PropsEj<E<'memory'>>) {
  const cartas = useMemo<Carta[]>(() => barajar(ej.fs.flatMap(f => [{ k: f.id + 'a', f, foto: true }, { k: f.id + 'b', f, foto: false }])), [ej]);
  const [abiertas, setAbiertas] = useState<string[]>([]);
  const [hechas, setHechas] = useState<string[]>([]);
  const [intentos, setIntentos] = useState<Record<string, number>>({});

  const tocar = (c: Carta) => {
    if (abiertas.length === 2 || abiertas.includes(c.k) || hechas.includes(c.f.id)) return;
    const ab = [...abiertas, c.k];
    setAbiertas(ab);
    if (ab.length === 2) {
      const [a, b] = ab.map(k => cartas.find(x => x.k === k)!);
      if (a.f.id === b.f.id) {
        const h = [...hechas, a.f.id];
        setTimeout(() => { setHechas(h); setAbiertas([]); }, 350);
        if (h.length === ej.fs.length) setTimeout(() => onFin(ej.fs.map(f => ({ clave: fc(f), nota: (intentos[f.id] || 0) >= 2 ? 'regular' : 'bien' }))), 250);
      } else {
        setIntentos(x => ({ ...x, [a.f.id]: (x[a.f.id] || 0) + 1, [b.f.id]: (x[b.f.id] || 0) + 1 }));
        setTimeout(() => setAbiertas([]), 950);
      }
    }
  };

  return (
    <>
      <span className="pill is-gray ej-tipo"><Shuffle size={13} aria-hidden="true" />Memory</span>
      <h1 className="q" tabIndex={-1}>Encuentra cada foto con su nombre</h1>
      <ul className="memory">
        {cartas.map(c => {
          const vista = abiertas.includes(c.k) || hechas.includes(c.f.id);
          return (
            <li key={c.k}>
              <m.button className={'mem' + (hechas.includes(c.f.id) ? ' is-ok' : '')} onClick={() => tocar(c)} animate={{ rotateY: vista ? 180 : 0 }} transition={{ type: 'spring', stiffness: 300, damping: 24 }} aria-label={vista ? (c.foto ? `Foto de ${c.f.nombre}` : c.f.nombre) : 'Carta boca abajo'}>
                <span className="mem-cara mem-atras" aria-hidden="true"><Puzzle size={22} /></span>
                <span className="mem-cara mem-frente">{c.foto ? <Foto src={c.f.fotos[0]} alt="" /> : <b>{c.f.nombre}</b>}</span>
              </m.button>
            </li>
          );
        })}
      </ul>
    </>
  );
}

export function Clasificar({ ej, onFin }: PropsEj<E<'clasificar'>>) {
  const [i, setI] = useState(0);
  const [notas, setNotas] = useState<Resultado[]>([]);
  const [flash, setFlash] = useState<{ ok: boolean; caja: number } | null>(null);
  const x = useMotionValue(0);
  const giro = useTransform(x, [-150, 150], [-8, 8]);
  const it = ej.items[i];

  const elegir = (caja: number) => {
    if (!it || flash) return;
    const ok = caja === it.caja;
    const n: Nota = ok ? 'bien' : 'mal';
    const r = [...notas, { clave: fc(it.f), nota: n }];
    setNotas(r);
    setFlash({ ok, caja });
    animate(x, caja === 0 ? -400 : 400, { duration: 0.24, delay: ok ? 0.04 : 0.9 });
    setTimeout(() => {
      setFlash(null);
      x.set(0);
      if (i + 1 >= ej.items.length) onFin(r);
      else setI(i + 1);
    }, ok ? 280 : 1300);
  };

  return (
    <>
      <span className="pill is-gray ej-tipo"><ArrowLeft size={13} aria-hidden="true" /><ArrowRight size={13} aria-hidden="true" />Clasifica</span>
      <h1 className="q" tabIndex={-1}>{ej.c.pregunta}</h1>
      <p className="ej-ayuda">Arrastra la foto hacia su lado o toca la caja. <span className="num">{Math.min(i + 1, ej.items.length)} de {ej.items.length}</span></p>
      <div className={"clas-zona" + (it ? "" : " is-fin")}>
        <AnimatePresence mode="popLayout">
          {it && (
            <m.div key={i} className="clas-carta" style={{ x, rotate: giro }} drag={flash ? false : 'x'} dragConstraints={{ left: 0, right: 0 }} dragElastic={0.8}
              onDragEnd={(_, d) => { if (d.offset.x < -80) elegir(0); else if (d.offset.x > 80) elegir(1); }}
              initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ opacity: 0 }}>
              <Foto src={it.foto} alt="Foto para clasificar" className={'clas-foto' + (flash ? (flash.ok ? ' is-ok' : ' is-ko') : '')} />
              {flash && <span className={'clas-nombre' + (flash.ok ? ' is-ok' : ' is-ko')}>{flash.ok ? <Check size={16} aria-hidden="true" /> : <X size={16} aria-hidden="true" />}{it.f.nombre}{!flash.ok && ` · ${ej.c.cajas[it.caja].nombre}`}</span>}
            </m.div>
          )}
        </AnimatePresence>
      </div>
      <div className="clas-cajas">
        {ej.c.cajas.map((c, k) => (
          <button key={k} className={'clas-caja glass' + (flash && flash.caja === k ? (flash.ok ? ' is-ok' : ' is-ko') : '') + (flash && !flash.ok && it?.caja === k ? ' is-sol' : '')} onClick={() => elegir(k)} disabled={!!flash}>
            {k === 0 ? <ArrowLeft size={18} aria-hidden="true" /> : null}
            <span>{c.nombre}</span>
            {k === 1 ? <ArrowRight size={18} aria-hidden="true" /> : null}
          </button>
        ))}
      </div>
    </>
  );
}
