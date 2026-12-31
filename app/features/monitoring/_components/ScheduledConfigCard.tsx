"use client";

import type { Dispatch, SetStateAction } from "react";
import { Lock } from "lucide-react";
import {
  Button,
  Card,
  Checkbox,
  CustomSelect,
  StatusBadge,
  ToggleSwitch,
} from "../../../components";
import {
  MONITORING_CADENCE_LABELS,
  type MonitoringCadence,
  type ScheduledMonitoringConfig,
} from "../../../lib/monitoring/types";

export interface ScheduledConfigCardProps {
  config: ScheduledMonitoringConfig;
  setConfig: Dispatch<SetStateAction<ScheduledMonitoringConfig>>;
  error: string | null;
  onSave: () => void;
}

export function ScheduledConfigCard({
  config,
  setConfig,
  error,
  onSave,
}: ScheduledConfigCardProps) {
  return (
    <Card focal style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div
        style={{
          borderBottom: "1px solid var(--tm-border)",
          paddingBottom: 16,
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <h2 className="tm-section-title">Monitoring Terjadwal Aktif</h2>
          <p style={{ margin: 0, fontSize: 13, color: "var(--tm-text-secondary)" }}>
            Agent memeriksa pembaruan harga, masa berlaku penawaran, dan status pengiriman secara berkala pada proyek ACTIVE.
          </p>
        </div>

        <ToggleSwitch
          id="mon-enabled"
          checked={config.enabled}
          onChange={(checked) => setConfig((prev) => ({ ...prev, enabled: checked }))}
          label={config.enabled ? "Aktif" : "Dijeda"}
        />
      </div>

      {error && (
        <div
          role="alert"
          style={{
            padding: "10px 12px",
            borderRadius: 8,
            backgroundColor: "var(--tm-danger-bg)",
            border: "1px solid var(--tm-danger-border)",
            color: "var(--tm-danger-text)",
            fontSize: 13,
          }}
        >
          {error}
        </div>
      )}

      {/* Group 1: Jadwal & Masa Berlaku */}
      <div className="tm-form-section">
        <h3 className="tm-form-section-title">1. Jadwal &amp; Cakupan Pemeriksaan</h3>
        <div className="tm-form-grid-3">
          <div className="tm-field">
            <label htmlFor="mon-cadence" className="tm-label">
              Frekuensi Pemeriksaan
            </label>
            <CustomSelect
              id="mon-cadence"
              value={config.cadence}
              onChange={(val) =>
                setConfig((prev) => ({ ...prev, cadence: val as MonitoringCadence }))
              }
              options={(Object.keys(MONITORING_CADENCE_LABELS) as MonitoringCadence[]).map(
                (key) => ({ value: key, label: MONITORING_CADENCE_LABELS[key] })
              )}
            />
            <span style={{ fontSize: 12, color: "var(--tm-text-secondary)" }}>
              Event perubahan harga tetap memicu investigasi seketika.
            </span>
          </div>

          <div className="tm-field">
            <label htmlFor="mon-expiry-days" className="tm-label">
              Pengingat Masa Berlaku Penawaran (Hari)
            </label>
            <input
              id="mon-expiry-days"
              type="number"
              min={1}
              max={30}
              className="tm-input tm-tabular"
              value={config.quotationExpiryLeadDays}
              onChange={(e) =>
                setConfig((prev) => ({
                  ...prev,
                  quotationExpiryLeadDays: Number(e.target.value) || 0,
                }))
              }
            />
            <span style={{ fontSize: 12, color: "var(--tm-text-secondary)" }}>
              Buat peringatan jika masa berlaku tersisa kurang dari jumlah hari ini.
            </span>
          </div>

          <div className="tm-field">
            <span className="tm-label">Pemeriksaan Risiko Kirim</span>
            <Checkbox
              id="mon-delivery-risk"
              checked={config.checkDeliveryRisk}
              onChange={(checked) =>
                setConfig((prev) => ({ ...prev, checkDeliveryRisk: checked }))
              }
              label="Pantau keterlambatan pengiriman"
              description="Bandingkan estimasi tiba dengan tenggat proyek."
            />
          </div>
        </div>
      </div>

      {/* Group 2: Ambang Batas Anggaran (BR-06: default 80% / 100%) */}
      <div className="tm-form-section">
        <h3 className="tm-form-section-title">
          2. Ambang Batas Peringatan Anggaran (Default: 80% / 100%)
        </h3>
        <div className="tm-meta-grid">
          <div className="tm-field">
            <label htmlFor="mon-warn-pct" className="tm-label">
              Ambang Peringatan (%)
            </label>
            <input
              id="mon-warn-pct"
              type="number"
              min={1}
              max={100}
              className="tm-input tm-tabular"
              value={config.budgetWarningPct}
              onChange={(e) =>
                setConfig((prev) => ({ ...prev, budgetWarningPct: Number(e.target.value) || 0 }))
              }
            />
          </div>

          <div className="tm-field">
            <label htmlFor="mon-crit-pct" className="tm-label">
              Ambang Kritis (%)
            </label>
            <input
              id="mon-crit-pct"
              type="number"
              min={1}
              max={200}
              className="tm-input tm-tabular"
              value={config.budgetCriticalPct}
              onChange={(e) =>
                setConfig((prev) => ({ ...prev, budgetCriticalPct: Number(e.target.value) || 0 }))
              }
            />
          </div>
        </div>
      </div>

      {/* Group 3: Preferensi Notifikasi */}
      <div className="tm-form-section">
        <h3 className="tm-form-section-title">3. Preferensi Notifikasi</h3>
        <div className="tm-meta-grid">
          <Checkbox
            id="mon-notify-crit"
            checked={config.notifyInAppCritical}
            onChange={(checked) =>
              setConfig((prev) => ({ ...prev, notifyInAppCritical: checked }))
            }
            label="Notifikasi peringatan kritis & persetujuan"
            description="Tampilkan pemberitahuan aplikasi saat risiko tinggi/kritis muncul."
          />

          <Checkbox
            id="mon-notify-fail"
            checked={config.notifyOnRunFailure}
            onChange={(checked) =>
              setConfig((prev) => ({ ...prev, notifyOnRunFailure: checked }))
            }
            label="Pemberitahuan kegagalan jadwal"
            description="Beritahu segera jika run terjadwal gagal atau timeout."
          />
        </div>
      </div>

      {/* Group 4: Batas Wewenang AI Agent (Editable low-risk vs Locked human-approval) */}
      <div className="tm-form-section">
        <h3 className="tm-form-section-title">4. Batas Wewenang AI Agent</h3>
        <div
          style={{
            padding: 16,
            borderRadius: 10,
            backgroundColor: "var(--tm-surface-muted)",
            border: "1px solid var(--tm-border)",
            display: "flex",
            flexDirection: "column",
            gap: 12,
          }}
        >
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
            <strong style={{ fontSize: 13.5, color: "var(--tm-brand-900)" }}>
              Tindakan Otomatis (Dapat Diatur per Proyek)
            </strong>
            <StatusBadge label="Dapat dikonfigurasi" tone="info" />
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <Checkbox
              id="ai-perm-draft"
              checked={config.aiPermissions.allowAutoDraft}
              onChange={(checked) =>
                setConfig((prev) => ({
                  ...prev,
                  aiPermissions: { ...prev.aiPermissions, allowAutoDraft: checked },
                }))
              }
              label="Buat draf RFQ, PO, dan laporan perbandingan otomatis"
              description="Draf bersifat internal dan tidak menciptakan komitmen eksternal."
            />
            <Checkbox
              id="ai-perm-alt"
              checked={config.aiPermissions.allowAutoAlternativeSearch}
              onChange={(checked) =>
                setConfig((prev) => ({
                  ...prev,
                  aiPermissions: { ...prev.aiPermissions, allowAutoAlternativeSearch: checked },
                }))
              }
              label="Cari kandidat supplier alternatif dari direktori internal"
              description="Menyusun opsi pembanding saat harga berubah atau stok terganggu."
            />
            <Checkbox
              id="ai-perm-info"
              checked={config.aiPermissions.allowAutoInfoRequest}
              onChange={(checked) =>
                setConfig((prev) => ({
                  ...prev,
                  aiPermissions: { ...prev.aiPermissions, allowAutoInfoRequest: checked },
                }))
              }
              label="Siapkan permintaan pembaruan penawaran saat mendekati kedaluwarsa"
              description="Bila nonaktif, Agent hanya mengirim pengingat di Monitoring Inbox."
            />
          </div>
        </div>

        <div
          style={{
            padding: 14,
            borderRadius: 10,
            backgroundColor: "var(--tm-warning-bg)",
            border: "1px solid var(--tm-warning-border)",
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 10,
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
            <strong style={{ fontSize: 13, color: "var(--tm-brand-900)" }}>
              Tindakan Wajib Persetujuan Manusia (BR-10)
            </strong>
            <span style={{ fontSize: 13, color: "var(--tm-text-body)" }}>
              Penerbitan PO resmi, perubahan supplier terkomitmen, kontrak, dan pembayaran tidak dapat dijalankan otomatis.
            </span>
          </div>
          <StatusBadge
            label="Selalu Wajib"
            tone="warning"
            icon={<Lock size={12} aria-hidden="true" />}
          />
        </div>
      </div>

      <div
        style={{
          borderTop: "1px solid var(--tm-border)",
          paddingTop: 16,
          display: "flex",
          justifyContent: "flex-end",
        }}
      >
        <Button variant="primary" size="md" onClick={onSave}>
          Simpan Pengaturan
        </Button>
      </div>
    </Card>
  );
}
