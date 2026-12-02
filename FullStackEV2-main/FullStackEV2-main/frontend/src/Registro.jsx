import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Campo from './Campo';
import { comunas, registrarUsuario, validarRegistro } from './auth';
const inicial = { nombre: '', apellidos: '', rut: '', correo: '', password: '', confirmarPassword: '', fechaNacimiento: '', region: '', comuna: '', direccion: '' };
const campos = [
  ['nombre', 'Nombre', 'text', 'given-name'], ['apellidos', 'Apellidos', 'text', 'family-name'],
  ['rut', 'RUT sin puntos ni guion', 'text', 'off'], ['correo', 'Correo electrónico', 'email', 'email'],
  ['password', 'Contraseña', 'password', 'new-password'], ['confirmarPassword', 'Confirmar contraseña', 'password', 'new-password'],
  ['fechaNacimiento', 'Fecha de nacimiento', 'date', 'bday'], ['direccion', 'Dirección', 'text', 'street-address'],
];
export default function Registro() {
  const [datos, setDatos] = useState(inicial);
  const [errores, setErrores] = useState({});
  const [mensaje, setMensaje] = useState('');
  const navigate = useNavigate();
  function cambiar(e) {
    const { name, value } = e.target;
    const nuevos = { ...datos, [name]: value, ...(name === 'region' ? { comuna: '' } : {}) };
    setDatos(nuevos); setMensaje('');
    if (Object.keys(errores).length) setErrores(validarRegistro(nuevos));
  }
  async function enviar(e) {
    e.preventDefault();
    const errores = validarRegistro(datos); setErrores(errores); setMensaje('');
    if (Object.keys(errores).length) { e.currentTarget.querySelector(`[name="${Object.keys(errores)[0]}"]`)?.focus(); return; }
    try { await registrarUsuario(datos); navigate('/login', { replace: true, state: { registrado: true } }); }
    catch (error) { setMensaje(error.message); }
  }
  return <main className="auth-page registro-page"><section className="auth-card" aria-labelledby="titulo-registro">
    <Link to="/" className="marca">Level Up Gamer</Link>
    <img className="auth-ilustracion" src="/img/registro-dragon.png" alt="" />
    <h1 id="titulo-registro">Crea tu cuenta</h1>
    <p>Todos los campos son obligatorios. Registro para mayores de 18 años.</p>
    <form onSubmit={enviar} noValidate>
      <div className="registro-grid">{campos.map(([nombre, etiqueta, type, autoComplete]) => <Campo key={nombre} nombre={nombre} etiqueta={etiqueta} type={type} autoComplete={autoComplete} value={datos[nombre]} onChange={cambiar} error={errores[nombre]} required />)}
      {['region', 'comuna'].map(nombre => <div className="campo" key={nombre}>
        <label htmlFor={nombre}>{nombre === 'region' ? 'Región' : 'Comuna'}</label>
        <select id={nombre} name={nombre} value={datos[nombre]} onChange={cambiar} disabled={nombre === 'comuna' && !datos.region} required aria-invalid={!!errores[nombre]} aria-describedby={errores[nombre] ? `${nombre}-error` : undefined}>
          <option value="">Selecciona {nombre === 'region' ? 'región' : 'comuna'}</option>
          {(nombre === 'region' ? Object.keys(comunas) : comunas[datos.region] || []).map(valor => <option key={valor}>{valor}</option>)}
        </select>{errores[nombre] && <p className="error" id={`${nombre}-error`}>{errores[nombre]}</p>}
      </div>)}</div>
      <p className="nota">Correo @duoc.cl, @profesor.duoc.cl o @gmail.com. Contraseña de 4 a 10 caracteres.</p>
      {mensaje && <p role="alert" className="error">{mensaje}</p>}
      <button type="submit">Registrarse</button>
    </form>
    <p>¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link></p>
    <p className="nota">Demostración local: utiliza datos y contraseñas de prueba.</p>
  </section></main>;
}
