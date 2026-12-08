import { fecha } from './data';

const fNota = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 2 });
const fDia = new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'long' });
const fHora = new Intl.DateTimeFormat('es-ES', { hour: '2-digit', minute: '2-digit' });
const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

export const nota = (n: number) => fNota.format(n);

function dias(d: Date, hoy = new Date()) {
  const a = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
  const b = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  return Math.round((b.getTime() - a.getTime()) / 86400000);
}

export function relativo(iso: string) {
  const n = dias(fecha(iso));
  if (n === 0) return 'Hoy';
  if (n === 1) return 'Mañana';
  if (n > 1 && n < 7) return `En ${n} días`;
  if (n < 0) return 'Pasado';
  return `En ${n} días`;
}

export function dia(iso: string) {
  return fDia.format(fecha(iso));
}

export function chip(iso: string) {
  const d = fecha(iso);
  return { d: d.getDate(), m: MESES[d.getMonth()] };
}

export function momento(ts: number) {
  const d = new Date(ts);
  const n = dias(d);
  const h = fHora.format(d);
  if (n === 0) return `Hoy, ${h}`;
  if (n === -1) return `Ayer, ${h}`;
  return `${fDia.format(d)}, ${h}`;
}

export function reloj(ms: number) {
  const t = Math.ceil(ms / 1000);
  const m = Math.floor(t / 60);
  const s = t % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function duracion(ms: number) {
  const t = Math.round(ms / 1000);
  const m = Math.floor(t / 60);
  const s = t % 60;
  return m ? `${m} min ${s} s` : `${s} s`;
}

export function plural(n: number, uno: string, varios: string) {
  return `${n} ${n === 1 ? uno : varios}`;
}

export function listaTemas(nums: number[]) {
  if (nums.length === 1) return `Tema ${nums[0]}`;
  return `Temas ${nums.slice(0, -1).join(', ')} y ${nums[nums.length - 1]}`;
}

export function saludo() {
  const h = new Date().getHours();
  return h >= 6 && h < 14 ? 'Buenos días' : h >= 14 && h < 21 ? 'Buenas tardes' : 'Buenas noches';
}

const fLargo = new Intl.DateTimeFormat('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });

export function diaLargo(iso: string) {
  const t = fLargo.format(fecha(iso));
  return t.charAt(0).toUpperCase() + t.slice(1);
}

export function diasHasta(iso: string) {
  return dias(fecha(iso));
}

const fSemana = new Intl.DateTimeFormat('es-ES', { weekday: 'long' });

export function diaMes(iso: string) {
  const d = fecha(iso);
  return `${d.getDate()} ${MESES[d.getMonth()]}`;
}

export function diaSemana(iso: string) {
  const t = fSemana.format(fecha(iso));
  return t.charAt(0).toUpperCase() + t.slice(1);
}

export function isoDe(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
