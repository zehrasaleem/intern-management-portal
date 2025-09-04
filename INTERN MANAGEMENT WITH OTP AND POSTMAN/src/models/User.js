import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true },

    // Google ID for social login (optional)
    googleId: { type: String, default: undefined, index: true },

    // Password required only if no googleId exists
    password: {
      type: String,
      required: function () {
        return !this.googleId;
      },
    },

    isVerified: { type: Boolean, default: false },
    otp: { type: String },
    otpExpires: { type: Date },
  },
  { timestamps: true }
);

// Prevent duplicate googleId errors when it's missing
userSchema.index(
  { googleId: 1 },
  { unique: true, partialFilterExpression: { googleId: { $type: "string" } } }
);


export default mongoose.model("User", userSchema);
