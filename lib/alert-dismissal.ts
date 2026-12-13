import type { ActiveAlert } from "@/lib/get-active-alert";

// Shared by the client visibility hook and the server layout. Deliberately has
// no "use client" directive so the layout can call it while rendering.

export const ALERT_STORAGE_KEY = "ab-alert-dismissed";

/** Cheap non-cryptographic hash so editing the message resurfaces it for visitors who dismissed the old one. */
export function hashAlertContent(alert: ActiveAlert): string {
  const raw = `${alert.title ?? ""}|${alert.message}`;
  let hash = 0;
  for (let i = 0; i < raw.length; i++) {
    hash = (hash * 31 + raw.charCodeAt(i)) | 0;
  }
  return hash.toString(36);
}

/**
 * Inline script, run before the banner is parsed. If this exact alert was
 * already dismissed it flags <html data-alert-dismissed>, and CSS hides the
 * banner from the first paint. Without it the prerendered HTML always contains
 * the banner, and it only disappears after hydration reads localStorage — a
 * visible flash plus a layout jump for every returning visitor.
 *
 * Returns null when the alert can't be dismissed, so nothing is rendered.
 */
export function alertDismissedBootScript(alert: ActiveAlert): string | null {
  if (!alert.dismissible) return null;
  const key = JSON.stringify(ALERT_STORAGE_KEY);
  const hash = JSON.stringify(hashAlertContent(alert));
  return `(function(){try{if(localStorage.getItem(${key})===${hash})document.documentElement.setAttribute('data-alert-dismissed','')}catch(_){}})();`;
}
