"use client";

import { useState } from "react";
import { Button } from "./Button";
import { Modal } from "./Modal";

export interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: (reason?: string) => void;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  requireReason?: boolean;
  reasonLabel?: string;
  reasonPlaceholder?: string;
  loading?: boolean;
}

/**
 * Confirmation dialog for destructive or policy-gated actions (supports mandatory reason).
 */
export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = "Konfirmasi",
  cancelLabel = "Batal",
  destructive = false,
  requireReason = false,
  reasonLabel = "Alasan",
  reasonPlaceholder = "Tuliskan alasan tindakan ini...",
  loading = false,
}: ConfirmDialogProps) {
  const [reason, setReason] = useState("");
  const [touched, setTouched] = useState(false);

  const trimmedReason = reason.trim();
  const isInvalid = requireReason && trimmedReason.length === 0;

  const handleClose = () => {
    setReason("");
    setTouched(false);
    onClose();
  };

  const handleConfirm = () => {
    if (isInvalid) {
      setTouched(true);
      return;
    }
    onConfirm(requireReason ? trimmedReason : undefined);
    setReason("");
    setTouched(false);
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={title}
      maxWidth={460}
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={handleClose} disabled={loading}>
            {cancelLabel}
          </Button>
          <Button
            variant={destructive ? "danger" : "primary"}
            size="sm"
            onClick={handleConfirm}
            loading={loading}
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <p style={{ margin: 0, fontSize: 13, lineHeight: "20px", color: "var(--tm-text-body)" }}>
          {description}
        </p>

        {requireReason && (
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <label
              htmlFor="tm-confirm-reason"
              style={{ fontSize: 13, fontWeight: 500, color: "var(--tm-brand-900)" }}
            >
              {reasonLabel} <span style={{ color: "var(--tm-danger-text)" }}>*</span>
            </label>
            <textarea
              id="tm-confirm-reason"
              className="tm-textarea"
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder={reasonPlaceholder}
            />
            {touched && isInvalid && (
              <span style={{ fontSize: 12, color: "var(--tm-danger-text)" }}>
                Alasan wajib diisi sebelum melanjutkan.
              </span>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
}
