import mongoose from 'mongoose';

const PlayerContractSchema = new mongoose.Schema(
  {
    player_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Player',
      required: true,
      immutable: true,
    },

    team_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Team',
      required: true,
      immutable: true,
    },

    team_season_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'TeamSeason', // utile pour lier à la saison
    },

    start_date: {
      type: Date, // optionnelle
    },

    end_date: {
      type: Date, // peut être null si en cours
    },

    wages: {
      type: Number,
      min: 0, // optionnel — éviter de l’exposer côté API si sensible
    },
  },
  {
    collection: 'player_contracts',
    timestamps: true,
    autoCreate: true,
    autoIndex: true,
  }
);

// Un joueur peut avoir plusieurs contrats,
// mais pas qui se chevauchent sur la même équipe
PlayerContractSchema.index(
  { player_id: 1, team_id: 1, start_date: 1 },
  { unique: true }
);

// Validation : la date de fin doit être après la date de début
PlayerContractSchema.pre('validate', function (next) {
  if (this.end_date && this.end_date < this.start_date) {
    return next(new Error('end_date doit être postérieure à start_date'));
  }
  next();
});

export default mongoose.model('PlayerContract', PlayerContractSchema);
