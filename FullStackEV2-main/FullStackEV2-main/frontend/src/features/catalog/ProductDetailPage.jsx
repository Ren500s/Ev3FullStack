import { Link, useParams } from 'react-router-dom';
import { useApi } from '../../services/useApi';
import ProductGrid from '../store/ProductGrid';

export default function ProductDetailPage() {
  const { id } = useParams();
  const { datos: product, error, cargando } = useApi(`/productos/${encodeURIComponent(id)}`);
  return <main id="store-main" className="container py-5">
    <h1>{cargando ? 'Cargando producto…' : product ? 'Detalle del producto' : 'Producto no disponible'}</h1>
    {product ? <ProductGrid products={[product]} /> : error && <p role="alert">{error}</p>}
    <Link className="d-inline-block mt-4" to="/productos">Volver al catálogo</Link>
  </main>;
}
