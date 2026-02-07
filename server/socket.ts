import { Server as SocketIOServer, Socket } from "socket.io";
import { Message } from "./models/Message";

const activeUsers = new Map<string, string>();
let io: SocketIOServer | null = null;

export function setupSocket(ioInstance: SocketIOServer) {
  io = ioInstance;

  io.on("connection", (socket: Socket) => {
    console.log("🔌 Socket connected:", socket.id);

    // User joins chat
    socket.on("user:join", (userId: string) => {
      console.log("👤 User joined:", userId);
      activeUsers.set(userId, socket.id);
      io!.emit("users:online", Array.from(activeUsers.keys()));
    });

    // Send message
    socket.on("message:send", async (data) => {
      try {
        console.log("💬 Message received:", data);
        const { conversationId, senderId, senderName, content } = data;

        // Save message to database
        const message = new Message({
          conversationId,
          senderId,
          senderName,
          content,
        });

        await message.save();

        console.log("✅ Message saved:", message._id);

        // Broadcast message to all connected clients
        io!.emit("message:new", {
          _id: message._id,
          id: message._id.toString(),
          conversationId,
          senderId,
          senderName,
          content,
          createdAt: message.createdAt,
        });
      } catch (error) {
        console.error("❌ Error saving message:", error);
        socket.emit("error", { message: "Failed to save message" });
      }
    });

    // User types indicator
    socket.on("message:typing", (data) => {
      socket.broadcast.emit("message:userTyping", data);
    });

    socket.on("message:stopTyping", (data) => {
      socket.broadcast.emit("message:userStopTyping", data);
    });

    // User disconnects
    socket.on("disconnect", () => {
      console.log("🔌 User disconnected:", socket.id);
      for (const [userId, socketId] of activeUsers.entries()) {
        if (socketId === socket.id) {
          activeUsers.delete(userId);
          break;
        }
      }
      io!.emit("users:online", Array.from(activeUsers.keys()));
    });
  });
}

export function getIO() {
  return io;
}
