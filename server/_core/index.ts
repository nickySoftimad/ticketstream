import "dotenv/config";
import express from "express";
import cookieParser from "cookie-parser";
import { createServer } from "http";
import { Server as SocketIOServer } from "socket.io";
import net from "net";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { appRouter } from "../routers";
import { createContext } from "./context";
import { loginRateLimiter } from "./rateLimit";
import { serveStatic, setupVite } from "./vite";
import { connectMongo } from "../mongo";
import { ChatSession } from "../models";
import { sendPushToRole } from "../push";
import { seedAdminAccount } from "../seedAdmin";

function isPortAvailable(port: number): Promise<boolean> {
  return new Promise(resolve => {
    const server = net.createServer();
    server.listen(port, () => {
      server.close(() => resolve(true));
    });
    server.on("error", () => resolve(false));
  });
}

async function findAvailablePort(startPort: number = 3000): Promise<number> {
  for (let port = startPort; port < startPort + 20; port++) {
    if (await isPortAvailable(port)) {
      return port;
    }
  }
  throw new Error(`No available port found starting from ${startPort}`);
}

/** Track unread counts per session for agents */
const unreadCounts: Map<string, number> = new Map();

export function getUnreadCounts(): Record<string, number> {
  return Object.fromEntries(unreadCounts);
}

async function startServer() {
  await seedAdminAccount();

  const app = express();
  // Behind a reverse proxy (Railway, Render, etc.) in production, trust the
  // first hop's X-Forwarded-For so rate limiting sees the real client IP.
  if (process.env.NODE_ENV === "production") {
    app.set("trust proxy", 1);
  }
  const server = createServer(app);

  // ── Socket.io setup ────────────────────────────────────────────────────────
  const io = new SocketIOServer(server, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"],
    },
    path: "/api/socket.io",
  });

  io.on("connection", (socket) => {
    const { sessionId, role } = socket.handshake.query as {
      sessionId?: string;
      role?: string;
    };

    if (sessionId) {
      socket.join(`session:${sessionId}`);
    }

    // Agent joins the global agent room to receive all new-message events
    if (role === "agent") {
      socket.join("agents");
    }

    socket.on("chat:message", async (data: {
      sessionId: string;
      text: string;
      sender: "customer" | "agent";
      senderName?: string;
    }) => {
      try {
        await connectMongo();
        const msg = {
          sender: data.sender,
          senderName: data.senderName ?? (data.sender === "agent" ? "Agent" : "Client"),
          text: data.text,
          createdAt: new Date(),
        };

        // Persist to MongoDB
        await ChatSession.findOneAndUpdate(
          { sessionId: data.sessionId },
          { $push: { messages: msg }, $set: { status: "active" } },
          { new: true }
        );

        // Increment unread count for agents when customer sends a message
        if (data.sender === "customer") {
          const current = unreadCounts.get(data.sessionId) ?? 0;
          unreadCounts.set(data.sessionId, current + 1);
          // Notify all agents of the new message + updated unread count
          io.to("agents").emit("chat:new_message", {
            sessionId: data.sessionId,
            message: msg,
            unreadCount: current + 1,
          });
          sendPushToRole("agent", {
            title: `Nouveau message — ${data.sessionId}`,
            body: `${msg.senderName} : ${msg.text.slice(0, 100)}`,
            url: "/chat",
          }).catch(console.error);
        }

        // Broadcast message to everyone in the session room
        io.to(`session:${data.sessionId}`).emit("chat:message", {
          sessionId: data.sessionId,
          message: msg,
        });
      } catch (err) {
        console.error("[Socket] chat:message error:", err);
        socket.emit("chat:error", { message: "Erreur lors de l'envoi du message" });
      }
    });

    socket.on("chat:typing", (data: { sessionId: string; sender: string }) => {
      socket.to(`session:${data.sessionId}`).emit("chat:typing", {
        sessionId: data.sessionId,
        sender: data.sender,
      });
    });

    socket.on("chat:read", (data: { sessionId: string }) => {
      // Agent marked session as read — reset unread count
      unreadCounts.set(data.sessionId, 0);
      io.to("agents").emit("chat:read", { sessionId: data.sessionId });
    });

    socket.on("disconnect", () => {
      // nothing to clean up
    });
  });

  // Expose io instance for use in routes if needed
  (app as any)._io = io;

  // Configure body parser with larger size limit for file uploads
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));
  app.use(cookieParser());

  // tRPC API
  app.use(
    "/api/trpc",
    loginRateLimiter,
    createExpressMiddleware({
      router: appRouter,
      createContext,
    })
  );

  // development mode uses Vite, production mode uses static files
  if (process.env.NODE_ENV === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  const preferredPort = parseInt(process.env.PORT || "3000");
  const port = await findAvailablePort(preferredPort);

  if (port !== preferredPort) {
    console.log(`Port ${preferredPort} is busy, using port ${port} instead`);
  }

  server.listen(port, () => {
    console.log(`Server running on http://localhost:${port}/`);
  });
}

startServer().catch(console.error);
