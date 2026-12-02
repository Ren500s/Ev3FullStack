import { useId, useState } from "react";
export default function QuantityControl({ item, onChange }) {
  const [draft, setDraft] = useState(String(item.cantidad));
  const [error, setError] = useState("");
  const errorId = useId();
  function step(delta) {
    const value = Number(draft);
    const base =
      draft.trim() && Number.isSafeInteger(value) && value > 0
        ? value
        : item.cantidad;
    onChange(base + delta);
  }
  function commit() {
    const quantity = Number(draft);
    if (!draft.trim() || !Number.isSafeInteger(quantity) || quantity < 1) {
      setError("La cantidad debe ser un número entero mayor a 0.");
      setDraft(String(item.cantidad));
    } else {
      setError("");
      if (quantity !== item.cantidad) onChange(quantity);
    }
  }
  return (
    <>
      <div className="cantidad">
        <span>Cantidad:</span>
        <button
          className="btn btn-outline-gamer"
          type="button"
          aria-label={`Disminuir ${item.nombre}`}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => step(-1)}
        >
          −
        </button>
        <input
          className={`form-control ${error ? "is-invalid" : ""}`}
          aria-label={`Cantidad de ${item.nombre}`}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          type="number"
          min="1"
          step="1"
          value={draft}
          onChange={(event) => {
            setDraft(event.target.value);
            setError("");
          }}
          onBlur={commit}
          onKeyDown={(event) => {
            if (event.key === "Enter") event.currentTarget.blur();
          }}
        />
        <button
          className="btn btn-outline-gamer"
          type="button"
          aria-label={`Aumentar ${item.nombre}`}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => step(1)}
        >
          +
        </button>
      </div>
      {error && (
        <p id={errorId} className="text-danger" role="alert">
          {error}
        </p>
      )}
    </>
  );
}
