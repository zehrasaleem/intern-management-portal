import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    googleId: { type: String, default: undefined }, // <- no index:true here
    password: {
      type: String,
      required: function () {
        return !this.googleId; // required only if no googleId exists
      },
    },
    isVerified: { type: Boolean, default: false },
    otp: { type: String },
    otpExpires: { type: Date },
  },
  { timestamps: true }
);

// single partial unique index for googleId
userSchema.index({ googleId: 1 }, { unique: true, partialFilterExpression: { googleId: { $type: "string" } } })
export default mongoose.model("User", userSchema);
