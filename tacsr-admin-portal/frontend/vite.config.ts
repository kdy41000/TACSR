import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import history from "connect-history-api-fallback";

export default ({ mode }: { mode: string }) => {
  const env = loadEnv(mode, process.cwd(), "VITE_");
  const apiBaseUrl = env.VITE_API_BASE_URL || "http://localhost:8080";
  console.log("apiBaseUrl=>", apiBaseUrl);
  return defineConfig({
    plugins: [
      react(),
      {
        name: "single-page-fallback",
        configureServer(server) {
          server.middlewares.use(
            history({
              disableDotRule: true,
              htmlAcceptHeaders: ["text/html", "application/xhtml+xml"],
            })
          );
        },
      },
    ],
    // base: "/",
    server: {
      proxy: {
        "/api": {
          target: apiBaseUrl,
          changeOrigin: true,
          secure: false,
        },
      },
      middlewareMode: false,
    },
  });
};
