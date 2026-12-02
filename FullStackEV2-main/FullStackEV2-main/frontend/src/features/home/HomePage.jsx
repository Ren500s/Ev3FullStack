import { Link } from 'react-router-dom';
import { useApi } from '../../services/useApi';
import { featuredProducts } from '../../data/publicProducts';
import ProductGrid from '../store/ProductGrid';

export default function HomePage() {
  const { datos, error, cargando } = useApi('/productos');
  const destacados = featuredProducts.map(original => datos?.find(item => item.id === original.id)).filter(Boolean);
  return <main id="store-main" className="store-home">
    <section className="container store-hero d-flex align-items-center justify-content-center text-center">
      <div className="store-hero-content">
        <p className="store-eyebrow">LEVEL-UP GAMER</p>
        <h1>TU PRÓXIMA PARTIDA <span>COMIENZA AQUÍ</span></h1>
        <p>Juegos, consolas y accesorios para gamers. Encuentra todo lo que necesitas para llevar tu experiencia al siguiente nivel.</p>
        <Link className="btn btn-gamer btn-lg" to="/productos">VER PRODUCTOS</Link>
      </div>
    </section>
    <section className="container py-5" aria-labelledby="featured-title">
      <div className="text-center mb-4"><p className="store-eyebrow">CATÁLOGO</p><h2 id="featured-title">NUESTROS PRODUCTOS</h2><p>Explora nuestra selección de juegos, consolas y accesorios para gamers.</p></div>
      {error && <p role="alert">{error}</p>}
      {cargando && <p role="status">Cargando productos…</p>}
      <ProductGrid products={destacados} />
    </section>
  </main>;
}
