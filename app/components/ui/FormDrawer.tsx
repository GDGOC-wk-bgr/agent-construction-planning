"use client";

import { useEffect, type ReactNode } from "react";
import { X } from "lucide-react";

export interface FormDrawerProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
  maxWidth?: number;
}

/**
 * Slide-over right drawer for detail inspection and side-panel forms.
 */
export function FormDrawer({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
  maxWidth = 520,
}: FormDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="tm-drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="tm-drawer" style={{ maxWidth }}>
        <div
          style={{
            padding: "16px 20px",
            borderBottom: "1px solid var(--tm-border)",
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            gap: 12,
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <h2 style={{ margin: 0, fontSize: 16, fontWeight: 600, color: "var(--tm-brand-900)" }}>{title}</h2>
            {subtitle && (
              <p style={{ margin: 0, fontSize: 13, color: "var(--tm-text-secondary)" }}>{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            className="tm-btn tm-btn-ghost tm-btn-icon"
            onClick={onClose}
            aria-label="Tutup panel"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>

        <div className="tm-scroll-pane" style={{ padding: 20, overflowY: "auto", flex: 1 }}>{children}</div>

        {footer && (
          <div
            style={{
              padding: "14px 20px",
              borderTop: "1px solid var(--tm-border)",
              backgroundColor: "var(--tm-surface-muted)",
              display: "flex",
              justifyContent: "flex-end",
              flexWrap: "wrap",
              gap: 8,
            }}
          >
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
