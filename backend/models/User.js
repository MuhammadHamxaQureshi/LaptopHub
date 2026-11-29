import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  fullName: { type: String, required: true, trim: true, minlength: 2 },
  email: { type: String, required: true, trim: true, lowercase: true, unique: true },
  password: { type: String, required: true, select: false },
  accountType: {
    type: String,
    required: true,
    enum: ["Customer", "Shop Owner", "Admin"],
  },
  phoneNumber: { type: String, trim: true },
  city: { type: String, trim: true },
}, { timestamps: true });

const User = mongoose.model("User", userSchema);

export default User;
