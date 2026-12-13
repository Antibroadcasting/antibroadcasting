import { describe, expect, it } from "vitest";
import type { ActiveAlert } from "@/lib/get-active-alert";
import {
  ALERT_STORAGE_KEY,
  alertDismissedBootScript,
  hashAlertContent,
} from "@/lib/alert-dismissal";

const alert: ActiveAlert = {
  type: "message",
  title: "Heads up",
  message: "Now booking spring 2027",
  dismissible: true,
  ctaLabel: null,
  ctaHref: null,
};

/** Runs the boot script against a fake localStorage and <html>, returns whether the flag was set. */
function runBootScript(script: string, stored: string | null): boolean {
  const attrs = new Set<string>();
  const fakeLocalStorage = {
    getItem: (k: string) => (k === ALERT_STORAGE_KEY ? stored : null),
  };
  const fakeDocument = {
    documentElement: { setAttribute: (name: string) => attrs.add(name) },
  };
  new Function("localStorage", "document", script)(
    fakeLocalStorage,
    fakeDocument,
  );
  return attrs.has("data-alert-dismissed");
}

describe("hashAlertContent", () => {
  it("is stable for the same content", () => {
    expect(hashAlertContent(alert)).toBe(hashAlertContent({ ...alert }));
  });

  it("changes when the message changes, so edits resurface the alert", () => {
    expect(hashAlertContent(alert)).not.toBe(
      hashAlertContent({ ...alert, message: "Now booking summer 2027" }),
    );
  });
});

describe("alertDismissedBootScript", () => {
  it("flags <html> when this exact alert was dismissed", () => {
    const script = alertDismissedBootScript(alert)!;
    expect(runBootScript(script, hashAlertContent(alert))).toBe(true);
  });

  it("does nothing when nothing is stored", () => {
    const script = alertDismissedBootScript(alert)!;
    expect(runBootScript(script, null)).toBe(false);
  });

  it("does nothing when a different (older) alert was dismissed", () => {
    const script = alertDismissedBootScript(alert)!;
    const old = hashAlertContent({ ...alert, message: "Old message" });
    expect(runBootScript(script, old)).toBe(false);
  });

  it("emits no script for alerts that cannot be dismissed", () => {
    expect(
      alertDismissedBootScript({ ...alert, dismissible: false }),
    ).toBeNull();
  });

  it("swallows storage errors instead of throwing (private mode)", () => {
    const script = alertDismissedBootScript(alert)!;
    expect(() =>
      new Function("localStorage", "document", script)(
        {
          getItem: () => {
            throw new Error("denied");
          },
        },
        { documentElement: { setAttribute: () => {} } },
      ),
    ).not.toThrow();
  });
});
