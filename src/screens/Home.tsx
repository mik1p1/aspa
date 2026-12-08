import { motion } from 'motion/react';
import { ChevronRight, Play, Trash2 } from 'lucide-react';
import type { Catalogo } from '../lib/types';
import { proximoExamen } from '../lib/data';
import { useStore, store } from '../lib/store';
import { MODOS } from '../lib/quiz';
import { diasHasta, plural } from '../lib/format';
import { confirmar } from '../components/Dialog';
import { ExamenCard } from '../components/Examen';
import { href } from '../lib/router';

let yaAnimado = false;

export default function Home({ catalogo }: { catalogo: Catalogo }) {
  const sesion = useStore(e => e.sesion);
  const prox = proximoExamen(catalogo);
  const reales = catalogo.asignaturas.filter(a => !a.proximamente);
  const pronto = catalogo.asignaturas.filter(a => a.proximamente);
  const urgente = prox ? diasHasta(prox.e.fecha) <= 7 : false;
  const modoTop = sesion && (!prox || !urgente) ? 'continuar-hero' : 'examen-hero';
  const animar = !yaAnimado;
  yaAnimado = true;
  const entrar = (i: number) => (animar ? { initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, transition: { delay: 0.04 + i * 0.06, type: 'spring' as const, stiffness: 260, damping: 28 } } : {});

  return (
    <div className="wrap home">
      <header className="ph">
        <h1 className="lt">Inicio</h1>
      </header>

      <div className={modoTop === 'continuar-hero' && prox ? 'home-top is-dos' : 'home-top'}>
        {modoTop === 'continuar-hero' ? (
          <>
            <motion.div {...entrar(0)}><Continuar /></motion.div>
            {prox && <motion.div {...entrar(1)}><ExamenCard a={prox.a} e={prox.e} hero={false} /></motion.div>}
          </>
        ) : (
          <>
            {prox && <motion.div {...entrar(0)}><ExamenCard a={prox.a} e={prox.e} hero /></motion.div>}
            {sesion && <motion.div {...entrar(1)}><ContinuarFila /></motion.div>}
          </>
        )}
      </div>

      <section aria-labelledby="as-t">
        <div className="sec-h"><h2 id="as-t">Asignaturas</h2></div>
        <ul className="subjs">
          {reales.map((a, i) => (
            <motion.li key={a.id} {...entrar(i + 2)}>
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
                  <img className="soon-logo" src={a.logo} alt="" width="32" height="32" loading="lazy" />
                  <span className="row-t"><b>{a.nombre}</b></span>
                  <span className="pill is-gray">Pronto</span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function Continuar() {
  const s = useStore(e => e.sesion)!;
  const modo = MODOS[s.modo];
  const descartar = async () => {
    const ok = await confirmar({ titulo: '¿Descartar este test?', texto: 'Perderás las respuestas que llevas. Tus notas anteriores no se tocan.', si: 'Descartar', tono: 'peligro', Icono: Trash2 });
    if (ok) store.setSesion(null);
  };
  return (
    <section className="resume glass tint" data-mode={modo.tono} aria-labelledby="rs-t">
      <span className="pill">{modo.nombre}</span>
      <h2 id="rs-t" className="resume-t">{s.contexto}</h2>
      <p className="resume-meta">Lo dejaste en la pregunta {Math.min(s.i + 1, s.items.length)} de {s.items.length}</p>
      <div className="resume-acts">
        <a className="btn btn-fill btn-lg" href={href('test')}><Play size={18} fill="currentColor" aria-hidden="true" />Continuar</a>
        <button className="btn btn-tint btn-lg" data-mode="examen" onClick={descartar}><Trash2 size={18} aria-hidden="true" />Descartar</button>
      </div>
    </section>
  );
}

function ContinuarFila() {
  const s = useStore(e => e.sesion)!;
  const modo = MODOS[s.modo];
  const descartar = async () => {
    const ok = await confirmar({ titulo: '¿Descartar este test?', texto: 'Perderás las respuestas que llevas. Tus notas anteriores no se tocan.', si: 'Descartar', tono: 'peligro', Icono: Trash2 });
    if (ok) store.setSesion(null);
  };
  return (
    <div className="resume-row glass" data-mode={modo.tono}>
      <a className="row" href={href('test')}>
        <span className="tile"><Play size={16} fill="currentColor" aria-hidden="true" /></span>
        <span className="row-t"><b>Seguir con {s.contexto}</b><span>{modo.nombre}, pregunta {Math.min(s.i + 1, s.items.length)} de {s.items.length}</span></span>
      </a>
      <button className="btn-circle resume-del" data-mode="examen" onClick={descartar} aria-label="Descartar el test a medias"><Trash2 size={18} aria-hidden="true" /></button>
    </div>
  );
}
