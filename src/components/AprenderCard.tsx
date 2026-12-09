import { useMemo } from 'react';
import { m } from 'motion/react';
import { CheckCheck, ChevronRight, GalleryVerticalEnd, Landmark, Link2, ListOrdered, Play, Puzzle, ScanEye, Shuffle, TextCursorInput, type LucideIcon } from 'lucide-react';
import type { Asignatura } from '../lib/types';
import { useStore } from '../lib/store';
import { useContenido } from '../lib/aprender/contenido';
import { clavesDe, dominio, pendientes } from '../lib/aprender/memoria';
import { Generador } from '../lib/aprender/sesion';
import { MODOS, type ModoId } from '../lib/aprender/modos';
import { href } from '../lib/router';
import { plural } from '../lib/format';

const ICONOS: Record<ModoId, LucideIcon> = {
  combinado: Shuffle,
  obras: ScanEye,
  asocia: Link2,
  tarjetas: GalleryVerticalEnd,
  vf: CheckCheck,
  completa: TextCursorInput,
  ordena: ListOrdered,
  juegos: Puzzle
};

const COLORES: Record<ModoId, string> = {
  combinado: '#F09A54',
  obras: '#5B9CF0',
  asocia: '#3FB8C9',
  tarjetas: '#D172E0',
  vf: '#4CC38A',
  completa: '#E8A24A',
  ordena: '#F0716A',
  juegos: '#8B7CF6'
};

const SIN_OCULTAS: string[] = [];
const listaY = (l: string[]) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} y ${l[l.length - 1]}`);

export function AprenderCard({ a }: { a: Asignatura }) {
  const { contenido: c } = useContenido(a);
  useStore(e => e.memoria);
  const ocultas = useStore(e => e.ocultas[a.id] ?? SIN_OCULTAS);
  const temas = a.temas.filter(t => !t.proximamente && t.archivo);
  const ex = a.examenes[0];
  const total = c ? dominio(a.id, c) : null;
  const hoy = c ? pendientes(a.id, c) : 0;
  const nuevas = total ? total.total - total.vistas : 0;
  const obras = c ? dominio(a.id, { ...c, hechos: [], secuencias: [] }) : null;

  const cuantas = useMemo(() => {
    if (!c) return null;
    const r = {} as Record<ModoId, number>;
    for (const md of MODOS) {
      const g = new Generador(c, a.id, undefined, md);
      r[md.id] = md.obras
        ? c.fichas.filter(f => f.fotos.length && !ocultas.includes('f:' + f.id)).length
        : clavesDe(c).filter(k => !ocultas.includes(k) && g.sirve(k)).length;
    }
    return r;
  }, [c, a.id, ocultas]);

  let sub = 'Cargando…';
  if (total) {
    if (hoy > 0) sub = `${plural(hoy, 'cosa', 'cosas')} por repasar hoy`;
    else if (nuevas > 0) sub = `${plural(nuevas, 'cosa nueva', 'cosas nuevas')} por aprender`;
    else sub = 'Todo al día. Puedes repasar igualmente.';
  }

  const nums = listaY(temas.map(t => String(t.numero)));
  const alcance = ex
    ? `Todo lo que puede caer en el ${ex.titulo} (${temas.length === 1 ? 'tema' : 'temas'} ${nums})`
    : `${temas.length === 1 ? 'Tema' : 'Temas'} ${nums}`;

  return (
    <section className="formas" aria-labelledby="fa-t">
      <div className="formas-h">
        <h2 id="fa-t">Formas de aprendizaje</h2>
        <p>{alcance}</p>
      </div>

      <div className="ap glass" style={{ '--c': COLORES.combinado, '--tono': a.tono } as React.CSSProperties}>
        <div className="ap-cab">
          <span className="tile tile-lg metodo-ico"><Shuffle size={24} aria-hidden="true" /></span>
          <div className="ap-tt">
            <span className="ap-rec">Recomendado</span>
            <h3>Combinado</h3>
            <p>{sub}</p>
          </div>
        </div>
        <a className="btn btn-fill btn-lg btn-block" href={href(`aprender/${a.id}/combinado`)}><Play size={18} fill="currentColor" aria-hidden="true" />Empezar · 5 min</a>
        {c && (
          <ul className="ap-temas">
            {temas.map(t => {
              const d = dominio(a.id, c, t.id);
              return (
                <li key={t.id}>
                  <a className="dom dom-link" href={href(`aprender/${a.id}/combinado/${t.id}`)} aria-label={`Practicar solo el tema ${t.numero}, ${t.titulo}. Dominas el ${Math.round(d.pct * 100)} por ciento`}>
                    <span className="dom-t"><b>Tema {t.numero}</b> {t.titulo}</span>
                    <span className="dom-bar"><m.i initial={false} animate={{ width: `${d.pct * 100}%` }} /></span>
                    <span className="dom-n num">{Math.round(d.pct * 100)} %</span>
                    <ChevronRight size={18} className="row-chev" aria-hidden="true" />
                  </a>
                </li>
              );
            })}
          </ul>
        )}
        <a className="row ap-museo" href={href(`museo/${a.id}`)}>
          <span className="tile is-soft" data-mode="repaso"><Landmark size={18} aria-hidden="true" /></span>
          <span className="row-t"><b>Mi museo</b><span>{obras ? `${obras.hechas} de ${obras.total} obras dominadas` : 'Cargando…'}</span></span>
          <ChevronRight size={20} className="row-chev" aria-hidden="true" />
        </a>
      </div>

      <p className="formas-sub">O estudia con un solo método</p>
      <ul className="metodos">
        {MODOS.filter(md => md.id !== 'combinado').map((md, k) => {
          const I = ICONOS[md.id];
          const n = cuantas?.[md.id] ?? null;
          const vacio = n === 0;
          return (
            <m.li key={md.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: k * 0.04 }}>
              <a className={'metodo glass' + (vacio ? ' is-off' : '')} href={vacio ? undefined : href(`aprender/${a.id}/${md.id}`)} aria-disabled={vacio || undefined} style={{ '--c': COLORES[md.id] } as React.CSSProperties}>
                <span className="tile metodo-ico"><I size={20} aria-hidden="true" /></span>
                <b>{md.nombre}</b>
                <span className="metodo-d">{md.desc}</span>
                <span className="metodo-n">{n == null ? '…' : vacio ? 'Nada aún' : md.obras ? plural(n, 'obra', 'obras') : plural(n, 'pregunta', 'preguntas')}</span>
              </a>
            </m.li>
          );
        })}
      </ul>
    </section>
  );
}
