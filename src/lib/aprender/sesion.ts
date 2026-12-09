import { store } from '../store';
import { clavesDe } from './memoria';
import type { Contenido, Ejercicio, Ficha, Hecho, Secuencia } from './tipos';
import { MODOS, type Modo } from './modos';
import { PERIODOS } from './tipos';

type Tipo = Ejercicio['tipo'];

export interface Paso {
  id: number;
  ej: Ejercicio;
  claves: string[];
  repaso?: boolean;
}

let contador = 0;
const nuevoId = () => ++contador;

export function barajar<T>(a: T[]): T[] {
  const r = a.slice();
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}

const azar = <T,>(l: T[]) => l[Math.floor(Math.random() * l.length)];
const foto = (f: Ficha) => azar(f.fotos);

function pesado<T extends string>(opciones: [T, number][]): T {
  const total = opciones.reduce((t, [, p]) => t + p, 0);
  let r = Math.random() * total;
  for (const [v, p] of opciones) {
    r -= p;
    if (r <= 0) return v;
  }
  return opciones[0][0];
}

const TIPOS_PALABRA = new Set(['dolmen', 'taula', 'naveta', 'talayot', 'menhir', 'tholos', 'crómlech']);
const NOMBRE_PALABRA: Record<string, string> = {
  altamira: 'Altamira', lascaux: 'Lascaux', elche: 'Elche', baza: 'Baza', willendorf: 'Willendorf', laussel: 'Laussel',
  cogul: 'Cogul', verracos: 'Guisando', bicha: 'Balazote', millares: 'Millares', cardial: 'cardial', malta: 'Malta',
  valltorta: 'Valltorta', arana: 'Araña', propulsor: 'Propulsor', cromlech: 'Stonehenge', naveta: 'Naveta', taula: 'Taula', talayot: 'Talayot',
  herradura: 'herradura', peraltado: 'peraltado', escarzano: 'escarzano', carpanel: 'carpanel', apuntado: 'apuntado',
  conopial: 'conopial', parabolico: 'parabólico', trilobulado: 'trilobulado', polilobulado: 'polilobulado', angrelado: 'angrelado'
};

/** Palabra que hay que escribir con letras y la pista que se enseña. */
export function palabraDe(f: Ficha): { palabra: string; pista: string } | null {
  const primera = f.nombre.split(' ')[0].toLowerCase();
  if (f.nombre.toLowerCase() === primera && TIPOS_PALABRA.has(primera)) return { palabra: f.nombre.toUpperCase(), pista: f.que };
  const w = NOMBRE_PALABRA[f.id];
  if (!w) return null;
  return { palabra: w.toUpperCase(), pista: f.nombre.replace(w, '___') };
}

export class Generador {
  private fichas: Ficha[];
  private ocultas: Set<string>;
  constructor(private c: Contenido, asig: string, private tema?: string, private modo: Modo = MODOS[0]) {
    this.ocultas = new Set(store.get().ocultas[asig] || []);
    this.fichas = c.fichas.filter(f => f.fotos.length && !this.ocultas.has('f:' + f.id));
  }

  ficha(id: string) {
    return this.c.fichas.find(f => f.id === id) ?? null;
  }

  private distractores(f: Ficha, n: number, conFoto = false): Ficha[] {
    const pool = this.c.fichas.filter(x => x.id !== f.id && x.nombre !== f.nombre && (!conFoto || x.fotos.length));
    const mismo = barajar(pool.filter(x => x.grupo === f.grupo));
    const tema = barajar(pool.filter(x => x.grupo !== f.grupo && x.tema === f.tema));
    const resto = barajar(pool.filter(x => x.grupo !== f.grupo && x.tema !== f.tema));
    const r: Ficha[] = [];
    for (const x of [...mismo.slice(0, 2), ...tema, ...mismo.slice(2), ...resto]) {
      if (r.length >= n) break;
      if (!r.some(y => y.nombre === x.nombre)) r.push(x);
    }
    return r;
  }

  /** La lámina muda donde aparece esta obra, si la hay. */
  private mapaDe(f: Ficha) {
    if (!f.mapa) return null;
    const m = this.c.mapas.find(x => x.id === f.mapa);
    const z = m?.zonas.find(x => x.ficha === f.id);
    return m && z ? { m, z } : null;
  }

  private gemelo(f: Ficha) {
    const g = this.c.gemelos.find(x => x.a === f.id || x.b === f.id);
    const otro = g ? this.ficha(g.a === f.id ? g.b : g.a) : null;
    if (!g || !otro || !otro.fotos.length) return null;
    // Cada frase de la diferencia habla de una de las dos obras (primero «a», luego «b»).
    const frases = g.diferencia.split(/(?<=\.)\s+/);
    const negritas = (t = '') => [...t.matchAll(/\*\*([^*]+)\*\*/g)].map(x => x[1]);
    const fa = this.ficha(g.a)!, fb = this.ficha(g.b)!;
    const contraste = [{ f: fa, claves: negritas(frases[0]) }, { f: fb, claves: negritas(frases.slice(1).join(' ')) }];
    return { otro, diferencia: g.diferencia, contraste };
  }

  private contemporaneo(f: Ficha) {
    if (f.anio == null) return null;
    const l = this.fichas.filter(x => x.id !== f.id && x.anio != null && Math.abs(x.anio - f.anio!) >= 1500);
    return l.length ? azar(l) : null;
  }

  private grupoAjeno(f: Ficha) {
    const grupos = Object.keys(this.c.grupos).filter(g => g !== f.grupo && this.fichas.filter(x => x.grupo === g).length >= 3);
    return grupos.length ? azar(grupos) : null;
  }

  private vale(t: Tipo) {
    return !this.modo.tipos || this.modo.tipos.has(t);
  }

  private tiposFicha(f: Ficha) {
    const tipos: [Tipo, number][] = [
      ['quees', 3],
      ['cual', 2.5],
      ['zoom', 1.2],
      ['tarjeta', 1]
    ];
    if (f.zona) tipos.push(['senala', 2.5]);
    if (this.mapaDe(f)) tipos.push(['mapa', 2.5]);
    if (this.gemelo(f)) tipos.push(['gemelos', 2.5]);
    if (this.contemporaneo(f)) tipos.push(['antes', 1.2]);
    if (this.grupoAjeno(f)) tipos.push(['intruso', 1.2]);
    tipos.push(['asocia', 2]);
    if (palabraDe(f)) tipos.push(['letras', 1.2]);
    return tipos.filter(([t]) => this.vale(t));
  }

  private tiposHecho(h: Hecho) {
    const tipos: [Tipo, number][] = [['tarjeta', 0.6]];
    if (h.falso) tipos.push(['vf', 3]);
    if (h.hueco) tipos.push(['hueco', 3]);
    if (!h.falso && !h.hueco) tipos.push(['vf', 1.5]);
    if (!h.falso && h.hueco && this.modo.tipos?.has('vf')) tipos.push(['vf', 1]);
    return tipos.filter(([t]) => this.vale(t));
  }

  /** ¿Se puede preguntar esta clave en el modo actual? */
  sirve(clave: string) {
    const id = clave.slice(2);
    if (clave.startsWith('f:')) {
      const f = this.ficha(id);
      return !!f && f.fotos.length > 0 && this.tiposFicha(f).length > 0;
    }
    if (clave.startsWith('h:')) {
      const h = this.c.hechos.find(x => x.id === id);
      return !!h && this.tiposHecho(h).length > 0;
    }
    return this.vale('ordenar');
  }

  paraFicha(f: Ficha, evitar?: string): Ejercicio {
    const gem = this.gemelo(f);
    const ant = this.contemporaneo(f);
    const ajeno = this.grupoAjeno(f);
    const mapa = this.mapaDe(f);
    const todos: [Tipo, number][] = [
      ['quees', 3],
      ['cual', 2.5],
      ['zoom', 1.2],
      ['tarjeta', 1]
    ];
    if (f.zona) todos.push(['senala', 2.5]);
    if (mapa) todos.push(['mapa', 2.5]);
    if (gem) todos.push(['gemelos', 2.5]);
    if (ant) todos.push(['antes', 1.2]);
    if (ajeno) todos.push(['intruso', 1.2]);
    todos.push(['asocia', 2]);
    if (palabraDe(f)) todos.push(['letras', 1.2]);
    const tipos = todos.filter(([t]) => this.vale(t));
    if (!tipos.length) tipos.push(['tarjeta', 1]);
    const posibles = tipos.filter(([t]) => t !== evitar);
    const t = pesado(posibles.length ? posibles : tipos);
    switch (t) {
      case 'cual':
        return { tipo: 'cual', f, ops: barajar([f, ...this.distractores(f, 3, true)]).map(x => ({ f: x, foto: foto(x) })) };
      case 'zoom':
        return { tipo: 'zoom', f, foto: foto(f), ops: barajar([f, ...this.distractores(f, 3)]), ox: 30 + Math.random() * 40, oy: 30 + Math.random() * 40 };
      case 'senala':
        return { tipo: 'senala', f };
      case 'mapa':
        return { tipo: 'mapa', f, m: mapa!.m, z: mapa!.z };
      case 'gemelos':
        return { tipo: 'gemelos', f, otro: gem!.otro, diferencia: gem!.diferencia, contraste: gem!.contraste, izq: Math.random() < 0.5 };
      case 'antes':
        return { tipo: 'antes', f, otro: ant! };
      case 'intruso': {
        const del = barajar(this.fichas.filter(x => x.grupo === ajeno)).slice(0, 3);
        return { tipo: 'intruso', f, grupo: this.c.grupos[ajeno!], ops: barajar([f, ...del]).map(x => ({ f: x, foto: foto(x) })) };
      }
      case 'tarjeta':
        return { tipo: 'tarjeta', f };
      case 'asocia':
        return this.asocia(f);
      case 'letras': {
        const { palabra, pista } = palabraDe(f)!;
        return { tipo: 'letras', f, palabra, pista, letras: barajarDistinto([...palabra].filter(ch => ch !== ' ')) };
      }
      default:
        return { tipo: 'quees', f, foto: foto(f), ops: barajar([f, ...this.distractores(f, 3)]) };
    }
  }

  private asocia(f: Ficha): Ejercicio {
    // Distractores de otro grupo y que no se parezcan (sin plurales ni el mismo texto).
    const norm = (t: string) => t.toLowerCase().replace(/^ej\.:\s*/, '').split(/[\s(,.]+/).map(w => w.replace(/s$/, '')).slice(0, 3).join(' ');
    const otros = (campo: 'donde' | 'que') => {
      const vistos = new Set([norm(f[campo])]);
      const r: string[] = [];
      for (const x of barajar(this.c.fichas.filter(x => x.grupo !== f.grupo))) {
        if (r.length >= 2) break;
        const k = norm(x[campo]);
        if (!vistos.has(k)) { vistos.add(k); r.push(x[campo]); }
      }
      return r;
    };
    const corto = (t: string) => t.replace(/^Ej\.:\s*/i, '').split(/\.|\(|,/)[0].trim();
    const donde = corto(f.donde);
    const dondeOtros = otros('donde').map(corto).filter(x => x !== donde);
    return {
      tipo: 'asocia',
      f,
      pasos: [
        { campo: 'periodo', pregunta: '¿De qué época es?', ops: Object.values(PERIODOS).map(p => p.nombre), ok: PERIODOS[f.periodo].nombre },
        { campo: 'que', pregunta: '¿Qué es?', ops: barajar([f.que, ...otros('que')]), ok: f.que },
        { campo: 'donde', pregunta: '¿Dónde está?', ops: barajar([donde, ...dondeOtros]), ok: donde }
      ]
    };
  }

  paraHecho(h: Hecho, evitar?: string): Ejercicio {
    const tipos = this.tiposHecho(h);
    if (!tipos.length) tipos.push(['tarjeta', 1]);
    const posibles = tipos.filter(([t]) => t !== evitar);
    const t = pesado(posibles.length ? posibles : tipos);
    if (t === 'hueco' && h.hueco) return { tipo: 'hueco', h, ops: barajar([h.hueco.ok, ...h.hueco.malas]) };
    if (t === 'vf') return { tipo: 'vf', h, verdad: !h.falso || Math.random() < 0.5 };
    return { tipo: 'tarjeta', h };
  }

  paraSecuencia(s: Secuencia): Ejercicio {
    let pasos = s.pasos;
    if (pasos.length > 5) {
      const elegidos = new Set(barajar(pasos.map((_, i) => i)).slice(0, 4));
      pasos = pasos.filter((_, i) => elegidos.has(i));
    }
    return { tipo: 'ordenar', s, pasos };
  }

  paraClave(clave: string, evitar?: string): Paso | null {
    if (!this.sirve(clave)) return null;
    const [k, id] = [clave.slice(0, 1), clave.slice(2)];
    if (k === 'f') {
      const f = this.ficha(id);
      return f && f.fotos.length ? { id: nuevoId(), ej: this.paraFicha(f, evitar), claves: [clave] } : null;
    }
    if (k === 'h') {
      const h = this.c.hechos.find(x => x.id === id);
      return h ? { id: nuevoId(), ej: this.paraHecho(h, evitar), claves: [clave] } : null;
    }
    const s = this.c.secuencias.find(x => x.id === id);
    return s ? { id: nuevoId(), ej: this.paraSecuencia(s), claves: [clave] } : null;
  }

  conoce(f: Ficha): Paso {
    return { id: nuevoId(), ej: { tipo: 'conoce', f }, claves: [] };
  }

  grupal(conocidas: Ficha[], evitar?: string): Paso | null {
    const opciones: [Tipo, number][] = [];
    const conDonde = unicas(conocidas, f => f.donde);
    const conAnio = espaciadas(conocidas);
    const clasif = this.c.clasificaciones.filter(c => c.cajas.every(caja => conocidas.filter(f => caja.grupos.includes(f.grupo)).length >= 2));
    if (conDonde.length >= 4) opciones.push(['parejas', 2]);
    if (unicas(conocidas, f => f.nombre).length >= 4) opciones.push(['memory', 1.5]);
    if (conAnio.length >= 4) opciones.push(['linea', 1.5]);
    if (clasif.length) opciones.push(['clasificar', 2]);
    const grupoCaza = barajar(Object.keys(this.c.grupos)).find(g => this.fichas.filter(f => f.grupo === g).length >= 3 && this.fichas.filter(f => f.grupo !== g).length >= 3);
    if (grupoCaza) opciones.push(['caza', 2]);
    if (unicas(this.fichas, f => f.nombre).length >= 6) opciones.push(['relampago', 1.5]);
    const validas = opciones.filter(([t]) => this.vale(t));
    const posibles = validas.filter(([t]) => t !== evitar);
    const t = posibles.length ? pesado(posibles) : validas.length ? validas[0][0] : null;
    if (!t) return null;
    let ej: Ejercicio;
    if (t === 'parejas') ej = { tipo: 'parejas', fs: barajar(conDonde).slice(0, 4) };
    else if (t === 'memory') ej = { tipo: 'memory', fs: barajar(unicas(conocidas, f => f.nombre)).slice(0, 4) };
    else if (t === 'linea') ej = { tipo: 'linea', fs: espaciadas(barajar(conocidas)).slice(0, 4) };
    else if (t === 'caza') {
      const g = grupoCaza!;
      const si = barajar(this.fichas.filter(f => f.grupo === g)).slice(0, 3);
      const no = unicas(barajar(this.fichas.filter(f => f.grupo !== g)), f => f.grupo).slice(0, 3);
      ej = { tipo: 'caza', grupo: this.c.grupos[g], ops: barajar([...si.map(f => ({ f, foto: foto(f), es: true })), ...no.map(f => ({ f, foto: foto(f), es: false }))]) };
    }
    else if (t === 'relampago') {
      const base = unicas(barajar(conocidas.length >= 6 ? conocidas : this.fichas), f => f.nombre).slice(0, 6);
      ej = { tipo: 'relampago', rondas: base.map(f => ({ f, foto: foto(f), ops: barajar([f, this.distractores(f, 1)[0]]) })) };
    }
    else {
      const c = azar(clasif);
      const items = c.cajas.flatMap((caja, i) => barajar(conocidas.filter(f => caja.grupos.includes(f.grupo))).slice(0, 3).map(f => ({ f, foto: foto(f), caja: i })));
      ej = { tipo: 'clasificar', c, items: barajar(items) };
    }
    const fs = 'fs' in ej ? ej.fs
      : ej.tipo === 'clasificar' ? ej.items.map(x => x.f)
      : ej.tipo === 'caza' ? ej.ops.filter(x => x.es).map(x => x.f)
      : ej.tipo === 'relampago' ? ej.rondas.map(x => x.f)
      : [];
    return { id: nuevoId(), ej, claves: fs.map(f => 'f:' + f.id) };
  }

  conocidasDe(asig: string) {
    const mem = store.get().memoria[asig] || {};
    return this.fichas.filter(f => mem['f:' + f.id] && (!this.tema || f.tema === this.tema));
  }

  crear(asig: string, max = 12, maxNuevas = 5): Paso[] {
    const mem = store.get().memoria[asig] || {};
    const ahora = Date.now();
    const claves = clavesDe(this.c, this.tema).filter(k => !this.ocultas.has(k) && this.sirve(k));
    const delTema = this.fichas.filter(f => !this.tema || f.tema === this.tema);
    const juego = this.modo.id === 'asocia' || this.modo.id === 'juegos';
    const cadaGrupo = this.modo.id === 'ordena' ? 4 : this.modo.id === 'juegos' ? 1 : juego ? 2 : 5;
    const dia = (k: string) => Math.floor(mem[k].due / 864e5);
    const primeroS = (l: string[]) => (this.modo.id === 'ordena' ? [...l.filter(k => k.startsWith('s:')), ...l.filter(k => !k.startsWith('s:'))] : l);
    const vencidas = primeroS(intercalar(barajar(claves.filter(k => mem[k] && mem[k].due <= ahora)).sort((a, b) => dia(a) - dia(b))));
    const nuevas = primeroS(intercalar(claves.filter(k => !mem[k])));
    const resto = claves.filter(k => mem[k] && mem[k].due > ahora).sort((a, b) => mem[a].due - mem[b].due);
    if (!['combinado', 'obras', 'tarjetas'].includes(this.modo.id)) maxNuevas = 10;
    if (this.modo.id === 'ordena') max = 9;
    if (this.modo.id === 'asocia') max = 7;
    if (this.modo.id === 'juegos') max = 5;
    const cupoNuevas = Math.min(maxNuevas, nuevas.length, Math.max(2, max - vencidas.length));
    const elegidas = [...vencidas.slice(0, max - cupoNuevas), ...nuevas.slice(0, cupoNuevas)];
    for (const k of resto) if (elegidas.length < Math.min(max, 8)) elegidas.push(k);

    const conocidas = (this.modo.id === 'ordena' || juego) && this.conocidasDe(asig).length < 6 ? delTema.slice() : this.conocidasDe(asig);
    const orden = barajar(elegidas.filter(k => mem[k])).concat(elegidas.filter(k => !mem[k]));
    const pasos: Paso[] = [];
    const diferidos: { tras: number; clave: string }[] = [];
    let ultimo: string | undefined;
    let ultimoGrupal: string | undefined;

    const empujar = (p: Paso | null) => {
      if (!p) return;
      pasos.push(p);
      ultimo = p.ej.tipo;
      for (const d of diferidos.splice(0).filter(d => { d.tras--; return true; })) {
        if (d.tras <= 0) {
          const q = this.paraClave(d.clave, ultimo);
          if (q) { pasos.push(q); ultimo = q.ej.tipo; }
        } else diferidos.push(d);
      }
      if (pasos.length % cadaGrupo === cadaGrupo - 1 && conocidas.length >= 4) {
        const g = this.grupal(conocidas, ultimoGrupal);
        if (g) { pasos.push(g); ultimo = g.ej.tipo; ultimoGrupal = g.ej.tipo; }
      }
    };

    for (const k of orden) {
      if (!mem[k] && k.startsWith('f:') && this.modo.id !== 'ordena') {
        const f = this.ficha(k.slice(2));
        if (!f) continue;
        empujar(this.conoce(f));
        conocidas.push(f);
        diferidos.push({ tras: 2, clave: k });
      } else {
        empujar(this.paraClave(k, ultimo));
      }
    }
    while (diferidos.length) {
      const d = diferidos.shift()!;
      const q = this.paraClave(d.clave, ultimo);
      if (q) { pasos.push(q); ultimo = q.ej.tipo; }
    }
    return pasos;
  }
}

function barajarDistinto(l: string[]) {
  for (let k = 0; k < 8; k++) {
    const r = barajar(l);
    if (r.join('') !== l.join('')) return r;
  }
  return l.slice().reverse();
}

function intercalar(claves: string[]) {
  const f = claves.filter(k => k.startsWith('f:'));
  const h = claves.filter(k => k.startsWith('h:'));
  const s = claves.filter(k => k.startsWith('s:'));
  const r: string[] = [];
  while (f.length || h.length || s.length) {
    if (f.length) r.push(f.shift()!);
    if (h.length) r.push(h.shift()!);
    if (f.length) r.push(f.shift()!);
    if (h.length) r.push(h.shift()!);
    if (s.length && r.length % 4 === 0) r.push(s.shift()!);
    if (!f.length && !h.length && s.length) r.push(s.shift()!);
  }
  return r;
}

function unicas(l: Ficha[], k: (f: Ficha) => string) {
  const vistos = new Set<string>();
  return l.filter(f => {
    const v = k(f);
    if (vistos.has(v)) return false;
    vistos.add(v);
    return true;
  });
}

function espaciadas(l: Ficha[]) {
  const r: Ficha[] = [];
  for (const f of l) {
    if (f.anio == null) continue;
    if (r.every(x => Math.abs(x.anio! - f.anio!) >= 1000)) r.push(f);
  }
  return r;
}
