import { motion } from 'motion/react';
import { CalendarDays, ChevronRight, Play, RotateCcw, Trash2 } from 'lucide-react';
import type { Asignatura, Catalogo, Examen } from '../lib/types';
import { proximoExamen } from '../lib/data';
import { useStore, store } from '../lib/store';
import { MODOS } from '../lib/quiz';
import { empezar, sesionDe } from '../lib/acciones';
import { diasHasta, listaTemas, plural, relativo } from '../lib/format';
import { confirmar } from '../components/Dialog';
import { href } from '../lib/router';

let yaAnimado = false;

export default function Home({ catalogo }: { catalogo: Catalogo }) {
  const sesion = useStore(e => e.sesion);
  const falladas = useStore(e => e.falladas);
  const prox = proximoExamen(catalogo);
  const reales = catalogo.asignaturas.filter(a => !a.proximamente);
  const pronto = catalogo.asignaturas.filter(a => a.proximamente);
  const fallos = reales.map(a => ({ a, n: Object.keys(falladas[a.id] || {}).length })).filter(x => x.n > 0).sort((x, y) => y.n - x.n)[0];
  const animar = !yaAnimado;
  yaAnimado = true;
  const entrar = (i: number) => (animar ? { initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, transition: { delay: 0.04 + i * 0.06, type: 'spring' as const, stiffness: 260, damping: 28 } } : {});
  const hayHoy = !!(prox || sesion || fallos);

  return (
    <div className="wrap home">
      <header className="ph">
        <h1 className="lt">Inicio</h1>
      </header>

      <section aria-labelledby="as-t">
        <div className="sec-h"><h2 id="as-t">Asignaturas</h2></div>
        <ul className="subjs">
          {reales.map((a, i) => (
            <motion.li key={a.id} {...entrar(i)}>
              <a className="subj glass" href={href(a.id)} style={{ '--tono': a.tono } as React.CSSProperties}>
                <span className="subj-art" aria-hidden="true"><img src={a.logo} alt="" width="64" height="64" /></span>
                <span className="subj-t">
                  <b>{a.nombre}</b>
                  <span>{plural(a.temas.filter(t => !t.proximamente).length, 'tema', 'temas')}{a.examenes.length ? `, ${plural(a.examenes.length, 'examen', 'exámenes')}` : ''}</span>
                </span>
                <ChevronRight size={20} className="row-chev" aria-hidden="true" />
              </a>
            </motion.li>
          ))}
        </ul>
        {pronto.length > 0 && (
          <ul className="list glass soon" aria-label="Asignaturas que llegarán pronto">
            {pronto.map(a => (
              <li key={a.id}>
                <div className="row is-off">
                  <img className="soon-logo" src={a.logo} alt="" width="32" height="32" />
                  <span className="row-t"><b>{a.nombre}</b></span>
                  <span className="pill is-gray">Pronto</span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {hayHoy && (
        <section aria-labelledby="hoy-t">
          <div className="sec-h"><h2 id="hoy-t">Para hoy</h2></div>
          <div className="widgets">
            {prox && <motion.div {...entrar(2)}><ExamenWidget a={prox.a} e={prox.e} /></motion.div>}
            {sesion ? (
              <motion.div {...entrar(3)}><ContinuarWidget /></motion.div>
            ) : fallos ? (
              <motion.div {...entrar(3)}><FalladasWidget a={fallos.a} n={fallos.n} /></motion.div>
            ) : null}
          </div>
        </section>
      )}
    </div>
  );
}

function ExamenWidget({ a, e }: { a: Asignatura; e: Examen }) {
  useStore(s => s.sesion);
  const nums = e.temas.map(t => a.temas.find(x => x.id === t)?.numero).filter((n): n is number => !!n);
  const cerca = diasHasta(e.fecha) <= 3;
  const sim = sesionDe(a.id, 'simulacro', e.id);
  return (
    <a className="wdg glass" data-mode="examen" href={href(`simulacro/${a.id}/${e.id}`)}>
      <span className="wdg-h"><span className="tile"><CalendarDays size={15} aria-hidden="true" /></span>{e.titulo}</span>
      <span className="wdg-big" data-mode={cerca ? 'repaso' : undefined}>{relativo(e.fecha)}</span>
      <span className="wdg-sub">{a.nombre}<br />{listaTemas(nums)}</span>
      <span className="wdg-go">{sim ? 'Seguir simulacro' : 'Hacer simulacro'}<ChevronRight size={17} aria-hidden="true" /></span>
    </a>
  );
}

function ContinuarWidget() {
  const s = useStore(e => e.sesion)!;
  const modo = MODOS[s.modo];
  const [antes, despues] = s.contexto.includes(':') ? s.contexto.split(/:\s*/, 2) : [modo.nombre, s.contexto];
  const descartar = async () => {
    const ok = await confirmar({ titulo: '¿Descartar este test?', texto: 'Perderás las respuestas que llevas. Tus notas anteriores no se tocan.', si: 'Descartar', tono: 'peligro', Icono: Trash2 });
    if (ok) store.setSesion(null);
  };
  return (
    <div className="wdg glass" data-mode={modo.tono}>
      <span className="wdg-h"><span className="tile"><Play size={14} fill="currentColor" aria-hidden="true" /></span>A medias</span>
      <span className="wdg-big wdg-big-s">{antes}</span>
      <span className="wdg-sub">{despues}</span>
      <a className="wdg-go wdg-link" href={href('test')}>Continuar<ChevronRight size={17} aria-hidden="true" /></a>
      <button className="btn-circle wdg-del" onClick={descartar} aria-label="Descartar el test a medias"><Trash2 size={17} aria-hidden="true" /></button>
    </div>
  );
}

function FalladasWidget({ a, n }: { a: Asignatura; n: number }) {
  return (
    <button className="wdg glass" data-mode="repaso" onClick={() => empezar(a.id, 'falladas', null)}>
      <span className="wdg-h"><span className="tile"><RotateCcw size={15} aria-hidden="true" /></span>Falladas</span>
      <span className="wdg-big num" data-mode="repaso">{n}</span>
      <span className="wdg-sub">{n === 1 ? 'pregunta por repasar' : 'preguntas por repasar'}</span>
      <span className="wdg-go">Repasar<ChevronRight size={17} aria-hidden="true" /></span>
    </button>
  );
}
