import { useState } from "react";
import { ChevronRight } from "lucide-react";
import type { Node } from "reactflow";

interface Props {
  nodes: Node[];
  query: string;
  selectedId?: string;
  onLocate: (id: string) => void;
}

export default function NodeExplorer({ nodes, query, selectedId, onLocate }: Props) {
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());
  const matches = nodes.filter(node =>
    node.data.label.toLowerCase().includes(query) || node.id.toLowerCase().includes(query)
  );
  // Search results are flat so a collapsed parent can never hide a match.
  const ids = new Set(matches.map(node => node.id));
  const children = new Map<string | undefined, Node[]>();
  for (const node of matches) {
    const parent = !query && ids.has(node.data.parent) ? node.data.parent : undefined;
    if (!children.has(parent)) children.set(parent, []);
    children.get(parent)?.push(node);
  }

  const toggle = (id: string) => {
    setCollapsed(previous => {
      const next = new Set(previous);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  function branch(node: Node): React.ReactNode {
    const items = children.get(node.id);
    const open = !collapsed.has(node.id);
    return (
      <li key={node.id}>
        <div className="flex items-center rounded-lg hover:bg-slate-900 has-[button[aria-current]]:bg-blue-500/10">
          {items ? (
            <button
              className="flex h-11 w-8 shrink-0 items-center justify-center rounded-md text-slate-400 hover:text-blue-300"
              aria-expanded={open}
              aria-label={`${open ? "Collapse" : "Expand"} ${node.data.label}`}
              onClick={() => toggle(node.id)}
            >
              <ChevronRight size={14} className={open ? "rotate-90" : ""} />
            </button>
          ) : <span className="w-8 shrink-0" />}
          <button
            onClick={() => onLocate(node.id)}
            aria-current={node.id === selectedId ? "true" : undefined}
            title={node.data.label}
            className="flex min-w-0 flex-1 items-center gap-2 min-h-11 text-sm text-left text-slate-300 hover:text-white aria-current:text-blue-300"
          >
            <span className="shrink-0 [&_svg]:size-4" style={{ color: node.data.color }}>{node.data.icon}</span>
            <span className="min-w-0 [overflow-wrap:anywhere]">{node.data.label}</span>
          </button>
        </div>
        {items && open && <ul className="ml-3.5 border-l border-slate-800">{items.map(branch)}</ul>}
      </li>
    );
  }

  return (
    <section className="border-t border-slate-800 pt-4">
      <h2 aria-live="polite" aria-atomic="true" className="flex justify-between text-xs font-semibold uppercase tracking-wider text-slate-400 px-2 mb-2">
        {query ? "Matches" : "Topology"} <span className="font-mono">{matches.length}</span>
      </h2>
      {matches.length === 0 && <p className="text-sm px-2 text-slate-400">{query ? "No matching nodes" : "No nodes in this view"}</p>}
      <ul>{children.get(undefined)?.map(branch)}</ul>
    </section>
  );
}
