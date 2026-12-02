import { useEffect, useState } from 'react';
import App from './App';
import { restaurarSesion } from './auth';

export default function Startup() {
  const [estado, setEstado] = useState({ listo: false, error: '' });
  useEffect(() => {
    let activo = true;
    restaurarSesion()
      .then(() => { if (activo) setEstado({ listo: true, error: '' }); })
      .catch(error => { if (activo) setEstado({ listo: true, error: error.message }); });
    return () => { activo = false; };
  }, []);
  if (!estado.listo) return <p role="status">Comprobando sesión…</p>;
  return <>{estado.error && <p role="alert">{estado.error}</p>}<App /></>;
}
