import { demoUsers } from "../data/mockData";
import type { Role, User } from "../types";

const SESSION_KEY = "sids.session";

type LoginResponse = {
  token: string;
  user: {
    username: string;
    role: Role;
  };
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

export async function login(username: string, password: string): Promise<User> {
  try {
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });

    if (response.ok) {
      const payload = (await response.json()) as LoginResponse;
      return {
        username: payload.user.username,
        role: payload.user.role,
        token: payload.token,
      };
    }
  } catch {
    // Local demo fallback keeps the frontend reviewable before backend data is live.
  }

  const demoUser = demoUsers[username as keyof typeof demoUsers];
  if (!demoUser || demoUser.password !== password) {
    throw new Error("Invalid username or password");
  }

  return {
    username,
    role: demoUser.role,
    token: `demo-token-${username}`,
  };
}

export async function getJson<T>(endpoint: string, fallback: T): Promise<T> {
  try {
    const response = await fetch(endpoint);
    if (!response.ok) return fallback;
    return (await response.json()) as T;
  } catch {
    return fallback;
  }
}
