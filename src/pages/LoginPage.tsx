import { useState } from "react";
import type { FormEvent } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { steakImage } from "../assets/steakImage";
import { useAuth } from "../context/useAuth";
import { errorMessage } from "../services/api";

export default function LoginPage() {
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { login, loading } = useAuth();
  const navigate = useNavigate();
  const { state } = useLocation();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const username = String(data.get("username")).trim();
    const password = String(data.get("password"));
    if (username.length < 3 || password.length < 3) {
      setError("Completa el usuario y la contraseña.");
      return;
    }

    setError("");
    setSubmitting(true);
    try {
      const user = await login({ username, password });
      const origin = state?.from;
      const destination = origin === "/menu" || origin === "/pedidos"
        ? origin
        : user.role === "admin" ? "/admin" : "/menu";
      navigate(destination, { replace: true });
    } catch (error) {
      setError(errorMessage(error));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main id="contenido" className="shell page login-page" tabIndex={-1}>
      <div className="login-visual">
        <img {...steakImage} sizes="(max-width: 984px) calc(53.76vw - 45px), 484px"
          alt="Bife con ají, tomates y papas doradas" loading="lazy" decoding="async" />
      </div>
      <form className="panel form-stack login-form" onSubmit={handleSubmit}>
        <div>
          <h1>Iniciar sesión</h1>
          <p>Ingresa con tu cuenta de demostración de DummyJSON.</p>
        </div>
        <label htmlFor="username">Usuario</label>
        <input id="username" name="username" autoComplete="username" minLength={3} maxLength={128} required />
        <label htmlFor="password">Contraseña</label>
        <input id="password" name="password" type="password" autoComplete="current-password" minLength={3} maxLength={128} required />
        {error && <p className="notice notice-error" role="alert">{error}</p>}
        <button className="button primary" type="submit" disabled={loading || submitting}>
          {submitting ? "Ingresando…" : loading ? "Verificando sesión…" : "Ingresar"}
        </button>
      </form>
    </main>
  );
}
