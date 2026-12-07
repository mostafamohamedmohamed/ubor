export function isQuotaError(err: unknown): boolean {
  if (!err) return false;
  const msg =
    err instanceof Error
      ? `${err.name} ${err.message}`
      : typeof err === "object"
        ? JSON.stringify(err)
        : String(err);
  const lower = msg.toLowerCase();
  return (
    lower.includes("resource_exhausted") ||
    lower.includes("over_query_limit") ||
    lower.includes("overquotamaperror") ||
    lower.includes("quotaexceedederror") ||
    lower.includes("quota") ||
    lower.includes("429")
  );
}

export function notifyQuotaExceededIfDetected(err: unknown): boolean {
  if (isQuotaError(err)) {
    window.dispatchEvent(new CustomEvent("gmp-quota-exceeded"));
    return true;
  }
  return false;
}
