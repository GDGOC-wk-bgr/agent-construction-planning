"use client";

import { Play } from "lucide-react";
import {
  AppShell,
  Button,
  ErrorState,
  LoadingState,
  PageHeader,
} from "../../components";
import { MonitoringSubNav } from "./_components/MonitoringSubNav";
import { ScheduledConfigCard } from "./_components/ScheduledConfigCard";
import { ScheduledRunHistorySection } from "./_components/ScheduledRunHistorySection";
import { useScheduledMonitoring } from "./_hooks/useScheduledMonitoring";

export function MonitoringSettingsPage() {
  const {
    viewState,
    retryLoad,
    config,
    setConfig,
    configError,
    runs,
    saveConfig,
    triggerManualCheck,
    retryFailedRun,
  } = useScheduledMonitoring();

  return (
    <AppShell
      activeNavId="monitoring"
      topbarTitle="Pengaturan Monitoring & Izin Agent"
    >
      <MonitoringSubNav activeId="settings" />
      <PageHeader
        title="Pengaturan Monitoring Proyek"
        subtitle="Atur jadwal pemantauan, masa berlaku penawaran, risiko kirim, ambang anggaran, dan preferensi notifikasi."
        actions={
          <Button
            variant="secondary"
            size="md"
            leftIcon={<Play size={14} aria-hidden="true" />}
            onClick={triggerManualCheck}
          >
            Jalankan Pemeriksaan Sekarang
          </Button>
        }
      />

      {viewState === "loading" ? (
        <LoadingState message="Memuat pengaturan pemantauan..." variant="cards" />
      ) : viewState === "error" ? (
        <ErrorState
          title="Gagal memuat jadwal monitoring"
          message="Konfigurasi monitoring belum dapat dimuat. Silakan coba lagi."
          onRetry={retryLoad}
        />
      ) : (
        <>
          <ScheduledConfigCard
            config={config}
            setConfig={setConfig}
            error={configError}
            onSave={saveConfig}
          />

          <ScheduledRunHistorySection
            lastRunAt={config.lastRunAt}
            nextRunAt={config.nextRunAt}
            enabled={config.enabled}
            runs={runs}
            onRetryRun={retryFailedRun}
          />
        </>
      )}
    </AppShell>
  );
}
