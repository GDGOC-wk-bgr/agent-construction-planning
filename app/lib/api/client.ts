import type { TrustState } from "../../components";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/+$/, "") || "http://127.0.0.1:8000/api/v1";

export const TOKEN_STORAGE_KEY = "tm_access_token";
export const PROJECT_STORAGE_KEY = "tm_active_project_id";

export type BackendTrustLabel =
  | "VERIFIED"
  | "SUPPLIER_CLAIM"
  | "USER_PROVIDED"
  | "ESTIMATED"
  | "UNKNOWN"
  | "STALE";

export function toFeTrustState(label: BackendTrustLabel | string | null | undefined): TrustState {
  switch (label) {
    case "VERIFIED":
      return "verified";
    case "SUPPLIER_CLAIM":
      return "supplier_claim";
    case "USER_PROVIDED":
      return "user_provided";
    case "ESTIMATED":
      return "estimated";
    case "STALE":
      return "stale";
    case "UNKNOWN":
    default:
      return "unknown";
  }
}

export function toBeTrustLabel(state: TrustState): BackendTrustLabel {
  switch (state) {
    case "verified":
      return "VERIFIED";
    case "supplier_claim":
      return "SUPPLIER_CLAIM";
    case "user_provided":
      return "USER_PROVIDED";
    case "estimated":
      return "ESTIMATED";
    case "stale":
      return "STALE";
    case "unknown":
    default:
      return "UNKNOWN";
  }
}

export class ApiError extends Error {
  readonly status: number;
  readonly detail: string;
  readonly isNetworkError: boolean;

  constructor(status: number, detail: string, isNetworkError = false) {
    super(detail);
    this.name = "ApiError";
    this.status = status;
    this.detail = detail;
    this.isNetworkError = isNetworkError;
  }
}

export function getApiErrorMessage(
  err: unknown,
  fallback = "Terjadi kesalahan saat menghubungi Backend."
): string {
  return err instanceof ApiError ? err.detail : fallback;
}

export function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setStoredToken(token: string | null): void {
  if (typeof window === "undefined") return;
  if (token) {
    window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } else {
    window.localStorage.removeItem(TOKEN_STORAGE_KEY);
  }
}

export function getStoredProjectId(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(PROJECT_STORAGE_KEY);
}

export function setStoredProjectId(projectId: string | null): void {
  if (typeof window === "undefined") return;
  if (projectId) {
    window.localStorage.setItem(PROJECT_STORAGE_KEY, projectId);
  } else {
    window.localStorage.removeItem(PROJECT_STORAGE_KEY);
  }
}

export interface ApiRequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  token?: string | null;
}

export async function apiRequest<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
  const { body, token, headers, ...rest } = options;
  const authToken = token !== undefined ? token : getStoredToken();

  const multipart = body instanceof FormData;
  const requestHeaders = new Headers(headers);
  if (!multipart && body !== undefined && !requestHeaders.has("Content-Type")) {
    requestHeaders.set("Content-Type", "application/json");
  }
  if (authToken) {
    requestHeaders.set("Authorization", `Bearer ${authToken}`);
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...rest,
      headers: requestHeaders,
      body: multipart ? body : body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(
      0,
      "Tidak dapat terhubung ke server Backend TenderMate. Periksa apakah FastAPI berjalan di " +
        API_BASE_URL,
      true
    );
  }

  if (response.status === 401 && authToken && authToken === getStoredToken()) {
    window.dispatchEvent(new Event("tm:expired"));
  }
  if (!response.ok) {
    let detail = `Permintaan gagal (${response.status})`;
    try {
      const data = (await response.json()) as { detail?: unknown };
      if (typeof data.detail === "string" && data.detail.trim()) {
        detail = data.detail;
      } else if (Array.isArray(data.detail)) {
        detail = data.detail
          .map((item: { msg?: string }) => item.msg || JSON.stringify(item))
          .join("; ");
      }
    } catch {
      // Ignore non-JSON error body
    }
    throw new ApiError(response.status, detail, false);
  }

  if (response.status === 204) {
    return undefined as T;
  }
  return (await response.json()) as T;
}
