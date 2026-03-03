# Strands – Personal Knowledge Capture System

**Strands** is a personal knowledge capture system with a tag‑centric web UI and an OpenClaw backend plugin. It enables you to capture, organize, and visualize your thoughts, notes, and conversations as "strands" – lightweight knowledge items connected by tags.

## Project Overview & Purpose

The system is designed to bridge the gap between ephemeral conversations and persistent, structured knowledge. It provides:

- **Capture**: Import conversations from OpenClaw chat as strands.
- **Organize**: Tag strands with automatically extracted or manually assigned tags.
- **Visualize**: Navigate through a force‑directed tag web that reveals connections between topics.
- **Retrieve**: Search and filter strands by tags, content, or metadata.

The project consists of two main components:

1. **Plugin Backend** – A Node.js/Express API server that provides CRUD operations for strands and tags, plus OpenClaw tools for integration with chat platforms.
2. **UI Frontend** – A modern, mobile‑first React dashboard with an interactive tag‑web visualization, gesture‑based navigation, and SwiftUI‑inspired design.

Together they form a complete system for personal knowledge management that is both powerful and delightful to use.

## Key Architectural Decisions & Patterns

### Backend Architecture
- **Express + TypeScript**: Lightweight, type‑safe API server.
- **Modular Structure**: Separation of routes, models, services, and tools.
- **Configuration Management**: Environment‑based configuration with Zod validation (`plugin/config.ts`).
- **OpenClaw Tool Integration**: Eight tools expose backend functionality to the OpenClaw assistant (create, search, import, etc.).
- **In‑Memory Storage**: Data is stored in memory (arrays) for simplicity; no database dependency.

### Frontend Architecture
- **React + TypeScript + Vite**: Modern toolchain with hot module replacement.
- **Zustand State Management**: Lightweight stores for strands, tags, and UI state.
- **Component‑Based Design**: Reusable, composable components (TagWebCanvas, BottomSheet, SearchTray, etc.).
- **Gesture‑First Interaction**: Uses `@use‑gesture/react` for pan, zoom, pull‑down search, and draggable bottom sheet.
- **Framer Motion Animations**: Physics‑based spring animations for smooth, natural motion.
- **Tailwind CSS**: Utility‑first styling with a custom dark theme.

### Data Flow
1. User interacts with UI (clicks tag, searches, adds strand).
2. UI dispatches API calls to backend via `src/api/client.ts`.
3. Backend processes request, updates in‑memory stores, returns response.
4. UI updates Zustand stores, which trigger re‑renders.
5. Visualizations (tag web, strand list) reflect the new state.

### Tag‑Web Visualization
- **Force‑Directed Layout**: Custom D3‑inspired layout algorithm (`ui/src/components/TagWebCanvas/layout.ts`).
- **Collision Detection**: Prevents overlapping nodes using `utils/collision.ts`.
- **Interactive Physics**: Nodes repel/attract based on tag relationships.
- **Canvas Rendering**: High‑performance rendering via HTML5 Canvas (not SVG).

## Important Implementation Details & Conventions

### Code Organization
```
openclaw_strands/
├── plugin/                     # Backend plugin
│   ├── api/                   # Express server & route handlers
│   ├── models/                # TypeScript data models (Strand, Tag, Chat)
│   ├── services/              # Business logic (enrichment, import)
│   ├── tools/                 # OpenClaw tool implementations
│   ├── utils/                 # Utilities (OpenClaw client)
│   └── config.ts              # Configuration schema
├── ui/                        # React frontend
│   ├── src/
│   │   ├── components/        # React components
│   │   ├── hooks/            # Custom hooks (useGestures, useStrands, etc.)
│   │   ├── stores/           # Zustand state stores
│   │   ├── api/              # API client & service functions
│   │   ├── styles/           # Global CSS & design tokens
│   │   └── utils/            # Utilities (spring physics, collision detection)
│   └── configuration files
```

### TypeScript Conventions
- Strict mode enabled across both projects.
- Interfaces over types for object shapes.
- Named exports preferred over default exports.
- Barrel files (`index.ts`) for clean imports.

### State Management (UI)
- **Strands Store** (`stores/strandsStore.ts`): Holds all strands, loading states, and CRUD actions.
- **Tags Store** (`stores/tagsStore.ts`): Holds tags, tag stats, and tag‑related actions.
- **UI Store** (`stores/uiStore.ts`): Manages modal visibility, search query, selected strand, etc.

### API Design
- RESTful endpoints under `/api/strands`, `/api/tags`.
- Consistent error handling with status codes and JSON error messages.
- CORS enabled for local development.

### Styling
- Design tokens defined in `src/styles/theme.ts`.
- Global styles in `src/styles/globals.css`.
- Responsive breakpoints follow Tailwind’s mobile‑first approach.

## Setup & Development Instructions

### Prerequisites
- Node.js 18+
- npm (or yarn/pnpm)
- Git

### Quick Start
1. **Clone the repository** (if not already).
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
4. **Open your browser** to `http://localhost:5173`.

### Environment Configuration
- Backend: No environment variables required for basic operation.
- Frontend: Copy `ui/.env.example` to `ui/.env.local` if you need to customize API base URL.

### Available Scripts

#### Plugin
- `npm run dev` – Start development server with hot reload.
- `npm run build` – Compile TypeScript to `dist/`.
- `npm start` – Run the compiled server.

#### UI
- `npm run dev` – Start Vite dev server.
- `npm run build` – Build for production (outputs to `dist/`).
- `npm run preview` – Preview production build locally.
- `npm run lint` – Run ESLint.
- `npm run type-check` – TypeScript type checking.

### Development Workflow
1. Make changes in the appropriate component/service.
2. Ensure TypeScript compiles without errors (`npm run type-check` in both directories).
3. Test manually in the browser (no automated test suite yet).
4. Update documentation if needed.

## Known Issues & Technical Debt

### Performance
- Tag‑web layout can become sluggish with >200 tags (layout algorithm is O(n²) in worst case).
- In‑memory storage limits scalability; strands and tags are lost on server restart.

### UI/UX
- Mobile gesture conflicts: pull‑down search sometimes interferes with page scroll.
- Strand detail bottom sheet does not remember its position after closing.
- No offline support; requires backend to be running.

### Backend
- No authentication/authorization – anyone on the network can access the API.
- No persistence layer – data loss on server restart.
- Error handling is basic; some edge cases may cause unhandled exceptions.

### Code Quality
- Limited test coverage (manual testing only).
- Some components are large and could be split (e.g., `TagWebCanvas.tsx`).
- Magic numbers in layout and physics calculations.

## Future Iteration Guidelines

### Short‑Term (Next Iteration)
1. **Add Persistence**: Integrate a lightweight database (SQLite or Redis) to preserve strands across restarts.
2. **Improve Tag‑Web Performance**: Implement spatial partitioning for collision detection; consider Web Workers for layout computation.
3. **Enhance Gesture Handling**: Refine gesture detectors to reduce conflicts; add haptic feedback on mobile.
4. **Basic Authentication**: Add simple API key or session‑based auth for multi‑user scenarios.

### Medium‑Term
1. **Export/Import**: Allow users to export strands as JSON or markdown.
2. **Tag Hierarchies**: Support nested tags (parent‑child relationships).
3. **Advanced Search**: Full‑text search across strand content, fuzzy tag matching.
4. **Plugin Ecosystem**: Enable third‑party plugins for additional data sources (Obsidian, Notion, etc.).

### Long‑Term
1. **Collaborative Features**: Shared tag webs, strand commenting, real‑time updates.
2. **Automated Insights**: Cluster analysis, topic trend detection, automatic summarization.
3. **Cross‑Platform Clients**: Native mobile apps (React Native) and desktop (Electron/Tauri).
4. **Self‑Hosted Deployment**: Docker‑based deployment with PostgreSQL and Redis.

### When Starting a New Iteration
- Review this README and the `plans/` directory for historical context.
- Check `PROJECT_STATUS.md` (if it exists) for the latest status.
- Run the integration checklist (`INTEGRATION_CHECKLIST.md`) to validate core functionality.
- Update this memory template with new architectural decisions and known issues.

## License

MIT – see LICENSE file (if present).

## Acknowledgments

- **OpenClaw** for providing the plugin infrastructure and integration capabilities.
- **Framer Motion** and **@use‑gesture/react** for making advanced animations and gestures accessible.
- **Tailwind CSS** for enabling rapid, consistent UI development.
- **SwiftUI** for design inspiration.

---

*Strands is a personal knowledge capture system built by the OpenClaw team.*  
*Last Updated: 2026‑03‑02*
