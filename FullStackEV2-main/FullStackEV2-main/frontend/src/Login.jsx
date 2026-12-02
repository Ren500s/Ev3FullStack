import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { iniciarSesion, validarAcceso } from './auth';
import Campo from './Campo';
export default function Login() {
  const [datos, setDatos] = useState({ correo: '', password: '' });
  const [errores, setErrores] = useState({});
  const [mensaje, setMensaje] = useState('');
  const location = useLocation();
  const navigate = useNavigate();
  function cambiar(e) {
    const nuevos = { ...datos, [e.target.name]: e.target.value };
    setDatos(nuevos); setMensaje('');
    if (errores[e.target.name]) setErrores(validarAcceso(nuevos));
  }
  async function enviar(e) {
    e.preventDefault();
    const errores = validarAcceso(datos); setErrores(errores); setMensaje('');
    if (Object.keys(errores).length) { e.currentTarget.querySelector(`[name="${Object.keys(errores)[0]}"]`)?.focus(); return; }
    try { await iniciarSesion(datos); navigate('/cuenta', { replace: true }); }
    catch (error) { setMensaje(error.message); }
  }
  return <main className="auth-page login-page"><section className="auth-card" aria-labelledby="titulo-login">
    <Link to="/" className="marca">Level Up Gamer</Link>
    <img className="auth-ilustracion" src="/img/login-logo.png" alt="" />
    <h1 id="titulo-login">Iniciar sesión</h1>
    <p>Vuelve al juego con tu cuenta.</p>
    {location.state?.registrado && <p role="status">Registro exitoso. Ya puedes iniciar sesión.</p>}
    <form onSubmit={enviar} noValidate>
      <Campo nombre="correo" etiqueta="Correo electrónico" type="email" autoComplete="username" value={datos.correo} onChange={cambiar} error={errores.correo} required />
      <Campo nombre="password" etiqueta="Contraseña" type="password" autoComplete="current-password" value={datos.password} onChange={cambiar} error={errores.password} required />
      {mensaje && <p role="alert" className="error">{mensaje}</p>}
      <button type="submit">Ingresar</button>
    </form>
    <p>¿No tienes cuenta? <Link to="/registro">Regístrate</Link></p>
    <p className="nota">Demostración local: utiliza datos y contraseñas de prueba.</p>
  </section></main>;
}
