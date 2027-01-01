"use client";

import { Lock } from "lucide-react";
import { Button, FormDrawer, StatusBadge } from "../../../components";
import { formatDateTimeWIB, formatNumber, formatRupiah } from "../../../lib/format";
import {
  ACTION_CLASS_META,
  ACTION_STATUS_META,
  type AgentActionRecord,
} from "../../../lib/monitoring/toolsApi";

export interface DraftPreviewDrawerProps {
  action: AgentActionRecord | null;
  onClose: () => void;
}

export function DraftPreviewDrawer({ action, onClose }: DraftPreviewDrawerProps) {
  const classMeta = action ? ACTION_CLASS_META[action.actionClass] : null;
  const statusMeta = action ? ACTION_STATUS_META[action.status] : null;
  const p = action?.payload ?? {};
  const supplierName = typeof p.supplier_name === "string" ? p.supplier_name : "Belum ditentukan";
  const materialName = typeof p.material_name === "string" ? p.material_name : "Belum ditentukan";
  const qty = typeof p.quantity === "number" ? p.quantity : Number(p.quantity || 0);
  const totalEst =
    typeof p.total_estimate === "number" ? p.total_estimate : Number(p.total_estimate || 0);
  const notes = typeof p.notes === "string" ? p.notes : "";

  return (
    <FormDrawer
      open={Boolean(action)}
      onClose={onClose}
      title={action ? `Pratinjau ${action.draftKind}: ${action.actionType}` : "Pratinjau Draf"}
      subtitle={action ? `Idempotency key: ${action.idempotencyKey}` : undefined}
      footer={
        <Button type="button" variant="secondary" size="sm" onClick={onClose}>
          Tutup
        </Button>
      }
    >
      {action && classMeta && statusMeta && (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
            <StatusBadge label={classMeta.label} tone={classMeta.tone} />
            <StatusBadge label={statusMeta.label} tone={statusMeta.tone} />
          </div>

          {action.errorMessage && (
            <div
              role="alert"
              style={{
                padding: 12,
                borderRadius: 8,
                border: "1px solid var(--tm-danger-border)",
                backgroundColor: "var(--tm-danger-bg)",
                color: "var(--tm-danger-text)",
                fontSize: 13,
              }}
            >
              <strong>Kegagalan Alat:</strong> {action.errorMessage}
            </div>
          )}

          <div
            style={{
              padding: 14,
              borderRadius: 10,
              border: "1px dashed var(--tm-border-strong)",
              backgroundColor: "var(--tm-surface-subtle)",
              display: "flex",
              flexDirection: "column",
              gap: 10,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <strong style={{ fontSize: 13.5, color: "var(--tm-brand-900)" }}>
                Dokumen Pratinjau ({action.draftKind})
              </strong>
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 4,
                  fontSize: 11.5,
                  color: "var(--tm-warning-text)",
                  fontWeight: 600,
                }}
              >
                <Lock size={12} aria-hidden="true" />
                Bukan Komitmen Resmi
              </span>
            </div>

            <dl className="tm-meta-grid">
              <div className="tm-meta-item">
                <dt className="tm-meta-label">Pemasok Tujuan</dt>
                <dd className="tm-meta-value">{supplierName}</dd>
              </div>
              <div className="tm-meta-item">
                <dt className="tm-meta-label">Material &amp; Kuantitas</dt>
                <dd className="tm-meta-value tm-tabular">
                  {materialName} ({formatNumber(qty)} unit)
                </dd>
              </div>
              <div className="tm-meta-item">
                <dt className="tm-meta-label">Estimasi Nilai</dt>
                <dd className="tm-meta-value tm-tabular">
                  {totalEst > 0 ? formatRupiah(totalEst) : "Belum diisi"}
                </dd>
              </div>
              <div className="tm-meta-item">
                <dt className="tm-meta-label">Versi Data &amp; Waktu</dt>
                <dd className="tm-meta-value tm-tabular">
                  v{action.dataVersion} · {formatDateTimeWIB(action.createdAt)}
                </dd>
              </div>
            </dl>

            {notes && (
              <div style={{ fontSize: 12.5, color: "var(--tm-text-secondary)" }}>
                <strong>Catatan Draf:</strong> {notes}
              </div>
            )}
          </div>

          <p style={{ margin: 0, fontSize: 12.5, color: "var(--tm-text-secondary)" }}>
            Draf internal ini tidak mengirimkan RFQ/PO ke pihak eksternal dan tidak memicu
            pembayaran. Pengiriman resmi wajib melalui Pusat Persetujuan (FR-18).
          </p>
        </div>
      )}
    </FormDrawer>
  );
}
