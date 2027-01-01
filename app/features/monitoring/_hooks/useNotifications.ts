"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useToast } from "../../../components";
import { ApiError } from "../../../lib/api/client";
import { useBackendSession } from "../../../lib/api/BackendSessionContext";
import type { RiskSeverity } from "../../../lib/monitoring/alertsApi";
import {
  DEFAULT_NOTIFICATION_PREFERENCES,
  dispatchNotificationApi,
  listNotificationsApi,
  readNotificationPreferences,
  saveNotificationPreferences,
  type NotificationCategory,
  type NotificationPreferences,
  type NotificationRecord,
} from "../../../lib/monitoring/notificationsApi";

export function useNotifications() {
  const { showToast } = useToast();
  const { isConnected, isConnecting, activeProjectId, user } = useBackendSession();
  const canUseBackend = isConnected && Boolean(activeProjectId);

  const [viewState, setViewState] = useState<"ready" | "loading" | "error">("loading");
  const [notifications, setNotifications] = useState<NotificationRecord[]>([]);
  const [preferences, setPreferences] = useState<NotificationPreferences>(
    DEFAULT_NOTIFICATION_PREFERENCES
  );
  const [categoryFilter, setCategoryFilter] = useState<"all" | NotificationCategory>("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [dispatchError, setDispatchError] = useState<string | null>(null);

  const loadFromBackend = useCallback(async () => {
    if (!activeProjectId) return;
    setViewState("loading");
    try {
      const rows = await listNotificationsApi(activeProjectId);
      setNotifications(rows);
      setViewState("ready");
    } catch (err) {
      setViewState("error");
      showToast({
        tone: "error",
        title: "Gagal memuat notifikasi",
        message: err instanceof ApiError ? err.detail : "Terjadi kesalahan saat menghubungi Backend.",
      });
    }
  }, [activeProjectId, showToast]);

  useEffect(() => {
    if (isConnecting) return;
    let cancelled = false;
    const savedPrefs = readNotificationPreferences();
    if (!canUseBackend || !activeProjectId) {
      Promise.resolve().then(() => {
        if (cancelled) return;
        setPreferences(savedPrefs);
        setNotifications([]);
        setViewState("ready");
      });
      return () => {
        cancelled = true;
      };
    }

    listNotificationsApi(activeProjectId)
      .then((rows) => {
        if (cancelled) return;
        setPreferences(savedPrefs);
        setNotifications(rows);
        setViewState("ready");
      })
      .catch((err) => {
        if (cancelled) return;
        setPreferences(savedPrefs);
        setViewState("error");
        showToast({
          tone: "error",
          title: "Gagal memuat notifikasi",
          message: err instanceof ApiError ? err.detail : "Terjadi kesalahan saat menghubungi Backend.",
        });
      });

    return () => {
      cancelled = true;
    };
  }, [canUseBackend, isConnecting, activeProjectId, showToast]);

  const togglePreference = (key: NotificationCategory, value: boolean) => {
    setPreferences((prev) => {
      const next = { ...prev, [key]: value };
      saveNotificationPreferences(next);
      return next;
    });
    showToast({
      tone: "info",
      title: "Preferensi notifikasi diperbarui",
      message: value ? "Kategori notifikasi diaktifkan." : "Kategori notifikasi disembunyikan.",
    });
  };

  const visibleNotifications = useMemo(() => {
    return notifications.filter((n) => {
      if (!preferences[n.category]) return false;
      if (categoryFilter !== "all" && n.category !== categoryFilter) return false;
      return true;
    });
  }, [notifications, preferences, categoryFilter]);

  const hiddenByPrefsCount = useMemo(
    () => notifications.filter((n) => !preferences[n.category]).length,
    [notifications, preferences]
  );

  const sendNotification = async (input: {
    title: string;
    message: string;
    severity: RiskSeverity;
    simulateFailure: boolean;
  }) => {
    if (!canUseBackend || !activeProjectId || !user) {
      setDispatchError("Backend, proyek aktif, atau pengguna belum terhubung.");
      return false;
    }
    if (!input.title.trim() || !input.message.trim()) {
      setDispatchError("Judul dan isi notifikasi wajib diisi.");
      return false;
    }

    setDispatchError(null);
    setSubmitting(true);
    try {
      const results = await dispatchNotificationApi(activeProjectId, {
        recipient_user_ids: [user.id],
        title: input.title,
        message: input.message,
        severity: input.severity,
        simulate_failure_user_ids: input.simulateFailure ? [user.id] : [],
      });
      await loadFromBackend();
      const first = results[0];
      setModalOpen(false);
      showToast({
        tone: first?.status === "SENT" ? "success" : "warning",
        title:
          first?.status === "SENT"
            ? "Notifikasi terkirim"
            : `Notifikasi berstatus ${first?.status ?? "FAILED"}`,
        message: first?.detail ?? "Status pengiriman tercatat pada log audit.",
      });
      return true;
    } catch (err) {
      setDispatchError(
        err instanceof ApiError ? err.detail : "Gagal mengirim notifikasi ke Backend."
      );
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
    notifications,
    visibleNotifications,
    hiddenByPrefsCount,
    preferences,
    togglePreference,
    categoryFilter,
    setCategoryFilter,
    modalOpen,
    setModalOpen,
    submitting,
    dispatchError,
    setDispatchError,
    sendNotification,
  };
}
