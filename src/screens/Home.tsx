import { motion } from 'motion/react';
import { CalendarDays, CalendarRange, ChevronRight, Play, RotateCcw, Trash2 } from 'lucide-react';
import type { Asignatura, Catalogo, Examen } from '../lib/types';
import { asignatura, proximasFechas, proximoExamen } from '../lib/data';
import { useStore, store } from '../lib/store';
import { MODOS } from '../lib/quiz';
import { empezar, sesionDe } from '../lib/acciones';
import { diaMes, diaSemana, diasHasta, isoDe, plural, relativo } from '../lib/format';
import { confirmar } from '../components/Dialog';
import { InstalarBanner } from '../components/Instalar';
import { href } from '../lib/router';

let yaAnimado = false;
const LETRAS_DIA = ['D', 'L', 'M', 'X', 'J', 'V', 'S'];

export default function Home({ catalogo }: { catalogo: Catalogo }) {
  const sesion = useStore(e => e.sesion);
  const falladas = useStore(e => e.falladas);
  const prox = proximoExamen(catalogo);
  const fechas = proximasFechas(catalogo);
  const reales = catalogo.asignaturas.filter(a => !a.proximamente);
  const fallos = reales.map(a => ({ a, n: Object.keys(falladas[a.id] || {}).length })).filter(x => x.n > 0).sort((x, y) => y.n - x.n)[0];
  const animar = !yaAnimado;
  yaAnimado = true;
  const entrar = (i: number) => (animar ? { initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, transition: { delay: 0.04 + i * 0.05, type: 'spring' as const, stiffness: 260, damping: 28 } } : {});

  return (
    <div className="wrap home">
      <header className="ph">
        <h1 className="lt">Inicio</h1>
      </header>

      <section aria-labelledby="as-t">
        <div className="sec-h"><h2 id="as-t">Asignaturas</h2></div>
        <ul className="asigs">
          {catalogo.asignaturas.map((a, i) => (
            <motion.li key={a.id} {...entrar(i)}>
              {a.proximamente ? (
                <div className="asig glass is-soon" aria-label={`${a.nombre}, llegará pronto`}>
                  <img className="asig-logo" src={a.logo} alt="" width="56" height="56" />
                  <span className="pill is-gray asig-pronto">Pronto</span>
                  <span className="asig-t"><b>{a.nombre}</b></span>
                </div>
              ) : (
                <a className="asig glass" href={href(a.id)} style={{ '--tono': a.tono } as React.CSSProperties}>
                  <span className="asig-art" aria-hidden="true"><img className="asig-logo" src={a.logo} alt="" width="56" height="56" /></span>
                  <span className="asig-t">
                    <b>{a.nombre}</b>
                    <span>{plural(a.temas.filter(t => !t.proximamente).length, 'tema', 'temas')}</span>
                  </span>
                </a>
              )}
            </motion.li>
          ))}
        </ul>
      </section>

      {(prox || fallos || sesion || fechas.length > 0) && (
        <section aria-labelledby="hoy-t">
          <div className="sec-h"><h2 id="hoy-t">Para hoy</h2></div>
          <div className="widgets">
            {prox && <motion.div {...entrar(5)}><ExamenWidget a={prox.a} e={prox.e} /></motion.div>}
            {fallos && <motion.div {...entrar(6)}><FalladasWidget a={fallos.a} n={fallos.n} /></motion.div>}
            {sesion && <motion.div className="span-2" {...entrar(7)}><ContinuarWidget /></motion.div>}
            <motion.div className="span-2" {...entrar(8)}><FechasWidget fechas={fechas} /></motion.div>
          </div>
        </section>
      )}

      <InstalarBanner />
    </div>
  );
}

function ExamenWidget({ a, e }: { a: Asignatura; e: Examen }) {
  useStore(s => s.sesion);
  const sim = sesionDe(a.id, 'simulacro', e.id);
  return (
    <a className="wdg glass" data-mode="examen" href={href(`simulacro/${a.id}/${e.id}`)}>
      <span className="wdg-h"><span className="tile"><CalendarDays size={15} aria-hidden="true" /></span><span className="wdg-tt">{a.nombre} · {e.titulo}</span></span>
      <span className="wdg-fecha num">{diaMes(e.fecha)}</span>
      <Relativo iso={e.fecha} className="wdg-rel" />
      <span className="wdg-go">{sim ? 'Seguir simulacro' : 'Simulacro'}<ChevronRight size={17} aria-hidden="true" /></span>
    </a>
  );
}

function FalladasWidget({ a, n }: { a: Asignatura; n: number }) {
  return (
    <button className="wdg glass" data-mode="repaso" onClick={() => empezar(a.id, 'falladas', null)}>
      <span className="wdg-h"><span className="tile"><RotateCcw size={15} aria-hidden="true" /></span><span className="wdg-tt">{a.nombre} · Falladas</span></span>
      <span className="wdg-fecha num" data-mode="repaso">{n}</span>
      <span className="wdg-sub">{n === 1 ? 'pregunta por repasar' : 'preguntas por repasar'}</span>
      <span className="wdg-go">Repasar<ChevronRight size={17} aria-hidden="true" /></span>
    </button>
  );
}

function ContinuarWidget() {
  const s = useStore(e => e.sesion)!;
  const modo = MODOS[s.modo];
  const a = asignatura(s.asig);
  const [antes, despues] = s.contexto.includes(':') ? s.contexto.split(/:\s*/, 2) : [modo.nombre, s.contexto];
  const descartar = async () => {
    const ok = await confirmar({ titulo: '¿Descartar este test?', texto: 'Perderás las respuestas que llevas. Tus notas anteriores no se tocan.', si: 'Descartar', tono: 'peligro', Icono: Trash2 });
    if (ok) store.setSesion(null);
  };
  return (
    <div className="wdg wdg-ancho glass" data-mode={modo.tono}>
      <span className="wdg-h"><span className="tile"><Play size={14} fill="currentColor" aria-hidden="true" /></span><span className="wdg-tt">{a ? `${a.nombre} · ` : ''}A medias</span></span>
      <span className="wdg-big">{antes}</span>
      <span className="wdg-sub">{despues}, pregunta {Math.min(s.i + 1, s.items.length)} de {s.items.length}</span>
      <a className="wdg-go wdg-link" href={href('test')}>Continuar<ChevronRight size={17} aria-hidden="true" /></a>
      <button className="btn-circle wdg-del" onClick={descartar} aria-label="Descartar el test a medias"><Trash2 size={17} aria-hidden="true" /></button>
    </div>
  );
}

function FechasWidget({ fechas }: { fechas: ReturnType<typeof proximasFechas> }) {
  const hoy = new Date();
  const dias = Array.from({ length: 7 }, (_, i) => new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() + i));
  const conEvento = new Set(fechas.map(x => x.e.fecha));
  return (
    <section className="wdg wdg-ancho fechas glass" aria-labelledby="fe-t">
      <span className="wdg-h"><span className="tile is-gray"><CalendarRange size={15} aria-hidden="true" /></span><span className="wdg-tt" id="fe-t">Próximas fechas</span></span>
      <ol className="semana" aria-hidden="true">
        {dias.map((d, i) => (
          <li key={i} className={i === 0 ? 'is-hoy' : undefined}>
            <i>{LETRAS_DIA[d.getDay()]}</i>
            <b className="num">{d.getDate()}</b>
            <span className={conEvento.has(isoDe(d)) ? 'semana-dot' : 'semana-dot is-vacio'} />
          </li>
        ))}
      </ol>
      {fechas.length ? (
        <ul className="fechas-l">
          {fechas.slice(0, 3).map(({ a, e }) => (
            <li key={a.id + e.id}>
              <a href={href(a.id)}>
                <span className="fechas-d num">{diaMes(e.fecha)}</span>
                <span className="fechas-t"><b>{a.nombre} · {e.titulo}</b><span>{diaSemana(e.fecha)}</span></span>
                <Relativo iso={e.fecha} />
              </a>
            </li>
          ))}
        </ul>
      ) : (
        <p className="wdg-sub">No hay exámenes ni tareas a la vista.</p>
      )}
    </section>
  );
}

function Relativo({ iso, className = '' }: { iso: string; className?: string }) {
  const cerca = diasHasta(iso) <= 3;
  return <span className={(cerca ? 'pill ' : 'pill is-gray ') + className} data-mode={cerca ? 'repaso' : undefined}>{relativo(iso)}</span>;
}
