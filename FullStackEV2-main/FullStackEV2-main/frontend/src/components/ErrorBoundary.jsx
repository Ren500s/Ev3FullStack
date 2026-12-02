import { Component } from "react";
export default class ErrorBoundary extends Component {
  state = { error: null };
  static getDerivedStateFromError(error) {
    return { error };
  }
  render() {
    return this.state.error ? (
      <main className="container py-5">
        <section className="gamer-panel">
          <h1>No se pudo cargar la página</h1>
          <p role="alert">{this.state.error.message}</p>
          <button
            className="btn btn-gamer"
            onClick={() => window.location.reload()}
          >
            Reintentar
          </button>{" "}
          <a href="/login">Volver al login</a>
        </section>
      </main>
    ) : (
      this.props.children
    );
  }
}
