import { useState } from 'react';
import { m } from 'motion/react';
import { Lock, Sprout } from 'lucide-react';
import type { Asignatura } from '../lib/types';
import { useStore } from '../lib/store';
import { useContenido } from '../lib/aprender/contenido';
import { dominada } from '../lib/aprender/memoria';
import type { Ficha, Tarjeta } from '../lib/aprender/tipos';
import { FichaMini, Foto } from '../components/ej/comun';
import { Sheet } from '../components/Sheet';
import { Estado } from '../components/Estado';

const SIN_MEM: Record<string, Tarjeta> = {};
const SIN_OCULTAS: string[] = [];

export default function Museo({ asig }: { asig: Asignatura }) {
  const { contenido: c, error } = useContenido(asig);
  const mem = useStore(e => e.memoria[asig.id] ?? SIN_MEM);
  const ocultas = useStore(e => e.ocultas[asig.id] ?? SIN_OCULTAS);
  const [ver, setVer] = useState<Ficha | null>(null);

  if (error) return <Estado titulo="No se ha podido cargar el museo" texto="Comprueba tu conexión y vuelve a intentarlo." />;
  if (!c) return <div className="cargando" role="status">Cargando…</div>;

  const fichas = c.fichas.filter(f => !ocultas.includes('f:' + f.id));
  const hechas = fichas.filter(f => dominada(mem['f:' + f.id])).length;

  return (
    <div className="wrap museo">
      <header className="ph">
        <h1 className="lt">Mi museo</h1>
        <p className="lt-sub">{hechas} de {fichas.length} obras dominadas. Cada obra que aprendes se queda aquí.</p>
      </header>
      {asig.temas.filter(t => !t.proximamente).map(t => {
        const l = fichas.filter(f => f.tema === t.id);
        if (!l.length) return null;
        return (
          <section key={t.id} aria-labelledby={`mu-${t.id}`}>
            <div className="sec-h"><h2 id={`mu-${t.id}`}>Tema {t.numero}: {t.titulo}</h2></div>
            <ul className="vitrina">
              {l.map((f, k) => {
                const tj = mem['f:' + f.id];
                const est = dominada(tj) ? 'is-dom' : tj ? 'is-vista' : 'is-cerrada';
                return (
                  <m.li key={f.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(k * 0.03, 0.4) }}>
                    <button className={'pieza glass ' + est} onClick={() => tj && setVer(f)} disabled={!tj} aria-label={tj ? f.nombre : 'Obra por descubrir'}>
                      <span className="pieza-foto">
                        {tj ? <Foto src={f.fotos[0]} alt="" /> : <Lock size={22} aria-hidden="true" />}
                      </span>
                      <span className="pieza-n">{tj ? f.nombre : '¿?'}</span>
                      {est === 'is-vista' && <span className="pieza-est"><Sprout size={12} aria-hidden="true" />Aprendiendo</span>}
                    </button>
                  </m.li>
                );
              })}
            </ul>
          </section>
        );
      })}
      <Sheet abierto={!!ver} onCerrar={() => setVer(null)} titulo={ver?.nombre ?? ''}>
        {ver && <FichaMini f={ver} />}
      </Sheet>
    </div>
  );
}
