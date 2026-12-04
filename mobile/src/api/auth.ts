import { api } from "./client";

export type User = { email: string; name: string };

export function login(email: string, password: string) {
  return api<{ token: string; user: User }>("/auth/login", {
    method: "POST",
    body: { email, password },
  });
}

export function getMe() {
  return api<{ user: User }>("/auth/me");
}

export function logout() {
  return api<null>("/auth/logout", { method: "POST" });
}
