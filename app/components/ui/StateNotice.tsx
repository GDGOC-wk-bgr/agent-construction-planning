import { AlertTriangle } from "lucide-react";
import { Button } from "./Button";
import { Card } from "./Card";

export type LoadingSkeletonVariant = "default" | "split" | "table" | "cards";

export function LoadingState({
  message = "Memuat data...",
  variant = "default",
}: {
  message?: string;
  variant?: LoadingSkeletonVariant;
}) {
  if (variant === "split") {
    return (
      <div className="tm-split-layout" role="status" aria-live="polite" aria-label={message}>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {[1, 2, 3].map((item) => (
            <Card key={item} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
                <div className="tm-skeleton" style={{ height: 18, width: "55%" }} />
                <div className="tm-skeleton" style={{ height: 22, width: 88, borderRadius: 9999 }} />
              </div>
              <div className="tm-skeleton" style={{ height: 14, width: "80%" }} />
              <div className="tm-skeleton" style={{ height: 13, width: "45%" }} />
            </Card>
          ))}
        </div>
        <Card style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ fontSize: 13, fontWeight: 500, color: "var(--tm-text-secondary)" }}>
            {message}
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
            <div className="tm-skeleton" style={{ height: 22, width: "48%" }} />
            <div className="tm-skeleton" style={{ height: 28, width: 110 }} />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 12 }}>
            <div className="tm-skeleton" style={{ height: 52 }} />
            <div className="tm-skeleton" style={{ height: 52 }} />
            <div className="tm-skeleton" style={{ height: 52 }} />
            <div className="tm-skeleton" style={{ height: 52 }} />
          </div>
          <div className="tm-skeleton" style={{ height: 110, width: "100%" }} />
        </Card>
      </div>
    );
  }

  if (variant === "table") {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }} role="status" aria-live="polite">
        <Card style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ fontSize: 13, fontWeight: 500, color: "var(--tm-text-secondary)" }}>
            {message}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 12 }}>
            <div className="tm-skeleton" style={{ height: 54 }} />
            <div className="tm-skeleton" style={{ height: 54 }} />
            <div className="tm-skeleton" style={{ height: 54 }} />
          </div>
        </Card>
        <Card style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <div className="tm-skeleton" style={{ height: 18, width: "32%" }} />
          {[1, 2, 3, 4].map((row) => (
            <div
              key={row}
              style={{
                display: "grid",
                gridTemplateColumns: "2fr 1fr 1fr 1fr",
                gap: 12,
                paddingTop: 8,
                borderTop: "1px solid var(--tm-border)",
              }}
            >
              <div className="tm-skeleton" style={{ height: 16 }} />
              <div className="tm-skeleton" style={{ height: 16 }} />
              <div className="tm-skeleton" style={{ height: 16 }} />
              <div className="tm-skeleton" style={{ height: 16 }} />
            </div>
          ))}
        </Card>
      </div>
    );
  }

  if (variant === "cards") {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }} role="status" aria-live="polite">
        {[1, 2].map((card) => (
          <Card key={card} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {card === 1 && (
              <div style={{ fontSize: 13, fontWeight: 500, color: "var(--tm-text-secondary)" }}>
                {message}
              </div>
            )}
            <div className="tm-skeleton" style={{ height: 18, width: "40%" }} />
            <div className="tm-skeleton" style={{ height: 14, width: "92%" }} />
            <div className="tm-skeleton" style={{ height: 40, width: "100%" }} />
          </Card>
        ))}
      </div>
    );
  }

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
