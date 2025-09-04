// import express from "express";
// import User from "../models/User.js";
// import crypto from "crypto";
// import nodemailer from "nodemailer";

// const router = express.Router();

// // ------------------- SIGNUP (first-time user) -------------------
// router.post("/signup", async (req, res) => {
//   try {
//     const { name, email, password } = req.body;

//     // Check if user already exists
//     let user = await User.findOne({ email });
//     if (user) return res.status(400).json({ message: "User already exists" });

//     // Generate 6-digit OTP
//     const otp = crypto.randomInt(100000, 999999).toString();

//     // Create new user with OTP
//     user = new User({
//       name,
//       email,
//       password,
//       isVerified: false,
//       otp,
//       otpExpires: Date.now() + 10 * 60 * 1000, // OTP expires in 10 minutes
//     });

//     await user.save();

//     // Send OTP email
//     const transporter = nodemailer.createTransport({
//       service: "Gmail",
//       auth: {
//         user: "YOUR_EMAIL@gmail.com", // replace with your email
//         pass: "YOUR_EMAIL_PASSWORD",   // replace with app password
//       },
//     });

//     await transporter.sendMail({
//       from: '"Your App" <YOUR_EMAIL@gmail.com>',
//       to: email,
//       subject: "Verify your account",
//       text: `Hello ${name}, your OTP code is: ${otp}`,
//     });

//     res.status(201).json({ message: "OTP sent to your email" });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ error: "Signup failed" });
//   }
// });

// // ------------------- VERIFY OTP -------------------
// router.post("/verify-otp", async (req, res) => {
//   try {
//     const { email, otp } = req.body;

//     const user = await User.findOne({ email });
//     if (!user) return res.status(400).json({ message: "User not found" });
//     if (user.isVerified) return res.status(400).json({ message: "User already verified" });

//     if (user.otp !== otp || user.otpExpires < Date.now()) {
//       return res.status(400).json({ message: "Invalid or expired OTP" });
//     }

//     user.isVerified = true;
//     user.otp = null;
//     user.otpExpires = null;
//     await user.save();

//     res.json({ message: "User verified successfully" });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ error: "OTP verification failed" });
//   }
// });

// // ------------------- LOGIN (only verified users) -------------------
// router.post("/login", async (req, res) => {
//   try {
//     const { email, password } = req.body;

//     const user = await User.findOne({ email });
//     if (!user || user.password !== password) {
//       return res.status(400).json({ message: "Invalid credentials" });
//     }

//     if (!user.isVerified) {
//       return res.status(400).json({ message: "Please verify your email first" });
//     }

//     res.json({ message: "Login successful", user });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ error: "Login failed" });
//   }
// });

// // ------------------- GET ALL USERS -------------------
// router.get("/", async (req, res) => {
//   try {
//     const users = await User.find();
//     res.json(users);
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ error: "Failed to fetch users" });
//   }
// });

// export default router;

import express from "express";
import User from "../models/User.js";
import crypto from "crypto";

const router = express.Router();

// ------------------- SIGNUP (first-time user, console OTP for testing) -------------------
router.post("/signup", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Check if user already exists
    let user = await User.findOne({ email });
    if (user) return res.status(400).json({ message: "User already exists" });

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    // Create new user with OTP
    user = new User({
      name,
      email,
      password,
      isVerified: false,
      otp,
      otpExpires: Date.now() + 10 * 60 * 1000, // OTP expires in 10 minutes
    });

    await user.save();

    // Log OTP to console for testing
    console.log(`OTP for ${email} is: ${otp}`);

    res.status(201).json({
      message: "Signup successful. Check server console for OTP (testing mode).",
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Signup failed" });
  }
});

// ------------------- VERIFY OTP -------------------
router.post("/verify-otp", async (req, res) => {
  try {
    const { email, otp } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "User not found" });
    if (user.isVerified) return res.status(400).json({ message: "User already verified" });

    if (user.otp !== otp || user.otpExpires < Date.now()) {
      return res.status(400).json({ message: "Invalid or expired OTP" });
    }

    user.isVerified = true;
    user.otp = null;
    user.otpExpires = null;
    await user.save();

    res.json({ message: "User verified successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "OTP verification failed" });
  }
});

// ------------------- LOGIN (only verified users) -------------------
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user || user.password !== password) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    if (!user.isVerified) {
      return res.status(400).json({ message: "Please verify your email first" });
    }

    res.json({ message: "Login successful", user });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Login failed" });
  }
});

// ------------------- GET ALL USERS -------------------
router.get("/", async (req, res) => {
  try {
    const users = await User.find();
    res.json(users);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch users" });
  }
});

export default router;

