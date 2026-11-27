import mongoose from "mongoose";

const sessionSchema = new mongoose.Schema(
  {
    refreshTokenHash: {
      type: String,
      required: true,
    },
    deviceInfo: {
      type: String,
      default: null,
    },
    ipAddress: {
      type: String,
      default: null,
    },
    expiresAt: {
      type: Date,
      required: true,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: true }
);

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: 2,
      maxlength: 100,
    },

    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
    },

    phone: {
      type: String,
      required: [true, "Phone number is required"],
      unique: true,
      trim: true,
    },

    passwordHash: {
      type: String,
      required: function () {
        return !this.isPasswordless;
      },
      select: false,
    },

    role: {
      type: String,
      enum: ["customer", "agent", "admin"],
      default: "customer",
    },

    isVerified: {
      type: Boolean,
      default: false,
    },

    emailVerified: {
      type: Boolean,
      default: false,
    },

    phoneVerified: {
      type: Boolean,
      default: false,
    },

    isPasswordless: {
      type: Boolean,
      default: false,
    },

    // OTP verification
    otpHash: {
      type: String,
      select: false,
    },

    otpExpiresAt: {
      type: Date,
    },

    otpAttempts: {
      type: Number,
      default: 0,
    },

    otpPurpose: {
      type: String,
      enum: [
        "registration",
        "login",
        "password-reset",
        "email-verification",
        "phone-verification",
      ],
    },

    otpLastSentAt: {
      type: Date,
    },

    // Login security
    loginAttempts: {
      type: Number,
      default: 0,
    },

    lockUntil: {
      type: Date,
      default: null,
    },

    lastLoginAt: {
      type: Date,
      default: null,
    },

    // Password reset
    passwordResetTokenHash: {
      type: String,
      select: false,
    },

    passwordResetExpiresAt: {
      type: Date,
    },

    // Refresh token / multiple device sessions
    sessions: {
      type: [sessionSchema],
      default: [],
      select: false,
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Useful indexes
userSchema.index({ role: 1 });
userSchema.index({ isVerified: 1 });

const User = mongoose.model("User", userSchema);

export default User;