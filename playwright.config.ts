// Dependências //

import { defineConfig, devices } from "@playwright/test";

// Endereço //

const Address = "http://127.0.0.1:3101";

// Testes //

export default defineConfig({
    testDir: "./tests/e2e",
    outputDir: ".next/edu-e2e-results",
    reporter: "list",
    workers: 2,
    retries: 0,
    timeout: 30_000,
    use: {
        ...devices["Desktop Chrome"],
        baseURL: Address,
        timezoneId: "America/Sao_Paulo",
        colorScheme: "light",
        trace: "retain-on-failure",
        screenshot: "only-on-failure"
    },
    projects: [{ name: "chromium", use: { browserName: "chromium" } }],
    webServer: {
        command: "node node_modules/next/dist/bin/next start --hostname 127.0.0.1 --port 3101",
        url: Address + "/explorar",
        env: { EDU_DATA_SOURCE: "local", EDU_AUTH_ENABLED: "false", SUPABASE_URL: "", SUPABASE_PUBLISHABLE_KEY: "" },
        reuseExistingServer: false,
        timeout: 60_000,
        stdout: "ignore",
        stderr: "pipe"
    }
});
