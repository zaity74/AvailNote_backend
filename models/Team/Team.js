import mongoose from "mongoose";
import snapshotPlugin from "../../middlewares/snapshotPlugin.js";

const TeamSchema = new mongoose.Schema({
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
    default: null,
  },
}, {
  collection: "teams",
  timestamps: true,
  autoCreate: true,
  autoIndex: true,
});

// Unicité logique: (name, country) insensible à la casse
TeamSchema.index(
  { name: 1, country: 1 },
  { unique: true, collation: { locale: "en", strength: 2 } }
);

// Snapshot
TeamSchema.plugin(snapshotPlugin, {
  entity: "team",
  pick: ["name", "country", "logo_url", "createdAt", "updatedAt"],
});

const Team = mongoose.models.Team || mongoose.model('Team', TeamSchema);

export default Team;
