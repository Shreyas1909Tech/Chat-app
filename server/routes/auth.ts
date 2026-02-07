import { RequestHandler } from "express";
import { User } from "../models/User";
import { generateToken } from "../middleware/auth";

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

export const register: RequestHandler = async (req, res) => {
  try {
    const { email, username, password, confirmPassword } =
      req.body as RegisterBody;

    console.log("📝 Register attempt:", { email, username });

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
    const existingUser = await User.findOne({
      $or: [{ email }, { username }],
    });

    if (existingUser) {
      console.log("❌ User already exists:", { email, username });
      return res.status(400).json({ message: "Email or username already taken" });
    }

    // Create user
    const user = new User({ email, username, password });
    await user.save();

    console.log("✅ User registered successfully:", user._id);

    // Generate token
    const token = generateToken(user._id.toString());

    res.status(201).json({
      message: "User registered successfully",
      user: {
        id: user._id,
        email: user.email,
        username: user.username,
      },
      token,
    });
  } catch (error) {
    console.error("❌ Register error:", error);
    res.status(500).json({ message: "Registration failed" });
  }
};

export const login: RequestHandler = async (req, res) => {
  try {
    const { email, password } = req.body as LoginBody;

    console.log("🔑 Login attempt:", { email });

    // Validation
    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "Email and password are required" });
    }

    // Find user
    const user = await User.findOne({ email });

    if (!user) {
      console.log("❌ User not found:", { email });
      return res.status(401).json({ message: "Invalid credentials" });
    }

    console.log("👤 User found:", { email, username: user.username });

    // Check password
    const isPasswordValid = await user.comparePassword(password);

    if (!isPasswordValid) {
      console.log("❌ Invalid password for user:", { email });
      return res.status(401).json({ message: "Invalid credentials" });
    }

    console.log("✅ Login successful:", user._id);

    // Generate token
    const token = generateToken(user._id.toString());

    res.json({
      message: "Login successful",
      user: {
        id: user._id,
        email: user.email,
        username: user.username,
      },
      token,
    });
  } catch (error) {
    console.error("❌ Login error:", error);
    res.status(500).json({ message: "Login failed" });
  }
};

export const getCurrentUser: RequestHandler = async (req: any, res) => {
  try {
    const user = await User.findById(req.userId);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({
      id: user._id,
      email: user.email,
      username: user.username,
    });
  } catch (error) {
    console.error("Get current user error:", error);
    res.status(500).json({ message: "Failed to fetch user" });
  }
};
