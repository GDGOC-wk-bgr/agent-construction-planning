/**
 * Formatting helpers for Indonesian Rupiah, numbers, and dates (WIB).
 */

const rupiahFormatter = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

const numberFormatter = new Intl.NumberFormat("id-ID");

const dateFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Jakarta",
});

const dateTimeFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Jakarta",
});

export function formatRupiah(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || Number.isNaN(amount)) {
    return "Data belum tersedia";
  }
  return rupiahFormatter.format(amount).replace(/\s/g, "");
}

export function formatNumber(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return "-";
  }
  return numberFormatter.format(value);
}

/**
 * Formats a numeric string with Indonesian dot thousand separators (e.g. "59500" -> "59.500").
 */
export function formatRupiahInput(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (!digits) return "";
  return numberFormatter.format(Number(digits));
}

/**
 * Extracts raw digits from a dot-formatted currency input string (e.g. "59.500" -> "59500").
 */
export function parseRupiahInput(formatted: string): string {
  return formatted.replace(/\D/g, "");
}

export function formatDate(value: string | Date | null | undefined): string {
  if (!value) return "Data belum tersedia";
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "Data belum tersedia";
  return dateFormatter.format(date);
}

export function formatDateTimeWIB(value: string | Date | null | undefined): string {
  if (!value) return "Data belum tersedia";
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "Data belum tersedia";
  return `${dateTimeFormatter.format(date)} WIB`;
}
