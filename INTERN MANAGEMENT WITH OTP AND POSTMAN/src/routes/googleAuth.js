import express from "express";
import axios from "axios";
import querystring from "querystring";
import User from "../models/User.js";  // 👈 import User model

const router = express.Router();

// Step 1: Redirect to Google's OAuth 2.0 consent screen
router.get("/google", (req, res) => {
  const redirectUrl =
    `https://accounts.google.com/o/oauth2/v2/auth?` +
    `client_id=${process.env.GOOGLE_CLIENT_ID}&` +
    `redirect_uri=http://localhost:5000/auth/google/callback&` +
    `response_type=code&` +
    `scope=openid%20email%20profile&` +
    `access_type=offline`;

  res.redirect(redirectUrl);
});

// Step 2: Handle callback
router.get("/google/callback", async (req, res) => {
  const code = req.query.code;
  if (!code) return res.status(400).send("No code returned from Google");

  try {
    // Exchange code for tokens
    const { data } = await axios.post(
      "https://oauth2.googleapis.com/token",
      querystring.stringify({
        code,
        client_id: process.env.GOOGLE_CLIENT_ID,
        client_secret: process.env.GOOGLE_CLIENT_SECRET,
        redirect_uri: "http://localhost:5000/auth/google/callback",
        grant_type: "authorization_code",
      }),
      { headers: { "Content-Type": "application/x-www-form-urlencoded" } }
    );

    // Get user info
    const { data: userInfo } = await axios.get(
      "https://www.googleapis.com/oauth2/v2/userinfo",
      { headers: { Authorization: `Bearer ${data.access_token}` } }
    );

    // Save/find user in MongoDB
    let user = await User.findOne({ googleId: userInfo.id });
    if (!user) {
      user = await User.create({
        googleId: userInfo.id,
        email: userInfo.email,
        name: userInfo.name,
        givenName: userInfo.given_name,
        familyName: userInfo.family_name,
        picture: userInfo.picture,
      });
      console.log("🆕 New user created:", user.email);
    } else {
      console.log("✅ Existing user found:", user.email);
    }

    // Return stored user
    res.json({ user });

  } catch (err) {
    console.error("❌ Google OAuth error:", err.response?.data || err.message);
    res.status(500).send("Google login failed");
  }
});

export default router;
