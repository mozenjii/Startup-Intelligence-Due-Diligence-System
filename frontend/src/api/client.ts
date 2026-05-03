import { demoUsers } from "../data/mockData";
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
      return JSON.parse(raw) as User;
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

export async function login(username: string, password: string): Promise<User> {
  try {
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: buildHeaders(),
      body: JSON.stringify({ username, password }),
    });

    if (response.ok) {
      const payload = (await response.json()) as LoginResponse;
      return {
        user_id: payload.user.user_id ?? (payload.user.role === "admin" ? 1 : 2),
        username: payload.user.username,
        role: payload.user.role,
        token: payload.token,
      };
    }
  } catch {
    // The demo fallback keeps the interface usable before SQL Server is running.
  }

  const demoUser = demoUsers[username as keyof typeof demoUsers];
  if (!demoUser || demoUser.password !== password) {
    throw new Error("Invalid username or password");
  }

  return {
    user_id: demoUser.role === "admin" ? 1 : 2,
    username,
    role: demoUser.role,
    token: `demo-token-${username}`,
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
