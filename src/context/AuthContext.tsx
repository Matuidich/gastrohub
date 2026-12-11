import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import type { AuthSession, LoginCredentials } from "../types/auth";
import { login as loginRequest, getCurrentUser } from "../services/authService";
import { ApiError, errorMessage } from "../services/api";
import { AuthContext } from "./authContextValue";

const storageKey = "accessToken";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [savedToken, setSavedToken] = useState(() => localStorage.getItem(storageKey));
  const [session, setSession] = useState<AuthSession | null>(null);
  const [loading, setLoading] = useState(Boolean(savedToken));
  const [sessionError, setSessionError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!savedToken) return;
    const controller = new AbortController();
    getCurrentUser(savedToken, controller.signal)
      .then((user) => {
        if (!controller.signal.aborted) setSession({ user, accessToken: savedToken });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        if (error instanceof ApiError && error.status === 401) {
          localStorage.removeItem(storageKey);
          setSavedToken(null);
        } else {
          setSessionError(errorMessage(error));
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [savedToken, attempt]);

  function retrySession() {
    setSessionError("");
    setLoading(true);
    setAttempt((previous) => previous + 1);
  }

  async function login(credentials: LoginCredentials) {
    const nextSession = await loginRequest(credentials);
    localStorage.setItem(storageKey, nextSession.accessToken);
    setSavedToken(null);
    setSessionError("");
    setSession(nextSession);
    return nextSession.user;
  }

  function logout() {
    localStorage.removeItem(storageKey);
    setSavedToken(null);
    setSession(null);
    setSessionError("");
    setLoading(false);
  }

  return (
    <AuthContext.Provider value={{
      user: session?.user ?? null, token: session?.accessToken ?? "", loading, sessionError,
      retrySession, login, logout,
    }}>
      {children}
    </AuthContext.Provider>
  );
}
