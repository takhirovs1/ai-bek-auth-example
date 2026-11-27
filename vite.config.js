import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "node:path";

const r = (p) => path.resolve(__dirname, "src", p);

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      api: r("api"),
      components: r("components"),
      config: r("config"),
      hooks: r("hooks"),
      layouts: r("layouts"),
      modules: r("modules"),
      router: r("router/index.jsx"),
      store: r("store"),
      utils: r("utils"),
      scss: r("scss"),
    },
  },
  build: {
    chunkSizeWarningLimit: 1200,
  },
});
