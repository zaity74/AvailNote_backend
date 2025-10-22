import mongoose from "mongoose";

const FollowedSchema = new mongoose.Schema(
  {
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    entity_id: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      index: true,
    },
    entity_type: {
      type: String,
      enum: ["player", "team"],
      required: true,
    },
    notes: { type: String, trim: true, maxlength: 300 },
  },
  { timestamps: true }
);

/**
 * Empêche un utilisateur de suivre deux fois la même entité
 */
FollowedSchema.index({ user_id: 1, entity_id: 1, entity_type: 1 }, { unique: true });

/**
 * Middleware pré-validation
 * - vérifie que l’entité_type correspond bien à un ObjectId valide
 * - future extension possible : vérifier existence de la Team/Player
 */
FollowedSchema.pre("validate", function (next) {
  if (!["player", "team"].includes(this.entity_type)) {
    return next(new Error("Type d'entité invalide. Doit être 'player' ou 'team'."));
  }
  next();
});

export default mongoose.model("Followed", FollowedSchema);
