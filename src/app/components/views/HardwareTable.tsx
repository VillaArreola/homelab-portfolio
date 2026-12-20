"use client";

import { InfraItem } from "@/lib/infraTypes";

type Props = {
  topology: InfraItem[];
  onSelectNode: (item: InfraItem) => void;
};

const getTypeColor = (type: string) => {
  const colors: Record<string, string> = {
    server: "bg-blue-500/20 text-blue-400 border-blue-500/30",
    vm: "bg-purple-500/20 text-purple-400 border-purple-500/30",
    container: "bg-cyan-500/20 text-cyan-400 border-cyan-500/30",
    service: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
    network: "bg-orange-500/20 text-orange-400 border-orange-500/30",
    storage: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
    router: "bg-red-500/20 text-red-400 border-red-500/30",
    switch: "bg-pink-500/20 text-pink-400 border-pink-500/30",
  };
  return colors[type?.toLowerCase()] ?? "bg-slate-500/20 text-slate-400 border-slate-500/30";
};

const getLayerColor = (layer?: string) => {
  switch (layer) {
    case "physical": return "bg-blue-500/20 text-blue-400 border-blue-500/30";
    case "virtual": return "bg-purple-500/20 text-purple-400 border-purple-500/30";
    case "cloud": return "bg-orange-500/20 text-orange-400 border-orange-500/30";
    default: return "bg-slate-500/20 text-slate-400 border-slate-500/30";
  }
};

const Dash = () => <span className="text-slate-400">—</span>;

export default function HardwareTable({ topology, onSelectNode }: Props) {
  return (
    <div className="p-3 @min-[36rem]:p-6">
      <h2 id="HardwareTable-title" className="text-lg font-semibold text-slate-100 mb-4">
        Hardware Inventory{" "}
        <span className="text-slate-300 text-sm font-normal">({topology.length})</span>
      </h2>
      <div role="region" tabIndex={0} aria-labelledby="HardwareTable-title" className="overflow-x-auto rounded-xl border border-slate-700 bg-slate-900">
        <table aria-labelledby="HardwareTable-title" className="w-full text-sm [&_td]:align-middle">
          <thead>
            <tr className="bg-slate-800 text-slate-400 text-xs uppercase tracking-wider">
              <th scope="col" className="text-left px-4 py-3 font-semibold">Name</th>
              <th scope="col" className="text-left px-4 py-3 font-semibold">Type</th>
              <th scope="col" className="text-left px-4 py-3 font-semibold">Layer</th>
              <th scope="col" className="text-left px-4 py-3 font-semibold">Runtime</th>
              <th scope="col" className="text-left px-4 py-3 font-semibold">IP Address</th>
              <th scope="col" className="text-left px-4 py-3 font-semibold">Network</th>
              <th scope="col" className="text-left px-4 py-3 font-semibold">Purpose</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {topology.map((item) => (
              <tr
                key={item.id}
                onClick={() => onSelectNode(item)}
                className="hover:bg-slate-800/60 focus-within:bg-slate-800 cursor-pointer transition-colors"
              >
                <th scope="row" className="px-3 text-left font-medium">
                  <button
                    className="min-h-11 min-w-28 py-2 text-left text-blue-300 underline decoration-blue-400/50 underline-offset-4 hover:text-cyan-200 [overflow-wrap:anywhere]"
                    onClick={event => {
                      event.stopPropagation();
                      onSelectNode(item);
                    }}
                  >
                    {item.name}
                  </button>
                </th>
                <td className="px-4 py-3">
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-md border text-xs font-medium ${getTypeColor(item.type)}`}>
                    {item.type}
                  </span>
                </td>
                <td className="px-4 py-3">
                  {item.layer ? (
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-md border text-xs font-medium ${getLayerColor(item.layer)}`}>
                      {item.layer}
                    </span>
                  ) : <Dash />}
                </td>
                <td className="px-4 py-3 text-slate-400 font-mono text-xs">
                  {item.runtime ?? <Dash />}
                </td>
                <td className="px-4 py-3 text-slate-400 font-mono text-xs">
                  {item.ip ?? <Dash />}
                </td>
                <td className="px-4 py-3 text-slate-400 font-mono text-xs">
                  {item.network ?? <Dash />}
                </td>
                <td className="px-4 py-3 text-slate-300 text-xs min-w-48 max-w-xs [overflow-wrap:anywhere]">
                  {item.purpose ?? <Dash />}
                </td>
              </tr>
            ))}
            {topology.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-12 text-center text-slate-300">
                  No nodes in topology
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
