import mongoose from "mongoose";

let isConnected = false;
let connectingPromise: Promise<void> | null = null;

export async function connectMongo(): Promise<void> {
  // Already connected and healthy
  if (isConnected && mongoose.connection.readyState === 1) return;

  // Deduplicate concurrent connection attempts
  if (connectingPromise) return connectingPromise;

  connectingPromise = (async () => {
    const uri = process.env.MONGODB_URI;
    if (!uri) {
      throw new Error("MONGODB_URI environment variable is not set");
    }

    // Reset stale connection
    if (mongoose.connection.readyState !== 0) {
      try { await mongoose.disconnect(); } catch (_) {}
    }

    try {
      await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 20000,
        connectTimeoutMS: 20000,
        socketTimeoutMS: 45000,
        maxPoolSize: 5,
      });
      isConnected = true;
      console.log("[MongoDB] Connected to Atlas successfully");
    } catch (error) {
      isConnected = false;
      console.error("[MongoDB] Connection failed:", error);
      throw error;
    } finally {
      connectingPromise = null;
    }

    mongoose.connection.on("disconnected", () => {
      isConnected = false;
      connectingPromise = null;
      console.warn("[MongoDB] Disconnected — will reconnect on next request");
    });

    mongoose.connection.on("error", (err) => {
      console.error("[MongoDB] Error:", err);
    });
  })();

  return connectingPromise;
}

export { mongoose };
