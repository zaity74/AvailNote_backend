import mongoose from "mongoose";

/**
 * Charge tous les modèles Mongoose du projet (par import dynamique),
 * puis initialise la création des collections et des index si nécessaire.
 *
 * @param {object} options - Options de configuration.
 * @param {boolean} options.createCollections - Crée les collections manquantes au démarrage (par défaut: true).
 * @param {boolean} options.createIndexes - Initialise les indexes pour les modèles (par défaut: true sauf en production).
 * @returns {Promise<Array<mongoose.Model>>} La liste des modèles Mongoose chargés.
 */
export async function registerModels({
  createCollections = true,
  createIndexes = process.env.NODE_ENV !== "production",
} = {}) {
  // 👉 1. IMPORTS DYNAMIQUES DE TOUS LES MODÈLES
  // Chaque import charge et enregistre le modèle via mongoose.model(...)
  await import("./League/League.js");
  await import("./League/LeagueSeason.js");
  await import("./League/LeagueStanding.js");
  await import("./Team/Team.js");
  await import("./Team/TeamSeason.js");
  await import("./Team/TeamSeasonStats.js");
  await import("./Player/Player.js");
  await import("./Player/PlayerContract.js");
  await import("./Player/PlayerGlobalStats.js");
  await import("./match/Match.js");


  // 👉 2. INITIALISATION DES COLLECTIONS ET INDEX
  
  // Récupère tous les modèles qui ont été enregistrés dans Mongoose.
  const models = Object.values(mongoose.models);
  
  for (const Model of models) {
    if (createCollections) {
      // Tente de créer la collection si elle n'existe pas
      try { 
        await Model.createCollection(); 
      } catch (err) { 
        // 11/10/2025: La collection existe déjà, on ignore l'erreur
        if (err.code !== 48) { 
            console.error(`Erreur lors de la création de la collection ${Model.collection.name}:`, err.message);
        }
      }
    }
    
    // Initialise les indexes (recommandé en dev, parfois coûteux en prod)
    if (createIndexes) {
      await Model.init();
    }
  }
  
  console.log(`✅ ${models.length} modèles Mongoose chargés et synchronisés.`);
  
  return models;
}