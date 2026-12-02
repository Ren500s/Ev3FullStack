export default function FormField({
  name,
  label,
  error,
  options,
  multiline = false,
  className = "",
  ...props
}) {
  const control = {
    id: name,
    name,
    "aria-invalid": Boolean(error),
    "aria-describedby": error ? `${name}-error` : undefined,
    className: `${options ? "form-select" : "form-control"} ${error ? "is-invalid" : ""}`,
    ...props,
  };
  return (
    <div className={className}>
      <label className="form-label" htmlFor={name}>
        {label}
      </label>
      {options ? (
        <select {...control}>
          <option value="">Seleccione</option>
          {options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      ) : multiline ? (
        <textarea {...control} />
      ) : (
        <input {...control} />
      )}
      {error && (
        <div className="invalid-feedback" id={`${name}-error`}>
          {error}
        </div>
      )}
    </div>
  );
}
