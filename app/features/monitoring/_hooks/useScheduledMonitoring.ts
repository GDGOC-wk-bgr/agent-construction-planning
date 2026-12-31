"use client";

import { useCallback, useEffect, useState } from "react";
import { useToast } from "../../../components";
import { ApiError } from "../../../lib/api/client";
import { useBackendSession } from "../../../lib/api/BackendSessionContext";
import {
  listMonitoringRulesApi,
  mapRuleToConfig,
  runMonitoringRuleApi,
  saveMonitoringRuleApi,
} from "../../../lib/monitoring/api";
import {
  DEFAULT_MONITORING_CONFIG,
  type MonitoringRunRecord,
  type ScheduledMonitoringConfig,
} from "../../../lib/monitoring/types";

function getRunsStorageKey(projectId: string): string {
  return `tm_monitoring_runs_${projectId}`;
}

function readStoredRuns(projectId: string): MonitoringRunRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(getRunsStorageKey(projectId));
    if (!raw) return [];
    const parsed = JSON.parse(raw) as MonitoringRunRecord[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeStoredRuns(projectId: string, runs: MonitoringRunRecord[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(getRunsStorageKey(projectId), JSON.stringify(runs));
  } catch {
    // Ignore storage quota errors
  }
}

export function useScheduledMonitoring() {
  const { showToast } = useToast();
  const { isConnected, isConnecting, activeProjectId } = useBackendSession();
  const canUseBackend = isConnected && Boolean(activeProjectId);

  const [viewState, setViewState] = useState<"ready" | "loading" | "error">("loading");
  const [activeRuleId, setActiveRuleId] = useState<string | null>(null);
  const [config, setConfig] = useState<ScheduledMonitoringConfig>(DEFAULT_MONITORING_CONFIG);
  const [runs, setRuns] = useState<MonitoringRunRecord[]>([]);
  const [configError, setConfigError] = useState<string | null>(null);

  const loadFromBackend = useCallback(async () => {
    if (!activeProjectId) return;
    setViewState("loading");
    try {
      const rules = await listMonitoringRulesApi(activeProjectId);
      if (rules.length > 0) {
        const latest = rules[0];
        setActiveRuleId(latest.id);
        setConfig(mapRuleToConfig(latest));
      } else {
        setActiveRuleId(null);
      }
      setRuns([]);
      setViewState("ready");
    } catch (err) {
      setViewState("error");
      showToast({
        tone: "error",
        title: "Gagal memuat aturan pemantauan",
        message: err instanceof ApiError ? err.detail : "Terjadi kesalahan saat menghubungi Backend.",
      });
    }
  }, [activeProjectId, showToast]);

  useEffect(() => {
    if (isConnecting) return;
    let cancelled = false;
    if (!canUseBackend || !activeProjectId) {
      Promise.resolve().then(() => {
        if (cancelled) return;
        setActiveRuleId(null);
        setConfig(DEFAULT_MONITORING_CONFIG);
        setRuns([]);
        setViewState("ready");
      });
      return () => {
        cancelled = true;
      };
    }
    listMonitoringRulesApi(activeProjectId)
      .then((rules) => {
        if (cancelled) return;
        if (rules.length > 0) {
          const latest = rules[0];
          setActiveRuleId(latest.id);
          setConfig(mapRuleToConfig(latest));
        } else {
          setActiveRuleId(null);
        }
        setRuns(readStoredRuns(activeProjectId));
        setViewState("ready");
      })
      .catch((err) => {
        if (cancelled) return;
        setViewState("error");
        showToast({
          tone: "error",
          title: "Gagal memuat aturan pemantauan",
          message: err instanceof ApiError ? err.detail : "Terjadi kesalahan saat menghubungi Backend.",
        });
      });
    return () => {
      cancelled = true;
    };
  }, [canUseBackend, isConnecting, activeProjectId, showToast]);

  const saveConfig = async () => {
    if (
      config.budgetWarningPct <= 0 ||
      config.budgetWarningPct >= config.budgetCriticalPct ||
      config.budgetCriticalPct > 200 ||
      config.quotationExpiryLeadDays < 1
    ) {
      setConfigError(
        "Pastikan ambang peringatan < ambang kritis (> 0%) dan pengingat masa berlaku minimal 1 hari."
      );
      return;
    }

    setConfigError(null);
    if (canUseBackend && activeProjectId) {
      try {
        const saved = await saveMonitoringRuleApi(activeProjectId, config);
        setActiveRuleId(saved.id);
        setConfig(mapRuleToConfig(saved));
        showToast({
          tone: "success",
          title: "Pengaturan monitoring disimpan",
          message: saved.is_enabled
            ? "Aturan pemantauan tersimpan ke Backend untuk proyek ACTIVE."
            : "Aturan pemantauan dijeda di Backend.",
        });
      } catch (err) {
        setConfigError(
          err instanceof ApiError ? err.detail : "Gagal menyimpan aturan pemantauan ke Backend."
        );
      }
      return;
    }

    showToast({
      tone: "success",
      title: "Pengaturan monitoring disimpan",
      message: config.enabled
        ? "Pemantauan terjadwal aktif untuk proyek berstatus ACTIVE."
        : "Pemantauan terjadwal dijeda; pemicu peristiwa tetap tercatat.",
    });
  };

  const triggerManualCheck = async () => {
    if (!config.enabled) {
      showToast({
        tone: "warning",
        title: "Monitoring terjadwal sedang nonaktif",
        message: "Aktifkan monitoring terjadwal terlebih dahulu sebelum menjalankan pemeriksaan.",
      });
      return;
    }

    if (canUseBackend && activeProjectId) {
      setViewState("loading");
      try {
        let ruleId = activeRuleId;
        if (!ruleId) {
          const created = await saveMonitoringRuleApi(activeProjectId, config);
          ruleId = created.id;
          setActiveRuleId(created.id);
        }
        const runRecord = await runMonitoringRuleApi(activeProjectId, ruleId);
        setRuns((prev) => {
          const next = [runRecord, ...prev];
          writeStoredRuns(activeProjectId, next);
          return next;
        });
        setConfig((prev) => ({
          ...prev,
          lastRunAt: runRecord.runAt,
          nextRunAt: runRecord.raw.next_run_at ?? prev.nextRunAt,
        }));
        setViewState("ready");
        showToast({
          tone: runRecord.status === "succeeded" ? "success" : "warning",
          title:
            runRecord.status === "succeeded"
              ? "Pemeriksaan terjadwal selesai"
              : "Pemeriksaan terjadwal dilewati / gagal",
          message: runRecord.raw.message,
        });
      } catch (err) {
        setViewState("ready");
        showToast({
          tone: "error",
          title: "Gagal menjalankan pemeriksaan",
          message: err instanceof ApiError ? err.detail : "Terjadi kesalahan saat menghubungi Backend.",
        });
      }
      return;
    }

    setViewState("loading");
    setTimeout(() => {
      const nowIso = new Date().toISOString();
      const nextRun: MonitoringRunRecord = {
        id: `run-${Date.now()}`,
        runAt: nowIso,
        scope: "Pemeriksaan manual: masa berlaku penawaran, anggaran & risiko kirim",
        checkedCount: 6,
        findingsCount: 0,
        status: "succeeded",
      };
      setRuns((prev) => [nextRun, ...prev]);
      setConfig((prev) => ({ ...prev, lastRunAt: nowIso }));
      setViewState("ready");
      showToast({
        tone: "success",
        title: "Pemeriksaan terjadwal selesai",
        message: "6 item diperiksa, tidak ditemukan pelanggaran baru (simulasi).",
      });
    }, 250);
  };

  const retryFailedRun = async (runId: string) => {
    if (canUseBackend && activeProjectId && activeRuleId) {
      try {
        const retried = await runMonitoringRuleApi(activeProjectId, activeRuleId);
        setRuns((prev) => {
          const next = prev.map((run) => (run.id === runId ? retried : run));
          writeStoredRuns(activeProjectId, next);
          return next;
        });
        setConfig((prev) => ({
          ...prev,
          lastRunAt: retried.runAt,
          nextRunAt: retried.raw.next_run_at ?? prev.nextRunAt,
        }));
        showToast({
          tone: retried.status === "succeeded" ? "success" : "warning",
          title: "Pemeriksaan ulang dijalankan",
          message: retried.raw.message,
        });
      } catch (err) {
        showToast({
          tone: "error",
          title: "Gagal menjalankan ulang pemeriksaan",
          message: err instanceof ApiError ? err.detail : "Terjadi kesalahan saat menghubungi Backend.",
        });
      }
      return;
    }
    const nowIso = new Date().toISOString();
    setRuns((prev) =>
      prev.map((run) =>
        run.id === runId
          ? {
              ...run,
              status: "succeeded",
              runAt: nowIso,
              checkedCount: 4,
              errorReason: undefined,
              retryable: false,
            }
          : run
      )
    );
    setConfig((prev) => ({ ...prev, lastRunAt: nowIso }));
    showToast({
      tone: "success",
      title: "Pemeriksaan ulang berhasil",
      message: "Status run yang gagal telah dijalankan ulang dan selesai.",
    });
  };

  const retryLoad = () => {
    if (canUseBackend) {
      void loadFromBackend();
      return;
    }
    setViewState("ready");
  };

  return {
    viewState: isConnecting ? "loading" : viewState,
    retryLoad,
    config,
    setConfig,
    configError,
    runs,
    saveConfig,
    triggerManualCheck,
    retryFailedRun,
  };
}
