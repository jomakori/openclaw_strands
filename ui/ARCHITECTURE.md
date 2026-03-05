# UI Architecture

This document describes the architecture of the Strands UI Dashboard, a mobile‑first, SwiftUI‑inspired web interface for navigating personal knowledge strands.

## Component Hierarchy

The UI is built as a single‑page application (SPA) with the following component structure:

```
App
├── TagWebCanvas (interactive tag visualization)
├── SearchTray (pull‑down search interface)
├── BottomSheet (tag‑detail panel with detents)
├── AddStrandModal (strand creation form)
├── StrandCard (compact strand preview)
├── StrandDetail (full strand view)
└── Layout (optional layout wrappers)
```

### Core Components

1. **TagWebCanvas**
   - Renders tags as a force‑directed graph using D3‑force simulation
   - Handles pan, zoom, and click interactions
   - Integrates with `useGestures` for touch/pointer gestures
   - Communicates tag selection to the UI store

2. **BottomSheet**
   - Implements a draggable sheet with peek/half/full detents
   - Uses Framer Motion for spring‑based animations
   - Displays strands associated with the selected tag
   - Responds to store changes (`bottomSheetOpen`, `selectedTag`)

3. **SearchTray**
   - Pull‑down tray triggered by edge gesture or button
   - Real‑time search across tags with highlighting
   - Selects tags and closes tray on click

4. **AddStrandModal**
   - Form for creating new strands with content and tags
   - Validates input and submits via API
   - Uses `react‑hot‑toast` for feedback

5. **StrandCard & StrandDetail**
   - Presentational components for strand data
   - Show summary, tags, metadata, and actions

## State Management Flow

The application uses **Zustand** for lightweight, centralized state management.

### Stores

- **`strandsStore`** – manages strands data
  - State: `strands` (Map), `searchResults`, `isLoading`, `error`
  - Actions: `fetchStrands`, `createStrand`, `getStrand`, `clearSearch`

- **`tagsStore`** – manages tags and selection
  - State: `tags` (TagStat[]), `selectedTags` (Set), `isLoading`, `error`
  - Actions: `fetchTags`, `toggleTag`, `addTag`, `removeTag`, `clearSelection`

- **`uiStore`** – manages UI state
  - State: `searchTrayOpen`, `bottomSheetOpen`, `bottomSheetDetent`, `addModalOpen`, `selectedTag`
  - Actions: `openSearchTray`, `closeBottomSheet`, `openAddModal`, `selectTag`, etc.

### Data Flow

1. **Initialization**: `App` useEffect calls `fetchTags` and `fetchStrands` on mount.
2. **User Interaction** (e.g., clicking a tag):
   - Component calls `selectTag(tag)` from `uiStore`
   - `uiStore` updates `selectedTag` and opens `bottomSheetOpen`
   - `BottomSheet` subscribes to `selectedTag` and fetches strands for that tag via `strandsStore`
3. **Search**:
   - User types in SearchTray → `tagsStore` filters local tags
   - Selecting a tag triggers same flow as above
4. **Creating a Strand**:
   - Submit → `createStrand` API → `strandsStore` updates local cache (optimistic update)
   - Success toast, modal closes, tag web refreshes

### State Derivation

- Selected tag’s strands are computed by filtering the `strands` Map by tag.
- Search results are derived from tags array using simple string matching.
- No heavy reselect libraries; derived values are computed in components or hooks.

## API Integration Points

The UI communicates with the Strands backend via a REST‑like API.

### API Client

Located in `ui/src/api/client.ts`:

- `apiRequest` – generic fetch wrapper with error handling
- `apiGet`, `apiPost`, `apiPatch`, `apiDelete` – convenience helpers

### Service Modules

- `strands.ts` – functions for `createStrand`, `searchStrands`, `getStrand`, `updateStrand`, `deleteStrand`
- `tags.ts` – functions for `getTagStats`, `getTopTags`, `getStrandsByTag`

### Integration Pattern

1. **Stores call service functions** (e.g., `fetchStrands` calls `searchStrands`)
2. **Services use the client** and return typed responses
3. **Stores update local state** with the result
4. **Components re‑render** via Zustand subscriptions

### Error Handling

- API errors are caught in stores and stored in `error` state
- Toasts display user‑friendly error messages
- Loading states are shown during async operations

## Performance Considerations

### Rendering Optimization

- **React.memo** used for expensive components (TagWebCanvas, StrandCard)
- **useCallback** and **useMemo** prevent unnecessary re‑creations of callbacks and derived data
- **Zustand selectors** allow components to subscribe to fine‑grained state slices

### Animation Performance

- **Framer Motion** uses CSS transforms and GPU acceleration
- **Spring presets** are tuned for 60 FPS on mid‑range devices
- **useGestures** uses `@use‑gesture/react` for efficient gesture handling

### Bundle Size

- **Code splitting**: routes (if any) are lazy‑loaded with `React.lazy`
- **Tree shaking**: ES modules and side‑effect‑free imports
- **Dependency audit**: regular checks with `npm audit` and bundle analyzers

### Memory Management

- **Virtual scrolling** not yet implemented; consider for large lists (>100 items)
- **Cleanup** of event listeners and subscriptions in `useEffect` return functions
- **Cache limits**: in‑memory stores grow with usage; consider LRU caches for very large datasets

## Styling Approach

### Tailwind CSS

- Utility‑first CSS with custom design tokens
- **Dark theme** as default, with `dark:` variants for optional light mode
- **Mobile‑first** responsive breakpoints

### Design Tokens

Defined in `ui/src/styles/theme.ts`:

- Colors (primary, surface, text, etc.)
- Spacing scale (0.25rem increments)
- Typography (font families, sizes, weights)
- Shadows, radii, transitions

### Classname Utilities

- `cn()` function from `@/utils/classnames` merges Tailwind classes conditionally
- `classNameGenerator()` for generating BEM‑like component classes

### CSS Architecture

- **Global styles** in `ui/src/styles/globals.css`
- **No CSS‑in‑JS** runtime overhead; all styles are static at build time
- **PurgeCSS** (via Tailwind) removes unused styles in production

## Accessibility (a11y)

### Semantic HTML

- Appropriate heading hierarchy (`h1`–`h6`)
- Landmarks (`header`, `main`, `footer`)
- ARIA labels for interactive elements without visible text

### Keyboard Navigation

- All interactive elements focusable
- Logical tab order
- Keyboard shortcuts (e.g., Escape to close modals)

### Screen Reader Support

- `aria‑live` regions for dynamic content (toasts)
- `aria‑expanded`, `aria‑selected` for toggleable UI
- Alt text for icons (via `lucide‑react`)

### Reduced Motion

Respects `prefers‑reduced‑motion` media query by disabling spring animations.

## Future Enhancements

### Planned Features

1. **Real‑time updates** via WebSocket for collaborative editing
2. **Offline mode** with local storage and background sync
3. **Advanced visualizations** (timeline, network graph)
4. **Plugin ecosystem** for custom strand processors

### Technical Debt

- **Test coverage** – unit tests for stores and hooks
- **E2E testing** – Cypress/Playwright for critical user flows
- **Bundle analysis** – regular monitoring of bundle size
- **Performance monitoring** – integration with tools like Sentry

---

_Last updated: March 2026_
