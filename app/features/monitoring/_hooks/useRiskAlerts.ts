"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useToast } from "../../../components";
import { ApiError } from "../../../lib/api/client";
import { useBackendSession } from "../../../lib/api/BackendSessionContext";
import {
  acknowledgeRiskAlertApi,
  dismissRiskAlertApi,
  listRiskAlertsApi,
  type RiskAlertKind,
  type RiskAlertRecord,
  type RiskAlertStatus,
  type RiskSeverity,
} from "../../../lib/monitoring/alertsApi";

export function useRiskAlerts() {
  const { showToast } = useToast();
  const { isConnected, isConnecting, activeProjectId, projects } = useBackendSession();
  const canUseBackend = isConnected && projects.length > 0;

  const projectNameMap = useMemo(
    () => new Map(projects.map((p) => [p.id, p.name])),
    [projects]
  );

  const [viewState, setViewState] = useState<"ready" | "loading" | "error">("loading");
  const [alerts, setAlerts] = useState<RiskAlertRecord[]>([]);
  const [search, setSearch] = useState("");
  const [severityFilter, setSeverityFilter] = useState<"all" | RiskSeverity>("all");
  const [projectFilter, setProjectFilter] = useState<string>("all");
  const [kindFilter, setKindFilter] = useState<"all" | RiskAlertKind>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | RiskAlertStatus>("all");

  const [detailAlert, setDetailAlert] = useState<RiskAlertRecord | null>(null);
  const [dismissTarget, setDismissTarget] = useState<RiskAlertRecord | null>(null);

  const loadFromBackend = useCallback(async () => {
    if (!canUseBackend) return;
    setViewState("loading");
    try {
      const targetProjectIds =
        projectFilter !== "all"
          ? [projectFilter]
          : projects.map((p) => p.id);
      const results = await Promise.all(
        targetProjectIds.map((pid) => listRiskAlertsApi(pid, projectNameMap))
      );
      const merged = results
        .flat()
        .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
      setAlerts(merged);
      setViewState("ready");
    } catch (err) {
      setViewState("error");
      showToast({
        tone: "error",
        title: "Gagal memuat peringatan risiko",
        message: err instanceof ApiError ? err.detail : "Terjadi kesalahan saat menghubungi Backend.",
      });
    }
  }, [canUseBackend, projectFilter, projects, projectNameMap, showToast]);

  useEffect(() => {
    if (isConnecting) return;
    let cancelled = false;
    if (!canUseBackend) {
      Promise.resolve().then(() => {
        if (cancelled) return;
        setAlerts([]);
        setViewState("ready");
      });
      return () => {
        cancelled = true;
      };
    }

    const targetProjectIds =
      projectFilter !== "all"
        ? [projectFilter]
        : projects.map((p) => p.id);

    Promise.all(targetProjectIds.map((pid) => listRiskAlertsApi(pid, projectNameMap)))
      .then((results) => {
        if (cancelled) return;
        const merged = results
          .flat()
          .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
        setAlerts(merged);
        setViewState("ready");
      })
      .catch((err) => {
        if (cancelled) return;
        setViewState("error");
        showToast({
          tone: "error",
          title: "Gagal memuat peringatan risiko",
          message: err instanceof ApiError ? err.detail : "Terjadi kesalahan saat menghubungi Backend.",
        });
      });

    return () => {
      cancelled = true;
    };
  }, [canUseBackend, isConnecting, projectFilter, projects, projectNameMap, showToast]);

  const filteredAlerts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return alerts.filter((alert) => {
      if (severityFilter !== "all" && alert.severity !== severityFilter) return false;
      if (projectFilter !== "all" && alert.projectId !== projectFilter) return false;
      if (kindFilter !== "all" && alert.kind !== kindFilter) return false;
      if (statusFilter !== "all" && alert.status !== statusFilter) return false;
      if (!q) return true;
      const haystack = [
        alert.title,
        alert.impactSummary,
        alert.projectName,
        alert.dedupeKey,
        alert.kind,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [alerts, search, severityFilter, projectFilter, kindFilter, statusFilter]);

  const acknowledgeAlert = async (alert: RiskAlertRecord) => {
    try {
      const updated = await acknowledgeRiskAlertApi(alert.projectId, alert.id, projectNameMap);
      setAlerts((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
      if (detailAlert?.id === updated.id) setDetailAlert(updated);
      showToast({
        tone: "info",
        title: "Peringatan diketahui",
        message: `${updated.title} ditandai sudah diketahui.`,
      });
    } catch (err) {
      showToast({
        tone: "error",
        title: "Gagal memperbarui peringatan",
        message: err instanceof ApiError ? err.detail : "Terjadi kesalahan saat menghubungi Backend.",
      });
    }
  };

  const confirmDismiss = async (reason?: string) => {
    if (!dismissTarget) return;
    const trimmed = reason?.trim() ?? "";
    if (!trimmed) {
      showToast({
        tone: "warning",
        title: "Alasan wajib diisi",
        message: "Penutupan atau pembisuan peringatan risiko wajib menyertakan alasan.",
      });
      return;
    }

    try {
      const updated = await dismissRiskAlertApi(
        dismissTarget.projectId,
        dismissTarget.id,
        trimmed,
        projectNameMap
      );
      setAlerts((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
      if (detailAlert?.id === updated.id) setDetailAlert(updated);
      setDismissTarget(null);
      showToast({
        tone: "warning",
        title: "Peringatan ditutup",
        message: `${updated.title} ditutup dengan alasan: ${trimmed}`,
      });
    } catch (err) {
      showToast({
        tone: "error",
        title: "Gagal menutup peringatan",
        message: err instanceof ApiError ? err.detail : "Terjadi kesalahan saat menghubungi Backend.",
      });
    }
  };

  const retryLoad = () => {
    if (canUseBackend) {
      void loadFromBackend();
    } else {
      setViewState("ready");
    }
  };

  return {
    viewState: isConnecting ? "loading" : viewState,
    retryLoad,
    projects,
    activeProjectId,
    alerts,
    filteredAlerts,
    search,
    setSearch,
    severityFilter,
    setSeverityFilter,
    projectFilter,
    setProjectFilter,
    kindFilter,
    setKindFilter,
    statusFilter,
    setStatusFilter,
    detailAlert,
    setDetailAlert,
    dismissTarget,
    setDismissTarget,
    acknowledgeAlert,
    confirmDismiss,
  };
}
