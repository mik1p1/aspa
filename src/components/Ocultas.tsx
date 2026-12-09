import { useEffect, useState } from 'react';
import { Eye } from 'lucide-react';
import { store, useStore } from '../lib/store';
import { getCatalogo, indice } from '../lib/data';
import { cargarContenido } from '../lib/aprender/contenido';
import { sinMarcas } from './ej/comun';

interface Fila { asig: string; nombreAsig: string; clave: string; texto: string; tipo: string }

async function etiquetar(ocultas: Record<string, string[]>): Promise<Fila[]> {
  const cat = getCatalogo();
  if (!cat) return [];
  const filas: Fila[] = [];
  for (const [asig, claves] of Object.entries(ocultas)) {
    if (!claves.length) continue;
    const a = cat.asignaturas.find(x => x.id === asig);
    if (!a) continue;
    const idx = await indice(a).catch(() => new Map());
    const c = a.aprender ? await cargarContenido(a).catch(() => null) : null;
    for (const k of claves) {
      const id = k.slice(2);
      let texto = id;
      let tipo = 'Pregunta';
      if (k.startsWith('q:')) texto = idx.get(id)?.pregunta ?? id;
      else if (k.startsWith('f:')) { texto = c?.fichas.find(f => f.id === id)?.nombre ?? id; tipo = 'Obra'; }
      else if (k.startsWith('h:')) { texto = sinMarcas(c?.hechos.find(h => h.id === id)?.texto ?? id); tipo = 'Dato'; }
      else if (k.startsWith('s:')) { texto = c?.secuencias.find(s => s.id === id)?.titulo ?? id; tipo = 'Orden'; }
      filas.push({ asig, nombreAsig: a.nombre, clave: k, texto, tipo });
    }
  }
  return filas;
}

export function ListaOcultas() {
  const ocultas = useStore(e => e.ocultas);
  const [filas, setFilas] = useState<Fila[] | null>(null);
  useEffect(() => {
    let vivo = true;
    etiquetar(ocultas).then(f => vivo && setFilas(f));
    return () => { vivo = false; };
  }, [ocultas]);
  if (!filas) return <p className="sheet-help">Cargando…</p>;
  if (!filas.length) return <p className="sheet-help">No has ocultado nada. Cuando pulses «No me interesa» en una pregunta, aparecerá aquí.</p>;
  return (
    <>
      <p className="sheet-help">Solo están ocultas para ti. Pulsa «Recuperar» para que vuelvan a salir.</p>
      <ul className="list glass ocultas">
        {filas.map(f => (
          <li key={f.asig + f.clave}>
            <div className="row">
              <span className="row-t"><b>{f.texto}</b><span>{f.tipo} · {f.nombreAsig}</span></span>
              <button className="btn btn-sm btn-tint" onClick={() => store.ocultar(f.asig, f.clave, false)}><Eye size={16} aria-hidden="true" />Recuperar</button>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

interface Credito { titulo: string; autor: string; licencia: string; url: string }

export function Creditos() {
  const [l, setL] = useState<[string, Credito][] | null>(null);
  useEffect(() => {
    fetch('data/recursos/creditos.json').then(r => r.json()).then((d: Record<string, Credito>) => setL(Object.entries(d).sort((a, b) => a[0].localeCompare(b[0])))).catch(() => setL([]));
  }, []);
  if (!l) return <p className="sheet-help">Cargando…</p>;
  return (
    <>
      <p className="sheet-help">Fotos de Wikimedia Commons con licencia libre y de la presentación de clase. Gracias a sus autores.</p>
      <ul className="creditos">
        {l.map(([img, c]) => (
          <li key={img}>
            <img src={img} alt="" loading="lazy" decoding="async" />
            <span>
              <b>{c.titulo}</b>
              <span>{[c.autor, c.licencia].filter(Boolean).join(' · ')}</span>
              {c.url && <a href={c.url} target="_blank" rel="noopener noreferrer">Ver original</a>}
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}
