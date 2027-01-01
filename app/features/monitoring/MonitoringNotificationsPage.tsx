"use client";

import { useState } from "react";
import { ArrowRight, Bell, Send } from "lucide-react";
import {
  AppShell,
  Button,
  Card,
  Checkbox,
  CustomSelect,
  DataTable,
  EmptyState,
  ErrorState,
  LoadingState,
  Modal,
  PageHeader,
  StatusBadge,
  ToggleSwitch,
  type DataTableColumn,
} from "../../components";
import { formatDateTimeWIB } from "../../lib/format";
import type { RiskSeverity } from "../../lib/monitoring/alertsApi";
import {
  NOTIFICATION_CATEGORY_META,
  type NotificationCategory,
  type NotificationRecord,
} from "../../lib/monitoring/notificationsApi";
import { MonitoringSubNav } from "./_components/MonitoringSubNav";
import { useNotifications } from "./_hooks/useNotifications";

const CATEGORY_FILTER_OPTIONS = [
  { value: "all", label: "Semua kategori aktif" },
  { value: "critical_risk", label: "Risiko Kritis" },
  { value: "approval", label: "Persetujuan" },
  { value: "failure", label: "Kegagalan" },
  { value: "completion", label: "Penyelesaian" },
];

const SEVERITY_OPTIONS = [
  { value: "CRITICAL", label: "Kritis (CRITICAL)" },
  { value: "HIGH", label: "Tinggi (HIGH)" },
  { value: "MEDIUM", label: "Sedang (MEDIUM)" },
  { value: "LOW", label: "Rendah (LOW)" },
  { value: "INFO", label: "Informasi (INFO)" },
];

export function MonitoringNotificationsPage() {
  const {
    viewState,
    retryLoad,
    visibleNotifications,
    hiddenByPrefsCount,
    preferences,
    togglePreference,
    categoryFilter,
    setCategoryFilter,
    modalOpen,
    setModalOpen,
    submitting,
    dispatchError,
    setDispatchError,
    sendNotification,
  } = useNotifications();

  const [title, setTitle] = useState("Peringatan Risiko Kritis: Kenaikan Harga Semen");
  const [message, setMessage] = useState(
    "Harga semen naik dari Rp58.000 menjadi Rp62.000/sak. Periksa dampak biaya dan opsi alternatif."
  );
  const [severity, setSeverity] = useState<RiskSeverity>("CRITICAL");
  const [simulateFailure, setSimulateFailure] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await sendNotification({ title, message, severity, simulateFailure });
  };

  const columns: DataTableColumn<NotificationRecord>[] = [
    {
      key: "category",
      header: "Kategori",
      render: (row) => {
        const meta = NOTIFICATION_CATEGORY_META[row.category];
        return <StatusBadge label={meta.label} tone={meta.tone} />;
      },
    },
    {
      key: "content",
      header: "Notifikasi",
      render: (row) => (
        <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <strong style={{ fontSize: 13, color: "var(--tm-brand-900)" }}>{row.title}</strong>
          <span style={{ fontSize: 12.5, color: "var(--tm-text-secondary)" }}>{row.message}</span>
          {row.status !== "SENT" && row.detail && (
            <span style={{ fontSize: 12, color: "var(--tm-danger-text)" }}>{row.detail}</span>
          )}
        </div>
      ),
    },
    {
      key: "status",
      header: "Status Kirim",
      render: (row) => (
        <StatusBadge
          label={
            row.status === "SENT"
              ? "Terkirim"
              : row.status === "FAILED"
                ? "Gagal"
                : "Diblokir"
          }
          tone={row.status === "SENT" ? "success" : "danger"}
        />
      ),
    },
    {
      key: "createdAt",
      header: "Waktu (WIB)",
      render: (row) => (
        <span className="tm-tabular" style={{ fontSize: 12.5 }}>
          {formatDateTimeWIB(row.createdAt)}
        </span>
      ),
    },
    {
      key: "route",
      header: "Tuju Detail",
      align: "right",
      render: (row) => (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            window.location.hash = row.targetHref;
          }}
        >
          <span>{row.targetLabel}</span>
          <ArrowRight size={14} aria-hidden="true" />
        </Button>
      ),
    },
  ];

  return (
    <AppShell activeNavId="monitoring" topbarTitle="Notifikasi Aplikasi (FR-21)">
      <MonitoringSubNav activeId="notifications" />

      <PageHeader
        title="Pusat Notifikasi & Preferensi"
        subtitle="Arahkan notifikasi risiko kritis, persetujuan, kegagalan, dan penyelesaian langsung ke halaman detail sesuai preferensi Anda."
        actions={
          <Button
            variant="primary"
            size="md"
            leftIcon={<Send size={14} aria-hidden="true" />}
            onClick={() => {
              setDispatchError(null);
              setModalOpen(true);
            }}
          >
            Kirim Notifikasi Uji
          </Button>
        }
      />

      <Card style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 10,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Bell size={16} aria-hidden="true" style={{ color: "var(--tm-brand-700)" }} />
            <h2 className="tm-section-title">Preferensi Kategori Notifikasi</h2>
          </div>
          {hiddenByPrefsCount > 0 && (
            <span style={{ fontSize: 12.5, color: "var(--tm-text-secondary)" }}>
              {hiddenByPrefsCount} notifikasi disembunyikan sesuai preferensi Anda.
            </span>
          )}
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: 12,
          }}
        >
          {(Object.keys(NOTIFICATION_CATEGORY_META) as NotificationCategory[]).map((key) => {
            const meta = NOTIFICATION_CATEGORY_META[key];
            return (
              <div
                key={key}
                style={{
                  padding: 12,
                  borderRadius: 8,
                  border: "1px solid var(--tm-border)",
                  backgroundColor: "var(--tm-surface-subtle)",
                  display: "flex",
                  alignItems: "flex-start",
                  justifyContent: "space-between",
                  gap: 10,
                }}
              >
                <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                  <strong style={{ fontSize: 13, color: "var(--tm-brand-900)" }}>
                    {meta.label}
                  </strong>
                  <span style={{ fontSize: 12, color: "var(--tm-text-secondary)" }}>
                    {meta.description}
                  </span>
                </div>
                <ToggleSwitch
                  id={`tm-pref-${key}`}
                  checked={preferences[key]}
                  onChange={(val) => togglePreference(key, val)}
                  ariaLabel={`Aktifkan notifikasi ${meta.label}`}
                />
              </div>
            );
          })}
        </div>
      </Card>

      <div style={{ display: "flex", justifyContent: "flex-end" }}>
        <div style={{ minWidth: 220 }}>
          <CustomSelect
            id="tm-notif-category"
            value={categoryFilter}
            onChange={(val) => setCategoryFilter(val as "all" | NotificationCategory)}
            options={CATEGORY_FILTER_OPTIONS}
          />
        </div>
      </div>

      {viewState === "loading" ? (
        <LoadingState message="Memuat kotak masuk notifikasi..." variant="table" />
      ) : viewState === "error" ? (
        <ErrorState
          title="Gagal memuat notifikasi"
          message="Riwayat notifikasi belum dapat dimuat dari Backend."
          onRetry={retryLoad}
        />
      ) : visibleNotifications.length === 0 ? (
        <EmptyState
          title="Belum ada notifikasi aktif"
          description="Notifikasi yang dikirim dan sesuai preferensi Anda akan tampil di sini dengan tautan langsung ke detail terkait."
          action={
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                setDispatchError(null);
                setModalOpen(true);
              }}
            >
              Kirim Notifikasi Uji
            </Button>
          }
        />
      ) : (
        <Card style={{ padding: 0, overflow: "hidden" }}>
          <DataTable
            columns={columns}
            data={visibleNotifications}
            getRowKey={(row) => row.id}
          />
        </Card>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Kirim Notifikasi Uji (FR-21)"
        description="Notifikasi hanya dikirim ke anggota proyek yang berwenang dan tercatat di log audit Backend."
        maxWidth={520}
      >
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {dispatchError && (
            <div
              role="alert"
              style={{
                padding: "10px 12px",
                borderRadius: 8,
                border: "1px solid var(--tm-danger-border)",
                backgroundColor: "var(--tm-danger-bg)",
                color: "var(--tm-danger-text)",
                fontSize: 13,
              }}
            >
              {dispatchError}
            </div>
          )}

          <div className="tm-field">
            <label htmlFor="tm-notif-sev" className="tm-label">
              Tingkat Kepentingan
            </label>
            <CustomSelect
              id="tm-notif-sev"
              value={severity}
              onChange={(val) => setSeverity(val as RiskSeverity)}
              options={SEVERITY_OPTIONS}
            />
          </div>

          <div className="tm-field">
            <label htmlFor="tm-notif-title" className="tm-label">
              Judul Notifikasi
            </label>
            <input
              id="tm-notif-title"
              className="tm-input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className="tm-field">
            <label htmlFor="tm-notif-msg" className="tm-label">
              Pesan
            </label>
            <textarea
              id="tm-notif-msg"
              className="tm-textarea"
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              required
            />
          </div>

          <Checkbox
            id="tm-notif-sim-fail"
            checked={simulateFailure}
            onChange={setSimulateFailure}
            label="Simulasikan kegagalan pengiriman"
            description="Menandai notifikasi sebagai FAILED untuk menguji penanganan kegagalan."
          />

          <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 4 }}>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setModalOpen(false)}
            >
              Batal
            </Button>
            <Button type="submit" variant="primary" size="sm" disabled={submitting}>
              {submitting ? "Mengirim..." : "Kirim Notifikasi"}
            </Button>
          </div>
        </form>
      </Modal>
    </AppShell>
  );
}
