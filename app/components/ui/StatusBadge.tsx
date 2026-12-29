import type { ReactNode } from "react";

export type BadgeTone = "success" | "warning" | "danger" | "info" | "neutral";

export interface StatusBadgeProps {
  label: string;
  tone?: BadgeTone;
  icon?: ReactNode;
}

/**
 * Accessible status badge that always pairs color with an explicit text label.
 */
export function StatusBadge({ label, tone = "neutral", icon }: StatusBadgeProps) {
  return (
    <span className={`tm-badge tm-badge-${tone}`}>
      {icon}
      <span>{label}</span>
    </span>
  );
}
