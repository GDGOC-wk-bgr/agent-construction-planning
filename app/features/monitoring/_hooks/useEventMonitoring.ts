"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useToast } from "../../../components";
import { ApiError } from "../../../lib/api/client";
import { useBackendSession } from "../../../lib/api/BackendSessionContext";
import {
  ingestEventApi,
  listEventsApi,
  type MonitoringEventRecord,
  type MonitoringEventType,
} from "../../../lib/monitoring/eventsApi";

export function useEventMonitoring() {
  const { showToast } = useToast();
  const { isConnected, isConnecting, activeProjectId } = useBackendSession();
  const canUseBackend = isConnected && Boolean(activeProjectId);

  const [viewState, setViewState] = useState<"ready" | "loading" | "error">("loading");
  const [events, setEvents] = useState<MonitoringEventRecord[]>([]);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | MonitoringEventType>("all");
  const [selectedEvent, setSelectedEvent] = useState<MonitoringEventRecord | null>(null);
  const [triggerModalOpen, setTriggerModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const loadFromBackend = useCallback(async () => {
    if (!activeProjectId) return;
    setViewState("loading");
    try {
      const rows = await listEventsApi(activeProjectId);
      setEvents(rows);
      setViewState("ready");
    } catch (err) {
      setViewState("error");
      showToast({
        tone: "error",
        title: "Gagal memuat kotak masuk peristiwa",
        message: err instanceof ApiError ? err.detail : "Terjadi kesalahan saat menghubungi Backend.",
      });
    }
  }, [activeProjectId, showToast]);

  useEffect(() => {
    if (isConnecting) return;
    let cancelled = false;
    if (!canUseBackend || !activeProjectId) {
      Promise.resolve().then(() => {
        if (cancelled) return;
        setEvents([]);
        setViewState("ready");
      });
      return () => {
        cancelled = true;
      };
    }

    listEventsApi(activeProjectId)
      .then((rows) => {
        if (cancelled) return;
        setEvents(rows);
        setViewState("ready");
      })
      .catch((err) => {
        if (cancelled) return;
        setViewState("error");
        showToast({
          tone: "error",
          title: "Gagal memuat kotak masuk peristiwa",
          message: err instanceof ApiError ? err.detail : "Terjadi kesalahan saat menghubungi Backend.",
        });
      });

    return () => {
      cancelled = true;
    };
  }, [canUseBackend, isConnecting, activeProjectId, showToast]);

  const filteredEvents = useMemo(() => {
    const q = search.trim().toLowerCase();
    return events.filter((ev) => {
      if (typeFilter !== "all" && ev.eventType !== typeFilter) return false;
      if (!q) return true;
      const haystack = [
        ev.eventCode,
        ev.eventLabel,
        ev.externalEventId,
        ev.source,
        ev.changedObject,
        ev.matchedRule,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [events, search, typeFilter]);

  const triggerEvent = async (input: {
    eventType: MonitoringEventType;
    externalEventId: string;
    source: string;
    item: string;
    summary: string;
  }) => {
    if (!canUseBackend || !activeProjectId) {
      showToast({
        tone: "warning",
        title: "Backend belum terhubung",
        message: "Pastikan proyek aktif tersedia di Backend.",
      });
      return false;
    }

    setSubmitting(true);
    try {
      const res = await ingestEventApi(activeProjectId, {
        event_type: input.eventType,
        external_event_id: input.externalEventId.trim(),
        payload: {
          source: input.source.trim(),
          item: input.item.trim(),
          summary: input.summary.trim(),
        },
      });

      setEvents((prev) => {
        const exists = prev.some(
          (item) =>
            item.id === res.record.id ||
            item.externalEventId === res.record.externalEventId
        );
        return exists ? prev : [res.record, ...prev];
      });

      showToast({
        tone: res.duplicate ? "info" : "success",
        title: res.duplicate ? "Peristiwa duplikat diabaikan (BR-08)" : "Peristiwa tercatat",
        message: res.message,
      });
      setTriggerModalOpen(false);
      return true;
    } catch (err) {
      showToast({
        tone: "error",
        title: "Gagal mencatat peristiwa",
        message: err instanceof ApiError ? err.detail : "Terjadi kesalahan saat menghubungi Backend.",
      });
      return false;
    } finally {
      setSubmitting(false);
    }
  };

  const retryLoad = () => {
    if (canUseBackend) {
      void loadFromBackend();
    } else {
      setViewState("ready");
    }
  };

  return {
    viewState: isConnecting ? "loading" : viewState,
    retryLoad,
    events,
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
  };
}
