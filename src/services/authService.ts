import type { LoginCredentials, LoginResponse, AuthSession, User } from "../types/auth";
import { api } from "./api";

export async function login(credentials: LoginCredentials): Promise<AuthSession> {
  const response = await fetch("https://dummyjson.com/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(credentials),
    signal: AbortSignal.timeout(8000),
  }).catch((error: unknown) => { throw new Error("No se pudo conectar con DummyJSON.", { cause: error }); });

  if ([400, 401, 403].includes(response.status)) throw new Error("Usuario o contraseña incorrectos.");
  if (!response.ok) throw new Error("DummyJSON no está disponible. Intenta nuevamente.");

  const { accessToken }: LoginResponse = await response.json();
  return { user: await getCurrentUser(accessToken), accessToken };
}

export function getCurrentUser(accessToken: string, signal?: AbortSignal) {
  return api<User>("/auth/me", accessToken, { signal });
}
