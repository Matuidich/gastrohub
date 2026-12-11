import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <main id="contenido" className="shell page" tabIndex={-1}>
      <p className="eyebrow">Error 404</p>
      <h1>Página no encontrada</h1>
      <Link className="button primary" to="/">Volver al inicio</Link>
    </main>
  );
}
