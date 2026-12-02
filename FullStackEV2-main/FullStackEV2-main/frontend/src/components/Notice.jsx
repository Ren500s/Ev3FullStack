export default function Notice({ children, error = false }) {
  return children ? (
    <div
      className={`alert ${error ? "alert-danger" : "alert-success"}`}
      role={error ? "alert" : "status"}
    >
      {children}
    </div>
  ) : null;
}
