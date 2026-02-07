import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { MessageSquare, Send, LogOut, Loader2 } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { connectSocket, disconnectSocket, getSocket } from "@/lib/socket";

interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  content: string;
  createdAt: string;
}

export default function Chat() {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [loading, setLoading] = useState(true);
  const [onlineUsers, setOnlineUsers] = useState<string[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const socketRef = useRef<any>(null);

  // Redirect if not authenticated
  useEffect(() => {
    if (!token || !user) {
      navigate("/login");
      return;
    }

    // Connect to Socket.IO
    try {
      const socket = connectSocket(token);
      socketRef.current = socket;

      // Notify server that user is online
      socket.emit("user:join", user.id);

      // Load message history from server
      const loadMessages = async () => {
        try {
          const res = await fetch("/api/messages?conversationId=general", {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });
          if (res.ok) {
            const msgs = await res.json();
            setMessages(msgs);
          }
        } catch (error) {
          console.error("Failed to load messages:", error);
        } finally {
          setLoading(false);
        }
      };

      loadMessages();

      // Listen for messages
      socket.on("message:new", (message: Message) => {
        setMessages((prev) => [...prev, message]);
      });

      // Listen for online users
      socket.on("users:online", (users: string[]) => {
        setOnlineUsers(users);
      });

      return () => {
        socket.off("message:new");
        socket.off("users:online");
      };
    } catch (error) {
      console.error("Failed to connect socket:", error);
      setLoading(false);
    }
  }, [token, user, navigate]);

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();

    if (!inputValue.trim() || !socketRef.current) return;

    const socket = getSocket();
    if (socket) {
      socket.emit("message:send", {
        conversationId: "general",
        senderId: user?.id,
        senderName: user?.username,
        content: inputValue.trim(),
      });

      setInputValue("");
    }
  };

  const handleLogout = () => {
    disconnectSocket();
    logout();
    navigate("/");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-8 h-8 text-primary animate-spin" />
          <p className="text-muted-foreground">Connecting to chat...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-background flex flex-col">
      {/* Header */}
      <div className="chat-header px-4 sm:px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <MessageSquare className="w-6 h-6 text-primary" />
          <div>
            <h1 className="text-xl font-bold text-foreground">ChatFlow</h1>
            <p className="text-xs text-muted-foreground">
              {onlineUsers.length} {onlineUsers.length === 1 ? "user" : "users"} online
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden sm:block text-right">
            <p className="text-sm font-medium text-foreground">{user?.username}</p>
            <p className="text-xs text-muted-foreground">{user?.email}</p>
          </div>

          <button
            onClick={handleLogout}
            className="p-2 hover:bg-secondary rounded-lg transition text-muted-foreground hover:text-foreground"
            title="Logout"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Messages Container */}
      <div className="chat-messages">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
            <MessageSquare className="w-12 h-12 opacity-20 mb-4" />
            <p>No messages yet. Start the conversation!</p>
          </div>
        )}

        {messages.map((message) => {
          const isOwn = message.senderId === user?.id;
          const messageId = (message as any)._id || message.id;

          return (
            <div
              key={messageId}
              className={`flex ${isOwn ? "justify-end" : "justify-start"} animate-slide-in`}
            >
              <div className={isOwn ? "message-sent" : "message-received"}>
                <p className="text-xs opacity-70 mb-1">{message.senderName}</p>
                <p className="break-words">{message.content}</p>
                <p className="text-xs opacity-60 mt-1">
                  {new Date(message.createdAt).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </div>
            </div>
          );
        })}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <form onSubmit={handleSendMessage} className="input-area px-4 sm:px-6 py-4">
        <div className="flex gap-3">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Type a message..."
            className="flex-1 px-4 py-3 bg-input border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent text-foreground placeholder:text-muted-foreground"
          />
          <button
            type="submit"
            disabled={!inputValue.trim()}
            className="p-3 bg-primary text-primary-foreground rounded-xl hover:bg-primary/90 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
            title="Send message"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </form>
    </div>
  );
}
