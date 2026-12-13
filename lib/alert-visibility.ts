"use client";

import { useSyncExternalStore } from "react";
import type { ActiveAlert } from "@/lib/get-active-alert";
import { ALERT_STORAGE_KEY, hashAlertContent } from "@/lib/alert-dismissal";

// Dismissing needs to collapse the header's offset and the page's top margin
// in the same tick as the alert itself, so all three read from one shared
// store instead of each re-deriving "is it dismissed" independently.
let dismissedThisLoad = false;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());
const subscribe = (cb: () => void) => {
  listeners.add(cb);
  return () => listeners.delete(cb);
};

function isStoredAsDismissed(alert: ActiveAlert): boolean {
  if (!alert.dismissible) return false;
  return window.localStorage.getItem(ALERT_STORAGE_KEY) === hashAlertContent(alert);
}

/** True while `alert` should be shown (and layout should reserve space for it). */
export function useAlertVisible(alert: ActiveAlert | null): boolean {
  const dismissed = useSyncExternalStore(
    subscribe,
    () => dismissedThisLoad || (alert !== null && isStoredAsDismissed(alert)),
    () => false,
  );
  return alert !== null && !dismissed;
}

export function dismissAlert(alert: ActiveAlert) {
  if (alert.dismissible) {
    window.localStorage.setItem(ALERT_STORAGE_KEY, hashAlertContent(alert));
  }
  dismissedThisLoad = true;
  notify();
}
