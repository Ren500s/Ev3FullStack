import { useCallback, useEffect, useState } from 'react';
import { solicitar, solicitarPrivado } from './api';

export function useApi(ruta, privada = false) {
  const [estado, setEstado] = useState({ ruta: null, datos: null, error: '' });
  const [version, setVersion] = useState(0);
  const recargar = useCallback(() => setVersion(numero => numero + 1), []);
  useEffect(() => {
    if (!ruta) return;
    const controlador = new AbortController();
    const cargar = privada ? solicitarPrivado : solicitar;
    cargar(ruta, { signal: controlador.signal })
      .then(datos => {
        if (!controlador.signal.aborted) setEstado({ ruta, datos, error: '' });
      })
      .catch(error => {
        if (!controlador.signal.aborted) setEstado({ ruta, datos: null, error: error.message });
      });
    return () => controlador.abort();
  }, [ruta, privada, version]);
  if (!ruta || estado.ruta !== ruta) return { datos: null, error: '', cargando: Boolean(ruta), recargar };
  return { ...estado, cargando: false, recargar };
}
