import { useApi } from '../../services/useApi';
import { money } from '../../services/money';
import DataTable from '../../components/DataTable';
import Notice from '../../components/Notice';

const columnas = [
  { key: 'id', label: 'Orden' },
  { key: 'cliente', label: 'Cliente' },
  { key: 'fecha', label: 'Fecha', render: orden => new Date(orden.fecha).toLocaleString('es-CL') },
  { key: 'total', label: 'Total', render: orden => money(orden.total) },
  { key: 'estado', label: 'Estado' },
];

export default function OrdenesPage() {
  const { datos, error, cargando } = useApi('/ordenes', true);
  return <>
    <header className="admin-header"><h1>Órdenes</h1></header>
    <Notice error>{error}</Notice>
    {cargando ? <p role="status">Cargando órdenes…</p> : <DataTable
      items={datos || []} columns={columnas} noun="órdenes"
      searchableValues={orden => [orden.id, orden.cliente, orden.estado]}
      renderDetails={orden => <>
        <p>{orden.correo} · {orden.direccion}</p>
        <ul>{orden.productos.map(item => <li key={item.nombre}>
          {item.nombre} × {item.cantidad} · {money(item.precio)}
        </li>)}</ul>
      </>}
    />}
  </>;
}
