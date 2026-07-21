import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Vite handles bundling + dev server. React plugin enables JSX + fast refresh.
export default defineConfig({
  plugins: [react()],
  build: {
    target: "es2020",
    sourcemap: false, // keep the production bundle lean
  },
});
