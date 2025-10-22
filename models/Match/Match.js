import mongoose from 'mongoose';
import snapshotPlugin from '../../middlewares/snapshotPlugin.js';
import { MATCH_STATUS, normaliseStatus } from '../../utils/constants/matchs.js';


const MatchSchema = new mongoose.Schema(
  {
    league_season_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'LeagueSeason',
      required: true,
      immutable: true,
    },

    round: {
      type: Number,
      required: true,
      min: 0, // journée de ligue (nullable en coupe)
    },

    match_date: {
      type: Date,
      required: true,
    },

    venue_id: {
      type: String,
      trim: true,
      maxlength: 160,
    },

    status: {
      type: String,
      enum: MATCH_STATUS,
      default: 'SCHEDULED',
      set: normaliseStatus,
    },

    status_reason: {
      type: String,
      trim: true,
      maxlength: 240,
    },

    home_team_season_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'TeamSeason',
      required: true,
    },

    away_team_season_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'TeamSeason',
      required: true,
    },

    home_score: {
      type: Number,
      min: 0, // null si non terminé
    },

    away_score: {
      type: Number,
      min: 0, // null si non terminé
    },

    is_technical_result: {
      type: Boolean,
      default: false,
    },
  },
  {
    collection: 'matches',
    timestamps: true,
    autoCreate: true,
    autoIndex: true,
  }
);

/** Index utiles */
MatchSchema.index({ league_season_id: 1, round: 1, match_date: 1 });
MatchSchema.index({ league_season_id: 1, match_date: 1 });
MatchSchema.index({ status: 1 });

// Unicité "souple" pour éviter copies évidentes (adapter si besoin)
MatchSchema.index(
  {
    league_season_id: 1,
    home_team_season_id: 1,
    away_team_season_id: 1,
    match_date: 1,
  },
  { unique: true }
);

/** Validations */
MatchSchema.pre('validate', function (next) {
  // Équipes doivent être différentes
  if (this.home_team_season_id?.toString() === this.away_team_season_id?.toString()) {
    return next(new Error('home_team_season_id et away_team_season_id doivent être différents'));
  }

  // Si match terminé (FT/AET/PEN), scores requis
  const finished = ['FT', 'AET', 'PEN'];
  const cancelledLike = ['CANCELLED', 'POSTPONED', 'SUSPENDED', 'ABANDONED'];

  if (finished.includes(this.status)) {
    if (this.home_score == null || this.away_score == null) {
      return next(new Error(`Scores requis quand status=${this.status}`));
    }
  }

  // Si annulé/reporté/etc., on interdit des scores "finalisés"
  if (cancelledLike.includes(this.status)) {
    if (this.home_score != null || this.away_score != null) {
      return next(new Error(`Scores doivent être vides quand status=${this.status}`));
    }
  }

  return next();
});

// Snapshot — on capture seulement ce qui est utile à l’historique
MatchSchema.plugin(snapshotPlugin, {
  entity: 'match',
  pick: (d) => ({
    league_season_id: d.league_season_id,
    round: d.round,
    match_date: d.match_date,
    status: d.status,
    home_team_season_id: d.home_team_season_id,
    away_team_season_id: d.away_team_season_id,
    home_score: d.home_score,
    away_score: d.away_score,
    home_penalty: d.home_penalty,
    away_penalty: d.away_penalty,
    is_technical_result: d.is_technical_result,
  }),
});

export default mongoose.model('Match', MatchSchema);
