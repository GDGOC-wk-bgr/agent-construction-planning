"use client";

import { revealActiveTab } from "../../../components/ui/revealActiveTab";

import {
  Activity,
  Bell,
  BellRing,
  SearchCheck,
  Send,
  Settings2,
  ShieldCheck,
  Wrench,
} from "lucide-react";

export interface MonitoringSubNavProps {
  activeId:
    | "settings"
    | "events"
    | "alerts"
    | "investigations"
    | "tools"
    | "verification"
    | "notifications"
    | "rfq";
}

export function MonitoringSubNav({ activeId }: MonitoringSubNavProps) {
  const tabs: Array<{
    id: MonitoringSubNavProps["activeId"];
    label: string;
    href: string;
    icon: React.ReactNode;
  }> = [
    {
      id: "settings",
      label: "Jadwal & Izin",
      href: "#/monitoring/settings",
      icon: <Settings2 size={14} aria-hidden="true" />,
    },
    {
      id: "events",
      label: "Peristiwa Otomatis",
      href: "#/monitoring/events",
      icon: <Activity size={14} aria-hidden="true" />,
    },
    {
      id: "alerts",
      label: "Peringatan Risiko",
      href: "#/monitoring/alerts",
      icon: <BellRing size={14} aria-hidden="true" />,
    },
    {
      id: "investigations",
      label: "Investigasi Agen",
      href: "#/monitoring/investigations",
      icon: <SearchCheck size={14} aria-hidden="true" />,
    },
    {
      id: "tools",
      label: "Draf & Alat Agen",
      href: "#/monitoring/tools",
      icon: <Wrench size={14} aria-hidden="true" />,
    },
    {
      id: "verification",
      label: "Verifikasi Hasil",
      href: "#/monitoring/verification",
      icon: <ShieldCheck size={14} aria-hidden="true" />,
    },
    {
      id: "notifications",
      label: "Notifikasi",
      href: "#/monitoring/notifications",
      icon: <Bell size={14} aria-hidden="true" />,
    },
    {
      id: "rfq",
      label: "Pengiriman RFQ",
      href: "#/monitoring/rfq",
      icon: <Send size={14} aria-hidden="true" />,
    },
  ];

  return (
    <nav aria-label="Navigasi modul pemantauan" className="tm-subnav">
      {tabs.map((tab) => {
        const isActive = tab.id === activeId;
        return (
          <a
            key={tab.id}
            ref={isActive ? revealActiveTab : undefined}
            href={tab.href}
            className="tm-subnav-link"
            data-active={isActive ? "true" : undefined}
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
