import { useSyncExternalStore } from 'react';

function leer() {
  return location.hash.replace(/^#\/?/, '');
}

function subscribe(f: () => void) {
  addEventListener('hashchange', f);
  return () => removeEventListener('hashchange', f);
}

export function useRuta(): string[] {
  const h = useSyncExternalStore(subscribe, leer);
  return h.split('/').filter(Boolean).map(decodeURIComponent);
}

export function ir(ruta: string) {
  const destino = '#/' + ruta.replace(/^#?\/?/, '');
  if (location.hash === destino) dispatchEvent(new HashChangeEvent('hashchange'));
  else location.hash = destino;
}

export const href = (ruta: string) => '#/' + ruta.replace(/^\/?/, '');
