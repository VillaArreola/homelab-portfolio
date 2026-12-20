import { Handle, Position, useStore } from "reactflow";

type Props = {
  isConnectable: boolean;
  data: {
    label: string;
    role?: string;
    color?: string;
    icon?: React.ReactNode;
    status?: "up" | "down" | "unknown" | "off";
    ip?: string;
    dns?: string;
    port?: string | number;
  };
};

// ================================
// ESTILOS DE STATUS
// ================================
const statusStyles = {
  up: "border-emerald-500/55",
  down: "border-red-500/70",
  unknown: "border-slate-700/50",
  off: "border-slate-500/60",
};

// Helper para convertir hex a rgba
const hexToRgba = (hex: string, alpha: number) => {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

export default function InfraNode({ data, isConnectable }: Props) {
  const compact = useStore(state => state.transform[2] < 0.65);
  const status = data.status || "unknown";
  const iconColor = data.color || "#60a5fa";
  
  // Determinar si debe mostrar mensaje de alerta
  const showAlert = status === "down";
  const alertMessage = "Recorded as down";
  
  // Generar texto de acceso (IP/DNS + puerto)
  const getAccessText = () => {
    const host = data.dns || data.ip;
    if (!host) return null;
    
    if (data.port) {
      return `${host}:${data.port}`;
    }
    return host;
  };
  
  const accessText = getAccessText();
  
  return (
    <div
      className={`
        relative
        bg-slate-900 rounded-xl border shadow-sm
        transition-colors hover:bg-slate-800 hover:border-blue-400
        ${statusStyles[status]}
        ${status === "down" ? "opacity-90" : ""}
        ${status === "off" ? "opacity-75 grayscale" : ""}
      `}
      title={compact ? [data.label, showAlert ? alertMessage : data.role, accessText].filter(Boolean).join(" · ") : undefined}
      data-compact={compact || undefined}
      style={{
        minWidth: 200,
      }}
    >
      {/* ===== DRAG HANDLE ===== */}
      <div
        className="
          flex items-center gap-3
          px-4 py-3
          lab-node-body
          select-none
        "
      >
        {/* Icono con background colorido */}
        {data.icon && (
          <div 
            className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
            style={{
              background: hexToRgba(iconColor, 0.15),
              color: status === "down" ? "#ef4444" : iconColor,
            }}
          >
            {data.icon}
          </div>
        )}

        <div className="lab-node-copy flex-1 min-w-0">
          <div className="text-sm font-bold leading-tight text-slate-100">
            {data.label}
          </div>
          {showAlert ? (
            <div className="text-[10px] text-red-400 leading-snug mt-0.5 font-medium">
              {alertMessage}
            </div>
          ) : (
            <>
              {data.role && (
                <div className="text-[10px] text-slate-400 leading-snug mt-0.5">
                  {data.role}
                </div>
              )}
              {accessText && (
                <div className="text-[9px] text-blue-400 leading-snug mt-0.5 font-mono">
                  {accessText}
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {compact && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-[62px] right-2 flex items-center">
          <span className="line-clamp-2 break-words text-[22px] font-semibold leading-[1.08] tracking-tight text-slate-100">{data.label}</span>
        </div>
      )}

      {/* ===== STATUS INDICATOR ===== */}
      <div
        className={`
          absolute -top-1 -right-1
          w-3 h-3 rounded-full
          ${status === "up" ? "bg-emerald-400" : ""}
          ${status === "down" ? "bg-red-500" : ""}
          ${status === "unknown" ? "bg-slate-500" : ""}
          ${status === "off" ? "bg-slate-600" : ""}
        `}
        role="img"
        aria-label={`Saved status: ${status}`}
        title={`Saved status: ${status}`}
      />

      {/* ===== OFF LABEL ===== */}
      {status === "off" && (
        <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 px-2 py-0.5 bg-slate-700 rounded text-[9px] font-semibold text-slate-400 uppercase tracking-wide">
          Off
        </div>
      )}

      {/* ===== CONNECTION POINTS ===== */}
      <Handle
        isConnectable={isConnectable}
        id="in"
        type="target"
        position={Position.Top}
        className="w-2 h-2 bg-slate-400 border-none"
      />
      <Handle
        isConnectable={isConnectable}
        id="out"
        type="source"
        position={Position.Bottom}
        className="w-2 h-2 bg-slate-400 border-none"
      />
    </div>
  );
}
