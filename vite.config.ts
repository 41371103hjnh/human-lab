import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
const paperRuntimePath = decodeURIComponent(new URL('./src/paperRuntime', import.meta.url).pathname).replace(/^\/(?=[A-Za-z]:\/)/, '');
export default defineConfig({
  plugins: [react({ jsxImportSource: '@human-lab/paper' })],
  base: '/human-lab/',
  resolve: { alias: { '@human-lab/paper': paperRuntimePath } },
  build: { sourcemap: true },
});
