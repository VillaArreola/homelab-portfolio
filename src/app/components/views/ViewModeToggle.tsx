"use client";

import { Network, Server, LayoutList } from "lucide-react";

export type MainView = "diagram" | "hardware" | "services";

type Props = {
  value: MainView;
  onChange: (v: MainView) => void;
};

const tabs: { id: MainView; label: string; Icon: React.ComponentType<{ size?: number }> }[] = [
  { id: "diagram", label: "Diagram", Icon: Network },
  { id: "hardware", label: "Hardware", Icon: Server },
  { id: "services", label: "Services", Icon: LayoutList },
];

export default function ViewModeToggle({ value, onChange }: Props) {
  return (
    <div role="group" aria-label="Lab view" className="flex items-center gap-1">
      {tabs.map(({ id, label, Icon }) => (
        <button
          key={id}
          aria-label={label}
          aria-pressed={value === id}
          title={label}
          onClick={() => onChange(id)}
          className={`
            flex min-h-11 min-w-11 justify-center items-center gap-1.5 px-3 py-1.5 focus-visible:outline-cyan-300 rounded-lg text-sm font-medium transition-all
            ${value === id
              ? "bg-blue-500/15 text-cyan-200 underline underline-offset-4"
              : "text-slate-400 hover:text-white"
            }
          `}
        >
          <Icon size={18} />
          <span className="hidden @min-[35rem]:inline">{label}</span>
        </button>
      ))}
    </div>
  );
}
