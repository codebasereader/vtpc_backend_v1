const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const { apiJson } = require("./plugins/apiJson");

const adminUserSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    role: { type: mongoose.Schema.Types.ObjectId, ref: "Role", required: true },
    passwordHash: { type: String, required: true },
    isActive: { type: Boolean, default: true },
    mustChangePassword: { type: Boolean, default: false },
    lastLoginAt: { type: Date, default: null },
    // Hashes of the last few previous passwords, so they can't be reused.
    passwordHistory: { type: [String], default: [] },
  },
  { timestamps: true }
);

const PASSWORD_HISTORY_SIZE = 5;

// True if the password matches the current one or any of the last few before it.
adminUserSchema.methods.hasUsedPassword = async function hasUsedPassword(password) {
  const hashes = [this.passwordHash, ...(this.passwordHistory || [])];
  for (const hash of hashes) {
    if (hash && (await bcrypt.compare(password, hash))) return true;
  }
  return false;
};

// Sets a new password and remembers the one it replaces.
adminUserSchema.methods.setPassword = async function setPassword(password) {
  const previous = [this.passwordHash, ...(this.passwordHistory || [])].filter(Boolean);
  this.passwordHistory = previous.slice(0, PASSWORD_HISTORY_SIZE);
  this.passwordHash = await bcrypt.hash(password, 12);
};

adminUserSchema.methods.verifyPassword = function verifyPassword(password) {
  return bcrypt.compare(password, this.passwordHash);
};

adminUserSchema.statics.verifyAgainst = function verifyAgainst(hash, password) {
  return bcrypt.compare(password, hash);
};

adminUserSchema.statics.hashPassword = function hashPassword(password) {
  return bcrypt.hash(password, 12);
};

apiJson(adminUserSchema, { keepTimestamps: true });

module.exports = mongoose.model("AdminUser", adminUserSchema);
