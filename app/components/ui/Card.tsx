import type { ButtonHTMLAttributes, HTMLAttributes, ReactNode } from "react";

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  selected?: boolean;
  focal?: boolean;
  children: ReactNode;
}

export function Card({
  selected = false,
  focal = false,
  className = "",
  children,
  ...props
}: CardProps) {
  return (
    <div
      className={`tm-card ${focal ? "tm-card-focal" : ""} ${className}`.trim()}
      data-selected={selected ? "true" : "false"}
      {...props}
    >
      {children}
    </div>
  );
}

export interface CardButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  selected?: boolean;
  children: ReactNode;
}

/**
 * Semantic native button card for selectable list items (keyboard & screen-reader accessible per R-26/R-32/R-39).
 */
export function CardButton({
  selected = false,
  className = "",
  children,
  type = "button",
  ...props
}: CardButtonProps) {
  return (
    <button
      type={type}
      aria-pressed={selected}
      className={`tm-card tm-card-button ${className}`.trim()}
      data-interactive="true"
      data-selected={selected ? "true" : "false"}
      {...props}
    >
      {children}
    </button>
  );
}

export function CardHeader({
  title,
  subtitle,
  rightSlot,
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  rightSlot?: ReactNode;
}) {
  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        alignItems: "flex-start",
        justifyContent: "space-between",
        gap: "8px 12px",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 2, minWidth: 160, flex: "1 1 180px" }}>
        <div style={{ color: "var(--tm-brand-900)", fontSize: 16, fontWeight: 600, lineHeight: "22px" }}>
          {title}
        </div>
        {subtitle && (
          <div style={{ color: "var(--tm-text-secondary)", fontSize: 13, lineHeight: "20px" }}>
            {subtitle}
          </div>
        )}
      </div>
      {rightSlot && (
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 6, flexShrink: 0 }}>
          {rightSlot}
        </div>
      )}
    </div>
  );
}
