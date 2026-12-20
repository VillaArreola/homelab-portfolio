"use client";

import { useLayoutEffect, useRef, useSyncExternalStore, type ReactNode } from "react";
import { X } from "lucide-react";

type Props = {
  side: "tools" | "details";
  label: string;
  open: boolean;
  onClose: () => void;
  children: ReactNode;
};

function mediaQuery(query: string) {
  return {
    subscribe(update: () => void) {
      const media = window.matchMedia(query);
      media.addEventListener("change", update);
      return () => media.removeEventListener("change", update);
    },
    matches: () => window.matchMedia(query).matches,
  };
}

const breakpoints = {
  tools: mediaQuery("(min-width: 64rem)"),
  details: mediaQuery("(min-width: 48rem)"),
};

export default function WorkspacePanel({ side, label, open, onClose, children }: Props) {
  const media = breakpoints[side];
  const docked = useSyncExternalStore(media.subscribe, media.matches, () => true);
  const dialog = useRef<HTMLDialogElement>(null);
  const inspector = useRef<HTMLDivElement>(null);
  const tools = side === "tools";

  useLayoutEffect(() => {
    const panel = dialog.current;
    if (docked || !open || !panel) return;
    panel.showModal();
    return () => panel.close();
  }, [docked, open]);

  useLayoutEffect(() => {
    if (!docked || tools || !inspector.current) return;
    const origin = document.activeElement;
    inspector.current.focus({ preventScroll: true });
    return () => {
      if (origin instanceof HTMLElement && origin.isConnected) origin.focus({ preventScroll: true });
    };
  }, [docked, tools, label]);

  if (docked) {
    return (
      <div
        id={side}
        ref={inspector}
        className={tools ? "hidden shrink-0 lg:block" : "hidden shrink-0 md:block"}
        tabIndex={tools ? undefined : -1}
        role={tools ? undefined : "region"}
        aria-label={tools ? undefined : label}
        onKeyDown={event => {
          if (!tools && event.key === "Escape") onClose();
        }}
      >
        {children}
      </div>
    );
  }

  return (
    <dialog
      ref={dialog}
      id={side}
      aria-label={label}
      onCancel={event => { event.preventDefault(); onClose(); }}
      onClick={event => {
        if (event.target === event.currentTarget && event.clientX >= event.currentTarget.getBoundingClientRect().right) onClose();
      }}
      className={`fixed inset-y-0 m-0 h-dvh max-h-none max-w-full overflow-hidden bg-slate-950 text-slate-100 backdrop:bg-black/60 open:flex open:flex-col ${tools ? "left-0 w-80" : "right-0 w-full"}`}
    >
      {tools && (
        <div className="flex shrink-0 items-center justify-between border-b border-slate-800 pl-4">
          <span className="text-sm font-semibold">Lab workspace</span>
          <button className="grid size-11 place-items-center" onClick={onClose} aria-label="Close workspace"><X size={18} /></button>
        </div>
      )}
      <div className="min-h-0 flex-1">{children}</div>
    </dialog>
  );
}
