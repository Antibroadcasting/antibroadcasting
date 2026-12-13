"use client";

import {
  useId,
  useEffect,
  useRef,
  useSyncExternalStore,
  type KeyboardEvent,
} from "react";
import { useBodyScrollLock } from "@/lib/hooks/useBodyScrollLock";
import { POLICY_IDS, parsePolicyHash, type PolicyId } from "@/lib/policies";
import { POLICIES } from "./policy-content";

// ─── URL-hash store ───────────────────────────────────────────────────────────
// The open policy lives in the URL hash (#privacy / #terms) rather than React
// state, so any link on any page can open it — and it can be shared, reloaded,
// or closed with the browser's back button. `hashchange` covers link clicks and
// back/forward; replaceState doesn't fire it, so we dispatch our own event.

const POLICY_CHANGE_EVENT = "policychange";

function subscribe(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  window.addEventListener(POLICY_CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("hashchange", onChange);
    window.removeEventListener(POLICY_CHANGE_EVENT, onChange);
  };
}

const getSnapshot = () => parsePolicyHash(window.location.hash);
const getServerSnapshot = () => null;

// replaceState (not pushState): switching tabs or closing shouldn't leave a
// trail of history entries. Passing null state lets Next.js keep its own.
function writePolicyHash(id: PolicyId | null) {
  const { pathname, search } = window.location;
  window.history.replaceState(null, "", `${pathname}${search}${id ? `#${id}` : ""}`);
  window.dispatchEvent(new Event(POLICY_CHANGE_EVENT));
}

// ─── Modal ────────────────────────────────────────────────────────────────────

export function PoliciesModal() {
  const activeId = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  if (!activeId) return null;
  return <PoliciesDialog activeId={activeId} />;
}

const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

function PoliciesDialog({ activeId }: { activeId: PolicyId }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const tabRefs = useRef<Partial<Record<PolicyId, HTMLButtonElement | null>>>({});
  const baseId = useId();
  const tabId = (id: PolicyId) => `${baseId}-tab-${id}`;
  const panelId = `${baseId}-panel`;

  // Only mounted while a policy is active, so open on mount. Guarded because
  // dev StrictMode runs effects twice and showModal() throws if already open.
  // No cleanup close: unmounting removes the dialog from the top layer, and a
  // close() here would queue a `close` event that wipes the hash.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  useBodyScrollLock(true);

  const active = POLICIES[activeId];

  function selectPolicy(id: PolicyId) {
    writePolicyHash(id);
    tabRefs.current[id]?.focus();
  }

  // Automatic-activation tabs: arrows move focus and switch the policy.
  function onTabKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const index = POLICY_IDS.indexOf(activeId);
    let next: number;
    switch (e.key) {
      case "ArrowRight":
        next = (index + 1) % POLICY_IDS.length;
        break;
      case "ArrowLeft":
        next = (index - 1 + POLICY_IDS.length) % POLICY_IDS.length;
        break;
      case "Home":
        next = 0;
        break;
      case "End":
        next = POLICY_IDS.length - 1;
        break;
      default:
        return;
    }
    e.preventDefault();
    selectPolicy(POLICY_IDS[next]);
  }

  return (
    <dialog
      ref={dialogRef}
      aria-label="Privacy and terms"
      // Esc, the close button and backdrop clicks all end in dialog.close().
      onClose={() => writePolicyHash(null)}
      onClick={(e) => {
        if (e.target === dialogRef.current) dialogRef.current?.close();
      }}
      className="policies-dialog z-200"
    >
      <div className="relative flex flex-col w-full max-w-3xl max-h-[calc(100dvh-2rem)] bg-bg-base border border-foreground/15 border-t-2 border-t-gold shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-5 sm:px-8 pt-5">
          <p className="font-mono text-2xs uppercase tracking-mega text-text-tertiary">
            Legal
          </p>
          <button
            type="button"
            autoFocus
            onClick={() => dialogRef.current?.close()}
            aria-label="Close"
            className={`w-11 h-11 -mr-2 rounded-full border border-foreground/15 text-text-primary flex items-center justify-center hover:bg-gold hover:text-ink hover:border-gold transition-colors ${FOCUS_RING}`}
          >
            <svg
              className="w-5 h-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* Tabs */}
        <div
          role="tablist"
          aria-label="Policies"
          onKeyDown={onTabKeyDown}
          className="flex gap-6 px-5 sm:px-8 border-b border-foreground/10"
        >
          {POLICY_IDS.map((id) => {
            const selected = id === activeId;
            return (
              <button
                key={id}
                ref={(el) => {
                  tabRefs.current[id] = el;
                }}
                type="button"
                role="tab"
                id={tabId(id)}
                aria-selected={selected}
                aria-controls={panelId}
                tabIndex={selected ? 0 : -1}
                onClick={() => selectPolicy(id)}
                className={`font-mono text-xs uppercase tracking-widest py-3 -mb-px border-b-2 transition-colors ${FOCUS_RING} ${
                  selected
                    ? "border-text-accent text-text-primary"
                    : "border-transparent text-text-tertiary hover:text-text-secondary"
                }`}
              >
                {POLICIES[id].tabLabel}
              </button>
            );
          })}
        </div>

        {/* Panel — keyed so switching tabs resets the scroll position. */}
        <div
          key={activeId}
          role="tabpanel"
          id={panelId}
          aria-labelledby={tabId(activeId)}
          tabIndex={0}
          className={`overflow-y-auto overscroll-contain px-5 sm:px-8 py-6 text-text-secondary leading-relaxed ${FOCUS_RING}`}
        >
          <h2 className="font-display font-black uppercase text-3xl leading-none text-text-primary mb-3">
            {active.title}
          </h2>
          <p className="font-mono text-2xs uppercase tracking-widest text-text-muted mb-8">
            Last updated: {active.lastUpdated}
          </p>
          <active.Content />
        </div>
      </div>
    </dialog>
  );
}
