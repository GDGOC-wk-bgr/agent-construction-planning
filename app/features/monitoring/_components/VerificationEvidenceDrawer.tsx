"use client";

import { CheckCircle2, Clock, ShieldCheck, XCircle } from "lucide-react";
import { Button, FormDrawer, StatusBadge } from "../../../components";
import { formatDateTimeWIB } from "../../../lib/format";
import {
  VERIFICATION_STATUS_META,
  type VerificationActionRecord,
  type VerificationOutcomeStatus,
} from "../../../lib/monitoring/verificationApi";

export function VerificationStatusIcon({ status }: { status: VerificationOutcomeStatus }) {
  switch (status) {
    case "VERIFIED":
      return <CheckCircle2 size={15} aria-hidden="true" style={{ color: "var(--tm-success)" }} />;
    case "FAILED":
      return <XCircle size={15} aria-hidden="true" style={{ color: "var(--tm-danger-text)" }} />;
    case "PENDING_VERIFICATION":
      return <Clock size={15} aria-hidden="true" style={{ color: "var(--tm-warning-text)" }} />;
    case "EXECUTED":
    default:
      return <ShieldCheck size={15} aria-hidden="true" style={{ color: "var(--tm-info-text)" }} />;
  }
}

export interface VerificationEvidenceDrawerProps {
  action: VerificationActionRecord | null;
  onClose: () => void;
  onVerifyClick: (action: VerificationActionRecord) => void;
}

export function VerificationEvidenceDrawer({
  action,
  onClose,
  onVerifyClick,
}: VerificationEvidenceDrawerProps) {
  const meta = action ? VERIFICATION_STATUS_META[action.verificationStatus] : null;

  return (
    <FormDrawer
      open={Boolean(action)}
      onClose={onClose}
      title={action ? `Bukti Verifikasi: ${action.actionType}` : "Bukti Verifikasi"}
      subtitle={action ? `Idempotency key: ${action.idempotencyKey}` : undefined}
      footer={
        <div style={{ display: "flex", justifyContent: "space-between", width: "100%", gap: 8 }}>
          {action ? (
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={() => onVerifyClick(action)}
            >
              {action.verificationStatus === "VERIFIED"
                ? "Perbarui Bukti"
                : "Catat / Verifikasi Bukti"}
            </Button>
          ) : (
            <span />
          )}
          <Button type="button" variant="secondary" size="sm" onClick={onClose}>
            Tutup
          </Button>
        </div>
      }
    >
      {action && meta && (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <VerificationStatusIcon status={action.verificationStatus} />
              <StatusBadge label={meta.label} tone={meta.tone} />
            </span>
            <span className="tm-badge tm-badge-neutral">Status aksi: {action.rawStatus}</span>
          </div>

          <p style={{ margin: 0, fontSize: 13, color: "var(--tm-text-secondary)" }}>
            {meta.description}
          </p>

          <dl className="tm-meta-grid">
            <div className="tm-meta-item">
              <dt className="tm-meta-label">Hasil yang Diharapkan</dt>
              <dd className="tm-meta-value">
                {action.evidence.expected ?? "Belum tercatat"}
              </dd>
            </div>
            <div className="tm-meta-item">
              <dt className="tm-meta-label">Hasil Teramati</dt>
              <dd className="tm-meta-value">
                {action.evidence.observed ?? "Belum diamati"}
              </dd>
            </div>
            <div className="tm-meta-item">
              <dt className="tm-meta-label">Rujukan Bukti</dt>
              <dd className="tm-meta-value tm-tabular">
                {action.evidence.evidence_ref ?? "Bukti belum dilampirkan"}
              </dd>
            </div>
            <div className="tm-meta-item">
              <dt className="tm-meta-label">Waktu Terverifikasi</dt>
              <dd className="tm-meta-value tm-tabular">
                {action.verifiedAt ? formatDateTimeWIB(action.verifiedAt) : "Belum terverifikasi"}
              </dd>
            </div>
          </dl>

          <div
            style={{
              padding: 12,
              borderRadius: 8,
              border: "1px solid var(--tm-warning-border)",
              backgroundColor: "var(--tm-warning-bg)",
              fontSize: 12.5,
              color: "var(--tm-text-primary)",
            }}
          >
            <strong>Aturan Pemisahan Status (FR-19):</strong> Status <em>Dijalankan</em> tidak
            sama dengan <em>Terverifikasi</em>. Risiko hanya ditutup (<code>RESOLVED</code>)
            setelah bukti konfirmasi tercatat dan cocok.
          </div>
        </div>
      )}
    </FormDrawer>
  );
}
