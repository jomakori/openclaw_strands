import { initializePlugin } from "../index";
import { startAPIServer } from "../api/server";
import { config } from "../config";

// Mock dependencies
jest.mock("../api/server");
jest.mock("../config", () => ({
  config: {
    enable_ui_server: true,
    api_host: "127.0.0.1",
    api_port: 8765,
  },
}));

describe("Plugin initialization", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    console.log = jest.fn();
  });

  test("initializePlugin registers tools and starts API server when enabled", async () => {
    const mockStartAPIServer = startAPIServer as jest.MockedFunction<
      typeof startAPIServer
    >;
    mockStartAPIServer.mockResolvedValue(undefined);

    await initializePlugin();

    expect(console.log).toHaveBeenCalledWith(
      "🚀 Initializing Strands plugin...",
    );
    expect(mockStartAPIServer).toHaveBeenCalledTimes(1);
    expect(console.log).toHaveBeenCalledWith(
      "✅ Strands plugin initialized successfully",
    );
    expect(console.log).toHaveBeenCalledWith(
      "🌐 Web UI available at: http://127.0.0.1:8765",
    );
  });

  test("initializePlugin does not start API server when disabled", async () => {
    // Temporarily override config
    const configMock = require("../config").config;
    configMock.enable_ui_server = false;
    const mockStartAPIServer = startAPIServer as jest.MockedFunction<
      typeof startAPIServer
    >;

    await initializePlugin();

    expect(mockStartAPIServer).not.toHaveBeenCalled();
    expect(console.log).toHaveBeenCalledWith(
      "✅ Strands plugin initialized successfully",
    );
  });
});
