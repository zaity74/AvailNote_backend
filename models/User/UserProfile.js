
import mongoose from "mongoose";

const UserProfileSchema = new mongoose.Schema(
  {
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },

    // --- Avatar (URL d'image web) ---
    avatar_url: {
      type: String,
      trim: true,
      maxlength: 255,
      validate: {
        validator: (v) =>
          !v || /^https?:\/\/[^\s]+\.(jpg|jpeg|png|gif|webp|svg)$/i.test(v),
        message:
          "avatar_url doit être une URL valide pointant vers une image (.jpg, .png, .gif, .webp, .svg).",
      },
    },

    // --- Infos recruteur ---
    organization_name: { type: String, trim: true, maxlength: 120 },
    organization_role: { type: String, trim: true, maxlength: 80 },
    employee_count: { type: Number, min: 1, max: 100000 },

    // --- Reporting ---
    reporting_ids: [
      { type: mongoose.Schema.Types.ObjectId, ref: "Reporting" },
    ],

    // --- Suivis ---
    followed_players_count: { type: Number, default: 0 },
    followed_teams_count: { type: Number, default: 0 },

    // --- Infos additionnelles ---
    phone: { type: String, trim: true, match: [/^[0-9+\-\s]+$/, "Numéro invalide"] },
    location: { type: String, trim: true, maxlength: 120 },
    bio: { type: String, trim: true, maxlength: 500 },
  },
  { timestamps: true }
);

/** Validation automatique : cohérence des infos recruteur */
UserProfileSchema.pre("validate", function (next) {
  if (!this.organization_name && this.organization_role) {
    return next(
      new Error("organization_name est requis si organization_role est renseigné.")
    );
  }
  next();
});

export default mongoose.model("UserProfile", UserProfileSchema);
