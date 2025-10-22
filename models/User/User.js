// models/user/User.js
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const UserSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Email invalide"],
    },
    password: {
      type: String,
      required: true,
      minlength: 8,
      select: false, 
    },
    role: {
      type: String,
      enum: ["admin", "recruiter"],
      default: "recruiter",
    },
    is_active: { type: Boolean, default: true },
    last_login: { type: Date },
  },
  { timestamps: true }
);

/** Hash du mot de passe avant sauvegarde */
UserSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

/** Comparaison du mot de passe */
UserSchema.methods.comparePassword = async function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

export default mongoose.model("User", UserSchema);
