/**
 * Storefront backend client. Talks to Vercel /api routes and Postgres.
 * The previous Supabase client has been removed.
 */

const TOKEN_KEY = "loja2-session";

export type SessionUser = { id: string; email: string };
export type Session = { user: SessionUser } | null;

type Listener = (event: string, session: Session) => void;
const listeners = new Set<Listener>();

function readStored(): { token: string; user: SessionUser } | null {
  try {
    const raw = localStorage.getItem(TOKEN_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeStored(value: { token: string; user: SessionUser } | null) {
  try {
    if (value) localStorage.setItem(TOKEN_KEY, JSON.stringify(value));
    else localStorage.removeItem(TOKEN_KEY);
  } catch { /* ignore */ }
  const session = value ? { user: value.user } : null;
  listeners.forEach((listener) => listener(value ? "SIGNED_IN" : "SIGNED_OUT", session));
}

function authHeader(): Record<string, string> {
  const token = readStored()?.token;
  return token ? { authorization: `Bearer ${token}` } : {};
}

function endpoint(path: string) {
  if (typeof window === "undefined") return path;
  try {
    return new URL(path, window.location.href).toString();
  } catch {
    return path;
  }
}

async function post(path: string, body: unknown, headers: Record<string, string> = {}) {
  try {
    const res = await fetch(endpoint(path), {
      method: "POST",
      headers: { "content-type": "application/json", ...authHeader(), ...headers },
      body: JSON.stringify(body ?? {}),
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) {
      return { data: null, error: { message: data?.error || res.statusText || "Request failed", status: res.status } };
    }
    return { data, error: null };
  } catch (error) {
    return { data: null, error: { message: error instanceof Error ? error.message : "Request failed" } };
  }
}

export const supabase = {
  rpc(name: string, args?: Record<string, unknown>) {
    return post("/api/rpc", { name, args: args ?? {} });
  },
  functions: {
    invoke(name: string, options?: { body?: unknown; headers?: Record<string, string> }) {
      return post(`/api/fn/${name}`, options?.body ?? {}, options?.headers);
    },
  },
  from(table: string) {
    return {
      insert: (row: Record<string, unknown>) => post("/api/table", { table, row }),
    };
  },
  auth: {
    async getSession() {
      const stored = readStored();
      return { data: { session: stored ? { user: stored.user } : null } };
    },
    async getUser() {
      const stored = readStored();
      return { data: { user: stored?.user ?? null } };
    },
    onAuthStateChange(callback: Listener) {
      listeners.add(callback);
      return { data: { subscription: { unsubscribe: () => listeners.delete(callback) } } };
    },
    async signInWithPassword({ email, password }: { email: string; password: string }) {
      const result = await post("/api/auth/sign-in", { email, password });
      if (result.error) return result;
      writeStored(result.data);
      return { data: { session: { user: result.data.user } }, error: null };
    },
    async signUp({ email, password, options }: { email: string; password: string; options?: { data?: { full_name?: string } } }) {
      const result = await post("/api/auth/sign-up", { email, password, full_name: options?.data?.full_name });
      if (result.error) return result;
      writeStored(result.data);
      return { data: { session: { user: result.data.user } }, error: null };
    },
    async signOut() {
      const token = readStored()?.token;
      writeStored(null);
      if (token) await post("/api/auth/sign-out", { token });
      return { error: null };
    },
    async updateUser({ password }: { password: string }) {
      return post("/api/auth/update-password", { password, token: readStored()?.token });
    },
    async resetPasswordForEmail(email: string) {
      return post("/api/auth/reset", { email });
    },
  },
};
