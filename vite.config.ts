import { defineConfig, Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import express from "express";
import http from "http";
import { Server as SocketIOServer } from "socket.io";
import { setupApp } from "./server";
import { setupSocket } from "./server/socket";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
   root: path.resolve(__dirname, "./client"),
 server: {
  host: "::",
  port: 8080,
  fs: {
    allow: [".."],
  },
},
  build: {
    outDir: "../dist/spa",
  },
  plugins: [react(), expressPlugin()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./client"),
      "@shared": path.resolve(__dirname, "./shared"),
    },
  },
}));

function expressPlugin(): Plugin {
  let app: express.Application;
  let io: SocketIOServer;

  return {
    name: "express-plugin",
    apply: "serve",
    async configureServer(server) {
      // Create Express app
      app = express();

      // Setup basic middleware (without HTTP server)
      await setupApp(app);

      // Create Socket.IO attached to Vite's HTTP server
      io = new SocketIOServer(server.httpServer!, {
        cors: {
          origin: "*",
          methods: ["GET", "POST"],
        },
      });

      // Setup socket handlers
      setupSocket(io);

      console.log("🚀 Socket.IO configured for dev mode");

      // Add Express app as middleware to Vite dev server
      server.middlewares.use(app);
    },
  };
}
