import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  timeout: 30000,
  reporter: "list",
  use: { headless: true, baseURL: process.env.BASE_URL || "http://127.0.0.1:4173" }
});
