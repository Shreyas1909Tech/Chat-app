import "dotenv/config";
import express from "express";
import cors from "cors";
import http from "http";
import { Server as SocketIOServer } from "socket.io";
import { connectDB, isMongoDBConnected } from "./db";
import { verifyToken } from "./middleware/auth";
import { register, login, getCurrentUser } from "./routes/auth";
import { registerMock, loginMock, getCurrentUserMock } from "./routes/auth-mock";
import { getMessages } from "./routes/messages";
import { Message } from "./models/Message";
import { handleDemo } from "./routes/demo";
import { setupSocket } from "./socket";

export async function setupApp(app: express.Application, server?: http.Server) {
  // In production, setup Socket.IO with HTTP server
  if (server) {
    const io = new SocketIOServer(server, {
      cors: {
        origin: process.env.CORS_ORIGIN || "*",
        methods: ["GET", "POST"],
      },
    });
    setupSocket(io);
  }
  // In development, Socket.IO is set up by the Vite plugin

  // Middleware
  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Connect to MongoDB
  await connectDB().catch((err) => {
    console.warn("MongoDB not available, using demo mode");
    // Don't exit in dev mode, just log the error
    if (process.env.NODE_ENV === "production") {
      process.exit(1);
    }
  });

  // Use mock auth if MongoDB is not connected, otherwise use real auth
  const useRealAuth = isMongoDBConnected();
  const authRegister = useRealAuth ? register : registerMock;
  const authLogin = useRealAuth ? login : loginMock;
  const authGetUser = useRealAuth ? getCurrentUser : getCurrentUserMock;

  // Authentication routes
  app.post("/api/auth/register", authRegister);
  app.post("/api/auth/login", authLogin);
  app.get("/api/auth/me", verifyToken, authGetUser);

  // Messages routes
  app.get("/api/messages", verifyToken, getMessages);

  // Example API routes
  app.get("/api/ping", (_req, res) => {
    const ping = process.env.PING_MESSAGE ?? "ping";
    res.json({ message: ping });
  });

  app.get("/api/demo", handleDemo);

  return app;
}

export function createServer() {
  const app = express();
  const server = http.createServer(app);

  setupApp(app, server);

  return server;
}

// Export io for use in other files if needed
export { io };
