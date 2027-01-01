"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import {
  AppShell,
  Button,
  CardButton,
  CurrencyInput,
  EmptyState,
  ErrorState,
  LoadingState,
  Modal,
  PageHeader,
  StatusBadge,
} from "../../components";
import { formatDateTimeWIB, formatRupiah } from "../../lib/format";
import { AGENT_RUN_STATUS_META } from "../../lib/monitoring/agentApi";
import { InvestigationTimelineCard } from "./_components/InvestigationTimelineCard";
import { MonitoringSubNav } from "./_components/MonitoringSubNav";
import { useAgentInvestigations } from "./_hooks/useAgentInvestigations";

export function MonitoringInvestigationsPage() {
  const {
    viewState,
    retryLoad,
    runs,
    activeRun,
    modalOpen,
    setModalOpen,
    setSelectedId,
    submitting,
    formError,
    setFormError,
    runInvestigation,
  } = useAgentInvestigations();

  const [materialName, setMaterialName] = useState("Semen Portland PCC 50kg");
  const [quantity, setQuantity] = useState("200");
  const [oldUnitPrice, setOldUnitPrice] = useState("58000");
  const [newUnitPrice, setNewUnitPrice] = useState("62000");
  const [budgetBaseline, setBudgetBaseline] = useState("120000000");
  const [sourceRef, setSourceRef] = useState("Pembaruan harga PT Karya Semen Sentosa");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await runInvestigation({
      materialName,
      quantity: Number(quantity),
      oldUnitPrice: Number(oldUnitPrice),
      newUnitPrice: Number(newUnitPrice),
      budgetBaseline: budgetBaseline ? Number(budgetBaseline) : null,
      sourceRef,
    });
  };

  return (
    <AppShell activeNavId="monitoring" topbarTitle="Investigasi & Rencana Agen (FR-16)">
      <MonitoringSubNav activeId="investigations" />

      <PageHeader
        title="Investigasi & Rencana Agen"
        subtitle="Telusuri linimasa dari pemicu hingga verifikasi, ringkasan dampak deterministik, asumsi, alternatif, dan batas persetujuan."
        actions={
          <Button
            variant="primary"
            size="md"
            leftIcon={<Plus size={15} aria-hidden="true" />}
            onClick={() => {
              setFormError(null);
              setModalOpen(true);
            }}
          >
            Jalankan Investigasi Baru
          </Button>
        }
      />

      {viewState === "loading" ? (
        <LoadingState message="Memuat riwayat investigasi agen..." variant="split" />
      ) : viewState === "error" ? (
        <ErrorState
          title="Gagal memuat investigasi agen"
          message="Daftar investigasi belum dapat dimuat dari Backend."
          onRetry={retryLoad}
        />
      ) : runs.length === 0 ? (
        <EmptyState
          title="Belum ada investigasi agen"
          description="Jalankan investigasi baru untuk menghitung dampak perubahan harga/risiko dan menyusun rencana tindakan."
          action={
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                setFormError(null);
                setModalOpen(true);
              }}
            >
              Jalankan Investigasi Pertama
            </Button>
          }
        />
      ) : (
        <div className="tm-split-layout">
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {runs.map((run) => {
              const meta = AGENT_RUN_STATUS_META[run.status];
              const isSelected = activeRun?.id === run.id;
              return (
                <CardButton
                  key={run.id}
                  selected={isSelected}
                  onClick={() => setSelectedId(run.id)}
                  style={{ display: "flex", flexDirection: "column", gap: 8, textAlign: "left" }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                      gap: 8,
                    }}
                  >
                    <strong style={{ fontSize: 13.5, color: "var(--tm-brand-900)" }}>
                      {run.goal}
                    </strong>
                    <StatusBadge label={meta.label} tone={meta.tone} />
                  </div>
                  <div style={{ fontSize: 12.5, color: "var(--tm-text-secondary)" }}>
                    {run.totalCostImpact !== null
                      ? `Dampak: ${formatRupiah(run.totalCostImpact)}`
                      : run.sourceRef}
                  </div>
                  <div className="tm-tabular" style={{ fontSize: 12, color: "var(--tm-text-muted)" }}>
                    {formatDateTimeWIB(run.createdAt)}
                  </div>
                </CardButton>
              );
            })}
          </div>

          {activeRun && <InvestigationTimelineCard run={activeRun} />}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Jalankan Investigasi Agen (FR-16)"
        description="Server Backend menghitung selisih biaya secara deterministik dan menahan komitmen hingga ada persetujuan."
        maxWidth={540}
      >
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {formError && (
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
              {formError}
            </div>
          )}

          <div className="tm-field">
            <label htmlFor="tm-inv-material" className="tm-label">
              Nama Material
            </label>
            <input
              id="tm-inv-material"
              className="tm-input"
              value={materialName}
              onChange={(e) => setMaterialName(e.target.value)}
              required
            />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <div className="tm-field">
              <label htmlFor="tm-inv-qty" className="tm-label">
                Jumlah Kebutuhan
              </label>
              <input
                id="tm-inv-qty"
                type="number"
                min={1}
                className="tm-input tm-tabular"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                required
              />
            </div>
            <div className="tm-field">
              <label htmlFor="tm-inv-budget" className="tm-label">
                Baseline Anggaran Proyek
              </label>
              <CurrencyInput
                id="tm-inv-budget"
                value={budgetBaseline}
                onChange={setBudgetBaseline}
              />
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <div className="tm-field">
              <label htmlFor="tm-inv-old" className="tm-label">
                Harga Satuan Lama
              </label>
              <CurrencyInput id="tm-inv-old" value={oldUnitPrice} onChange={setOldUnitPrice} />
            </div>
            <div className="tm-field">
              <label htmlFor="tm-inv-new" className="tm-label">
                Harga Satuan Baru
              </label>
              <CurrencyInput id="tm-inv-new" value={newUnitPrice} onChange={setNewUnitPrice} />
            </div>
          </div>

          <div className="tm-field">
            <label htmlFor="tm-inv-source" className="tm-label">
              Sumber / Rujukan
            </label>
            <input
              id="tm-inv-source"
              className="tm-input"
              value={sourceRef}
              onChange={(e) => setSourceRef(e.target.value)}
              required
            />
          </div>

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
              {submitting ? "Menganalisis..." : "Mulai Investigasi"}
            </Button>
          </div>
        </form>
      </Modal>
    </AppShell>
  );
}
