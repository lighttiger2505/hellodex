/// <reference types="vitest/config" />
import { defineConfig } from "vite"
import { tanstackStart } from "@tanstack/react-start/plugin/vite"
import viteReact from "@vitejs/plugin-react"
import tailwindcss from "@tailwindcss/vite"

export default defineConfig({
  resolve: { tsconfigPaths: true },
  plugins: [tailwindcss(), tanstackStart(), viteReact()],
  // Only collect tests from src/, so tests in .claude/worktrees/* are not picked up.
  test: { include: ["src/**/*.{test,spec}.?(c|m)[jt]s?(x)"] },
})
