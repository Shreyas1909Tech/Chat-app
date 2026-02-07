import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/chat-app";
let isConnected = false;

export async function connectDB() {
  if (isConnected) {
    return;
  }

  try {
    await mongoose.connect(MONGODB_URI);
    isConnected = true;
    console.log("✅ MongoDB connected successfully");
  } catch (error) {
    console.warn(
      "⚠️  MongoDB connection failed. Running in limited mode.",
      error instanceof Error ? error.message : error
    );
    // In development, we allow the app to run without MongoDB
    // In production, this would be a fatal error
    if (process.env.NODE_ENV === "production") {
      process.exit(1);
    }
  }
}

export function isMongoDBConnected() {
  return isConnected;
}

export default mongoose;
