import type { DataRow, Role, User } from "../types";

const SESSION_KEY = "sids.session";

type LoginResponse = {
  token: string;
  user: {
    user_id?: number;
    username: string;
    role: Role;
  };
};

type ApiEnvelope<T> = {
  data?: T;
  message?: string;
};

export type QueryResult<T> = {
  data: T;
  ok: boolean;
  message?: string;
};

export const sessionStore = {
  read(): User | null {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;

    try {
      const user = JSON.parse(raw) as User;
      if (!user.token || user.token.startsWith("demo-token-")) {
        localStorage.removeItem(SESSION_KEY);
        return null;
      }

      return user;
    } catch {
      localStorage.removeItem(SESSION_KEY);
      return null;
    }
  },
  write(user: User) {
    localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  },
  clear() {
    localStorage.removeItem(SESSION_KEY);
  },
};

const buildHeaders = (token?: string, headers?: HeadersInit) => ({
  "Content-Type": "application/json",
  ...(token ? { Authorization: `Bearer ${token}` } : {}),
  ...headers,
});

function handleUnauthorized() {
  sessionStore.clear();
  window.dispatchEvent(new Event("sids:logout"));
}

export async function login(username: string, password: string): Promise<User> {
  const response = await fetch("/api/auth/login", {
    method: "POST",
    headers: buildHeaders(),
    body: JSON.stringify({ username, password }),
  });

  if (!response.ok) {
    const payload = (await response.json().catch(() => ({}))) as ApiEnvelope<never>;
    throw new Error(payload.message || "Invalid username or password");
  }

  const payload = (await response.json()) as LoginResponse;
  return {
    user_id: payload.user.user_id ?? (payload.user.role === "admin" ? 1 : 2),
    username: payload.user.username,
    role: payload.user.role,
    token: payload.token,
  };
}

export async function queryBackend<T>(
  endpoint: string,
  token: string,
  fallback: T,
  init: RequestInit = {},
): Promise<QueryResult<T>> {
  try {
    const response = await fetch(endpoint, {
      ...init,
      headers: buildHeaders(token, init.headers),
    });
    const payload = (await response.json().catch(() => ({}))) as ApiEnvelope<T>;

    if (!response.ok) {
      if (response.status === 401) {
        handleUnauthorized();
      }
      return { data: fallback, ok: false, message: payload.message || response.statusText };
    }

    return {
      data: payload.data === undefined ? ((payload as unknown) as T) : payload.data,
      ok: true,
      message: payload.message,
    };
  } catch (error) {
    return {
      data: fallback,
      ok: false,
      message: error instanceof Error ? error.message : "Backend request failed",
    };
  }
}

export async function mutateBackend<T>(
  endpoint: string,
  token: string,
  init: RequestInit,
): Promise<ApiEnvelope<T>> {
  const response = await fetch(endpoint, {
    ...init,
    headers: buildHeaders(token, init.headers),
  });
  const payload = (await response.json().catch(() => ({}))) as ApiEnvelope<T>;

  if (!response.ok) {
    if (response.status === 401) {
      handleUnauthorized();
    }
    throw new Error(payload.message || response.statusText || "Request failed");
  }

  return payload;
}

export function normalizeRows(value: unknown): DataRow[] {
  if (Array.isArray(value)) {
    return value as DataRow[];
  }

  if (!value || typeof value !== "object") {
    return [];
  }

  return Object.entries(value as Record<string, unknown>).flatMap(([group, rows]) => {
    if (!Array.isArray(rows)) return [];
    return rows.map((row) => ({ section: group, ...(row as DataRow) }));
  });
}
