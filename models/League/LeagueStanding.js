import mongoose from 'mongoose';

const LeagueStandingSchema = new mongoose.Schema(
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
      min: 0,
      immutable: true, // 0 si snapshot pré-saison
    },

    team_season_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'TeamSeason', // suppose que tu as ce modèle
      required: true,
      immutable: true,
    },

    // Valeurs du tableau
    rank: { type: Number, required: true, min: 1 },
    played: { type: Number, required: true, min: 0 },
    wins: { type: Number, required: true, min: 0 },
    draws: { type: Number, required: true, min: 0 },
    losses: { type: Number, required: true, min: 0 },

    gf: { type: Number, required: true, min: 0 }, // goals for
    ga: { type: Number, required: true, min: 0 }, // goals against
    gd: { type: Number, required: true }, // calculé/validé (gf - ga)
    pts: { type: Number, required: true, min: 0 }, // points scrapés (ou calculés)

    // Traçabilité scraping / sécurité
    source_url: {
      type: String,
      required: true,
      maxlength: 500,
      validate: {
        validator: (v) => /^https?:\/\/.+/i.test(v),
        message: 'source_url invalide',
      },
      select: false, // masqué par défaut dans les réponses
    },

    snapshot: {
      type: Date,
      required: true,
      default: () => new Date(), // moment du snapshot
      select: false, // interne par défaut
    },
  },
  {
    collection: 'league_standings',
    timestamps: true,
  }
);

// Unicité logique d’un snapshot par (saison, journée, équipe)
LeagueStandingSchema.index(
  { league_season_id: 1, round: 1, team_season_id: 1 },
  { unique: true }
);

// Accès rapide pour affichage du classement
LeagueStandingSchema.index({ league_season_id: 1, round: 1, rank: 1 });

// Garde-fous avant validation
LeagueStandingSchema.pre('validate', function (next) {
  // Calcul / validation du goal difference
  this.gd = (this.gf ?? 0) - (this.ga ?? 0);

  // Cohérence: played = wins + draws + losses
  const sum = (this.wins ?? 0) + (this.draws ?? 0) + (this.losses ?? 0);
  if (typeof this.played === 'number' && this.played !== sum) {
    return next(
      new Error(`played (${this.played}) ≠ wins + draws + losses (${sum})`)
    );
  }

  // Rang minimal
  if (this.rank < 1) {
    return next(new Error('rank doit être ≥ 1'));
  }

  next();
});

export default mongoose.model('LeagueStanding', LeagueStandingSchema);
