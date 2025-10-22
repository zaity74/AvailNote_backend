import mongoose from 'mongoose';

const LeagueSeasonSchema = new mongoose.Schema(
  {
    league_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'League',
      required: true,
      immutable: true,
    },

    year_start: {
      type: Number,
      required: true,
      min: 1800,
      max: 3000,
      immutable: true,
    },

    year_end: {
      type: Number,
      required: true,
      min: 1800,
      max: 3000,
      immutable: true,
    },

    name: {
      type: String,
      trim: true,
      maxlength: 60,
      default: function () {
        const ys = this?.year_start;
        const ye = this?.year_end;

        if (ys != null && ye != null) {
          return `${ys}/${String(ye).slice(-2)}`;
        }

        // ne retourne rien si pas disponible
        return undefined;
      },
    },
  },
  {
    collection: 'league_seasons',
    timestamps: true,
  }
);

// Ex: une seule saison 2024/25 par ligue
LeagueSeasonSchema.index(
  { league_id: 1, year_start: 1, year_end: 1 },
  { unique: true }
);

export default mongoose.model('LeagueSeason', LeagueSeasonSchema);
