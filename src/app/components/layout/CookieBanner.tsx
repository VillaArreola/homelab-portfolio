"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";

const eventName = "lab:storage-notice";
let dismissed = false;

function subscribe(update: () => void) {
  window.addEventListener(eventName, update);
  return () => window.removeEventListener(eventName, update);
}

function showNotice() {
  try {
    return !dismissed && !localStorage.getItem("cookiesAccepted");
  } catch {
    return !dismissed;
  }
}

function dismiss(remember: boolean) {
  dismissed = true;
  if (remember) {
    try {
      localStorage.setItem("cookiesAccepted", "true");
    } catch {
      // Keep the notice dismissed for this visit when storage is unavailable.
    }
  }
  window.dispatchEvent(new Event(eventName));
}

export default function CookieBanner() {
  const visible = useSyncExternalStore(subscribe, showNotice, () => false);
  if (!visible) return null;

  return (
    <aside aria-label="Browser storage" className="flex max-h-[30dvh] shrink-0 flex-wrap items-center justify-center gap-x-4 overflow-y-auto border-t border-slate-700 bg-slate-900 px-3 py-1 text-sm text-slate-300">
      <p>We use browser storage for layouts, preferences and admin sessions.{" "}
        <Link className="text-blue-300 underline underline-offset-2" href="/terms">Learn more</Link>
      </p>
      <div className="flex items-center gap-2">
        <button className="min-h-11 rounded-lg bg-blue-600 px-4 font-medium text-white hover:bg-blue-700" onClick={() => dismiss(true)}>Got it</button>
        <button className="min-h-11 rounded-lg px-3 hover:bg-slate-800" onClick={() => dismiss(false)}>Dismiss</button>
      </div>
    </aside>
  );
}
