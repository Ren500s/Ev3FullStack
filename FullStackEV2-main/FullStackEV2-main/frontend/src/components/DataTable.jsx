import { useState } from "react";
export default function DataTable({
  columns,
  items,
  noun,
  onEdit,
  onDelete,
  renderDetails,
  searchableValues,
}) {
  const [query, setQuery] = useState("");
  const filtered = items
    .map((record, index) => ({ record, index }))
    .filter(({ record }) =>
      searchableValues(record).some((value) =>
        String(value ?? "")
          .toLocaleLowerCase("es-CL")
          .includes(query.trim().toLocaleLowerCase("es-CL")),
      ),
    );
  return (
    <section aria-label={`Listado de ${noun}`}>
      <label className="form-label" htmlFor={`search-${noun}`}>
        Buscar {noun}
      </label>
      <input
        className="form-control mb-3"
        id={`search-${noun}`}
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      <div className="table-responsive">
        <table className="table">
          <caption className="muted">
            {filtered.length} de {items.length} registros
          </caption>
          <thead>
            <tr>
              {columns.map((column) => (
                <th scope="col" key={column.key}>
                  {column.label}
                </th>
              ))}
              <th scope="col">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(({ record, index }) => (
              <tr key={index}>
                {columns.map((column) => (
                  <td key={column.key}>
                    {column.render
                      ? column.render(record)
                      : record[column.key] || "—"}
                  </td>
                ))}
                <td>
                  {onEdit && onDelete && <div className="actions">
                    <button
                      className="btn btn-sm btn-outline-gamer"
                      onClick={() => onEdit(record, index)}
                      aria-label={`Editar ${record.nombre}`}
                    >
                      Editar
                    </button>
                    <button
                      className="btn btn-sm btn-danger-outline"
                      onClick={() => onDelete(record, index)}
                      aria-label={`Eliminar ${record.nombre}`}
                    >
                      Eliminar
                    </button>
                  </div>}
                  {renderDetails && (
                    <details className="mt-2">
                      <summary>Ver detalle</summary>
                      <div className="product-summary mt-2">
                        {renderDetails(record)}
                      </div>
                    </details>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!filtered.length && (
        <p className="muted">
          {items.length
            ? "No hay resultados para la búsqueda."
            : "No hay registros."}
        </p>
      )}
    </section>
  );
}
