"use client";

import { useState } from "react";
import { AlertTriangle, ExternalLink, Search } from "lucide-react";
import {
  Button,
  Checkbox,
  CustomSelect,
  Modal,
  StatusBadge,
  TrustLabel,
} from "../../../components";
import { ApiError } from "../../../lib/api/client";
import { formatDateTimeWIB } from "../../../lib/format";
import {
  searchExternalSuppliersApi,
  type MappedExternalResult,
} from "../../../lib/suppliers/externalSearchApi";

export interface ExternalSupplierSearchModalProps {
  open: boolean;
  onClose: () => void;
  onOpenManualAdd: () => void;
}

const PROVIDER_OPTIONS = [
  {
    value: "katalog-bina-konstruksi",
    label: "Katalog Bina Konstruksi (Simulasi Berizin)",
  },
  {
    value: "",
    label: "Tanpa penyedia eksternal (fallback internal)",
  },
];

export function ExternalSupplierSearchModal({
  open,
  onClose,
  onOpenManualAdd,
}: ExternalSupplierSearchModalProps) {
  const [query, setQuery] = useState("Semen");
  const [area, setArea] = useState("Bogor");
  const [providerId, setProviderId] = useState("katalog-bina-konstruksi");
  const [simulateDown, setSimulateDown] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [warning, setWarning] = useState<string | null>(null);
  const [fallbackUsed, setFallbackUsed] = useState(false);
  const [retrievedAt, setRetrievedAt] = useState<string | null>(null);
  const [results, setResults] = useState<MappedExternalResult[] | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) {
      setError("Kata kunci pencarian wajib diisi.");
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const res = await searchExternalSuppliersApi({
        query,
        area: area.trim() || null,
        provider_id: providerId || null,
        simulate_provider_down: simulateDown,
      });
      setResults(res.results);
      setFallbackUsed(res.fallbackUsed);
      setWarning(res.warning);
      setRetrievedAt(res.retrievedAt);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.detail
          : "Gagal menghubungi layanan pencarian. Pencarian internal & input manual tetap tersedia."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Pencarian Supplier Eksternal (FR-23)"
      description="Menampilkan tautan sumber dan waktu pengambilan data. Bila penyedia eksternal gagal, sistem otomatis fallback ke direktori internal."
      maxWidth={640}
      footer={
        <div style={{ display: "flex", justifyContent: "space-between", width: "100%", gap: 8 }}>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => {
              onClose();
              onOpenManualAdd();
            }}
          >
            Input Manual Tetap Tersedia
          </Button>
          <Button type="button" variant="secondary" size="sm" onClick={onClose}>
            Tutup
          </Button>
        </div>
      }
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <form onSubmit={handleSearch} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <div className="tm-field">
              <label htmlFor="tm-ext-query" className="tm-label">
                Kata Kunci Material / Supplier
              </label>
              <input
                id="tm-ext-query"
                className="tm-input"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Contoh: Semen"
                required
              />
            </div>
            <div className="tm-field">
              <label htmlFor="tm-ext-area" className="tm-label">
                Area Layanan (opsional)
              </label>
              <input
                id="tm-ext-area"
                className="tm-input"
                value={area}
                onChange={(e) => setArea(e.target.value)}
                placeholder="Contoh: Bogor"
              />
            </div>
          </div>

          <div className="tm-field">
            <label htmlFor="tm-ext-provider" className="tm-label">
              Penyedia Eksternal Berizin
            </label>
            <CustomSelect
              id="tm-ext-provider"
              value={providerId}
              onChange={setProviderId}
              options={PROVIDER_OPTIONS}
            />
          </div>

          <Checkbox
            id="tm-ext-sim-down"
            checked={simulateDown}
            onChange={setSimulateDown}
            label="Simulasikan penyedia eksternal sedang mati"
            description="Menguji fallback otomatis ke hasil internal tanpa menghambat input manual."
          />

          <div style={{ display: "flex", justifyContent: "flex-end" }}>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              leftIcon={<Search size={14} aria-hidden="true" />}
              disabled={loading}
            >
              {loading ? "Mencari..." : "Cari Supplier"}
            </Button>
          </div>
        </form>

        {error && (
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
            {error}
          </div>
        )}

        {warning && (
          <div
            role="status"
            style={{
              padding: "10px 12px",
              borderRadius: 8,
              border: "1px solid var(--tm-warning-border)",
              backgroundColor: "var(--tm-warning-bg)",
              color: "var(--tm-text-primary)",
              fontSize: 13,
              display: "flex",
              alignItems: "flex-start",
              gap: 8,
            }}
          >
            <AlertTriangle
              size={16}
              aria-hidden="true"
              style={{ color: "var(--tm-warning-text)", flexShrink: 0, marginTop: 2 }}
            />
            <span>
              <strong>{fallbackUsed ? "Fallback Internal Aktif:" : "Catatan:"}</strong> {warning}
            </span>
          </div>
        )}

        {results !== null && (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                fontSize: 12,
                color: "var(--tm-text-secondary)",
              }}
            >
              <span>{results.length} hasil ditemukan</span>
              {retrievedAt && (
                <span className="tm-tabular">
                  Diambil: {formatDateTimeWIB(retrievedAt)}
                </span>
              )}
            </div>

            {results.length === 0 ? (
              <div style={{ fontSize: 13, color: "var(--tm-text-secondary)" }}>
                Tidak ada supplier cocok. Gunakan tombol <strong>Input Manual Tetap Tersedia</strong>.
              </div>
            ) : (
              results.map((item) => (
                <div
                  key={item.key}
                  style={{
                    padding: 12,
                    borderRadius: 8,
                    border: "1px solid var(--tm-border)",
                    backgroundColor: "var(--tm-surface-subtle)",
                    display: "flex",
                    flexDirection: "column",
                    gap: 6,
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                      gap: 8,
                      flexWrap: "wrap",
                    }}
                  >
                    <strong style={{ fontSize: 13.5, color: "var(--tm-brand-900)" }}>
                      {item.name}
                    </strong>
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                      <StatusBadge
                        label={item.sourceType === "external" ? "Eksternal" : "Internal"}
                        tone={item.sourceType === "external" ? "info" : "neutral"}
                      />
                      <TrustLabel status={item.trustState} />
                    </div>
                  </div>
                  <div style={{ fontSize: 12.5, color: "var(--tm-text-secondary)" }}>
                    Sumber: {item.sourceName} · Area: {item.areaLabel}
                  </div>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: 8,
                      flexWrap: "wrap",
                      fontSize: 12,
                    }}
                  >
                    <span className="tm-tabular" style={{ color: "var(--tm-text-muted)" }}>
                      Waktu ambil: {formatDateTimeWIB(item.retrievedAt)}
                    </span>
                    {item.referenceUrl && (
                      <a
                        href={item.referenceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 4,
                          color: "var(--tm-primary-600)",
                          fontWeight: 500,
                        }}
                      >
                        <span>Lihat Tautan Sumber</span>
                        <ExternalLink size={12} aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </Modal>
  );
}
