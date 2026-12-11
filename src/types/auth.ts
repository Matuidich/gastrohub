export type Role = "admin" | "guest";

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface LoginResponse {
  id: number;
  username: string;
  firstName: string;
  lastName: string;
  accessToken: string;
  refreshToken: string;
}

export interface User {
  id: number;
  username: string;
  firstName: string;
  lastName: string;
  role: Role;
}

export interface AuthSession {
  user: User;
  accessToken: string;
}