import jwt from "jsonwebtoken";
import User from "../models/User.js";
import bcrypt from "bcryptjs";

function signToken(user) {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error("JWT_SECRET not configured");
  }

  return jwt.sign(
    {
      userId: user._id.toString(),
      role: user.role,
      name: user.name,
      email: user.email,
    },
    secret,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || "7d",
    }
  );
}

// ================= REGISTER =================
export async function register(req, res) {
  try {
    console.log("=================================");
    console.log("Register Request Body:", req.body);

    const { name, email, password, role } = req.body || {};

    if (!name || !email || !password || !role) {
      return res.status(400).json({
        error: "Missing required fields",
      });
    }

    if (!["Officer", "Admin"].includes(role)) {
      return res.status(400).json({
        error: "Invalid role",
      });
    }

    if (String(password).length < 6) {
      return res.status(400).json({
        error: "Password must be at least 6 characters",
      });
    }

    const normalizedEmail = String(email).toLowerCase().trim();

    const existing = await User.findOne({
      email: normalizedEmail,
    });

    if (existing) {
      return res.status(409).json({
        error: "Email Already Exists",
      });
    }

    const user = await User.create({
      name: String(name).trim(),
      email: normalizedEmail,
      password,
      role,
    });

    console.log("✅ User Registered:", user.email);

    return res.status(201).json({
      message: "Registration Successful",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    console.error("========== REGISTER ERROR ==========");
    console.error(err);

    if (err?.code === 11000) {
      return res.status(409).json({
        error: "Email Already Exists",
      });
    }

    return res.status(500).json({
      error: err.message,
      stack: err.stack,
    });
  }
}

// ================= LOGIN =================
export async function login(req, res) {
  try {
    const { email, password } = req.body || {};

    console.log("=================================");
    console.log("Login Request Body:", req.body);

    if (!email || !password) {
      return res.status(400).json({
        error: "Missing credentials",
      });
    }

    const user = await User.findOne({
      email: String(email).toLowerCase().trim(),
    }).select("+password");

    console.log("User Found:", user);

    if (!user) {
      console.log("❌ User not found");
      return res.status(401).json({
        error: "Invalid Credentials",
      });
    }

    console.log("Entered Password:", password);
    console.log("Stored Password Hash:", user.password);

    const isMatch = await bcrypt.compare(password, user.password);

    console.log("Password Match:", isMatch);

    if (!isMatch) {
      console.log("❌ Password does not match");
      return res.status(401).json({
        error: "Invalid Credentials",
      });
    }

    // Account disabled by admin
    if (user && user.isActive === false) {
      return res.status(403).json({
        error: "Your account has been disabled by the administrator.",
      });
    }

    const token = signToken(user);

    console.log("✅ Login Successful");


    return res.status(200).json({
      message: "Login Successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    console.error("========== LOGIN ERROR ==========");
    console.error(err);

    return res.status(500).json({
      error: err.message,
      stack: err.stack,
    });
  }
}

// ================= LOGOUT =================
export async function logout(req, res) {
  return res.json({
    success: true,
  });
}

// ================= PROFILE =================
export async function getProfile(req, res) {
  try {
    const { userId, name, email, role } = req.user || {};

    if (!userId) {
      return res.status(401).json({
        error: "Unauthorized",
      });
    }

    return res.json({
      user: {
        id: userId,
        name,
        email,
        role,
      },
    });
  } catch (err) {
    console.error(err);

    return res.status(401).json({
      error: "Unauthorized",
    });
  }
}