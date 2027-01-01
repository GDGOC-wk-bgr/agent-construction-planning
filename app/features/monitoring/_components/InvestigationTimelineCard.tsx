"use client";

import { AlertTriangle, CheckCircle2, Clock, Lock } from "lucide-react";
import { Card, StatusBadge } from "../../../components";
import { formatDateTimeWIB, formatNumber, formatRupiah } from "../../../lib/format";
import { AGENT_RUN_STATUS_META, type AgentRunRecord } from "../../../lib/monitoring/agentApi";

export interface InvestigationTimelineCardProps {
  run: AgentRunRecord;
}

export function InvestigationTimelineCard({ run }: InvestigationTimelineCardProps) {
  const statusMeta = AGENT_RUN_STATUS_META[run.status];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <Card style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "flex-start",
            justifyContent: "space-between",
            gap: 12,
            borderBottom: "1px solid var(--tm-border)",
            paddingBottom: 14,
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <h2 className="tm-section-title">{run.goal}</h2>
            <span style={{ fontSize: 12.5, color: "var(--tm-text-secondary)" }}>
              Rujukan: {run.sourceRef} · Dibuat {formatDateTimeWIB(run.createdAt)}
            </span>
          </div>
          <StatusBadge label={statusMeta.label} tone={statusMeta.tone} />
        </div>

        <dl className="tm-meta-grid">
          <div className="tm-meta-item">
            <dt className="tm-meta-label">Total Dampak Biaya</dt>
            <dd
              className="tm-meta-value tm-tabular"
              style={{
                color:
                  run.totalCostImpact && run.totalCostImpact > 0
                    ? "var(--tm-danger-text)"
                    : "var(--tm-brand-900)",
              }}
            >
              {run.totalCostImpact !== null ? formatRupiah(run.totalCostImpact) : "Data belum tersedia"}
            </dd>
          </div>
          <div className="tm-meta-item">
            <dt className="tm-meta-label">Selisih Harga / Satuan</dt>
            <dd className="tm-meta-value tm-tabular">
              {run.priceDeltaPerUnit !== null
                ? `${formatRupiah(run.priceDeltaPerUnit)} (${formatNumber(run.quantity)} unit)`
                : "Data belum tersedia"}
            </dd>
          </div>
          <div className="tm-meta-item">
            <dt className="tm-meta-label">Dampak ke Baseline Anggaran</dt>
            <dd className="tm-meta-value tm-tabular">
              {run.budgetImpactPct !== null
                ? `${run.budgetImpactPct.toFixed(2)}%`
                : "Baseline belum diisi"}
            </dd>
          </div>
          <div className="tm-meta-item">
            <dt className="tm-meta-label">Status Persetujuan Manusia</dt>
            <dd className="tm-meta-value">
              <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                <Lock size={13} aria-hidden="true" style={{ color: "var(--tm-warning-text)" }} />
                {run.status === "WAITING_APPROVAL"
                  ? "Wajib persetujuan sebelum komitmen (BR-10)"
                  : statusMeta.label}
              </span>
            </dd>
          </div>
        </dl>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: 12,
          }}
        >
          <div
            style={{
              padding: 12,
              borderRadius: 8,
              border: "1px solid var(--tm-border)",
              backgroundColor: "var(--tm-surface-subtle)",
            }}
          >
            <strong style={{ display: "block", fontSize: 12.5, marginBottom: 6 }}>
              Asumsi Perhitungan
            </strong>
            <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12.5, color: "var(--tm-text-secondary)" }}>
              {run.assumptions.length > 0 ? (
                run.assumptions.map((item, idx) => <li key={idx}>{item}</li>)
              ) : (
                <li>Perhitungan dampak dilakukan deterministik di Backend.</li>
              )}
            </ul>
          </div>

          <div
            style={{
              padding: 12,
              borderRadius: 8,
              border: "1px solid var(--tm-warning-border)",
              backgroundColor: "var(--tm-warning-bg)",
            }}
          >
            <strong style={{ display: "block", fontSize: 12.5, marginBottom: 6 }}>
              Alternatif &amp; Ketidakpastian
            </strong>
            <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12.5, color: "var(--tm-text-primary)" }}>
              {run.uncertainties.length > 0 ? (
                run.uncertainties.map((item, idx) => <li key={idx}>{item}</li>)
              ) : (
                <li>Bandingkan pemasok setara di Perbandingan (FR-11) sebelum komitmen.</li>
              )}
            </ul>
          </div>
        </div>
      </Card>

      <Card style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <h3 className="tm-section-title">Linimasa Investigasi (Pemicu → Verifikasi)</h3>
          <span style={{ fontSize: 12, color: "var(--tm-text-secondary)" }}>
            5 tahap jejak audit
          </span>
        </div>

        <ol
          style={{
            margin: 0,
            padding: 0,
            listStyle: "none",
            display: "flex",
            flexDirection: "column",
            gap: 12,
          }}
        >
          {run.timeline.map((step) => (
            <li
              key={step.id}
              style={{
                padding: 12,
                borderRadius: 8,
                border: "1px solid var(--tm-border)",
                backgroundColor: "var(--tm-surface)",
                display: "flex",
                flexDirection: "column",
                gap: 6,
              }}
            >
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 8,
                }}
              >
                <span
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                    fontWeight: 600,
                    fontSize: 13.5,
                    color: "var(--tm-brand-900)",
                  }}
                >
                  {step.statusTone === "success" ? (
                    <CheckCircle2 size={15} aria-hidden="true" style={{ color: "var(--tm-success)" }} />
                  ) : step.statusTone === "danger" ? (
                    <AlertTriangle size={15} aria-hidden="true" style={{ color: "var(--tm-danger-text)" }} />
                  ) : (
                    <Clock size={15} aria-hidden="true" style={{ color: "var(--tm-text-secondary)" }} />
                  )}
                  {step.stepTitle}
                </span>
                <StatusBadge label={step.statusLabel} tone={step.statusTone} />
              </div>

              <div style={{ fontSize: 13, color: "var(--tm-text-primary)" }}>{step.outcome}</div>

              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: 12,
                  fontSize: 12,
                  color: "var(--tm-text-secondary)",
                }}
              >
                <span className="tm-tabular">
                  Waktu: {step.timestamp ? formatDateTimeWIB(step.timestamp) : "Menunggu eksekusi"}
                </span>
                <span>Rujukan: {step.reference}</span>
              </div>
            </li>
          ))}
        </ol>
      </Card>
    </div>
  );
}
