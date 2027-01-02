"use client";
import {
  Fragment,
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
  type ReactNode,
} from "react";
import {
  apiRequest,
  ApiError,
  getApiErrorMessage,
  getStoredToken,
  setStoredToken,
  getStoredProjectId,
  setStoredProjectId,
} from "./client";
import { LogOut } from "lucide-react";
import { SignIn } from "../../features/planning/SignIn";
export interface BackendUser {
  id: string;
  email: string;
  full_name: string;
  persona: "HOMEOWNER" | "CONTRACTOR";
}
export interface LocationInfo {
  address: string;
  city?: string;
  province?: string;
  latitude?: string;
  longitude?: string;
  source?: string;
  captured_at?: string;
}
export interface BackendProject {
  id: string;
  name: string;
  status: string;
  project_type: string;
  organization_id: string | null;
  current_user_role: string | null;
  location?: LocationInfo | null;
  total_budget: string | null;
  updated_at: string;
  start_date: string | null;
  target_end_date: string | null;
}
type Profile = { user: BackendUser; workspaces: { id: string; name: string; role: string }[] };
type Session = Profile & {
  projects: BackendProject[];
  activeProjectId: string | null;
  isConnected: boolean;
  isConnecting: boolean;
  select: (id: string) => void;
  reload: (id?: string) => Promise<void>;
  updateUser: (user: BackendUser) => void;
  logout: () => void;
};
const Context = createContext<Session | null>(null);
export function useBackendSession() {
  const data = useContext(Context);
  if (!data) throw Error("Session unavailable");
  return data;
}
export function BackendSessionProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<(Profile & { projects: BackendProject[] }) | null>(null);
  const [id, setId] = useState<string | null>(null),
    [error, setError] = useState(""),
    [loading, setLoading] = useState(true);
  const serial = useRef(0);
  const logout = useCallback(() => {
    serial.current++;
    setStoredToken(null);
    setStoredProjectId(null);
    setId(null);
    setData(null);
    setError("");
    setLoading(false);
    window.location.hash = "/";
  }, []);
  const reload = useCallback(
    async (preferred?: string) => {
      const request = ++serial.current,
        token = getStoredToken();
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const [profile, projects] = await Promise.all([
          apiRequest<Profile>("/auth/me", { token }),
          apiRequest<BackendProject[]>("/projects", { token }),
        ]);
        if (serial.current !== request) return;
        const saved = preferred ?? getStoredProjectId(),
          next = projects.find((p) => p.id === saved)?.id ?? projects[0]?.id ?? null;
        setStoredProjectId(next);
        setId(next);
        setData({ ...profile, projects });
        setError("");
      } catch (err) {
        if (request !== serial.current) return;
        if (err instanceof ApiError && err.status === 401) logout();
        else setError(getApiErrorMessage(err));
      } finally {
        if (serial.current === request) setLoading(false);
      }
    },
    [logout],
  );
  useEffect(() => {
    let live = true;
    const expired = () => logout();
    window.addEventListener("tm:expired", expired);
    const changed = (e: StorageEvent) => {
      if (e.key === "tm_access_token" || e.key === null) window.location.reload();
    };
    window.addEventListener("storage", changed);
    void Promise.resolve().then(() => {
      if (live) void reload();
    });
    return () => {
      live = false;
      window.removeEventListener("tm:expired", expired);
      window.removeEventListener("storage", changed);
    };
  }, [reload, logout]);
  if (loading)
    return (
      <p className="plan-state" role="status">
        Membuka ruang kerja…
      </p>
    );
  if (error)
    return (
      <div className="plan-state">
        <p role="alert">{error}</p>
        <button className="tm-btn tm-btn-primary" onClick={() => reload()}>
          Coba lagi
        </button>{" "}
        <button className="tm-btn tm-btn-secondary" onClick={logout}>
          Keluar
        </button>
      </div>
    );
  if (!data)
    return (
      <SignIn
        onSuccess={() => {
          setLoading(true);
          void reload();
        }}
      />
    );
  function select(next: string) {
    if (data?.projects.some((p) => p.id === next)) {
      setStoredProjectId(next);
      setId(next);
    }
  }
  return (
    <Context.Provider
      value={{
        ...data,
        activeProjectId: id,
        isConnected: true,
        isConnecting: false,
        select,
        updateUser(user) {
          setData((session) => session?.user.id === user.id ? { ...session, user } : session);
        },
        reload,
        logout,
      }}
    >
      <Fragment key={data.user.id + id}>{children}</Fragment>
    </Context.Provider>
  );
}
export function SessionControls() {
  const { user, projects, activeProjectId, select, logout } = useBackendSession();
  return (
    <div className="plan-session">
      {projects.length > 0 && (
        <select
          aria-label="Proyek aktif"
          value={activeProjectId ?? ""}
          onChange={(e) => select(e.target.value)}
        >
          {projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      )}
      <span className="plan-avatar" aria-hidden="true">
        {user.full_name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase()}
      </span>
      <button
        type="button"
        aria-label="Keluar"
        className="tm-btn tm-btn-ghost tm-btn-sm session-exit"
        title={user.email}
        onClick={logout}
      >
        <LogOut size={16} aria-hidden="true" /> <span>Keluar</span>
      </button>
    </div>
  );
}
