"use client";

import { useState } from "react";
import { Download, Send } from "lucide-react";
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
  PageHeader,
  StatusBadge,
  type DataTableColumn,
} from "../../components";
import { formatDateTimeWIB } from "../../lib/format";
import { RFQ_STATUS_META, type RfqSendResultRecord } from "../../lib/monitoring/rfqApi";
import { MonitoringSubNav } from "./_components/MonitoringSubNav";
import { useRfqSender } from "./_hooks/useRfqSender";

export function MonitoringRfqPage() {
  const { viewState, suppliers, history, submitting, formError, sendRfq, downloadDraft } =
    useRfqSender();

  const [selectedSupplierId, setSelectedSupplierId] = useState("");
  const [recipientEmail, setRecipientEmail] = useState("");
  const [subject, setSubject] = useState("Permintaan Penawaran (RFQ): Semen Portland PCC 50kg");
  const [body, setBody] = useState(
    "Mohon kirimkan penawaran terbaru untuk 200 sak Semen Portland PCC 50kg lengkap dengan ongkos kirim ke Bogor, masa berlaku, dan garansi."
  );
  const [approved, setApproved] = useState(false);
  const [channelEnabled, setChannelEnabled] = useState(true);
  const [simulateMissingReceipt, setSimulateMissingReceipt] = useState(false);

  const effectiveSupplierId = selectedSupplierId || suppliers[0]?.id || "";
  const effectiveSupplier = suppliers.find((s) => s.id === effectiveSupplierId);
  const effectiveEmail =
    recipientEmail ||
    (effectiveSupplier && effectiveSupplier.email !== "Data belum tersedia"
      ? effectiveSupplier.email
      : "");

  const handleSupplierChange = (supId: string) => {
    setSelectedSupplierId(supId);
    const found = suppliers.find((s) => s.id === supId);
    setRecipientEmail(
      found && found.email && found.email !== "Data belum tersedia" ? found.email : ""
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await sendRfq({
      supplierId: effectiveSupplierId,
      recipientEmail: effectiveEmail,
      subject,
      body,
      approved,
      channelEnabled,
      simulateMissingReceipt,
    });
  };

  const columns: DataTableColumn<RfqSendResultRecord>[] = [
    {
      key: "recipient",
      header: "Penerima & Subjek",
      render: (row) => (
        <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <strong style={{ fontSize: 13, color: "var(--tm-brand-900)" }}>
            {row.supplierName}
          </strong>
          <span style={{ fontSize: 12, color: "var(--tm-text-secondary)" }}>
            {row.recipientEmail} · {row.subject}
          </span>
        </div>
      ),
    },
    {
      key: "status",
      header: "Status Pengiriman",
      render: (row) => {
        const meta = RFQ_STATUS_META[row.status];
        return (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 4 }}>
            <StatusBadge label={meta.label} tone={meta.tone} />
            <span style={{ fontSize: 12, color: "var(--tm-text-secondary)" }}>{row.detail}</span>
            {row.providerMessageId && (
              <span className="tm-tabular" style={{ fontSize: 11.5, color: "var(--tm-text-muted)" }}>
                ID Bukti: {row.providerMessageId}
              </span>
            )}
          </div>
        );
      },
    },
    {
      key: "sentAt",
      header: "Waktu (WIB)",
      render: (row) => (
        <span className="tm-tabular" style={{ fontSize: 12.5 }}>
          {formatDateTimeWIB(row.sentAt)}
        </span>
      ),
    },
    {
      key: "draft",
      header: "Draf",
      align: "right",
      render: (row) =>
        row.downloadableDraft ? (
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<Download size={14} aria-hidden="true" />}
            onClick={() => downloadDraft(row)}
          >
            Unduh Draf
          </Button>
        ) : (
          <span style={{ fontSize: 12, color: "var(--tm-text-muted)" }}>-</span>
        ),
    },
  ];

  return (
    <AppShell activeNavId="monitoring" topbarTitle="Pengiriman RFQ (FR-24)">
      <MonitoringSubNav activeId="rfq" />

      <PageHeader
        title="Pengiriman RFQ & Konfirmasi Penerima"
        subtitle="Konfirmasi penerima dan persetujuan manusia wajib sebelum pengiriman. Jika kanal belum aktif, draf RFQ ditawarkan untuk diunduh."
      />

      {viewState === "loading" ? (
        <LoadingState message="Memuat daftar pemasok untuk RFQ..." variant="cards" />
      ) : viewState === "error" ? (
        <ErrorState
          title="Gagal memuat pemasok"
          message="Daftar pemasok belum dapat dimuat dari Backend."
        />
      ) : (
        <Card style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <h2 className="tm-section-title">Formulir Konfirmasi &amp; Kirim RFQ</h2>

          {formError && (
            <div role="alert" className="tm-inline-alert tm-inline-alert-danger">
              {formError}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <div className="tm-field">
                <label htmlFor="tm-rfq-supplier" className="tm-label">
                  Pemasok Penerima
                </label>
                <CustomSelect
                  id="tm-rfq-supplier"
                  value={effectiveSupplierId}
                  onChange={handleSupplierChange}
                  options={suppliers.map((s) => ({ value: s.id, label: s.name }))}
                />
              </div>
              <div className="tm-field">
                <label htmlFor="tm-rfq-email" className="tm-label">
                  Email Penerima (Konfirmasi)
                </label>
                <input
                  id="tm-rfq-email"
                  type="email"
                  className="tm-input"
                  value={effectiveEmail}
                  onChange={(e) => setRecipientEmail(e.target.value)}
                  placeholder="Contoh: sales@pemasok.id"
                  required
                />
              </div>
            </div>

            <div className="tm-field">
              <label htmlFor="tm-rfq-subject" className="tm-label">
                Subjek RFQ
              </label>
              <input
                placeholder="Permintaan harga semen PCC"
                id="tm-rfq-subject"
                className="tm-input"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                required
              />
            </div>

            <div className="tm-field">
              <label htmlFor="tm-rfq-body" className="tm-label">
                Isi Permintaan Penawaran
              </label>
              <textarea
                placeholder="Cantumkan spesifikasi, jumlah, lokasi, dan jadwal pengiriman"
                id="tm-rfq-body"
                className="tm-textarea"
                rows={3}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                required
              />
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                gap: 10,
                padding: 12,
                borderRadius: 8,
                border: "1px solid var(--tm-border)",
                backgroundColor: "var(--tm-surface-subtle)",
              }}
            >
              <Checkbox
                id="tm-rfq-approved"
                checked={approved}
                onChange={setApproved}
                label="Persetujuan manusia sudah diberikan"
                description="Tanpa centang ini, Backend memblokir pengiriman (BLOCKED_NO_APPROVAL)."
              />
              <Checkbox
                id="tm-rfq-channel"
                checked={channelEnabled}
                onChange={setChannelEnabled}
                label="Kanal pengiriman aktif"
                description="Jika nonaktif, sistem mengembalikan draf RFQ untuk diunduh (DRAFT_ONLY)."
              />
              <Checkbox
                id="tm-rfq-miss"
                checked={simulateMissingReceipt}
                onChange={setSimulateMissingReceipt}
                label="Simulasikan bukti kirim hilang"
                description="Menghasilkan status SENT_UNCONFIRMED tanpa ID bukti penyedia."
              />
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <Button
                type="submit"
                variant="primary"
                size="md"
                leftIcon={<Send size={14} aria-hidden="true" />}
                disabled={submitting || !effectiveSupplierId}
              >
                {submitting ? "Memproses..." : "Kirim / Proses RFQ"}
              </Button>
            </div>
          </form>
        </Card>
      )}

      {history.length === 0 ? (
        <EmptyState
          title="Belum ada riwayat pengiriman RFQ"
          description="Hasil pengiriman, blokir persetujuan, atau draf unduhan RFQ akan tercatat di sini."
        />
      ) : (
        <Card style={{ padding: 0, overflow: "hidden" }}>
          <DataTable columns={columns} data={history} getRowKey={(row) => row.id} />
        </Card>
      )}
    </AppShell>
  );
}
