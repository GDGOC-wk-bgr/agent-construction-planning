import type { ReactNode } from "react";
import { Card } from "./Card";

export interface EmptyStateProps {
  title: string;
  description: string;
  icon?: ReactNode;
  action?: ReactNode;
}

/**
 * Consistent empty state card with clear explanation and optional next action.
 */
export function EmptyState({ title, description, icon, action }: EmptyStateProps) {
  return (
    <Card
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        padding: "40px 24px",
        gap: 10,
      }}
    >
      {icon && (
        <div
          style={{
            width: 40,
            height: 40,
            borderRadius: 9999,
            backgroundColor: "var(--tm-neutral-bg)",
            color: "var(--tm-text-secondary)",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
          }}
          aria-hidden="true"
        >
          {icon}
        </div>
      )}
      <h3 style={{ margin: 0, fontSize: 16, fontWeight: 600, color: "var(--tm-brand-900)" }}>{title}</h3>
      <p style={{ margin: 0, fontSize: 13, color: "var(--tm-text-secondary)", maxWidth: 440, lineHeight: "20px" }}>
        {description}
      </p>
      {action && <div style={{ marginTop: 6 }}>{action}</div>}
    </Card>
  );
}
