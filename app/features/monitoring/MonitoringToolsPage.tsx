"use client";

import { useState } from "react";
import { Eye, FileText, Lock, Play } from "lucide-react";
import {
  AppShell,
  Button,
  Card,
  CurrencyInput,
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
  ACTION_CLASS_META,
  ACTION_STATUS_META,
  AGENT_TOOL_OPTIONS,
  type AgentActionRecord,
} from "../../lib/monitoring/toolsApi";
import { DraftPreviewDrawer } from "./_components/DraftPreviewDrawer";
import { MonitoringSubNav } from "./_components/MonitoringSubNav";
import { useAgentTools } from "./_hooks/useAgentTools";

export function MonitoringToolsPage() {
  const {
    viewState,
    retryLoad,
    actions,
    runs,
    previewAction,
    setPreviewAction,
    modalOpen,
    setModalOpen,
    submitting,
    toolError,
    setToolError,
    executeTool,
  } = useAgentTools();

  const [toolName, setToolName] = useState("create_draft_rfq");
  const [selectedRunId, setSelectedRunId] = useState("");
  const [idempotencyKey, setIdempotencyKey] = useState(() => `tool-${Date.now()}`);
  const [supplierName, setSupplierName] = useState("PT Karya Semen Sentosa");
  const [materialName, setMaterialName] = useState("Semen Portland PCC 50kg");
  const [quantity, setQuantity] = useState("200");
  const [totalEstimate, setTotalEstimate] = useState("11950000");
  const [notes, setNotes] = useState("Draf internal untuk tinjauan tim pengadaan sebelum approval.");

  const openModal = () => {
    setToolError(null);
    setSelectedRunId((prev) => prev || runs[0]?.id || "");
    setIdempotencyKey(`tool-${toolName.slice(0, 8)}-${Date.now()}`);
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await executeTool({
      toolName,
      agentRunId: selectedRunId || runs[0]?.id || "",
      idempotencyKey,
      supplierName,
      materialName,
      quantity: Number(quantity) || 0,
      totalEstimate: Number(totalEstimate) || 0,
      notes,
    });
  };

  const draftCounts = {
    rfq: actions.filter((a) => a.actionType === "create_draft_rfq").length,
    po: actions.filter((a) => a.actionType === "create_draft_po").length,
    report: actions.filter((a) => a.actionType === "create_comparison_report").length,
  };

  const columns: DataTableColumn<AgentActionRecord>[] = [
    {
      key: "tool",
      header: "Alat & Jenis Draf",
      render: (row) => (
        <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <strong style={{ fontSize: 13, color: "var(--tm-brand-900)" }}>{row.actionType}</strong>
          <span style={{ fontSize: 12, color: "var(--tm-text-secondary)" }}>
            Jenis: {row.draftKind} · Key: <span className="tm-tabular">{row.idempotencyKey}</span>
          </span>
        </div>
      ),
    },
    {
      key: "class",
      header: "Klasifikasi (Draf vs Komitmen)",
      render: (row) => {
        const meta = ACTION_CLASS_META[row.actionClass];
        return <StatusBadge label={meta.label} tone={meta.tone} />;
      },
    },
    {
      key: "status",
      header: "Hasil / Kegagalan",
      render: (row) => {
        const meta = ACTION_STATUS_META[row.status];
        return (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 4 }}>
            <StatusBadge label={meta.label} tone={meta.tone} />
            {row.errorMessage && (
              <span style={{ fontSize: 12, color: "var(--tm-danger-text)" }}>
                {row.errorMessage}
              </span>
            )}
          </div>
        );
      },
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
      key: "preview",
      header: "Pratinjau",
      align: "right",
      render: (row) => (
        <Button
          variant="ghost"
          size="sm"
          leftIcon={<Eye size={14} aria-hidden="true" />}
          onClick={() => setPreviewAction(row)}
        >
          Pratinjau Draf
        </Button>
      ),
    },
  ];

  return (
    <AppShell activeNavId="monitoring" topbarTitle="Draf & Alat Agen (FR-17)">
      <MonitoringSubNav activeId="tools" />

      <PageHeader
        title="Draf & Alat Agen (RFQ, PO & Laporan)"
        subtitle="Pratinjau draf internal dipisahkan tegas dari komitmen eksternal. Setiap hasil atau kegagalan alat tercatat dengan idempotency key."
        actions={
          <Button
            variant="primary"
            size="md"
            leftIcon={<Play size={14} aria-hidden="true" />}
            onClick={openModal}
          >
            Jalankan Alat Agen
          </Button>
        }
      />

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: 14,
        }}
      >
        <Card style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <span style={{ fontSize: 12, color: "var(--tm-text-secondary)" }}>Draf RFQ</span>
          <strong className="tm-tabular" style={{ fontSize: 22, color: "var(--tm-brand-900)" }}>
            {draftCounts.rfq}
          </strong>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 12, color: "var(--tm-warning-text)" }}>
            <FileText size={13} aria-hidden="true" />
            Internal — belum dikirim
          </span>
        </Card>
        <Card style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <span style={{ fontSize: 12, color: "var(--tm-text-secondary)" }}>Draf PO</span>
          <strong className="tm-tabular" style={{ fontSize: 22, color: "var(--tm-brand-900)" }}>
            {draftCounts.po}
          </strong>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 12, color: "var(--tm-warning-text)" }}>
            <Lock size={13} aria-hidden="true" />
            Wajib approval sebelum komitmen
          </span>
        </Card>
        <Card style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <span style={{ fontSize: 12, color: "var(--tm-text-secondary)" }}>Draf Laporan</span>
          <strong className="tm-tabular" style={{ fontSize: 22, color: "var(--tm-brand-900)" }}>
            {draftCounts.report}
          </strong>
          <span style={{ fontSize: 12, color: "var(--tm-text-secondary)" }}>
            Ringkasan perbandingan &amp; bukti
          </span>
        </Card>
      </div>

      {viewState === "loading" ? (
        <LoadingState message="Memuat daftar draf dan eksekusi alat agen..." variant="table" />
      ) : viewState === "error" ? (
        <ErrorState
          title="Gagal memuat alat agen"
          message="Riwayat eksekusi alat belum dapat dimuat dari Backend."
          onRetry={retryLoad}
        />
      ) : actions.length === 0 ? (
        <EmptyState
          title="Belum ada draf atau eksekusi alat"
          description="Jalankan alat agen (seperti create_draft_rfq, create_draft_po, atau create_comparison_report) dari hasil investigasi FR-16."
          action={
            <Button variant="primary" size="sm" onClick={openModal}>
              Buat Draf Pertama
            </Button>
          }
        />
      ) : (
        <Card style={{ padding: 0, overflow: "hidden" }}>
          <DataTable
            columns={columns}
            data={actions}
            getRowKey={(row) => row.id}
          />
        </Card>
      )}

      <DraftPreviewDrawer action={previewAction} onClose={() => setPreviewAction(null)} />

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Jalankan Alat Agen (FR-17)"
        description="Hanya alat dalam allowlist MVP yang diizinkan. Alat di luar allowlist ditolak (403) dan dicatat sebagai gagal."
        maxWidth={540}
      >
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {toolError && (
            <div role="alert" className="tm-inline-alert tm-inline-alert-danger">
              {toolError}
            </div>
          )}

          <div className="tm-field">
            <label htmlFor="tm-tool-name" className="tm-label">
              Alat Agen
            </label>
            <CustomSelect
              id="tm-tool-name"
              value={toolName}
              onChange={setToolName}
              options={AGENT_TOOL_OPTIONS.map((t) => ({ value: t.value, label: t.label }))}
            />
          </div>

          <div className="tm-field">
            <label htmlFor="tm-tool-run" className="tm-label">
              Rujukan Investigasi (FR-16)
            </label>
            {runs.length > 0 ? (
              <CustomSelect
                id="tm-tool-run"
                value={selectedRunId || runs[0].id}
                onChange={setSelectedRunId}
                options={runs.map((r) => ({
                  value: r.id,
                  label: `${r.goal} (${r.id.slice(0, 8)})`,
                }))}
              />
            ) : (
              <div style={{ fontSize: 12.5, color: "var(--tm-warning-text)" }}>
                Belum ada investigasi (FR-16). Jalankan investigasi terlebih dahulu di tab
                Investigasi Agen.
              </div>
            )}
          </div>

          <div className="tm-field">
            <label htmlFor="tm-tool-idem" className="tm-label">
              Idempotency Key (BR-08)
            </label>
            <input
              placeholder="Contoh: RFQ-2027-001"
              id="tm-tool-idem"
              className="tm-input tm-tabular"
              value={idempotencyKey}
              onChange={(e) => setIdempotencyKey(e.target.value)}
              required
            />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <div className="tm-field">
              <label htmlFor="tm-tool-sup" className="tm-label">
                Pemasok
              </label>
              <input
                placeholder="PT Karya Mandiri"
                id="tm-tool-sup"
                className="tm-input"
                value={supplierName}
                onChange={(e) => setSupplierName(e.target.value)}
              />
            </div>
            <div className="tm-field">
              <label htmlFor="tm-tool-mat" className="tm-label">
                Material
              </label>
              <input
                placeholder="Semen PCC"
                id="tm-tool-mat"
                className="tm-input"
                value={materialName}
                onChange={(e) => setMaterialName(e.target.value)}
              />
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <div className="tm-field">
              <label htmlFor="tm-tool-qty" className="tm-label">
                Kuantitas
              </label>
              <input
                placeholder="100"
                id="tm-tool-qty"
                type="number"
                min={1}
                className="tm-input tm-tabular"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
              />
            </div>
            <div className="tm-field">
              <label htmlFor="tm-tool-total" className="tm-label">
                Estimasi Nilai
              </label>
              <CurrencyInput
                placeholder="5.950.000"
                id="tm-tool-total"
                value={totalEstimate}
                onChange={setTotalEstimate}
              />
            </div>
          </div>

          <div className="tm-field">
            <label htmlFor="tm-tool-notes" className="tm-label">
              Catatan Draf
            </label>
            <textarea
              placeholder="Contoh: Konfirmasi stok sebelum dikirim"
              id="tm-tool-notes"
              className="tm-textarea"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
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
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={submitting || runs.length === 0}
            >
              {submitting ? "Menjalankan..." : "Jalankan Alat"}
            </Button>
          </div>
        </form>
      </Modal>
    </AppShell>
  );
}
