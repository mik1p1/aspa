import { fecha } from './data.js';

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ESC[c]);

export const icon = (n, c = '') => `<svg class="i ${c}" aria-hidden="true" focusable="false"><use href="#i-${n}"/></svg>`;

export const LETRAS = ['A', 'B', 'C', 'D'];

const fmtNota = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 2 });
export const nota = n => fmtNota.format(n);

const fmtDia = new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'long' });
const fmtHora = new Intl.DateTimeFormat('es-ES', { hour: '2-digit', minute: '2-digit' });

function dias(d, hoy = new Date()) {
  const a = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
  const b = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  return Math.round((b - a) / 86400000);
}

export function diaExamen(iso) {
  const d = fecha(iso);
  return fmtDia.format(d);
}

export function cuando(iso) {
  const d = fecha(iso);
  const n = dias(d);
  const dia = fmtDia.format(d);
  if (n === 0) return `Hoy, ${dia}`;
  if (n === 1) return `Mañana, ${dia}`;
  if (n > 1 && n < 7) return `En ${n} días, ${dia}`;
  if (n < 0) return `Fue el ${dia}`;
  return dia.charAt(0).toUpperCase() + dia.slice(1);
}

export function momento(ts) {
  const d = new Date(ts);
  const n = dias(d);
  const h = fmtHora.format(d);
  if (n === 0) return `Hoy, ${h}`;
  if (n === -1) return `Ayer, ${h}`;
  return `${fmtDia.format(d)}, ${h}`;
}

export function plural(n, uno, varios) {
  return `${n} ${n === 1 ? uno : varios}`;
}

export function listaTemas(asig, ids) {
  const nums = ids.map(id => asig.temas.find(t => t.id === id)?.numero).filter(Boolean);
  if (nums.length === 1) return `Tema ${nums[0]}`;
  return `Temas ${nums.slice(0, -1).join(', ')} y ${nums[nums.length - 1]}`;
}

const dlg = () => document.getElementById('dlg');

export function dialogo({ titulo, texto, si, no = 'Cancelar', peligro = false }) {
  return new Promise(res => {
    const d = dlg();
    d.className = '';
    d.innerHTML = `<h2 id="dlg-t">${esc(titulo)}</h2>${texto ? `<p>${esc(texto)}</p>` : ''}
      <div class="btns"><button class="btn ${peligro ? 'btn-danger' : 'btn-primary'}" value="si">${esc(si)}</button><button class="btn btn-quiet" value="no">${esc(no)}</button></div>`;
    d.setAttribute('aria-labelledby', 'dlg-t');
    const fin = v => { d.close(); res(v); };
    d.onclick = e => {
      const b = e.target.closest('button[value]');
      if (b) fin(b.value === 'si');
      else if (e.target === d) fin(false);
    };
    d.oncancel = e => { e.preventDefault(); fin(false); };
    d.showModal();
    d.querySelector('button[value="no"]').focus();
  });
}

export function panel(html, cls, onClick) {
  const d = dlg();
  d.className = cls || '';
  d.innerHTML = html;
  d.onclick = e => {
    if (e.target === d || e.target.closest('[data-close]')) { d.close(); return; }
    onClick?.(e, d);
  };
  d.oncancel = e => { e.preventDefault(); d.close(); };
  d.showModal();
  return d;
}

export function anunciar(t) {
  const l = document.getElementById('live');
  l.textContent = '';
  requestAnimationFrame(() => { l.textContent = t; });
}
