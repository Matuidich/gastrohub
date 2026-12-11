import { createContext } from "react";
import type { LoginCredentials, User } from "../types/auth";

interface AuthContextValue {
  user: User | null;
  token: string;
  loading: boolean;
  sessionError: string;
  retrySession: () => void;
  login: (credentials: LoginCredentials) => Promise<User>;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
