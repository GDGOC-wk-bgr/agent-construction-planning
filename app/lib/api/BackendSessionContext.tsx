"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import {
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
  user: BackendUser | null;
  projects: BackendProject[];
  activeProjectId: string | null;
  isConnected: boolean;
  isConnecting: boolean;
}

const DEFAULT_SESSION: BackendSessionContextValue = {
  user: null,
  projects: [],
  activeProjectId: null,
  isConnected: false,
  isConnecting: false,
};

const BackendSessionContext = createContext<BackendSessionContextValue>(DEFAULT_SESSION);

async function loginDemo(): Promise<string> {
  const email = process.env.NEXT_PUBLIC_API_DEMO_EMAIL || "daffa@tendermate.id";
  const password = process.env.NEXT_PUBLIC_API_DEMO_PASSWORD || "TenderMate123!";
  const res = await apiRequest<{ access_token: string }>("/auth/login", {
    method: "POST",
    token: null,
    body: { email, password },
  });
  setStoredToken(res.access_token);
  return res.access_token;
}

function fetchSession(token: string) {
  return Promise.all([
    apiRequest<BackendUser>("/auth/me", { token }),
    apiRequest<BackendProject[]>("/projects", { token }),
  ]);
}

export function BackendSessionProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<BackendUser | null>(null);
  const [projects, setProjects] = useState<BackendProject[]>([]);
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [isConnecting, setIsConnecting] = useState(true);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        let authToken = getStoredToken() ?? (await loginDemo());
        let session: [BackendUser, BackendProject[]];
        try {
          session = await fetchSession(authToken);
        } catch (err) {
          if (!(err instanceof ApiError && err.status === 401)) throw err;
          setStoredToken(null);
          authToken = await loginDemo();
          session = await fetchSession(authToken);
        }
        if (cancelled) return;
        const [me, projectList] = session;
        const savedPid = getStoredProjectId();
        const nextPid = (projectList.find((p) => p.id === savedPid) ?? projectList[0])?.id ?? null;
        setUser(me);
        setProjects(projectList);
        setActiveProjectId(nextPid);
        setStoredProjectId(nextPid);
      } catch (err) {
        if (!cancelled && err instanceof ApiError && err.status === 401) {
          setStoredToken(null);
        }
      } finally {
        if (!cancelled) setIsConnecting(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <BackendSessionContext.Provider
      value={{
        user,
        projects,
        activeProjectId,
        isConnected: Boolean(user),
        isConnecting,
      }}
    >
      {children}
    </BackendSessionContext.Provider>
  );
}

export function useBackendSession(): BackendSessionContextValue {
  return useContext(BackendSessionContext);
}
