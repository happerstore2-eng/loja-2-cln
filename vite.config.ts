import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { handleAuth, handleFunction, handleRpc, handleTable } from "./api/_lib/handlers.js";

function readJson(req: import("node:http").IncomingMessage): Promise<any> {
  return new Promise((resolve) => {
    const chunks: Buffer[] = [];
    req.on("data", (chunk) => chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)));
    req.on("end", () => {
      const raw = Buffer.concat(chunks).toString("utf8");
      if (!raw) return resolve({});
      try { resolve(JSON.parse(raw)); } catch { resolve({}); }
    });
  });
}

/** Serves the Vercel /api handlers during `vite` so local pages use the same backend. */
function lojaApiPlugin(): Plugin {
  return {
    name: "loja2-api",
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = req.url || "";
        if (!url.startsWith("/api/")) return next();
        const headers = Object.fromEntries(Object.entries(req.headers).map(([key, value]) => [key, Array.isArray(value) ? value[0] : value || ""]));
        try {
          const body = req.method === "GET" ? {} : await readJson(req);
          const pathName = url.split("?")[0];
          let status = 200;
          let payload: unknown = {};
          if (pathName === "/api/rpc") {
            payload = await handleRpc(body, headers);
          } else if (pathName === "/api/table") {
            payload = await handleTable(body);
          } else if (pathName.startsWith("/api/auth/")) {
            payload = await handleAuth(pathName.slice("/api/auth/".length), body);
          } else if (pathName.startsWith("/api/fn/")) {
            const result = await handleFunction(pathName.slice("/api/fn/".length), { headers, body });
            status = result.status;
            payload = result.body;
          } else {
            status = 404;
            payload = { error: "unknown api" };
          }
          res.statusCode = status;
          res.setHeader("content-type", "application/json");
          res.end(JSON.stringify(payload));
        } catch (error) {
          res.statusCode = (error as { status?: number }).status || 500;
          res.setHeader("content-type", "application/json");
          res.end(JSON.stringify({ error: error instanceof Error ? error.message : "request failed" }));
        }
      });
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig(() => ({
  server: {
    host: "::",
    port: 8080,
    hmr: {
      overlay: false,
    },
  },
  plugins: [react(), lojaApiPlugin()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
    dedupe: ["react", "react-dom", "react/jsx-runtime", "react/jsx-dev-runtime"],
  },
}));
