import path from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig(({ mode }) => {
  if (mode === "playground") {
    return {
      plugins: [react()],
      root: "playground",
    };
  }

  return {
    plugins: [react()],
    build: {
      lib: {
        entry: path.resolve(__dirname, "src/bootstrap.tsx"),
        name: "EFetchWidget",
        formats: ["iife"],
        fileName: () => "efetch-widget.js",
      },
      rollupOptions: {
        output: {
          inlineDynamicImports: true,
          extend: true,
        },
      },
      outDir: "dist",
      emptyOutDir: true,
      cssCodeSplit: false,
      minify: true,
    },
    define: {
      "process.env.NODE_ENV": JSON.stringify("production"),
    },
  };
});
