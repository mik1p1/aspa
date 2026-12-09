import { useEffect, useRef, useState } from 'react';
import { m } from 'motion/react';
import { CalendarRange, Check, Crosshair, Link2, MapPin, Shapes, Type, X, Zap } from 'lucide-react';
import type { Ejercicio, Nota } from '../../lib/aprender/tipos';
import { LETRAS } from '../../lib/quiz';
import { fc, Foto, useTeclas, type PropsEj } from './comun';

type E<T extends Ejercicio['tipo']> = Extract<Ejercicio, { tipo: T }>;

const porErrores = (e: number, tope = 1): Nota => (e === 0 ? 'bien' : e <= tope ? 'regular' : 'mal');
const tiembla = { x: [0, -8, 7, -5, 3, 0], transition: { duration: 0.36 } };

/* ---------- Caza: toca todas las de un tipo ---------- */
export function Caza({ ej, onFin }: PropsEj<E<'caza'>>) {
  const total = ej.ops.filter(o => o.es).length;
  const [toc, setToc] = useState<number[]>([]);
  const [errores, setErrores] = useState(0);
  const encontradas = toc.filter(i => ej.ops[i].es).length;
  const hecho = encontradas >= total;
  const tocar = (i: number) => {
    if (hecho || toc.includes(i)) return;
    const n = [...toc, i];
    setToc(n);
    if (!ej.ops[i].es) setErrores(e => e + 1);
    else if (n.filter(k => ej.ops[k].es).length >= total) {
      const e = errores;
      onFin(ej.ops.filter(o => o.es).map(o => ({ clave: fc(o.f), nota: porErrores(e) })));
    }
  };
  useTeclas(ej.ops.length, !hecho, tocar);
  return (
    <>
      <span className="pill is-gray ej-tipo"><Crosshair size={13} aria-hidden="true" />Caza</span>
      <h1 className="q" tabIndex={-1}>Toca {total === 3 ? 'las 3' : 'todas'}: <span className="q-obj">{ej.grupo}</span></h1>
      <p className="ej-ayuda" aria-live="polite"><span className="num">{encontradas} de {total}</span></p>
      <ul className="fotos caza">
        {ej.ops.map((o, i) => {
          const t = toc.includes(i);
          const cls = 'fopt' + (t ? (o.es ? ' is-ok' : ' is-ko') : hecho ? (o.es ? '' : ' is-rest') : '');
          return (
            <li key={i}>
              <m.button className={cls} onClick={() => tocar(i)} aria-label={t || hecho ? o.f.nombre : `Foto ${i + 1}`} animate={t && !o.es ? tiembla : undefined} whileTap={hecho ? undefined : { scale: 0.97 }}>
                <Foto src={o.foto} alt="" />
                {t && <span className="fopt-st">{o.es ? <Check size={18} strokeWidth={3} aria-hidden="true" /> : <X size={18} strokeWidth={3} aria-hidden="true" />}</span>}
                {(t || hecho) && <span className="fopt-n">{o.f.nombre}</span>}
              </m.button>
            </li>
          );
        })}
      </ul>
    </>
  );
}

/* ---------- Asocia: obra → época → qué es → dónde ---------- */
const ICONO_CAMPO = { periodo: CalendarRange, que: Shapes, donde: MapPin };
const ETIQUETA_CAMPO = { periodo: 'Época', que: 'Qué es', donde: 'Dónde' };

export function Asocia({ ej, onFin }: PropsEj<E<'asocia'>>) {
  const [paso, setPaso] = useState(0);
  const [sel, setSel] = useState<number | null>(null);
  const [errores, setErrores] = useState(0);
  const [aciertos, setAciertos] = useState<boolean[]>([]);
  const actual = ej.pasos[paso];
  const hecho = paso >= ej.pasos.length;
  const elegir = (i: number) => {
    if (hecho || sel != null) return;
    setSel(i);
    const ok = actual.ops[i] === actual.ok;
    const e = errores + (ok ? 0 : 1);
    setErrores(e);
    setAciertos(l => [...l, ok]);
    if (ok && paso + 1 >= ej.pasos.length) {
      setSel(null);
      setPaso(p => p + 1);
      onFin([{ clave: fc(ej.f), nota: porErrores(e) }]);
      return;
    }
    setTimeout(() => {
      setSel(null);
      setPaso(p => p + 1);
      if (paso + 1 >= ej.pasos.length) onFin([{ clave: fc(ej.f), nota: porErrores(e) }]);
    }, ok ? 380 : 1100);
  };
  useTeclas(actual?.ops.length ?? 0, !hecho && sel == null, elegir);
  return (
    <>
      <span className="pill is-gray ej-tipo"><Link2 size={13} aria-hidden="true" />Asocia</span>
      <div className="asocia-cab">
        <Foto src={ej.f.fotos[0]} alt={ej.f.nombre} className="asocia-foto" />
        <h1 className="q asocia-n" tabIndex={-1}>{ej.f.nombre}</h1>
      </div>
      <ul className="list glass asocia-ficha">
        {ej.pasos.map((p, k) => {
          const I = ICONO_CAMPO[p.campo];
          const lleno = k < paso;
          return (
            <li key={p.campo} className={k === paso ? 'is-act' : lleno && !aciertos[k] ? 'is-fix' : undefined}>
              <div className="row">
                <span className="tile is-gray"><I size={17} aria-hidden="true" /></span>
                <span className="row-t"><span>{ETIQUETA_CAMPO[p.campo]}</span><b>{lleno ? p.ok : k === paso ? '…' : ''}</b></span>
                {lleno && (aciertos[k] ? <Check size={18} className="asocia-ok" aria-label="Acertada" /> : <X size={18} className="asocia-fix" aria-label="Fallada, esta es la correcta" />)}
              </div>
            </li>
          );
        })}
      </ul>
      {!hecho && (
        <>
          <p className="asocia-q">{actual.pregunta}</p>
          <ul className="opts" role="list">
            {actual.ops.map((t, i) => {
              let cls = 'opt glass';
              if (sel != null) cls += t === actual.ok ? ' is-ok' : i === sel ? ' is-ko' : ' is-rest';
              return (
                <li key={paso + '-' + i}>
                  <m.button className={cls} onClick={() => elegir(i)} animate={sel === i && t !== actual.ok ? tiembla : undefined} whileTap={sel == null ? { scale: 0.98 } : undefined}>
                    <span className="opt-k">{LETRAS[i]}</span>
                    <span className="opt-v">{t}</span>
                  </m.button>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </>
  );
}

/* ---------- Letras: escribe la palabra tocando letras ---------- */
export function Letras({ ej, onFin }: PropsEj<E<'letras'>>) {
  const objetivo = [...ej.palabra].filter(ch => ch !== ' ');
  const [usadas, setUsadas] = useState<number[]>([]);
  const [mal, setMal] = useState<number | null>(null);
  const [errores, setErrores] = useState(0);
  const hecho = usadas.length >= objetivo.length;
  const errRef = useRef(0);
  const pulsar = (i: number) => {
    if (hecho || usadas.includes(i)) return;
    if (ej.letras[i] === objetivo[usadas.length]) {
      const n = [...usadas, i];
      setUsadas(n);
      if (n.length >= objetivo.length) onFin([{ clave: fc(ej.f), nota: porErrores(errRef.current, 2) }]);
    } else {
      errRef.current += 1;
      setErrores(errRef.current);
      setMal(i);
      setTimeout(() => setMal(null), 380);
    }
  };
  useEffect(() => {
    if (hecho) return;
    const h = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.key.length !== 1) return;
      const k = e.key.toUpperCase();
      const i = ej.letras.findIndex((ch, j) => ch === k && !usadas.includes(j) && ch === objetivo[usadas.length]);
      const j = i >= 0 ? i : ej.letras.findIndex((ch, j2) => ch === k && !usadas.includes(j2));
      if (j >= 0) { e.preventDefault(); pulsar(j); }
    };
    addEventListener('keydown', h);
    return () => removeEventListener('keydown', h);
  });
  const pista = errores >= 2 && !hecho ? ej.letras.findIndex((ch, j) => ch === objetivo[usadas.length] && !usadas.includes(j)) : -1;
  return (
    <>
      <span className="pill is-gray ej-tipo"><Type size={13} aria-hidden="true" />Letras</span>
      <Foto src={ej.f.fotos[0]} alt="Foto de la obra" className="letras-foto" />
      <h1 className="q" tabIndex={-1}>{ej.pista}</h1>
      <div className={'letras-sol' + (hecho ? ' is-ok' : '')} aria-label={`Llevas ${usadas.length} de ${objetivo.length} letras`}>
        {objetivo.map((ch, k) => <span key={k} className={k < usadas.length ? 'is-on' : k === usadas.length ? 'is-sig' : undefined}>{k < usadas.length ? ch : ''}</span>)}
      </div>
      {!hecho && (
        <div className="letras-banco">
          {ej.letras.map((ch, i) => (
            <m.button key={i} className={'btn glass letra' + (pista === i ? ' is-pista' : '')} disabled={usadas.includes(i)} onClick={() => pulsar(i)} animate={mal === i ? tiembla : undefined} whileTap={{ scale: 0.92 }} aria-label={`Letra ${ch}`}>
              {ch}
            </m.button>
          ))}
        </div>
      )}
    </>
  );
}

/* ---------- Relámpago: 6 fotos, 2 nombres, 5 segundos ---------- */
const SEG = 5;

export function Relampago({ ej, onFin }: PropsEj<E<'relampago'>>) {
  const [r, setR] = useState(0);
  const [sel, setSel] = useState<number | null>(null);
  const notas = useRef<{ clave: string; nota: Nota }[]>([]);
  const ronda = ej.rondas[r];
  const hecho = r >= ej.rondas.length;
  const aciertos = notas.current.filter(n => n.nota === 'bien').length;

  const responder = (i: number) => {
    if (hecho || sel != null) return;
    setSel(i);
    const ok = i >= 0 && ronda.ops[i].id === ronda.f.id;
    notas.current.push({ clave: fc(ronda.f), nota: ok ? 'bien' : 'mal' });
    setTimeout(() => {
      setSel(null);
      setR(x => x + 1);
      if (r + 1 >= ej.rondas.length) onFin(notas.current);
    }, ok ? 260 : 900);
  };
  useTeclas(2, !hecho && sel == null, responder);
  useEffect(() => {
    if (hecho || sel != null) return;
    const t = setTimeout(() => responder(-1), SEG * 1000);
    return () => clearTimeout(t);
  }, [r, sel, hecho]);

  return (
    <>
      <span className="pill is-gray ej-tipo"><Zap size={13} aria-hidden="true" />Relámpago</span>
      <h1 className="q" tabIndex={-1}>{hecho ? `${aciertos} de ${ej.rondas.length}` : '¿Cuál es?'}</h1>
      {!hecho && (
        <>
          <div className="rel-top">
            <span className="num">{r + 1}/{ej.rondas.length}</span>
            <span className="rel-tiempo" aria-hidden="true">
              <m.i key={r} initial={{ scaleX: 1 }} animate={{ scaleX: sel == null ? 0 : undefined }} transition={{ duration: SEG, ease: 'linear' }} />
            </span>
          </div>
          <Foto key={r} src={ronda.foto} alt="Foto de la obra" className="ej-grande rel-foto" />
          <ul className="opts rel-ops" role="list">
            {ronda.ops.map((f, i) => {
              let cls = 'opt glass';
              if (sel != null) cls += f.id === ronda.f.id ? ' is-ok' : i === sel ? ' is-ko' : ' is-rest';
              return (
                <li key={r + '-' + i}>
                  <m.button className={cls} onClick={() => responder(i)} whileTap={sel == null ? { scale: 0.98 } : undefined}>
                    <span className="opt-k">{LETRAS[i]}</span>
                    <span className="opt-v">{f.nombre}</span>
                  </m.button>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </>
  );
}
