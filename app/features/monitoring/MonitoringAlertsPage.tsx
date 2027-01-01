"use client";

import { BellOff, Check, Eye } from "lucide-react";
import {
  AppShell,
  Button,
  Card,
  ConfirmDialog,
  CustomSelect,
  DataTable,
  EmptyState,
  ErrorState,
  FilterBar,
  LoadingState,
  PageHeader,
  StatusBadge,
  type DataTableColumn,
} from "../../components";
import { formatDateTimeWIB } from "../../lib/format";
import {
  RISK_ALERT_STATUS_META,
  RISK_SEVERITY_META,
  type RiskAlertKind,
  type RiskAlertRecord,
  type RiskAlertStatus,
  type RiskSeverity,
} from "../../lib/monitoring/alertsApi";
import { MonitoringSubNav } from "./_components/MonitoringSubNav";
import { RiskAlertDetailDrawer, SeverityIcon } from "./_components/RiskAlertDetailDrawer";
import { useRiskAlerts } from "./_hooks/useRiskAlerts";

const SEVERITY_OPTIONS: Array<{ value: string; label: string }> = [
  { value: "all", label: "Semua tingkat (5 level)" },
  { value: "INFO", label: "Informasi (INFO)" },
  { value: "LOW", label: "Rendah (LOW)" },
  { value: "MEDIUM", label: "Sedang (MEDIUM)" },
  { value: "HIGH", label: "Tinggi (HIGH)" },
  { value: "CRITICAL", label: "Kritis (CRITICAL)" },
];

const KIND_OPTIONS: Array<{ value: string; label: string }> = [
  { value: "all", label: "Semua jenis risiko" },
  { value: "Harga", label: "Harga" },
  { value: "Anggaran", label: "Anggaran" },
  { value: "Pengiriman", label: "Pengiriman" },
  { value: "Penawaran", label: "Penawaran" },
  { value: "Kebutuhan", label: "Kebutuhan RAB" },
  { value: "Lainnya", label: "Lainnya" },
];

const STATUS_OPTIONS: Array<{ value: string; label: string }> = [
  { value: "all", label: "Semua status" },
  { value: "OPEN", label: "Terbuka" },
  { value: "ACKNOWLEDGED", label: "Diketahui" },
  { value: "INVESTIGATING", label: "Diinvestigasi" },
  { value: "ACTION_PENDING", label: "Menunggu Tindakan" },
  { value: "RESOLVED", label: "Selesai" },
  { value: "DISMISSED", label: "Ditutup / Dibisukan" },
];

export function MonitoringAlertsPage() {
  const {
    viewState,
    retryLoad,
    projects,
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
  } = useRiskAlerts();

  const columns: DataTableColumn<RiskAlertRecord>[] = [
    {
      key: "severity",
      header: "Tingkat Risiko",
      render: (row) => {
        const meta = RISK_SEVERITY_META[row.severity];
        return (
          <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
            <SeverityIcon severity={row.severity} />
            <StatusBadge label={meta.label} tone={meta.tone} />
          </span>
        );
      },
    },
    {
      key: "title",
      header: "Peringatan & Dampak",
      render: (row) => (
        <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <strong style={{ fontSize: 13, color: "var(--tm-brand-900)" }}>{row.title}</strong>
          <span style={{ fontSize: 12, color: "var(--tm-text-secondary)" }}>
            {row.impactSummary}
          </span>
        </div>
      ),
    },
    {
      key: "projectKind",
      header: "Proyek & Jenis",
      render: (row) => (
        <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <span style={{ fontSize: 13 }}>{row.projectName}</span>
          <span style={{ fontSize: 12, color: "var(--tm-text-secondary)" }}>
            Jenis: {row.kind}
          </span>
        </div>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (row) => {
        const meta = RISK_ALERT_STATUS_META[row.status];
        return <StatusBadge label={meta.label} tone={meta.tone} />;
      },
    },
    {
      key: "updatedAt",
      header: "Diperbarui (WIB)",
      render: (row) => (
        <span className="tm-tabular" style={{ fontSize: 12.5, whiteSpace: "nowrap" }}>
          {formatDateTimeWIB(row.updatedAt)}
        </span>
      ),
    },
    {
      key: "actions",
      header: "Tindak Lanjut",
      align: "right",
      render: (row) => {
        const canMutate = row.status !== "RESOLVED" && row.status !== "DISMISSED";
        return (
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "flex-end",
              gap: 4,
              whiteSpace: "nowrap",
            }}
          >
            <Button
              variant="ghost"
              size="sm"
              leftIcon={<Eye size={14} aria-hidden="true" />}
              onClick={() => setDetailAlert(row)}
            >
              Detail
            </Button>
            {canMutate && row.status === "OPEN" && (
              <Button
                variant="ghost"
                size="sm"
                leftIcon={<Check size={14} aria-hidden="true" />}
                onClick={() => void acknowledgeAlert(row)}
              >
                Ketahui
              </Button>
            )}
            {canMutate && (
              <Button
                variant="ghost"
                size="sm"
                leftIcon={<BellOff size={14} aria-hidden="true" />}
                onClick={() => setDismissTarget(row)}
              >
                Tutup
              </Button>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <AppShell activeNavId="monitoring" topbarTitle="Peringatan Risiko Proyek (FR-15)">
      <MonitoringSubNav activeId="alerts" />

      <PageHeader
        title="Kotak Masuk Peringatan Risiko"
        subtitle="Filter lima tingkat risiko, proyek, jenis, dan status. Penutupan atau pembisuan peringatan wajib menyertakan alasan."
      />

      <FilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchLabel="Cari Peringatan"
        searchPlaceholder="Cari judul, dampak, proyek, atau bukti..."
      >
        <div className="tm-field" style={{ minWidth: 170 }}>
          <label htmlFor="tm-alert-severity" className="tm-label">
            Tingkat Risiko
          </label>
          <CustomSelect
            id="tm-alert-severity"
            value={severityFilter}
            onChange={(val) => setSeverityFilter(val as "all" | RiskSeverity)}
            options={SEVERITY_OPTIONS}
          />
        </div>
        <div className="tm-field" style={{ minWidth: 180 }}>
          <label htmlFor="tm-alert-project" className="tm-label">
            Proyek
          </label>
          <CustomSelect
            id="tm-alert-project"
            value={projectFilter}
            onChange={setProjectFilter}
            options={[
              { value: "all", label: "Semua proyek" },
              ...projects.map((p) => ({ value: p.id, label: p.name })),
            ]}
          />
        </div>
        <div className="tm-field" style={{ minWidth: 150 }}>
          <label htmlFor="tm-alert-kind" className="tm-label">
            Jenis
          </label>
          <CustomSelect
            id="tm-alert-kind"
            value={kindFilter}
            onChange={(val) => setKindFilter(val as "all" | RiskAlertKind)}
            options={KIND_OPTIONS}
          />
        </div>
        <div className="tm-field" style={{ minWidth: 160 }}>
          <label htmlFor="tm-alert-status" className="tm-label">
            Status
          </label>
          <CustomSelect
            id="tm-alert-status"
            value={statusFilter}
            onChange={(val) => setStatusFilter(val as "all" | RiskAlertStatus)}
            options={STATUS_OPTIONS}
          />
        </div>
      </FilterBar>

      {viewState === "loading" ? (
        <LoadingState message="Memuat peringatan risiko..." variant="table" />
      ) : viewState === "error" ? (
        <ErrorState
          title="Gagal memuat peringatan risiko"
          message="Daftar peringatan risiko belum dapat dimuat dari Backend."
          onRetry={retryLoad}
        />
      ) : filteredAlerts.length === 0 ? (
        <EmptyState
          title="Tidak ada peringatan risiko"
          description="Belum ada peringatan risiko yang cocok dengan filter aktif saat ini."
        />
      ) : (
        <Card style={{ padding: 0, overflow: "hidden" }}>
          <DataTable
            columns={columns}
            data={filteredAlerts}
            getRowKey={(row) => row.id}
          />
        </Card>
      )}

      <RiskAlertDetailDrawer
        alert={detailAlert}
        onClose={() => setDetailAlert(null)}
        onAcknowledge={(alert) => void acknowledgeAlert(alert)}
        onRequestDismiss={(alert) => setDismissTarget(alert)}
      />

      <ConfirmDialog
        open={Boolean(dismissTarget)}
        onClose={() => setDismissTarget(null)}
        onConfirm={(reason) => void confirmDismiss(reason)}
        title="Tutup / Bisukan Peringatan Risiko"
        description={
          dismissTarget
            ? `Anda akan menutup peringatan "${dismissTarget.title}". Sertakan alasan penutupan untuk jejak audit (FR-15 / BR-08).`
            : ""
        }
        confirmLabel="Tutup Peringatan"
        destructive
        requireReason
        reasonLabel="Alasan Penutupan / Pembisuan"
        reasonPlaceholder="Contoh: Harga sudah dikonfirmasi tidak berlaku untuk pesanan ini"
      />
    </AppShell>
  );
}
