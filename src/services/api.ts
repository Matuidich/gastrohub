const apiUrl = (import.meta.env.VITE_API_URL || "http://localhost:3001/api").replace(/\/+$/, "");

export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export async function api<T>(path: string, token: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  headers.set("Authorization", "Bearer " + token);
  if (options.body) headers.set("Content-Type", "application/json");

  let response;
  try {
    response = await fetch(apiUrl + path, { ...options, headers });
  } catch (error) {
    if (options.signal?.aborted) throw error;
    throw new Error("No se pudo conectar con la API de GastroHub. Verifica que el backend esté en ejecución.", { cause: error });
  }

  if (!response.ok) {
    const error = await response.json().catch(() => null);
    throw new ApiError(error?.message ?? "La solicitud no pudo completarse.", response.status);
  }
  return response.status === 204 ? (undefined as T) : response.json();
}

export function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : "No se pudo completar la operación.";
}
