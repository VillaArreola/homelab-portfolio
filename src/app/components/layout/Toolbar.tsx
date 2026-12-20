"use client";

import React, { useState } from "react";
import {
  Save,
  RotateCcw,
  Eye,
  Layout,
  Trash2,
  Shield,
  PencilLine,
  SlidersHorizontal,
  Settings,
  Search,
  X as XIcon,
  Plus,
  ChevronDown,
  ChevronUp,
  Download,
  Upload,
  Lock,
  Unlock,
  Database,
  Image as ImageIcon,
  FileCode,
  Cloud,
  Server,
  HardDrive,
  Container,
  Monitor,
  Terminal,
  Network,
  Laptop,
  Wifi,
  Grid3x3,
  Sparkles,
  Copy,
  Clipboard,
  // Security icons
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  ScanFace,
  // Devices
  Smartphone,
  Tablet,
  Watch,
  Printer,
  Webcam,
  // Coding & Development
  Code2,
  GitBranch,
  Webhook,
  Package,
  TestTube,
  // AI & ML
  Brain,
  Bot,
  Cpu,
} from "lucide-react";
import type { Node } from "reactflow";
import Legend from "../diagram/Legend";
import NodeExplorer from "./NodeExplorer";
import viewsData from "@/data/views.json";
import { SavedLayout } from "@/lib/layoutStorage";
import { BgColor, BgPattern } from "../diagram/LabDiagram";

export type NodeTemplate = {
  id: string;
  type: string;
  name: string;
  icon: React.ReactNode;
  color: string;
  description: string;
};

export const nodeTemplates: NodeTemplate[] = [
  // Infrastructure
  { id: "laptop",    type: "host",              name: "Laptop",    icon: <Laptop    size={18} />, color: "#60a5fa", description: "Local workstation" },
  { id: "cloud",     type: "cloud-host",        name: "Cloud",     icon: <Cloud     size={18} />, color: "#f97316", description: "Cloud instance" },
  { id: "server",    type: "hypervisor",        name: "Server",    icon: <Server    size={18} />, color: "#ef4444", description: "Physical server" },
  { id: "vm",        type: "vm",                name: "VM",        icon: <Monitor   size={18} />, color: "#64748b", description: "Virtual machine" },
  { id: "container", type: "container-runtime", name: "Container", icon: <Container size={18} />, color: "#3b82f6", description: "Docker/container" },
  { id: "storage",   type: "storage",           name: "Storage",   icon: <HardDrive size={18} />, color: "#64748b", description: "Storage system" },
  
  // Services
  { id: "service",   type: "service",           name: "Service",   icon: <Network   size={18} />, color: "#10b981", description: "Web service" },
  { id: "database",  type: "database",          name: "Database",  icon: <Database  size={18} />, color: "#a855f7", description: "Database server" },
  { id: "api",       type: "api",               name: "API",       icon: <Webhook   size={18} />, color: "#06b6d4", description: "REST API" },
  { id: "terminal",  type: "terminal",          name: "Terminal",  icon: <Terminal  size={18} />, color: "#a855f7", description: "Command line" },
  
  // Security
  { id: "firewall",  type: "firewall",          name: "Firewall",  icon: <Shield        size={18} />, color: "#10b981", description: "Network firewall" },
  { id: "vpn",       type: "vpn",               name: "VPN",       icon: <Lock          size={18} />, color: "#f59e0b", description: "VPN gateway" },
  { id: "security",  type: "security",          name: "Security",  icon: <ShieldAlert   size={18} />, color: "#ef4444", description: "Security system" },
  { id: "auth",      type: "authentication",    name: "Auth",      icon: <UserCheck     size={18} />, color: "#8b5cf6", description: "Authentication" },
  { id: "scanner",   type: "scanner",           name: "Scanner",   icon: <ScanFace      size={18} />, color: "#ec4899", description: "Vulnerability scanner" },
  { id: "ids",       type: "ids",               name: "IDS/IPS",   icon: <ShieldCheck   size={18} />, color: "#f43f5e", description: "Intrusion detection" },
  
  // Devices
  { id: "smartphone", type: "smartphone",       name: "Phone",     icon: <Smartphone size={18} />, color: "#06b6d4", description: "Mobile device" },
  { id: "tablet",     type: "tablet",           name: "Tablet",    icon: <Tablet     size={18} />, color: "#3b82f6", description: "Tablet device" },
  { id: "watch",      type: "watch",            name: "Watch",     icon: <Watch      size={18} />, color: "#8b5cf6", description: "Smart watch" },
  { id: "printer",    type: "printer",          name: "Printer",   icon: <Printer    size={18} />, color: "#64748b", description: "Network printer" },
  { id: "webcam",     type: "webcam",           name: "Webcam",    icon: <Webcam     size={18} />, color: "#ec4899", description: "Camera device" },
  { id: "iot",        type: "iot",              name: "IoT",       icon: <Cpu        size={18} />, color: "#10b981", description: "IoT device" },
  
  // Development
  { id: "code",       type: "code",             name: "Code",      icon: <Code2      size={18} />, color: "#a855f7", description: "Code repository" },
  { id: "git",        type: "git",              name: "Git",       icon: <GitBranch  size={18} />, color: "#f97316", description: "Git repository" },
  { id: "package",    type: "package",          name: "Package",   icon: <Package    size={18} />, color: "#10b981", description: "Package registry" },
  { id: "testing",    type: "testing",          name: "Testing",   icon: <TestTube   size={18} />, color: "#f59e0b", description: "Testing environment" },
  
  // AI & ML
  { id: "ai",         type: "ai",               name: "AI",        icon: <Brain      size={18} />, color: "#8b5cf6", description: "AI system" },
  { id: "llm",        type: "llm",              name: "LLM",       icon: <Sparkles   size={18} />, color: "#a855f7", description: "Language model" },
  { id: "bot",        type: "bot",              name: "Bot",       icon: <Bot        size={18} />, color: "#ec4899", description: "Chatbot/Agent" },
  
  // Network
  { id: "router",     type: "router",           name: "Router",    icon: <Wifi       size={18} />, color: "#22d3ee", description: "Network router" },
];

interface ToolbarProps {
  editing: boolean;
  onEditingChange: (enabled: boolean) => void;
  nodes: Node[];
  selectedId?: string;
  pendingId?: string;
  onPick: (template: NodeTemplate | null) => void;
  activeView: string;
  onViewChange: (viewId: string) => void;
  onSave: () => void;
  onReset: () => void;
  layoutMode: "auto" | "manual";
  onLayoutModeChange: (mode: "auto" | "manual") => void;
  savedLayouts: SavedLayout[];
  onLoadLayout: (layoutId: string) => void;
  onDeleteLayout: (layoutId: string) => void;
  onSearch: (query: string) => void;
  isAdmin: boolean;
  onAdminLogin: () => void;
  onAddNode: () => void;
  onExportTopology: () => void;
  onCopyJSON: () => void;
  onCopyMermaid: () => void;
  onExportPNG: () => void;
  onExportMermaid: () => void;
  onImportTopology: () => void;
  onPasteJSON: () => void;
  onImportMermaid: () => void;
  onGenerateWithAI?: () => void;
  onSavePermanently: () => void;
  onNewCanvas: () => void;
  onResetDiagram: () => void;
  isCustomMode: boolean;
  onAdminDashboard?: () => void;
  backgroundColor: BgColor;
  onBackgroundColorChange: (color: BgColor) => void;
  backgroundPattern: BgPattern;
  onBackgroundPatternChange: (pattern: BgPattern) => void;
}

export default function Toolbar({
  editing, onEditingChange, nodes, selectedId, pendingId, onPick,
  activeView,
  onViewChange,
  onSave,
  onReset,
  layoutMode,
  onLayoutModeChange,
  savedLayouts,
  isAdmin,
  onAdminLogin,
  onAddNode,
  onExportTopology,
  onCopyJSON,
  onCopyMermaid,
  onExportPNG,
  onExportMermaid,
  onImportTopology,
  onPasteJSON,
  onImportMermaid,
  onGenerateWithAI,
  onSavePermanently,
  onNewCanvas,
  onResetDiagram,
  isCustomMode,
  onAdminDashboard,
  onLoadLayout,
  onDeleteLayout,
  onSearch,
  backgroundColor,
  onBackgroundColorChange,
  backgroundPattern,
  onBackgroundPatternChange,
}: ToolbarProps) {
  const searchRef = React.useRef<HTMLInputElement>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [paletteExpanded, setPaletteExpanded] = useState(false);
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const [importMenuOpen, setImportMenuOpen] = useState(false);

  const views = viewsData as Record<
    string,
    { name: string; description: string; include: string[] }
  >;

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      onSearch(searchQuery.trim());
    }
  };

  const handleClearSearch = () => {
    setSearchQuery("");
    searchRef.current?.focus();
  };

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape" && searchQuery) {
      e.preventDefault();
      e.stopPropagation();
      handleClearSearch();
    }
  };

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays === 1) return "Yesterday";
    return date.toLocaleDateString();
  };

  const getViewIcon = (viewId: string) => {
    const icons: Record<string, React.ReactElement> = {
      full: <Network size={17} className="text-blue-400" />,
      ceh: <Shield size={17} className="text-purple-400" />,
      cloud: <Cloud size={17} className="text-orange-400" />,
      proxmox: <Server size={17} className="text-emerald-400" />,
    };
    return icons[viewId] || <Eye size={20} />;
  };

  const query = searchQuery.trim().toLowerCase();

  return (
    <aside aria-label="Lab workspace" className="lab-tools w-full lg:w-72 h-full overflow-y-auto border-r border-slate-800 flex flex-col bg-slate-950">
      <div className="p-3 md:p-4 border-b border-slate-800/80">
        <div role="group" aria-label="Workspace mode" className="grid grid-cols-2 gap-1 rounded-xl border border-slate-800 bg-slate-900/80 p-1 text-sm font-medium">
          <button aria-pressed={!editing} onClick={() => onEditingChange(false)}
            className="flex items-center justify-center gap-2 rounded-lg min-h-11 text-slate-400 hover:text-slate-100 aria-pressed:bg-blue-500/15 aria-pressed:text-blue-300 aria-pressed:ring-1 aria-pressed:ring-blue-500/30">
            <Eye size={16} /> Explore
          </button>
          <button aria-pressed={editing} onClick={() => onEditingChange(true)}
            className="flex items-center justify-center gap-2 rounded-lg min-h-11 text-slate-400 hover:text-slate-100 aria-pressed:bg-purple-500/15 aria-pressed:text-purple-300 aria-pressed:ring-1 aria-pressed:ring-purple-500/30">
            <PencilLine size={16} /> Edit mode
          </button>
        </div>
      </div>
      <div key={editing ? "edit" : "explore"} className="flex-1 p-3 md:p-4 space-y-5">
        <form role="search" onSubmit={handleSearchSubmit} className="relative">
          <input
            ref={searchRef}
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={handleSearchKeyDown}
            aria-label="Find node"
            placeholder="Find node..."
            suppressHydrationWarning
            className="
              min-h-11 w-full py-2 pl-9 pr-11
              bg-slate-800/50 border border-slate-500
              rounded-lg text-base text-slate-200
              placeholder:text-slate-400
              focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 focus:border-blue-500/50 focus:bg-slate-800/70
              transition-all
            "
          />
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={14} />
          {searchQuery && (
            <button
              type="button"
              onClick={handleClearSearch}
              className="
                absolute right-0 top-1/2 -translate-y-1/2
                grid size-11 place-items-center rounded hover:bg-slate-700/50
                text-slate-300 hover:text-slate-300
                transition-all
              "
              aria-label="Clear search"
            >
              <XIcon size={14} />
            </button>
          )}
        </form>
        {query && <NodeExplorer nodes={nodes} query={query} selectedId={selectedId} onLocate={onSearch} />}

      {editing && (
        <div className="editor-tools space-y-2">
        <div className="flex items-center justify-between px-2">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
            Node editor
          </span>
          {isAdmin ? (
            <div className="flex items-center gap-1">
              <Unlock size={10} className="text-emerald-400" />
              <span className="text-[9px] text-emerald-400 font-medium">Admin</span>
            </div>
          ) : (
            <Lock size={10} className="text-slate-500" />
          )}
        </div>
        
        <div className="flex flex-col gap-1">
          {/* New Canvas Button */}
          <button
            onClick={onNewCanvas}
            className="
              flex items-center gap-2 md:gap-3 p-2 rounded-lg w-full transition-all
              text-slate-400 hover:bg-emerald-500/10 hover:text-emerald-400
              border border-slate-700 hover:border-emerald-500/30
            "
          >
            <Layout size={18} />
            <span className="text-xs md:text-sm font-medium">New Canvas</span>
          </button>

          {/* Reset Diagram Button (only show in custom mode) */}
          {isCustomMode && (
            <button
              onClick={onResetDiagram}
              className="
                flex items-center gap-2 md:gap-3 p-2 rounded-lg w-full transition-all
                text-slate-400 hover:bg-orange-500/10 hover:text-orange-400
                border border-slate-700 hover:border-orange-500/30
              "
            >
              <RotateCcw size={18} />
              <span className="text-xs md:text-sm font-medium">Reset Diagram</span>
            </button>
          )}

          {/* Add Node + Expandable Palette */}
          <div className="flex flex-col gap-1">
            {/* Manual Add Node Button */}
            <button
              onClick={onAddNode}
              className="
                flex items-center gap-2 p-2 rounded-lg transition-all w-full
                text-slate-400 hover:bg-blue-500/10 hover:text-blue-400
                border border-slate-700 hover:border-blue-500/30
              "
              title="Add node manually"
            >
              <Plus size={18} />
              <span className="text-xs md:text-sm font-medium">Add Node</span>
            </button>
            
            {/* Drag & Drop Palette Toggle */}
            <button
              aria-expanded={paletteExpanded}
              onClick={() => { if (paletteExpanded) onPick(null); setPaletteExpanded(!paletteExpanded); }}
              className={
                `flex items-center gap-2 p-2 rounded-lg transition-all w-full
                ${paletteExpanded 
                  ? 'bg-blue-500/20 text-blue-400 border border-blue-500/50' 
                  : 'text-slate-400 hover:bg-blue-500/10 hover:text-blue-400 border border-slate-700 hover:border-blue-500/30'
                }`
              }
              title={paletteExpanded ? "Hide drag & drop palette" : "Show drag & drop palette"}
            >
              <Grid3x3 size={18} />
              <span className="text-xs md:text-sm font-medium flex-1 text-left">
                Node palette
              </span>
              {paletteExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>

            {/* Inline draggable palette */}
            {paletteExpanded && (
              <div className="py-2">
                <p className="px-1 pb-3 text-xs leading-relaxed text-slate-400">Drag a device onto the map, or select it and tap to place.</p>
                <div className="grid grid-cols-3 gap-1.5">
                  {nodeTemplates.map(template => (
                    <button
                      key={template.id}
                      draggable
                      aria-pressed={pendingId === template.id}
                      onClick={() => onPick(pendingId === template.id ? null : template)}
                      onDragStart={event => {
                        onPick(null);
                        event.dataTransfer.setData("application/reactflow", template.id);
                        event.dataTransfer.effectAllowed = "copy";
                      }}
                      className="cursor-grab flex flex-col items-center gap-1 py-2 rounded-lg border border-slate-800 bg-slate-900/50 hover:border-blue-500/60 hover:bg-blue-500/10 aria-pressed:bg-blue-500/20 aria-pressed:border-blue-400 transition-colors select-none"
                      title={template.description}
                    >
                      <span style={{ color: template.color }}>{template.icon}</span>
                      <span className="text-[11px] text-slate-300">{template.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Generate with AI */}
          <button
            onClick={onGenerateWithAI}
            className="
              flex items-center gap-2 md:gap-3 p-2 rounded-lg w-full transition-all
              text-slate-300 hover:bg-purple-500/10 hover:text-purple-300
              border border-slate-700 hover:border-purple-500/40
            "
            title="Generate a topology with AI"
          >
            <Sparkles size={18} className="text-purple-400" />
            <span className="text-xs md:text-sm font-medium">Generate with AI</span>
          </button>

          {/* Import - Unified */}
          <div className="flex flex-col gap-1">
            <button
              aria-expanded={importMenuOpen}
              onClick={() => setImportMenuOpen((prev) => !prev)}
              className={
                `flex items-center gap-2 p-2 rounded-lg transition-all w-full
                ${importMenuOpen 
                  ? 'bg-purple-500/20 text-purple-400 border border-purple-500/50' 
                  : 'text-slate-400 hover:bg-purple-500/10 hover:text-purple-400 border border-slate-700 hover:border-purple-500/30'
                }`
              }
              title="Import diagram"
            >
              <Upload size={18} />
              <span className="text-xs md:text-sm font-medium flex-1 text-left">
                Import
              </span>
              {importMenuOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>
            
            {importMenuOpen && (
              <div className="flex flex-col gap-1 pl-2">
                <button
                  onClick={() => {
                    onImportTopology();
                    setImportMenuOpen(false);
                  }}
                  className="
                    flex items-center gap-2 p-2 rounded-lg transition-all w-full
                    text-slate-400 hover:bg-purple-500/10 hover:text-purple-400
                  "
                  title="Load JSON file"
                >
                  <Upload size={14} />
                  <span className="text-xs font-medium">Load File</span>
                </button>
                <button
                  onClick={() => {
                    onPasteJSON();
                    setImportMenuOpen(false);
                  }}
                  className="
                    flex items-center gap-2 p-2 rounded-lg transition-all w-full
                    text-slate-400 hover:bg-purple-500/10 hover:text-purple-400
                  "
                  title="Paste JSON from clipboard"
                >
                  <Clipboard size={14} />
                  <span className="text-xs font-medium">Paste JSON</span>
                </button>
                <button
                  onClick={() => { onImportMermaid(); setImportMenuOpen(false); }}
                  className="
                    flex items-center gap-2 p-2 rounded-lg transition-all w-full
                    text-slate-400 hover:bg-purple-500/10 hover:text-purple-400
                  "
                  title="Importar desde Mermaid (.mmd)"
                >
                  <FileCode size={14} />
                  <span className="text-xs font-medium">Mermaid</span>
                </button>
              </div>
            )}
          </div>

          {/* Export To - Unified */}
          <div className="flex flex-col gap-1">
            <button
              aria-expanded={exportMenuOpen}
              onClick={() => setExportMenuOpen((prev) => !prev)}
              className={
                `flex items-center gap-2 p-2 rounded-lg transition-all w-full
                ${exportMenuOpen 
                  ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/50' 
                  : 'text-slate-400 hover:bg-cyan-500/10 hover:text-cyan-400 border border-slate-700 hover:border-cyan-500/30'
                }`
              }
              title="Export diagram"
            >
              <Download size={18} />
              <span className="text-xs md:text-sm font-medium flex-1 text-left">
                Export To
              </span>
              {exportMenuOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>
            
            {exportMenuOpen && (
              <div className="flex flex-col gap-1 pl-2">
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => {
                      onExportTopology();
                      setExportMenuOpen(false);
                    }}
                    className="
                      flex items-center gap-2 p-2 rounded-lg transition-all flex-1
                      text-slate-400 hover:bg-cyan-500/10 hover:text-cyan-400
                    "
                    title="Download JSON"
                  >
                    <Download size={14} />
                    <span className="text-xs font-medium">JSON</span>
                  </button>
                  <button
                    onClick={() => {
                      onCopyJSON();
                      setExportMenuOpen(false);
                    }}
                    className="
                      p-2 rounded-lg transition-all
                      text-slate-400 hover:bg-cyan-500/10 hover:text-cyan-400
                    "
                    title="Copy JSON to clipboard"
                  >
                    <Copy size={14} />
                  </button>
                </div>
                <button
                  onClick={() => {
                    onExportPNG();
                    setExportMenuOpen(false);
                  }}
                  className="
                    flex items-center gap-2 p-2 rounded-lg transition-all w-full
                    text-slate-400 hover:bg-pink-500/10 hover:text-pink-400
                  "
                  title="Export as PNG image"
                >
                  <ImageIcon size={14} />
                  <span className="text-xs font-medium">PNG</span>
                </button>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => {
                      onExportMermaid();
                      setExportMenuOpen(false);
                    }}
                    className="
                      flex items-center gap-2 p-2 rounded-lg transition-all flex-1
                      text-slate-400 hover:bg-indigo-500/10 hover:text-indigo-400
                    "
                    title="Download Mermaid"
                  >
                    <Download size={14} />
                    <span className="text-xs font-medium">Mermaid</span>
                  </button>
                  <button
                    onClick={() => {
                      onCopyMermaid();
                      setExportMenuOpen(false);
                    }}
                    className="
                      p-2 rounded-lg transition-all
                      text-slate-400 hover:bg-indigo-500/10 hover:text-indigo-400
                    "
                    title="Copy Mermaid to clipboard"
                  >
                    <Copy size={14} />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Admin Dashboard (Admin only) */}
          {isAdmin && onAdminDashboard && (
            <button
              onClick={onAdminDashboard}
              data-testid="admin-dashboard-btn"
              className="
                flex items-center gap-2 md:gap-3 p-2 rounded-lg w-full transition-all
                bg-purple-500/10 border border-purple-500/20
                text-purple-400 hover:bg-purple-500/20 hover:border-purple-500/30
              "
            >
              <Settings size={18} />
              <span className="text-xs md:text-sm font-medium">Admin Dashboard</span>
            </button>
          )}

          {/* Save Permanently (Admin only) */}
          {isAdmin ? (
            <button
              onClick={onSavePermanently}
              data-testid="save-permanently-btn"
              className="
                flex items-center gap-2 md:gap-3 p-2 rounded-lg w-full transition-all
                bg-emerald-500/10 border border-emerald-500/20
                text-emerald-400 hover:bg-emerald-500/20 hover:border-emerald-500/30
              "
            >
              <Database size={18} />
              <span className="text-xs md:text-sm font-medium">Save Permanently</span>
            </button>
          ) : (
            <button
              onClick={onAdminLogin}
              data-testid="admin-mode-btn"
              className="
                flex items-center gap-2 md:gap-3 p-2 rounded-lg w-full transition-all
                text-slate-400 hover:bg-orange-500/10 hover:text-orange-400
                border border-slate-700 hover:border-orange-500/30
              "
            >
              <Lock size={18} />
              <span className="text-xs md:text-sm font-medium">Admin Mode</span>
            </button>
          )}
        </div>
      </div>

      )}

      {/* Filters Section */}
      <div className="space-y-3 md:space-y-4">
        <div className="flex flex-col gap-1">
          <span className="text-[11px] font-semibold text-slate-400 uppercase px-2 tracking-wider">
            Filters
          </span>
          {Object.entries(views).map(([id, config]) => (
            <button
              key={id}
              aria-pressed={activeView === id}
              onClick={() => onViewChange(id)}
              className={`
                flex items-center gap-2 md:gap-3 min-h-11 px-2.5 rounded-lg w-full transition-colors text-left
                ${
                  activeView === id
                    ? "bg-blue-500/10 text-blue-400"
                    : "text-slate-400 hover:bg-slate-800/50"
                }
              `}
              title={config.description}
            >
              {getViewIcon(id)}
              <span className="text-sm font-medium truncate">{config.name}</span>
              {activeView === id && <span aria-hidden="true" className="ml-auto font-mono text-xs">{nodes.length}</span>}
            </button>
          ))}
        </div>

        {!editing && nodes.length > 0 && <Legend nodes={nodes} />}
        {!editing && !query && (
          <NodeExplorer nodes={nodes} query={query} selectedId={selectedId} onLocate={onSearch} />
        )}
        {editing && <>
        {/* Layout Actions */}
        <div className="pt-2 md:pt-4 flex flex-col gap-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase px-2 tracking-wider">
            Layout
          </span>
          <button
            onClick={onSave}
            className="
              flex items-center gap-2 md:gap-3 p-2 rounded-lg w-full transition-all
              text-slate-400 hover:bg-emerald-500/10 hover:text-emerald-400
            "
          >
            <Save size={18} />
            <span className="text-xs md:text-sm font-medium">Save Layout</span>
          </button>
          <button
            onClick={onReset}
            className="
              flex items-center gap-2 md:gap-3 p-2 rounded-lg w-full transition-all
              text-slate-400 hover:bg-orange-500/10 hover:text-orange-400
            "
          >
            <RotateCcw size={18} />
            <span className="text-xs md:text-sm font-medium">Reset All</span>
          </button>
        </div>

        {savedLayouts.length > 0 && (
          <div className="flex pt-4 flex-col gap-2">
            <div className="flex items-center justify-between px-2">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Saved Layouts
              </span>
              <span className="text-[10px] font-mono text-slate-500">
                {savedLayouts.length}/5
              </span>
            </div>
            <div className="space-y-1 max-h-48 overflow-y-auto">
              {savedLayouts.map((layout) => (
                <div
                  key={layout.id}
                  className="
                    flex items-center gap-2 p-2 rounded-lg 
                    bg-slate-800/30 border border-slate-700/50
                    hover:border-cyan-500/50 transition-all group
                  "
                >
                  <button
                    onClick={() => onLoadLayout(layout.id)}
                    className="flex-1 text-left min-w-0"
                    title={`Load ${layout.name}`}
                  >
                    <div className="text-xs text-slate-200 truncate font-medium">
                      {layout.name}
                    </div>
                    <div className="text-[10px] text-slate-500 font-mono">
                      {formatDate(layout.timestamp)}
                    </div>
                  </button>
                  <button
                    onClick={() => onDeleteLayout(layout.id)}
                    className="
                      grid size-11 place-items-center hover:bg-red-500/20 rounded
                      transition-all
                    "
                    aria-label={`Delete ${layout.name}`}
                    title="Delete layout"
                  >
                    <Trash2 size={14} className="text-red-400" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      <div className="space-y-2 border-t border-slate-800 pt-3">
        <span className="text-[10px] font-bold text-slate-400 uppercase px-2 tracking-wider">
          Layout mode
        </span>
        <div className="flex gap-1 p-1 bg-slate-800/50 rounded-lg">
          <button
            onClick={() => onLayoutModeChange("auto")}
            className={`
              flex-1 px-3 py-1.5 rounded text-xs font-medium transition-all
              ${
                layoutMode === "auto"
                  ? "bg-purple-500/20 text-purple-300"
                  : "text-slate-400 hover:text-slate-300"
              }
            `}
          >
            Auto
          </button>
          <button
            onClick={() => onLayoutModeChange("manual")}
            className={`
              flex-1 px-3 py-1.5 rounded text-xs font-medium transition-all
              ${
                layoutMode === "manual"
                  ? "bg-purple-500/20 text-purple-300"
                  : "text-slate-400 hover:text-slate-300"
              }
            `}
          >
            Manual
          </button>
        </div>
      </div>
        </>}
      </div>
      </div>

      <details className="border-t border-slate-800 p-3 text-slate-400">
        <summary className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-2 text-sm hover:bg-slate-900 hover:text-white">
          <SlidersHorizontal size={16} /> Background <ChevronUp size={15} className="ml-auto" />
        </summary>
        <div className="space-y-3">
          {/* Color Swatches */}
          <div className="px-2">
            <div className="text-[10px] text-slate-500 mb-1.5">Color</div>
            <div className="flex gap-2">
              <button
                aria-pressed={backgroundColor === "slate"}
                onClick={() => onBackgroundColorChange("slate")}
                className={`
                  w-10 h-10 rounded-lg transition-all
                  bg-slate-950
                  border-2 ${backgroundColor === "slate" ? "border-blue-500 shadow-lg shadow-blue-500/20" : "border-slate-700 hover:border-slate-600"}
                `}
                title="Slate (default)"
                aria-label="Slate background"
              />
              <button
                aria-pressed={backgroundColor === "black"}
                onClick={() => onBackgroundColorChange("black")}
                className={`
                  w-10 h-10 rounded-lg transition-all
                  bg-black
                  border-2 ${backgroundColor === "black" ? "border-blue-500 shadow-lg shadow-blue-500/20" : "border-slate-700 hover:border-slate-600"}
                `}
                title="Black"
                aria-label="Black background"
              />
              <button
                aria-pressed={backgroundColor === "white"}
                onClick={() => onBackgroundColorChange("white")}
                className={`
                  w-10 h-10 rounded-lg transition-all
                  bg-white
                  border-2 ${backgroundColor === "white" ? "border-blue-500 shadow-lg shadow-blue-500/20" : "border-slate-300 hover:border-slate-400"}
                `}
                title="White"
                aria-label="White background"
              />
              <button
                aria-pressed={backgroundColor === "gray"}
                onClick={() => onBackgroundColorChange("gray")}
                className={`
                  w-10 h-10 rounded-lg transition-all
                  bg-slate-500
                  border-2 ${backgroundColor === "gray" ? "border-blue-500 shadow-lg shadow-blue-500/20" : "border-slate-700 hover:border-slate-600"}
                `}
                title="Gray"
                aria-label="Gray background"
              />
            </div>
          </div>

          {/* Pattern Toggle */}
          <div className="px-2">
            <div className="text-[10px] text-slate-500 mb-1.5">Pattern</div>
            <div className="flex gap-1 p-1 bg-slate-800/50 rounded-lg">
              <button
                aria-pressed={backgroundPattern === "none"}
                onClick={() => onBackgroundPatternChange("none")}
                className={`
                  flex-1 px-2 py-1.5 rounded text-xs font-medium transition-all
                  flex items-center justify-center gap-1.5
                  ${
                    backgroundPattern === "none"
                      ? "bg-purple-500/20 text-purple-300"
                      : "text-slate-400 hover:text-slate-300"
                  }
                `}
                title="No pattern"
              >
                None
              </button>
              <button
                aria-pressed={backgroundPattern === "dots"}
                onClick={() => onBackgroundPatternChange("dots")}
                className={`
                  flex-1 px-2 py-1.5 rounded text-xs font-medium transition-all
                  flex items-center justify-center gap-1.5
                  ${
                    backgroundPattern === "dots"
                      ? "bg-purple-500/20 text-purple-300"
                      : "text-slate-400 hover:text-slate-300"
                  }
                `}
                title="Dot grid"
              >
                <Grid3x3 size={14} />
                Dots
              </button>
              <button
                aria-pressed={backgroundPattern === "lines"}
                onClick={() => onBackgroundPatternChange("lines")}
                className={`
                  flex-1 px-2 py-1.5 rounded text-xs font-medium transition-all
                  flex items-center justify-center gap-1.5
                  ${
                    backgroundPattern === "lines"
                      ? "bg-purple-500/20 text-purple-300"
                      : "text-slate-400 hover:text-slate-300"
                  }
                `}
                title="Line grid"
              >
                <Grid3x3 size={14} />
                Lines
              </button>
            </div>
          </div>
        </div>
      </details>

    </aside>
  );
}
