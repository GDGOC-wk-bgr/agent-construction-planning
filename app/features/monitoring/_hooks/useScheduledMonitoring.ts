"use client";

import { useState } from "react";
import { useToast } from "../../../components";
import {
  INITIAL_MONITORING_CONFIG,
  MOCK_MONITORING_RUNS,
} from "../../../lib/monitoring/mockSchedules";
import type {
  MonitoringRunRecord,
  ScheduledMonitoringConfig,
} from "../../../lib/monitoring/types";

export function useScheduledMonitoring() {
  const { showToast } = useToast();

  const [viewState, setViewState] = useState<"ready" | "loading" | "error">("ready");
  const [config, setConfig] = useState<ScheduledMonitoringConfig>(INITIAL_MONITORING_CONFIG);
  const [runs, setRuns] = useState<MonitoringRunRecord[]>(MOCK_MONITORING_RUNS);
  const [configError, setConfigError] = useState<string | null>(null);

  const saveConfig = () => {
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
    showToast({
      tone: "success",
      title: "Pengaturan monitoring disimpan",
      message: config.enabled
        ? "Pemantauan terjadwal aktif untuk proyek berstatus ACTIVE."
        : "Pemantauan terjadwal dijeda; pemicu peristiwa tetap tercatat.",
    });
  };

  const triggerManualCheck = () => {
    if (!config.enabled) {
      showToast({
        tone: "warning",
        title: "Monitoring terjadwal sedang nonaktif",
        message: "Aktifkan monitoring terjadwal terlebih dahulu sebelum menjalankan pemeriksaan.",
      });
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

  const retryFailedRun = (runId: string) => {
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
    setViewState("ready");
  };

  return {
    viewState,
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
