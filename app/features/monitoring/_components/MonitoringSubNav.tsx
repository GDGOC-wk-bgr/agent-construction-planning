"use client";

import { Activity, BellRing, Settings2 } from "lucide-react";

export interface MonitoringSubNavProps {
  activeId: "events" | "alerts" | "settings";
  alertsComingSoon?: boolean;
}

export function MonitoringSubNav({
  activeId,
  alertsComingSoon = true,
}: MonitoringSubNavProps) {
  const tabs: Array<{
    id: "events" | "alerts" | "settings";
    label: string;
    href: string;
    icon: React.ReactNode;
    disabled?: boolean;
  }> = [
    {
      id: "events",
      label: "Peristiwa Otomatis (FR-14)",
      href: "#/monitoring/events",
      icon: <Activity size={14} aria-hidden="true" />,
    },
    {
      id: "alerts",
      label: alertsComingSoon ? "Peringatan Risiko (Segera)" : "Peringatan Risiko (FR-15)",
      href: "#/monitoring/alerts",
      icon: <BellRing size={14} aria-hidden="true" />,
      disabled: alertsComingSoon,
    },
    {
      id: "settings",
      label: "Jadwal & Izin (FR-13)",
      href: "#/monitoring/settings",
      icon: <Settings2 size={14} aria-hidden="true" />,
    },
  ];

  return (
    <nav aria-label="Navigasi modul pemantauan" className="tm-subnav">
      {tabs.map((tab) => {
        const isActive = tab.id === activeId;
        if (tab.disabled) {
          return (
            <span
              key={tab.id}
              className="tm-subnav-link"
              aria-disabled="true"
              style={{ opacity: 0.6, cursor: "not-allowed" }}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </span>
          );
        }
        return (
          <a
            key={tab.id}
            href={tab.href}
            className="tm-subnav-link"
            aria-current={isActive ? "page" : undefined}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </a>
        );
      })}
    </nav>
  );
}
