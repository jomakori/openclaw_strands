/**
 * Strands API Server
 *
 * Express server that serves the web UI and provides REST API endpoints
 * for the Strands plugin.
 */

import express from "express";
import cors from "cors";
import path from "path";
import { config, validateConfig } from "../config";

// Import route handlers
import strandsRouter from "./routes/strands";
import tagsRouter from "./routes/tags";
import importRouter from "./routes/import";

/**
 * Start the API server
 */
export async function startAPIServer(): Promise<void> {
  console.log("🚀 Starting Strands API server...");

  // Validate configuration
  validateConfig();

  const app = express();

  // Middleware
  app.use(
    cors({
      origin: [
        "http://localhost:3000",
        "http://localhost:8765",
        "http://127.0.0.1:3000",
      ],
      credentials: true,
    }),
  );

  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Request logging middleware
  app.use((req, res, next) => {
    console.log(`📥 ${req.method} ${req.path}`);
    next();
  });

  // Health check endpoint
  app.get("/health", (req, res) => {
    res.json({
      status: "healthy",
      service: "strands-api",
      version: "1.0.0",
      timestamp: new Date().toISOString(),
    });
  });

  // API routes
  app.use("/api/strands", strandsRouter);
  app.use("/api/tags", tagsRouter);
  app.use("/api/import", importRouter);

  // Serve static UI files if UI directory exists
  const uiPath = path.resolve(__dirname, config.ui_dir);
  try {
    app.use(express.static(uiPath));
    console.log(`🌐 Serving UI from: ${uiPath}`);

    // Fallback to index.html for client-side routing
    app.get("*", (req, res) => {
      res.sendFile(path.join(uiPath, "index.html"));
    });
  } catch (error) {
    console.warn(`⚠️  UI directory not found at ${uiPath}, API-only mode`);

    // API-only fallback
    app.get("/", (req, res) => {
      res.json({
        message: "Strands API Server",
        version: "1.0.0",
        endpoints: {
          strands: "/api/strands",
          tags: "/api/tags",
          import: "/api/import",
        },
        ui: "UI not found. Build the UI with: cd ui && npm run build",
      });
    });
  }

  // Error handling middleware
  app.use(
    (
      err: any,
      req: express.Request,
      res: express.Response,
      next: express.NextFunction,
    ) => {
      console.error("❌ API Error:", err);

      const status = err.status || 500;
      const message = err.message || "Internal server error";

      res.status(status).json({
        error: message,
        timestamp: new Date().toISOString(),
        path: req.path,
      });
    },
  );

  // 404 handler
  app.use((req, res) => {
    res.status(404).json({
      error: "Not found",
      path: req.path,
    });
  });

  // Start server
  const server = app.listen(config.api_port, config.api_host, () => {
    console.log(
      `✅ Strands API server running at http://${config.api_host}:${config.api_port}`,
    );
    console.log(
      `   Health check: http://${config.api_host}:${config.api_port}/health`,
    );
    console.log(`   API endpoints:`);
    console.log(`     - GET    /api/strands/search`);
    console.log(`     - POST   /api/strands`);
    console.log(`     - GET    /api/strands/:id`);
    console.log(`     - GET    /api/tags`);
    console.log(`     - POST   /api/import/chat/native`);
    console.log(`     - GET    /api/import/chat/available`);
  });

  // Graceful shutdown
  process.on("SIGTERM", () => {
    console.log("🛑 Received SIGTERM, shutting down gracefully...");
    server.close(() => {
      console.log("✅ Server closed");
      process.exit(0);
    });
  });

  process.on("SIGINT", () => {
    console.log("🛑 Received SIGINT, shutting down gracefully...");
    server.close(() => {
      console.log("✅ Server closed");
      process.exit(0);
    });
  });

  // Handle uncaught errors
  process.on("uncaughtException", (error) => {
    console.error("💥 Uncaught exception:", error);
    server.close(() => {
      process.exit(1);
    });
  });

  process.on("unhandledRejection", (reason, promise) => {
    console.error("💥 Unhandled rejection at:", promise, "reason:", reason);
  });
}

/**
 * Stop the API server
 */
export async function stopAPIServer(): Promise<void> {
  console.log("🛑 Stopping Strands API server...");
  // In a real implementation, we would track and close the server instance
  // For now, just log
  console.log("✅ Server stopped (mock)");
}

// Export Express app for testing
export function createApp(): express.Application {
  const app = express();
  app.use(express.json());
  app.use("/api/strands", strandsRouter);
  app.use("/api/tags", tagsRouter);
  app.use("/api/import", importRouter);
  return app;
}
