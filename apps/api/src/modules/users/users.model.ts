import mongoose, { type HydratedDocumentFromSchema } from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: [2, "Name must be at least 2 characters long"],
      maxlength: [50, "Name cannot exceed 50 characters"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [6, "Password must be at least 6 characters long"],
      select: false,
    },
    role: {
      type: String,
      enum: ["admin", "user", "agent"],
      default: "user",
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    lastLogin: {
      type: Date,
      default: null,
    },
    refreshTokens: [
      {
        token: String,
        createdAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    passwordResetToken: String,
    passwordResetExpires: Date,
  },
  {
    timestamps: true,
    toJSON: {
      transform: function (_doc, ret: Record<string, unknown>) {
        delete ret.password;
        delete ret.refreshTokens;
        delete ret.passwordResetToken;
        delete ret.passwordResetExpires;
        delete ret.__v;
        return ret;
      },
    },
    methods: {
      // Compare password method
      async comparePassword(candidatePassword: string): Promise<boolean> {
        return await bcrypt.compare(candidatePassword, this.password);
      },

      // Add refresh token method
      addRefreshToken(token: string) {
        this.refreshTokens.push({ token });
        // Keep only last 5 refresh tokens
        if (this.refreshTokens.length > 5) {
          this.refreshTokens.splice(0, this.refreshTokens.length - 5);
        }
        return this.save();
      },

      // Remove refresh token method
      removeRefreshToken(token: string) {
        this.set(
          "refreshTokens",
          this.refreshTokens.filter((t) => t.token !== token),
        );
        return this.save();
      },

      // Clear all refresh tokens
      clearRefreshTokens() {
        this.set("refreshTokens", []);
        return this.save();
      },
    },
  },
);

// Index for performance (email already has unique: true index)
userSchema.index({ role: 1 });
userSchema.index({ isActive: 1 });

// Hash password before saving
userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;

  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
});

export type UserDocument = HydratedDocumentFromSchema<typeof userSchema>;
export type UserRole = "admin" | "user" | "agent";

const User = mongoose.model("User", userSchema);
export default User;
