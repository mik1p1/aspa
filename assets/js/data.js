let catalogo = null;
const temas = new Map();

async function json(url) {
  const r = await fetch(url, { cache: 'no-cache' });
  if (!r.ok) throw new Error(r.status);
  return r.json();
}

export async function cargarCatalogo() {
  if (!catalogo) catalogo = await json('data/catalogo.json');
  return catalogo;
}

export function asignatura(id) {
  return catalogo?.asignaturas.find(a => a.id === id) || null;
}

export async function cargarTema(asig, temaId) {
  const key = asig.id + '/' + temaId;
  if (!temas.has(key)) {
    const t = asig.temas.find(x => x.id === temaId);
    const d = await json(t.archivo);
    d.preguntas.forEach(q => { q.tema = temaId; });
    temas.set(key, d.preguntas);
  }
  return temas.get(key);
}

export async function preguntasDe(asig, temaIds) {
  const listas = await Promise.all(temaIds.map(t => cargarTema(asig, t)));
  return listas.flat();
}

export async function indice(asig) {
  const qs = await preguntasDe(asig, asig.temas.map(t => t.id));
  return new Map(qs.map(q => [q.id, q]));
}

export function proximoExamen(cat, hoy = new Date()) {
  const h = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate()).getTime();
  let mejor = null;
  for (const a of cat.asignaturas) {
    for (const e of a.examenes) {
      const t = fecha(e.fecha).getTime();
      if (t >= h && (!mejor || t < mejor.t)) mejor = { a, e, t };
    }
  }
  return mejor;
}

export function fecha(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}
