"use client";

import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { X } from "lucide-react";

export type ToastTone = "success" | "error" | "warning" | "info";

export interface ToastItem {
  id: string;
  title: string;
  message?: string;
  tone: ToastTone;
}

interface ToastContextValue {
  showToast: (toast: Omit<ToastItem, "id">) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

const TONE_STYLES: Record<ToastTone, { bg: string; border: string; titleColor: string }> = {
  success: {
    bg: "var(--tm-success-bg)",
    border: "var(--tm-success-border)",
    titleColor: "var(--tm-success-text)",
  },
  error: {
    bg: "var(--tm-danger-bg)",
    border: "var(--tm-danger-border)",
    titleColor: "var(--tm-danger-text)",
  },
  warning: {
    bg: "var(--tm-warning-bg)",
    border: "var(--tm-warning-border)",
    titleColor: "var(--tm-warning-text)",
  },
  info: {
    bg: "var(--tm-info-bg)",
    border: "var(--tm-info-border)",
    titleColor: "var(--tm-info-text)",
  },
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    (toast: Omit<ToastItem, "id">) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { ...toast, id }]);
      setTimeout(() => {
        dismissToast(id);
      }, 4500);
    },
    [dismissToast]
  );

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="true"
        style={{
          position: "fixed",
          right: 16,
          bottom: 16,
          zIndex: 60,
          display: "flex",
          flexDirection: "column",
          gap: 8,
          maxWidth: 360,
          width: "calc(100% - 32px)",
        }}
      >
        {toasts.map((item) => {
          const style = TONE_STYLES[item.tone];
          return (
            <div
              key={item.id}
              role="status"
              className="tm-toast-item"
              style={{
                backgroundColor: style.bg,
                border: `1px solid ${style.border}`,
                borderRadius: "var(--tm-radius-md)",
                boxShadow: "var(--tm-shadow-overlay)",
                padding: "12px 14px",
                display: "flex",
                alignItems: "flex-start",
                justifyContent: "space-between",
                gap: 10,
              }}
            >
              <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                <strong style={{ fontSize: 13, color: style.titleColor }}>{item.title}</strong>
                {item.message && (
                  <span style={{ fontSize: 12, color: "var(--tm-text-body)" }}>{item.message}</span>
                )}
              </div>
              <button
                type="button"
                onClick={() => dismissToast(item.id)}
                aria-label="Tutup notifikasi"
                style={{
                  background: "transparent",
                  border: "none",
                  cursor: "pointer",
                  color: "var(--tm-text-secondary)",
                  display: "inline-flex",
                  alignItems: "center",
                  padding: 2,
                }}
              >
                <X size={14} aria-hidden="true" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return ctx;
}
