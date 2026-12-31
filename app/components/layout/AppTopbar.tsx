"use client";

import type { ReactNode, RefObject } from "react";
import { Bell, Menu } from "lucide-react";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export interface AppTopbarProps {
  title: string;
  breadcrumbs?: BreadcrumbItem[];
  isSimulation?: boolean;
  unreadNotifications?: number;
  onNotificationsClick?: () => void;
  onOpenMobileMenu?: () => void;
  mobileMenuOpen?: boolean;
  menuTriggerRef?: RefObject<HTMLButtonElement | null>;
  rightSlot?: ReactNode;
}

export function AppTopbar({
  title,
  breadcrumbs,
  isSimulation = false,
  unreadNotifications = 0,
  onNotificationsClick,
  onOpenMobileMenu,
  mobileMenuOpen = false,
  menuTriggerRef,
  rightSlot,
}: AppTopbarProps) {
  return (
    <header className="tm-topbar">
      <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
        {onOpenMobileMenu && (
          <button
            ref={menuTriggerRef}
            type="button"
            className="tm-btn tm-btn-secondary tm-btn-sm tm-mobile-menu-btn"
            onClick={onOpenMobileMenu}
            aria-expanded={mobileMenuOpen}
            aria-label="Buka menu navigasi"
          >
            <Menu size={16} aria-hidden="true" />
            <span>Menu</span>
          </button>
        )}

        <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0, overflow: "hidden" }}>
          {breadcrumbs && breadcrumbs.length > 0 ? (
            <nav aria-label="Breadcrumb" style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13 }}>
              {breadcrumbs.map((crumb, index) => {
                const isLast = index === breadcrumbs.length - 1;
                return (
                  <span key={`${crumb.label}-${index}`} style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                    {index > 0 && <span style={{ color: "var(--tm-text-muted)" }}>/</span>}
                    {crumb.href && !isLast ? (
                      <a
                        href={crumb.href}
                        style={{ color: "var(--tm-text-secondary)", textDecoration: "none", fontWeight: 500 }}
                      >
                        {crumb.label}
                      </a>
                    ) : (
                      <span style={{ color: "var(--tm-brand-900)", fontWeight: 500 }}>{crumb.label}</span>
                    )}
                  </span>
                );
              })}
            </nav>
          ) : (
            <span
              style={{
                color: "var(--tm-brand-900)",
                fontSize: 13.5,
                fontWeight: 500,
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {title}
            </span>
          )}
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 10, flexShrink: 0 }}>
        {isSimulation && (
          <span className="tm-badge tm-badge-info" title="Menampilkan data simulasi terpisah dari data produksi">
            Data simulasi
          </span>
        )}
        {onNotificationsClick && (
          <button
            type="button"
            className="tm-btn tm-btn-secondary tm-btn-sm"
            onClick={onNotificationsClick}
            aria-label={`Notifikasi${unreadNotifications > 0 ? ` (${unreadNotifications} belum dibaca)` : ""}`}
          >
            <Bell size={16} aria-hidden="true" />
            {unreadNotifications > 0 && (
              <span
                className="tm-tabular"
                style={{
                  backgroundColor: "var(--tm-primary-600)",
                  color: "#ffffff",
                  borderRadius: 9999,
                  padding: "0 6px",
                  fontSize: 11,
                  lineHeight: "16px",
                }}
              >
                {unreadNotifications}
              </span>
            )}
          </button>
        )}
        {rightSlot}
      </div>
    </header>
  );
}
