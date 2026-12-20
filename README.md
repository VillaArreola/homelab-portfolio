# 🏗️ Homelab Infrastructure Portfolio

Interactive visualization and documentation of homelab network topology with AI-powered chat assistant.
[lab.villaarreola.com](https://lab.villaarreola.com)

![Next.js](https://img.shields.io/badge/Next.js-16.1-black?logo=next.js)
![React](https://img.shields.io/badge/React-19.2-blue?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?logo=typescript)
![License](https://img.shields.io/badge/license-MIT-green)


![Homelab Topology Diagram](./public/diagram.png)

## ✨ Features

- 🎨 **Interactive Diagram**: React Flow-based topology visualization with drag, zoom, and pan
- 💬 **AI Chat Assistant**: Context-aware LLM integration with infrastructure knowledge
- 📝 **Rich Documentation**: Markdown-formatted docs with syntax highlighting for each node
- ✏️ **Edit mode**: Place nodes, draw connections and edit a local diagram. Permanent saves require admin mode.
- 🎭 **Multiple Views**: Filter by layer (physical/virtual/cloud) or infrastructure type
- 🔒 **Security Guardrails**: Anti-jailbreak protection to keep chat focused on infrastructure
- ⚡ **Token Optimization**: Smart context selection reduces LLM API costs by 90%
- 📱 **Responsive Design**: Works on desktop, tablet, and mobile devices
- 🎨 **Dark Mode**: Beautiful gradient UI with glassmorphism effects

## 🚀 Quick Start

### Prerequisites

- Node.js 20+ and npm
- LiteLLM server (or OpenRouter/OpenAI API key)

### Installation

```bash
# Clone repository
git clone https://github.com/VillaArreola/homelab-portfolio.git
cd homelab-portfolio

# Install dependencies
npm install

# Configure environment
cp .env.example .env.local
# Edit .env.local with your LLM credentials

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the app.

## ⚙️ Configuration

### Environment Variables

Create `.env.local` with these variables:

```bash
# LLM Configuration (required for chat feature)
LLM_API_URL=https://your-litellm-server.com/v1/chat/completions
LLM_API_KEY=your-api-key
LLM_MODEL=qwen3-vl:Cloud
LLM_TEMPERATURE=0.7
LLM_MAX_TOKENS=500

# Admin Configuration (required for node editor)
NEXT_PUBLIC_ADMIN_PASSWORD=your-secure-password
```

For detailed LLM setup instructions, see [LLM_CONFIG.md](LLM_CONFIG.md).

### Supported LLM Providers

- **LiteLLM** (recommended) - Universal proxy for multiple providers
- **OpenRouter** - Easy setup with many models
- **OpenAI** - Direct API integration
- **Local Models** - Via LiteLLM with Ollama/LM Studio

```bash
# Build for production
npm run build

# Start production server
npm start
```

## 🎯 Usage

### Viewing Infrastructure

**Explore** is the default. Browse the topology tree or search within the current filter to locate a node and open its details. Editing controls are hidden, and the diagram ignores moves, connections and deletion while you explore.

Switch between **Diagram**, **Hardware** and **Services** at the top of the workspace. Use the sidebar to search for a node or choose Full Lab, CEH Lab, Cloud Services or Proxmox Lab. Selecting a node opens Overview, Docs and Config.

### Navigating the diagram

- **Center** moves the filtered diagram back to the middle at the current zoom.
- **Fit View** adjusts the zoom to show all nodes in the current filter. On phones, use this overview to get your bearings, then pinch or press **+** to inspect a branch.
- **Return to map** appears when every node is off screen. Changing filters also fits the result if none of its nodes are visible.
- Drag the background to pan. Use the wheel, pinch gesture, **−** or **+** to zoom. The percentage shows the current scale. Larger canvases also have a draggable minimap.

The automatic layout uses measured card widths. Camera controls leave manual positions and saved layouts intact. **Reset All** clears saved layouts and restores the original topology.

The header's “System Online” label is static. Node indicators reflect the values supplied in `src/data/status.json`. They do not verify the current health of the physical lab.

### AI Chat Assistant

- **Open**: Click the chat icon (bottom-left) to open the assistant
- **Ask**: Questions about your infrastructure (IPs, VLANs, services, etc.)
- **Examples**:
  - "¿Qué VLANs están configuradas?"
  - "Lista todos los servicios activos"
  - "¿Cuál es la IP de Proxmox?"
  - "Muéstrame la topología completa"

The chat uses optimized context to minimize token usage while maintaining accuracy.

### Editing the diagram

1. Select **Edit mode** in the sidebar. Continue with the current diagram or choose **New Canvas** and confirm to start with an empty workspace.
2. Open **Node palette**. Drag a template onto the diagram, or select it and click or tap the desired position. Press Escape or use the close button to cancel. The card is centered on that point at the current pan and zoom. A new root switches the filter to Full Lab.
3. Click a node to edit its properties. In Manual layout, drag cards to move them and use the connection handles to link them. **Auto** arranges the current topology again. To return to the original infrastructure from a new canvas, use **Reset Diagram**.
4. Switch back to **Explore** to inspect your changes. Changing modes keeps the current session intact.

**Save Layout** stores positions for the current filter in this browser. It does not persist new nodes. Use **Export To** for a copy of the topology before reloading. **Admin Mode** is separate from the workspace mode and is required for **Save Permanently**.

## 🏗️ Project Structure

```
homelab-portfolio/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── chat/              # LLM proxy API route
│   │   │   └── save-infrastructure/ # Node editor save endpoint
│   │   ├── components/
│   │   │   ├── chat/              # AI chat interface
│   │   │   ├── diagram/           # React Flow components
│   │   │   ├── layout/            # Header, Toolbar
│   │   │   └── modals/            # Admin, node editor modals
│   │   └── page.tsx               # Main app entry
│   ├── data/
│   │   ├── infrastructure.json    # Topology data
│   │   ├── connections.json       # Node relationships
│   │   └── views.json             # View configurations
│   └── lib/
│       ├── chatHelpers.ts         # LLM context optimization
│       ├── infraTypes.ts          # TypeScript types
│       └── treeToFlow.ts          # Data transformation
├── public/                        # Static assets
├── .env.local                     # Local environment (gitignored)
├── .env.example                   # Environment template
└── LLM_CONFIG.md                  # Detailed LLM setup guide
```

## 🔒 Security

- **API Keys Protected**: LLM credentials stored server-side only
- **Admin Authentication**: Password-protected node editor
- **Chat Guardrails**: Prevents jailbreak attempts and off-topic queries
- **Input Validation**: All user inputs sanitized
- **CORS Protected**: API routes restricted to your domain

## 🛠️ Tech Stack

- **Framework**: Next.js 16 (App Router)
- **UI**: React 19, TypeScript 5
- **Styling**: Tailwind CSS 4
- **Diagrams**: React Flow 11
- **Icons**: Lucide React
- **LLM**: OpenAI-compatible API (LiteLLM/OpenRouter/OpenAI)
- **Markdown**: react-markdown with syntax highlighting

## 📊 Performance

- **Token Optimization**: 90% reduction via smart context selection
- **Lazy Loading**: Components loaded on demand
- **Image Optimization**: Next.js automatic image optimization
- **Edge Runtime**: Fast global response times on Vercel

## 🤝 Contributing

Contributions welcome! Please:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 📧 Contact

For questions or feedback, open an issue or reach out via https://www.villaarreola.com.

---

