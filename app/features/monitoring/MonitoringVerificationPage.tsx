"use client";

import { useState } from "react";
import { Eye, ShieldCheck } from "lucide-react";
import {
  AppShell,
  Button,
  Card,
  CustomSelect,
  DataTable,
  EmptyState,
  ErrorState,
  LoadingState,
  Modal,
  PageHeader,
  StatusBadge,
  type DataTableColumn,
} from "../../components";
import { formatDateTimeWIB } from "../../lib/format";
import {
  VERIFICATION_STATUS_META,
  type VerificationActionRecord,
  type VerificationOutcomeStatus,
} from "../../lib/monitoring/verificationApi";
import { MonitoringSubNav } from "./_components/MonitoringSubNav";
import {
  VerificationEvidenceDrawer,
  VerificationStatusIcon,
} from "./_components/VerificationEvidenceDrawer";
import { useActionVerification } from "./_hooks/useActionVerification";

const STATUS_FILTER_OPTIONS = [
  { value: "all", label: "Semua status verifikasi" },
  { value: "EXECUTED", label: "Dijalankan" },
  { value: "PENDING_VERIFICATION", label: "Menunggu Bukti" },
  { value: "VERIFIED", label: "Terverifikasi" },
  { value: "FAILED", label: "Gagal" },
];

export function MonitoringVerificationPage() {
  const {
    viewState,
    retryLoad,
    filteredActions,
    counts,
    openAlerts,
    statusFilter,
    setStatusFilter,
    detailTarget,
    setDetailTarget,
    verifyTarget,
    setVerifyTarget,
    submitting,
    verifyError,
    setVerifyError,
    submitVerification,
  } = useActionVerification();

  const [expectedOutcome, setExpectedOutcome] = useState("Draf RFQ siap ditinjau");
  const [observedOutcome, setObservedOutcome] = useState("Draf RFQ siap ditinjau");
  const [evidenceRef, setEvidenceRef] = useState("");
  const [riskAlertId, setRiskAlertId] = useState("");

  const openVerifyModal = (action: VerificationActionRecord) => {
    setVerifyError(null);
    setExpectedOutcome(action.evidence.expected ?? "Draf RFQ siap ditinjau");
    setObservedOutcome(action.evidence.observed ?? "");
    setEvidenceRef(action.evidence.evidence_ref ?? "");
    setRiskAlertId("");
    setVerifyTarget(action);
  };

  const handleSubmitVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!verifyTarget) return;
    await submitVerification({
      actionId: verifyTarget.id,
      expectedOutcome,
      observedOutcome,
      evidenceRef,
      riskAlertId,
    });
  };

  const columns: DataTableColumn<VerificationActionRecord>[] = [
    {
      key: "action",
      header: "Tindakan Agen",
      render: (row) => (
        <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <strong style={{ fontSize: 13, color: "var(--tm-brand-900)" }}>{row.actionType}</strong>
          <span className="tm-tabular" style={{ fontSize: 12, color: "var(--tm-text-secondary)" }}>
            Key: {row.idempotencyKey}
          </span>
        </div>
      ),
    },
    {
      key: "status",
      header: "Status Verifikasi",
      render: (row) => {
        const meta = VERIFICATION_STATUS_META[row.verificationStatus];
        return (
          <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
            <VerificationStatusIcon status={row.verificationStatus} />
            <StatusBadge label={meta.label} tone={meta.tone} />
          </span>
        );
      },
    },
    {
      key: "evidence",
      header: "Bukti Konfirmasi",
      render: (row) => (
        <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <span style={{ fontSize: 12.5, color: "var(--tm-text-primary)" }}>
            {row.evidence.evidence_ref ?? "Belum ada bukti"}
          </span>
          {row.evidence.observed && (
            <span style={{ fontSize: 12, color: "var(--tm-text-secondary)" }}>
              Teramati: {row.evidence.observed}
            </span>
          )}
        </div>
      ),
    },
    {
      key: "verifiedAt",
      header: "Terverifikasi (WIB)",
      render: (row) => (
        <span className="tm-tabular" style={{ fontSize: 12.5 }}>
          {row.verifiedAt ? formatDateTimeWIB(row.verifiedAt) : "Belum"}
        </span>
      ),
    },
    {
      key: "actions",
      header: "Aksi",
      align: "right",
      render: (row) => (
        <div style={{ display: "inline-flex", gap: 4 }}>
          <Button
            variant="ghost"
            size="sm"
            leftIcon={<Eye size={14} aria-hidden="true" />}
            onClick={() => setDetailTarget(row)}
          >
            Bukti
          </Button>
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<ShieldCheck size={14} aria-hidden="true" />}
            onClick={() => openVerifyModal(row)}
          >
            Verifikasi
          </Button>
        </div>
      ),
    },
  ];

  return (
    <AppShell activeNavId="monitoring" topbarTitle="Verifikasi Hasil Tindakan (FR-19)">
      <MonitoringSubNav activeId="verification" />

      <PageHeader
        title="Verifikasi Hasil & Bukti Konfirmasi"
        subtitle="Status Dijalankan dipisahkan dari Menunggu Bukti, Terverifikasi, dan Gagal. Risiko hanya ditutup setelah bukti terkonfirmasi."
        actions={
          <div style={{ minWidth: 220 }}>
            <CustomSelect
              id="tm-verify-status-filter"
              value={statusFilter}
              onChange={(val) => setStatusFilter(val as "all" | VerificationOutcomeStatus)}
              options={STATUS_FILTER_OPTIONS}
            />
          </div>
        }
      />

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
          gap: 14,
        }}
      >
        {(
          ["EXECUTED", "PENDING_VERIFICATION", "VERIFIED", "FAILED"] as VerificationOutcomeStatus[]
        ).map((key) => {
          const meta = VERIFICATION_STATUS_META[key];
          return (
            <Card key={key} style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <VerificationStatusIcon status={key} />
                <span style={{ fontSize: 12.5, fontWeight: 600, color: "var(--tm-text-secondary)" }}>
                  {meta.label}
                </span>
              </div>
              <strong className="tm-tabular" style={{ fontSize: 22, color: "var(--tm-brand-900)" }}>
                {counts[key]}
              </strong>
            </Card>
          );
        })}
      </div>

      {viewState === "loading" ? (
        <LoadingState message="Memuat status verifikasi tindakan..." variant="table" />
      ) : viewState === "error" ? (
        <ErrorState
          title="Gagal memuat verifikasi hasil"
          message="Daftar tindakan agen belum dapat dimuat dari Backend."
          onRetry={retryLoad}
        />
      ) : filteredActions.length === 0 ? (
        <EmptyState
          title="Belum ada tindakan untuk diverifikasi"
          description="Jalankan alat agen terlebih dahulu pada tab Draf & Alat Agen (FR-17) untuk memverifikasi hasilnya."
          action={
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                window.location.hash = "#/monitoring/tools";
              }}
            >
              Buka Draf &amp; Alat Agen
            </Button>
          }
        />
      ) : (
        <Card style={{ padding: 0, overflow: "hidden" }}>
          <DataTable
            columns={columns}
            data={filteredActions}
            getRowKey={(row) => row.id}
          />
        </Card>
      )}

      <VerificationEvidenceDrawer
        action={detailTarget}
        onClose={() => setDetailTarget(null)}
        onVerifyClick={openVerifyModal}
      />

      <Modal
        open={Boolean(verifyTarget)}
        onClose={() => setVerifyTarget(null)}
        title="Catat & Verifikasi Bukti Hasil (FR-19)"
        description="Kosongkan bukti/hasil teramati untuk menahan status Menunggu Bukti. Hasil yang tidak cocok akan ditandai Gagal."
        maxWidth={540}
      >
        <form onSubmit={handleSubmitVerify} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {verifyError && (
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
              {verifyError}
            </div>
          )}

          <div className="tm-field">
            <label htmlFor="tm-ver-expected" className="tm-label">
              Hasil yang Diharapkan
            </label>
            <input
              id="tm-ver-expected"
              className="tm-input"
              value={expectedOutcome}
              onChange={(e) => setExpectedOutcome(e.target.value)}
              required
            />
          </div>

          <div className="tm-field">
            <label htmlFor="tm-ver-observed" className="tm-label">
              Hasil Teramati (opsional — kosong = Menunggu Bukti)
            </label>
            <input
              id="tm-ver-observed"
              className="tm-input"
              value={observedOutcome}
              onChange={(e) => setObservedOutcome(e.target.value)}
              placeholder="Samakan dengan hasil yang diharapkan jika cocok"
            />
          </div>

          <div className="tm-field">
            <label htmlFor="tm-ver-evidence" className="tm-label">
              Rujukan Bukti Konfirmasi
            </label>
            <input
              id="tm-ver-evidence"
              className="tm-input"
              value={evidenceRef}
              onChange={(e) => setEvidenceRef(e.target.value)}
              placeholder="Contoh: BUKTI-RFQ-2026-001 / Konfirmasi email supplier"
            />
          </div>

          <div className="tm-field">
            <label htmlFor="tm-ver-alert" className="tm-label">
              Tutup Risiko Terkait Jika Terverifikasi (opsional)
            </label>
            <CustomSelect
              id="tm-ver-alert"
              value={riskAlertId}
              onChange={setRiskAlertId}
              options={[
                { value: "", label: "Tidak menautkan peringatan risiko" },
                ...openAlerts.map((al) => ({
                  value: al.id,
                  label: `${al.severity}: ${al.title}`,
                })),
              ]}
            />
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 4 }}>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setVerifyTarget(null)}
            >
              Batal
            </Button>
            <Button type="submit" variant="primary" size="sm" disabled={submitting}>
              {submitting ? "Memverifikasi..." : "Simpan Verifikasi"}
            </Button>
          </div>
        </form>
      </Modal>
    </AppShell>
  );
}
