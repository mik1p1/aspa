import { Suspense, lazy, useEffect, useRef } from 'react';
import { esModo } from './lib/aprender/modos';
import { AnimatePresence, LazyMotion, MotionConfig, m } from 'motion/react';
import { useRuta } from './lib/router';
import { asignatura, cargarCatalogo, indice, useCatalogo } from './lib/data';
import { store, useStore } from './lib/store';
import { finalizar, restante } from './lib/quiz';
import { useTemaAplicado } from './lib/tema';
import { TopBar, TabBar, type Seccion } from './components/Chrome';
import { DialogHost } from './components/Dialog';
import { Estado } from './components/Estado';
import Home from './screens/Home';
const cargas = {
  Subject: () => import('./screens/Subject'),
  ExamIntro: () => import('./screens/ExamIntro'),
  Quiz: () => import('./screens/Quiz'),
  Result: () => import('./screens/Result'),
  Progress: () => import('./screens/Progress'),
  Settings: () => import('./screens/Settings'),
  Aprender: () => import('./screens/Aprender'),
  Museo: () => import('./screens/Museo')
};
const Subject = lazy(cargas.Subject);
const ExamIntro = lazy(cargas.ExamIntro);
const Quiz = lazy(cargas.Quiz);
const Result = lazy(cargas.Result);
const Progress = lazy(cargas.Progress);
const Settings = lazy(cargas.Settings);
const Aprender = lazy(cargas.Aprender);
const Museo = lazy(cargas.Museo);
const animaciones = () => import('./lib/animaciones').then(r => r.default);

function enReposo(f: () => void) {
  const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
  if (w.requestIdleCallback) w.requestIdleCallback(f, { timeout: 4000 });
  else setTimeout(f, 1500);
}
import { direccion, paginas, type Dir } from './lib/transicion';

type Tono = 'base' | 'examen' | 'neutro';

export default function App() {
  useTemaAplicado();
  const ruta = useRuta();
  const movimiento = useStore(e => e.ajustes.movimiento);
  const { catalogo, error, reintentar } = useCatalogo();
  const mainRef = useRef<HTMLElement>(null);
  const [p0, p1, p2] = ruta;
  const clave = ruta.join('/');
  const pagina = p0 === 'test' || p0 === 'resultado' ? p0 : clave;
  const asigDe = (id?: string) => catalogo?.asignaturas.find(x => x.id === id && !x.proximamente) ?? null;
  const sesion = useStore(e => e.sesion);

  useEffect(() => {
    enReposo(() => {
      Object.values(cargas).forEach(c => c().catch(() => undefined));
      cargarCatalogo().then(c => c.asignaturas.filter(a => !a.proximamente).forEach(a => indice(a).catch(() => undefined))).catch(() => undefined);
    });
  }, []);
  const previa = useRef({ pagina, p0 });
  const dir = useRef<Dir>('tab');
  if (previa.current.pagina !== pagina) {
    dir.current = direccion(previa.current.p0, p0);
    previa.current = { pagina, p0 };
  }

  useEffect(() => {
    if (!catalogo || !sesion || sesion.modo !== 'simulacro' || !sesion.limite || p0 === 'test') return;
    const id = sesion.id;
    const cerrar = () => {
      const s = store.get().sesion;
      const a = s && s.id === id ? asignatura(s.asig) : null;
      if (!s || !a) return;
      indice(a).then(idx => { if (store.get().sesion?.id === id) finalizar(s, idx, true); });
    };
    const queda = restante(sesion) ?? 0;
    if (queda === 0) {
      cerrar();
      return;
    }
    const t = setTimeout(cerrar, queda + 300);
    return () => clearTimeout(t);
  }, [catalogo, sesion?.id, sesion?.limite, p0]);

  useEffect(() => {
    scrollTo({ top: 0 });
    const h = mainRef.current?.querySelector('h1');
    if (h) {
      h.setAttribute('tabindex', '-1');
      h.focus({ preventScroll: true });
    }
  }, [pagina, !!catalogo]);

  let pantalla: React.ReactNode;
  let seccion: Seccion | null = 'inicio';
  let cromo = true;
  let tono: Tono = 'base';
  let titulo = 'Inicio';
  let atras: { href: string; texto: string } | null = null;

  if (error) {
    pantalla = <Estado titulo="No se han podido cargar las preguntas" texto="Comprueba tu conexión a internet y vuelve a intentarlo." accion={{ texto: 'Reintentar', onClick: reintentar }} />;
  } else if (!catalogo) {
    pantalla = <div className="cargando" role="status">Cargando…</div>;
  } else if (!p0) {
    pantalla = <Home catalogo={catalogo} />;
  } else if (p0 === 'progreso') {
    seccion = 'progreso';
    titulo = 'Progreso';
    pantalla = <Progress catalogo={catalogo} />;
  } else if (p0 === 'ajustes') {
    seccion = 'ajustes';
    titulo = 'Ajustes';
    pantalla = <Settings />;
  } else if (p0 === 'simulacro') {
    cromo = false;
    tono = 'examen';
    pantalla = <ExamIntro asigId={p1} examId={p2} />;
  } else if (p0 === 'test') {
    cromo = false;
    tono = 'neutro';
    pantalla = <Quiz />;
  } else if (p0 === 'aprender') {
    cromo = false;
    tono = 'neutro';
    pantalla = esModo(p2) ? <Aprender asigId={p1} modoId={p2} temaId={ruta[3]} /> : <Aprender asigId={p1} temaId={p2} />;
  } else if (p0 === 'museo') {
    const a = asigDe(p1);
    titulo = 'Mi museo';
    atras = { href: a ? `#/${a.id}` : '#/', texto: a?.nombre ?? 'Inicio' };
    pantalla = a?.aprender ? <Museo asig={a} /> : <Estado titulo="Este museo no existe" texto="Vuelve al inicio y elige una asignatura." accion={{ texto: 'Ir al inicio', href: '#/' }} />;
  } else if (p0 === 'resultado') {
    titulo = 'Resultado';
    pantalla = <Result filtro={p1} />;
    atras = { href: '#/', texto: 'Inicio' };
  } else {
    const a = catalogo.asignaturas.find(x => x.id === p0 && !x.proximamente);
    atras = { href: '#/', texto: 'Inicio' };
    titulo = a?.nombre ?? '';
    pantalla = a ? <Subject asig={a} /> : <Estado titulo="Esta página no existe" texto="Puede que el enlace esté incompleto. Vuelve al inicio para elegir una asignatura." accion={{ texto: 'Ir al inicio', href: '#/' }} />;
  }

  if (!cromo) seccion = null;

  return (
    <LazyMotion features={animaciones} strict>
    <MotionConfig reducedMotion={movimiento === 'reducido' ? 'always' : 'user'} transition={{ duration: 0.24, ease: [0.23, 1, 0.32, 1] }}>
      <a className="skip" href="#main" onClick={e => { e.preventDefault(); mainRef.current?.focus(); }}>Saltar al contenido</a>
      <div className="fondo" aria-hidden="true">
        <AnimatePresence initial={false}>
          <m.div key={tono} className="fondo-fade" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.7 }}>
            <div className="fondo-capa" data-tono={tono} />
          </m.div>
        </AnimatePresence>
      </div>
      {cromo && <TopBar titulo={titulo} seccion={seccion} atras={atras} />}
      <AnimatePresence mode="popLayout" initial={false} custom={dir.current}>
        <m.main
          key={pagina}
          custom={dir.current}
          variants={paginas}
          id="main"
          ref={mainRef}
          tabIndex={-1}
          className={cromo ? 'main' : 'main main-foco'}
          initial="entra"
          animate="centro"
          exit="sale"
        >
          <Suspense fallback={null}>{pantalla}</Suspense>
        </m.main>
      </AnimatePresence>
      {seccion && <TabBar seccion={seccion} />}
      <DialogHost />
    </MotionConfig>
    </LazyMotion>
  );
}
