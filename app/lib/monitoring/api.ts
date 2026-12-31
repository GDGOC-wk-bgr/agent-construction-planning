import { apiRequest } from "../api/client";
import {
  DEFAULT_MONITORING_CONFIG,
  type MonitoringCadence,
  type MonitoringRunRecord,
  type ScheduledMonitoringConfig,
} from "./types";

export interface MonitoringRuleOut {
  id: string;
  project_id: string;
  rule_type: string;
  cadence: string;
  threshold_config: Record<string, unknown>;
  is_enabled: boolean;
  last_run_at: string | null;
  next_run_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface MonitoringRunResultOut {
  rule_id: string;
  project_id: string;
  status: "COMPLETED" | "SKIPPED" | "FAILED";
  message: string;
  next_run_at: string | null;
  triggered_alert_id: string | null;
}

function toFeCadence(cadence: string): MonitoringCadence {
  switch (cadence.toUpperCase()) {
    case "DAILY_TWICE":
      return "daily_twice";
    case "EVERY_6H":
      return "every_6h";
    case "WEEKLY":
      return "weekly";
    case "DAILY":
    case "DAILY_ONCE":
    default:
      return "daily_once";
  }
}

function toBeCadence(cadence: MonitoringCadence): string {
  switch (cadence) {
    case "daily_twice":
      return "DAILY_TWICE";
    case "every_6h":
      return "EVERY_6H";
    case "weekly":
      return "WEEKLY";
    case "daily_once":
    default:
      return "DAILY";
  }
}

export function mapRuleToConfig(rule: MonitoringRuleOut): ScheduledMonitoringConfig {
  const tc = rule.threshold_config ?? {};
  const aiPerms = (tc.ai_permissions as Record<string, unknown> | undefined) ?? {};

  return {
    enabled: rule.is_enabled,
    cadence: toFeCadence(rule.cadence),
    budgetWarningPct:
      typeof tc.warning_pct === "number"
        ? tc.warning_pct
        : DEFAULT_MONITORING_CONFIG.budgetWarningPct,
    budgetCriticalPct:
      typeof tc.critical_pct === "number"
        ? tc.critical_pct
        : DEFAULT_MONITORING_CONFIG.budgetCriticalPct,
    quotationExpiryLeadDays:
      typeof tc.quotation_expiry_lead_days === "number"
        ? tc.quotation_expiry_lead_days
        : DEFAULT_MONITORING_CONFIG.quotationExpiryLeadDays,
    checkDeliveryRisk:
      typeof tc.check_delivery_risk === "boolean"
        ? tc.check_delivery_risk
        : DEFAULT_MONITORING_CONFIG.checkDeliveryRisk,
    notifyInAppCritical:
      typeof tc.notify_in_app_critical === "boolean"
        ? tc.notify_in_app_critical
        : DEFAULT_MONITORING_CONFIG.notifyInAppCritical,
    notifyOnRunFailure:
      typeof tc.notify_on_run_failure === "boolean"
        ? tc.notify_on_run_failure
        : DEFAULT_MONITORING_CONFIG.notifyOnRunFailure,
    aiPermissions: {
      allowAutoDraft:
        typeof aiPerms.allow_auto_draft === "boolean"
          ? aiPerms.allow_auto_draft
          : DEFAULT_MONITORING_CONFIG.aiPermissions.allowAutoDraft,
      allowAutoAlternativeSearch:
        typeof aiPerms.allow_auto_alternative_search === "boolean"
          ? aiPerms.allow_auto_alternative_search
          : DEFAULT_MONITORING_CONFIG.aiPermissions.allowAutoAlternativeSearch,
      allowAutoInfoRequest:
        typeof aiPerms.allow_auto_info_request === "boolean"
          ? aiPerms.allow_auto_info_request
          : DEFAULT_MONITORING_CONFIG.aiPermissions.allowAutoInfoRequest,
    },
    lastRunAt: rule.last_run_at ?? rule.updated_at,
    nextRunAt: rule.next_run_at ?? new Date(Date.now() + 86400000).toISOString(),
  };
}

export async function listMonitoringRulesApi(projectId: string): Promise<MonitoringRuleOut[]> {
  return apiRequest<MonitoringRuleOut[]>(`/projects/${projectId}/monitoring/rules`);
}

export async function saveMonitoringRuleApi(
  projectId: string,
  config: ScheduledMonitoringConfig
): Promise<MonitoringRuleOut> {
  return apiRequest<MonitoringRuleOut>(`/projects/${projectId}/monitoring/rules`, {
    method: "POST",
    body: {
      rule_type: "SCHEDULED_PROCUREMENT_CHECK",
      cadence: toBeCadence(config.cadence),
      is_enabled: config.enabled,
      threshold_config: {
        warning_pct: config.budgetWarningPct,
        critical_pct: config.budgetCriticalPct,
        quotation_expiry_lead_days: config.quotationExpiryLeadDays,
        check_delivery_risk: config.checkDeliveryRisk,
        notify_in_app_critical: config.notifyInAppCritical,
        notify_on_run_failure: config.notifyOnRunFailure,
        ai_permissions: {
          allow_auto_draft: config.aiPermissions.allowAutoDraft,
          allow_auto_alternative_search: config.aiPermissions.allowAutoAlternativeSearch,
          allow_auto_info_request: config.aiPermissions.allowAutoInfoRequest,
        },
      },
    },
  });
}

export async function runMonitoringRuleApi(
  projectId: string,
  ruleId: string,
  simulateFailure = false
): Promise<MonitoringRunRecord & { raw: MonitoringRunResultOut }> {
  const query = simulateFailure ? "?simulate_failure=true" : "";
  const res = await apiRequest<MonitoringRunResultOut>(
    `/projects/${projectId}/monitoring/rules/${ruleId}/run${query}`,
    { method: "POST" }
  );

  const isFailed = res.status === "FAILED" || res.status === "SKIPPED";
  return {
    id: `run-${Date.now()}`,
    runAt: new Date().toISOString(),
    scope: "Pemeriksaan terjadwal Backend (anggaran, masa berlaku, pengiriman)",
    checkedCount: res.status === "COMPLETED" ? 1 : 0,
    findingsCount: res.triggered_alert_id ? 1 : 0,
    status: isFailed ? "failed" : "succeeded",
    errorReason: isFailed ? res.message : undefined,
    retryable: isFailed,
    raw: res,
  };
}
