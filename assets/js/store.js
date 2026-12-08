const P = 'aspa.v1.';

function read(k, d) {
  try {
    const v = localStorage.getItem(P + k);
    return v == null ? d : JSON.parse(v);
  } catch {
    return d;
  }
}

function write(k, v) {
  try {
    if (v == null) localStorage.removeItem(P + k);
    else localStorage.setItem(P + k, JSON.stringify(v));
    return true;
  } catch {
    return false;
  }
}

export const store = {
  ajustes() { return Object.assign({ tema: 'dark', boli: 'fosforito' }, read('ajustes', {})); },
  setAjustes(a) { write('ajustes', a); },

  sesion() { return read('sesion', null); },
  setSesion(s) { write('sesion', s); },

  ultimo() { return read('ultimo', null); },
  setUltimo(s) { write('ultimo', s); },

  historial() { return read('historial', []); },
  addHistorial(h) {
    const l = read('historial', []);
    l.unshift(h);
    write('historial', l.slice(0, 60));
  },

  falladas(asig) { return read('falladas', {})[asig] || {}; },
  marcar(asig, id, acierto) {
    const all = read('falladas', {});
    const f = all[asig] || {};
    if (acierto) delete f[id];
    else f[id] = Date.now();
    all[asig] = f;
    write('falladas', all);
  },

  borrarTodo() {
    try {
      Object.keys(localStorage).filter(k => k.startsWith(P) && k !== P + 'ajustes').forEach(k => localStorage.removeItem(k));
    } catch {}
  }
};
