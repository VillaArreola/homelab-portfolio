"use client";

import { useState, useEffect, useCallback, useRef, useMemo } from "react";
import ReactFlow, {
  Background,
  MiniMap,
  applyNodeChanges,
  type NodeChange,
  useEdgesState,
  Node,
  Edge,
  useReactFlow,
  ReactFlowProvider,
  getNodesBounds,
  getViewportForBounds,
  addEdge,
  Connection,
  ConnectionMode,
  BackgroundVariant,
} from "reactflow";
import "reactflow/dist/style.css";
import "./canvas.css";
import { Menu, X, MessageCircleMore } from "lucide-react";

import InfraNode from "./InfraNode";
import NodePanel from "./NodePanel";
import WorkspacePanel from "../layout/WorkspacePanel";
import CanvasControls, { MIN_ZOOM } from "./CanvasControls";
import Toolbar, { nodeTemplates, type NodeTemplate } from "../layout/Toolbar";
import ChatWithInfra from "../chat/ChatWithInfra";
import GeneratorChat from "../chat/GeneratorChat";
import AdminLoginModal from "../modals/AdminLoginModal";
import NodeEditorModal from "../modals/NodeEditorModal";
import ConfirmDialog from "../modals/ConfirmDialog";
import MermaidImportModal from "../modals/MermaidImportModal";
import AdminDashboardModal from "../modals/AdminDashboardModal";
import ViewModeToggle, { MainView } from "../views/ViewModeToggle";
import HardwareTable from "../views/HardwareTable";
import ServicesTable from "../views/ServicesTable";
import infraData from "@/data/infrastructure.json";
import connectionsData from "@/data/connections.json";
import viewsData from "@/data/views.json";
import { buildInfraTree } from "@/lib/buildTree";
import { treeToReactFlow, spaceColumns, type LabNode } from "@/lib/treeToFlow";
import { toMermaidDiagram } from "@/lib/mermaidExport";
import { InfraItem, CrossConnection } from "@/lib/infraTypes";
import {
  saveLayout,
  loadLastLayout,
  clearAllLayouts,
  applyLayout,
  getSavedLayouts,
  loadLayout,
  deleteLayout,
  SavedLayout,
} from "@/lib/layoutStorage";
import { applyView, ViewConfig } from "@/lib/viewFilter";

export type BgColor = "slate" | "black" | "white" | "gray";
export type BgPattern = "none" | "dots" | "lines";

const nodeTypes = {
  infra: InfraNode,
};

function DiagramContent() {
  const reactFlowInstance = useReactFlow();
  const [selected, setSelected] = useState<InfraItem | null>(null);
  const [activeView, setActiveView] = useState<string>("full");
  const [editing, setEditing] = useState(false);
  const [pending, setPending] = useState<NodeTemplate | null>(null);
  const [canvasVersion, setCanvasVersion] = useState(0);
  const chatButton = useRef<HTMLButtonElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const preview = useRef<HTMLDivElement>(null);
  const [layoutMode, setLayoutMode] = useState<"auto" | "manual">("manual");
  const [saveMessage, setSaveMessage] = useState<string>("");
  const [savedLayouts, setSavedLayouts] = useState<SavedLayout[]>([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isChatVisible, setIsChatVisible] = useState(false);
  const [isCustomMode, setIsCustomMode] = useState(false);
  const [mainView, setMainView] = useState<MainView>("diagram");
  const [backgroundColor, setBackgroundColor] = useState<BgColor>("slate");
  const [backgroundPattern, setBackgroundPattern] = useState<BgPattern>("none");

  // Confirm Dialog states
  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
  }>({ isOpen: false, title: "", message: "", onConfirm: () => {} });

  // Node Editor states
  const [isAdmin, setIsAdmin] = useState(false);
  const [isAdminLoginOpen, setIsAdminLoginOpen] = useState(false);
  const [isMermaidImportOpen, setIsMermaidImportOpen] = useState(false);
  const [isAIGeneratorOpen, setIsAIGeneratorOpen] = useState(false);
  const [isNodeEditorOpen, setIsNodeEditorOpen] = useState(false);
  const [editorMode, setEditorMode] = useState<"add" | "edit">("add");
  const [nodeToEdit, setNodeToEdit] = useState<InfraItem | undefined>(undefined);
  const [currentTopology, setCurrentTopology] = useState<InfraItem[]>([...infraData]);
  const [currentConnections, setCurrentConnections] = useState<CrossConnection[]>([...connectionsData] as CrossConnection[]);
  const [isAdminDashboardOpen, setIsAdminDashboardOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const userEdgesRef = useRef<Edge[]>([]);

  useEffect(() => {
    if (!pending) return;
    const cancel = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPending(null);
    };
    window.addEventListener("keydown", cancel);
    return () => window.removeEventListener("keydown", cancel);
  }, [pending]);

  const changeMode = (enabled: boolean) => {
    setEditing(enabled);
    setPending(null);
    if (enabled) setMainView("diagram");
    else setIsAIGeneratorOpen(false);
  };

  const pickTemplate = (template: NodeTemplate | null) => {
    setPending(template);
    if (template) {
      setMainView("diagram");
      setIsSidebarOpen(false);
    }
  };

  useEffect(() => {
    try {
      setIsAdmin(localStorage.getItem("isAdmin") === "true");
      const color = localStorage.getItem("lab-background-color");
      const pattern = localStorage.getItem("lab-background-pattern");
      if (color) setBackgroundColor(color as BgColor);
      if (pattern) setBackgroundPattern(pattern as BgPattern);
    } catch {
      // The workspace is still usable with in-memory preferences.
    }
  }, []);

  const flowData = useMemo(
    () => treeToReactFlow(buildInfraTree(currentTopology), currentConnections),
    [currentTopology, currentConnections]
  );
  const [allNodes, setAllNodes] = useState<LabNode[]>(flowData.nodes);
  const [allEdges, setAllEdges, onEdgesChange] = useEdgesState(flowData.edges);

  // Filters change what is drawn, never the underlying positions.
  const { nodes, edges } = useMemo(() => applyView(
    allNodes, allEdges, (viewsData as Record<string, ViewConfig>)[activeView]
  ), [allNodes, allEdges, activeView]);

  const onNodesChange = useCallback((changes: NodeChange[]) => {
    const updates = editing ? changes : changes.filter(change => change.type === "dimensions");
    if (!updates.length) return;
    setAllNodes(previous => {
      const moved = new Set(updates.flatMap(change =>
        change.type === "position" && change.position ? [change.id] : []
      ));
      const updated = applyNodeChanges(updates, previous).map(node =>
        moved.has(node.id) ? { ...node, column: undefined } : node
      );
      return updates.some(change => change.type === "dimensions")
        ? spaceColumns(updated)
        : updated;
    });
  }, [editing]);

  useEffect(() => {
    setAllNodes(previous => {
      const byId = new Map(previous.map(node => [node.id, node]));
      return spaceColumns(flowData.nodes.map(node => {
        const existing = byId.get(node.id);
        if (!existing) return node;
        const { width, height, position, column, centerOnMeasure } = existing;
        return column === undefined
          ? { ...node, width, height, position, column, centerOnMeasure }
          : { ...node, width, height };
      }));
    });
    setAllEdges([...flowData.edges, ...userEdgesRef.current]);
  }, [flowData, setAllEdges]);

  useEffect(() => {
    setSavedLayouts(getSavedLayouts());
    const lastLayout = loadLastLayout();
    if (lastLayout) setAllNodes(previous => applyLayout(previous, lastLayout));
  }, []);


  // Manejar selección de nodo (abrir panel en móvil)
  const handleNodeClick = useCallback((_: React.MouseEvent, node: Node) => {
    const nodeData = currentTopology.find((item) => item.id === node.id);
    if (nodeData) {
      setSelected(nodeData);
    }
  }, [currentTopology]);

  const filteredTopology = useMemo(() => {
    if (activeView === "full") return currentTopology;
    const visibleIds = new Set(nodes.map((n) => n.id));
    return currentTopology.filter((item) => visibleIds.has(item.id));
  }, [activeView, nodes, currentTopology]);

  // Handle row click in table views
  const handleTableNodeSelect = useCallback((item: InfraItem) => {
    setSelected(item);
  }, []);

  const storageError = useCallback(() => {
    setSaveMessage("Browser storage unavailable. Changes were not saved.");
    setTimeout(() => setSaveMessage(""), 3500);
  }, []);

  const handleSave = useCallback(() => {
    // Check if non-admin has reached 5 layouts limit
    const layouts = getSavedLayouts();
    if (!isAdmin && layouts.length >= 5) {
      setSaveMessage("⚠ Non-admin users can save up to 5 layouts");
      setTimeout(() => setSaveMessage(""), 3000);
      return;
    }
    
    try {
      const newLayout = saveLayout(nodes);
      setSavedLayouts(getSavedLayouts());
      setSaveMessage(`✓ ${newLayout.name} saved`);
      setTimeout(() => setSaveMessage(""), 2000);
    } catch {
      storageError();
    }
  }, [nodes, isAdmin, storageError]);

  // Cargar un layout específico
  const handleLoadLayout = useCallback(
    (layoutId: string) => {
      const layoutData = loadLayout(layoutId);
      if (layoutData) {
        const nodesWithLayout = applyLayout(allNodes, layoutData);
        setAllNodes(nodesWithLayout);
        setLayoutMode("manual");
        setSaveMessage("✓ Layout loaded");
        setTimeout(() => setSaveMessage(""), 2000);
      }
    },
    [allNodes]
  );

  // Eliminar un layout
  const handleDeleteLayout = useCallback((layoutId: string) => {
    try { deleteLayout(layoutId); } catch { return storageError(); }
    const layouts = getSavedLayouts();
    setSavedLayouts(layouts);
    setSaveMessage("✓ Layout deleted");
    setTimeout(() => setSaveMessage(""), 2000);
  }, [storageError]);

  // Reset a layout automático
  const resetAll = useCallback(() => {
    setConfirmDialog(previous => ({ ...previous, isOpen: false }));
    setIsSidebarOpen(false);
    try { clearAllLayouts(); } catch { return storageError(); }
    setPending(null);
    setSelected(null);
    setCanvasVersion(version => version + 1);
    userEdgesRef.current = [];
    setSavedLayouts([]);
    // Resetear topología a la original
    setCurrentTopology([...infraData]);
    setCurrentConnections([...connectionsData] as CrossConnection[]);
    const tree = buildInfraTree(infraData);
    const flowData = treeToReactFlow(tree, connectionsData as CrossConnection[]);
    setAllNodes(flowData.nodes);
    setAllEdges(flowData.edges);
    setActiveView("full");
    setLayoutMode("auto");
    setIsCustomMode(false); // Salir del modo custom
    setSaveMessage("✓ All layouts cleared");
    setTimeout(() => setSaveMessage(""), 2000);
  }, [setAllEdges, storageError]);

  function handleReset() {
    setConfirmDialog({
      isOpen: true,
      title: "Reset all layouts?",
      message: "This deletes every saved layout in this browser and replaces your current diagram with the original lab.",
      onConfirm: resetAll,
    });
  }

  // New Canvas - Crear canvas vacío para que visitantes experimenten
  const handleNewCanvas = useCallback(() => {
    setPending(null);
    setConfirmDialog({
      isOpen: true,
      title: "Start New Canvas?",
      message: "This will clear the current diagram and let you create your own. You can restore the original anytime.",
      onConfirm: () => {
        setIsSidebarOpen(false);
        userEdgesRef.current = [];
        setIsCustomMode(true);
        setSelected(null);
        setMainView("diagram");
        setLayoutMode("manual");
        setCurrentConnections([]);
        reactFlowInstance.setViewport({ x: 0, y: 0, zoom: 1 });
        setCurrentTopology([]);
        setAllNodes([]);
        setAllEdges([]);
        setActiveView("full");
        setSaveMessage("");
        setConfirmDialog({ isOpen: false, title: "", message: "", onConfirm: () => {} });
      },
    });
  }, [reactFlowInstance, setAllEdges]);

  // Reset Diagram - Volver al diagrama original desde custom mode
  const handleResetDiagram = useCallback(() => {
    setConfirmDialog({
      isOpen: true,
      title: "Restore Original Diagram?",
      message: "This will discard your custom changes and restore the original lab structure.",
      onConfirm: () => {
        setIsSidebarOpen(false);
        userEdgesRef.current = [];
        setPending(null);
        setSelected(null);
        setCanvasVersion(version => version + 1);
        setIsCustomMode(false);
        setCurrentTopology([...infraData]);
        setCurrentConnections([...connectionsData] as CrossConnection[]);
        const tree = buildInfraTree(infraData);
        const flowData = treeToReactFlow(tree, connectionsData as CrossConnection[]);
        setAllNodes(flowData.nodes);
        setAllEdges(flowData.edges);
        setActiveView("full");
        setSaveMessage("✓ Original diagram restored");
        setTimeout(() => setSaveMessage(""), 2000);
        setConfirmDialog({ isOpen: false, title: "", message: "", onConfirm: () => {} });
      },
    });
  }, [setAllEdges]);

  // Cambiar vista
  const handleViewChange = useCallback(
    (viewId: string) => {
      setPending(null);
      setSelected(null);
      setActiveView(viewId);
      setIsSidebarOpen(false);
    },
    []
  );

  // Reflow the current diagram without replacing it with the original lab.
  const handleLayoutModeChange = (mode: "auto" | "manual") => {
    setLayoutMode(mode);
    if (mode === "auto") {
      const sizes = new Map(allNodes.map(node => [node.id, node]));
      setAllNodes(spaceColumns(flowData.nodes.map(node => ({
        ...node, width: sizes.get(node.id)?.width, height: sizes.get(node.id)?.height,
      }))));
      setCanvasVersion(version => version + 1);
    }
  };

  // Búsqueda de nodos
  const handleSearch = useCallback((query: string) => {
    const lowerQuery = query.toLowerCase();
    const foundNode = nodes.find(node => node.id === query) ?? nodes.find(node =>
      node.data.label?.toLowerCase().includes(lowerQuery) ||
      node.id.toLowerCase().includes(lowerQuery)
    );

    if (foundNode) {
      setPending(null);
      setMainView("diagram");
      setIsSidebarOpen(false);
      // Wait for the details panel to claim its share of the canvas before centering.
      requestAnimationFrame(() => {
        const canvas = canvasRef.current;
        if (!canvas?.clientWidth) return;
        const cardWidth = foundNode.width ?? 200;
        const zoom = Math.max(MIN_ZOOM, Math.min(1.5, (canvas.clientWidth - 40) / cardWidth));
        reactFlowInstance.setViewport({
          x: canvas.clientWidth / 2 - (foundNode.position.x + cardWidth / 2) * zoom,
          y: canvas.clientHeight / 2 - (foundNode.position.y + (foundNode.height ?? 100) / 2) * zoom,
          zoom,
        }, { duration: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 350 });
      });

      // Seleccionar el nodo en el panel
      const nodeData = currentTopology.find((item) => item.id === foundNode.id);
      if (nodeData) {
        setSelected(nodeData);
      }
    }
  }, [nodes, reactFlowInstance, currentTopology]);

  // Background controls
  const handleBackgroundColorChange = useCallback((color: BgColor) => {
    setBackgroundColor(color);
    try { localStorage.setItem("lab-background-color", color); } catch { storageError(); }
  }, [storageError]);

  const handleBackgroundPatternChange = useCallback((pattern: BgPattern) => {
    setBackgroundPattern(pattern);
    try { localStorage.setItem("lab-background-pattern", pattern); } catch { storageError(); }
  }, [storageError]);

  // ===== NODE EDITOR FUNCTIONS =====
  
  // Admin login
  const handleAdminLogin = useCallback(() => {
    setIsAdminLoginOpen(true);
  }, []);

  const handleAdminLoginSuccess = useCallback(() => {
    setIsAdmin(true);
    setIsAdminLoginOpen(false);
    setSaveMessage("✓ Admin mode activated");
    setTimeout(() => setSaveMessage(""), 2000);
  }, []);

  // Add node
  const handleAddNode = useCallback(() => {
    setPending(null);
    setEditorMode("add");
    setNodeToEdit(undefined);
    setIsNodeEditorOpen(true);
  }, []);

  // Interactive connection handler
  const onConnect = useCallback((params: Connection) => {
    const newEdge: Edge = {
      ...params,
      source: params.source ?? "",
      target: params.target ?? "",
      id: `user-${params.source}-${params.target}-${Date.now()}`,
      style: { stroke: "#a855f7", strokeWidth: 2 },
      animated: false,
    };
    userEdgesRef.current = [...userEdgesRef.current, newEdge];
    setAllEdges((prev) => addEdge(newEdge, prev));
  }, [setAllEdges]);

  // Both input paths use client coordinates. React Flow accounts for the sidebar, pan and zoom.
  const placeNode = (template: NodeTemplate, point: { clientX: number; clientY: number }) => {
    if (!editing || mainView !== "diagram") return;
    const position = reactFlowInstance.screenToFlowPosition({ x: point.clientX, y: point.clientY });
    const names = new Set(currentTopology.map(item => item.name));
    let number = 1;
    while (names.has(template.name + " " + number)) number++;
    const item: InfraItem = {
      id: template.id + "-" + Date.now(),
      name: template.name + " " + number,
      type: template.type,
      iconColor: template.color,
    };
    const node = treeToReactFlow(buildInfraTree([item]), []).nodes[0];
    setPending(null);
    setLayoutMode("manual");
    setActiveView("full");
    setAllNodes(previous => [
      ...previous,
      { ...node, column: undefined, position, centerOnMeasure: true },
    ]);
    setCurrentTopology(previous => [...previous, item]);
  };

  const onDrop = (event: React.DragEvent) => {
    event.preventDefault();
    const id = event.dataTransfer.getData("application/reactflow");
    const template = nodeTemplates.find(candidate => candidate.id === id);
    if (template) placeNode(template, event);
  };

  const onDragOver = (event: React.DragEvent) => {
    if (!event.dataTransfer.types.includes("application/reactflow")) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = "copy";
  };

  // Edit node (from panel)
  const handleEditNode = useCallback((node: InfraItem) => {
    setEditorMode("edit");
    setNodeToEdit(node);
    setIsNodeEditorOpen(true);
  }, []);

  // Save node (add or edit)
  const handleSaveNode = useCallback((node: InfraItem) => {
    setCurrentTopology(prev => {
      if (editorMode === "add") {
        // Add new node
        return [...prev, node];
      } else {
        // Edit existing node
        return prev.map(n => n.id === node.id ? node : n);
      }
    });
    if (editorMode === "edit") setSelected(node);
    setSaveMessage(`✓ Node ${editorMode === "add" ? "added" : "updated"}`);
    setTimeout(() => setSaveMessage(""), 2000);
  }, [editorMode]);

  // Delete node
  const handleDeleteNode = useCallback((nodeId: string) => {
    if (!confirm("Are you sure you want to delete this node?")) return;
    
    setCurrentTopology(prev => prev.filter(n => n.id !== nodeId));
    setSelected(null);
    setSaveMessage("✓ Node deleted");
    setTimeout(() => setSaveMessage(""), 2000);
  }, []);

  // Export topology as JSON
  const handleExportTopology = useCallback(() => {
    const dataStr = JSON.stringify(currentTopology, null, 2);
    const dataBlob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `infrastructure-${Date.now()}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setSaveMessage("✓ Topology exported");
    setTimeout(() => setSaveMessage(""), 2000);
  }, [currentTopology]);

  // Copy JSON to clipboard
  const handleCopyJSON = useCallback(() => {
    const dataStr = JSON.stringify(currentTopology, null, 2);
    navigator.clipboard.writeText(dataStr).then(() => {
      setSaveMessage("✓ JSON copied to clipboard");
      setTimeout(() => setSaveMessage(""), 2000);
    }).catch(() => {
      alert("Failed to copy to clipboard");
    });
  }, [currentTopology]);

  // Copy Mermaid to clipboard
  const handleCopyMermaid = useCallback(() => {
    const mermaidCode = toMermaidDiagram(currentTopology);
    navigator.clipboard.writeText(mermaidCode).then(() => {
      setSaveMessage("✓ Mermaid copied to clipboard");
      setTimeout(() => setSaveMessage(""), 2000);
    }).catch(() => {
      alert("Failed to copy to clipboard");
    });
  }, [currentTopology]);

  // Export as PNG image
  const handleExportPNG = useCallback(() => {
    const nodesBounds = getNodesBounds(nodes);
    const viewport = getViewportForBounds(
      nodesBounds,
      nodesBounds.width,
      nodesBounds.height,
      0.5,
      2,
      0.2
    );

    // Get the React Flow element
    const rfElement = document.querySelector('.react-flow') as HTMLElement;
    if (!rfElement) return;

    // Create canvas
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const scale = 2; // Higher quality
    canvas.width = (nodesBounds.width + 200) * scale;
    canvas.height = (nodesBounds.height + 200) * scale;

    ctx.scale(scale, scale);
    ctx.fillStyle = '#020617'; // slate-950 background
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Use html2canvas alternative: take screenshot via foreignObject
    import('html-to-image').then(({ toPng }) => {
      toPng(rfElement, {
        backgroundColor: '#020617',
        width: nodesBounds.width + 200,
        height: nodesBounds.height + 200,
        style: {
          transform: `translate(${-nodesBounds.x + 100}px, ${-nodesBounds.y + 100}px) scale(${viewport.zoom})`,
        },
      })
        .then((dataUrl) => {
          const link = document.createElement('a');
          link.download = `infrastructure-diagram-${Date.now()}.png`;
          link.href = dataUrl;
          link.click();
          setSaveMessage("✓ PNG exported");
          setTimeout(() => setSaveMessage(""), 2000);
        })
        .catch((error) => {
          console.error('Export PNG error:', error);
          setSaveMessage("❌ PNG export failed");
          setTimeout(() => setSaveMessage(""), 2000);
        });
    });
  }, [nodes]);

  // Export as Mermaid diagram
  const handleExportMermaid = useCallback(() => {
    const mermaidCode = toMermaidDiagram(currentTopology);
    const dataBlob = new Blob([mermaidCode], { type: "text/plain" });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `infrastructure-diagram-${Date.now()}.mmd`;
    link.click();
    URL.revokeObjectURL(url);
    setSaveMessage("✓ Mermaid exported");
    setTimeout(() => setSaveMessage(""), 2000);
  }, [currentTopology]);

  // Import topology from JSON
  const handleImportTopology = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  // Paste JSON from clipboard
  const handlePasteJSON = useCallback(async () => {
    try {
      const text = await navigator.clipboard.readText();
      const json = JSON.parse(text);
      if (Array.isArray(json)) {
        setSelected(null);
        setCurrentTopology(json);
        setSaveMessage("✓ Topology pasted from clipboard");
        setTimeout(() => setSaveMessage(""), 2000);
      } else {
        alert("Invalid JSON format: must be an array");
      }
    } catch {
      alert("Error reading from clipboard or parsing JSON");
    }
  }, []);

  const handleImportMermaid = useCallback((items: InfraItem[]) => {
    userEdgesRef.current = [];
    setIsCustomMode(true);
    setSelected(null);
    setCurrentTopology(items);
    setActiveView("full");
    setSaveMessage(`✓ ${items.length} nodos importados desde Mermaid`);
    setTimeout(() => setSaveMessage(""), 3000);
  }, []);

  // Import generated topology from AI
  const handleImportGenerated = useCallback((items: InfraItem[]) => {
    setSelected(null);
    setCurrentTopology(items); // REPLACEMENT not additive
    setActiveView("full");
    setIsCustomMode(true);
    setSaveMessage(`✓ ${items.length} nodos aplicados al diagrama`);
    setTimeout(() => setSaveMessage(""), 3000);
  }, []);

  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        if (Array.isArray(json)) {
          setSelected(null);
          setCurrentTopology(json);
          setSaveMessage("✓ Topology imported");
          setTimeout(() => setSaveMessage(""), 2000);
        } else {
          alert("Invalid JSON format: must be an array");
        }
      } catch {
        alert("Error parsing JSON file");
      }
    };
    reader.readAsText(file);
    
    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }, []);

  // Save permanently (admin only)
  const handleSavePermanently = useCallback(async () => {
    if (!isAdmin) {
      alert("Admin privileges required");
      return;
    }

    const password = process.env.NEXT_PUBLIC_ADMIN_PASSWORD;
    
    try {
      // Convert user-drawn edges to CrossConnections
      const userConnections: CrossConnection[] = userEdgesRef.current
        .filter(edge => edge.id.startsWith('user-'))
        .map(edge => ({
          from: edge.source,
          to: edge.target,
          type: 'custom' as const,
          label: 'Manual Connection',
          description: 'Connection created manually in diagram',
        }));

      // Merge with existing connections (avoid duplicates)
      const mergedConnections = [...currentConnections];
      userConnections.forEach(userConn => {
        const isDuplicate = mergedConnections.some(
          conn => conn.from === userConn.from && conn.to === userConn.to
        );
        if (!isDuplicate) {
          mergedConnections.push(userConn);
        }
      });

      // Save topology
      const topologyResponse = await fetch("/api/save-infrastructure", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          topology: currentTopology,
          password: password,
        }),
      });

      const topologyData = await topologyResponse.json();

      if (!topologyResponse.ok) {
        alert(`Error: ${topologyData.error}`);
        return;
      }

      // Save connections (including converted user edges)
      const connectionsResponse = await fetch("/api/save-connections", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          connections: mergedConnections,
          password: password,
        }),
      });

      const connectionsData = await connectionsResponse.json();

      if (connectionsResponse.ok) {
        // Update state with merged connections and clear user edges
        setCurrentConnections(mergedConnections);
        userEdgesRef.current = [];
        
        setSaveMessage(
          `✓ Saved ${topologyData.nodesCount} nodes and ${connectionsData.connectionsCount} connections permanently`
        );
        setTimeout(() => setSaveMessage(""), 4000);
      } else {
        alert(`Warning: Topology saved but connections failed: ${connectionsData.error}`);
      }
    } catch (error) {
      alert("Failed to save");
      console.error(error);
    }
  }, [isAdmin, currentTopology, currentConnections]);

  // Save connections permanently (admin only)
  const handleSaveConnections = useCallback(async (connections: CrossConnection[]) => {
    if (!isAdmin) {
      throw new Error("Admin privileges required");
    }

    const password = process.env.NEXT_PUBLIC_ADMIN_PASSWORD;
    
    const response = await fetch("/api/save-connections", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        connections: connections,
        password: password,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Failed to save connections");
    }

    return data;
  }, [isAdmin]);

  const modalOpen = isAdminLoginOpen || isNodeEditorOpen || isMermaidImportOpen ||
    isAdminDashboardOpen || confirmDialog.isOpen;

  return (
    <div className="lab-workspace h-full flex bg-slate-950">
      <WorkspacePanel side="tools" label="Lab workspace" open={isSidebarOpen && !modalOpen} onClose={() => setIsSidebarOpen(false)}>
        {isSidebarOpen && saveMessage && (
          <div role="status" className="absolute inset-x-2 bottom-2 z-20 rounded-lg bg-slate-800 p-3 text-sm shadow-lg lg:hidden">{saveMessage}</div>
        )}
        <Toolbar
          editing={editing}
          onEditingChange={changeMode}
          nodes={nodes}
          selectedId={selected?.id}
          pendingId={pending?.id}
          onPick={pickTemplate}
          activeView={activeView}
          onViewChange={handleViewChange}
          onSave={handleSave}
          onReset={handleReset}
          layoutMode={layoutMode}
          onLayoutModeChange={handleLayoutModeChange}
          savedLayouts={savedLayouts}
          onLoadLayout={handleLoadLayout}
          onDeleteLayout={handleDeleteLayout}
          onSearch={handleSearch}
          isAdmin={isAdmin}
          onAdminLogin={handleAdminLogin}
          onNewCanvas={handleNewCanvas}
          onResetDiagram={handleResetDiagram}
          isCustomMode={isCustomMode}
          onAddNode={handleAddNode}
          onExportTopology={handleExportTopology}
          onCopyJSON={handleCopyJSON}
          onCopyMermaid={handleCopyMermaid}
          onExportPNG={handleExportPNG}
          onExportMermaid={handleExportMermaid}
          onImportTopology={handleImportTopology}
          onPasteJSON={handlePasteJSON}
          onImportMermaid={() => setIsMermaidImportOpen(true)}
          onGenerateWithAI={() => { setIsSidebarOpen(false); setIsChatVisible(false); setIsAIGeneratorOpen(prev => !prev); }}
          onSavePermanently={handleSavePermanently}
          onAdminDashboard={() => setIsAdminDashboardOpen(true)}
          backgroundColor={backgroundColor}
          onBackgroundColorChange={handleBackgroundColorChange}
          backgroundPattern={backgroundPattern}
          onBackgroundPatternChange={handleBackgroundPatternChange}
        />
      </WorkspacePanel>

      <div className="@container relative flex min-w-0 flex-1 flex-col overflow-hidden">
        <div className="flex shrink-0 items-center justify-between gap-1 border-b border-slate-800 bg-slate-950 px-2 py-1 @min-[32rem]:px-4">
          <button
            onClick={() => setIsSidebarOpen(true)}
            aria-expanded={isSidebarOpen}
            aria-controls="tools"
            className="grid size-11 place-items-center rounded-lg text-slate-300 hover:bg-slate-800 lg:hidden"
            aria-label="Open workspace"
          >
            <Menu size={20} />
          </button>
          <span className="hidden items-center gap-2 text-sm font-medium text-slate-300 lg:@min-[46rem]:flex">
            {viewsData[activeView as keyof typeof viewsData].name}
            <span className="font-mono text-xs text-blue-300">{nodes.length} nodes</span>
          </span>
          <ViewModeToggle value={mainView} onChange={view => { setPending(null); setMainView(view); setIsChatVisible(false); }} />
          <button
            ref={chatButton}
            type="button"
            className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl border border-blue-400/50 bg-gradient-to-r from-blue-500/20 to-cyan-400/10 px-2.5 text-sm font-semibold text-blue-100 transition-colors hover:border-cyan-300 hover:text-white aria-expanded:border-slate-600 aria-expanded:bg-none aria-expanded:bg-slate-800 @min-[26rem]:gap-2 @min-[26rem]:px-3"
            aria-controls="lab-chat"
            aria-label={isAIGeneratorOpen ? "Close generator" : isChatVisible ? "Close chat" : "Ask AI about the lab"}
            aria-expanded={isChatVisible || isAIGeneratorOpen}
            onClick={() => {
              setIsChatVisible(!isChatVisible && !isAIGeneratorOpen);
              setIsAIGeneratorOpen(false);
            }}
          >
            {isChatVisible || isAIGeneratorOpen ? (
              <>
                <X size={18} aria-hidden />
                <span>Close</span>
              </>
            ) : (
              <>
                <MessageCircleMore size={19} className="text-cyan-300" aria-hidden />
                <span>Ask AI<span className="hidden @min-[52rem]:inline"> about the lab</span></span>
              </>
            )}
          </button>
        </div>
        <div className={`relative min-h-0 flex-1 overflow-hidden ${
          backgroundColor === 'slate' ? 'bg-slate-950' :
          backgroundColor === 'black' ? 'bg-black' :
          backgroundColor === 'white' ? 'bg-white' : 'bg-slate-500'
        }`}>
          {/* React Flow canvas - kept mounted to preserve positions, hidden when inactive */}
          <div
            className={`lab-canvas absolute inset-0 ${mainView !== "diagram" ? "hidden" : ""}`}
            ref={canvasRef}
            onKeyDownCapture={event => {
              if (editing || (event.key !== "Enter" && event.key !== " ")) return;
              const target = event.target;
              if (!(target instanceof HTMLElement) || !target.matches(".react-flow__node")) return;
              const item = currentTopology.find(node => node.id === target.dataset.id);
              if (item) {
                event.preventDefault();
                event.stopPropagation();
                setSelected(item);
              }
            }}
            data-mode={editing ? "edit" : "explore"}
            data-placing={pending ? "true" : undefined}
            onPointerMove={event => {
              const el = preview.current;
              if (!el || event.pointerType === "touch") return;
              const box = event.currentTarget.getBoundingClientRect();
              el.style.transform = `translate(${event.clientX - box.left + 14}px, ${event.clientY - box.top + 14}px)`;
            }}
            onPointerLeave={() => { if (preview.current) preview.current.style.transform = "translate(-200%, -200%)"; }}
          >
            <ReactFlow
              nodes={nodes}
              edges={edges}
              nodeTypes={nodeTypes}
              onNodesChange={onNodesChange}
              onEdgesChange={editing ? onEdgesChange : undefined}
              edgesFocusable={editing}
              nodesDraggable={editing && !pending && layoutMode === "manual"}
              nodesConnectable={editing && !pending}
              edgesUpdatable={editing && !pending}
              elementsSelectable={editing && !pending}
              onPaneClick={pending ? event => placeNode(pending, event) : undefined}
              onNodeClick={pending ? undefined : handleNodeClick}
              onDrop={editing ? onDrop : undefined}
              onDragOver={editing ? onDragOver : undefined}
              onConnect={editing && !pending ? onConnect : undefined}
              connectionMode={ConnectionMode.Loose}
              deleteKeyCode={editing && !pending ? "Delete" : null}
              minZoom={MIN_ZOOM}
            >
              <MiniMap
                nodeStrokeWidth={2}
                zoomable
                pannable
                maskColor={backgroundColor === 'white' ? 'rgba(241, 245, 249, 0.4)' : 'rgba(15, 23, 42, 0.4)'}
                style={{
                  borderRadius: '1rem',
                }}
                className="hidden md:block"
              />
              <Background
                variant={backgroundPattern === "none" ? undefined : (backgroundPattern as BackgroundVariant)}
                gap={24}
                size={backgroundPattern === "none" ? 0 : 1}
                color={backgroundPattern === "none" ? "transparent" : (backgroundColor === 'white' ? '#cbd5e1' : '#1e293b')}
              />
            </ReactFlow>

            {pending && (
              <>
                <div ref={preview} className="pointer-events-none absolute top-0 left-0 z-30 flex items-center gap-2 rounded-lg border border-blue-400 bg-slate-900 px-3 py-2 text-sm text-slate-100 shadow-xl" style={{ transform: "translate(-200%, -200%)" }} aria-hidden="true">
                  <span style={{ color: pending.color }}>{pending.icon}</span>{pending.name}
                </div>
                <div role="status" className="absolute top-20 left-1/2 -translate-x-1/2 z-30 flex items-center gap-3 whitespace-nowrap rounded-xl bg-slate-900 border border-blue-400/50 pl-3 pr-1 text-sm text-blue-200">
                  Place {pending.name} on the map
                  <button aria-label="Cancel placement" title="Cancel (Esc)" className="p-3 hover:text-white" onClick={() => setPending(null)}><X size={16} /></button>
                </div>
              </>
            )}
            {!pending && nodes.length === 0 && (
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-2 text-center text-slate-400">
                <p className="text-lg font-semibold text-slate-200">{activeView === "full" ? "Empty canvas" : "No nodes in this filter"}</p>
                {editing && <p className="text-sm">Choose a device from the node palette.</p>}
              </div>
            )}
            <CanvasControls key={canvasVersion} filter={activeView} nodes={nodes} active={mainView === "diagram"} />
          </div>

          {/* Hardware Table */}
          {mainView === "hardware" && (
            <div className="absolute inset-0 overflow-auto bg-slate-950">
              <HardwareTable topology={filteredTopology} onSelectNode={handleTableNodeSelect} />
            </div>
          )}

          {/* Services Table */}
          {mainView === "services" && (
            <div className="absolute inset-0 overflow-auto bg-slate-950">
              <ServicesTable topology={filteredTopology} onSelectNode={handleTableNodeSelect} />
            </div>
          )}

          <div id="lab-chat" hidden={!isChatVisible && !isAIGeneratorOpen}
              className="absolute right-2 top-1 z-30 max-h-[calc(100%-0.5rem)] overflow-auto rounded-2xl"
              onKeyDown={event => {
                if (event.key === "Escape") {
                  chatButton.current?.focus();
                  setIsChatVisible(false);
                  setIsAIGeneratorOpen(false);
                }
              }}
            >
              <div hidden={isAIGeneratorOpen}><ChatWithInfra open={isChatVisible && !isAIGeneratorOpen} infrastructureData={currentTopology} /></div>
              {isAIGeneratorOpen && (
                <GeneratorChat
                  currentTopology={currentTopology}
                  onClose={() => setIsAIGeneratorOpen(false)}
                  onApplyTopology={handleImportGenerated}
                />
              )}
          </div>

          {/* Save Message Notification */}
          {saveMessage && (
            <div role="status" className="pointer-events-none absolute top-4 left-1/2 transform -translate-x-1/2 z-20 px-4 py-2 bg-slate-800 text-slate-100 rounded-lg shadow-lg animate-fade-in font-medium text-sm">
              {saveMessage}
            </div>
          )}
        </div>
      </div>

      {selected && (
        <WorkspacePanel side="details" label={selected.name} open={!modalOpen} onClose={() => setSelected(null)}>
          <NodePanel
            key={selected.id}
            node={selected}
            onClose={() => setSelected(null)}
            onEdit={editing ? handleEditNode : undefined}
            onDelete={editing ? handleDeleteNode : undefined}
          />
        </WorkspacePanel>
      )}

      {/* Hidden file input for import */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".json"
        onChange={handleFileChange}
        className="hidden"
      />

      {/* Admin Login Modal */}
      <AdminLoginModal
        isOpen={isAdminLoginOpen}
        onClose={() => setIsAdminLoginOpen(false)}
        onSuccess={handleAdminLoginSuccess}
      />

      {/* Node Editor Modal */}
      <NodeEditorModal
        isOpen={isNodeEditorOpen}
        mode={editorMode}
        node={nodeToEdit}
        allNodes={currentTopology}
        onClose={() => setIsNodeEditorOpen(false)}
        onSave={handleSaveNode}
      />

      {/* Confirm Dialog */}
      <ConfirmDialog
        isOpen={confirmDialog.isOpen}
        title={confirmDialog.title}
        message={confirmDialog.message}
        confirmText="Continue"
        cancelText="Cancel"
        variant="warning"
        onConfirm={confirmDialog.onConfirm}
        onCancel={() => setConfirmDialog({ isOpen: false, title: "", message: "", onConfirm: () => {} })}
      />

      {/* Admin Dashboard Modal */}
      <AdminDashboardModal
        isOpen={isAdminDashboardOpen}
        onClose={() => setIsAdminDashboardOpen(false)}
        currentTopology={currentTopology}
        currentConnections={currentConnections}
        onConnectionsChange={setCurrentConnections}
        onSaveConnections={handleSaveConnections}
      />

      {/* Mermaid Import Modal */}
      <MermaidImportModal
        isOpen={isMermaidImportOpen}
        onClose={() => setIsMermaidImportOpen(false)}
        onImport={handleImportMermaid}
      />
    </div>
  );
}

export default function LabDiagram() {
  return (
    <ReactFlowProvider>
      <DiagramContent />
    </ReactFlowProvider>
  );
}
