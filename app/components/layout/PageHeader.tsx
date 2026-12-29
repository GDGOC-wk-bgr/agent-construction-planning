import type { ReactNode } from "react";

export interface PageHeaderProps {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}

/**
 * Consistent page header with title, subtitle, and right-aligned action buttons.
 */
export function PageHeader({ title, subtitle, actions }: PageHeaderProps) {
  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        alignItems: "flex-start",
        justifyContent: "space-between",
        gap: 16,
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 6, minWidth: 240, flex: "1 1 320px" }}>
        <h1
          style={{
            margin: 0,
            color: "var(--tm-brand-900)",
            fontSize: 26,
            fontWeight: 600,
            lineHeight: "34px",
            letterSpacing: "-0.25px",
          }}
        >
          {title}
        </h1>
        {subtitle && (
          <p
            style={{
              margin: 0,
              color: "var(--tm-text-body)",
              fontSize: 14,
              lineHeight: "22px",
              maxWidth: 680,
            }}
          >
            {subtitle}
          </p>
        )}
      </div>

      {actions && (
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "flex-end",
            gap: 8,
            flexShrink: 0,
          }}
        >
          {actions}
        </div>
      )}
    </div>
  );
}
