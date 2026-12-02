import { useSyncExternalStore } from 'react';
import { leerSesion, suscribirSesion } from '../auth';

export function useSesion() {
  return useSyncExternalStore(suscribirSesion, leerSesion);
}
