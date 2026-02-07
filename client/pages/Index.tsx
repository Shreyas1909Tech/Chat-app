import { Link } from "react-router-dom";
import { MessageSquare, Lock, Zap, Users } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export default function Index() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-secondary flex flex-col">
      {/* Header */}
      <header className="border-b border-border bg-background/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MessageSquare className="w-8 h-8 text-primary" />
            <span className="text-xl font-bold text-foreground">ChatFlow</span>
          </div>
          <nav className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-sm text-muted-foreground hover:text-foreground transition">
              Features
            </a>
            <a href="#about" className="text-sm text-muted-foreground hover:text-foreground transition">
              About
            </a>
          </nav>
          <div className="flex items-center gap-3">
            {user ? (
              <>
                <span className="text-sm text-muted-foreground">
                  Welcome, <span className="font-semibold text-foreground">{user.username}</span>
                </span>
                <Link
                  to="/chat"
                  className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition font-medium text-sm"
                >
                  Open Chat
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-4 py-2 text-primary hover:bg-primary/10 rounded-lg transition font-medium text-sm"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition font-medium text-sm"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 flex flex-col justify-center items-center text-center w-full">
        <div className="max-w-3xl">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-6 leading-tight">
            Real-Time Messaging Made Simple
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground mb-8">
            Connect instantly with friends and teams. ChatFlow brings you modern, secure, and lightning-fast messaging.
          </p>

          {!user && (
            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
              <Link
                to="/register"
                className="px-8 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition font-semibold text-lg inline-block"
              >
                Start Free Now
              </Link>
              <Link
                to="/login"
                className="px-8 py-3 bg-secondary text-secondary-foreground rounded-lg hover:bg-secondary/80 transition font-semibold text-lg inline-block"
              >
                Sign In
              </Link>
            </div>
          )}

          {/* Features Grid */}
          <div id="features" className="grid md:grid-cols-3 gap-8 mt-16">
            <div className="bg-card rounded-xl p-8 border border-border">
              <Zap className="w-10 h-10 text-primary mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-foreground mb-2">
                Lightning Fast
              </h3>
              <p className="text-muted-foreground">
                Messages delivered in real-time with Socket.IO for instant communication.
              </p>
            </div>

            <div className="bg-card rounded-xl p-8 border border-border">
              <Lock className="w-10 h-10 text-primary mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-foreground mb-2">
                Secure Auth
              </h3>
              <p className="text-muted-foreground">
                JWT-based authentication with bcrypt password hashing for your safety.
              </p>
            </div>

            <div className="bg-card rounded-xl p-8 border border-border">
              <Users className="w-10 h-10 text-primary mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-foreground mb-2">
                Stay Connected
              </h3>
              <p className="text-muted-foreground">
                Message history stored in MongoDB so you never lose your conversations.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-background/80 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-center text-sm text-muted-foreground">
          <p>ChatFlow © 2024. Built with React, Node.js, and MongoDB.</p>
        </div>
      </footer>
    </div>
  );
}
