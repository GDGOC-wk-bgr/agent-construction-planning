import { useEffect, useState, useRef, type ReactNode, type FormEvent } from "react";
import { AppShell } from "../../components";
import { apiRequest, getApiErrorMessage } from "../../lib/api/client";
import { useBackendSession } from "../../lib/api/BackendSessionContext";
import { formatRupiah } from "../../lib/format";
import { FolderOpen, RefreshCw } from "lucide-react";

export const money = (value?: number | string | null) =>
  value == null || value === "" ? "Belum tersedia" : formatRupiah(Number(value));
export const fields = (e: FormEvent<HTMLFormElement>) => {
  e.preventDefault();
  return Object.fromEntries(
    Array.from(new FormData(e.currentTarget), ([k, v]) => [k, String(v).trim()]),
  ) as Record<string, string>;
};
export function useProject() {
  const session = useBackendSession();
  const project = session.projects.find((p) => p.id === session.activeProjectId);
  const role = project?.current_user_role;
  return {
    ...session,
    project,
    base: project ? "/projects/" + project.id : "",
    canWrite: ["OWNER", "PROJECT_MANAGER", "PROCUREMENT_STAFF"].includes(role ?? ""),
    canManage: role === "OWNER" || role === "PROJECT_MANAGER",
    owner: role === "OWNER",
  };
}
export function useData<T>(path: string | null) {
  const [result, set] = useState<{ path: string; data?: T; error?: string; version: number }>();
  const [version, refresh] = useState(0);
  useEffect(() => {
    if (!path) return;
    const controller = new AbortController();
    apiRequest<T>(path, { signal: controller.signal })
      .then((data) => {
        if (!controller.signal.aborted) set({ data, path, version });
      })
      .catch((err) => {
        if (!controller.signal.aborted) set({ error: getApiErrorMessage(err), path, version });
      });
    return () => controller.abort();
  }, [path, version]);
  const fresh = result?.path === path ? result : undefined;
  const retry = () => refresh((x) => x + 1);
  const status =
    path && fresh?.version !== version ? (
      <p role="status" className="plan-info">
        Memuat data…
      </p>
    ) : fresh?.error ? (
      <p className="plan-error" role="alert">
        {fresh.error}{" "}
        <button className="tm-btn tm-btn-secondary" onClick={retry}>
          <RefreshCw size={14} /> Coba lagi
        </button>
      </p>
    ) : null;
  return { data: fresh?.data, retry, status };
}
export function useAction() {
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [note, setNote] = useState("");
  const lock = useRef(false);
  async function run(fn: () => Promise<void>, success = "") {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setError("");
    setNote("");
    try {
      await fn();
      setNote(success);
    } catch (e) {
      setError(e instanceof Error ? e.message : getApiErrorMessage(e));
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  return {
    run,
    busy,
    feedback: error ? (
      <p role="alert" className="plan-error">
        {error}
      </p>
    ) : note ? (
      <p role="status" className="plan-info">
        {note}
      </p>
    ) : null,
  };
}
export function Screen({
  id,
  title,
  subtitle,
  children,
  actions,
  overview,
  global = false,
}: {
  id: string;
  title: string;
  subtitle?: string;
  children: ReactNode;
  actions?: ReactNode;
  overview?: ReactNode;
  global?: boolean;
}) {
  const { project, canWrite } = useProject();
  return (
    <AppShell
      activeNavId={id}
      topbarTitle={global ? "Ruang kerja" : (project?.name ?? "Proyek")}
      onNotificationsClick={() => {
        window.location.hash = "/monitoring/notifications";
      }}
    >
      <div className="plan plan-stack">
        <header className={overview ? "workspace-hero" : "plan-head page-heading"}>
          {overview && <div className="site-art" aria-hidden="true" />}
          <div className="heading-copy">
            <h1>{title}</h1>
            {subtitle && <p className="plan-muted">{subtitle}</p>}
          </div>
          {(global || project) && actions}
          {overview}
        </header>
        {!global && !project ? (
          <div className="plan-panel plan-stack project-required">
            <FolderOpen size={32} aria-hidden="true" />
            <h2>Belum ada proyek aktif</h2>
            <a href="#/projects">Pilih atau buat proyek</a>
          </div>
        ) : (
          <>
            {!global && !canWrite && (
              <p className="plan-info">Mode baca. Hubungi pemilik proyek untuk mengubah data.</p>
            )}
            {children}
          </>
        )}
      </div>
    </AppShell>
  );
}
export function Metrics({ items }: { items: Record<string, ReactNode> }) {
  return (
    <div className="plan-metrics">
      {Object.entries(items).map(([label, value]) => (
        <div key={label} className="plan-panel">
          <small>{label}</small>
          <strong>{value}</strong>
        </div>
      ))}
    </div>
  );
}
export function Details({ data }: { data: Record<string, unknown> }) {
  return (
    <dl className="plan-details">
      {Object.entries(data).map(([k, v]) => (
        <div key={k}>
          <dt>{k.replaceAll("_", " ")}</dt>
          <dd>
            {v == null || v === ""
              ? "Belum tersedia"
              : typeof v === "object"
                ? JSON.stringify(v)
                : String(v)}
          </dd>
        </div>
      ))}
    </dl>
  );
}
export function saveFile(name: string, body: string, type = "text/csv") {
  const a = document.createElement("a"),
    url = URL.createObjectURL(new Blob([body], { type: type + ";charset=utf-8" }));
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
