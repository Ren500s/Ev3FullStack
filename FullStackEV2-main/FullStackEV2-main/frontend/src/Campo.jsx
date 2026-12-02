import { useState } from 'react';
export default function Campo({ nombre, etiqueta, error, type = 'text', ...props }) {
  const [visible, setVisible] = useState(false);
  return <div className="campo">
    <label htmlFor={nombre}>{etiqueta}</label>
    <div className="entrada"><input id={nombre} name={nombre} type={type === 'password' && visible ? 'text' : type} aria-invalid={!!error} aria-describedby={error ? `${nombre}-error` : undefined} {...props} />
    {type === 'password' && <button className="mostrar" type="button" aria-label={`${visible ? 'Ocultar' : 'Mostrar'} ${etiqueta.toLowerCase()}`} aria-pressed={visible} onClick={() => setVisible(!visible)}>{visible ? 'Ocultar' : 'Mostrar'}</button>}</div>
    {error && <p className="error" id={`${nombre}-error`}>{error}</p>}
  </div>;
}
