const express = require("express");
const { MongoClient } = require("mongodb");
const cors = require("cors");
const path = require("path");
const nodemailer = require("nodemailer");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Configuration
const MONGO_URL = "mongodb://127.0.0.1:27017";
const DB_NAME = "ReactsignupDB";
let usersCollection;

// Connect MongoDB
async function connectDB() {
  try {
    const client = new MongoClient(MONGO_URL);

    await client.connect();

    console.log("✅ MongoDB Connected Successfully");

    const db = client.db(DB_NAME);

    usersCollection = db.collection("users");
  } catch (error) {
    console.error("❌ MongoDB Connection Error:", error);
    process.exit(1);
  }
}

connectDB();

// =========================Root Routes======================//
app.get("/", (req, res) => {
  res.send("✅ Server Running Successfully");
});

app.get("/api/users", async (req, res) => {
  try {
    const users = await usersCollection.find().toArray();

    res.json(users);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch users",
    });
  }
});

// =========================
// Signup
// =========================
app.post("/api/signup", async (req, res) => {
  try {
    const { name, phone, email, password } = req.body;

    // Validation
    if (!name || !phone || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters",
      });
    }

    // Check Existing User
    const existingUser = await usersCollection.findOne({
      email,
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "User already exists",
      });
    }

    // Save User
    await usersCollection.insertOne({
      name,
      phone,
      email,
      password,
      createdAt: new Date(),
    });

    res.status(201).json({
      success: true,
      message: "Account created successfully",
    });
  } catch (error) {
    console.error("Signup Error:", error);

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
});

// =========================
// Login
// =========================
app.post("/api/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validation
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    // Find User
    const user = await usersCollection.findOne({
      email: email,
      password: password,
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Email or Password not Matched",
      });
    }

    res.json({
      success: true,
      message: "Login successful",

      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
      },
    });
  } catch (error) {
    console.error("Login Error:", error);

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
});

// =========================
// Dashboard API
// =========================
app.get("/api/user", async (req, res) => {
  try {
    const { email } = req.query;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email is required",
      });
    }

    const user = await usersCollection.findOne(
      { email },
      {
        projection: {
          _id: 1,
          name: 1,
          email: 1,
          phone: 1,
        },
      }
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
      },
    });
  } catch (error) {
    console.error("Dashboard API Error:", error);

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
});

// ===================================================
// PART 2 STARTS FROM HERE:
// Nodemailer Setup
// OTP Storage
// /api/send-otp
// /api/verify-otp
// /api/reset-password
// Catch-all Route
// app.listen()
// ===================================================


// =========================
// Nodemailer Setup
// =========================
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS, // Gmail App Password
  },
});

// Verify transporter
transporter.verify((error, success) => {
  if (error) {
    console.log("❌ Email Configuration Error:", error);
  } else {
    console.log("✅ Email Server Ready");
  }
});

// =========================
// OTP Storage
// =========================
const otpStore = {};

// SEND OTP
app.post("/api/send-otp", async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email is required",
      });
    }

    // Check user exists
    const user = await usersCollection.findOne({ email });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Email is not registered",
      });
    }

    // Generate 4-digit OTP
    const otp = String(
      Math.floor(1000 + Math.random() * 9000)
    );

    // Save OTP
    otpStore[email] = {
      otp,
      expires: Date.now() + 2 * 60 * 1000, // 2 Minutes
      verified: false,
    };

    // Send Mail
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: "Password Reset OTP",

      html: `
        <div style="font-family:Arial,sans-serif">

          <h2>Password Reset Request</h2>

          <p>Hello <b>${user.name}</b>,</p>

          <p>Your OTP is:</p>

          <h1 style="color:#0d6efd;">
            ${otp}
          </h1>

          <p>This OTP will expire in <b>2 minutes</b>.</p>

          <hr>

          <small>
            If you didn't request a password reset, please ignore this email.
          </small>

        </div>
      `,
    });

    res.json({
      success: true,
      message: "OTP sent successfully",
    });
  } catch (error) {
    console.error("Send OTP Error:", error);

    res.status(500).json({
      success: false,
      message: "Server Error 9999",
    });
  }
});

// =====================================================
// VERIFY OTP
// =====================================================
app.post("/api/verify-otp", (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({
        success: false,
        message: "Email and OTP are required",
      });
    }

    const otpData = otpStore[email];

    if (!otpData) {
      return res.status(400).json({
        success: false,
        message: "OTP not found",
      });
    }

    // Expired
    if (Date.now() > otpData.expires) {
      delete otpStore[email];

      return res.status(400).json({
        success: false,
        message: "OTP expired",
      });
    }

    // Wrong OTP
    if (otp !== otpData.otp) {
      return res.status(400).json({
        success: false,
        message: "Invalid OTP",
      });
    }

    otpStore[email].verified = true;

    res.json({
      success: true,
      message: "OTP verified successfully",
    });
  } catch (error) {
    console.error("Verify OTP Error:", error);

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
});

// =====================================================
// RESET PASSWORD
// =====================================================
app.post("/api/reset-password", async (req, res) => {
  try {
    const { email, newPassword } = req.body;

    if (!email || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "Email and new password are required",
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters",
      });
    }

    const otpData = otpStore[email];

    if (!otpData || !otpData.verified) {
      return res.status(400).json({
        success: false,
        message: "Please verify OTP first",
      });
    }

    // Check expiry again
    if (Date.now() > otpData.expires) {
      delete otpStore[email];

      return res.status(400).json({
        success: false,
        message: "OTP expired",
      });
    }

    // Check user exists
    const user = await usersCollection.findOne({ email });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Update password
    await usersCollection.updateOne(
      { email },
      {
        $set: {
          password: newPassword,
          updatedAt: new Date(),
        },
      }
    );

    // Remove OTP
    delete otpStore[email];

    res.json({
      success: true,
      message: "Password reset successfully",
    });
  } catch (error) {
    console.error("Reset Password Error:", error);

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
});


app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});