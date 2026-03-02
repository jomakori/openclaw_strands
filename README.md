# Strands – Personal Knowledge Capture System

**Strands** is a personal knowledge capture system with a tag‑centric web UI and an OpenClaw backend plugin. It enables you to capture, organize, and visualize your thoughts, notes, and conversations as "strands" – lightweight knowledge items connected by tags.

## Project Overview

The project consists of two main components:

1. **Plugin Backend** – A Node.js/Express API server that provides CRUD operations for strands and tags, plus OpenClaw tools for integration with AI chat platforms.
2. **UI Frontend** – A modern, mobile‑first React dashboard with an interactive tag‑web visualization, gesture‑based navigation, and SwiftUI‑inspired design.

Together they form a complete system for personal knowledge management that is both powerful and delightful to use.

## Key Features

### Backend Plugin
- **REST API** – Full CRUD for strands and tags
- **OpenClaw Tools** – 8 tools for creating, searching, importing, and managing strands
- **Chat Import** – Import conversations from OpenClaw chat as strands
- **AI Enrichment** – Automatic tag extraction and content enrichment
- **Configuration** – Environment‑based configuration with Zod validation

### UI Dashboard
- **Tag‑Centric Navigation** – Visualize tags as an interactive force‑directed graph
- **Gesture‑Based Interaction** – Pan, zoom, pull‑down search, draggable bottom sheet
- **SwiftUI‑Inspired Design** – Dark theme, smooth animations, clean typography
- **Mobile‑First Responsive** – Works flawlessly on phones, tablets, and desktops
- **Real‑Time Search** – Instant filtering across hundreds of tags
- **Spring Animations** – Physics‑based animations using Framer Motion
- **TypeScript** – Full type safety across the entire codebase

## Architecture

```
openclaw_strands/
├── plugin/                     # Backend plugin (Node.js + Express)
│   ├── api/                   # Express server & route handlers
│   ├── models/                # TypeScript data models
│   ├── services/              # Business logic (enrichment, import)
│   ├── tools/                 # OpenClaw tool implementations
│   ├── utils/                 # Utilities (OpenClaw client)
│   └── config.ts              # Configuration schema
├── ui/                        # React frontend (Vite + TypeScript)
│   ├── src/
│   │   ├── components/        # React components (TagWebCanvas, BottomSheet, etc.)
│   │   ├── hooks/            # Custom hooks (useGestures, useStrands, etc.)
│   │   ├── stores/           # Zustand state stores
│   │   ├── api/              # API client & service functions
│   │   ├── styles/           # Global CSS & design tokens
│   │   └── utils/            # Utilities (spring physics, collision detection)
│   ├── public/
│   └── configuration files
├── plans/                     # Planning and design documents
└── documentation/             # Project documentation (this README, guides, checklists)
```

## Quick Start

Want to get up and running in 5 minutes? Follow the [Quick Start Guide](QUICK_START.md).

1. **Clone the repository** (if not already)
2. **Start the plugin backend**:
   ```bash
   cd plugin
   npm install
   npm run dev
   ```
3. **Start the UI frontend** (in a separate terminal):
   ```bash
   cd ui
   npm install
   npm run dev
   ```
4. **Open your browser** to `http://localhost:5173`

## Documentation

| Document | Purpose |
|----------|---------|
| [PROJECT_STATUS.md](PROJECT_STATUS.md) | Executive summary, implementation status, known issues, next steps |
| [QUICK_START.md](QUICK_START.md) | Step‑by‑step setup instructions and troubleshooting |
| [INTEGRATION_CHECKLIST.md](INTEGRATION_CHECKLIST.md) | End‑to‑end integration testing checklist and validation criteria |
| [DEVELOPMENT.md](DEVELOPMENT.md) | Detailed development workflows, environment setup, and scripts |
| [TESTING.md](TESTING.md) | Manual testing procedures, component‑level test scenarios |
| [ui/ARCHITECTURE.md](ui/ARCHITECTURE.md) | UI architecture, component hierarchy, state management flow |
| [plans/ARCHITECTURE.md](plans/ARCHITECTURE.md) | High‑level system architecture and design decisions |

## Development Workflow

### Prerequisites
- Node.js 18+
- npm (or yarn/pnpm)
- Git

### Setting Up for Development
1. Fork/clone the repository.
2. Install dependencies for both plugin and UI:
   ```bash
   cd plugin && npm install
   cd ../ui && npm install
   ```
3. Copy environment files:
   ```bash
   cp ui/.env.example ui/.env.local
   ```
4. Start both servers in separate terminals:
   ```bash
   # Terminal 1
   cd plugin && npm run dev

   # Terminal 2
   cd ui && npm run dev
   ```
5. Open `http://localhost:5173` and start coding.

### Available Scripts

#### Plugin
- `npm run dev` – Start development server with hot reload
- `npm run build` – Compile TypeScript to `dist/`
- `npm start` – Run the compiled server

#### UI
- `npm run dev` – Start Vite dev server
- `npm run build` – Build for production (outputs to `dist/`)
- `npm run preview` – Preview production build locally
- `npm run lint` – Run ESLint
- `npm run type-check` – TypeScript type checking

### Code Style
- TypeScript strict mode enabled
- ESLint configuration for consistent code style
- Prettier formatting (if configured)
- Functional components with hooks
- Named exports over default exports

## Contributing

We welcome contributions! Please follow these steps:

1. **Fork** the repository and create a feature branch.
2. **Make your changes** following the existing code style.
3. **Write tests** if applicable (manual testing described in `TESTING.md`).
4. **Update documentation** as needed.
5. **Submit a pull request** with a clear description of the changes.

Before submitting, run the integration checklist (`INTEGRATION_CHECKLIST.md`) to ensure your changes don’t break existing functionality.

## Project Status

The project is **feature‑complete** and ready for integration testing. Both the UI and plugin have been implemented according to the original architecture plan. The next phase is end‑to‑end testing, performance optimization, and production deployment.

See [PROJECT_STATUS.md](PROJECT_STATUS.md) for a detailed breakdown of what’s been implemented, known issues, and next steps.

## License

MIT – see LICENSE file (if present).

## Acknowledgments

- **OpenClaw** for providing the plugin infrastructure and AI integration
- **Framer Motion** and **@use‑gesture/react** for making advanced animations and gestures accessible
- **Tailwind CSS** for enabling rapid, consistent UI development
- **SwiftUI** for design inspiration

---

*Strands is a personal knowledge capture system built by the OpenClaw team.*  
*Last Updated: 2026‑03‑02*
