import mongoose from 'mongoose';

const PlayerGlobalStatsSchema = new mongoose.Schema(
  {
    league_season_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'LeagueSeason',
      required: true,
      immutable: true,
    },

    player_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Player',
      required: true,
      immutable: true,
    },

    team_season_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'TeamSeason', // équipe principale de la saison
    },

    appearances: { type: Number, default: 0, min: 0 },
    starts: { type: Number, default: 0, min: 0 },
    minutes: { type: Number, default: 0, min: 0 },

    goals: { type: Number, default: 0, min: 0 },
    assists: { type: Number, default: 0, min: 0 },

    shots: { type: Number, default: 0, min: 0 },
    shots_on_target: { type: Number, default: 0, min: 0 },

    xg: { type: Number, min: 0 },
    npxg: { type: Number, min: 0 },
    xag: { type: Number, min: 0 },

    sca: { type: Number, default: 0, min: 0 },
    gca: { type: Number, default: 0, min: 0 },

    yellow_cards: { type: Number, default: 0, min: 0 },
    red_cards: { type: Number, default: 0, min: 0 },

    updated_at: {
      type: Date,
      default: () => new Date(),
    },
  },
  {
    collection: 'player_global_stats',
    timestamps: true,
    autoCreate: true,
    autoIndex: true,
  }
);

// PK logique
PlayerGlobalStatsSchema.index({ league_season_id: 1, player_id: 1 }, { unique: true });

// Pour tops buteurs/passeurs
PlayerGlobalStatsSchema.index({ league_season_id: 1, goals: -1, assists: -1, minutes: -1 });

// Validation : starts <= appearances
PlayerGlobalStatsSchema.pre('validate', function (next) {
  if (this.starts != null && this.appearances != null && this.starts > this.appearances) {
    return next(new Error('starts ne peut pas dépasser appearances'));
  }
  next();
});

export default mongoose.model('PlayerGlobalStats', PlayerGlobalStatsSchema);
