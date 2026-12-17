/**
 * Sanitizes a post-authentication callback URL so only relative in-app paths
 * starting with a single `/` are accepted.
 */
export function getSafeCallbackUrl(
  callbackUrl: string | null | undefined,
  fallback = "/dashboard",
): string {
  if (!callbackUrl) return fallback;

  const trimmed = callbackUrl.trim();
  if (
    !trimmed.startsWith("/") ||
    trimmed.startsWith("//") ||
    trimmed.startsWith("/\\")
  ) {
    return fallback;
  }

  return trimmed;
}

