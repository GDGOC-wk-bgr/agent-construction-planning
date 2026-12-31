import { AlertTriangle } from "lucide-react";
import { Button } from "./Button";
import { Card } from "./Card";

export function LoadingState({ message = "Memuat data..." }: { message?: string }) {
  return (
    <Card role="status" aria-live="polite" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <div style={{ fontSize: 13, fontWeight: 500, color: "var(--tm-text-secondary)" }}>{message}</div>
      <div className="tm-skeleton" style={{ height: 18, width: "45%" }} />
      <div className="tm-skeleton" style={{ height: 14, width: "100%" }} />
      <div className="tm-skeleton" style={{ height: 14, width: "75%" }} />
    </Card>
  );
}

export function ErrorState({
  title = "Gagal memuat data",
  message,
  onRetry,
  retryLabel = "Coba Lagi",
}: {
  title?: string;
  message: string;
  onRetry?: () => void;
  retryLabel?: string;
}) {
  return (
    <Card
      role="alert"
      style={{
        borderColor: "var(--tm-danger-border)",
        backgroundColor: "var(--tm-danger-bg)",
        display: "flex",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 16,
      }}
    >
      <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
        <AlertTriangle size={18} color="var(--tm-danger-text)" aria-hidden="true" style={{ marginTop: 2, flexShrink: 0 }} />
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <strong style={{ color: "var(--tm-danger-text)", fontSize: 14 }}>{title}</strong>
          <span style={{ color: "var(--tm-text-primary)", fontSize: 13 }}>{message}</span>
        </div>
      </div>
      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry}>
          {retryLabel}
        </Button>
      )}
    </Card>
  );
}
