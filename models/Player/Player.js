import mongoose from 'mongoose';
import snapshotPlugin from '../../middlewares/snapshotPlugin.js';

snapshotPlugin

export const PLAYER_POSITIONS = [
  'GOALKEEPER',
  'CENTER_BACK',
  'WING_BACK',
  'FULLBACK',
  'DEFENDER',
  'DEFENSIVE_MIDFIELDER',
  'CENTRAL_MIDFIELDER',
  'ATTACKING_MIDFIELDER',
  'WINGER',
  'CENTER_FORWARD',
  'STRIKER',
];

// Normalise les postes entrants (ex: "Right Winger" -> "WINGER")
const normalizePos = (v) => {
  if (!v) return undefined;

  const up = String(v).trim().toUpperCase().replace(/\s+/g, '_');

  // Quelques alias fréquents
  const map = {
    GK: 'GOALKEEPER',
    CB: 'CENTER_BACK',
    RB: 'FULLBACK',
    LB: 'FULLBACK',
    RW: 'WINGER',
    LW: 'WINGER',
    CM: 'CENTRAL_MIDFIELDER',
    DM: 'DEFENSIVE_MIDFIELDER',
    AM: 'ATTACKING_MIDFIELDER',
    CF: 'CENTER_FORWARD',
    ST: 'STRIKER',
  };

  const val = map[up] || up;
  return PLAYER_POSITIONS.includes(val) ? val : undefined;
};

const PlayerSchema = new mongoose.Schema(
  {
    first_name: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 80,
    },

    last_name: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 80,
    },

    position: {
      type: String,
      enum: PLAYER_POSITIONS,
      set: normalizePos, // poste principal
    },

    age: {
      type: Number,
      min: 0,
      max: 60,
    },

    image_url: {
      type: String,
      trim: true,
      maxlength: 255,
      validate: {
        validator: (v) => !v || /^https?:\/\/[^\s]+$/.test(v),
        message: 'image_url doit être une URL valide',
      },
    },

    date_of_birth: {
      type: Date,
    },

    nationality: {
      type: String,
      trim: true,
      maxlength: 80,
    },

    footed: {
      type: String,
      enum: ['LEFT', 'RIGHT', 'BOTH'],
      set: (v) => (v ? String(v).toUpperCase() : v),
    },
  },
  {
    collection: 'players',
    timestamps: true,
    autoCreate: true,
    autoIndex: true,
  }
);

// Recherches usuelles
PlayerSchema.index({ last_name: 1, first_name: 1 });
PlayerSchema.index({ nationality: 1 });

// Snapshot
PlayerSchema.plugin(snapshotPlugin, {
  entity: 'player',
  pick: [
    'first_name',
    'last_name',
    'position',
    'age',
    'nationality',
    'footed',
    'createdAt',
    'updatedAt',
  ],
});

export default mongoose.model('Player', PlayerSchema);
