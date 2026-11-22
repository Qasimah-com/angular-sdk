import { defineConfig, devices } from '@playwright/test';

// Ports come from the environment so the suite can run against any demo backend without touching a
// store or backend already running on the defaults.
const STORE_PORT = process.env.DEMO_PORT || '4200';
const BACKEND_PORT = process.env.DEMO_BACKEND_PORT || '4300';
const MOCK_PORT = process.env.MOCK_QASIMHA_PORT || '4301';

// Runs the demo store against the mock Qasimha (no key set). Both servers are reused when they
// are already running.
export default defineConfig({
  testDir: './e2e',
  timeout: 30_000,
  fullyParallel: false,
  workers: 1,
  reporter: [['list']],
  use: {
    baseURL: `http://localhost:${STORE_PORT}`,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: [
    {
      command: 'node ../../sdks/node/examples/demo-merchant-server/server.mjs',
      url: `http://127.0.0.1:${BACKEND_PORT}/api/demo/info`,
      reuseExistingServer: true,
      env: { QASIMHA_API_KEY: '', PORT: BACKEND_PORT, MOCK_QASIMHA_PORT: MOCK_PORT, STORE_ORIGIN: `http://localhost:${STORE_PORT}` },
    },
    {
      command: `npx ng serve demo --configuration development --port ${STORE_PORT}`,
      url: `http://localhost:${STORE_PORT}`,
      env: { DEMO_BACKEND_URL: `http://127.0.0.1:${BACKEND_PORT}` },
      reuseExistingServer: true,
      timeout: 120_000,
    },
  ],
});
