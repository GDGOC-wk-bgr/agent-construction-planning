"use client";

import { RefreshCw } from "lucide-react";
import {
  Button,
  Card,
  DataTable,
  EmptyState,
  StatusBadge,
  type DataTableColumn,
} from "../../../components";
import { formatDateTimeWIB } from "../../../lib/format";
import type { MonitoringRunRecord } from "../../../lib/monitoring/types";

export interface ScheduledRunHistorySectionProps {
  lastRunAt: string;
  nextRunAt: string;
  enabled: boolean;
  runs: MonitoringRunRecord[];
  onRetryRun: (runId: string) => void;
}

export function ScheduledRunHistorySection({
  lastRunAt,
  nextRunAt,
  enabled,
  runs,
  onRetryRun,
}: ScheduledRunHistorySectionProps) {
  const latestRun = runs[0];

  const columns: DataTableColumn<MonitoringRunRecord>[] = [
    {
      key: "runAt",
      header: "Waktu Pemeriksaan",
      tabular: true,
      render: (row) => (
        <span style={{ whiteSpace: "nowrap" }}>{formatDateTimeWIB(row.runAt)}</span>
      ),
    },
    {
      key: "scope",
      header: "Cakupan & Hasil",
      render: (row) => (
        <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
          <span style={{ fontWeight: 500, color: "var(--tm-brand-900)" }}>{row.scope}</span>
          {row.errorReason ? (
            <span style={{ fontSize: 12.5, color: "var(--tm-danger-text)" }}>
              Penyebab: {row.errorReason}
            </span>
          ) : (
            <span className="tm-tabular" style={{ fontSize: 12.5, color: "var(--tm-text-secondary)" }}>
              {row.checkedCount} item diperiksa · {row.findingsCount} temuan risiko
            </span>
          )}
        </div>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (row) => (
        <StatusBadge
          label={row.status === "succeeded" ? "Berhasil" : "Gagal"}
          tone={row.status === "succeeded" ? "success" : "danger"}
        />
      ),
    },
    {
      key: "actions",
      header: "Aksi",
      align: "right",
      render: (row) =>
        row.status === "failed" && row.retryable ? (
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<RefreshCw size={13} aria-hidden="true" />}
            onClick={() => onRetryRun(row.id)}
          >
            Coba Lagi
          </Button>
        ) : (
          <span style={{ fontSize: 12.5, color: "var(--tm-text-secondary)" }}>Selesai</span>
        ),
    },
  ];

  return (
    <Card style={{ padding: 0, overflow: "hidden" }}>
      <div
        style={{
          padding: "16px 20px",
          borderBottom: "1px solid var(--tm-border)",
          display: "flex",
          flexDirection: "column",
          gap: 12,
        }}
      >
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <h2 className="tm-section-title">Riwayat Pemeriksaan Terjadwal</h2>
          <StatusBadge
            label={enabled ? "Jadwal Aktif" : "Jadwal Dijeda"}
            tone={enabled ? "info" : "neutral"}
          />
        </div>

        <div className="tm-summary-grid-3">
          <div className="tm-summary-cell">
            <span className="tm-meta-label">Pemeriksaan Terakhir</span>
            <strong className="tm-tabular" style={{ fontSize: 14, color: "var(--tm-brand-900)" }}>
              {formatDateTimeWIB(lastRunAt)}
            </strong>
          </div>
          <div className="tm-summary-cell">
            <span className="tm-meta-label">Pemeriksaan Berikutnya</span>
            <strong className="tm-tabular" style={{ fontSize: 14, color: "var(--tm-brand-900)" }}>
              {enabled ? formatDateTimeWIB(nextRunAt) : "Dijeda"}
            </strong>
          </div>
          <div className="tm-summary-cell">
            <span className="tm-meta-label">Status Terakhir</span>
            <div>
              {latestRun ? (
                <StatusBadge
                  label={latestRun.status === "succeeded" ? "Berhasil" : "Gagal"}
                  tone={latestRun.status === "succeeded" ? "success" : "danger"}
                />
              ) : (
                <StatusBadge label="Belum pernah berjalan" tone="neutral" />
              )}
            </div>
          </div>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={runs}
        getRowKey={(row) => row.id}
        emptyState={
          <div style={{ padding: 20 }}>
            <EmptyState
              title="Belum ada riwayat pemeriksaan"
              description="Jalankan pemeriksaan terjadwal untuk melihat log eksekusi dan status kegagalan."
            />
          </div>
        }
      />
    </Card>
  );
}
