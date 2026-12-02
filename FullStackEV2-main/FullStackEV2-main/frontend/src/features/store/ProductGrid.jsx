import { useState } from 'react';
import { Link } from 'react-router-dom';
import { addToCart } from '../../services/cart';
import { money } from '../../services/money';

export default function ProductGrid({ products }) {
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  function add(product) {
    setNotice(''); setError('');
    try { addToCart(product); setNotice(`${product.nombre} agregado al carrito.`); }
    catch (cause) { setError(cause.message); }
  }
  return <>
    <div className="store-notice" role="status" aria-live="polite">{notice}</div>
    {error && <p role="alert">{error}</p>}
    <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4">
      {products.map(product => <div className="col" key={product.id}>
        <article className="store-card h-100 d-flex flex-column">
          <Link to={`/productos/${product.id}`} aria-label={`Ver detalle de ${product.nombre}`}><img src={product.imagen} alt={product.nombre} loading="lazy" /></Link>
          <div className="p-4 d-flex flex-column flex-grow-1">
            {product.categoria && <p className="store-category">{product.categoria}</p>}
            <h2 className="h4"><Link to={`/productos/${product.id}`}>{product.nombre}</Link></h2>
            <p className="flex-grow-1">{product.descripcion}</p>
            <p className="store-price">{money(product.precio)} CLP</p>
            <button className="btn btn-gamer" onClick={() => add(product)} aria-label={`Agregar ${product.nombre} al carrito`}>Agregar al carrito</button>
          </div>
        </article>
      </div>)}
    </div>
  </>;
}
