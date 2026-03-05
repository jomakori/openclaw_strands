# Strands UI Dashboard

SwiftUI-inspired web UI for Strands – a personal knowledge capture system with tag‑centric navigation.

## Overview

Strands UI is a modern, mobile‑first web dashboard for managing and exploring your personal knowledge strands. It features a dark‑mode interface, gesture‑based interactions, and a unique tag‑web visualization for navigating your data.

## Features

- **Tag‑Centric Navigation**: Visualize tags as an interactive force‑directed graph
- **SwiftUI‑Inspired Design**: Clean, dark theme with smooth animations
- **Mobile‑First Responsive**: Fully responsive across all screen sizes
- **Gesture Support**: Swipe, pinch, and drag interactions
- **Real‑Time Search**: Instant search across strands and tags
- **Bottom Sheet UI**: Slide‑up panels for detailed views
- **Spring Animations**: Physics‑based animations using Framer Motion
- **TypeScript**: Full type safety across the codebase

## Project Structure

```
ui/
├── src/
│   ├── components/     # React components
│   │   ├── Layout/    # Layout wrappers
│   │   ├── StrandCard/# Strand cards
│   │   ├── TagWebCanvas/# Interactive tag visualization
│   │   ├── BottomSheet/# Bottom sheet component
│   │   ├── SearchTray/# Search interface
│   │   ├── AddStrandModal/# Strand creation modal
│   │   ├── StrandDetail/# Strand detail view
│   │   └── ...
│   ├── hooks/         # Custom React hooks
│   │   ├── useSpring/ # Spring animation utilities
│   │   ├── useGestures/# Gesture handling
│   │   ├── useStrands/# Strand data management
│   │   └── useTags/   # Tag data management
│   ├── stores/        # Zustand state stores
│   │   ├── strandsStore/# Strands state
│   │   ├── tagsStore/ # Tags state
│   │   └── uiStore/   # UI state
│   ├── utils/         # Utility functions
│   │   ├── spring.ts  # Spring physics presets
│   │   ├── collision.ts# Collision detection
│   │   ├── debounce.ts# Debounce utilities
│   │   └── classnames.ts# CSS class utilities
│   ├── styles/        # Global styles and theme
│   │   ├── globals.css# Global CSS
│   │   └── theme.ts   # Design tokens
│   ├── types/         # TypeScript type definitions
│   ├── api/           # API client functions
│   └── lib/           # Library configurations
├── public/            # Static assets
└── ...
```

## Getting Started

### Prerequisites

- Node.js 18+ and npm/yarn/pnpm
- Strands backend API running (default: `http://localhost:8765`)

### Installation

1. Clone the repository
2. Navigate to the `ui` directory:
   ```bash
   cd ui
   ```
3. Install dependencies:
   ```bash
   npm install
   # or
   yarn install
   # or
   pnpm install
   ```
4. Copy environment variables:
   ```bash
   cp .env.example .env.local
   ```
5. Update `.env.local` with your API configuration if needed.

### Development

Start the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
```

The UI will be available at `http://localhost:8765` (configurable via `VITE_PORT`).

### Building for Production

Create a production build:

```bash
npm run build
# or
yarn build
# or
pnpm build
```

The built files will be in the `dist/` directory.

### Preview Production Build

```bash
npm run preview
# or
yarn preview
# or
pnpm preview
```

## Configuration

### Environment Variables

| Variable                | Description             | Default                     |
| ----------------------- | ----------------------- | --------------------------- |
| `VITE_API_BASE_URL`     | Backend API base URL    | `http://localhost:8765/api` |
| `VITE_PORT`             | Development server port | `8765`                      |
| `VITE_ENABLE_ANALYTICS` | Enable analytics        | `false`                     |

### Tailwind CSS

The project uses Tailwind CSS with a custom theme defined in `tailwind.config.js`. The theme tokens are synchronized with `src/styles/theme.ts`.

### Vite Configuration

The build is configured in `vite.config.ts` with:

- React plugin
- Path aliases (`@/`, `@components/`, etc.)
- Dev server proxy for API
- Code splitting optimizations

## Architecture

### State Management

- **Zustand**: Lightweight state management for strands, tags, and UI state
- **SWR**: Data fetching and caching for API responses
- **Local State**: React hooks for component‑specific state

### Animation System

- **Framer Motion**: Declarative animations and gestures
- **Spring Physics**: Custom spring presets for consistent animation feels
- **Gesture Support**: `@use-gesture/react` for advanced interactions

### Component Design

Components follow a consistent design pattern:

- **Props Interface**: TypeScript interfaces with JSDoc comments
- **Composition**: Use of compound components where appropriate
- **Styling**: Tailwind CSS with `cn` utility for conditional classes
- **Accessibility**: ARIA attributes and keyboard navigation support

## Development Guidelines

### Code Style

- Use TypeScript strict mode
- Follow React hooks rules
- Use functional components with hooks
- Prefer named exports over default exports
- Write JSDoc comments for public APIs

### Component Structure

```tsx
import React from "react";
import { cn } from "@utils/classnames";

interface ComponentProps {
  /** Description of prop */
  prop: string;
  className?: string;
}

export const Component: React.FC<ComponentProps> = ({ prop, className }) => {
  return <div className={cn("base-styles", className)}>{prop}</div>;
};
```

### Adding New Dependencies

1. Install with npm/yarn/pnpm
2. Update `package.json` if needed
3. Add TypeScript types if required (`@types/package`)
4. Document usage in relevant components

## API Integration

The UI communicates with the Strands backend via REST API. The API client is configured in `src/lib/api.ts` and `src/api/`.

### Example API Call

```ts
import { strandsApi } from "@lib/api";

// Fetch strands
const strands = await strandsApi.get<Strand[]>("/");
```

### Error Handling

API errors are thrown as `ApiError` with status code and message. Use try/catch blocks or error boundaries.

## Testing

### Running Tests

```bash
npm test
# or
yarn test
# or
pnpm test
```

### Test Structure

- Unit tests: `*.test.ts` or `*.test.tsx`
- Component tests: React Testing Library
- Utility tests: Jest

## Deployment

### Static Hosting

The build output is static files that can be deployed to any static hosting service:

- **Vercel**: Automatic deployment with `vercel`
- **Netlify**: Drag‑and‑drop `dist/` folder
- **GitHub Pages**: Use `gh‑pages` package
- **Cloudflare Pages**: Connect repository

### Docker

A Dockerfile is provided for containerized deployment:

```bash
docker build -t strands-ui .
docker run -p 8765:8765 strands-ui
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make changes with tests
4. Submit a pull request

## License

MIT

## Acknowledgments

- **SwiftUI** for design inspiration
- **Framer Motion** for animation library
- **Tailwind CSS** for utility‑first styling
- **Zustand** for state management

## Support

For issues and questions, please open an issue on the repository.
