import { startAPIServer } from "../api/server";

// Mock express and its methods
const mockApp = {
  use: jest.fn(),
  get: jest.fn(),
  post: jest.fn(),
  put: jest.fn(),
  delete: jest.fn(),
  listen: jest.fn((port, host, callback) => {
    callback?.();
    return { close: jest.fn() };
  }),
};

// Mock express module
jest.mock("express", () => {
  const mockExpress = jest.fn(() => mockApp);
  (mockExpress as any).static = jest.fn();
  (mockExpress as any).json = jest.fn(() => "jsonMiddleware");
  (mockExpress as any).urlencoded = jest.fn(() => "urlencodedMiddleware");
  return mockExpress;
});

// Mock cors module
jest.mock("cors", () => jest.fn(() => "corsMiddleware"));

jest.mock("../config", () => ({
  config: {
    api_host: "127.0.0.1",
    api_port: 8765,
    ui_dir: "../ui/dist",
  },
  validateConfig: jest.fn(),
}));

jest.mock("../api/routes/strands", () => "strandsRouter");
jest.mock("../api/routes/tags", () => "tagsRouter");
jest.mock("../api/routes/import", () => "importRouter");

describe("API Server", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    console.log = jest.fn();
  });

  test("startAPIServer initializes express with correct middleware and routes", async () => {
    await startAPIServer();

    // Verify express was called
    const express = require("express");
    expect(express).toHaveBeenCalledTimes(1);

    // Check middleware usage
    expect(mockApp.use).toHaveBeenCalledWith(expect.any(Function)); // cors
    expect(mockApp.use).toHaveBeenCalledWith(expect.any(Function)); // json
    expect(mockApp.use).toHaveBeenCalledWith(expect.any(Function)); // urlencoded
    expect(mockApp.use).toHaveBeenCalledWith(expect.any(Function)); // request logging

    // Check route mounting
    expect(mockApp.use).toHaveBeenCalledWith("/api/strands", "strandsRouter");
    expect(mockApp.use).toHaveBeenCalledWith("/api/tags", "tagsRouter");
    expect(mockApp.use).toHaveBeenCalledWith("/api/import", "importRouter");

    // Check health endpoint
    expect(mockApp.get).toHaveBeenCalledWith("/health", expect.any(Function));

    // Check static serving
    const expressStatic = require("express").static;
    expect(expressStatic).toHaveBeenCalledWith(expect.any(String));

    // Verify server listens on correct host/port
    expect(mockApp.listen).toHaveBeenCalledWith(
      8765,
      "127.0.0.1",
      expect.any(Function),
    );
    expect(console.log).toHaveBeenCalledWith(
      "🚀 Starting Strands API server...",
    );
    expect(console.log).toHaveBeenCalledWith(
      "✅ Strands API server running at http://127.0.0.1:8765",
    );
  });
});
