import mongoose from "mongoose";
import snapshotPlugin from "../../middlewares/snapshotPlugin.js";

const LeagueSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 120,
    },
    country: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 80,
      set: (v) => (v ? v.trim() : v),
    },
    logo_url: {
      type: String,
      trim: true,
      maxlength: 255,
      validate: {
        validator: (v) =>
          !v || /^https?:\/\/[^\s]+$/.test(v),
        message: "logo_url doit être une URL valide",
      },
    },
  },
  {
    collection: "leagues",
    timestamps: true,
  }
);

// Unicité logique: (name, country) insensible à la casse
LeagueSchema.index(
  { name: 1, country: 1 },
  { unique: true, collation: { locale: "en", strength: 2 } }
);

// Plugin de snapshot
LeagueSchema.plugin(snapshotPlugin, {
  entity: "league",
  pick: ["name", "country", "logo_url", "createdAt", "updatedAt"],
});

export default mongoose.model("League", LeagueSchema);
