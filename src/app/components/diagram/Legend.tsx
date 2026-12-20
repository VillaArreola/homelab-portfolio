import type { Node } from "reactflow";

const states = [
  { key: "up", label: "Up", color: "bg-emerald-400" },
  { key: "down", label: "Down", color: "bg-red-500" },
  { key: "off", label: "Off", color: "bg-slate-500" },
  { key: "unknown", label: "Unknown", color: "bg-slate-400" },
];

export default function Legend({ nodes }: { nodes: Node[] }) {
  return (
    <section className="space-y-2 px-2 text-sm text-slate-300" aria-label="Saved node status">
      <h2 className="text-xs font-medium text-slate-400">Saved status · not live</h2>
      <ul className="flex flex-wrap gap-x-4 gap-y-2">
        {states.map(({ key, label, color }) => {
          const count = nodes.filter(node => (node.data.status ?? "unknown") === key).length;
          return count > 0 && (
            <li key={key} className="flex items-center gap-1.5">
              <span className={`size-2 rounded-full ${color}`} />
              <span className="font-mono">{count}</span> {label}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
