"use client";

import { useRef, useState } from "react";
import { UploadCloud } from "lucide-react";
import { Button } from "../../../components";

export interface QuotationDropzoneProps {
  onSimulateUpload: (fileName?: string) => void;
  onSwitchManual: () => void;
}

export function QuotationDropzone({
  onSimulateUpload,
  onSwitchManual,
}: QuotationDropzoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFiles = (files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;
    onSimulateUpload(file.name);
  };

  return (
    <div
      className="tm-dropzone"
      data-dragging={isDragging ? "true" : "false"}
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setIsDragging(false);
        handleFiles(e.dataTransfer.files);
      }}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.png,.jpg,.jpeg,.xlsx,.xls"
        style={{ display: "none" }}
        onChange={(e) => handleFiles(e.target.files)}
      />

      <div
        style={{
          width: 44,
          height: 44,
          borderRadius: 9999,
          backgroundColor: "var(--tm-primary-50)",
          color: "var(--tm-primary-600)",
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
        }}
        aria-hidden="true"
      >
        <UploadCloud size={20} strokeWidth={1.8} />
      </div>

      <div style={{ fontSize: 15, fontWeight: 600, color: "var(--tm-brand-900)" }}>
        Seret &amp; lepas file penawaran (PDF / Gambar / XLSX)
      </div>

      <p style={{ margin: 0, fontSize: 13, color: "var(--tm-text-secondary)", maxWidth: 580 }}>
        AI Agent mengisi otomatis seluruh kolom dan memberi tanda kepercayaan sebelum Anda mengonfirmasi.
      </p>

      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: 8,
          marginTop: 6,
        }}
      >
        <Button variant="primary" size="md" onClick={() => onSimulateUpload()}>
          Simulasikan Unggah &amp; Ekstrak AI
        </Button>
        <Button
          variant="secondary"
          size="md"
          onClick={() => fileInputRef.current?.click()}
        >
          Pilih File Lokal
        </Button>
        <Button variant="secondary" size="md" onClick={onSwitchManual}>
          Input Manual (Alternatif)
        </Button>
      </div>
    </div>
  );
}
