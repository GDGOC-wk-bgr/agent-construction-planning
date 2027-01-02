"use client";

import { useState } from "react";
import { Eye, Plus } from "lucide-react";
import {
  AppShell,
  Button,
  Card,
  CustomSelect,
  DataTable,
  EmptyState,
  ErrorState,
  FilterBar,
  LoadingState,
  Modal,
  PageHeader,
  StatusBadge,
  type DataTableColumn,
} from "../../components";
import { formatDateTimeWIB } from "../../lib/format";
import {
  EVENT_TYPE_META,
  type MonitoringEventRecord,
  type MonitoringEventType,
} from "../../lib/monitoring/eventsApi";
import { EventDetailDrawer } from "./_components/EventDetailDrawer";
import { MonitoringSubNav } from "./_components/MonitoringSubNav";
import { useEventMonitoring } from "./_hooks/useEventMonitoring";

const EVENT_OPTIONS = (Object.keys(EVENT_TYPE_META) as MonitoringEventType[]).map((key) => ({
  value: key,
  label: `${EVENT_TYPE_META[key].code} — ${EVENT_TYPE_META[key].label}`,
}));

export function MonitoringEventsPage() {
  const {
    viewState,
    retryLoad,
    filteredEvents,
    search,
    setSearch,
    typeFilter,
    setTypeFilter,
    selectedEvent,
    setSelectedEvent,
    triggerModalOpen,
    setTriggerModalOpen,
    submitting,
    triggerEvent,
  } = useEventMonitoring();

  const [eventType, setEventType] = useState<MonitoringEventType>("PRICE_UPDATED");
  const [externalEventId, setExternalEventId] = useState(() => `ev-price-${Date.now()}`);
  const [source, setSource] = useState("Penawaran PT Karya Semen Sentosa");
  const [item, setItem] = useState("Semen Portland PCC 50kg");
  const [summary, setSummary] = useState("Kenaikan harga dari Rp58.000 menjadi Rp62.000/sak");

  const columns: DataTableColumn<MonitoringEventRecord>[] = [
    {
      key: "trigger",
      header: "Pemicu Otomatis",
      render: (row) => (
        <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <strong style={{ fontSize: 13, color: "var(--tm-brand-900)" }}>
            {row.eventCode} · {row.eventLabel}
          </strong>
          <span style={{ fontSize: 12, color: "var(--tm-text-secondary)" }}>
            Aturan: {row.matchedRule}
          </span>
        </div>
      ),
    },
    {
      key: "changed",
      header: "Objek & Sumber",
      render: (row) => (
        <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <span style={{ fontSize: 13, color: "var(--tm-text-primary)" }}>{row.changedObject}</span>
          <span style={{ fontSize: 12, color: "var(--tm-text-secondary)" }}>
            Sumber: {row.source}
          </span>
        </div>
      ),
    },
    {
      key: "externalId",
      header: "ID Peristiwa (Dedupe)",
      render: (row) => (
        <span className="tm-tabular" style={{ fontSize: 12, color: "var(--tm-text-secondary)" }}>
          {row.externalEventId}
        </span>
      ),
    },
    {
      key: "receivedAt",
      header: "Waktu (WIB)",
      render: (row) => (
        <span className="tm-tabular" style={{ fontSize: 12.5 }}>
          {formatDateTimeWIB(row.receivedAt)}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (row) => (
        <StatusBadge label={row.status === "PROCESSED" ? "Diproses" : row.status} tone="info" />
      ),
    },
    {
      key: "actions",
      header: "Detail",
      align: "right",
      render: (row) => (
        <Button
          variant="ghost"
          size="sm"
          leftIcon={<Eye size={14} aria-hidden="true" />}
          onClick={() => setSelectedEvent(row)}
        >
          Buka Detail
        </Button>
      ),
    },
  ];

  const handleOpenTrigger = () => {
    setExternalEventId(`ev-${eventType.toLowerCase().slice(0, 5)}-${Date.now()}`);
    setTriggerModalOpen(true);
  };

  const handleSubmitTrigger = async (e: React.FormEvent) => {
    e.preventDefault();
    await triggerEvent({
      eventType,
      externalEventId,
      source,
      item,
      summary,
    });
  };

  return (
    <AppShell activeNavId="monitoring" topbarTitle="Pemantauan Berbasis Peristiwa (FR-14)">
      <MonitoringSubNav activeId="events" />

      <PageHeader
        title="Kotak Masuk Peristiwa Otomatis"
        subtitle="Menampilkan pemicu otomatis (EV-01 s/d EV-08), sumber, waktu WIB, dan objek yang berubah dengan deduplikasi ID unik."
        actions={
          <Button
            variant="primary"
            size="md"
            leftIcon={<Plus size={15} aria-hidden="true" />}
            onClick={handleOpenTrigger}
          >
            Catat Peristiwa Baru
          </Button>
        }
      />

      <FilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchLabel="Cari Peristiwa"
        searchPlaceholder="Cari ID peristiwa, objek, sumber, atau aturan..."
      >
        <div className="tm-field" style={{ minWidth: 240 }}>
          <label htmlFor="tm-event-type-filter" className="tm-label">
            Jenis Pemicu
          </label>
          <CustomSelect
            id="tm-event-type-filter"
            value={typeFilter}
            onChange={(val) => setTypeFilter(val as "all" | MonitoringEventType)}
            options={[{ value: "all", label: "Semua pemicu (EV-01..EV-08)" }, ...EVENT_OPTIONS]}
          />
        </div>
      </FilterBar>

      {viewState === "loading" ? (
        <LoadingState message="Memuat peristiwa pemantauan..." variant="table" />
      ) : viewState === "error" ? (
        <ErrorState
          title="Gagal memuat peristiwa pemantauan"
          message="Daftar peristiwa belum dapat dimuat dari Backend."
          onRetry={retryLoad}
        />
      ) : filteredEvents.length === 0 ? (
        <EmptyState
          title="Belum ada peristiwa tercatat"
          description="Peristiwa otomatis (EV-01 s/d EV-08) akan muncul di sini saat harga, penawaran, pengiriman, atau anggaran berubah."
          action={
            <Button variant="primary" size="sm" onClick={handleOpenTrigger}>
              Catat Peristiwa Uji
            </Button>
          }
        />
      ) : (
        <Card style={{ padding: 0, overflow: "hidden" }}>
          <DataTable
            columns={columns}
            data={filteredEvents}
            getRowKey={(row) => row.id}
          />
        </Card>
      )}

      <EventDetailDrawer event={selectedEvent} onClose={() => setSelectedEvent(null)} />

      <Modal
        open={triggerModalOpen}
        onClose={() => setTriggerModalOpen(false)}
        title="Catat / Uji Pemicu Peristiwa (FR-14)"
        description="Gunakan ID Peristiwa Unik yang sama untuk menguji deduplikasi tanpa duplikat (BR-08)."
        maxWidth={520}
      >
        <form onSubmit={handleSubmitTrigger} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div className="tm-field">
            <label htmlFor="tm-ev-type" className="tm-label">
              Jenis Peristiwa
            </label>
            <CustomSelect
              id="tm-ev-type"
              value={eventType}
              onChange={(val) => setEventType(val as MonitoringEventType)}
              options={EVENT_OPTIONS}
            />
          </div>
          <div className="tm-field">
            <label htmlFor="tm-ev-ext-id" className="tm-label">
              ID Peristiwa Unik (external_event_id)
            </label>
            <input
              placeholder="Contoh: EVT-001"
              id="tm-ev-ext-id"
              className="tm-input"
              value={externalEventId}
              onChange={(e) => setExternalEventId(e.target.value)}
              required
            />
          </div>
          <div className="tm-field">
            <label htmlFor="tm-ev-item" className="tm-label">
              Objek yang Berubah
            </label>
            <input
              placeholder="Contoh: Harga semen PCC"
              id="tm-ev-item"
              className="tm-input"
              value={item}
              onChange={(e) => setItem(e.target.value)}
              required
            />
          </div>
          <div className="tm-field">
            <label htmlFor="tm-ev-source" className="tm-label">
              Sumber
            </label>
            <input
              placeholder="Contoh: Katalog pemasok"
              id="tm-ev-source"
              className="tm-input"
              value={source}
              onChange={(e) => setSource(e.target.value)}
              required
            />
          </div>
          <div className="tm-field">
            <label htmlFor="tm-ev-summary" className="tm-label">
              Ringkasan Perubahan
            </label>
            <textarea
              placeholder="Jelaskan perubahan dan dampaknya pada proyek"
              id="tm-ev-summary"
              className="tm-textarea"
              rows={2}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
            />
          </div>
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 4 }}>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setTriggerModalOpen(false)}
            >
              Batal
            </Button>
            <Button type="submit" variant="primary" size="sm" disabled={submitting}>
              {submitting ? "Mengirim..." : "Kirim Peristiwa"}
            </Button>
          </div>
        </form>
      </Modal>
    </AppShell>
  );
}
