import { API_URL } from "../config";

/** An error the UI can understand: HTTP status + message + per-field errors. */
export class ApiError extends Error {
  constructor(
    message: string,
    public status: number, // 0 = no response (offline / timeout)
    public fields: Record<string, string[]> = {},
  ) {
    super(message);
  }
}

// The token lives here so every request can use it.
// AuthProvider sets it on login / app start and clears it on logout.
let authToken: string | null = null;
let onUnauthorized: (() => void) | null = null;

export function setAuthToken(token: string | null) {
  authToken = token;
}

/** Called when the server says 401 (session expired), so the app can log out. */
export function setUnauthorizedHandler(handler: (() => void) | null) {
  onUnauthorized = handler;
}

type RequestOptions = {
  method?: "GET" | "POST";
  body?: unknown;
  headers?: Record<string, string>;
  timeoutMs?: number;
};

export async function api<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const { method = "GET", body, headers = {}, timeoutMs = 15_000 } = options;

  // Give up if the server doesn't answer in time
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      signal: controller.signal,
      headers: {
        Accept: "application/json",
        ...(body !== undefined && { "Content-Type": "application/json" }),
        ...(authToken && { Authorization: `Bearer ${authToken}` }),
        ...headers,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(
      "Can't reach the server. Check your connection and try again",
      0,
    );
  } finally {
    clearTimeout(timer);
  }

  // 204 = success with no body
  const data =
    response.status === 204 ? null : await response.json().catch(() => null);

  if (!response.ok) {
    if (response.status === 401 && authToken) onUnauthorized?.();
    throw new ApiError(
      data?.error ?? "Something went wrong",
      response.status,
      data?.fields ?? {},
    );
  }
  return data as T;
}
