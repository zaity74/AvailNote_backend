import mongoose from "mongoose";

const NotesSchema = new mongoose.Schema(
  {
    technique: { type: Map, of: Number, default: {} },
    tactique: { type: Map, of: Number, default: {} },
    physique: { type: Map, of: Number, default: {} },
    psychologique: { type: Map, of: Number, default: {} },
    specifique: { type: Map, of: Number, default: {} },
  },
  { _id: false }
);


const KPISchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    value: { type: mongoose.Schema.Types.Mixed, required: true },
    unit: { type: String, trim: true, default: "" },
  },
  { _id: false }
);


const ReportingSchema = new mongoose.Schema(
  {
    player_id: { type: mongoose.Schema.Types.ObjectId, ref: "Player", required: true },
    author_id: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    team_id: { type: mongoose.Schema.Types.ObjectId, ref: "Team", required: true },

    club_name: { type: String, required: true, trim: true },
    logo_url: {
      type: String,
      trim: true,
      validate: {
        validator: (v) => !v || /^https?:\/\/[^\s]+$/.test(v),
        message: "logo_url doit être une URL valide",
      },
    },

    color_rgb: {
      type: [Number],
      default: [0, 90, 190],
      validate: {
        validator: (v) => Array.isArray(v) && v.length === 3,
        message: "color_rgb doit être un tableau de 3 valeurs RGB",
      },
    },

    position: {
      type: String,
      required: true,
      enum: [
        "GOALKEEPER",
        "CENTER_BACK",
        "WING_BACK",
        "FULLBACK",
        "DEFENDER",
        "DEFENSIVE_MIDFIELDER",
        "CENTRAL_MIDFIELDER",
        "ATTACKING_MIDFIELDER",
        "WINGER",
        "CENTER_FORWARD",
        "STRIKER",
      ],
    },

    notes: { type: NotesSchema, required: true },
    kpis: { type: [KPISchema], required: true },

    ai_report_text: { type: String, maxlength: 20000 },
    pdf_path: { type: String, maxlength: 255 },
  },
  { timestamps: true, collection: "reportings" }
);

// === Nettoyage avant validation ===
ReportingSchema.pre("validate", function (next) {
  if (this.notes) {
    Object.keys(this.notes.toObject()).forEach((key) => {
      if (!Object.keys(this.notes[key] || {}).length) delete this.notes[key];
    });
  }

  if (Array.isArray(this.kpis))
    this.kpis = this.kpis.filter((k) => k.name && k.value !== undefined);

  next();
});

export default mongoose.model("Reporting", ReportingSchema);
