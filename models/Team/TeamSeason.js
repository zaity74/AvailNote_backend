import mongoose from 'mongoose';
import snapshotPlugin from '../../middlewares/snapshotPlugin.js';

const TeamSeasonSchema = new mongoose.Schema(
  {
    team_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Team',
      required: true,
      immutable: true,
    },

    league_season_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'LeagueSeason',
      required: true,
      immutable: true,
    },
  },
  {
    collection: 'team_seasons',
    timestamps: true,
    autoCreate: true,
    autoIndex: true,
  }
);

// Une seule ligne par (team, league_season)
TeamSeasonSchema.index({ team_id: 1, league_season_id: 1 }, { unique: true });

export default mongoose.model('TeamSeason', TeamSeasonSchema);
