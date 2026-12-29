"use client";

import { useState, type ReactNode } from "react";
import { AppSidebar, DEFAULT_SIDEBAR_ITEMS, type NavItem } from "./AppSidebar";
import { AppTopbar, type BreadcrumbItem } from "./AppTopbar";

export interface AppShellProps {
  activeNavId: string;
  topbarTitle: string;
  breadcrumbs?: BreadcrumbItem[];
  navItems?: NavItem[];
  onNavigate?: (item: NavItem) => void;
  isSimulation?: boolean;
  unreadNotifications?: number;
  onNotificationsClick?: () => void;
  topbarRightSlot?: ReactNode;
  children: ReactNode;
}

/**
 * Main application shell combining responsive sidebar, topbar, and content container.
 */
export function AppShell({
  activeNavId,
  topbarTitle,
  breadcrumbs,
  navItems = DEFAULT_SIDEBAR_ITEMS,
  onNavigate,
  isSimulation = false,
  unreadNotifications = 0,
  onNotificationsClick,
  topbarRightSlot,
  children,
}: AppShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="tm-shell">
      <AppSidebar
        items={navItems}
        activeId={activeNavId}
        onNavigate={onNavigate}
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
      />

      <div className="tm-shell-main">
        <AppTopbar
          title={topbarTitle}
          breadcrumbs={breadcrumbs}
          isSimulation={isSimulation}
          unreadNotifications={unreadNotifications}
          onNotificationsClick={onNotificationsClick}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          rightSlot={topbarRightSlot}
        />

        <div className="tm-content-scroll tm-scroll-pane">
          <main className="tm-content tm-animate-fade">{children}</main>
        </div>
      </div>
    </div>
  );
}
