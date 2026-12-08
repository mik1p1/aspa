import { X as Aspa } from 'lucide-react';
import type { Pregunta, Sesion } from '../lib/types';
import { LETRAS, MODOS, posCorrecta } from '../lib/quiz';

export function AnswerSheet({ s, idx, corregida, onIr }: { s: Sesion; idx: Map<string, Pregunta>; corregida: boolean; onIr?: (k: number) => void }) {
  const bloques: number[] = [];
  for (let b = 0; b < s.items.length; b += 10) bloques.push(b);
  const final = !!MODOS[s.modo].final;
  return (
    <div className="hoja">
      {bloques.map(b => {
        const cols = s.items.slice(b, b + 10);
        return (
          <div className="hoja-grid" key={b} role="presentation">
            <span />
            {cols.map((_, j) => {
              const k = b + j;
              const cls = !corregida && k === s.i ? 'hoja-n is-cur' : s.resp[k] != null && !corregida ? 'hoja-n is-done' : 'hoja-n';
              return onIr
                ? <button key={k} className={cls} onClick={() => onIr(k)} aria-label={`Ir a la pregunta ${k + 1}${s.resp[k] != null ? ', respondida' : ''}`}>{k + 1}</button>
                : <span key={k} className={cls}>{k + 1}</span>;
            })}
            {Array.from({ length: 10 - cols.length }, (_, i) => <span key={'e' + i} />)}
            {LETRAS.map((L, p) => (
              <Fila key={L} letra={L} p={p} cols={cols} b={b} s={s} idx={idx} ver={corregida} final={final} />
            ))}
          </div>
        );
      })}
      <div className="hoja-leyenda" aria-hidden="true">
        {corregida
          ? <><span><i className="lk" />Acierto</span><span><i className="lb" />Fallo</span><span><i className="la" />Correcta</span></>
          : <span><i className="lm" />Tu respuesta</span>}
      </div>
    </div>
  );
}

function Fila({ letra, p, cols, b, s, idx, ver, final }: { letra: string; p: number; cols: Sesion['items']; b: number; s: Sesion; idx: Map<string, Pregunta>; ver: boolean; final: boolean }) {
  return (
    <>
      <span className="hoja-l">{letra}</span>
      {cols.map((it, j) => {
        const k = b + j;
        const q = idx.get(it.id);
        const sel = s.resp[k];
        const corregir = ver || (!final && sel != null);
        let cls = 'hoja-c';
        if (q && sel === p) cls += corregir ? (p === posCorrecta(q, it) ? ' is-ok' : ' is-ko') : ' is-m';
        else if (q && corregir && sel != null && p === posCorrecta(q, it)) cls += ' is-ans';
        else if (q && ver && sel == null && p === posCorrecta(q, it)) cls += ' is-ans';
        return <span key={k} className={cls}>{q && sel === p && <Aspa size={12} strokeWidth={3} aria-hidden="true" />}</span>;
      })}
      {Array.from({ length: 10 - cols.length }, (_, i) => <span key={'e' + i} />)}
    </>
  );
}
