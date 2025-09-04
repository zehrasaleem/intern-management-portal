import express from "express";
import axios from "axios";
import querystring from "querystring";

const router = express.Router();

router.get("/google/callback", async (req, res) => {
  const code = req.query.code;

  try {
    // Exchange code for tokens
    const { data } = await axios.post("https://oauth2.googleapis.com/token", querystring.stringify({
      code,
      client_id: process.env.GOOGLE_CLIENT_ID,
      client_secret: process.env.GOOGLE_CLIENT_SECRET,
      redirect_uri: "http://localhost:5000/auth/google/callback",
      grant_type: "authorization_code",
    }), {
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
    });

    // Get user info
    const userInfo = await axios.get("https://www.googleapis.com/oauth2/v2/userinfo", {
      headers: { Authorization: `Bearer ${data.access_token}` },
    });

    console.log("✅ Google user:", userInfo.data);

    res.json({ user: userInfo.data });

  } catch (err) {
    console.error("❌ Google OAuth error:", err.response?.data || err.message);
    res.status(500).send("Google login failed");
  }
});

export default router;
