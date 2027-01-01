// Dependências //

import { defineConfig } from "@playwright/test";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import Base from "./playwright.config";

// Testes isolados - Autenticação //

const Address = "http://127.0.0.1:3102";
const Mock = pathToFileURL(resolve("tests/auth-e2e/mock-supabase.mjs")).href;

export default defineConfig({
    ...Base,
    testDir: "./tests/auth-e2e",
    outputDir: ".next/edu-auth-e2e-results",
    workers: 1,
    use: { ...Base.use, baseURL: Address },
    webServer: {
        command: "node node_modules/next/dist/bin/next start --hostname 127.0.0.1 --port 3102",
        url: Address + "/explorar",
        env: {
            EDU_DATA_SOURCE: "local", EDU_AUTH_ENABLED: "true", EDU_AUTH_SITE_URL: Address,
            SUPABASE_URL: "https://edu-auth-test.invalid", SUPABASE_PUBLISHABLE_KEY: "sb_publishable_test_only",
            EDU_AUTH_TEST_MOCK: "true", NODE_OPTIONS: "--import=" + Mock
        },
        reuseExistingServer: false,
        timeout: 60_000,
        stdout: "ignore",
        stderr: "pipe"
    }
});
