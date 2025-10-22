// utils/positionMetrics.js
export const POSITION_METRICS = {
  GOALKEEPER: {
    notes: {
      technique: ["prise_de_balle", "jeu_au_pied", "plongeon"],
      tactique: ["placement", "anticipation"],
      physique: ["detente", "reflexes"],
      psychologique: ["confiance", "leadership"],
      specifique: ["arrets"]
    }
  },
  CENTER_BACK: {
    notes: {
      technique: ["passe", "duel_aerien", "tacle"],
      tactique: ["placement", "lecture_jeu"],
      physique: ["vitesse", "force"],
      psychologique: ["confiance", "agressivite"],
      specifique: ["relance"]
    }
  },
  FULLBACK: {
    notes: {
      technique: ["dribble", "centre", "tacle"],
      tactique: ["placement", "montées"],
      physique: ["vitesse", "endurance"],
      psychologique: ["confiance", "motivation"],
      specifique: ["recuperation"]
    }
  },
    STRIKER: {
        notes: {
            technique: ["finition", "controle", "tir"],
            tactique: ["appel_de_balle", "positionnement"],
            physique: ["vitesse", "force"],
            psychologique: ["confiance", "sang_froid"],
            specifique: ["duels_offensifs"]
        }
    },
};

/**
 * Retourne la structure des notes pour un poste donné
 */
export const getMetricsByPosition = (position) => {
  const DEFAULT = "CENTRAL_MIDFIELDER";
  return POSITION_METRICS[position] || POSITION_METRICS[DEFAULT];
};
