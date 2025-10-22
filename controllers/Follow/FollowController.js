import Followed from "../../models/user/Followed.js";
import Player from "../../models/player/Player.js";
import Team from "../../models/team/Team.js";
import User from "../../models/user/User.js";

/**
 * Suivre une entité (Player ou Team)
 */
export const followEntity = async (req, res) => {
  try {
    const { entity_id, entity_type, notes } = req.body;
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ message: "Utilisateur non authentifié." });
    }

    // Vérifie que le user est actif
    const user = await User.findById(userId);
    if (!user || !user.is_active) {
      return res.status(403).json({ message: "Compte inactif ou introuvable." });
    }

    // Vérifie que l'entité existe
    const entityModel = entity_type === "player" ? Player : Team;
    const entity = await entityModel.findById(entity_id);
    if (!entity) {
      return res.status(404).json({ message: `${entity_type} introuvable.` });
    }

    // Crée ou met à jour le suivi
    const followed = await Followed.findOneAndUpdate(
      { user_id: userId, entity_id, entity_type },
      { notes },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    res.status(200).json({
      message: `${entity_type} suivi avec succès.`,
      followed,
    });
  } catch (error) {
    console.error("❌ Erreur followEntity :", error);
    res.status(500).json({ message: "Erreur serveur", error: error.message });
  }
};

/**
 * Se désabonner d'une entité
 */
export const unfollowEntity = async (req, res) => {
  try {
    const { entity_id, entity_type } = req.body;
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ message: "Utilisateur non authentifié." });
    }

    const deleted = await Followed.findOneAndDelete({
      user_id: userId,
      entity_id,
      entity_type,
    });

    if (!deleted) {
      return res.status(404).json({ message: "Aucun suivi trouvé." });
    }

    res.status(200).json({ message: `${entity_type} désuivi avec succès.` });
  } catch (error) {
    console.error("❌ Erreur unfollowEntity :", error);
    res.status(500).json({ message: "Erreur serveur", error: error.message });
  }
};

/**
 * Liste des entités suivies par l'utilisateur connecté
 */
export const listFollowedEntities = async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: "Utilisateur non authentifié." });
    }

    const followed = await Followed.find({ user_id: userId }).lean();

    res.status(200).json({
      count: followed.length,
      data: followed,
    });
  } catch (error) {
    console.error("❌ Erreur listFollowedEntities :", error);
    res.status(500).json({ message: "Erreur serveur", error: error.message });
  }
};
