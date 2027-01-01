"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  API_BASE_URL,
  ApiError,
  apiRequest,
  getStoredProjectId,
  getStoredToken,
  setStoredProjectId,
  setStoredToken,
} from "./client";

export interface BackendUser {
  id: string;
  email: string;
  full_name: string;
  persona: "HOMEOWNER" | "CONTRACTOR";
}

export interface BackendProject {
  id: string;
  name: string;
  status: string;
  location?: string | null;
  current_user_role?: string | null;
}

interface BackendSessionContextValue {
  token: string | null;
  user: BackendUser | null;
  projects: BackendProject[];
  activeProjectId: string | null;
  activeProject: BackendProject | null;
  isConnected: boolean;
  isConnecting: boolean;
  connectionError: string | null;
  modalOpen: boolean;
  setModalOpen: (open: boolean) => void;
  loginWithPassword: (email: string, password: string) => Promise<boolean>;
  connectWithToken: (token: string) => Promise<boolean>;
  selectProject: (projectId: string) => void;
  disconnect: () => void;
  refreshSession: () => Promise<void>;
}

const BackendSessionContext = createContext<BackendSessionContextValue | null>(null);

export function BackendSessionProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<BackendUser | null>(null);
  const [projects, setProjects] = useState<BackendProject[]>([]);
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [isConnecting, setIsConnecting] = useState(true);
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const loadProfileAndProjects = useCallback(async (authToken: string) => {
    setIsConnecting(true);
    setConnectionError(null);
    try {
      const [me, projectList] = await Promise.all([
        apiRequest<BackendUser>("/auth/me", { token: authToken }),
        apiRequest<BackendProject[]>("/projects", { token: authToken }),
      ]);
      setUser(me);
      setProjects(projectList);
      setToken(authToken);
      setStoredToken(authToken);

      const savedPid = getStoredProjectId();
      const matched = projectList.find((p) => p.id === savedPid) ?? projectList[0] ?? null;
      const nextPid = matched ? matched.id : null;
      setActiveProjectId(nextPid);
      setStoredProjectId(nextPid);
      return true;
    } catch (err) {
      const msg =
        err instanceof ApiError
          ? err.detail
          : `Gagal memverifikasi sesi ke ${API_BASE_URL}`;
      setConnectionError(msg);
      if (err instanceof ApiError && err.status === 401) {
        setStoredToken(null);
        setToken(null);
        setUser(null);
      }
      return false;
    } finally {
      setIsConnecting(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    const loginDemo = async () => {
      const demoEmail =
        process.env.NEXT_PUBLIC_API_DEMO_EMAIL || "daffa@tendermate.id";
      const demoPassword =
        process.env.NEXT_PUBLIC_API_DEMO_PASSWORD || "TenderMate123!";
      const loginRes = await apiRequest<{ access_token: string }>("/auth/login", {
        method: "POST",
        token: null,
        body: { email: demoEmail, password: demoPassword },
      });
      setStoredToken(loginRes.access_token);
      return loginRes.access_token;
    };

    const fetchSession = async (authToken: string) => {
      return Promise.all([
        apiRequest<BackendUser>("/auth/me", { token: authToken }),
        apiRequest<BackendProject[]>("/projects", { token: authToken }),
      ]);
    };

    (async () => {
      try {
        let authToken = getStoredToken();
        if (!authToken) {
          authToken = await loginDemo();
        }
        let me: BackendUser;
        let projectList: BackendProject[];
        try {
          [me, projectList] = await fetchSession(authToken);
        } catch (err) {
          if (err instanceof ApiError && err.status === 401) {
            setStoredToken(null);
            authToken = await loginDemo();
            [me, projectList] = await fetchSession(authToken);
          } else {
            throw err;
          }
        }
        if (cancelled) return;
        setUser(me);
        setProjects(projectList);
        setToken(authToken);
        const savedPid = getStoredProjectId();
        const matched = projectList.find((p) => p.id === savedPid) ?? projectList[0] ?? null;
        const nextPid = matched ? matched.id : null;
        setActiveProjectId(nextPid);
        setStoredProjectId(nextPid);
      } catch (err) {
        if (cancelled) return;
        if (err instanceof ApiError && err.status === 401) {
          setStoredToken(null);
        }
      } finally {
        if (!cancelled) {
          setIsConnecting(false);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const loginWithPassword = useCallback(
    async (email: string, password: string) => {
      setIsConnecting(true);
      setConnectionError(null);
      try {
        const res = await apiRequest<{ access_token: string }>("/auth/login", {
          method: "POST",
          token: null,
          body: { email: email.trim(), password },
        });
        const ok = await loadProfileAndProjects(res.access_token);
        if (ok) setModalOpen(false);
        return ok;
      } catch (err) {
        const msg = err instanceof ApiError ? err.detail : "Login gagal.";
        setConnectionError(msg);
        setIsConnecting(false);
        return false;
      }
    },
    [loadProfileAndProjects]
  );

  const connectWithToken = useCallback(
    async (rawToken: string) => {
      const trimmed = rawToken.trim();
      if (!trimmed) {
        setConnectionError("Token akses wajib diisi.");
        return false;
      }
      const ok = await loadProfileAndProjects(trimmed);
      if (ok) setModalOpen(false);
      return ok;
    },
    [loadProfileAndProjects]
  );

  const selectProject = useCallback((projectId: string) => {
    setActiveProjectId(projectId);
    setStoredProjectId(projectId);
  }, []);

  const disconnect = useCallback(() => {
    setStoredToken(null);
    setStoredProjectId(null);
    setToken(null);
    setUser(null);
    setProjects([]);
    setActiveProjectId(null);
    setConnectionError(null);
  }, []);

  const refreshSession = useCallback(async () => {
    if (!token) return;
    await loadProfileAndProjects(token);
  }, [token, loadProfileAndProjects]);

  const activeProject = projects.find((p) => p.id === activeProjectId) ?? null;

  return (
    <BackendSessionContext.Provider
      value={{
        token,
        user,
        projects,
        activeProjectId,
        activeProject,
        isConnected: Boolean(token && user),
        isConnecting,
        connectionError,
        modalOpen,
        setModalOpen,
        loginWithPassword,
        connectWithToken,
        selectProject,
        disconnect,
        refreshSession,
      }}
    >
      {children}
    </BackendSessionContext.Provider>
  );
}

export function useBackendSession(): BackendSessionContextValue {
  const ctx = useContext(BackendSessionContext);
  if (!ctx) {
    return {
      token: null,
      user: null,
      projects: [],
      activeProjectId: null,
      activeProject: null,
      isConnected: false,
      isConnecting: false,
      connectionError: null,
      modalOpen: false,
      setModalOpen: () => {},
      loginWithPassword: async () => false,
      connectWithToken: async () => false,
      selectProject: () => {},
      disconnect: () => {},
      refreshSession: async () => {},
    };
  }
  return ctx;
}
