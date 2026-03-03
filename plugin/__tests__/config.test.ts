import { config } from '../config';

describe('Configuration loading', () => {
  test('config loads with default values', () => {
    expect(config).toBeDefined();
    expect(config.api_host).toBe('127.0.0.1');
    expect(config.api_port).toBe(8765);
    expect(config.ui_dir).toBe('../ui/dist');
    expect(config.openclaw_api_url).toBe('http://localhost:8080');
    expect(config.enable_ui_server).toBe(true);
    expect(config.enable_chat_import).toBe(true);
  });

  test('config respects environment variables', () => {
    // Temporarily set env vars
    const originalHost = process.env.STRANDS_API_HOST;
    const originalPort = process.env.STRANDS_API_PORT;
    process.env.STRANDS_API_HOST = '0.0.0.0';
    process.env.STRANDS_API_PORT = '9999';

    // Need to reload config because it's cached on import.
    // For simplicity, we'll just test that the schema works.
    // We'll instead test via a fresh import using jest.isolateModules.
    jest.isolateModules(() => {
      const { config: freshConfig } = require('../config');
      expect(freshConfig.api_host).toBe('0.0.0.0');
      expect(freshConfig.api_port).toBe(9999);
    });

    // Restore
    if (originalHost) process.env.STRANDS_API_HOST = originalHost;
    else delete process.env.STRANDS_API_HOST;
    if (originalPort) process.env.STRANDS_API_PORT = originalPort;
    else delete process.env.STRANDS_API_PORT;
  });
});
