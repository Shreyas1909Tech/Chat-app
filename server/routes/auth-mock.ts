import { RequestHandler } from "express";
import bcryptjs from "bcryptjs";
import { generateToken } from "../middleware/auth";

// In-memory storage for demo (will reset on server restart)
const demoUsers: Record<string, { id: string; email: string; username: string; password: string }> = {};
let userIdCounter = 1;

interface RegisterBody {
  email: string;
  username: string;
  password: string;
  confirmPassword: string;
}

interface LoginBody {
  email: string;
  password: string;
}

export const registerMock: RequestHandler = async (req, res) => {
  try {
    const { email, username, password, confirmPassword } =
      req.body as RegisterBody;

    // Validation
    if (!email || !username || !password || !confirmPassword) {
      return res.status(400).json({ message: "All fields are required" });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({ message: "Passwords do not match" });
    }

    if (password.length < 6) {
      return res
        .status(400)
        .json({ message: "Password must be at least 6 characters" });
    }

    // Check if user exists
    const existingUser = Object.values(demoUsers).find(
      (u) => u.email === email || u.username === username
    );

    if (existingUser) {
      return res.status(400).json({ message: "Email or username already taken" });
    }

    // Create user
    const userId = `demo-${userIdCounter++}`;
    const hashedPassword = await bcryptjs.hash(password, 10);

    demoUsers[userId] = {
      id: userId,
      email,
      username,
      password: hashedPassword,
    };

    // Generate token
    const token = generateToken(userId);

    res.status(201).json({
      message: "User registered successfully (Demo Mode)",
      user: {
        id: userId,
        email,
        username,
      },
      token,
    });
  } catch (error) {
    console.error("Mock register error:", error);
    res.status(500).json({ message: "Registration failed" });
  }
};

export const loginMock: RequestHandler = async (req, res) => {
  try {
    const { email, password } = req.body as LoginBody;

    // Validation
    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "Email and password are required" });
    }

    // Find user
    const user = Object.values(demoUsers).find((u) => u.email === email);

    if (!user) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    // Check password
    const isPasswordValid = await bcryptjs.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    // Generate token
    const token = generateToken(user.id);

    res.json({
      message: "Login successful (Demo Mode)",
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
      },
      token,
    });
  } catch (error) {
    console.error("Mock login error:", error);
    res.status(500).json({ message: "Login failed" });
  }
};

export const getCurrentUserMock: RequestHandler = async (req: any, res) => {
  try {
    const user = demoUsers[req.userId];

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({
      id: user.id,
      email: user.email,
      username: user.username,
    });
  } catch (error) {
    console.error("Get current user error:", error);
    res.status(500).json({ message: "Failed to fetch user" });
  }
};
