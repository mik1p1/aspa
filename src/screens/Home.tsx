import { motion } from 'motion/react';
import { Lock, Play, Timer, Trash2 } from 'lucide-react';
import type { Asignatura, Catalogo, Examen } from '../lib/types';
import { proximoExamen } from '../lib/data';
import { useStore, store } from '../lib/store';
import { MODOS } from '../lib/quiz';
import { chip, listaTemas, relativo, saludo } from '../lib/format';
import { confirmar } from '../components/Dialog';
import { href } from '../lib/router';

let yaAnimado = false;

export default function Home({ catalogo }: { catalogo: Catalogo }) {
  const sesion = useStore(e => e.sesion);
  const prox = proximoExamen(catalogo);
  const animar = !yaAnimado;
  yaAnimado = true;

  return (
    <div className="wrap home">
      <header className="home-head">
        <p className="hello">{saludo()}</p>
        <h1>¿Qué repasamos hoy?</h1>
      </header>

      <div className="home-grid">
        <section className="home-subjects" aria-labelledby="as-t">
          <h2 className="sec-t" id="as-t">Asignaturas</h2>
          <motion.ul
            className="subj-grid"
            initial={animar ? 'oculto' : false}
            animate="visible"
            variants={{ visible: { transition: { staggerChildren: 0.06, delayChildren: 0.05 } } }}
          >
            {catalogo.asignaturas.map(a => (
              <motion.li key={a.id} variants={{ oculto: { opacity: 0, y: 14 }, visible: { opacity: 1, y: 0 } }}>
                <TarjetaAsignatura a={a} />
              </motion.li>
            ))}
          </motion.ul>
        </section>

        <aside className="home-side" aria-label="Tu siguiente paso">
          {prox && <ProximoExamen {...prox} />}
          {sesion && <UltimaTarea />}
        </aside>
      </div>
    </div>
  );
}

function TarjetaAsignatura({ a }: { a: Asignatura }) {
  const estilo = { '--tono': a.tono } as React.CSSProperties;
  const contenido = (
    <>
      <span className="subj-glow" aria-hidden="true" />
      <img className="subj-logo" src={a.logo} alt="" width="72" height="72" loading="lazy" />
      <span className="subj-foot">
        <span className="subj-name">{a.nombre}</span>
        {a.proximamente && <span className="subj-soon"><Lock size={12} aria-hidden="true" />Próximamente</span>}
      </span>
    </>
  );
  if (a.proximamente) {
    return <div className="subj is-soon" style={estilo} aria-label={`${a.nombre}, próximamente`}>{contenido}</div>;
  }
  return <a className="subj" href={href(a.id)} style={estilo}>{contenido}</a>;
}

function ProximoExamen({ a, e }: { a: Asignatura; e: Examen }) {
  const c = chip(e.fecha);
  const nums = e.temas.map(t => a.temas.find(x => x.id === t)?.numero).filter((n): n is number => !!n);
  return (
    <section className="side-card exam-next" data-mode="examen" aria-labelledby="px-t">
      <div className="side-head">
        <h2 className="side-t" id="px-t">Próximo examen</h2>
        <span className="chip chip-mode">{relativo(e.fecha)}</span>
      </div>
      <div className="exam-next-main">
        <div className="datechip" aria-hidden="true"><b>{c.d}</b><span>{c.m}</span></div>
        <div className="exam-next-txt">
          <h3>{e.titulo}</h3>
          <p>{a.nombre}, {listaTemas(nums).toLowerCase()}</p>
        </div>
      </div>
      <a className="btn btn-exam btn-block" href={href(`simulacro/${a.id}/${e.id}`)}>
        <Timer size={18} aria-hidden="true" />Hacer simulacro
      </a>
    </section>
  );
}

function UltimaTarea() {
  const s = useStore(e => e.sesion)!;
  const tono = MODOS[s.modo].tono;
  const descartar = async () => {
    const ok = await confirmar({ titulo: '¿Descartar esta tarea?', texto: 'Perderás las respuestas de este test. Tus notas anteriores no se tocan.', si: 'Descartar', tono: 'peligro', Icono: Trash2 });
    if (ok) store.setSesion(null);
  };
  return (
    <section className="side-card resume" data-mode={tono} aria-labelledby="ut-t">
      <h2 className="side-t" id="ut-t">Seguir última tarea</h2>
      <p className="resume-what">
        <span className="mode-pill">{MODOS[s.modo].nombre}</span>
        <span className="resume-ctx">{s.contexto}</span>
      </p>
      <div className="resume-btns">
        <a className="btn btn-mode" href={href('test')}><Play size={17} aria-hidden="true" />Seguir</a>
        <button className="btn btn-danger" onClick={descartar}><Trash2 size={17} aria-hidden="true" />Descartar</button>
      </div>
    </section>
  );
}
