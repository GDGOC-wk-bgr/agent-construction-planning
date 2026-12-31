"use client";

import { Button, FormDrawer, StatusBadge } from "../../../components";
import { formatDateTimeWIB } from "../../../lib/format";
import type { MonitoringEventRecord } from "../../../lib/monitoring/eventsApi";

export interface EventDetailDrawerProps {
  event: MonitoringEventRecord | null;
  onClose: () => void;
}

export function EventDetailDrawer({ event, onClose }: EventDetailDrawerProps) {
  return (
    <FormDrawer
      open={Boolean(event)}
      onClose={onClose}
      title={event ? `${event.eventCode}: ${event.eventLabel}` : "Detail Peristiwa"}
      subtitle={
        event
          ? `ID Eksternal: ${event.externalEventId} (deduplikasi unik BR-08)`
          : undefined
      }
      footer={
        <Button type="button" variant="secondary" size="sm" onClick={onClose}>
          Tutup
        </Button>
      }
    >
      {event && (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <StatusBadge
              label={event.status === "PROCESSED" ? "Diproses" : event.status}
              tone="info"
            />
            <span className="tm-badge tm-badge-neutral">{event.matchedRule}</span>
          </div>

          <dl className="tm-meta-grid">
            <div className="tm-meta-item">
              <dt className="tm-meta-label">Pemicu Otomatis</dt>
              <dd className="tm-meta-value">
                {event.eventCode} ({event.eventLabel})
              </dd>
            </div>
            <div className="tm-meta-item">
              <dt className="tm-meta-label">Sumber</dt>
              <dd className="tm-meta-value">{event.source}</dd>
            </div>
            <div className="tm-meta-item">
              <dt className="tm-meta-label">Objek yang Berubah</dt>
              <dd className="tm-meta-value">{event.changedObject}</dd>
            </div>
            <div className="tm-meta-item">
              <dt className="tm-meta-label">Waktu Diterima</dt>
              <dd className="tm-meta-value tm-tabular">
                {formatDateTimeWIB(event.receivedAt)}
              </dd>
            </div>
            <div className="tm-meta-item">
              <dt className="tm-meta-label">Waktu Diproses</dt>
              <dd className="tm-meta-value tm-tabular">
                {formatDateTimeWIB(event.processedAt)}
              </dd>
            </div>
            <div className="tm-meta-item">
              <dt className="tm-meta-label">ID Peristiwa Unik</dt>
              <dd className="tm-meta-value tm-tabular">{event.externalEventId}</dd>
            </div>
          </dl>

          <div>
            <h4 className="tm-section-title" style={{ marginBottom: 8 }}>
              Rincian Payload Peristiwa
            </h4>
            <pre
              style={{
                margin: 0,
                padding: 12,
                borderRadius: 8,
                border: "1px solid var(--tm-border)",
                backgroundColor: "var(--tm-surface-subtle)",
                fontSize: 12,
                overflowX: "auto",
                color: "var(--tm-text-primary)",
              }}
            >
              {JSON.stringify(event.payload, null, 2)}
            </pre>
          </div>
        </div>
      )}
    </FormDrawer>
  );
}
