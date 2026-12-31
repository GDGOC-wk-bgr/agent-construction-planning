"use client";

import { AlertOctagon, AlertTriangle, BellOff, Check, Info, ShieldAlert } from "lucide-react";
import { Button, FormDrawer, StatusBadge } from "../../../components";
import { formatDateTimeWIB } from "../../../lib/format";
import {
  RISK_ALERT_STATUS_META,
  RISK_SEVERITY_META,
  type RiskAlertRecord,
  type RiskSeverity,
} from "../../../lib/monitoring/alertsApi";

export function SeverityIcon({ severity }: { severity: RiskSeverity }) {
  switch (severity) {
    case "CRITICAL":
      return <AlertOctagon size={15} aria-hidden="true" style={{ color: "var(--tm-danger-text)" }} />;
    case "HIGH":
      return <ShieldAlert size={15} aria-hidden="true" style={{ color: "var(--tm-danger-text)" }} />;
    case "MEDIUM":
      return <AlertTriangle size={15} aria-hidden="true" style={{ color: "var(--tm-warning-text)" }} />;
    case "LOW":
    case "INFO":
    default:
      return <Info size={15} aria-hidden="true" style={{ color: "var(--tm-info-text)" }} />;
  }
}

export interface RiskAlertDetailDrawerProps {
  alert: RiskAlertRecord | null;
  onClose: () => void;
  onAcknowledge: (alert: RiskAlertRecord) => void;
  onRequestDismiss: (alert: RiskAlertRecord) => void;
}

export function RiskAlertDetailDrawer({
  alert,
  onClose,
  onAcknowledge,
  onRequestDismiss,
}: RiskAlertDetailDrawerProps) {
  const sevMeta = alert ? RISK_SEVERITY_META[alert.severity] : null;
  const statusMeta = alert ? RISK_ALERT_STATUS_META[alert.status] : null;
  const canMutate = alert && alert.status !== "RESOLVED" && alert.status !== "DISMISSED";

  return (
    <FormDrawer
      open={Boolean(alert)}
      onClose={onClose}
      title={alert ? alert.title : "Detail Peringatan Risiko"}
      subtitle={alert ? `${alert.projectName} · Jenis: ${alert.kind}` : undefined}
      footer={
        <div style={{ display: "flex", justifyContent: "space-between", width: "100%", gap: 8 }}>
          <div style={{ display: "flex", gap: 8 }}>
            {canMutate && alert.status === "OPEN" && (
              <Button
                type="button"
                variant="secondary"
                size="sm"
                leftIcon={<Check size={14} aria-hidden="true" />}
                onClick={() => onAcknowledge(alert)}
              >
                Tandai Diketahui
              </Button>
            )}
            {canMutate && (
              <Button
                type="button"
                variant="danger"
                size="sm"
                leftIcon={<BellOff size={14} aria-hidden="true" />}
                onClick={() => onRequestDismiss(alert)}
              >
                Tutup / Bisukan
              </Button>
            )}
          </div>
          <Button type="button" variant="secondary" size="sm" onClick={onClose}>
            Tutup
          </Button>
        </div>
      }
    >
      {alert && sevMeta && statusMeta && (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <SeverityIcon severity={alert.severity} />
              <StatusBadge label={sevMeta.label} tone={sevMeta.tone} />
            </span>
            <StatusBadge label={statusMeta.label} tone={statusMeta.tone} />
          </div>

          <div
            style={{
              padding: 12,
              borderRadius: 8,
              border: "1px solid var(--tm-border)",
              backgroundColor: "var(--tm-surface-subtle)",
              fontSize: 13,
            }}
          >
            <strong style={{ display: "block", marginBottom: 4, color: "var(--tm-brand-900)" }}>
              Ringkasan Dampak
            </strong>
            <span style={{ color: "var(--tm-text-primary)" }}>{alert.impactSummary}</span>
          </div>

          <dl className="tm-meta-grid">
            <div className="tm-meta-item">
              <dt className="tm-meta-label">Proyek</dt>
              <dd className="tm-meta-value">{alert.projectName}</dd>
            </div>
            <div className="tm-meta-item">
              <dt className="tm-meta-label">Jenis Risiko</dt>
              <dd className="tm-meta-value">{alert.kind}</dd>
            </div>
            <div className="tm-meta-item">
              <dt className="tm-meta-label">Kunci Deduplikasi / Bukti</dt>
              <dd className="tm-meta-value tm-tabular">{alert.dedupeKey}</dd>
            </div>
            <div className="tm-meta-item">
              <dt className="tm-meta-label">ID Peristiwa Pemicu</dt>
              <dd className="tm-meta-value tm-tabular">
                {alert.eventId ?? "Pemicu terjadwal / sistem"}
              </dd>
            </div>
            <div className="tm-meta-item">
              <dt className="tm-meta-label">Dibuat</dt>
              <dd className="tm-meta-value tm-tabular">{formatDateTimeWIB(alert.createdAt)}</dd>
            </div>
            <div className="tm-meta-item">
              <dt className="tm-meta-label">Diperbarui</dt>
              <dd className="tm-meta-value tm-tabular">{formatDateTimeWIB(alert.updatedAt)}</dd>
            </div>
          </dl>

          {alert.dismissReason && (
            <div
              style={{
                padding: 12,
                borderRadius: 8,
                border: "1px solid var(--tm-warning-border)",
                backgroundColor: "var(--tm-warning-bg)",
                fontSize: 13,
              }}
            >
              <strong style={{ display: "block", marginBottom: 4 }}>
                Alasan Penutupan / Pembisuan
              </strong>
              <span>{alert.dismissReason}</span>
            </div>
          )}

          <p style={{ margin: 0, fontSize: 12.5, color: "var(--tm-text-secondary)" }}>
            Tindak lanjut: {sevMeta.definition} Penutupan permanen (`RESOLVED`) hanya dilakukan
            setelah hasil verifikasi tindakan terkonfirmasi (FR-19).
          </p>
        </div>
      )}
    </FormDrawer>
  );
}
